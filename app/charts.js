// Hearth — small canvas charts, drawn by hand. No chart library, no network.
// Every chart scales for retina screens and draws nothing when there is no data.

import { money } from "./format.js";

/** Set up a canvas for crisp drawing at the device pixel ratio. Returns the 2d context. */
function setupCanvas(canvas, cssHeight) {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(cssHeight * dpr);
  canvas.style.height = `${cssHeight}px`;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height: cssHeight };
}

const FONT = '600 12px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

/**
 * Donut of spending by category.
 * slices: [{ name, color, spent }] (cents). centerLabel is drawn under the total.
 */
export function drawDonut(canvas, slices, totalCents) {
  const { ctx, width, height } = setupCanvas(canvas, 220);
  ctx.clearRect(0, 0, width, height);
  const cx = width / 2;
  const cy = height / 2;
  const outer = Math.min(width, height) / 2 - 14;
  const inner = outer * 0.62;
  const shown = slices.filter((s) => s.spent > 0);
  if (shown.length === 0 || totalCents <= 0) {
    ctx.fillStyle = "#8a8177";
    ctx.font = FONT;
    ctx.textAlign = "center";
    ctx.fillText("No spending yet this month", cx, cy);
    return;
  }
  let angle = -Math.PI / 2;
  for (const s of shown) {
    const sweep = (s.spent / totalCents) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    angle += sweep;
  }
  // Punch the hole.
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";
  // Centre label.
  ctx.fillStyle = "#211d17";
  ctx.font = '700 22px Georgia, "Palatino Linotype", serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(money(totalCents), cx, cy - 9);
  ctx.fillStyle = "#57504a";
  ctx.font = FONT;
  ctx.fillText("spent this month", cx, cy + 13);
}

/**
 * Vertical bars for a series of months.
 * points: [{ label, income, spending }] (cents). Draws spending bars with an
 * income marker line, plus a light baseline.
 */
export function drawTrend(canvas, points) {
  const { ctx, width, height } = setupCanvas(canvas, 220);
  ctx.clearRect(0, 0, width, height);
  const pad = { top: 18, right: 8, bottom: 26, left: 52 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const max = Math.max(1, ...points.map((p) => Math.max(p.income, p.spending)));
  const nice = Math.ceil(max / 100000) * 100000;
  const barW = Math.min(46, plotW / points.length / 2.4);
  const gap = (plotW - barW * points.length) / (points.length + 1);

  // Gridlines + y labels.
  ctx.font = FONT;
  ctx.fillStyle = "#8a8177";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  for (let i = 0; i <= 4; i += 1) {
    const v = (nice * i) / 4;
    const y = pad.top + plotH - (v / nice) * plotH;
    ctx.strokeStyle = i === 0 ? "#e7ddcc" : "#f0e8d8";
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(width - pad.right, y);
    ctx.stroke();
    ctx.fillText(`$${Math.round(v / 100)}`, pad.left - 7, y);
  }

  points.forEach((p, i) => {
    const x = pad.left + gap + i * (barW + gap);
    const spendH = (p.spending / nice) * plotH;
    const y = pad.top + plotH - spendH;
    ctx.fillStyle = "#1d4d3b";
    roundRect(ctx, x, y, barW, spendH, 4);
    ctx.fill();
    // Income tick above the bar.
    const incY = pad.top + plotH - (p.income / nice) * plotH;
    ctx.strokeStyle = "#d9a441";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 3, incY);
    ctx.lineTo(x + barW + 3, incY);
    ctx.stroke();
    ctx.lineWidth = 1;
    // Month label.
    ctx.fillStyle = "#57504a";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(p.label, x + barW / 2, pad.top + plotH + 8);
  });

  // Legend, top right: swatch then label, left to right.
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#1d4d3b";
  ctx.fillRect(width - 172, 4, 10, 10);
  ctx.fillStyle = "#57504a";
  ctx.fillText("Spending", width - 158, 9);
  ctx.strokeStyle = "#d9a441";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(width - 86, 9);
  ctx.lineTo(width - 70, 9);
  ctx.stroke();
  ctx.fillStyle = "#57504a";
  ctx.fillText("Income", width - 64, 9);
}

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, 0);
  ctx.arcTo(x, y + h, x, y, 0);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}
