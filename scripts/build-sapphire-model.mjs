#!/usr/bin/env node
// Builds the Sapphire Value Calculator model from the Blue Nile sapphire dataset.
//
//   node scripts/build-sapphire-model.mjs            (sapphires)
//   node scripts/build-sapphire-model.mjs --gem ruby (rubies)
//
// Outputs (sapphire / ruby):
//   src/data/{sapphire,ruby}-model.json      — price bands by color and carat (bundled with the page)
//   data-private/{sapphire,ruby}-stones.json  — compact list of real stones for "matching stones"
//
// How it works (no dependencies):
//   1. A shared shape effect is fitted with least squares on log(price), with a smooth
//      carat curve per color. Each shape's effect is shrunk toward zero when it has few stones.
//   2. For each color, at each point on a carat grid, nearby stones (kernel-weighted in log carat)
//      give weighted percentiles of shape-adjusted price: p10, p25, p50, p75, p90.
//   3. Every percentile is forced to never fall as carat rises.
// Sapphire price at one size depends mostly on color quality, origin and treatment, which the
// listings don't state. So the calculator shows a band and lets the visitor pick a quality tier.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const GEMS = {
  sapphire: { file: "blue-nile-sapphires-with-affiliate.md", colors: ["blue", "pink", "yellow", "green"] },
  ruby: { file: "blue-nile-rubies-with-affiliate.md", colors: ["red"] },
  emerald: { file: "blue-nile-emeralds-with-affiliate.md", colors: ["green"], minFloor: 0.85 },
};
const gi = process.argv.indexOf("--gem");
const GEM = gi > -1 ? process.argv[gi + 1] : "sapphire";
if (!GEMS[GEM]) throw new Error(`Unknown --gem ${GEM}`);
const DATASET = path.resolve(ROOT, "../diamondcritics-data", GEMS[GEM].file);

export const COLORS = GEMS[GEM].colors;
// Order matters: stone files store the shape index. Only ever append new shapes at the end.
export const SHAPES = ["oval", "cushion", "round", "emerald", "pear", "heart", "marquise", "radiant", "princess", "asscher"];
const QS = [0.1, 0.25, 0.5, 0.75, 0.9];
const QKEYS = ["p10", "p25", "p50", "p75", "p90"];
const BANDWIDTH = 0.16; // in ln(carat); ~±17% carat
const SHRINK_K = 30;    // shape effect shrink: n / (n + K)
const MIN_NEFF = 10;    // carat range shown only where at least ~10 stones are nearby
const BANDS = [[0.8, 1], [1, 1.5], [1.5, 2], [2, 3], [3, 4], [4, 5], [5, 7], [7, 20]];
// per carat band: count, cheapest / median / priciest real stone, median price per carat
function bandsFor(S) {
  const out = [];
  for (const [lo, hi] of BANDS) {
    const x = S.filter((s) => s.ct >= lo && s.ct < hi).sort((p, q) => p.price - q.price);
    if (x.length < 5) continue;
    const pick = (s) => [s.id, s.shape, s.ct, s.price];
    const ppc = x.map((s) => s.price / s.ct).sort((p, q) => p - q);
    out.push({ lo, hi, n: x.length, min: pick(x[0]), med: pick(x[Math.floor((x.length - 1) / 2)]), max: pick(x[x.length - 1]), ppc: Math.round(ppc[Math.floor((ppc.length - 1) / 2)]) });
  }
  return out;
}

