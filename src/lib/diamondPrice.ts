// Shared price logic for the Diamond Price Calculator and the shape pages built on it (e.g. emerald cut).
// No "use client": the pages call it at build time for their price tables, the calculator calls it in the browser.
import model from "@/data/price-model.json";
import lModel from "@/data/lab-model.json";
import nModel from "@/data/natural-model.json";
import { labBand, labCaratRange, labConfidence, LAB_COLORS, LAB_CLARITIES, type LabModel } from "@/lib/labModel";
import { estimatePrice, type PriceModel, type Origin, type Estimate } from "@/lib/priceModel";
import { detailEffect, detailKey, getDetailModel, hasDetails, type Details } from "@/lib/detailModel";

export const M = model as unknown as PriceModel;
export const LM = lModel as unknown as LabModel;
export const NM = nModel as unknown as LabModel; // natural model: same format as the lab model, plus size-dependent grade terms

export const COLORS = ["D", "E", "F", "G", "H", "I", "J", "K"];
export const CLARITIES = ["FL", "IF", "VVS1", "VVS2", "VS1", "VS2", "SI1", "SI2"];
export const monthYear = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

// Lab-grown prices come from the fresh one-day lab snapshot (same as the Lab Diamond Price Calculator)
// whenever we have enough fresh stones for that grade, shape and size. Otherwise: the older blended model.
// det: natural only, optional "More details" (fluorescence, polish, symmetry, depth, table, ratio); ignored until the detail model has loaded
export type In = { origin: Origin; shape: string; carat: number; color: string; clarity: string; cut?: string; det?: Details }; // cut: natural only, optional minimum grade
// Fresh lab data covers this shape and size (any grade).
export function freshLabSize(i: In): boolean {
  if (i.origin !== "lab" || !LM.curves[i.shape]) return false;
  const [lo, hi] = labCaratRange(LM, i.shape);
  return i.carat >= lo && i.carat <= hi;
}
// …and this exact grade too (used for real-stone matches).
export function freshLab(i: In): boolean {
  return freshLabSize(i) && LAB_COLORS.includes(i.color) && LAB_CLARITIES.includes(i.clarity);
}
const nearestIn = (list: string[], order: string[], g: string) =>
  list.reduce((best, x) => (Math.abs(order.indexOf(x) - order.indexOf(g)) < Math.abs(order.indexOf(best) - order.indexOf(g)) ? x : best), list[0]);
