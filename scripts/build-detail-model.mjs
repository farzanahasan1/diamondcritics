// Builds the DETAIL price adjustments for natural diamonds: fluorescence, polish, symmetry, depth %, table % and
// length-to-width ratio, on top of the main natural model (src/data/natural-model.json).
//   node scripts/build-detail-model.mjs            (DRY=1: test only, no files written)
// Reads  ../diamondcritics-data/dc-detail-diamonds-2026-12-21.csv (43,812 natural stones with full specs)
// Writes data-private/natural-detail-model.json   (loaded by the calculators only when "More details" is used)
//        data-private/natural-details-<shape>.json (per stone: id + details, so result links can be checked)
//
// Method:
//  1. For every stone, the main model's price for its shape, size, color, clarity and lab (the "Any" price).
//  2. Robust ridge regression of ln(real price / main-model price) on the details. Two versions:
//     B: details only (used when the cut is "Any": a deep round also tends to have a lower cut grade, and B includes that)
//     A: details + the stone's cut grade (used when a cut grade is chosen, so the cut isn't counted twice)
//     Fluorescence, polish and symmetry share one effect across shapes plus a small per-shape change; fluorescence
//     also depends on color (blue glow can help a yellowish stone and hurt a colorless one) and on size.
//     Depth, table and ratio: a smooth curve per shape (straight pieces between data-based points, penalized for bends).
//  3. Centering: a detail's adjustment = its effect minus the average effect of the stones the main model was built on
//     (same shape, size, color group and cut). So "Any" on every detail is exactly today's price.
//  4. Range: the p10–p90 band narrows by how much the given details cut the spread on held-out stones.
// Every number is checked on stones held out of the fit (every 5th stone) before the final fit on all stones.

import fs from "node:fs";
import path from "node:path";

const ROOT = path.dirname(new URL(import.meta.url).pathname) + "/..";
const CSV = path.resolve(ROOT, process.env.DETAIL_CSV || "../diamondcritics-data/dc-detail-diamonds-2026-12-21.csv");
const NM = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/natural-model.json"), "utf8"));

// ── main model, same math as src/lib/labModel.ts (labBand) ──
function curveAt(shape, ct) {
  const g = NM.curves[shape], lx = Math.log(ct);
  if (ct <= g[0][0]) return g[0].slice(1);
  if (ct >= g[g.length - 1][0]) return g[g.length - 1].slice(1);
  const i = g.findIndex((r) => r[0] >= ct), a = g[i - 1], b = g[i], t = (lx - Math.log(a[0])) / (Math.log(b[0]) - Math.log(a[0]));
  return a.slice(1).map((v, k) => v + (b[k + 1] - v) * t);
}
function corrAt(i) {
  const pts = NM.corr?.[`${i.shape}|${i.color}|${i.clarity}`]; if (!pts) return 0;
  const segs = NM.corrSegments ?? [], seg = (c) => segs.filter((t) => c >= t - 1e-9).length, g = seg(i.carat);
  const lx = Math.log(i.carat), h = (NM.corrStep ?? 0.1) * 0.75; let s = 0, w = 0;
  for (const [ct, v] of pts) { if (seg(ct + 1e-9) !== g) continue; const k = Math.exp(-0.5 * ((Math.log(ct) - lx) / h) ** 2); s += k * v; w += k; }
  return w > 0.2 ? s / Math.max(w, 1) : 0;
}
function baseLn(i) { // ln of the main model's middle price; i.cut undefined = the shape's usual cut mix
  const e = NM.effects, lx = Math.log(i.carat / (e.slopeCenterCt ?? 1.5));
  const a = (e.color[i.color] ?? 0) + (e.clarity[i.clarity] ?? 0) + (e.lab[i.lab] ?? 0)
    + (e.colorSlope?.[i.color] ?? 0) * lx + (e.claritySlope?.[i.clarity] ?? 0) * lx + (e.colorClarity?.[`${i.color}:${i.clarity}`] ?? 0)
    + (i.cut && e.cut[i.cut] !== undefined ? (e.shapeCut?.[i.shape]?.[i.cut] ?? e.cut[i.cut]) : (NM.shapeCutAdj?.[i.shape] ?? 0))
    + corrAt(i);
  return curveAt(i.shape, i.carat)[2] + a;
}