// ---------- 1. Parse ----------
const md = fs.readFileSync(DATASET, "utf8");
const seen = new Set();
const stones = [];
let newest = "";
for (const line of md.split("\n")) {
  const d = line.match(/added (\d{4}-\d{2}-\d{2})/);
  if (d && d[1] > newest) newest = d[1];
  const m = line.match(/^\| (\d+) \| (\w+) \| (\w+) \| ([\d.]+) \| \$([\d,]+) \|/);
  if (!m) continue;
  const s = { id: +m[1], color: m[2].toLowerCase(), shape: m[3].toLowerCase(), ct: +m[4], price: +m[5].replace(/,/g, "") };
  if (seen.has(s.id) || !COLORS.includes(s.color) || !SHAPES.includes(s.shape) || !(s.ct > 0.3) || !(s.price > 100)) continue;
  seen.add(s.id);
  stones.push(s);
}
if (stones.length < 50) throw new Error(`Only ${stones.length} stones parsed — check the dataset path/format.`);

// ---------- 2. Shape effect (least squares) ----------
function solve(A, b) {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = M[r][c] / M[c][c];
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
    }
  }
  return M.map((r, i) => r[n] / r[i]);
}
const otherShapes = SHAPES.slice(1); // oval is the baseline
function features(s) {
  const lc = Math.log(s.ct);
  const f = [];
  for (const c of COLORS) { const on = s.color === c ? 1 : 0; f.push(on, on * lc, on * lc * lc); }
  for (const sh of otherShapes) f.push(s.shape === sh ? 1 : 0);
  return f;
}
const X = stones.map(features), y = stones.map((s) => Math.log(s.price));
const p = X[0].length, XtX = Array.from({ length: p }, () => Array(p).fill(0)), Xty = Array(p).fill(0);
X.forEach((row, i) => { for (let a = 0; a < p; a++) { Xty[a] += row[a] * y[i]; for (let b = 0; b < p; b++) XtX[a][b] += row[a] * row[b]; } });
for (let a = 0; a < p; a++) XtX[a][a] += 1e-3;
const beta = solve(XtX, Xty);
const shapeEffect = { oval: 0 };
const shapeCount = Object.fromEntries(SHAPES.map((sh) => [sh, stones.filter((s) => s.shape === sh).length]));
otherShapes.forEach((sh, i) => {
  const raw = beta[COLORS.length * 3 + i];
  const shrunk = raw * (shapeCount[sh] / (shapeCount[sh] + SHRINK_K));
  shapeEffect[sh] = Math.max(-0.15, Math.min(0.15, shrunk));
});

// ---------- 3. Kernel percentiles per color ----------
function wQuantile(vals, ws, q) {
  const idx = vals.map((v, i) => i).sort((a, b) => vals[a] - vals[b]);
  const tot = ws.reduce((a, b) => a + b, 0);
  let acc = 0;
  for (const i of idx) { acc += ws[i]; if (acc >= q * tot) return vals[i]; }
  return vals[idx[idx.length - 1]];
}
const r2 = (x) => Math.round(x * 100) / 100;
const colors = {};
for (const c of COLORS) {
  const S = stones.filter((s) => s.color === c);
  const cts = S.map((s) => s.ct).sort((a, b) => a - b);
  const minCt = Math.max(GEMS[GEM].minFloor ?? 1, Math.floor(cts[0] * 10) / 10);
  const maxCt = Math.ceil(cts[Math.floor(0.98 * (cts.length - 1))] * 2) / 2; // ignore the top 2% outliers
  const adj = S.map((s) => Math.log(s.price) - shapeEffect[s.shape]);
  const grid = [], q = Object.fromEntries(QKEYS.map((k) => [k, []])), neff = [];
  for (let g = minCt; g <= maxCt + 1e-9; g = r2(g + 0.05)) {
    const lg = Math.log(g);
    const w = S.map((s) => Math.exp(-0.5 * ((Math.log(s.ct) - lg) / BANDWIDTH) ** 2));
    const sw = w.reduce((a, b) => a + b, 0), sw2 = w.reduce((a, b) => a + b * b, 0);
    grid.push(g);
    neff.push(Math.round((sw * sw) / sw2));
    QS.forEach((qq, i) => q[QKEYS[i]].push(wQuantile(adj, w, qq)));
  }
  // monotonic in carat, and ordered across percentiles
  for (const k of QKEYS) for (let i = 1; i < grid.length; i++) q[k][i] = Math.max(q[k][i], q[k][i - 1]);
  for (let i = 0; i < grid.length; i++) for (let j = 1; j < QKEYS.length; j++) q[QKEYS[j]][i] = Math.max(q[QKEYS[j]][i], q[QKEYS[j - 1]][i]);
  for (const k of QKEYS) q[k] = q[k].map((v) => Math.round(Math.exp(v)));
  // keep only the part of the grid with enough nearby stones (effective n >= MIN_NEFF)
  let a = 0, b = grid.length - 1;
  while (a < b && neff[a] < MIN_NEFF) a++;
  while (b > a && neff[b] < MIN_NEFF) b--;
  const cut = (arr) => arr.slice(a, b + 1);
  const shapeN = Object.fromEntries(SHAPES.map((sh) => [sh, S.filter((s) => s.shape === sh).length]));
  colors[c] = {
    n: S.length, minCt: grid[a], maxCt: grid[b], grid: cut(grid), ...Object.fromEntries(QKEYS.map((k) => [k, cut(q[k])])), neff: cut(neff),
    minPrice: Math.min(...S.map((s) => s.price)), maxPrice: Math.max(...S.map((s) => s.price)), shapeN, bands: bandsFor(S),
  };
}

