// Sprout & Season — the game loop: screens, input wiring, the fixed-step
// simulation, and the ?shot= scenes used for screenshots.

import { BEST_KEY, FIELD, STEP } from './config.js';
import { GardenAudio } from './audio.js';
import { EVENT_DAY, EVENT_OVER, GardenWorld } from './world.js';
import { SCREEN_OVER, SCREEN_PAUSE, SCREEN_PLAY, SCREEN_TITLE, createRenderer } from './render.js';
import { handleClick, handleKey, handleSeedBuy, hitTest, toLogical } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const audio = new GardenAudio();

function bestScore() {
  try {
    return Number(localStorage.getItem(BEST_KEY) || 0) || 0;
  } catch {
    return 0;
  }
}

function saveBest(score) {
  try {
    if (score > bestScore()) localStorage.setItem(BEST_KEY, String(score));
  } catch {
    // Private mode or no storage: the score just does not persist.
  }
}

function setStatus(text) {
  if (status) status.textContent = text;
}

function playSound(name) {
  if (name === 'plant') audio.plant();
  else if (name === 'water') audio.water();
  else if (name === 'harvest') { audio.harvest(); audio.coin(); }
  else if (name === 'coin') audio.coin();
  else if (name === 'click') audio.click();
}

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || 1) || 1;
const world = new GardenWorld(seed);
const renderer = createRenderer(canvas);

let screen = SCREEN_TITLE;
let best = bestScore();
let hover = { kind: 'none' };
let mouse = null;
let pouring = false;
let lastClick = { kind: '', time: 0 };

/** Size the canvas to the window while keeping the 1280x800 logical space. */
function resize() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
}
window.addEventListener('resize', resize);
resize();

if (shotName) {
  // Screenshot mode: stage a deterministic scene and freeze it there.
  const staged = stageShot(shotName, world);
  screen = staged.screen;
  best = staged.best;
  mouse = staged.mouse;
  if (screen === SCREEN_OVER) saveBest(world.score);
  setStatus(`Screenshot scene: ${shotName}. ${world.message}`);
} else {
  setStatus('Sprout & Season. Click or press Enter to start your garden.');
}

function endDay() {
  const beforeSeason = world.seasonIndex();
  const events = world.endDay();
  if (events & EVENT_DAY) {
    audio.dayEnd();
    if (world.seasonIndex() !== beforeSeason && !world.over) audio.seasonChange();
  }
  if (events & EVENT_OVER) {
    screen = SCREEN_OVER;
    saveBest(world.score);
    setStatus(`The year is over. Final score ${world.score}, grade ${world.grade()}. Press Enter to play again.`);
  } else {
    setStatus(world.message);
  }
}

function startGame() {
  world.reset();
  screen = SCREEN_PLAY;
  setStatus(world.message);
}

canvas.addEventListener('mousemove', (event) => {
  mouse = toLogical(event, canvas);
  hover = screen === SCREEN_PLAY ? hitTest(mouse) : { kind: 'none' };
});

canvas.addEventListener('mousedown', (event) => {
  audio.ensure();
  if (screen !== SCREEN_PLAY) return;
  mouse = toLogical(event, canvas);
  const hit = hitTest(mouse);
  if (hit.kind === 'plot' && world.tool === 'water') pouring = true;
  const now = performance.now();
  const sound = handleClick(world, hit);
  // A second quick click on a seed card buys a seed.
  if (hit.kind === 'seed' && lastClick.kind === 'seed' && lastClick.index === hit.index && now - lastClick.time < 400) {
    playSound(handleSeedBuy(world, hit.index));
  } else if (sound === 'endDay') {
    endDay();
  } else if (sound === 'pause') {
    screen = SCREEN_PAUSE;
  } else if (sound === 'mute') {
    audio.setMuted(!audio.muted);
  } else if (sound === 'help') {
    screen = SCREEN_TITLE;
  } else if (sound) {
    playSound(sound);
  }
  lastClick = { ...hit, time: now };
  setStatus(world.message);
});

window.addEventListener('mouseup', () => {
  pouring = false;
});

canvas.addEventListener('click', () => {
  audio.ensure();
  if (screen === SCREEN_TITLE || screen === SCREEN_OVER) startGame();
  else if (screen === SCREEN_PAUSE) screen = SCREEN_PLAY;
});

window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  audio.ensure();
  if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
    if (event.key === 'Enter' || event.key === ' ') startGame();
    return;
  }
  if (screen === SCREEN_PAUSE) {
    if (event.key.toLowerCase() === 'p' || event.key === 'Escape' || event.key === 'Enter') screen = SCREEN_PLAY;
    return;
  }
  const sound = handleKey(world, event.key);
  if (sound === 'endDay') endDay();
  else if (sound === 'pause') screen = SCREEN_PAUSE;
  else if (sound === 'mute') audio.setMuted(!audio.muted);
  else if (sound === 'help') screen = SCREEN_TITLE;
  else if (sound) playSound(sound);
  if (event.key === ' ') event.preventDefault();
  setStatus(world.message);
});

/** The loop: fixed-step simulation, then one draw. */
let last = performance.now();
let accumulator = 0;
function frame(now) {
  const elapsed = Math.min(0.25, (now - last) / 1000);
  last = now;
  accumulator += elapsed;
  while (accumulator >= STEP) {
    world.step(STEP);
    accumulator -= STEP;
  }
  const ui = { hover, mouse, pouring, best };
  renderer.draw(world, screen, ui, now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
