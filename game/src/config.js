// Sprout & Season — every tuning number, crop, season and colour in one place.
// The garden is a fixed 1280x800 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 800 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** A season lasts this many days; the game runs one full year of four seasons. */
export const DAYS_PER_SEASON = 7;
export const SEASONS = [
  { name: 'Spring', icon: '🌱', sky: '#bfe8c9', grass: '#7ec850', accent: '#ff8fb3' },
  { name: 'Summer', icon: '☀️', sky: '#ffe9a8', grass: '#5fbf3f', accent: '#ffcf3f' },
  { name: 'Autumn', icon: '🍂', sky: '#f7c98b', grass: '#c98a3f', accent: '#ff7a3c' },
  { name: 'Winter', icon: '❄️', sky: '#dfe9f5', grass: '#a8c8a0', accent: '#7fb8ff' },
];

/** Days in the whole game: four seasons of seven days. */
export const TOTAL_DAYS = DAYS_PER_SEASON * SEASONS.length;

/** Weather rolled each morning: rain waters every bed for free. */
export const WEATHER = [
  { name: 'Sunny', chance: 0.68, icon: '☀️' },
  { name: 'Rainy', chance: 0.2, icon: '🌧️' },
  { name: 'Cloudy', chance: 0.12, icon: '☁️' },
];

/**
 * The four crops. growDays is how many watered days a seed needs to ripen;
 * a crop planted in its favourite season pays a bonus on harvest, so the
 * choice is always what to plant now versus what the season rewards.
 */
export const CROPS = [
  { id: 'sunpetal', name: 'Sunpetal', key: '1', growDays: 2, value: 6, seedCost: 2, season: 0, colour: '#ffd23f', leaf: '#3f9e4d', desc: 'Spring flower' },
  { id: 'sunmelon', name: 'Sunmelon', key: '2', growDays: 3, value: 12, seedCost: 3, season: 1, colour: '#7ed957', leaf: '#2f7d32', desc: 'Summer melon' },
  { id: 'moonberry', name: 'Moonberry', key: '3', growDays: 4, value: 20, seedCost: 5, season: 2, colour: '#9b59d0', leaf: '#6a3fa0', desc: 'Autumn berry' },
  { id: 'frosturnip', name: 'Frost Turnip', key: '4', growDays: 5, value: 30, seedCost: 8, season: 3, colour: '#f2f6ff', leaf: '#4a7d5a', desc: 'Winter root' },
];

/** Growth stages: 0 seed, 1 sprout, 2 growing, 3 budding, 4 ripe. */
export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Budding', 'Ripe'];
export const STAGE_COUNT = 5;

/** The garden: 4 beds in a 2x2 grid, 4 plots a bed. */
export const BEDS = { cols: 2, rows: 2, plotsPerBed: 4, plotCols: 2 };
export const PLOT_COUNT = BEDS.cols * BEDS.rows * BEDS.plotsPerBed;

/** Water a plot holds (0-100); a dry plot does not grow. */
export const WATER = { max: 100, perDay: 34, waterCan: 100, rain: 100 };

/** Starting purse and seed stock. */
export const START = { coins: 20, seeds: { sunpetal: 4, sunmelon: 4, moonberry: 3, frosturnip: 2 } };

/** Season bonus paid on a harvest planted in its favourite season. */
export const SEASON_BONUS = 1.5;

/** Points the scoreboard adds per coin earned, and per crop harvested. */
export const SCORE = { perCoin: 10, perHarvest: 25 };

export const PALETTE = {
  panel: '#fff8e7',
  panelEdge: '#8a6d3b',
  soil: '#6b4226',
  soilDark: '#54331d',
  soilWet: '#4a2c14',
  bedEdge: '#8a5a2b',
  text: '#3a2a18',
  muted: '#7a6a52',
  gold: '#e8a91c',
  water: '#4aa8e0',
  button: '#5da24a',
  buttonEdge: '#3d6e31',
  danger: '#c0392b',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'sprout-and-season.best';
