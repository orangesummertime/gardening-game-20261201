// Sprout & Season — keyboard and mouse: which plot, seed card or button the
// pointer is over, and what a click or a keypress does to the garden.

import { CROPS, FIELD } from './config.js';
import { layout } from './render.js';

/** The pointer's position in the game's 1280x800 logical space. */
export function toLogical(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
    y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
  };
}

function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}

/** What the pointer is hovering: a plot, a seed card, a button, or nothing. */
export function hitTest(point) {
  const L = layout();
  for (let b = 0; b < L.beds.length; b += 1) {
    for (let p = 0; p < L.beds[b].plots.length; p += 1) {
      if (inside(point, L.beds[b].plots[p])) return { kind: 'plot', bed: b, plot: p };
    }
  }
  for (let i = 0; i < L.seedCards.length; i += 1) {
    if (inside(point, L.seedCards[i])) return { kind: 'seed', index: i };
  }
  if (inside(point, L.toolBox)) return { kind: 'water' };
  if (inside(point, L.endDayButton)) return { kind: 'endDay' };
  if (inside(point, L.pauseButton)) return { kind: 'pause' };
  if (inside(point, L.muteButton)) return { kind: 'mute' };
  if (inside(point, L.helpButton)) return { kind: 'help' };
  return { kind: 'none' };
}

/**
 * Handle a click in play. Returns a sound name for main.js to play:
 * 'plant', 'water', 'harvest', 'coin', 'click', or null.
 */
export function handleClick(world, hit) {
  if (hit.kind === 'plot') {
    const plot = world.plotAt(hit.bed, hit.plot);
    if (plot.crop && plot.stage >= 4) return world.harvest(hit.bed, hit.plot) ? 'harvest' : null;
    if (world.tool === 'water') return world.water(hit.bed, hit.plot) ? 'water' : null;
    return world.plant(hit.bed, hit.plot) ? 'plant' : 'click';
  }
  if (hit.kind === 'seed') {
    const crop = CROPS[hit.index];
    world.selectedCrop = crop.id;
    world.tool = 'seed';
    if (world.seeds[crop.id] <= 0) {
      world.setMessage(`No ${crop.name} seeds — click the card again to buy one for ${crop.seedCost} coins.`);
      return 'click';
    }
    world.setMessage(`${crop.name} selected — click a plot to plant it.`);
    return 'click';
  }
  if (hit.kind === 'water') {
    world.tool = 'water';
    world.setMessage('Watering can in hand — click a plot to water it.');
    return 'click';
  }
  if (hit.kind === 'endDay') return 'endDay';
  if (hit.kind === 'pause') return 'pause';
  if (hit.kind === 'mute') return 'mute';
  if (hit.kind === 'help') return 'help';
  return null;
}

/**
 * Handle a keypress in play. Returns the same sound names as handleClick,
 * plus 'day' when the day ends and 'season' when a season turns.
 */
export function handleKey(world, key) {
  const lower = key.toLowerCase();
  const crop = CROPS.find((c) => c.key === key);
  if (crop) {
    world.selectedCrop = crop.id;
    world.tool = 'seed';
    world.setMessage(`${crop.name} selected — click a plot to plant it.`);
    return 'click';
  }
  if (lower === 'w') {
    world.tool = 'water';
    world.setMessage('Watering can in hand — click a plot to water it.');
    return 'click';
  }
  if (key === ' ') return 'endDay';
  if (lower === 'p' || key === 'Escape') return 'pause';
  if (lower === 'm') return 'mute';
  if (lower === 'h') return 'help';
  return null;
}

/** Buy a seed with a double-click on its card (single click only selects). */
export function handleSeedBuy(world, index) {
  return world.buySeed(CROPS[index].id) ? 'coin' : 'click';
}
