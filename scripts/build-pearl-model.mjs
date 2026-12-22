// Builds the pearl value model from the Blue Nile pearl jewelry dataset.
//   node scripts/build-pearl-model.mjs
// Reads  ../diamondcritics-data/blue-nile-pearls-with-affiliate.md
// Writes src/data/pearl-model.json (coefficients + summary tables + all pieces)
//        data-private/pearl-pieces.json (pieces only, for the browser)
//
// Model: ridge regression on ln(sale price) with
//   pearl type, jewelry style, ln(pearl size), pearl type × ln(size) (shrunk hard),
//   ln(strand length) for strands and bracelets, diamonds, other gems, 18K gold, sterling silver.
// The range shown to readers comes from leave-one-out residual quantiles, so it is honest about error.

import fs from "node:fs";
import path from "node:path";

const ROOT = path.dirname(new URL(import.meta.url).pathname) + "/..";
const SRC = path.resolve(ROOT, "../diamondcritics-data/blue-nile-pearls-with-affiliate.md");
const DATE = "2026-12-14";

export const TYPES = ["freshwater", "akoya", "tahitian", "southsea"];
export const STYLES = ["strand", "pendant", "studs", "drops", "bracelet", "ring"];
const TYPE_OF = { Freshwater: "freshwater", Akoya: "akoya", Tahitian: "tahitian", "South Sea": "southsea" };
const STYLE_OF = { Strand: "strand", Pendant: "pendant", Necklace: "pendant", Studs: "studs", Drops: "drops", Hoops: "drops", Earrings: "drops", "Strand bracelet": "bracelet", Bracelet: "bracelet", Bangle: "bracelet", Ring: "ring" };
const BASE_LEN = { strand: 18, bracelet: 7 };

// ── parse ──
const md = fs.readFileSync(SRC, "utf8");
const pieces = [];
const seen = new Set();
for (const line of md.split("\n")) {
  if (!/^\| \d+ \|/.test(line)) continue;
  const c = line.split("|").slice(1, -1).map((s) => s.trim());
  const [id, type, , sub, size, len, metal, dia, gems, price, was, name, link] = c;
  if (seen.has(id)) continue;
  seen.add(id);
  const url = link.match(/\((https:[^)]+)\)/)[1];
  let lo = null, hi = null;
  if (size !== "-") { const m = size.split("-").map(Number); lo = m[0]; hi = m[1] ?? m[0]; }
  pieces.push({
    id: +id, type: TYPE_OF[type] ?? null, style: STYLE_OF[sub], sub, lo, hi,
    len: len === "-" ? null : +len, metal, dia: dia === "Yes", gems: gems === "Yes",
    price: +price.replace(/[$,]/g, ""), was: was === "-" ? null : +was.replace(/[$,]/g, ""),
    name, path: url.replace("https://www.bluenile.com", "").split("?")[0],
  });
}

const multi = (p) => /triple|three-strand|double strand|set in|necklace, bracelet|multicolored/i.test(p.name);
const mmOf = (p) => (p.lo + p.hi) / 2;
const lenOf = (p) => (p.style === "strand" || p.style === "bracelet") ? (p.len ?? BASE_LEN[p.style]) : null;
const fitSet = pieces.filter((p) => p.type && p.lo && !multi(p));