// ── data ──
const SHAPE = { round: "round", oval: "oval", "cushion modified": "cushion", cushion: "cushion-brilliant", emerald: "emerald", pear: "pear",
  radiant: "radiant", "square radiant": "radiant", princess: "princess", heart: "heart", asscher: "asscher", marquise: "marquise" };
export const FLUORS = ["None", "Faint", "Medium", "Strong"]; // the store's data has no "Very Strong" stones; IGI "Slight" = Faint
const FL_CODE = { NN: "None", F: "Faint", SLT: "Faint", M: "Medium", S: "Strong" };
export const FINISH = ["Excellent", "Very Good", "Good"]; // polish and symmetry
const FIN_CODE = { EX: "Excellent", ID: "Excellent", VG: "Very Good", GD: "Good" };
const CG = (c) => ("DEF".includes(c) ? 0 : "GH".includes(c) ? 1 : 2); // color groups for fluorescence: D–F, G–H, I and lower
const lines = fs.readFileSync(CSV, "utf8").trim().split("\n"), head = lines[0].split(",");
const col = Object.fromEntries(head.map((h, i) => [h, i]));
const stones = [];
let skipped = 0;
for (const ln of lines.slice(1)) {
  const r = ln.split(",");
  const shape = SHAPE[r[col.shape]], ct = +r[col.ct];
  if (!shape || !NM.curves[shape] || !NM.colors.includes(r[col.color]) || !NM.clarities.includes(r[col.clarity]) || !NM.labs.includes(r[col.lab])) { skipped++; continue; }
  const g = NM.curves[shape]; if (ct < g[0][0] || ct > g[g.length - 1][0]) { skipped++; continue; }
  const s = { id: +r[col.iid], shape, ct, color: r[col.color], clarity: r[col.clarity], lab: r[col.lab], cut: r[col.cut], price: +r[col.price],
    fluor: FL_CODE[r[col.flour]], polish: FIN_CODE[r[col.polish]], sym: FIN_CODE[r[col.sym]], depth: +r[col.depth], table: +r[col.table], ratio: +r[col.ratio],
    culet: r[col.culet] !== "N", girdleX: /Very Thick|Extremely|Very Thin/.test(r[col.girdle]), collB: r[col.coll] === "B" };
  if (!s.fluor || !s.polish || !s.sym || !(s.depth > 0) || !(s.table > 0) || !(s.ratio > 0) || !(s.price > 0)) { skipped++; continue; }
  s.lx = Math.log(ct); s.cg = CG(s.color);
  s.yMix = Math.log(s.price) - baseLn({ shape, carat: ct, color: s.color, clarity: s.clarity, lab: s.lab });
  s.yCut = Math.log(s.price) - baseLn({ shape, carat: ct, color: s.color, clarity: s.clarity, lab: s.lab, cut: s.cut });
  stones.push(s);
}
const SHAPES = [...new Set(stones.map((s) => s.shape))];
console.log(`${stones.length} stones used, ${skipped} skipped; shapes ${SHAPES.join(", ")}`);

// ── knots for the smooth curves: data-based points per shape ──
const quant = (arr, q) => { const s = [...arr].sort((a, b) => a - b); const i = (s.length - 1) * q, f = Math.floor(i); return s[f] + (s[Math.min(f + 1, s.length - 1)] - s[f]) * (i - f); };
const KQ = [0.02, 0.1, 0.25, 0.5, 0.75, 0.9, 0.98];
const CONT = ["depth", "table", "ratio"];
const MINGAP = { depth: 0.5, table: 0.75, ratio: 0.015 };
const KNOTS = {};
for (const sh of SHAPES) {
  KNOTS[sh] = {};
  const S = stones.filter((s) => s.shape === sh);
  for (const k of CONT) {
    if (k === "ratio" && sh === "round") continue; // a round's ratio is always about 1.00
    const ks = [];
    for (const q of KQ) { const v = +quant(S.map((s) => s[k]), q).toFixed(3); if (!ks.length || v - ks[ks.length - 1] >= MINGAP[k]) ks.push(v); }
    if (ks.length >= 3) KNOTS[sh][k] = ks;
  }
}
const hat = (ks, v) => { // weights on each knot (straight pieces between knots, flat outside)
  const w = Array(ks.length).fill(0);
  if (v <= ks[0]) { w[0] = 1; return w; }
  if (v >= ks[ks.length - 1]) { w[ks.length - 1] = 1; return w; }
  const i = ks.findIndex((x) => x >= v), t = (v - ks[i - 1]) / (ks[i] - ks[i - 1]);
  w[i - 1] = 1 - t; w[i] = t; return w;
};