// ── Natural: fresh model from the natural snapshot, whenever it covers this shape and size ──
export function freshNat(i: In): boolean {
  if (i.origin !== "natural" || !NM.curves[i.shape]) return false;
  const [lo, hi] = labCaratRange(NM, i.shape);
  return i.carat >= lo && i.carat <= hi && NM.colors.includes(i.color) && NM.clarities.includes(i.clarity);
}
const natRaw = (shape: string, carat: number, color: string, clarity: string, cut?: string) => labBand(NM, { shape, carat, color, clarity, lab: "GIA", cut });
// the details' price effect along the grid, per color group (fluorescence depends on color), memoized
const detKey = (det?: Details) => (getDetailModel() && hasDetails(det) ? detailKey(det) : "");
const detGrid = (shape: string, cut: string, color: string, det: Details) => cached(`dg|${shape}|${cut}|${"DEF".includes(color) ? 0 : "GH".includes(color) ? 1 : 2}|${detailKey(det)}`, () => {
  const [k0, k1] = natGrid(shape), out: number[] = [];
  for (let k = k0; k <= k1; k++) out.push(detailEffect(shape, k * GRID, color, cut || undefined, det)?.ln ?? 0);
  return out;
});
// Safety rules on top of the model: a better grade never costs less, and a bigger stone never costs less.
// Exact by construction: prices are read on a fixed 0.01 ct grid (grading reports give two decimals), and each grid
// price is the highest price of any smaller grid size — so a bigger stone can never show a lower price.
const GRID = 0.01;
const gridIdx = (ct: number) => Math.floor(ct / GRID + 1e-6);
const memo = new Map<string, number[]>();
function cached(key: string, make: () => number[]): number[] {
  let v = memo.get(key);
  if (!v) { if (memo.size > 3000) memo.clear(); v = make(); memo.set(key, v); } // typed detail values add keys
  return v;
}
const prefixMax = (a: number[]) => { for (let k = 1; k < a.length; k++) a[k] = Math.max(a[k], a[k - 1]); return a; };
function natGrid(shape: string): [number, number] {
  const [lo, hi] = labCaratRange(NM, shape);
  return [Math.ceil(lo / GRID - 1e-6), gridIdx(hi)];
}
// model middle price of one grade along the grid
const natRawGrid = (shape: string, cut: string, color: string, clarity: string, det?: Details) => cached(`nr|${shape}|${cut}|${color}|${clarity}|${detKey(det)}`, () => {
  const [k0, k1] = natGrid(shape), out: number[] = [];
  const dg = detKey(det) ? detGrid(shape, cut, color, det!) : null;
  for (let k = k0; k <= k1; k++) out.push(natRaw(shape, k * GRID, color, clarity, cut || undefined).p50 * (dg ? Math.exp(dg[k - k0]) : 1));
  return out;
});
// capped at every better-or-equal grade, then never below a smaller size
const natSafeGrid = (shape: string, cut: string, ci: number, qi: number, det?: Details) => cached(`ns|${shape}|${cut}|${ci}|${qi}|${detKey(det)}`, () => {
  const [k0, k1] = natGrid(shape), out: number[] = [];
  const better: number[][] = [];
  for (let c = 0; c <= ci; c++) for (let q = 0; q <= qi; q++) better.push(natRawGrid(shape, cut, COLORS[c], CLARITIES[q], det));
  for (let k = 0; k <= k1 - k0; k++) { let m = Infinity; for (const g of better) m = Math.min(m, g[k]); out.push(m); }
  return prefixMax(out);
});
function natSafe(i: In): { p10: number; p50: number; p90: number; neff: number } {
  const [k0, k1] = natGrid(i.shape);
  const k = Math.min(k1, Math.max(k0, gridIdx(i.carat)));
  const p50 = natSafeGrid(i.shape, i.cut ?? "", COLORS.indexOf(i.color), CLARITIES.indexOf(i.clarity), i.det)[k - k0];
  const raw = natRaw(i.shape, i.carat, i.color, i.clarity, i.cut), f = p50 / raw.p50;
  // given details narrow the range: real prices spread less once they're known (factor measured on held-out stones)
  const band = detKey(i.det) ? detailEffect(i.shape, i.carat, i.color, i.cut, i.det)?.band ?? 1 : 1;
  const narrow = (v: number) => p50 * (v * f / p50) ** band;
  return { p10: narrow(raw.p10), p50, p90: narrow(raw.p90), neff: raw.neff };
}
function natPrice(i: In): Estimate {
  const b = natSafe(i);
  const c = labConfidence(NM, { shape: i.shape, carat: i.carat, color: i.color, clarity: i.clarity, lab: "GIA" }, b.neff).label;
  const r = (v: number) => (v >= 10000 ? Math.round(v / 100) * 100 : Math.round(v / 10) * 10);
  return { typical: r(b.p50), low: r(b.p10), high: r(b.p90), confidence: c === "High" ? "high" : c === "Medium" ? "medium" : "low",
    notes: [`Natural price from ${NM.total.toLocaleString("en-US")} natural diamonds checked in ${monthYear(NM.newestPriceDate)} (GIA-graded).`] };
}

// Outside the sizes the fresh data covers, the older blended model is used. Keep it in line with the fresh edge:
// a smaller stone never costs more than the smallest fresh size, a bigger one never less than the largest.
export function priceAny(i: In): Estimate {
  const est = priceCore(i);
  const F = i.origin === "lab" ? LM : NM;
  if (!F.curves[i.shape] || freshNat(i) || freshLabSize(i)) return est;
  const [lo, hi] = labCaratRange(F, i.shape);
  // A cushion brilliant smaller than any we hold: the modified cushion's price at this size times the brilliant's
  // premium at the smallest size we do hold (the older model has one cushion shape and would price it below a modified one)
  if (i.shape === "cushion-brilliant" && i.carat < lo) {
    const m = priceAny({ ...i, shape: "cushion" });
    // one premium per origin, measured at G-VS1 and 1 ct where possible (far more brilliants there), so grade order follows
    // the modified cushion's; capped at this grade's smallest real brilliant price, so a bigger stone never costs less
    const at = Math.max(lo, 1), ref = { ...i, color: "G", clarity: "VS1", carat: at };
    const k = priceCore(ref).typical / priceAny({ ...ref, shape: "cushion" }).typical;
    const cap = priceCore({ ...i, carat: lo }).typical / m.typical;
    const f = Math.min(k, cap);
    const r = (v: number) => (v >= 10000 ? Math.round(v / 100) * 100 : Math.round(v / 10) * 10);
    return { ...m, typical: r(m.typical * f), low: r(m.low * f), high: r(m.high * f), confidence: "low",
      notes: [`Few cushion brilliants this small in our data, so this uses the modified cushion's price and the brilliant's premium at ${at.toFixed(2)} ct.`] };
  }
  let target = est.typical;
  // Below the smallest size we hold: our fresh price at that size, scaled down by the older model's size curve.
  // The curve is measured at one grade (G-VS1) so every grade gets the same factor and grade order holds; the older
  // model's own grade prices are not used here (they run far below fresh data for top grades at small sizes).
  // Never more per carat than the smallest fresh size.
  if (i.carat < lo) {
    const ref = { origin: i.origin, shape: i.shape, color: "G", clarity: "VS1" };
    const f = Math.min(estimatePrice(M, { ...ref, carat: i.carat }).typical / estimatePrice(M, { ...ref, carat: lo }).typical, i.carat / lo);
    target = priceCore({ ...i, carat: lo }).typical * f;
  }
  // Above the largest size we hold: the same idea upward (never less per carat than the largest fresh size).
  if (i.carat > hi) {
    const ref = { origin: i.origin, shape: i.shape, color: "G", clarity: "VS1" };
    const f = Math.max(estimatePrice(M, { ...ref, carat: i.carat }).typical / estimatePrice(M, { ...ref, carat: hi }).typical, i.carat / hi);
    target = priceCore({ ...i, carat: hi }).typical * f;
  }
  // outside the fresh data the older model's own confidence would overstate it: always "Limited" here
  if (target === est.typical) return { ...est, confidence: "low" };
  // rounded the same way as the fresh prices next to the edge (lab: nearest $10; natural: nearest $100 from $10,000),
  // so the first size past the edge never shows less than the last size inside it
  const k = target / est.typical, r = (v: number) => (i.origin === "natural" && v >= 10000 ? Math.round(v / 100) * 100 : Math.round(v / 10) * 10);
  // typical is rounded from target itself: two grades with the same target must show the same price (no float drift)
  return { ...est, typical: r(target), low: r(est.low * k), high: r(est.high * k), confidence: "low" };
}

