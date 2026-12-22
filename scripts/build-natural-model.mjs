// Builds the NATURAL diamond price model from the fresh natural snapshot (same method as build-lab-model.mjs,
// plus size-dependent color/clarity premiums: in natural diamonds the gap between grades grows with carat).
//   node scripts/build-natural-model.mjs
// Reads  ../diamondcritics-data/blue-nile-natural-diamonds-with-affiliate.md  (only rows with the newest Price date)
// Writes src/data/natural-model.json and data-private/natural-stones-<shape>.json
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
const SRC = path.resolve(ROOT, "../diamondcritics-data/blue-nile-natural-diamonds-with-affiliate.md");

// ONLY=emerald fits one shape on its own (used by the emerald cut calculator); MODEL_OUT / STONES_PREFIX pick the output files
export const SHAPES = process.env.ONLY ? process.env.ONLY.split(",") : ["round", "oval", "cushion", "cushion-brilliant", "emerald", "pear", "radiant", "princess", "marquise", "asscher", "heart"];
const MODEL_OUT = process.env.MODEL_OUT || "src/data/natural-model.json";
const STONES_PREFIX = process.env.STONES_PREFIX || "data-private/natural-stones-";
export const COLORS = ["D", "E", "F", "G", "H", "I", "J", "K", "L", "M"];
export const CLARITIES = ["FL", "IF", "VVS1", "VVS2", "VS1", "VS2", "SI1", "SI2", "I1"];
export let CUTS = ["Ideal", "Excellent", "Very Good", "Good", "-"]; // natural: GIA cut grade, "-" = no cut grade (most fancy shapes)
export let LABS = ["GIA", "IGI", "GCAL", "AGS", "HRD"];
const REF = { color: "G", clarity: "VS1", cut: "Excellent", lab: "GIA" };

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
let stones = all.filter((s) => s.date === newest && SHAPES.includes(s.shape) && COLORS.includes(s.color) && CLARITIES.includes(s.clarity));
// keep only grading labs / cut labels with enough stones to estimate; rare ones are dropped, not guessed
const cnt = (k) => stones.reduce((o, s) => ((o[s[k]] = (o[s[k]] || 0) + 1), o), {});
const labN = cnt("lab"), cutN = cnt("cut");
LABS = LABS.filter((l) => (labN[l] || 0) >= 30); CUTS = CUTS.filter((c) => (cutN[c] || 0) >= 30);
stones = stones.filter((s) => LABS.includes(s.lab) && CUTS.includes(s.cut));
console.log("labs", labN, "cuts", cutN);
console.log(`newest ${newest}: ${stones.length} stones (of ${all.length} rows)`);

