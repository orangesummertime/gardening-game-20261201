// Sprout & Season — all canvas drawing: sky and grass, the four beds, every crop
// at every growth stage, the watering can in the player's hand, the seed and
// harvest inventory, the season calendar, and the title, pause and summary
// screens. All art is drawn in code; nothing is loaded from a file.

import { CROPS, DAYS_PER_SEASON, FIELD, FONT, PALETTE, SEASONS, STAGE_NAMES, TOTAL_DAYS } from './config.js';
import { cropById } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSE = 'pause';
export const SCREEN_OVER = 'over';

/** Fixed layout rectangles, in the 1280x800 logical space. */
export function layout() {
  const beds = [];
  const bedW = 580;
  const bedH = 246;
  const bedX = [40, 660];
  const bedY = [86, 348];
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < 2; col += 1) {
      const bx = bedX[col];
      const by = bedY[row];
      const plots = [];
      for (let p = 0; p < 4; p += 1) {
        const pc = p % 2;
        const pr = Math.floor(p / 2);
        plots.push({ x: bx + 24 + pc * 272, y: by + 34 + pr * 100, w: 252, h: 88 });
      }
      beds.push({ x: bx, y: by, w: bedW, h: bedH, plots });
    }
  }
  const seedCards = CROPS.map((crop, i) => ({ x: 40 + i * 158, y: 616, w: 146, h: 96, crop }));
  return {
    topBar: { x: 0, y: 0, w: FIELD.width, h: 72 },
    beds,
    seedCards,
    toolBox: { x: 688, y: 616, w: 150, h: 96 },
    harvestBox: { x: 852, y: 616, w: 176, h: 96 },
    endDayButton: { x: 1042, y: 616, w: 100, h: 44 },
    pauseButton: { x: 1152, y: 616, w: 88, h: 44 },
    muteButton: { x: 1042, y: 670, w: 100, h: 42 },
    helpButton: { x: 1152, y: 670, w: 88, h: 42 },
    messageBar: { x: 40, y: 724, w: 1200, h: 62 },
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, colour, align = 'left', weight = '600') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

