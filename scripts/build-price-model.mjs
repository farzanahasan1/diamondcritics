#!/usr/bin/env node
// Builds the Diamond Price Calculator model from the Blue Nile dataset.
//
//   node scripts/build-price-model.mjs [path/to/blue-nile-diamonds-with-affiliate.md]
//
// Outputs:
//   src/data/price-model.json   — regression coefficients + accuracy stats (bundled with the page)
//   data-private/calc-stones.json — compact list of real stones for "matching stones" (fetched on demand)
//
// Re-run this whenever the dataset gets new prices, then commit both files.
// No dependencies: plain Node, weighted ridge regression on log(price).

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATASET = process.argv[2] || path.resolve(ROOT, "../diamondcritics-data/blue-nile-diamonds-with-affiliate.md");

export const COLORS = ["D", "E", "F", "G", "H", "I", "J", "K", "L", "M"];
export const CLARITIES = ["FL", "IF", "VVS1", "VVS2", "VS1", "VS2", "SI1", "SI2", "I1"];
export const SHAPES = ["round", "oval", "cushion", "princess", "emerald", "pear", "radiant", "asscher", "marquise", "heart"];

const SHAPE_WORDS = [
  ["cushion", /cushion/i], ["round", /\bround\b/i], ["oval", /\boval\b/i], ["princess", /princess/i],
  ["emerald", /emerald/i], ["pear", /\bpear\b/i], ["radiant", /radiant/i], ["asscher", /asscher/i],
  ["marquise", /marquise/i], ["heart", /\bheart\b/i],
];
const NON_STONE = /setting|ring|band|chain|bracelet|necklace|pendant|earring|jewel/i;

function shapeOf(text) {
  for (const [s, re] of SHAPE_WORDS) if (re.test(text)) return s;
  return null;
}
const dateOf = (text) => (text.match(/(\d{4}-\d{2}-\d{2})/) || [])[1] || null;
const num = (s) => Number(String(s).replace(/[$,]/g, ""));