// ── feature layout ──
const CUT_LEVELS = ["Ideal", "Excellent", "Very Good", "Good"];
function layout(withCut) {
  const names = [], pen = []; // pen: ridge strength per parameter
  const add = (n, p) => { names.push(n); pen.push(p); };
  for (const sh of SHAPES) { add(`int:${sh}`, 1e-4); add(`intx:${sh}`, 1e-2); add(`intxx:${sh}`, 1e-1); }
  for (const f of FLUORS.slice(1)) { for (const g of [0, 1, 2]) add(`fl:${f}:${g}`, 1); add(`flx:${f}`, 4); for (const sh of SHAPES) add(`fls:${sh}:${f}`, 8); }
  for (const k of ["polish", "sym"]) for (const f of FINISH.slice(1)) { add(`${k}:${f}`, 1); for (const sh of SHAPES) add(`${k}s:${sh}:${f}`, 8); }
  for (const sh of SHAPES) for (const k of CONT) if (KNOTS[sh][k]) KNOTS[sh][k].forEach((_, j) => add(`${k}:${sh}:${j}`, 0.05));
  for (const n of ["culet", "girdleX", "collB"]) add(n, 1);
  if (withCut) for (const sh of SHAPES) for (const c of CUT_LEVELS.slice(1)) add(`cut:${sh}:${c}`, 0.1);
  const idx = Object.fromEntries(names.map((n, i) => [n, i]));
  return { names, pen, idx, withCut };
}
const LX0 = Math.log(2); // size terms are centered at 2 ct (most detail stones are 2 ct and up)
function feats(L, s) { // sparse: [[index, value], ...]
  const I = L.idx, out = [], lx = s.lx - LX0;
  out.push([I[`int:${s.shape}`], 1], [I[`intx:${s.shape}`], lx], [I[`intxx:${s.shape}`], lx * lx]);
  if (s.fluor !== "None") out.push([I[`fl:${s.fluor}:${s.cg}`], 1], [I[`flx:${s.fluor}`], lx], [I[`fls:${s.shape}:${s.fluor}`], 1]);
  for (const k of ["polish", "sym"]) if (s[k] !== "Excellent") out.push([I[`${k}:${s[k]}`], 1], [I[`${k}s:${s.shape}:${s[k]}`], 1]);
  for (const k of CONT) { const ks = KNOTS[s.shape][k]; if (!ks) continue; hat(ks, s[k]).forEach((w, j) => { if (w) out.push([I[`${k}:${s.shape}:${j}`], w]); }); }
  for (const n of ["culet", "girdleX", "collB"]) if (s[n]) out.push([I[n], 1]);
  if (L.withCut && s.cut !== "Ideal" && I[`cut:${s.shape}:${s.cut}`] !== undefined) out.push([I[`cut:${s.shape}:${s.cut}`], 1]);
  return out;
}
function solve(A, b) {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < n; r++) { if (r === c || !M[r][c]) continue; const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
  }
  return M.map((r, i) => r[n] / r[i]);
}
// A worse polish or symmetry grade never raises the price: where the data says it does (old stock, odd cuts),
// the effect is set to 0, and Good is never above Very Good. Done per shape on the shared + shape terms.
function finalize(L, b) {
  for (const k of ["polish", "sym"]) for (const sh of SHAPES) {
    const iV = L.idx[`${k}s:${sh}:Very Good`], iG = L.idx[`${k}s:${sh}:Good`], sV = b[L.idx[`${k}:Very Good`]], sG = b[L.idx[`${k}:Good`]];
    const v = Math.min(0, sV + b[iV]), g = Math.min(v, sG + b[iG]);
    b[iV] = v - sV; b[iG] = g - sG;
  }
  return b;
}
function fit(L, rows, yKey) {
  const k = L.names.length, F = rows.map((s) => feats(L, s)), y = rows.map((s) => s[yKey]);
  let w = rows.map(() => 1), b;
  for (let it = 0; it < 8; it++) {
    const A = Array.from({ length: k }, () => new Float64Array(k)), r = new Float64Array(k);
    F.forEach((x, n) => { for (const [i, vi] of x) { r[i] += w[n] * vi * y[n]; for (const [j, vj] of x) A[i][j] += w[n] * vi * vj; } });
    L.pen.forEach((p, i) => { A[i][i] += p; });
    // smooth curves: penalize bends (second differences) along each curve
    for (const sh of SHAPES) for (const kk of CONT) {
      const ks = KNOTS[sh][kk]; if (!ks) continue;
      for (let j = 1; j < ks.length - 1; j++) {
        const ids = [j - 1, j, j + 1].map((m) => L.idx[`${kk}:${sh}:${m}`]), c = [1, -2, 1], lam = 20;
        for (let a = 0; a < 3; a++) for (let bb = 0; bb < 3; bb++) A[ids[a]][ids[bb]] += lam * c[a] * c[bb];
      }
    }
    b = solve(A.map((row) => Array.from(row)), Array.from(r));
    const res = F.map((x, n) => y[n] - x.reduce((s2, [i, v]) => s2 + v * b[i], 0));
    const c = 1.345 * (quant(res.map(Math.abs), 0.5) / 0.6745);
    w = res.map((e) => (Math.abs(e) <= c ? 1 : c / Math.abs(e)));
  }
  return finalize(L, b);
}
// one detail group's contribution for a stone (or a user's pick): the part the calculator adds
const GROUPS = ["fluor", "polish", "sym", "depth", "table", "ratio"];
function contrib(L, b, g, s) {
  const I = L.idx, lx = s.lx - LX0;
  if (g === "fluor") { // stronger glow never costs more than weaker glow (None = 0)
    let v = 0;
    for (const f of FLUORS.slice(1, FLUORS.indexOf(s.fluor) + 1)) v = Math.min(v, b[I[`fl:${f}:${s.cg}`]] + b[I[`flx:${f}`]] * lx + b[I[`fls:${s.shape}:${f}`]]);
    return v;
  }
  if (g === "polish" || g === "sym") return s[g] === "Excellent" ? 0 : b[I[`${g}:${s[g]}`]] + b[I[`${g}s:${s.shape}:${s[g]}`]];
  const ks = KNOTS[s.shape][g]; if (!ks) return 0;
  return hat(ks, s[g]).reduce((a, w, j) => a + w * b[I[`${g}:${s.shape}:${j}`]], 0);
}

