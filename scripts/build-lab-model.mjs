// Builds the lab-grown diamond price model from the fresh lab snapshot.
//   node scripts/build-lab-model.mjs
// Reads  ../diamondcritics-data/blue-nile-lab-diamonds-with-affiliate.md  (only rows with the newest Price date)
// Writes src/data/lab-model.json and data-private/lab-stones-<shape>.json
//
// Method (two steps, both checked on stones held out of the fit):
//  1. Grade effects: robust ridge regression on ln(price) with a per-shape cubic in ln(carat)
//     plus color, clarity, cut and grading-lab terms. This isolates what each grade is worth.
//  2. Size curve: for each shape, every stone's price is moved to a reference grade (G, VS1, Ideal, IGI)
//     using step 1, then kernel-weighted percentiles along carat give the p10…p90 band. No straight-line
//     assumption about size, so price jumps at 1 ct, 2 ct and so on are kept.

import fs from "node:fs";
import path from "node:path";

const ROOT = path.dirname(new URL(import.meta.url).pathname) + "/..";
const SRC = path.resolve(ROOT, "../diamondcritics-data/blue-nile-lab-diamonds-with-affiliate.md");

export const SHAPES = ["round", "oval", "cushion", "cushion-brilliant", "emerald", "pear", "radiant", "princess", "marquise", "asscher", "heart"];
export const COLORS = ["D", "E", "F", "G", "H", "I", "J", "K", "L", "M"];
export const CLARITIES = ["FL", "IF", "VVS1", "VVS2", "VS1", "VS2", "SI1", "SI2", "I1"];
export const CUTS = ["Super Ideal", "Ideal", "Excellent", "Very Good", "Good"];
export const LABS = ["IGI", "GIA", "GCAL"];
const REF = { color: "G", clarity: "VS1", cut: "Ideal", lab: "IGI" };

// ── parse ──
// Retail lists two kinds of cushion with very different prices: "Cushion Modified" (most stones, priced as "cushion")
// and the classic cushion brilliant (natural ones sell for 30-80% more at the same grades), kept as its own shape.
function shapeOf(raw) {
  const s = raw.toLowerCase().replace(" (modified)", "");
  return s === "cushion" && !/modified/i.test(raw) ? "cushion-brilliant" : s;
}
const md = fs.readFileSync(SRC, "utf8");
const all = [];
for (const line of md.split("\n")) {
  const m = line.match(/^\| (\d+) \| ([^|]+) \| ([\d.]+) \| ([D-M]) \| ([A-Z0-9]+) \| ([^|]+) \| ([^|]+) \| \$([\d,]+) \| ([^|]+) \| ([^|]+) \|/);
  if (!m) continue;
  const [, id, shapeRaw, ct, color, clarity, lab, cut, price, was, date] = m.map((s) => s.trim());
  all.push({
    id: +id, shape: shapeOf(shapeRaw), modified: /modified/i.test(shapeRaw),
    ct: +ct, color, clarity, lab, cut, price: +price.replace(/,/g, ""), was: was === "-" ? null : +was.replace(/[$,]/g, ""), date,
  });
}
const newest = all.map((s) => s.date).filter((d) => /^\d{4}-/.test(d)).sort().pop();
const stones = all.filter((s) => s.date === newest && SHAPES.includes(s.shape) && LABS.includes(s.lab) && CUTS.includes(s.cut) && COLORS.includes(s.color) && CLARITIES.includes(s.clarity));
console.log(`newest ${newest}: ${stones.length} stones (of ${all.length} rows)`);