// ── step 1: grade effects ──
const NAMES = [];
for (const s of SHAPES) for (const k of [0, 1, 2, 3]) NAMES.push(`${s}:x${k}`);
for (const c of COLORS) if (c !== REF.color) NAMES.push(`color:${c}`);
for (const c of CLARITIES) if (c !== REF.clarity) NAMES.push(`clarity:${c}`);
for (const c of CUTS) if (c !== REF.cut) NAMES.push(`cut:${c}`);
for (const c of LABS) if (c !== REF.lab) NAMES.push(`lab:${c}`);
// shape × cut: a cut grade is worth different amounts on different shapes (an Ideal oval sells for more over a Good
// one than an Ideal emerald cut does). Only pairs with enough stones; shrunk toward the shared cut effect.
const SC_N = {}; for (const x of stones) SC_N[`${x.shape}:${x.cut}`] = (SC_N[`${x.shape}:${x.cut}`] || 0) + 1;
for (const sh of SHAPES) for (const c of CUTS) if (c !== REF.cut && c !== "-" && (SC_N[`${sh}:${c}`] || 0) >= 100) NAMES.push(`sc:${sh}:${c}`);
for (const c of COLORS) if (c !== REF.color) NAMES.push(`colorSlope:${c}`);
for (const c of CLARITIES) if (c !== REF.clarity) NAMES.push(`claritySlope:${c}`);
// color × clarity pairs: a colorless AND near-flawless stone costs more than the two premiums added separately
for (const c of COLORS) for (const q of CLARITIES) if (c !== REF.color && q !== REF.clarity) NAMES.push(`cc:${c}:${q}`);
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
  const cs = IDX[`colorSlope:${s.color}`], qs = IDX[`claritySlope:${s.clarity}`];
  if (cs !== undefined) x[cs] = lx;
  if (qs !== undefined) x[qs] = lx;
  const cc = IDX[`cc:${s.color}:${s.clarity}`];
  if (cc !== undefined) x[cc] = 1;
  const sc = IDX[`sc:${s.shape}:${s.cut}`];
  if (sc !== undefined) x[sc] = 1;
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
    NAMES.forEach((nm, i) => { A[i][i] += /:x[0-3]$/.test(nm) ? 1e-3 : /Slope/.test(nm) ? 2 : /^cc:/.test(nm) ? 0.5 : /^sc:/.test(nm) ? 2 : 0.5; });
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
  const lx = Math.log(s.ct) - X0, cs = IDX[`colorSlope:${s.color}`], qs = IDX[`claritySlope:${s.clarity}`];
  if (cs !== undefined) a += b[cs] * lx;
  if (qs !== undefined) a += b[qs] * lx;
  const cc = IDX[`cc:${s.color}:${s.clarity}`];
  if (cc !== undefined) a += b[cc];
  const sc = IDX[`sc:${s.shape}:${s.cut}`];
  if (sc !== undefined) a += b[sc];
  return a;
};