// ── centering: the average contribution among the stones the "Any" price stands for ──
const CGRID = [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.25, 1.5, 1.75, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8.5, 10.5];
function centers(L, b, rows, cutKey) { // per shape, per grid size: fluorescence shares by color group, mean of the other groups
  const out = {};
  for (const sh of SHAPES) {
    const S = rows.filter((s) => s.shape === sh && (!cutKey || s.cut === cutKey));
    if (S.length < 60) continue;
    out[sh] = CGRID.map((ct) => {
      const lx = Math.log(ct); let bw = 0.3, ws;
      for (bw of [0.3, 0.45, 0.65, 1]) { // widen until enough stones count
        ws = S.map((s) => Math.exp(-0.5 * ((s.lx - lx) / bw) ** 2));
        const W = ws.reduce((a, x) => a + x, 0), W2 = ws.reduce((a, x) => a + x * x, 0);
        if (W * W / W2 >= 60) break;
      }
      const pt = { ct };
      // fluorescence shares per color group (fluorescence is more common in lower colors)
      pt.fl = [0, 1, 2].map((g) => {
        const sh2 = FLUORS.map(() => 0); let W = 0, Wall = 0; const all = FLUORS.map(() => 0);
        S.forEach((s, n) => { const k = FLUORS.indexOf(s.fluor); all[k] += ws[n]; Wall += ws[n]; if (s.cg === g) { sh2[k] += ws[n]; W += ws[n]; } });
        const K = 30; // shrink a thin color group toward all colors
        return sh2.map((v, k) => +((v + K * all[k] / Wall) / (W + K)).toFixed(4));
      });
      for (const g of ["polish", "sym"]) { const t = FINISH.map(() => 0); let W = 0; S.forEach((s, n) => { t[FINISH.indexOf(s[g])] += ws[n]; W += ws[n]; }); pt[g] = t.map((v) => +(v / W).toFixed(4)); }
      for (const g of CONT) { let a = 0, W = 0; S.forEach((s, n) => { a += ws[n] * contrib(L, b, g, s); W += ws[n]; }); pt[g] = +(a / W).toFixed(5); }
      return pt;
    });
  }
  return out;
}
const interpCenter = (C, ct) => { // linear in ln(carat) between grid points
  if (ct <= C[0].ct) return C[0]; if (ct >= C[C.length - 1].ct) return C[C.length - 1];
  const i = C.findIndex((p) => p.ct >= ct), a = C[i - 1], c = C[i], t = Math.log(ct / a.ct) / Math.log(c.ct / a.ct);
  const mix = (x, y) => (Array.isArray(x) ? x.map((v, k) => mix(v, y[k])) : x + (y - x) * t);
  return Object.fromEntries(Object.keys(a).map((k) => [k, mix(a[k], c[k])]));
};
function centerOf(L, b, C, g, s) { // average contribution for this shape, size, color group
  const p = interpCenter(C, s.ct);
  if (g === "fluor") return FLUORS.reduce((a, f, k) => a + p.fl[s.cg][k] * contrib(L, b, "fluor", { ...s, fluor: f }), 0);
  if (g === "polish" || g === "sym") return FINISH.reduce((a, f, k) => a + p[g][k] * contrib(L, b, g, { ...s, [g]: f }), 0);
  return p[g];
}
// adjustment for a set of given details (mask: which groups the user gave)
let USE = null; // per model and shape: which details move the price (chosen by cross-validation below); null = all
const adjust = (L, b, C, s, mask) => GROUPS.reduce((a, g, k) => a + (mask & (1 << k) && (!USE?.[L.withCut ? "A" : "B"]?.[s.shape] || USE[L.withCut ? "A" : "B"][s.shape].includes(g)) ? contrib(L, b, g, s) - centerOf(L, b, C, g, s) : 0), 0);
// Cross-validation on the training stones only (4 folds): a detail stays in a shape's price only if adding it to the
// others makes out-of-fold estimates better (trimmed mean miss). Otherwise it still filters the result link, but
// doesn't move the price (the page says so).
function selectGroups(L, rows, key) {
  const errs = {}; // shape -> group -> [with, without]
  for (let f = 0; f < 4; f++) {
    const tr = rows.filter((_, i) => i % 4 !== f), te = rows.filter((_, i) => i % 4 === f);
    const b = fit(L, tr, key);
    const Cany = centers(L, b, tr, null), Ccut = L.withCut ? Object.fromEntries(CUT_LEVELS.map((c) => [c, centers(L, b, tr, c)])) : null;
    for (const s of te) {
      const C = (L.withCut ? Ccut[s.cut]?.[s.shape] : null) ?? Cany[s.shape]; if (!C) continue;
      const full = s[key] - GROUPS.reduce((a, g) => a + contrib(L, b, g, s) - centerOf(L, b, C, g, s), 0);
      for (const g of GROUPS) {
        const without = full + contrib(L, b, g, s) - centerOf(L, b, C, g, s);
        const e = ((errs[s.shape] ||= {})[g] ||= [[], []]);
        e[0].push(Math.min(Math.abs(full), 0.5)); e[1].push(Math.min(Math.abs(without), 0.5));
      }
    }
  }
  const use = {};
  for (const [sh, gs] of Object.entries(errs)) {
    use[sh] = GROUPS.filter((g) => { const [w, wo] = gs[g]; const m = (a) => a.reduce((x, y) => x + y, 0) / a.length; return m(w) < m(wo) - 1e-4; });
    console.log(`  CV ${L.withCut ? "A" : "B"} ${sh}: price uses ${use[sh].join(", ") || "none"}; ${GROUPS.map((g) => `${g} ${((gs[g][1].reduce((x, y) => x + y, 0) - gs[g][0].reduce((x, y) => x + y, 0)) / gs[g][0].length * 100).toFixed(2)}`).join(" ")}`);
  }
  return use;
}