// ── step 1: grade effects ──
const NAMES = [];
for (const s of SHAPES) for (const k of [0, 1, 2, 3]) NAMES.push(`${s}:x${k}`);
for (const c of COLORS) if (c !== REF.color) NAMES.push(`color:${c}`);
for (const c of CLARITIES) if (c !== REF.clarity) NAMES.push(`clarity:${c}`);
for (const c of CUTS) if (c !== REF.cut) NAMES.push(`cut:${c}`);
for (const c of LABS) if (c !== REF.lab) NAMES.push(`lab:${c}`);
const IDX = Object.fromEntries(NAMES.map((n, i) => [n, i]));
const X0 = Math.log(1.5);
function feats(s) {
  const x = Array(NAMES.length).fill(0);
  const lx = Math.log(s.ct) - X0;
  [1, lx, lx * lx, lx * lx * lx].forEach((v, k) => { x[IDX[`${s.shape}:x${k}`]] = v; });
  for (const [g, v] of [["color", s.color], ["clarity", s.clarity], ["cut", s.cut], ["lab", s.lab]]) {
    const i = IDX[`${g}:${v}`];
    if (i !== undefined) x[i] = 1;
  }
  return x;
}
function solve(A, b) {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < n; r++) {
      if (r === c || !M[r][c]) continue;
      const f = M[r][c] / M[c][c];
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
    }
  }
  return M.map((r, i) => r[n] / r[i]);
}
const quant = (arr, q) => { const s = [...arr].sort((a, b) => a - b); const i = (s.length - 1) * q, f = Math.floor(i); return s[f] + (s[Math.min(f + 1, s.length - 1)] - s[f]) * (i - f); };
function fit(rows) {
  const k = NAMES.length, F = rows.map(feats), y = rows.map((s) => Math.log(s.price));
  let w = rows.map(() => 1), b;
  for (let it = 0; it < 8; it++) {
    const A = Array.from({ length: k }, () => Array(k).fill(0)), r = Array(k).fill(0);
    F.forEach((x, n) => {
      const nz = []; x.forEach((v, i) => { if (v) nz.push(i); });
      for (const i of nz) { r[i] += w[n] * x[i] * y[n]; for (const j of nz) A[i][j] += w[n] * x[i] * x[j]; }
    });
    NAMES.forEach((nm, i) => { A[i][i] += /:x[0-3]$/.test(nm) ? 1e-3 : 0.5; });
    b = solve(A, r);
    const res = F.map((x, n) => y[n] - x.reduce((s, v, i) => s + v * b[i], 0));
    const c = 1.345 * (quant(res.map(Math.abs), 0.5) / 0.6745);
    w = res.map((e) => (Math.abs(e) <= c ? 1 : c / Math.abs(e)));
  }
  return b;
}
const gradeAdj = (b, s) => { // log-price difference between this stone's grades and the reference grades
  let a = 0;
  for (const [g, v] of [["color", s.color], ["clarity", s.clarity], ["cut", s.cut], ["lab", s.lab]]) {
    const i = IDX[`${g}:${v}`];
    if (i !== undefined) a += b[i];
  }
  return a;
};

// ── step 2: size curves per shape ──
const BW = 0.07; // kernel width in ln(carat)
function curves(rows, b) {
  const out = {};
  for (const sh of SHAPES) {
    const ps = rows.filter((s) => s.shape === sh).map((s) => ({ lx: Math.log(s.ct), v: Math.log(s.price) - gradeAdj(b, s) }));
    if (ps.length < 30) continue;
    const lo = Math.log(quant(ps.map((p) => Math.exp(p.lx)), 0.01)), hi = Math.log(quant(ps.map((p) => Math.exp(p.lx)), 0.995));
    const grid = [];
    for (let lx = lo; lx <= hi + 1e-9; lx += 0.03) {
      const ws = ps.map((p) => ({ v: p.v, w: Math.exp(-0.5 * ((p.lx - lx) / BW) ** 2) })).filter((p) => p.w > 1e-3).sort((a, b) => a.v - b.v);
      const W = ws.reduce((s, p) => s + p.w, 0), W2 = ws.reduce((s, p) => s + p.w * p.w, 0);
      const neff = W * W / W2;
      if (!ws.length || !(neff >= 12)) continue;
      const pct = (q) => { let acc = 0; for (const p of ws) { acc += p.w; if (acc >= q * W) return p.v; } return ws[ws.length - 1].v; };
      grid.push({ ct: +Math.exp(lx).toFixed(3), q: [0.1, 0.25, 0.5, 0.75, 0.9].map(pct), neff: Math.round(neff) });
    }
    // bigger never cheaper: make each percentile non-decreasing in carat
    for (let k = 0; k < 5; k++) for (let i = 1; i < grid.length; i++) grid[i].q[k] = Math.max(grid[i].q[k], grid[i - 1].q[k]);
    // keep percentiles ordered
    for (const g of grid) for (let k = 1; k < 5; k++) g.q[k] = Math.max(g.q[k], g.q[k - 1]);
    out[sh] = grid;
  }
  return out;
}
function bandAt(grid, ct) {
  const lx = Math.log(ct);
  let i = grid.findIndex((g) => Math.log(g.ct) >= lx);
  if (i <= 0) return grid[Math.max(i, 0)];
  const a = grid[i - 1], c = grid[i], t = (lx - Math.log(a.ct)) / (Math.log(c.ct) - Math.log(a.ct));
  return { ct, q: a.q.map((v, k) => v + (c.q[k] - v) * t), neff: Math.round(a.neff + (c.neff - a.neff) * t) };
}

