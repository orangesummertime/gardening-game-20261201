// Sprout & Season — the garden's state: beds, plots, seeds, harvests, coins,
// the season calendar and the day cycle. No drawing here, only rules.

import {
  BEDS, CROPS, DAYS_PER_SEASON, PLOT_COUNT, SCORE, SEASON_BONUS, SEASONS,
  START, TOTAL_DAYS, WATER, WEATHER,
} from './config.js';

export const EVENT_NONE = 0;
export const EVENT_OVER = 1 << 0;
export const EVENT_DAY = 1 << 1;

/** A tiny seeded RNG (mulberry32) so screenshot scenes are deterministic. */
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Roll one day's weather from the seeded RNG. */
export function rollWeather(rng) {
  const roll = rng();
  let acc = 0;
  for (const w of WEATHER) {
    acc += w.chance;
    if (roll < acc) return w;
  }
  return WEATHER[0];
}

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

/** A fresh plot: empty soil, no water, no crop. */
function emptyPlot() {
  return { crop: null, growth: 0, stage: 0, water: 0, justWatered: 0, justPlanted: 0, justHarvested: 0 };
}

/** Build the garden beds: 4 beds, each with its plot rectangles filled in by render. */
export function buildBeds() {
  const beds = [];
  for (let b = 0; b < BEDS.cols * BEDS.rows; b += 1) {
    const plots = [];
    for (let p = 0; p < BEDS.plotsPerBed; p += 1) plots.push(emptyPlot());
    beds.push({ plots, name: ['North Bed', 'East Bed', 'South Bed', 'West Bed'][b] });
  }
  return beds;
}

export class GardenWorld {
  constructor(seed = 1) {
    this.rng = makeRng(seed);
    this.reset();
  }

  reset() {
    this.beds = buildBeds();
    this.day = 1;
    this.coins = START.coins;
    this.seeds = { ...START.seeds };
    this.harvested = { sunpetal: 0, sunmelon: 0, moonberry: 0, frosturnip: 0 };
    this.harvestedTotal = 0;
    this.earnedTotal = 0;
    this.score = 0;
    this.weather = rollWeather(this.rng);
    this.over = false;
    this.selectedCrop = CROPS[0].id;
    this.tool = 'seed'; // 'seed' | 'water'
    this.message = 'Pick a seed below, then click a plot to plant it.';
    this.messageTime = 0;
    this.dayLog = [];
    this.time = 0;
  }

  seasonIndex() {
    return Math.min(SEASONS.length - 1, Math.floor((this.day - 1) / DAYS_PER_SEASON));
  }

  season() {
    return SEASONS[this.seasonIndex()];
  }

  dayInSeason() {
    return ((this.day - 1) % DAYS_PER_SEASON) + 1;
  }

  plotAt(bedIndex, plotIndex) {
    return this.beds[bedIndex].plots[plotIndex];
  }

  allPlots() {
    const out = [];
    this.beds.forEach((bed, bi) => bed.plots.forEach((plot, pi) => out.push({ bed: bi, plot: pi, cell: plot })));
    return out;
  }

  setMessage(text) {
    this.message = text;
    this.messageTime = this.time;
  }

  /** Plant the selected seed in an empty plot. Returns true when it took. */
  plant(bedIndex, plotIndex) {
    const plot = this.plotAt(bedIndex, plotIndex);
    if (plot.crop) {
      this.setMessage('That plot is already planted — harvest it first, or water it.');
      return false;
    }
    const crop = cropById(this.selectedCrop);
    if (this.seeds[crop.id] <= 0) {
      this.setMessage(`No ${crop.name} seeds left — click its seed card to buy more.`);
      return false;
    }
    this.seeds[crop.id] -= 1;
    plot.crop = crop.id;
    plot.growth = 0;
    plot.stage = 0;
    plot.water = Math.max(plot.water, 30);
    plot.justPlanted = 1;
    this.setMessage(`${crop.name} planted! Water it to help it grow.`);
    return true;
  }

  /** Water a plot: fills its soil and nudges growth at once. */
  water(bedIndex, plotIndex) {
    const plot = this.plotAt(bedIndex, plotIndex);
    plot.water = WATER.max;
    plot.justWatered = 1;
    if (plot.crop) {
      plot.growth = Math.min(1, plot.growth + 0.06);
      this.updateStage(plot);
    }
    const crop = plot.crop ? cropById(plot.crop) : null;
    this.setMessage(crop ? `Watered the ${crop.name}. The soil is dark and damp.` : 'Watered the bare soil — ready for a seed now.');
    return true;
  }