// ---------- 1. Parse the dataset ----------
function parse(md) {
  const lines = md.split("\n");
  const heads = { 1: "", 2: "", 3: "" };
  const stones = new Map();
  let table = null; // column map for the current markdown table

  const add = (s, line) => {
    if (!s.id || !(s.price > 50) || !(s.ct >= 0.2 && s.ct <= 12)) return;
    if (!COLORS.includes(s.color) || !CLARITIES.includes(s.clarity) || !s.shape) return;
    s.line = line;
    const prev = stones.get(s.id);
    // keep the newest dated entry; if equal/undated, keep the later line (later edits are newer)
    if (!prev || (s.date || "") > (prev.date || "") || ((s.date || "") === (prev.date || "") && line > prev.line)) stones.set(s.id, s);
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const h = line.match(/^(#{1,3}) (.*)$/);
    if (h) {
      const lvl = h[1].length;
      heads[lvl] = h[2];
      for (let k = lvl + 1; k <= 3; k++) heads[k] = "";
      table = null;
      continue;
    }
    const ctx = `${heads[1]} | ${heads[2]} | ${heads[3]}`;
    // most specific heading wins (a "## Marquise" section can sit under an older "# Asscher" heading)
    const ctxShape = shapeOf(heads[3]) || shapeOf(heads[2]) || shapeOf(heads[1]);
    const ctxDate = dateOf(heads[3]) || dateOf(heads[2]) || dateOf(heads[1]);
    const ctxLab = /lab/i.test(heads[3] || heads[2]) || (/lab/i.test(heads[2]) && !/natural/i.test(heads[3]));

    // Format A: "[GIA 1.00 Carat G-VS2 Excellent Cut Round Diamond](…/diamond-details/123…)" then "[$3,230](…)"
    const a = line.match(/^\[(?:(GIA|IGI|GCAL|HRD) )?([\d.]+) Carat ([D-M])-(FL|IF|VVS1|VVS2|VS1|VS2|SI1|SI2|I1) ([^\]]*?)\]\(https:\/\/www\.bluenile\.com\/diamond-details\/(\d+)/);
    if (a) {
      let price = null;
      for (let j = i + 1; j <= i + 3 && j < lines.length; j++) {
        const p = lines[j].match(/^\[\$([\d,]+)\]/);
        if (p) { price = num(p[1]); break; }
      }
      const rest = a[5];
      add({
        id: a[6], cert: a[1] || "", ct: Number(a[2]), color: a[3], clarity: a[4],
        shape: shapeOf(rest) || ctxShape,
        lab: /lab/i.test(rest) || ctxLab,
        cm: /cushion modified/i.test(rest),
        price, date: ctxDate,
      }, i);
      continue;
    }

    // Format B: markdown tables with a header row
    if (/^\|/.test(line)) {
      const cells = line.split("|").slice(1, -1).map((c) => c.trim());
      if (cells.some((c) => /^carat$/i.test(c)) && cells.some((c) => /^color$/i.test(c))) {
        table = {};
        cells.forEach((c, k) => (table[c.toLowerCase()] = k));
        continue;
      }
      if (!table || /^-+$/.test(cells[0] || "") || /^:?-{2,}/.test(cells[0] || "")) continue;
      if (NON_STONE.test(ctx) && !ctxShape) continue;
      const idm = line.match(/diamond-details\/(\d+)/);
      if (!idm) continue;
      const get = (k) => (table[k] !== undefined ? cells[table[k]] : "");
      add({
        id: idm[1], cert: get("lab") || get("cert") || "", ct: Number(get("carat")),
        color: get("color"), clarity: get("clarity"),
        shape: ctxShape, lab: ctxLab || /^(IGI|GCAL)$/.test(get("lab")) && /lab/i.test(ctx),
        cm: /cushion modified/i.test(ctx), price: num(get("price")), date: ctxDate,
      }, i);
    } else if (line.trim() && !/^\[|^~~|^\*|^<!--/.test(line)) {
      // prose ends a table block
      if (!/^\s*$/.test(line)) table = table && /^\|/.test(line) ? table : null;
    }
  }
  return [...stones.values()];
}

// ---------- 2. Weighted ridge regression on log(price) ----------
// log(price) = b0 + b1*lc + b2*lc^2 + b3*lc^3 + b4*color*lc + b5*clarity*lc
//              + colorEffect[grade] + clarityEffect[grade] + shapeEffect[shape]
// Grades/shapes absent from the data get no effect here; src/lib/priceModel.ts extrapolates them.
function design(stones) {
  const colors = COLORS.filter((c) => stones.some((s) => s.color === c));
  const clars = CLARITIES.filter((c) => stones.some((s) => s.clarity === c));
  const shapes = SHAPES.filter((x) => x !== "round" && stones.some((s) => s.shape === x));
  const row = (s) => {
    const lc = Math.log(s.ct), ci = COLORS.indexOf(s.color), qi = CLARITIES.indexOf(s.clarity);
    return [1, lc, lc * lc, lc * lc * lc, ci * lc, qi * lc,
      ...colors.slice(1).map((c) => (s.color === c ? 1 : 0)),
      ...clars.slice(1).map((c) => (s.clarity === c ? 1 : 0)),
      ...shapes.map((x) => (s.shape === x ? 1 : 0))];
  };
  return { colors, clars, shapes, row };
}

function solve(A, y, w, lambda = 0.02) {
  const n = A[0].length;
  const M = Array.from({ length: n }, () => new Array(n + 1).fill(0));
  for (let r = 0; r < A.length; r++) {
    const a = A[r], wr = w[r];
    for (let i = 0; i < n; i++) {
      const ai = a[i] * wr;
      if (!ai) continue;
      for (let j = 0; j < n; j++) M[i][j] += ai * a[j];
      M[i][n] += ai * y[r];
    }
  }
  for (let i = 1; i < n; i++) M[i][i] += lambda; // ridge (not on intercept)
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < n; r++) {
      if (r === c || !M[c][c]) continue;
      const f = M[r][c] / M[c][c];
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
    }
  }
  return M.map((row, i) => (row[i] ? row[n] / row[i] : 0));
}

const quantile = (arr, q) => {
  const s = [...arr].sort((x, y) => x - y);
  return s[Math.min(s.length - 1, Math.max(0, Math.round(q * (s.length - 1))))];
};

function train(stones, newest) {
  const weight = (s) => {
    if (!s.date) return 0.5;
    const days = (Date.parse(newest) - Date.parse(s.date)) / 864e5;
    return days <= 30 ? 1 : 0.7;
  };
  const fit = (set) => {
    const d = design(set);
    const c = solve(set.map(d.row), set.map((s) => Math.log(s.price)), set.map(weight));
    return { d, c };
  };
  // 5-fold cross-validation for honest accuracy + the price range
  const resid = [];
  for (let f = 0; f < 5; f++) {
    const tr = stones.filter((_, k) => k % 5 !== f), te = stones.filter((_, k) => k % 5 === f);
    const { d, c } = fit(tr);
    for (const s of te) {
      if (!d.colors.includes(s.color) || !d.clars.includes(s.clarity)) continue;
      const pred = d.row(s).reduce((a, v, k) => a + v * c[k], 0);
      resid.push(Math.log(s.price) - pred);
    }
  }
  const { d, c } = fit(stones);
  const nc = d.colors.length, nq = d.clars.length;
  const colorEffect = Object.fromEntries(d.colors.map((g, k) => [g, k === 0 ? 0 : c[6 + k - 1]]));
  const clarityEffect = Object.fromEntries(d.clars.map((g, k) => [g, k === 0 ? 0 : c[6 + nc - 1 + k - 1]]));
  const shapeEffect = Object.fromEntries([["round", 0], ...d.shapes.map((x, k) => [x, c[6 + nc - 1 + nq - 1 + k]])]);
  const shapeCount = Object.fromEntries(SHAPES.map((x) => [x, stones.filter((s) => s.shape === x).length]));
  const absPct = resid.map((r) => Math.abs(Math.exp(r) - 1));
  return {
    base: c.slice(0, 6), colorEffect, clarityEffect, shapeEffect, shapeCount, n: stones.length,
    caratMin: Math.min(...stones.map((s) => s.ct)), caratMax: Math.max(...stones.map((s) => s.ct)),
    range: { low: quantile(resid, 0.1), high: quantile(resid, 0.9) }, // ~8 in 10 real stones fall inside
    accuracy: {
      tested: resid.length,
      medianErrorPct: Math.round(quantile(absPct, 0.5) * 100),
      within20Pct: Math.round((absPct.filter((x) => x <= 0.2).length / absPct.length) * 100),
      within30Pct: Math.round((absPct.filter((x) => x <= 0.3).length / absPct.length) * 100),
    },
  };
}

// Shapes with too few stones borrow the effect from the other origin, else the fancy-shape average.
const MIN_SHAPE = 60;
function finalizeShapes(models) {
  for (const o of ["natural", "lab"]) {
    const m = models[o], other = models[o === "lab" ? "natural" : "lab"];
    const strong = SHAPES.filter((x) => x !== "round" && m.shapeCount[x] >= MIN_SHAPE);
    const fancyAvg = strong.reduce((a, x) => a + m.shapeEffect[x], 0) / Math.max(1, strong.length);
    m.shapeSource = {};
    for (const x of SHAPES) {
      if (x === "round" || m.shapeCount[x] >= MIN_SHAPE) { m.shapeSource[x] = "data"; continue; }
      if (other.shapeCount[x] >= MIN_SHAPE && other.shapeEffectRaw?.[x] !== undefined) {
        m.shapeEffect[x] = other.shapeEffectRaw[x]; m.shapeSource[x] = "borrowed";
      } else { m.shapeEffect[x] = fancyAvg; m.shapeSource[x] = "average"; }
    }
  }
}

// ---------- 3. Run ----------
const all = parse(fs.readFileSync(DATASET, "utf8"));
const newest = all.map((s) => s.date).filter(Boolean).sort().pop();
const models = {};
for (const origin of ["natural", "lab"]) {
  const set = all.filter((s) => (origin === "lab") === s.lab);
  models[origin] = train(set, newest);
  models[origin].shapeEffectRaw = { ...models[origin].shapeEffect };
}
finalizeShapes(models);
for (const o of ["natural", "lab"]) delete models[o].shapeEffectRaw;

const out = {
  generatedAt: new Date().toISOString().slice(0, 10),
  newestPriceDate: newest,
  colors: COLORS, clarities: CLARITIES, shapes: SHAPES,
  formula: "ln(price) = base[0] + base[1]*lc + base[2]*lc^2 + base[3]*lc^3 + base[4]*c*lc + base[5]*q*lc + colorEffect + clarityEffect + shapeEffect; lc=ln(carat), c=color index (D=0), q=clarity index (FL=0)",
  models,
};
fs.mkdirSync(path.join(ROOT, "src/data"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "src/data/price-model.json"), JSON.stringify(out));

const shapeIdx = (s) => SHAPES.indexOf(s);
const compact = all
  .sort((a, b) => a.shape.localeCompare(b.shape) || a.ct - b.ct)
  .map((s) => [s.id, shapeIdx(s.shape), s.lab ? 1 : 0, s.ct, COLORS.indexOf(s.color), CLARITIES.indexOf(s.clarity), s.price, s.date || "", s.cm ? 1 : 0]);
fs.mkdirSync(path.join(ROOT, "data-private"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "data-private/calc-stones.json"), JSON.stringify({ newest, fields: "id,shape,lab,ct,color,clarity,price,date,cushionModified", stones: compact }));

for (const o of ["natural", "lab"]) {
  const m = models[o];
  console.log(`${o}: ${m.n} stones | carat ${m.caratMin}-${m.caratMax} | colors ${Object.keys(m.colorEffect).join("")} | clarities ${Object.keys(m.clarityEffect).join(",")} | CV (${m.accuracy.tested} tested) median error ${m.accuracy.medianErrorPct}% | within ±20% ${m.accuracy.within20Pct}% | ±30% ${m.accuracy.within30Pct}% | range ${Math.round((Math.exp(m.range.low) - 1) * 100)}%..+${Math.round((Math.exp(m.range.high) - 1) * 100)}%`);
  console.log(`   shapes: ${SHAPES.map((k) => `${k}:${m.shapeCount[k]}(${m.shapeSource[k]})`).join(" ")}`);
}
console.log(`newest price date: ${newest} | stones file: ${compact.length} stones`);