// ── held-out test: every 5th stone ──
const train = stones.filter((_, i) => i % 5 !== 2), test = stones.filter((_, i) => i % 5 === 2);
const LB = layout(false), LA = layout(true);
const useB = selectGroups(LB, train, "yMix"), useA = selectGroups(LA, train, "yCut");
USE = process.env.NOSELECT ? null : { B: useB, A: useA };
const bB = fit(LB, train, "yMix"), bA = fit(LA, train, "yCut");
const CB = centers(LB, bB, train, null);
const CAany = centers(LA, bA, train, null);
const CA = Object.fromEntries(CUT_LEVELS.map((c) => [c, { ...CAany, ...centers(LA, bA, train, c) }])); // thin cut grade: all cuts' mix
const ALL = (1 << GROUPS.length) - 1;
const miss = (e) => Math.abs(Math.exp(e) - 1);
const med = (a) => (a.length ? quant(a, 0.5) : NaN);
const pct = (v) => (v * 100).toFixed(1) + "%";
const rep = {};
for (const s of test) {
  const key = s.shape + (s.ct >= 2 ? " 2ct+" : " <2ct");
  const r = (rep[key] ||= { n: 0, base: [], B: [], baseCut: [], A: [], single: GROUPS.map(() => []) });
  r.n++;
  r.base.push(miss(s.yMix)); r.B.push(miss(s.yMix - adjust(LB, bB, CB[s.shape], s, ALL)));
  GROUPS.forEach((g, k) => r.single[k].push(miss(s.yMix - adjust(LB, bB, CB[s.shape], s, 1 << k))));
  const CAs = CA[s.cut]?.[s.shape];
  if (CAs) { r.baseCut.push(miss(s.yCut)); r.A.push(miss(s.yCut - adjust(LA, bA, CAs, s, ALL))); }
}
console.log("HELD-OUT typical miss (median): Any-cut → +details (B) | chosen cut → +details (A) | one detail alone (B)");
const tot = { base: [], B: [], baseCut: [], A: [] };
for (const [k, r] of Object.entries(rep).sort()) {
  for (const x of Object.keys(tot)) tot[x].push(...r[x]);
  console.log(`  ${k.padEnd(26)} n=${String(r.n).padStart(5)}  ${pct(med(r.base))} → ${pct(med(r.B))}  |  ${pct(med(r.baseCut))} → ${pct(med(r.A))}  |  ${GROUPS.map((g, i) => `${g} ${pct(med(r.single[i]))}`).join(" ")}`);
}
console.log(`  ALL n=${test.length}: ${pct(med(tot.base))} → ${pct(med(tot.B))}  |  ${pct(med(tot.baseCut))} → ${pct(med(tot.A))}`);

