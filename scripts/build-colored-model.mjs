// Colored diamond price model (natural + lab) — accuracy test first, pages later.
//   node scripts/build-colored-model.mjs
// Reads ../diamondcritics-data/blue-nile-colored-diamonds-with-affiliate.md
// Writes src/data/colored-model.json
//
// One robust ridge regression on ln(price) per type (natural, lab). Shared terms learn from every color,
// so thin colors borrow the size/intensity/clarity structure from thick ones:
//   color (by filter), intensity, secondary-hue words (brownish, purplish, …), clarity, shape, grading lab,
//   a cubic in ln(carat) plus a per-color carat slope (shrunk).
// Accuracy = stones held out of the fit (every 7th), never seen by the model.

import fs from "node:fs";
import path from "node:path";

const ROOT = path.dirname(new URL(import.meta.url).pathname) + "/..";
const SRC = path.resolve(ROOT, "../diamondcritics-data/blue-nile-colored-diamonds-with-affiliate.md");

export const COLORS = ["pink", "yellow", "red", "blue", "green", "purple", "orange", "brown", "gray"];
export const INTENSITIES = ["Fancy", "Fancy Intense", "Fancy Vivid"];
export const MODIFIERS = ["Brownish", "Purplish", "Pinkish", "Orangy", "Yellowish", "Greenish", "Grayish", "Bluish", "Reddish", "Brown", "Purple", "Pink", "Orange", "Yellow", "Green", "Gray", "Blue", "Red"];
export const CLARITIES = ["FL", "IF", "VVS1", "VVS2", "VS1", "VS2", "SI1", "SI2", "CO"];
export const SHAPES = ["Round", "Oval", "Cushion", "Emerald", "Pear", "Radiant", "Princess", "Marquise", "Asscher", "Heart"];
const SHAPE_FIX = { "Cushion Modified": "Cushion", "Square Radiant": "Radiant" };
export const LABS = ["GIA", "IGI", "GCAL"];

const stones = [];
const skipped = [];
for (const line of fs.readFileSync(SRC, "utf8").split("\n")) {
  const m = line.match(/^\| (\d+) \| (\w+) \| (Natural|Lab) \| ([^|]+) \| ([\d.]+) \| ([^|]+) \| ([^|]*) \| ([^|]+) \| ([^|]+) \| \$([\d,]+) \| ([^|]+) \| \[View\]\(([^)]+)\)/);
  if (!m) continue;
  const [, id, cf, kind, lab, ct, inten, hue, cla, shape, price, was, url] = m.map((s) => (s ?? "").trim());
  const hueClean = hue.replace(/\*/g, " ").replace(/\s+/g, " ").trim(); // GIA footnote marks like "Yellow * Green"
  const main = hueClean.split(" ").pop();
  if (main.toLowerCase() !== cf) { skipped.push(`${cf}: ${hueClean}`); continue; } // e.g. "Fancy White" under gray, "Violet" under purple
  stones.push({ id: +id, cf, kind, lab, ct: +ct, inten, hue: hueClean, cla, shape: SHAPE_FIX[shape] || shape, price: +price.replace(/,/g, ""), was: was === "-" ? null : +was.replace(/[$,]/g, ""), path: url.replace("https://www.bluenile.com", "").split("?")[0] });
}
console.log("stones", stones.length, "skipped (main color differs from filter):", skipped.length, [...new Set(skipped)].join("; "));

const modWords = (hue, cf) => {
  // secondary-hue words, excluding the main color itself (last word)
  const w = hue.split(/\s+/).filter(Boolean);
  return w.slice(0, -1);
};

