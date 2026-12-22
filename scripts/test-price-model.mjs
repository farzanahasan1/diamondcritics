// node scripts/test-price-model.mjs — checks the calculator logic against the real dataset stones.
import fs from "node:fs";
import { estimatePrice, blueNileSearchUrl, findMatches, buyingTips } from "../src/lib/priceModel.ts";
const model = JSON.parse(fs.readFileSync(new URL("../src/data/price-model.json", import.meta.url)));
const { stones } = JSON.parse(fs.readFileSync(new URL("../data-private/calc-stones.json", import.meta.url)));
let fail = 0;
const C = model.colors.slice(0, 8), Q = model.clarities.slice(0, 8), CT = [0.3, 0.5, 0.75, 0.9, 1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 7, 10];
// 1. monotonic: better color/clarity never cheaper; bigger never cheaper
for (const origin of ["natural", "lab"]) for (const shape of model.shapes) for (const carat of [0.5, 1, 2, 4]) {
  for (const q of Q) { let prev = Infinity; for (const c of C) { const p = estimatePrice(model, { origin, shape, carat, color: c, clarity: q }).typical; if (p > prev * 1.0001) { fail++; console.log("COLOR not monotone", origin, shape, carat, c, q, p, prev); } prev = p; } }
  for (const c of C) { let prev = Infinity; for (const q of Q) { const p = estimatePrice(model, { origin, shape, carat, color: c, clarity: q }).typical; if (p > prev * 1.0001) { fail++; console.log("CLARITY not monotone", origin, shape, carat, c, q, p, prev); } prev = p; } }
}
for (const origin of ["natural", "lab"]) for (const shape of model.shapes) for (const c of ["D", "G", "J"]) for (const q of ["IF", "VS1", "SI2"]) {
  let prev = 0; for (const carat of CT) { const p = estimatePrice(model, { origin, shape, carat, color: c, clarity: q }).typical; if (p < prev * 0.9999) { fail++; console.log("CARAT not monotone", origin, shape, c, q, carat, p, prev); } prev = p; }
}
// 2. accuracy against every real stone (with the safety rules applied)
for (const origin of ["natural", "lab"]) {
  const errs = [], inRange = [];
  for (const s of stones.filter((s) => s[2] === (origin === "lab" ? 1 : 0))) {
    const e = estimatePrice(model, { origin, shape: model.shapes[s[1]], carat: s[3], color: model.colors[s[4]], clarity: model.clarities[s[5]] });
    errs.push(Math.abs(e.typical / s[6] - 1)); inRange.push(s[6] >= e.low && s[6] <= e.high);
  }
  errs.sort((a, b) => a - b);
  console.log(`${origin}: ${errs.length} real stones | median error ${Math.round(errs[errs.length >> 1] * 100)}% | within ±20% ${Math.round(errs.filter((x) => x <= 0.2).length / errs.length * 100)}% | real price inside shown range ${Math.round(inRange.filter(Boolean).length / inRange.length * 100)}%`);
}
// 3. examples
for (const inp of [
  { origin: "lab", shape: "oval", carat: 1.5, color: "G", clarity: "VS1" },
  { origin: "natural", shape: "cushion", carat: 1.5, color: "G", clarity: "VS2" },
  { origin: "natural", shape: "round", carat: 1, color: "G", clarity: "VS2" },
  { origin: "lab", shape: "heart", carat: 2, color: "H", clarity: "SI1" },
  { origin: "natural", shape: "pear", carat: 2, color: "E", clarity: "VVS1" },
]) {
  const e = estimatePrice(model, inp);
  console.log(`\n${inp.origin} ${inp.shape} ${inp.carat}ct ${inp.color}-${inp.clarity}: $${e.low.toLocaleString()}–$${e.high.toLocaleString()} (typical $${e.typical.toLocaleString()}) confidence=${e.confidence}${e.notes.length ? " | " + e.notes.join(" ") : ""}`);
  console.log("  link:", blueNileSearchUrl(inp));
  console.log("  matches:", findMatches(model, stones, inp).map((m) => `${m.carat}ct ${m.color}-${m.clarity} $${m.price.toLocaleString()} ${m.date || "(undated)"}`).join(" ; ") || "none");
  console.log("  tips:", buyingTips(inp).join(" / "));
}
console.log(fail ? `\nFAILURES: ${fail}` : "\nALL MONOTONIC CHECKS PASSED");
process.exit(fail ? 1 : 0);