// ── band narrowing: spread of held-out misses for each set of given details, vs none ──
// spread = p90 − p10 of ln(price / estimate); factor = spread(with details) / spread(none), per shape (pooled when thin)
const spread = (a) => quant(a, 0.9) - quant(a, 0.1);
function bandFactors(L, b, Cs, key) {
  const out = {}, pooled = Array(ALL + 1).fill(0).map(() => []), pooledBase = [];
  const byShape = {};
  for (const s of test) {
    const C = Cs(s); if (!C) continue;
    const y = s[key]; (byShape[s.shape] ||= { base: [], m: Array(ALL + 1).fill(0).map(() => []) }).base.push(y); pooledBase.push(y);
    for (let m = 1; m <= ALL; m++) { const e = y - adjust(L, b, C, s, m); byShape[s.shape].m[m].push(e); pooled[m].push(e); }
  }
  const pf = pooled.map((a, m) => (m ? Math.min(1, spread(a) / spread(pooledBase)) : 1));
  for (const [sh, v] of Object.entries(byShape)) {
    const n = v.base.length, wS = n / (n + 400); // thin shapes lean on the pooled factor
    out[sh] = v.m.map((a, m) => (m ? +Math.min(1, wS * (spread(a) / spread(v.base)) + (1 - wS) * pf[m]).toFixed(3) : 1));
  }
  out._pooled = pf.map((x) => +x.toFixed(3));
  return out;
}
const BF_B = bandFactors(LB, bB, (s) => CB[s.shape], "yMix");
const BF_A = bandFactors(LA, bA, (s) => CA[s.cut]?.[s.shape], "yCut");
console.log("band factor, all details given (B):", Object.fromEntries(Object.entries(BF_B).map(([k, v]) => [k, v[ALL]])));
// coverage check: does the narrowed band still hold ~80% of held-out stones? (base band = main model p10–p90)
{
  let inBase = 0, inNew = 0, n = 0;
  for (const s of test) {
    const q = curveAt(s.shape, s.ct), mid = q[2], lo = q[0] - mid, hi = q[4] - mid, f = BF_B[s.shape]?.[ALL] ?? 1;
    const e0 = s.yMix, e1 = s.yMix - adjust(LB, bB, CB[s.shape], s, ALL); n++;
    if (e0 >= lo && e0 <= hi) inBase++; if (e1 >= lo * f && e1 <= hi * f) inNew++;
  }
  console.log(`band coverage on held-out detail stones: Any ${pct(inBase / n)}, all details ${pct(inNew / n)}`);
}