// ---------- 4. Accuracy check: how often a real stone falls inside its p10–p90 band ----------
function bandAt(c, ct) {
  const m = colors[c];
  const x = Math.min(m.maxCt, Math.max(m.minCt, ct));
  let i = Math.min(m.grid.length - 2, Math.max(0, Math.floor((x - m.minCt) / 0.05)));
  const t = (x - m.grid[i]) / (m.grid[i + 1] - m.grid[i]);
  const L = (k) => Math.exp(Math.log(m[k][i]) * (1 - t) + Math.log(m[k][i + 1]) * t);
  return { p10: L("p10"), p90: L("p90") };
}
let inside = 0, counted = 0;
for (const s of stones) {
  if (s.ct > colors[s.color].maxCt) continue;
  const b = bandAt(s.color, s.ct), mult = Math.exp(shapeEffect[s.shape]);
  counted++;
  if (s.price >= b.p10 * mult * 0.999 && s.price <= b.p90 * mult * 1.001) inside++;
}

const out = {
  built: new Date().toISOString().slice(0, 10),
  newestPriceDate: newest,
  total: stones.length,
  colors,
  shapes: Object.fromEntries(SHAPES.map((sh) => [sh, { effect: Math.round(shapeEffect[sh] * 1000) / 1000, n: shapeCount[sh] }])),
  coverageP10P90: Math.round((inside / counted) * 100) / 100,
};
fs.mkdirSync(path.join(ROOT, "src/data"), { recursive: true });
fs.writeFileSync(path.join(ROOT, `src/data/${GEM}-model.json`), JSON.stringify(out));
fs.mkdirSync(path.join(ROOT, "data-private"), { recursive: true });
fs.writeFileSync(
  path.join(ROOT, `data-private/${GEM}-stones.json`),
  JSON.stringify(stones.map((s) => [s.id, COLORS.indexOf(s.color), SHAPES.indexOf(s.shape), s.ct, s.price])),
);

console.log(`Parsed ${stones.length} ${GEM} listings (newest ${newest}).`);
for (const c of COLORS) console.log(`  ${c}: ${colors[c].n} stones, carat grid ${colors[c].minCt}–${colors[c].maxCt}`);
console.log("Shape effects:", Object.entries(out.shapes).map(([k, v]) => `${k} ${(v.effect * 100).toFixed(0)}% (n=${v.n})`).join(", "));
console.log(`In-band (p10–p90) coverage: ${Math.round(out.coverageP10P90 * 100)}% of ${counted} stones`);