// ── features ──
const MM0 = 7.5;
const NAMES = [
  "int", "akoya", "tahitian", "southsea",
  "pendant", "studs", "drops", "bracelet", "ring",
  "lnmm", "lnmm2", "akoya:lnmm", "tahitian:lnmm", "southsea:lnmm",
  "strand:lnmm", "studs:lnmm", "bracelet:lnmm", "strand:lnmm2",
  "akoya:strand", "akoya:studs", "akoya:bracelet",
  "lnlen", "diamonds", "gems", "gold18", "silver",
];
// ridge strength per coefficient (0 = free). Interactions and thin groups are shrunk hard.
const RIDGE = { int: 0, lnmm: 0.1, "akoya:lnmm": 6, "tahitian:lnmm": 6, "southsea:lnmm": 6, lnlen: 0.5, "strand:lnmm": 1, "studs:lnmm": 1, "bracelet:lnmm": 1, lnmm2: 0.5, "strand:lnmm2": 0.5, "akoya:strand": 2, "akoya:studs": 2, "akoya:bracelet": 2 };
function feats({ type, style, mm, len, dia, gems, metal }) {
  const lm = Math.log(mm / MM0);
  const ll = style === "strand" || style === "bracelet" ? Math.log((len ?? BASE_LEN[style]) / BASE_LEN[style]) : 0;
  return [
    1, +(type === "akoya"), +(type === "tahitian"), +(type === "southsea"),
    +(style === "pendant"), +(style === "studs"), +(style === "drops"), +(style === "bracelet"), +(style === "ring"),
    lm, lm * lm, (type === "akoya") * lm, (type === "tahitian") * lm, (type === "southsea") * lm,
    (style === "strand") * lm, (style === "studs") * lm, (style === "bracelet") * lm, (style === "strand") * lm * lm,
    (type === "akoya") * (style === "strand"), (type === "akoya") * (style === "studs"), (type === "akoya") * (style === "bracelet"),
    ll, +!!dia, +!!gems, +/^18K/.test(metal || ""), +/Sterling/.test(metal || ""),
  ];
}
const rowFeats = (p) => feats({ type: p.type, style: p.style, mm: mmOf(p), len: lenOf(p), dia: p.dia, gems: p.gems, metal: p.metal });

function solve(A, b) {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let piv = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
    [M[c], M[piv]] = [M[piv], M[c]];
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = M[r][c] / M[c][c];
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
    }
  }
  return M.map((r, i) => r[n] / r[i]);
}
function wfit(rows, w) {
  const k = NAMES.length;
  const XtX = Array.from({ length: k }, () => Array(k).fill(0)), Xty = Array(k).fill(0);
  rows.forEach((p, r) => {
    const x = rowFeats(p), y = Math.log(p.price);
    for (let i = 0; i < k; i++) { Xty[i] += w[r] * x[i] * y; for (let j = 0; j < k; j++) XtX[i][j] += w[r] * x[i] * x[j]; }
  });
  NAMES.forEach((n, i) => { XtX[i][i] += RIDGE[n] ?? 1; });
  return solve(XtX, Xty);
}
// Robust fit (Huber weights): one-off pieces like a $23,500 collector strand can't drag normal prices.
function fit(rows) {
  let w = rows.map(() => 1), b = wfit(rows, w);
  for (let it = 0; it < 15; it++) {
    const r = rows.map((p) => Math.log(p.price) - predict(b, rowFeats(p)));
    const mad = quant(r.map(Math.abs), 0.5) / 0.6745 || 1e-6;
    const c = 1.345 * mad;
    w = r.map((e) => (Math.abs(e) <= c ? 1 : c / Math.abs(e)));
    b = wfit(rows, w);
  }
  return b;
}
const predict = (b, x) => x.reduce((s, v, i) => s + v * b[i], 0);
const quant = (arr, q) => { const s = [...arr].sort((a, b) => a - b); const i = (s.length - 1) * q, f = Math.floor(i); return s[f] + (s[Math.min(f + 1, s.length - 1)] - s[f]) * (i - f); };