// ── effects, in plain numbers (final fit on every stone) ──
const fB = fit(LB, stones, "yMix"), fA = fit(LA, stones, "yCut");
const CBf = centers(LB, fB, stones, null), CAanyF = centers(LA, fA, stones, null);
const CAf = Object.fromEntries(CUT_LEVELS.map((c) => [c, { ...CAanyF, ...centers(LA, fA, stones, c) }]));
const coef = (L, b) => { // only what the calculator needs
  const o = { fl: {}, flx: {}, fls: {}, polish: {}, sym: {}, polishs: {}, syms: {}, curve: {} };
  for (const f of FLUORS.slice(1)) { o.fl[f] = [0, 1, 2].map((g) => +b[L.idx[`fl:${f}:${g}`]].toFixed(4)); o.flx[f] = +b[L.idx[`flx:${f}`]].toFixed(4); }
  for (const sh of SHAPES) o.fls[sh] = FLUORS.slice(1).map((f) => +b[L.idx[`fls:${sh}:${f}`]].toFixed(4));
  for (const k of ["polish", "sym"]) { for (const f of FINISH.slice(1)) o[k][f] = +b[L.idx[`${k}:${f}`]].toFixed(4); for (const sh of SHAPES) o[k + "s"][sh] = FINISH.slice(1).map((f) => +b[L.idx[`${k}s:${sh}:${f}`]].toFixed(4)); }
  for (const sh of SHAPES) { o.curve[sh] = {}; for (const k of CONT) if (KNOTS[sh][k]) o.curve[sh][k] = KNOTS[sh][k].map((_, j) => +b[L.idx[`${k}:${sh}:${j}`]].toFixed(4)); }
  return o;
};
console.log("fluor by color group D–F / G–H / I+ (shared, ln):", JSON.stringify(coef(LB, fB).fl), "size slope", JSON.stringify(coef(LB, fB).flx));
// typical ranges per shape for the input hints (middle 80% of stones), and per-stone details for link checks
const ranges = {};
for (const sh of SHAPES) {
  const S = stones.filter((s) => s.shape === sh);
  ranges[sh] = Object.fromEntries(CONT.filter((k) => KNOTS[sh][k]).map((k) => [k, [+quant(S.map((s) => s[k]), 0.1).toFixed(2), +quant(S.map((s) => s[k]), 0.5).toFixed(2), +quant(S.map((s) => s[k]), 0.9).toFixed(2), +quant(S.map((s) => s[k]), 0.01).toFixed(2), +quant(S.map((s) => s[k]), 0.99).toFixed(2)]]));
  ranges[sh].n = S.length;
  ranges[sh].fluor = FLUORS.map((f) => S.filter((s) => s.fluor === f).length);
  ranges[sh].polish = FINISH.map((f) => S.filter((s) => s.polish === f).length);
  ranges[sh].sym = FINISH.map((f) => S.filter((s) => s.sym === f).length);
}
// plain-language check of the effects at 2 ct, G color (what the calculator would add vs "Any")
for (const sh of SHAPES) {
  const s0 = { shape: sh, ct: 2, lx: Math.log(2), cg: 1, fluor: "None", polish: "Excellent", sym: "Excellent" };
  const C = CBf[sh]; if (!C) continue;
  const fl = FLUORS.map((f) => `${f} ${pct(Math.exp(contrib(LB, fB, "fluor", { ...s0, fluor: f }) - centerOf(LB, fB, C, "fluor", s0)) - 1)}`).join(", ");
  const po = FINISH.map((f) => `${f} ${pct(Math.exp(contrib(LB, fB, "polish", { ...s0, polish: f }) - centerOf(LB, fB, C, "polish", s0)) - 1)}`).join(", ");
  const sy = FINISH.map((f) => `${f} ${pct(Math.exp(contrib(LB, fB, "sym", { ...s0, sym: f }) - centerOf(LB, fB, C, "sym", s0)) - 1)}`).join(", ");
  const cur = CONT.filter((k) => KNOTS[sh][k]).map((k) => `${k} ${KNOTS[sh][k].map((v) => `${v}:${pct(Math.exp(contrib(LB, fB, k, { ...s0, [k]: v }) - centerOf(LB, fB, C, k, s0)) - 1)}`).join(" ")}`).join(" | ");
  console.log(`  ${sh} @2ct G: fluor ${fl} | polish ${po} | sym ${sy}\n     ${cur}`);
}
const out = {
  built: new Date().toISOString().slice(0, 10), source: path.basename(CSV), stones: stones.length, groups: GROUPS, fluors: FLUORS, finish: FINISH, lx0: LX0,
  knots: KNOTS, ranges,
  B: { coef: coef(LB, fB), centers: CBf, band: BF_B, use: useB },
  A: { coef: coef(LA, fA), centers: CAf, band: BF_A, use: useA },
  accuracy: { tested: test.length, anyCut: [+med(tot.base).toFixed(4), +med(tot.B).toFixed(4)], chosenCut: [+med(tot.baseCut).toFixed(4), +med(tot.A).toFixed(4)],
    byShape: Object.fromEntries(Object.entries(rep).map(([k, r]) => [k, [r.n, +med(r.base).toFixed(4), +med(r.B).toFixed(4)]])) },
};
if (!process.env.DRY) {
  fs.writeFileSync(path.join(ROOT, "data-private/natural-detail-model.json"), JSON.stringify(out));
  for (const sh of SHAPES) {
    const rows = stones.filter((s) => s.shape === sh).map((s) => [s.id, FLUORS.indexOf(s.fluor), FINISH.indexOf(s.polish), FINISH.indexOf(s.sym), s.depth, s.table, s.ratio]);
    fs.writeFileSync(path.join(ROOT, `data-private/natural-details-${sh}.json`), JSON.stringify(rows));
  }
  console.log("wrote data-private/natural-detail-model.json", (fs.statSync(path.join(ROOT, "data-private/natural-detail-model.json")).size / 1024).toFixed(0) + " KB");
}
if (process.env.DIAG) {
  const sh = process.env.DIAG;
  const T = test.filter((s) => s.shape === sh);
  for (const [nm, m] of [["none", 0], ["depth", 8], ["fluor", 1], ["all", ALL]]) {
    const e = T.map((s) => s.yMix - adjust(LB, bB, CB[sh], s, m));
    console.log(`DIAG ${sh} ${nm}: median signed ${pct(quant(e, 0.5))} medAbs ${pct(quant(e.map(Math.abs), 0.5))} meanAbs(trim) ${pct(e.reduce((a, x) => a + Math.min(Math.abs(x), 0.5), 0) / e.length)}`);
  }
  const trS = train.filter((s) => s.shape === sh);
  for (const [nm, S] of [["train", trS], ["test", T]]) {
    const bins = {}; for (const s of S) { const k = Math.round(s.depth); (bins[k] ||= []).push(s.yMix); }
    console.log(nm, Object.entries(bins).sort((a, b) => a[0] - b[0]).map(([k, v]) => `${k}:${v.length}:${pct(quant(v, 0.5))}`).join(" "));
  }
}
