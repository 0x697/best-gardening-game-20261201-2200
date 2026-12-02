// render.js — everything the eye sees in the garden: soil, beds, crops at every
// growth stage, pests, moisture, and the watering can that follows your hand.
import { CROPS, growthStage } from './crops.js';
import { PLOT_W, PLOT_H } from './soil.js';

const BED_X = 66;
const BED_GAP = 16;
const TOP = 18;

// Shape family each crop draws with: leafy, vine, bush, flower, root, round, glow.
const SHAPE = {
  moonlettuce: 'leafy', dawnlettuce: 'leafy', lumenleek: 'leafy',
  embertomato: 'vine', starbean: 'vine', voidpepper: 'vine',
  frostberry: 'bush', sunpetal: 'flower',
  crystalcarrot: 'root', glacierroot: 'root',
  ghostpumpkin: 'round', titanmelon: 'round',
  blazechili: 'vine',
};

export function bedTop(bedIndex) {
  return TOP + bedIndex * (PLOT_H + BED_GAP);
}

export function plotRect(bed, plot) {
  return { x: BED_X + plot * PLOT_W, y: bedTop(bed), w: PLOT_W - 6, h: PLOT_H };
}

/** Which plot, if any, sits under canvas point (x, y)? */
export function plotAt(x, y, state) {
  for (let b = 0; b < state.beds.length; b++) {
    for (let p = 0; p < state.beds[b].length; p++) {
      const r = plotRect(b, p);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return { bed: b, plot: p };
    }
  }
  return null;
}

function soilColor(moisture) {
  // Dry soil is pale dust; wet soil is dark and rich.
  const t = moisture / 100;
  const r = Math.round(122 - 62 * t);
  const g = Math.round(86 - 44 * t);
  const b = Math.round(52 - 26 * t);
  return `rgb(${r},${g},${b})`;
}