function priceCore(i: In): Estimate {
  if (freshNat(i)) return natPrice(i);
  if (!freshLabSize(i)) return estimatePrice(M, i);
  // Grades with too few fresh lab stones (I–K color, SI2): start from the nearest fresh grade and apply only the
  // older model's grade-to-grade price difference, so a lower grade can never cost more than a higher one.
  const color = LAB_COLORS.includes(i.color) ? i.color : nearestIn(LAB_COLORS, COLORS, i.color);
  const clarity = LAB_CLARITIES.includes(i.clarity) ? i.clarity : nearestIn(LAB_CLARITIES, CLARITIES, i.clarity);
  const shifted = color !== i.color || clarity !== i.clarity;
  // The color step is measured at one reference clarity (VS1) and the clarity step at one reference color (G), so every
  // clarity of a shifted color gets the same factor: the fresh grades' order carries over exactly (no IF-above-FL crossings).
  const old = (c: string, q: string, ct: number) => estimatePrice(M, { ...i, carat: ct, color: c, clarity: q }).typical;
  const ratioAt = (ct: number) => {
    if (!shifted) return 1;
    const cr = color !== i.color ? Math.min(1, old(i.color, "VS1", ct) / old(color, "VS1", ct)) : 1;
    const qr = clarity !== i.clarity ? Math.min(1, old("G", i.clarity, ct) / old("G", clarity, ct)) : 1;
    return cr * qr;
  };
  const ratio = ratioAt(i.carat);
  const li = { shape: i.shape, carat: i.carat, color, clarity, lab: "IGI" };
  const raw = labBand(LM, li);
  // a bigger lab stone never costs less than a smaller one of the same grade (same 0.01 ct grid as natural)
  const [llo, lhi] = labCaratRange(LM, i.shape), g0 = Math.ceil(llo / GRID - 1e-6), g1 = gridIdx(lhi);
  const grid = cached(`lab|${i.shape}|${i.color}|${i.clarity}`, () => {
    const out: number[] = [];
    for (let k = g0; k <= g1; k++) out.push(labBand(LM, { ...li, carat: k * GRID }).p50 * ratioAt(k * GRID));
    return prefixMax(out);
  });
  const top = grid[Math.min(g1, Math.max(g0, gridIdx(i.carat))) - g0]; // final middle price (ratio included)
  const kk = top / (raw.p50 * ratio), b = { ...raw, p10: raw.p10 * kk, p50: raw.p50 * kk, p90: raw.p90 * kk };
  const c = shifted ? "Limited" : labConfidence(LM, li, b.neff).label;
  const r10 = (v: number) => Math.round((v * ratio) / 10) * 10;
  const notes = [`Lab price from ${LM.total.toLocaleString("en-US")} lab diamonds priced on ${monthYear(LM.newestPriceDate)} (IGI-graded; GIA-graded costs about 20% more).`];
  if (shifted) notes.push(`Few lab diamonds sell in ${i.color}-${i.clarity}, so this starts from ${color}-${clarity} and adjusts for the lower grade.`);
  return { typical: r10(b.p50), low: r10(b.p10), high: r10(b.p90), confidence: c === "High" ? "high" : c === "Medium" ? "medium" : "low", notes };
}