/** A small crop icon (flower, melon, berries or turnip) for cards and inventory. */
export function drawCropIcon(ctx, cropId, x, y, size) {
  const crop = cropById(cropId);
  if (!crop) return;
  ctx.save();
  ctx.translate(x, y);
  if (cropId === 'sunpetal') {
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      ctx.fillStyle = crop.colour;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * size * 0.32, Math.sin(a) * size * 0.32, size * 0.26, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#e8a91c';
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.22, 0, Math.PI * 2);
    ctx.fill();
  } else if (cropId === 'sunmelon') {
    ctx.fillStyle = crop.colour;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2f7d32';
    ctx.lineWidth = size * 0.06;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.28, 0, Math.PI * 2);
    ctx.stroke();
  } else if (cropId === 'moonberry') {
    const spots = [[-0.2, -0.15], [0.2, -0.15], [0, 0.1], [-0.18, 0.22], [0.18, 0.22]];
    for (const [dx, dy] of spots) {
      ctx.fillStyle = crop.colour;
      ctx.beginPath();
      ctx.arc(dx * size, dy * size, size * 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = crop.colour;
    ctx.beginPath();
    ctx.ellipse(0, size * 0.1, size * 0.3, size * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = size * 0.08;
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.2);
    ctx.quadraticCurveTo(-size * 0.3, -size * 0.5, -size * 0.35, -size * 0.42);
    ctx.moveTo(0, -size * 0.2);
    ctx.quadraticCurveTo(size * 0.3, -size * 0.5, size * 0.35, -size * 0.42);
    ctx.stroke();
  }
  ctx.restore();
}

/** The watering can, drawn in the player's hand at the cursor. */
export function drawWateringCan(ctx, x, y, scale, tilt, pouring) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  // body
  ctx.fillStyle = '#5b8c5a';
  ctx.beginPath();
  ctx.moveTo(-22, -14);
  ctx.lineTo(14, -14);
  ctx.lineTo(20, 12);
  ctx.lineTo(-18, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6fae6d';
  ctx.fillRect(-22, -14, 36, 6);
  // handle
  ctx.strokeStyle = '#3d6e31';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-6, -14, 14, Math.PI, 0);
  ctx.stroke();
  // spout
  ctx.strokeStyle = '#5b8c5a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(14, -6);
  ctx.lineTo(34, -18);
  ctx.stroke();
  // rose (sprinkler head)
  ctx.fillStyle = '#8a6d3b';
  ctx.beginPath();
  ctx.arc(37, -19, 6, 0, Math.PI * 2);
  ctx.fill();
  // droplets while pouring
  if (pouring) {
    ctx.fillStyle = '#4aa8e0';
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.arc(40 + i * 4, -8 + i * 7, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawCrop(ctx, cropId, cx, baseY, size, stage, time, water) {
  const crop = cropById(cropId);
  if (!crop) return;
  const sway = Math.sin(time * 1.6 + cx * 0.05) * 2;
  ctx.save();
  ctx.translate(cx + sway, baseY);
  if (stage === 0) {
    // seeds: three dots pressed into the soil
    ctx.fillStyle = '#3a2412';
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.arc(dx, -4, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 1) {
    // sprout: two small leaves
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -size * 0.35);
    ctx.stroke();
    ctx.fillStyle = '#7ed957';
    ctx.beginPath();
    ctx.ellipse(-size * 0.18, -size * 0.32, size * 0.2, size * 0.1, -0.6, 0, Math.PI * 2);
    ctx.ellipse(size * 0.18, -size * 0.32, size * 0.2, size * 0.1, 0.6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // stem and leaves for stages 2-4
    const h = size * (stage === 2 ? 0.55 : stage === 3 ? 0.75 : 0.85);
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(4, -h / 2, 0, -h);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(-size * 0.22, -h * 0.55, size * 0.24, size * 0.12, -0.5, 0, Math.PI * 2);
    ctx.ellipse(size * 0.22, -h * 0.4, size * 0.24, size * 0.12, 0.5, 0, Math.PI * 2);
    ctx.fill();
    if (stage === 3) {
      // bud in the crop's colour
      ctx.fillStyle = crop.colour;
      ctx.beginPath();
      ctx.arc(0, -h - 4, size * 0.16, 0, Math.PI * 2);
      ctx.fill();
    } else if (stage === 4) {
      // ripe: the full crop icon, slightly larger, with a soft glow
      ctx.shadowColor = '#fff7ae';
      ctx.shadowBlur = 12;
      drawCropIcon(ctx, cropId, 0, -h - 6, size * 1.15);
      ctx.shadowBlur = 0;
    }
  }
  // thirsty marker: a dry crack and a droplet outline when the soil is dry
  if (water <= 0 && stage > 0 && stage < 4) {
    ctx.fillStyle = '#e8a91c';
    ctx.font = `700 ${Math.round(size * 0.5)}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('💧', size * 0.55, -size * 0.5);
  }
  ctx.restore();
}

function drawPlot(ctx, plot, rect, hovered, time) {
  const wet = plot.water > 0;
  ctx.fillStyle = wet ? PALETTE.soilWet : PALETTE.soil;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.fill();
  // soil furrows
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(rect.x + 10, rect.y + (rect.h / 4) * i);
    ctx.lineTo(rect.x + rect.w - 10, rect.y + (rect.h / 4) * i);
    ctx.stroke();
  }
  if (plot.crop) {
    drawCrop(ctx, plot.crop, rect.x + rect.w / 2, rect.y + rect.h - 12, 34, plot.stage, time, plot.water);
    // stage label + water bar
    const crop = cropById(plot.crop);
    text(ctx, `${crop.name} · ${STAGE_NAMES[plot.stage]}`, rect.x + 10, rect.y + 16, 12, '#ffe9c4', 'left', '700');
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    roundRect(ctx, rect.x + 10, rect.y + rect.h - 12, 90, 6, 3);
    ctx.fill();
    ctx.fillStyle = PALETTE.water;
    roundRect(ctx, rect.x + 10, rect.y + rect.h - 12, 90 * (plot.water / 100), 6, 3);
    ctx.fill();
    if (plot.stage >= 4) {
      // ripe pulse: the plot is ready to harvest
      const pulse = 0.5 + 0.5 * Math.sin(time * 4);
      ctx.strokeStyle = `rgba(255, 210, 63, ${0.5 + pulse * 0.5})`;
      ctx.lineWidth = 3;
      roundRect(ctx, rect.x + 2, rect.y + 2, rect.w - 4, rect.h - 4, 10);
      ctx.stroke();
      text(ctx, '★ RIPE', rect.x + rect.w - 10, rect.y + 16, 12, '#ffd23f', 'right', '700');
    }
  } else {
    text(ctx, 'empty soil', rect.x + rect.w / 2, rect.y + rect.h / 2 + 4, 13, 'rgba(255,233,196,0.55)', 'center', '600');
  }
  // pop effects
  if (plot.justWatered > 0) {
    ctx.fillStyle = `rgba(74,168,224,${plot.justWatered})`;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.arc(rect.x + 30 + i * 22, rect.y + 20 + ((i * 7) % 14), 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (plot.justPlanted > 0) {
    text(ctx, 'planted!', rect.x + rect.w / 2, rect.y + 26, 14, `rgba(255,255,255,${plot.justPlanted})`, 'center', '700');
  }
  if (plot.justHarvested > 0) {
    text(ctx, '+coins!', rect.x + rect.w / 2, rect.y + 26, 14, `rgba(255,210,63,${plot.justHarvested})`, 'center', '700');
  }
  if (hovered) {
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 3;
    roundRect(ctx, rect.x + 1, rect.y + 1, rect.w - 2, rect.h - 2, 10);
    ctx.stroke();
  }
}

function drawTopBar(ctx, world) {
  const L = layout();
  const bar = L.topBar;
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(bar.x, bar.y + bar.h - 3, bar.w, 3);
  // title
  text(ctx, '🌻 Sprout & Season', 24, 46, 30, PALETTE.text, 'left', '800');
  // season calendar: seven day boxes for the current season
  const season = world.season();
  const calX = 400;
  text(ctx, `${season.icon} ${season.name} · Day ${world.dayInSeason()}/${DAYS_PER_SEASON}`, calX, 30, 16, PALETTE.text, 'left', '700');
  for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
    const x = calX + d * 34;
    const isToday = d === world.dayInSeason() - 1;
    const isPast = d < world.dayInSeason() - 1;
    ctx.fillStyle = isToday ? '#ffd23f' : isPast ? '#d8e8c8' : '#ffffff';
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1.5;
    roundRect(ctx, x, 38, 28, 26, 6);
    ctx.fill();
    ctx.stroke();
    text(ctx, String(d + 1), x + 14, 57, 13, PALETTE.text, 'center', '700');
  }
  text(ctx, `${world.weather.icon} ${world.weather.name}`, calX + 250, 30, 15, PALETTE.muted, 'left', '600');
  text(ctx, `Day ${world.day}/${TOTAL_DAYS}`, calX + 250, 57, 13, PALETTE.muted, 'left', '600');
  // coins and score, right
  text(ctx, `🪙 ${world.coins} coins`, 1060, 32, 20, PALETTE.text, 'left', '800');
  text(ctx, `Score ${world.score}`, 1060, 58, 15, PALETTE.muted, 'left', '600');
}

function drawSeedCard(ctx, card, world, hovered) {
  const crop = card.crop;
  const selected = world.tool === 'seed' && world.selectedCrop === crop.id;
  const out = world.seeds[crop.id] <= 0;
  ctx.fillStyle = selected ? '#fff3c4' : PALETTE.panel;
  ctx.strokeStyle = selected ? PALETTE.gold : PALETTE.panelEdge;
  ctx.lineWidth = selected ? 3 : 1.5;
  roundRect(ctx, card.x, card.y, card.w, card.h, 10);
  ctx.fill();
  ctx.stroke();
  drawCropIcon(ctx, crop.id, card.x + 26, card.y + 26, 34);
  text(ctx, crop.name, card.x + 48, card.y + 24, 15, PALETTE.text, 'left', '700');
  text(ctx, crop.desc, card.x + 48, card.y + 42, 11, PALETTE.muted, 'left', '600');
  text(ctx, `Seeds ×${world.seeds[crop.id]}`, card.x + 14, card.y + 66, 13, out ? PALETTE.danger : PALETTE.text, 'left', '700');
  text(ctx, `Buy ${crop.seedCost}🪙 [${crop.key}]`, card.x + 14, card.y + 86, 12, PALETTE.muted, 'left', '600');
  if (hovered) {
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2;
    roundRect(ctx, card.x + 1, card.y + 1, card.w - 2, card.h - 2, 10);
    ctx.stroke();
  }
}

function drawBottomBar(ctx, world, hover) {
  const L = layout();
  // seed inventory
  L.seedCards.forEach((card) => drawSeedCard(ctx, card, world, hover.kind === 'seed' && hover.index === CROPS.indexOf(card.crop)));
  // tool box: the watering can in hand
  const tb = L.toolBox;
  const canSelected = world.tool === 'water';
  ctx.fillStyle = canSelected ? '#dff0ff' : PALETTE.panel;
  ctx.strokeStyle = canSelected ? PALETTE.water : PALETTE.panelEdge;
  ctx.lineWidth = canSelected ? 3 : 1.5;
  roundRect(ctx, tb.x, tb.y, tb.w, tb.h, 10);
  ctx.fill();
  ctx.stroke();
  drawWateringCan(ctx, tb.x + 24, tb.y + 48, 0.7, -0.15, false);
  text(ctx, 'Watering Can', tb.x + 58, tb.y + 28, 12, PALETTE.text, 'left', '700');
  text(ctx, canSelected ? 'in hand [W]' : 'press W', tb.x + 58, tb.y + 48, 11, PALETTE.muted, 'left', '600');
  text(ctx, 'Click a plot', tb.x + 58, tb.y + 68, 10, PALETTE.muted, 'left', '600');
  // harvest inventory
  const hb = L.harvestBox;
  ctx.fillStyle = PALETTE.panel;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  roundRect(ctx, hb.x, hb.y, hb.w, hb.h, 10);
  ctx.fill();
  ctx.stroke();
  text(ctx, '🧺 Harvest', hb.x + 12, hb.y + 22, 14, PALETTE.text, 'left', '700');
  CROPS.forEach((crop, i) => {
    const x = hb.x + 12 + (i % 2) * 86;
    const y = hb.y + 46 + Math.floor(i / 2) * 24;
    drawCropIcon(ctx, crop.id, x + 8, y + 2, 18);
    text(ctx, `×${world.harvested[crop.id]}`, x + 22, y + 8, 13, PALETTE.text, 'left', '700');
  });
  // buttons
  const btn = (rect, label, sub, active) => {
    ctx.fillStyle = active ? PALETTE.button : '#f3e8cf';
    ctx.strokeStyle = PALETTE.buttonEdge;
    ctx.lineWidth = 1.5;
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
    ctx.fill();
    ctx.stroke();
    text(ctx, label, rect.x + rect.w / 2, rect.y + (sub ? 20 : 28), 15, active ? '#ffffff' : PALETTE.text, 'center', '700');
    if (sub) text(ctx, sub, rect.x + rect.w / 2, rect.y + 36, 11, active ? '#e8f5d8' : PALETTE.muted, 'center', '600');
  };
  btn(L.endDayButton, '🌙 End Day', '[Space]', hover.kind === 'endDay');
  btn(L.pauseButton, '⏸ Pause', '[P]', hover.kind === 'pause');
  btn(L.muteButton, '🔊 Sound', '[M]', hover.kind === 'mute');
  btn(L.helpButton, '❓ Help', '[H]', hover.kind === 'help');
  // message bar
  const mb = L.messageBar;
  ctx.fillStyle = 'rgba(255,248,231,0.92)';
  roundRect(ctx, mb.x, mb.y, mb.w, mb.h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, world.message, mb.x + 16, mb.y + 26, 15, PALETTE.text, 'left', '600');
  text(ctx, 'Keys: 1-4 seeds · W watering can · Space end day · P pause · M sound', mb.x + 16, mb.y + 48, 12, PALETTE.muted, 'left', '600');
}

function drawGarden(ctx, world, hover, time) {
  const L = layout();
  const season = world.season();
  // sky and grass by season
  const sky = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  sky.addColorStop(0, season.sky);
  sky.addColorStop(1, '#fdf6dd');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 72, FIELD.width, FIELD.height - 72);
  // scattered wildflowers on the grass
  for (let i = 0; i < 24; i += 1) {
    const fx = ((i * 137) % 1240) + 20;
    const fy = 80 + ((i * 89) % 520);
    if (fx > 640 && fx < 660) continue;
    ctx.fillStyle = ['#ff8fb3', '#ffffff', '#ffd23f'][i % 3];
    ctx.beginPath();
    ctx.arc(fx, fy, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // beds
  world.beds.forEach((bed, bi) => {
    const rect = L.beds[bi];
    ctx.fillStyle = PALETTE.bedEdge;
    roundRect(ctx, rect.x - 6, rect.y - 6, rect.w + 12, rect.h + 12, 14);
    ctx.fill();
    ctx.fillStyle = '#a9743f';
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
    ctx.fill();
    text(ctx, bed.name, rect.x + 12, rect.y + 22, 13, '#ffe9c4', 'left', '700');
    bed.plots.forEach((plot, pi) => {
      const isHover = hover.kind === 'plot' && hover.bed === bi && hover.plot === pi;
      drawPlot(ctx, plot, rect.plots[pi], isHover, time);
    });
  });
  drawTopBar(ctx, world);
  drawBottomBar(ctx, world, hover);
}

function overlay(ctx, title, lines, footer) {
  ctx.fillStyle = 'rgba(30, 22, 10, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.panel;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, 340, 150, 600, 500, 18);
  ctx.fill();
  ctx.stroke();
  text(ctx, title, 640, 220, 40, PALETTE.text, 'center', '800');
  let y = 270;
  for (const line of lines) {
    text(ctx, line, 640, y, 17, PALETTE.text, 'center', '600');
    y += 30;
  }
  if (footer) text(ctx, footer, 640, 610, 16, PALETTE.muted, 'center', '600');
}

function drawTitle(ctx, world, best) {
  drawGarden(ctx, world, { kind: 'none' }, 0);
  overlay(ctx, '🌻 Sprout & Season', [
    'Grow a garden through four seasons in 28 days.',
    'Plant seeds, water them, harvest at the right moment —',
    'crops pay more in their favourite season.',
    '',
    'Click a seed card, then a plot to plant.',
    '💧 Press W for the watering can, click a plot to water.',
    '🌙 Press Space (or End Day) to sleep and grow the garden.',
    '',
    best > 0 ? `Best score so far: ${best}` : 'Your first garden awaits!',
  ], 'Click anywhere or press Enter to start');
}

function drawPause(ctx, world) {
  drawGarden(ctx, world, { kind: 'none' }, 0);
  overlay(ctx, '⏸ Paused', [
    'The garden waits for you.',
    '',
    '1-4 pick a seed · W watering can',
    'Space ends the day · M toggles sound',
  ], 'Press P or click to keep gardening');
}

function drawSummary(ctx, world, best) {
  drawGarden(ctx, world, { kind: 'none' }, 0);
  const lines = [
    `The year is over — ${world.season().name} has passed.`,
    '',
    `🌾 Crops harvested: ${world.harvestedTotal}`,
    `🪙 Coins earned: ${world.earnedTotal}`,
    `⭐ Final score: ${world.score}`,
    `🏅 Grade: ${world.grade()}`,
    '',
    ...CROPS.map((c) => `${c.name}: ${world.harvested[c.id]} harvested`),
    '',
    best > 0 ? `Best score: ${Math.max(best, world.score)}` : '',
  ];
  overlay(ctx, '🌻 Season\'s End', lines, 'Press Enter to plant a new garden');
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  return {
    draw(world, screen, ui, time) {
      ctx.save();
      ctx.clearRect(0, 0, FIELD.width, FIELD.height);
      if (screen === SCREEN_TITLE) drawTitle(ctx, world, ui.best);
      else if (screen === SCREEN_PAUSE) drawPause(ctx, world);
      else if (screen === SCREEN_OVER) drawSummary(ctx, world, ui.best);
      else drawGarden(ctx, world, ui.hover, time);
      // the watering can in the player's hand follows the mouse
      if (screen === SCREEN_PLAY && ui.mouse) {
        if (world.tool === 'water') {
          drawWateringCan(ctx, ui.mouse.x + 8, ui.mouse.y - 6, 1, -0.35, ui.pouring);
        } else {
          // seed packet in hand
          const crop = cropById(world.selectedCrop);
          ctx.save();
          ctx.translate(ui.mouse.x + 10, ui.mouse.y - 8);
          ctx.rotate(-0.2);
          ctx.fillStyle = '#fff8e7';
          ctx.strokeStyle = PALETTE.panelEdge;
          ctx.lineWidth = 1.5;
          roundRect(ctx, -12, -16, 24, 32, 4);
          ctx.fill();
          ctx.stroke();
          drawCropIcon(ctx, crop.id, 0, -2, 20);
          ctx.restore();
        }
      }
      ctx.restore();
    },
  };
}