function build(kind) {
  const S = stones.filter((s) => s.kind === kind);
  const colors = COLORS.filter((c) => S.some((s) => s.cf === c));
  const NAMES = ["int", "x", "x2", "x3"];
  for (const c of colors.slice(1)) NAMES.push(`c:${c}`);
  for (const c of colors) NAMES.push(`cx:${c}`);
  for (const i of INTENSITIES.slice(1)) NAMES.push(`i:${i}`);
  for (const c of colors) for (const i of INTENSITIES.slice(1)) NAMES.push(`ci:${c}:${i}`);
  for (const c of colors) NAMES.push(`cx2:${c}`);
  for (const w of MODIFIERS) NAMES.push(`m:${w}`);
  for (const c of CLARITIES) if (c !== "VS2") NAMES.push(`q:${c}`);
  for (const s of SHAPES) if (s !== "Round") NAMES.push(`s:${s}`);
  for (const l of LABS) if (l !== "GIA") NAMES.push(`l:${l}`);
  const IDX = Object.fromEntries(NAMES.map((n, i) => [n, i]));
  const RIDGE = (n) => (n === "int" ? 0 : n.startsWith("cx2:") ? 4 : n.startsWith("cx:") ? 3 : n.startsWith("ci:") ? 2 : n.startsWith("m:") ? 2 : /^x/.test(n) ? 0.01 : 0.5);
  const feats = (s) => {
    const x = Array(NAMES.length).fill(0), lx = Math.log(s.ct);
    x[0] = 1; x[1] = lx; x[2] = lx * lx; x[3] = lx * lx * lx;
    const set = (n, v = 1) => { if (IDX[n] !== undefined) x[IDX[n]] = v; };
    set(`c:${s.cf}`); set(`cx:${s.cf}`, lx); set(`cx2:${s.cf}`, lx * lx); set(`i:${s.inten}`); set(`ci:${s.cf}:${s.inten}`);
    for (const w of modWords(s.hue, s.cf)) set(`m:${w}`);
    set(`q:${s.cla}`); set(`s:${s.shape}`); set(`l:${s.lab}`);
    return x;
  };
  const solve = (A, b) => { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; for (let r = 0; r < n; r++) { if (r === c || !M[r][c]) continue; const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; } } return M.map((r, i) => r[n] / r[i]); };
  const quant = (a, q) => { const s = [...a].sort((x, y) => x - y); const i = (s.length - 1) * q, f = Math.floor(i); return s[f] + (s[Math.min(f + 1, s.length - 1)] - s[f]) * (i - f); };
  const fit = (rows) => {
    const k = NAMES.length, F = rows.map(feats), y = rows.map((s) => Math.log(s.price)); let w = rows.map(() => 1), b;
    for (let it = 0; it < 8; it++) {
      const A = Array.from({ length: k }, () => Array(k).fill(0)), r = Array(k).fill(0);
      F.forEach((x, n) => { const nz = []; x.forEach((v, i) => { if (v) nz.push(i); }); for (const i of nz) { r[i] += w[n] * x[i] * y[n]; for (const j of nz) A[i][j] += w[n] * x[i] * x[j]; } });
      NAMES.forEach((nm, i) => { A[i][i] += RIDGE(nm); });
      b = solve(A, r);
      const res = F.map((x, n) => y[n] - x.reduce((s, v, i) => s + v * b[i], 0));
      const c = 1.345 * (quant(res.map(Math.abs), 0.5) / 0.6745); w = res.map((e) => (Math.abs(e) <= c ? 1 : c / Math.abs(e)));
    }
    return b;
  };
  const pred = (b, s) => feats(s).reduce((t, v, i) => t + v * b[i], 0);
  // held-out test
  const train = S.filter((_, i) => i % 7 !== 3), test = S.filter((_, i) => i % 7 === 3);
  const bT = fit(train);
  const resT = train.map((s) => Math.log(s.price) - pred(bT, s));
  const qc = (rows, resids, c, q) => { const g = quant(resids, q); const own = resids.filter((_, i) => rows[i].cf === c); if (own.length < 5) return g; const w = own.length / (own.length + 20); return w * quant(own, q) + (1 - w) * g; };
  const errs = test.map((s) => { const r = Math.log(s.price) - pred(bT, s); return { c: s.cf, e: Math.abs(Math.exp(r) - 1), inside: r >= qc(train, resT, s.cf, 0.1) && r <= qc(train, resT, s.cf, 0.9) }; });
  const byColor = {};
  for (const c of colors) { const e = errs.filter((x) => x.c === c); if (e.length) byColor[c] = { tested: e.length, medianError: +quant(e.map((x) => x.e), 0.5).toFixed(3), coverage: +(e.filter((x) => x.inside).length / e.length).toFixed(2) }; }
  const beta = fit(S);
  const res = S.map((s) => Math.log(s.price) - pred(beta, s));
  const claCount = Object.fromEntries(CLARITIES.map((c) => [c, S.filter((s) => s.cla === c).length]));
  const clarities = CLARITIES.filter((c) => claCount[c] >= 20);
  return {
    n: S.length, colors, names: NAMES, clarities, claCount,
    shapes: Object.fromEntries(colors.map((c) => [c, SHAPES.filter((sh) => S.filter((s) => s.cf === c && s.shape === sh).length >= 3)])), beta: beta.map((v) => +v.toFixed(5)),
    resid: Object.fromEntries([0.1, 0.25, 0.5, 0.75, 0.9].map((q) => [`p${q * 100}`, +quant(res, q).toFixed(4)])),
    residByColor: Object.fromEntries(colors.map((c) => [c, Object.fromEntries([0.1, 0.25, 0.5, 0.75, 0.9].map((q) => { const own = res.filter((_, i) => S[i].cf === c); const g = quant(res, q); const w = own.length / (own.length + 20); return [`p${q * 100}`, +(own.length >= 5 ? w * quant(own, q) + (1 - w) * g : g).toFixed(4)]; }))])),
    accuracy: { tested: errs.length, medianError: +quant(errs.map((x) => x.e), 0.5).toFixed(3), coverageP10P90: +(errs.filter((x) => x.inside).length / errs.length).toFixed(3), byColor },
    counts: Object.fromEntries(colors.map((c) => [c, S.filter((s) => s.cf === c).length])),
    caratRange: Object.fromEntries(colors.map((c) => { const cs = S.filter((s) => s.cf === c).map((s) => s.ct).sort((a, b) => a - b); return [c, [cs[Math.floor(cs.length * 0.02)] ?? cs[0], cs[Math.floor(cs.length * 0.98)] ?? cs[cs.length - 1]]]; })),
  };
}