const beta = fit(fitSet);
// leave-one-out residuals (honest error)
const loo = fitSet.map((p, i) => {
  const b = fit(fitSet.filter((_, j) => j !== i));
  return Math.log(p.price) - predict(b, rowFeats(p));
});
const Q = Object.fromEntries([0.1, 0.25, 0.5, 0.75, 0.9].map((q) => [`p${Math.round(q * 100)}`, quant(loo, q)]));
// coverage check with nested LOO quantiles
let cover = 0;
fitSet.forEach((p, i) => {
  const others = loo.filter((_, j) => j !== i);
  if (loo[i] >= quant(others, 0.1) && loo[i] <= quant(others, 0.9)) cover++;
});
const insample = fitSet.map((p) => Math.log(p.price) - predict(beta, rowFeats(p)));
const varY = (() => { const ys = fitSet.map((p) => Math.log(p.price)); const m = ys.reduce((a, b) => a + b) / ys.length; return ys.reduce((s, y) => s + (y - m) ** 2, 0) / ys.length; })();
const varR = insample.reduce((s, r) => s + r * r, 0) / insample.length;
const looMedAbs = quant(loo.map(Math.abs), 0.5);

// ── summaries ──
const counts = {};
for (const t of TYPES) {
  const ps = pieces.filter((p) => p.type === t);
  const sized = ps.filter((p) => p.lo);
  counts[t] = {
    n: ps.length,
    styleN: Object.fromEntries(STYLES.map((s) => [s, ps.filter((p) => p.style === s).length])),
    minMm: Math.min(...sized.map((p) => p.lo)), maxMm: Math.max(...sized.map((p) => p.hi)),
    minPrice: Math.min(...ps.map((p) => p.price)), maxPrice: Math.max(...ps.map((p) => p.price)),
  };
}
// size range shown per type×style: only where we have sized pieces
const sizeRange = {};
for (const t of TYPES) for (const s of STYLES) {
  const ps = fitSet.filter((p) => p.type === t && p.style === s);
  if (ps.length >= 2) sizeRange[`${t}:${s}`] = [Math.min(...ps.map((p) => p.lo)), Math.max(...ps.map((p) => p.hi)), ps.length];
}
const disc = pieces.filter((p) => p.was).map((p) => p.price / p.was);

const model = {
  built: DATE, newestPriceDate: DATE, source: "Blue Nile pearl jewelry listings (sale prices)",
  total: pieces.length, fitN: fitSet.length,
  types: TYPES, styles: STYLES, names: NAMES, beta: beta.map((v) => +v.toFixed(5)), mm0: MM0, baseLen: BASE_LEN,
  resid: Object.fromEntries(Object.entries(Q).map(([k, v]) => [k, +v.toFixed(4)])),
  coverageP10P90: +(cover / fitSet.length).toFixed(3),
  r2: +(1 - varR / varY).toFixed(3), looMedianError: +(Math.exp(looMedAbs) - 1).toFixed(3),
  medianSaleToList: +quant(disc, 0.5).toFixed(3),
  counts, sizeRange,
};
// pieces: [id, typeIdx(-1 = unnamed), styleIdx, mmLo, mmHi, len, dia, gems, price, was, metal, name, path]
const out = pieces.map((p) => [p.id, p.type ? TYPES.indexOf(p.type) : -1, STYLES.indexOf(p.style), p.lo, p.hi, p.len, +p.dia, +p.gems, p.price, p.was, p.metal, p.name, p.path]);

fs.writeFileSync(path.join(ROOT, "src/data/pearl-model.json"), JSON.stringify(model, null, 1));
fs.writeFileSync(path.join(ROOT, "src/data/pearl-pieces.json"), JSON.stringify(out));
fs.mkdirSync(path.join(ROOT, "data-private"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "data-private/pearl-pieces.json"), JSON.stringify(out));

console.log(`pieces ${pieces.length}, fit ${fitSet.length}`);
NAMES.forEach((n, i) => console.log(n.padEnd(14), (beta[i] >= 0 ? "+" : "") + beta[i].toFixed(3), "×" + Math.exp(beta[i]).toFixed(2)));
console.log("R2", model.r2, "LOO median error", model.looMedianError, "coverage p10–p90", model.coverageP10P90);
console.log("resid", Object.fromEntries(Object.entries(Q).map(([k, v]) => [k, +Math.exp(v).toFixed(2)])), "sale/list", model.medianSaleToList);
console.log(counts, sizeRange);