// ── honest accuracy test: hold out every 7th stone ──
const train = stones.filter((_, i) => i % 7 !== 3), test = stones.filter((_, i) => i % 7 === 3);
const bT = fit(train), cT = curves(train, bT);
let inside = 0, n = 0; const err = [];
for (const s of test) {
  const g = cT[s.shape]; if (!g || s.ct < g[0].ct || s.ct > g[g.length - 1].ct) continue;
  const q = bandAt(g, s.ct).q.map((v) => v + gradeAdj(bT, s));
  const y = Math.log(s.price); n++;
  if (y >= q[0] && y <= q[4]) inside++;
  err.push(Math.abs(Math.exp(y - q[2]) - 1));
}
const coverage = inside / n, medErr = quant(err, 0.5);
console.log(`held-out ${n}: p10–p90 coverage ${(coverage * 100).toFixed(1)}%, median error ${(medErr * 100).toFixed(1)}%, within 20%: ${(err.filter((e) => e <= 0.2).length / n * 100).toFixed(0)}%`);

// ── final fit on everything ──
const beta = fit(stones), curve = curves(stones, beta);
const eff = (g, v) => (IDX[`${g}:${v}`] === undefined ? 0 : +beta[IDX[`${g}:${v}`]].toFixed(4));
const effects = {
  color: Object.fromEntries(COLORS.map((c) => [c, eff("color", c)])),
  clarity: Object.fromEntries(CLARITIES.map((c) => [c, eff("clarity", c)])),
  cut: Object.fromEntries(CUTS.map((c) => [c, eff("cut", c)])),
  lab: Object.fromEntries(LABS.map((c) => [c, eff("lab", c)])),
};
const counts = Object.fromEntries(SHAPES.map((s) => [s, stones.filter((x) => x.shape === s).length]));
const gradeCounts = {
  color: Object.fromEntries(COLORS.map((c) => [c, stones.filter((x) => x.color === c).length])),
  clarity: Object.fromEntries(CLARITIES.map((c) => [c, stones.filter((x) => x.clarity === c).length])),
  lab: Object.fromEntries(LABS.map((c) => [c, stones.filter((x) => x.lab === c).length])),
};
const disc = stones.filter((s) => s.was).map((s) => s.price / s.was);