const model = { built: "2026-12-15", newestPriceDate: "2026-12-15", total: stones.length, natural: build("Natural"), lab: build("Lab") };

// ── facts per color and type (so pages never load every stone) ──
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const S8 = (s) => [s.id, s.kind, s.ct, s.inten, s.hue, s.cla, s.shape, s.lab, s.price, s.was ?? 0, s.path];
const tally = (arr) => Object.entries(arr.reduce((o, k) => ((o[k] = (o[k] || 0) + 1), o), {})).sort((a, b) => b[1] - a[1]);
model.facts = {};
for (const c of COLORS) {
  model.facts[c] = {};
  for (const kind of ["Natural", "Lab"]) {
    const S = stones.filter((s) => s.cf === c && s.kind === kind);
    if (!S.length) { model.facts[c][kind] = { n: 0 }; continue; }
    const examples = {};
    for (const inten of INTENSITIES) for (const ct of [0.3, 0.5, 0.75, 1, 1.5, 2, 3, 4, 5, 6, 7]) {
      const near = S.filter((s) => s.inten === inten && Math.abs(s.ct / ct - 1) <= 0.15);
      if (near.length) { const m = med(near.map((s) => s.price)); examples[`${inten}:${ct}`] = S8(near.sort((a, b) => Math.abs(a.price - m) - Math.abs(b.price - m))[0]); }
    }
    const ppc = (a) => med(a.map((s) => s.price / s.ct));
    const modCounts = tally(S.flatMap((s) => modWords(s.hue)));
    const hues = tally(S.map((s) => modWords(s.hue).join(" "))); // full secondary-color name per stone ("" = pure)
    model.facts[c][kind] = {
      n: S.length,
      intensities: tally(S.map((s) => s.inten)), modifiers: modCounts.slice(0, 8), hues: hues.slice(0, 10), clarities: tally(S.map((s) => s.cla)), shapes: tally(S.map((s) => s.shape)), labs: tally(S.map((s) => s.lab)),
      minPrice: Math.min(...S.map((s) => s.price)), maxPrice: Math.max(...S.map((s) => s.price)), medianPrice: med(S.map((s) => s.price)),
      medianPerCarat: Math.round(ppc(S)), medianCarat: med(S.map((s) => s.ct)),
      cheapest: S8(S.reduce((a, b) => (a.price < b.price ? a : b))), priciest: S8(S.reduce((a, b) => (a.price > b.price ? a : b))),
      examples,
    };
  }
  // public stones file for the calculator's "closest real stones"
  const rows = stones.filter((s) => s.cf === c).map((s) => [s.id, s.kind === "Lab" ? 1 : 0, s.ct, INTENSITIES.indexOf(s.inten), s.hue, s.cla, s.shape, s.lab, s.price, s.was ?? 0, s.path]);
  fs.writeFileSync(path.join(ROOT, `data-private/colored-stones-${c}.json`), JSON.stringify(rows));
}
// the stone lists (cheapest, priciest, examples) are for the pages only: server only (data-private), so they never
// ship in the calculators' code. The counts stay in the model (the calculator uses them for its menus).
const lists = {};
for (const [c, kinds] of Object.entries(model.facts)) for (const [kind, f] of Object.entries(kinds)) {
  if (!f.examples && !f.cheapest && !f.priciest) continue;
  (lists[c] ||= {})[kind] = { cheapest: f.cheapest, priciest: f.priciest, examples: f.examples };
  delete f.cheapest; delete f.priciest; delete f.examples;
}
fs.writeFileSync(path.join(ROOT, "data-private/colored-facts.json"), JSON.stringify(lists));
fs.writeFileSync(path.join(ROOT, "src/data/colored-model.json"), JSON.stringify(model));
for (const k of ["natural", "lab"]) {
  const a = model[k].accuracy;
  console.log(`${k}: n=${model[k].n} tested=${a.tested} median error ${(a.medianError * 100).toFixed(1)}% coverage ${(a.coverageP10P90 * 100).toFixed(0)}%`);
  for (const [c, v] of Object.entries(a.byColor)) console.log(`   ${c.padEnd(7)} tested ${String(v.tested).padStart(4)}  median error ${(v.medianError * 100).toFixed(1).padStart(5)}%  in range ${Math.round(v.coverage * 100)}%`);
}