// ── step 2: size curves per shape ──
// "magic sizes": real prices jump at these weights, so the size curve and corrections never blend across them
export const SEGMENTS = [0.5, 0.7, 0.9, 1, 1.5, 2, 3, 4, 5];
const seg = (ct) => SEGMENTS.filter((t) => ct >= t - 1e-9).length;
const BW = 0.07; // kernel width in ln(carat)
// Big stones: past the 99.5% size point too few stones sit near each size for the plain kernel, so the curve used to
// stop there (about 5 ct) and the calculator stretched it with an older size curve. Now the curve keeps going up to the
// biggest real stone (max 10.5 ct): each point widens its window until enough stones count, and every stone in the
// window is first moved to the point's size along the measured big-stone size slope (so a wide window doesn't pull
// the price toward smaller stones).
const TAIL_MAX_CT = 10.5, TAIL_BWS = [0.07, 0.1, 0.14, 0.2, 0.28];
function tailSlope(rows, b) { // d ln(price) / d ln(carat) for stones of 3 ct and up, after grades: shared + per shape
  const by = {};
  for (const s of rows) if (s.ct >= 3) (by[s.shape] ||= []).push([Math.log(s.ct), Math.log(s.price) - gradeAdj(b, s)]);
  const st = {}; let SXY = 0, SXX = 0;
  for (const [sh, pts] of Object.entries(by)) {
    if (pts.length < 10) continue;
    const mx = pts.reduce((a, p) => a + p[0], 0) / pts.length, my = pts.reduce((a, p) => a + p[1], 0) / pts.length;
    let sxy = 0, sxx = 0; for (const [x, y] of pts) { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; }
    st[sh] = [sxy, sxx]; SXY += sxy; SXX += sxx;
  }
  const pool = SXX ? SXY / SXX : 2;
  // each shape's own slope, pulled toward the shared one when it has few big stones (λ ≈ 60–70 stones' worth of spread)
  const LAMBDA = 2, byShape = {};
  for (const sh of SHAPES) byShape[sh] = process.env.TAIL_MODE === "pool" || !st[sh] ? pool : (st[sh][0] + LAMBDA * pool) / (st[sh][1] + LAMBDA);
  return { pool, byShape };
}
let TAIL_SLOPE = null;
function curves(rows, b) {
  const out = {};
  const ts = tailSlope(rows, b); TAIL_SLOPE = { pool: +ts.pool.toFixed(3), ...Object.fromEntries(Object.entries(ts.byShape).map(([k, v]) => [k, +v.toFixed(3)])) };
  for (const sh of SHAPES) {
    const slope = ts.byShape[sh];
    const ps = rows.filter((s) => s.shape === sh).map((s) => ({ lx: Math.log(s.ct), v: Math.log(s.price) - gradeAdj(b, s), g: seg(s.ct) }));
    if (ps.length < 30) continue;
    const lo = Math.log(quant(ps.map((p) => Math.exp(p.lx)), 0.01)), hi = Math.log(quant(ps.map((p) => Math.exp(p.lx)), 0.995));
    // grid: regular steps plus both sides of every magic size. Each point only averages stones on its own side
    // of the magic sizes, so the big jump at 1 ct (and 1.5, 2, 3...) is not smeared into 0.90–0.99 ct.
    const lxs = [], exact = [];
    for (let lx = lo; lx <= hi + 1e-9; lx += 0.03) lxs.push(lx);
    for (const t of SEGMENTS) for (const c of [t - 0.01, t]) if (Math.log(c) > lo && Math.log(c) < hi) exact.push(Math.log(c));
    // Drop a regular step that saves to the same carat as a magic-size point. Carats are saved to 3 decimals, so a step at
    // 0.49995 ct (averaged from below-half stones) was saved as "0.5" next to the real 0.50 point, and the calculator's
    // lookup took it first: every exact 0.50 ct round was priced like a 0.49 (29% low).
    const ct3 = (lx) => +Math.exp(lx).toFixed(3), exactCts = new Set(exact.map(ct3));
    for (let i = lxs.length - 1; i >= 0; i--) if (exactCts.has(ct3(lxs[i]))) lxs.splice(i, 1);
    lxs.push(...exact);
    // tail: on past the 99.5% point to the biggest real stone of this shape
    const top = Math.log(Math.min(TAIL_MAX_CT, Math.max(...ps.map((p) => Math.exp(p.lx)))));
    for (let lx = hi + 0.03; lx <= top + 1e-9; lx += 0.03) lxs.push(lx);
    lxs.sort((a, b) => a - b);
    const grid = [];
    for (const lx of lxs.filter((x) => x > hi + 1e-9)) {
      const gx = seg(Math.exp(lx) + 1e-9);
      let ws = [], W = 0, neff = 0;
      for (const bw of TAIL_BWS) {
        ws = ps.filter((p) => p.g === gx).map((p) => ({ v: p.v + slope * (lx - p.lx), w: Math.exp(-0.5 * ((p.lx - lx) / bw) ** 2) })).filter((p) => p.w > 1e-3).sort((a, b) => a.v - b.v);
        W = ws.reduce((s2, p) => s2 + p.w, 0); const W2 = ws.reduce((s2, p) => s2 + p.w * p.w, 0); neff = W2 ? W * W / W2 : 0;
        if (neff >= 12) break;
      }
      if (!(neff >= 12)) continue;
      const pct = (q) => { let acc = 0; for (const p of ws) { acc += p.w; if (acc >= q * W) return p.v; } return ws[ws.length - 1].v; };
      grid.push({ ct: +Math.exp(lx).toFixed(3), q: [0.1, 0.25, 0.5, 0.75, 0.9].map(pct), neff: Math.round(neff), tail: 1 });
    }
    for (const lx of lxs.filter((x) => x <= hi + 1e-9)) {
      const gx = seg(Math.exp(lx) + 1e-9);
      const ws = ps.filter((p) => p.g === gx).map((p) => ({ v: p.v, w: Math.exp(-0.5 * ((p.lx - lx) / BW) ** 2) })).filter((p) => p.w > 1e-3).sort((a, b) => a.v - b.v);
      const W = ws.reduce((s, p) => s + p.w, 0), W2 = ws.reduce((s, p) => s + p.w * p.w, 0);
      const neff = W * W / W2;
      if (!ws.length || !(neff >= 12)) continue;
      const pct = (q) => { let acc = 0; for (const p of ws) { acc += p.w; if (acc >= q * W) return p.v; } return ws[ws.length - 1].v; };
      grid.push({ ct: +Math.exp(lx).toFixed(3), q: [0.1, 0.25, 0.5, 0.75, 0.9].map(pct), neff: Math.round(neff) });
    }
    grid.sort((x, y) => x.ct - y.ct);
    // bigger never cheaper: make each percentile non-decreasing in carat
    for (let k = 0; k < 5; k++) for (let i = 1; i < grid.length; i++) grid[i].q[k] = Math.max(grid[i].q[k], grid[i - 1].q[k]);
    // keep percentiles ordered
    for (const g of grid) for (let k = 1; k < 5; k++) g.q[k] = Math.max(g.q[k], g.q[k - 1]);
    // every carat must appear once, in order: a repeated carat means the lookup could read the wrong side of a price jump
    for (let i = 1; i < grid.length; i++) if (!(grid[i].ct > grid[i - 1].ct)) throw new Error(`${sh} size curve: carat ${grid[i].ct} repeats or is out of order`);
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

// ── step 3: local corrections. Where enough real stones share shape+color+clarity near a size,
// learn how far the general model is off there (median residual, kernel along ln carat, shrunk toward 0).
const CORR_STEP = 0.1, CORR_BW = 0.12, CORR_K = 6;
function corrections(rows, b, cv) {
  const groups = {};
  for (const s of rows) {
    const g = cv[s.shape]; if (!g || s.ct < g[0].ct || s.ct > g[g.length - 1].ct) continue;
    const r = Math.log(s.price) - (bandAt(g, s.ct).q[2] + gradeAdj(b, s));
    (groups[`${s.shape}|${s.color}|${s.clarity}`] ||= []).push({ lx: Math.log(s.ct), r, g: seg(s.ct) });
  }
  const out = {};
  for (const [k, ps] of Object.entries(groups)) {
    if (ps.length < 5) continue;
    const lo = Math.min(...ps.map((p) => p.lx)), hi = Math.max(...ps.map((p) => p.lx));
    const pts = [];
    // grid points: regular steps plus both sides of every magic size
    const grid = [];
    for (let lx = Math.floor(lo / CORR_STEP) * CORR_STEP; lx <= hi + CORR_STEP; lx += CORR_STEP) grid.push(lx);
    for (const t of SEGMENTS) if (Math.log(t) > lo - 0.2 && Math.log(t) < hi + 0.2) grid.push(Math.log(t), Math.log(t - 0.01));
    for (const lx of grid.sort((a, b) => a - b)) {
      const gx = seg(Math.exp(lx) + 1e-9);
      const ws = ps.filter((p) => p.g === gx).map((p) => ({ r: p.r, w: Math.exp(-0.5 * ((p.lx - lx) / CORR_BW) ** 2) })).filter((p) => p.w > 0.05).sort((a, b) => a.r - b.r);
      const W = ws.reduce((t, p) => t + p.w, 0); if (W < 1) continue;
      let acc = 0, med = 0; for (const p of ws) { acc += p.w; if (acc >= W / 2) { med = p.r; break; } }
      const v = med * (W / (W + CORR_K));
      if (Math.abs(v) >= 0.02) pts.push([+Math.exp(lx).toFixed(3), +v.toFixed(3)]);
    }
    if (pts.length) out[k] = pts;
  }
  return out;
}
function corrAt(cr, s) {
  const pts = cr[`${s.shape}|${s.color}|${s.clarity}`]; if (!pts) return 0;
  const lx = Math.log(s.ct), g = seg(s.ct); let best = 0, bw = 0;
  for (const [ct, v] of pts) { if (seg(ct + 1e-9) !== g) continue; const w = Math.exp(-0.5 * ((Math.log(ct) - lx) / (CORR_STEP * 0.75)) ** 2); best += w * v; bw += w; }
  return bw > 0.2 ? best / Math.max(bw, 1) : 0;
}

// The calculator doesn't ask for the cut grade, so it prices each shape at that shape's usual cut mix
// (most emerald cuts are graded Good or Very Good, most rounds Excellent). Log-price offset from the reference cut.
const cutMixOf = (b, list) => Object.fromEntries(SHAPES.map((sh) => {
  const L = list.filter((x) => x.shape === sh);
  const cutEff = (c) => (IDX[`cut:${c}`] !== undefined ? b[IDX[`cut:${c}`]] : 0) + (IDX[`sc:${sh}:${c}`] !== undefined ? b[IDX[`sc:${sh}:${c}`]] : 0);
  return [sh, L.length ? +(L.reduce((a, x) => a + cutEff(x.cut), 0) / L.length).toFixed(4) : 0];
}));

// ── honest accuracy test: hold out every 7th stone, predicted the way the calculator does (no cut grade given) ──
const train = stones.filter((_, i) => i % 7 !== 3), test = stones.filter((_, i) => i % 7 === 3);
const bT = fit(train), cT = curves(train, bT), crT = corrections(train, bT, cT), cmT = cutMixOf(bT, train);
let inside = 0, n = 0; const err = []; const byShape = {}, byCut = {}, byBig = {};
for (const s of test) {
  const g = cT[s.shape]; if (!g || s.ct < g[0].ct || s.ct > g[g.length - 1].ct) continue;
  const q = bandAt(g, s.ct).q.map((v) => v + gradeAdj(bT, { ...s, cut: REF.cut }) + cmT[s.shape] + corrAt(crT, s));
  const y = Math.log(s.price); n++;
  if (y >= q[0] && y <= q[4]) inside++;
  err.push(Math.abs(Math.exp(y - q[2]) - 1));
  (byShape[s.shape] ||= []).push([Math.abs(Math.exp(y - q[2]) - 1), y >= q[0] && y <= q[4]]);
  (byCut[`${s.shape}|${s.cut}`] ||= []).push(y - q[2]);
  if (s.ct >= 3) (byBig[`${s.shape} ${s.ct < 5 ? "3-5" : s.ct < 7 ? "5-7" : "7+"}ct`] ||= []).push(y - q[2]);
}
// big stones, held out: typical miss and bias by size band (bias < 0: estimates run low)
for (const [k, v] of Object.entries(byBig).sort()) console.log(`  BIG ${k}: n=${v.length} miss ${(quant(v.map((e) => Math.abs(Math.exp(e) - 1)), 0.5) * 100).toFixed(1)}% bias ${(-(Math.exp(quant(v, 0.5)) - 1) * 100).toFixed(1)}%`);
// cut check: median gap between held-out prices and the no-cut estimate, per shape and cut grade.
// The gap between two cut grades here is what the cut choice in the calculator should add or take off.
for (const [k, v] of Object.entries(byCut).sort()) if (v.length >= 30) console.log(`  CUT ${k}: n=${v.length} held-out vs no-cut estimate ${((Math.exp(quant(v, 0.5)) - 1) * 100).toFixed(1)}%`);
for (const [sh, v] of Object.entries(byShape)) console.log(`  ${sh}: n=${v.length} median error ${(quant(v.map((x) => x[0]), 0.5) * 100).toFixed(1)}%, within 20% ${(v.filter((x) => x[0] <= 0.2).length / v.length * 100).toFixed(0)}%, band coverage ${(v.filter((x) => x[1]).length / v.length * 100).toFixed(0)}%`);
if (process.env.DIAG) { const B = [0.3, 0.5, 0.7, 0.9, 1, 1.2, 1.5, 2, 3, 5, 7, 11]; const D = {};
  for (const s of test) { const g = cT[s.shape]; if (!g || s.ct < g[0].ct || s.ct > g[g.length - 1].ct) continue; if (process.env.DIAG !== "all" && s.shape !== process.env.DIAG) continue;
    const q = bandAt(g, s.ct).q.map((v) => v + gradeAdj(bT, { ...s, cut: REF.cut }) + cmT[s.shape] + corrAt(crT, s)); const k = B.findIndex((x, i) => s.ct >= x && s.ct < B[i + 1]);
    (D[B[k]] ||= []).push([Math.log(s.price) - q[2], Math.log(s.price) >= q[0] && Math.log(s.price) <= q[4]]); }
  for (const [k, v] of Object.entries(D)) console.log(`  DIAG ${k}ct n=${v.length} bias ${(-quant(v.map((x) => x[0]), 0.5) * 100).toFixed(1)}% medAbs ${(quant(v.map((x) => Math.abs(Math.exp(x[0]) - 1)), 0.5) * 100).toFixed(1)}% cover ${(v.filter((x) => x[1]).length / v.length * 100).toFixed(0)}%`); }
const coverage = inside / n, medErr = quant(err, 0.5);
// EXPORT=<file>: every stone with its split and, for held-out stones, this model's prediction (ln price, cut "Any"),
// so other methods can be compared on exactly the same stones
if (process.env.EXPORT) {
  const testIds = new Set(test.map((s) => s.id)), out = [];
  for (const s of stones) {
    const g = cT[s.shape], inRange = g && s.ct >= g[0].ct && s.ct <= g[g.length - 1].ct;
    const pred = testIds.has(s.id) && inRange ? bandAt(g, s.ct).q.map((v) => v + gradeAdj(bT, { ...s, cut: REF.cut }) + cmT[s.shape] + corrAt(crT, s)) : null;
    out.push([s.id, s.shape, s.ct, s.color, s.clarity, s.lab, s.cut, s.price, testIds.has(s.id) ? 1 : 0, pred ? +pred[2].toFixed(5) : null, pred ? +pred[0].toFixed(5) : null, pred ? +pred[4].toFixed(5) : null]);
  }
  fs.writeFileSync(process.env.EXPORT, JSON.stringify(out));
  console.log("exported", out.length, "stones to", process.env.EXPORT);
}
console.log(`held-out ${n}: p10–p90 coverage ${(coverage * 100).toFixed(1)}%, median error ${(medErr * 100).toFixed(1)}%, within 20%: ${(err.filter((e) => e <= 0.2).length / n * 100).toFixed(0)}%`);

// ── final fit on everything ──
const beta = fit(stones), curve = curves(stones, beta), corr = corrections(stones, beta, curve);
const eff = (g, v) => (IDX[`${g}:${v}`] === undefined ? 0 : +beta[IDX[`${g}:${v}`]].toFixed(4));
const effects = {
  color: Object.fromEntries(COLORS.map((c) => [c, eff("color", c)])),
  clarity: Object.fromEntries(CLARITIES.map((c) => [c, eff("clarity", c)])),
  cut: Object.fromEntries(CUTS.map((c) => [c, eff("cut", c)])),
  lab: Object.fromEntries(LABS.map((c) => [c, eff("lab", c)])),
  colorSlope: Object.fromEntries(COLORS.map((c) => [c, eff("colorSlope", c)])),
  claritySlope: Object.fromEntries(CLARITIES.map((c) => [c, eff("claritySlope", c)])),
  slopeCenterCt: 1.5,
  // per shape: the full log-price effect of each cut grade vs the reference cut (shared effect + shape × cut term)
  // a better cut is never cheaper: Good <= Very Good <= Ideal on every shape (adjacent grades out of order are averaged)
  shapeCut: Object.fromEntries(SHAPES.map((sh) => {
    const o = Object.fromEntries(CUTS.filter((c) => c !== "-").map((c) => [c, eff("cut", c) + eff("sc", `${sh}:${c}`)]));
    const order = ["Good", "Very Good", "Ideal"].filter((c) => o[c] !== undefined);
    // pooled grades are averaged by how many stones of this shape carry each grade (571 Good rounds must not
    // count as much as 10,161 Very Good ones)
    let blocks = order.map((c) => ({ cs: [c], v: o[c], n: Math.max(1, SC_N[`${sh}:${c}`] || 0) }));
    for (let i = 0; i < blocks.length - 1;) {
      if (blocks[i].v > blocks[i + 1].v) {
        const n = blocks[i].n + blocks[i + 1].n;
        blocks.splice(i, 2, { cs: [...blocks[i].cs, ...blocks[i + 1].cs], v: (blocks[i].v * blocks[i].n + blocks[i + 1].v * blocks[i + 1].n) / n, n });
        i = Math.max(0, i - 1);
      } else i++;
    }
    for (const bl of blocks) for (const c of bl.cs) o[c] = bl.v;
    return [sh, Object.fromEntries(Object.entries(o).map(([c, v]) => [c, +v.toFixed(4)]))];
  })),
  colorClarity: Object.fromEntries(COLORS.flatMap((c) => CLARITIES.map((q) => [`${c}:${q}`, eff("cc", `${c}:${q}`)])).filter(([, v]) => v !== 0)),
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
  effects, counts, gradeCounts, corr, corrStep: CORR_STEP, corrSegments: SEGMENTS, shapeCutAdj: cutMixOf(beta, stones),
  curves: Object.fromEntries(Object.entries(curve).map(([s, g]) => [s, g.map((r) => [r.ct, ...r.q.map((v) => +v.toFixed(4)), r.neff])])),
  accuracy: { tested: n, coverageP10P90: +coverage.toFixed(3), medianError: +medErr.toFixed(3),
    byShape: Object.fromEntries(Object.entries(byShape).map(([sh, v]) => [sh, { tested: v.length, medianError: +quant(v.map((x) => x[0]), 0.5).toFixed(3), within20: +(v.filter((x) => x[0] <= 0.2).length / v.length).toFixed(3), coverageP10P90: +(v.filter((x) => x[1]).length / v.length).toFixed(3) }])) },
  medianSaleToList: +quant(disc, 0.5).toFixed(3),
  minPrice: stones.reduce((m, s) => Math.min(m, s.price), Infinity), maxPrice: stones.reduce((m, s) => Math.max(m, s.price), 0),
};
// ── facts for the page: real example stones, picked here so the page never loads every stone ──
const S = (x) => [x.id, x.shape, x.ct, x.color, x.clarity, x.lab, x.price, x.was ?? 0];
const near = (sh, ct, pred = () => true) => stones.filter((x) => x.shape === sh && Math.abs(x.ct / ct - 1) <= 0.04 && pred(x));
const refBand = (sh, ct) => { const g = curve[sh]; if (!g || ct < g[0].ct || ct > g[g.length - 1].ct) return null; return bandAt(g, ct).q[2]; };
const typical = (sh, ct) => { // real stone closest to the model's middle price, preferring everyday grades
  const pool = near(sh, ct, (x) => ["F", "G", "H", "I"].includes(x.color) && ["VS1", "VS2", "SI1"].includes(x.clarity));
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
for (const lab of []) {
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
if (!process.env.DRY) fs.writeFileSync(path.join(ROOT, MODEL_OUT), JSON.stringify(model));
fs.mkdirSync(path.join(ROOT, "data-private"), { recursive: true });
if (!process.env.DRY) fs.writeFileSync(path.join(ROOT, process.env.FACTS_OUT || "data-private/natural-facts.json"), JSON.stringify(facts));
for (const sh of process.env.DRY ? [] : SHAPES) {
  const rows = stones.filter((s) => s.shape === sh).map((s) => [s.id, s.ct, COLORS.indexOf(s.color), CLARITIES.indexOf(s.clarity), CUTS.indexOf(s.cut), LABS.indexOf(s.lab), s.price, s.was ?? 0, s.modified ? 1 : 0]);
  fs.writeFileSync(path.join(ROOT, `${STONES_PREFIX}${sh}.json`), JSON.stringify(rows));
}
// compact all-stones file for the page's facts (server only)
console.log("tail size slope", JSON.stringify(TAIL_SLOPE));
console.log("effects", JSON.stringify(effects));
console.log("counts", JSON.stringify(counts));
console.log("ranges", Object.fromEntries(Object.entries(curve).map(([s, g]) => [s, [g[0].ct, g[g.length - 1].ct, g.length]])));