  /** Harvest a ripe crop: coins, score and the harvest inventory all grow. */
  harvest(bedIndex, plotIndex) {
    const plot = this.plotAt(bedIndex, plotIndex);
    if (!plot.crop || plot.stage < 4) return false;
    const crop = cropById(plot.crop);
    const inSeason = crop.season === this.seasonIndex();
    const value = Math.round(crop.value * (inSeason ? SEASON_BONUS : 1));
    this.coins += value;
    this.earnedTotal += value;
    this.harvested[crop.id] += 1;
    this.harvestedTotal += 1;
    this.score += value * SCORE.perCoin + SCORE.perHarvest;
    plot.crop = null;
    plot.growth = 0;
    plot.stage = 0;
    plot.water = Math.max(0, plot.water - 20);
    plot.justHarvested = 1;
    this.setMessage(inSeason
      ? `Harvested ${crop.name} in season! +${value} coins (season bonus).`
      : `Harvested ${crop.name}! +${value} coins.`);
    return true;
  }

  /** Buy one seed of a crop with coins. */
  buySeed(cropId) {
    const crop = cropById(cropId);
    if (this.coins < crop.seedCost) {
      this.setMessage(`Not enough coins for a ${crop.name} seed (${crop.seedCost} coins).`);
      return false;
    }
    this.coins -= crop.seedCost;
    this.seeds[cropId] += 1;
    this.setMessage(`Bought a ${crop.name} seed for ${crop.seedCost} coins.`);
    return true;
  }

  updateStage(plot) {
    plot.stage = Math.min(4, Math.floor(plot.growth * 5));
  }

  /** Grow every planted crop by one day, using the water its soil holds. */
  growDay() {
    let grown = 0;
    let thirsty = 0;
    for (const { cell } of this.allPlots()) {
      if (!cell.crop) continue;
      const crop = cropById(cell.crop);
      if (cell.water > 0) {
        cell.growth = Math.min(1, cell.growth + 1 / crop.growDays);
        cell.water = Math.max(0, cell.water - WATER.perDay);
        grown += 1;
      } else {
        thirsty += 1;
      }
      this.updateStage(cell);
    }
    return { grown, thirsty };
  }

  /** End the day: crops grow, rain waters, the calendar turns, maybe the year ends. */
  endDay() {
    if (this.over) return EVENT_OVER;
    const rain = this.weather.name === 'Rainy';
    if (rain) {
      for (const { cell } of this.allPlots()) cell.water = WATER.rain;
    }
    const { grown, thirsty } = this.growDay();
    const ripe = this.allPlots().filter(({ cell }) => cell.crop && cell.stage >= 4).length;
    this.dayLog.push({ day: this.day, weather: this.weather.name, grown, thirsty, ripe });
    if (this.day >= TOTAL_DAYS) {
      this.over = true;
      this.setMessage('The year is over — see how your garden did!');
      return EVENT_OVER | EVENT_DAY;
    }
    this.day += 1;
    this.weather = rollWeather(this.rng);
    this.setMessage(rain
      ? `Rain fell overnight and watered every bed. Day ${this.day} — ${this.weather.name.toLowerCase()} ${this.season().name}.`
      : `Day ${this.day} of ${this.season().name}. ${grown} crop${grown === 1 ? '' : 's'} grew${thirsty ? `, ${thirsty} thirsty — water them!` : '.'} ${ripe ? `${ripe} ripe to harvest.` : ''}`);
    return EVENT_DAY;
  }

  /** One frame of animation time; fades the little pop effects. */
  step(dt) {
    this.time += dt;
    for (const { cell } of this.allPlots()) {
      cell.justWatered = Math.max(0, cell.justWatered - dt * 1.4);
      cell.justPlanted = Math.max(0, cell.justPlanted - dt * 1.4);
      cell.justHarvested = Math.max(0, cell.justHarvested - dt * 1.4);
    }
  }

  grade() {
    if (this.harvestedTotal >= 40) return 'S — Master Gardener';
    if (this.harvestedTotal >= 28) return 'A — Fine Gardener';
    if (this.harvestedTotal >= 16) return 'B — Growing Gardener';
    if (this.harvestedTotal >= 8) return 'C — Sprouting Gardener';
    return 'D — Keep Digging';
  }
}