function drawLeaf(ctx, x, y, size, color, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -size / 2, size * 0.32, size / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCrop(ctx, cx, baseY, crop, stage, ripe) {
  const size = [10, 22, 34, 44][stage];
  const shape = SHAPE[crop.id] || 'leafy';
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#2f5a26';
  // Stem.
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.lineTo(cx, baseY - size);
  ctx.stroke();
  if (stage === 0) {
    // Sprout: two tiny leaves.
    drawLeaf(ctx, cx - 4, baseY - 8, 12, crop.color, -0.7);
    drawLeaf(ctx, cx + 4, baseY - 8, 12, crop.dark, 0.7);
    return;
  }
  if (shape === 'leafy') {
    for (let i = -2; i <= 2; i++) drawLeaf(ctx, cx + i * 6, baseY - size * 0.55, size * 0.8, i % 2 ? crop.dark : crop.color, i * 0.45);
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(cx, baseY - size * 0.35, size * 0.42, 0, Math.PI * 2);
    ctx.fill();
  } else if (shape === 'vine') {
    ctx.beginPath();
    ctx.moveTo(cx, baseY - size);
    ctx.quadraticCurveTo(cx - 14, baseY - size * 0.6, cx - 8, baseY - size * 0.25);
    ctx.quadraticCurveTo(cx + 12, baseY - size * 0.7, cx + 10, baseY - size * 0.3);
    ctx.stroke();
    drawLeaf(ctx, cx - 10, baseY - size * 0.7, size * 0.7, crop.dark, -0.9);
    drawLeaf(ctx, cx + 10, baseY - size * 0.75, size * 0.7, crop.color, 0.9);
  } else if (shape === 'bush') {
    ctx.fillStyle = crop.dark;
    ctx.beginPath();
    ctx.arc(cx - 10, baseY - size * 0.5, size * 0.34, 0, Math.PI * 2);
    ctx.arc(cx + 10, baseY - size * 0.5, size * 0.34, 0, Math.PI * 2);
    ctx.arc(cx, baseY - size * 0.75, size * 0.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (shape === 'flower') {
    ctx.fillStyle = crop.color;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * size * 0.28, baseY - size - Math.sin(a) * size * 0.28, size * 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(cx, baseY - size, size * 0.18, 0, Math.PI * 2);
    ctx.fill();
    drawLeaf(ctx, cx - 8, baseY - size * 0.4, size * 0.6, crop.dark, -0.8);
    drawLeaf(ctx, cx + 8, baseY - size * 0.4, size * 0.6, crop.dark, 0.8);
  } else if (shape === 'root') {
    drawLeaf(ctx, cx - 6, baseY - size * 0.7, size * 0.8, crop.dark, -0.6);
    drawLeaf(ctx, cx + 6, baseY - size * 0.7, size * 0.8, crop.color, 0.6);
    drawLeaf(ctx, cx, baseY - size * 0.85, size * 0.9, crop.color, 0);
  } else if (shape === 'round') {
    ctx.fillStyle = crop.color;
    ctx.strokeStyle = crop.dark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, baseY - size * 0.32, size * 0.55, size * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  // Glow crops shimmer.
  if (shape === 'glow' || crop.id === 'lumenleek') {
    ctx.fillStyle = 'rgba(220,255,190,0.5)';
    ctx.beginPath();
    ctx.arc(cx, baseY - size * 0.5, size * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Ripe fruit: bright dots on the plant.
  if (ripe) {
    ctx.fillStyle = crop.color;
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 1;
    const spots = [[-12, -size * 0.55], [10, -size * 0.7], [0, -size * 0.4], [-4, -size * 0.85]];
    for (const [dx, dy] of spots) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY + dy, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Ripe shimmer ring.
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(cx, baseY - size * 0.5, size * 0.75, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

/** A little brass moth with a warning mark: the pest. */
function drawPest(ctx, x, y, t) {
  const flap = Math.sin(t / 180) * 0.4;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#5a4a6b';
  ctx.beginPath();
  ctx.ellipse(-7, -4 * flap, 8, 5, -0.5 - flap, 0, Math.PI * 2);
  ctx.ellipse(7, -4 * flap, 8, 5, 0.5 + flap, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e2438';
  ctx.beginPath();
  ctx.ellipse(0, 0, 3, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8442e';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', 0, -14);
  ctx.restore();
}

/** The watering can, drawn at the cursor when that tool is in hand. */
export function drawWateringCan(ctx, x, y, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  // Spout.
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-14, -6);
  ctx.lineTo(-30, -16);
  ctx.stroke();
  // Body.
  ctx.fillStyle = '#d9a441';
  ctx.strokeStyle = '#a8761f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-16, -14, 32, 26, 5);
  ctx.fill();
  ctx.stroke();
  // Handle.
  ctx.strokeStyle = '#a8761f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(16, 0, 8, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  // Water drops falling from the spout.
  ctx.fillStyle = '#6fb7e8';
  for (const [dx, dy] of [[-32, -10], [-36, 0], [-30, 10]]) {
    ctx.beginPath();
    ctx.arc(dx, dy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Paint the whole garden onto the canvas. */
export function drawGarden(ctx, state, ui, now) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  // Grass.
  const grass = ctx.createLinearGradient(0, 0, 0, H);
  grass.addColorStop(0, '#7fae56');
  grass.addColorStop(1, '#5d8a3e');
  ctx.fillStyle = grass;
  ctx.fillRect(0, 0, W, H);
  // Grass texture: speckles.
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  for (let i = 0; i < 120; i++) {
    const x = (i * 97) % W;
    const y = (i * 61) % H;
    ctx.fillRect(x, y, 3, 2);
  }
  // Rain sheen.
  if (state.weather.kind === 'rain') {
    ctx.fillStyle = 'rgba(120,160,220,0.12)';
    ctx.fillRect(0, 0, W, H);
  }

  ctx.font = 'bold 12px sans-serif';
  for (let b = 0; b < state.beds.length; b++) {
    const top = bedTop(b);
    // Bed label.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(8, top + 30, 52, 22);
    ctx.fillStyle = '#f4ead3';
    ctx.textAlign = 'center';
    ctx.fillText(`BED ${b + 1}`, 34, top + 45);
    // Wooden bed frame.
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(BED_X - 6, top - 5, 6 * PLOT_W + 6, PLOT_H + 10);
    ctx.fillStyle = '#8a613a';
    ctx.fillRect(BED_X - 6, top - 5, 6 * PLOT_W + 6, 4);
    for (let p = 0; p < state.beds[b].length; p++) {
      const plot = state.beds[b][p];
      const r = plotRect(b, p);
      // Soil.
      ctx.fillStyle = soilColor(plot.moisture);
      ctx.fillRect(r.x, r.y, r.w, r.h);
      // Furrows.
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 1;
      for (let f = 1; f <= 3; f++) {
        ctx.beginPath();
        ctx.moveTo(r.x + 4, r.y + (r.h / 4) * f);
        ctx.lineTo(r.x + r.w - 4, r.y + (r.h / 4) * f);
        ctx.stroke();
      }
      // Fertility: pale when spent.
      if (plot.fertility < 35) {
        ctx.fillStyle = 'rgba(240,220,170,0.25)';
        ctx.fillRect(r.x, r.y, r.w, r.h);
      }
      // Crop.
      if (plot.crop) {
        const crop = CROPS[plot.crop];
        const stage = growthStage(crop, plot.progress);
        drawCrop(ctx, r.x + r.w / 2, r.y + r.h - 16, crop, stage, stage === 3);
      }
      // Moisture bar.
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(r.x + 6, r.y + r.h - 9, r.w - 12, 5);
      ctx.fillStyle = '#5fb7e8';
      ctx.fillRect(r.x + 6, r.y + r.h - 9, (r.w - 12) * (plot.moisture / 100), 5);
      // Pest.
      if (plot.pest) drawPest(ctx, r.x + r.w - 16, r.y + 16, now);
      // Hover highlight.
      if (ui.hover && ui.hover.bed === b && ui.hover.plot === p) {
        ctx.strokeStyle = '#ffd94d';
        ctx.lineWidth = 3;
        ctx.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
      }
    }
  }

  // Watering can follows the mouse over the garden.
  if (ui.tool === 'water' && ui.mouse) {
    drawWateringCan(ctx, ui.mouse.x, ui.mouse.y - 8, -0.15);
  }
}