const model = {
  newestPriceDate: newest, total: stones.length, ref: REF, shapes: SHAPES, colors: COLORS, clarities: CLARITIES, cuts: CUTS, labs: LABS,
  effects, counts, gradeCounts,
  curves: Object.fromEntries(Object.entries(curve).map(([s, g]) => [s, g.map((r) => [r.ct, ...r.q.map((v) => +v.toFixed(4)), r.neff])])),
  accuracy: { tested: n, coverageP10P90: +coverage.toFixed(3), medianError: +medErr.toFixed(3) },
  medianSaleToList: +quant(disc, 0.5).toFixed(3),
  minPrice: Math.min(...stones.map((s) => s.price)), maxPrice: Math.max(...stones.map((s) => s.price)),
};
// ── facts for the page: real example stones, picked here so the page never loads every stone ──
const S = (x) => [x.id, x.shape, x.ct, x.color, x.clarity, x.lab, x.price, x.was ?? 0];
const near = (sh, ct, pred = () => true) => stones.filter((x) => x.shape === sh && Math.abs(x.ct / ct - 1) <= 0.04 && pred(x));
const refBand = (sh, ct) => { const g = curve[sh]; if (!g || ct < g[0].ct || ct > g[g.length - 1].ct) return null; return bandAt(g, ct).q[2]; };
const typical = (sh, ct) => { // real stone closest to the model's middle price, preferring everyday grades
  const pool = near(sh, ct, (x) => ["E", "F", "G"].includes(x.color) && ["VS1", "VS2", "VVS2"].includes(x.clarity));
  const p = pool.length ? pool : near(sh, ct);
  const mid = refBand(sh, ct);
  if (!p.length || mid == null) return null;
  return S(p.sort((a, b) => Math.abs(Math.log(a.price) - mid - gradeAdj(beta, a)) - Math.abs(Math.log(b.price) - mid - gradeAdj(beta, b)) + (Math.abs(a.ct - ct) - Math.abs(b.ct - ct)) * 2)[0]);
};
const sizes = [0.5, 1, 1.5, 2, 3, 4, 5];
const examples = {};
for (const sh of SHAPES) for (const ct of sizes) { const t = typical(sh, ct); if (t) examples[`${sh}:${ct}`] = t; }
const cheapest = (pred) => { const p = stones.filter(pred).sort((a, b) => a.price - b.price); return p.length ? S(p[0]) : null; };
const priciest = [...stones].sort((a, b) => b.price - a.price)[0];
// same shape, size, color and clarity, different grading lab
const pairs = [];
for (const lab of ["GIA", "GCAL"]) {
  const best = [];
  for (const g of stones.filter((x) => x.lab === lab)) {
    const m = stones.filter((x) => x.lab === "IGI" && x.shape === g.shape && x.color === g.color && x.clarity === g.clarity && Math.abs(x.ct - g.ct) <= 0.01);
    if (m.length) { const i = m.sort((a, b) => Math.abs(a.ct - g.ct) - Math.abs(b.ct - g.ct))[0]; best.push([g, i, g.price / i.price]); }
  }
  best.sort((a, b) => a[2] - b[2]);
  const med = best[Math.floor(best.length / 2)];
  if (med) pairs.push({ lab, n: best.length, medianRatio: +med[2].toFixed(3), a: S(med[0]), b: S(med[1]) });
}
// example stones for the pages: server only (data-private), so they never ship in the calculators' code
const facts = {
  examples, pairs,
  cheapest: S([...stones].sort((a, b) => a.price - b.price)[0]),
  priciest: S(priciest),
  cheapestDFL1ct: cheapest((x) => x.shape === "round" && x.color === "D" && x.clarity === "FL" && x.ct >= 1),
  cheapestDFL: cheapest((x) => x.shape === "round" && x.color === "D" && x.clarity === "FL"),
  dvvs2_2ct: stones.filter((x) => x.color === "D" && x.clarity === "VVS2" && x.ct >= 1.95 && x.ct <= 2.1).sort((a, b) => a.price - b.price).map(S).slice(0, 40),
  perShapeAt: Object.fromEntries([1, 2, 3].map((ct) => [ct, Object.fromEntries(SHAPES.map((sh) => [sh, refBand(sh, ct)]).filter(([, v]) => v != null).map(([k, v]) => [k, +Math.exp(v).toFixed(0)]))])),
};
fs.writeFileSync(path.join(ROOT, "src/data/lab-model.json"), JSON.stringify(model));
fs.mkdirSync(path.join(ROOT, "data-private"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "data-private/lab-facts.json"), JSON.stringify(facts));
for (const sh of SHAPES) {
  const rows = stones.filter((s) => s.shape === sh).map((s) => [s.id, s.ct, COLORS.indexOf(s.color), CLARITIES.indexOf(s.clarity), CUTS.indexOf(s.cut), LABS.indexOf(s.lab), s.price, s.was ?? 0, s.modified ? 1 : 0]);
  fs.writeFileSync(path.join(ROOT, `data-private/lab-stones-${sh}.json`), JSON.stringify(rows));
}
// compact all-stones file for the page's facts (server only)
console.log("effects", JSON.stringify(effects));
console.log("counts", JSON.stringify(counts));
console.log("ranges", Object.fromEntries(Object.entries(curve).map(([s, g]) => [s, [g[0].ct, g[g.length - 1].ct, g.length]])));
