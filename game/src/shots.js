// Sprout & Season — the screenshot scenes behind ?shot=start|play|harvest|end.
// Each one plays the real rules forward from a fresh garden for a fixed number
// of days, steered by a simple autopilot (plant a spread of crops, water every
// bed each morning, end the day), so the frame is what a real game looks like
// and the same seed always gives the same frame.

import { CROPS } from './config.js';
import { EVENT_OVER, GardenWorld } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Plant a spread of crops across the empty plots, favouring the current
 * season. Planting is spread over three days, and ripe crops are harvested
 * each morning, so the garden holds crops at several growth stages at once
 * instead of everything ripening together. */
function autopilotPlant(world, day) {
  const season = world.seasonIndex();
  const order = [...CROPS].sort((a, b) => (b.season === season ? 1 : 0) - (a.season === season ? 1 : 0));
  let oi = 0;
  for (const { bed, plot, cell } of world.allPlots()) {
    if (cell.crop) continue;
    if ((bed * 4 + plot + day) % 3 !== 0) continue;
    const crop = order[oi % order.length];
    oi += 1;
    if (world.seeds[crop.id] <= 0) world.buySeed(crop.id);
    if (world.seeds[crop.id] <= 0) continue;
    world.selectedCrop = crop.id;
    world.tool = 'seed';
    world.plant(bed, plot);
  }
}

/** Water every planted plot. */
function autopilotWater(world) {
  for (const { bed, plot, cell } of world.allPlots()) {
    if (cell.crop) world.water(bed, plot);
  }
}

/** Harvest every ripe crop, so plots keep cycling through the stages. */
function autopilotHarvest(world) {
  for (const { bed, plot, cell } of world.allPlots()) {
    if (cell.crop && cell.stage >= 4) world.harvest(bed, plot);
  }
}

/** Play `days` mornings: harvest, plant, water, end the day. Stops early if the year ends. */
function playDays(world, days, harvestEachMorning = true) {
  for (let d = 0; d < days; d += 1) {
    if (harvestEachMorning) autopilotHarvest(world);
    autopilotPlant(world, d);
    autopilotWater(world);
    const events = world.endDay();
    if (events & EVENT_OVER) break;
  }
}

/** The mouse position each scene shows, so the watering can sits in the garden. */
export const SHOT_MOUSE = {
  start: { x: 700, y: 300 },
  play: { x: 560, y: 240 },
  harvest: { x: 830, y: 470 },
  end: null,
};

/**
 * Set `world` to the named scene and return the screen to draw over it, the
 * tool the scene shows in hand, and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  // A few spare coins and seeds so the autopilot can fill the beds.
  world.coins = 120;
  for (const crop of CROPS) world.seeds[crop.id] = 30;
  if (name === 'start') {
    playDays(world, 3);
    world.tool = 'seed';
    world.selectedCrop = 'sunmelon';
    world.setMessage('Pick a seed below, then click a plot to plant it.');
    return { screen: SCREEN_TITLE, best: 0, mouse: SHOT_MOUSE.start };
  }
  if (name === 'harvest') {
    playDays(world, 11);
    // Four days with no harvesting, so the beds fill with ripe crops; then
    // harvest a few spread across the beds, so the harvest basket and the
    // coin purse show real totals without emptying any one bed.
    playDays(world, 4, false);
    autopilotWater(world);
    const ripe = world.allPlots().filter(({ cell }) => cell.crop && cell.stage >= 4);
    for (let i = 0; i < ripe.length && i < 15; i += 3) {
      world.harvest(ripe[i].bed, ripe[i].plot);
    }
    world.tool = 'water';
    world.setMessage('So many ripe crops! Click one to harvest it.');
    return { screen: SCREEN_PLAY, best: 1250, mouse: SHOT_MOUSE.harvest };
  }
  if (name === 'end') {
    playDays(world, 30);
    return { screen: SCREEN_OVER, best: world.score, mouse: null };
  }
  // play: a mid-summer garden, crops at several stages, can in hand
  playDays(world, 8);
  autopilotWater(world);
  world.tool = 'water';
  world.setMessage('Summer is in full swing — water, plant, and harvest what is ripe!');
  return { screen: SCREEN_PLAY, best: 840, mouse: SHOT_MOUSE.play };
}
