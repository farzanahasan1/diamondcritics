// Colored diamond price model (natural + lab). Built by scripts/build-colored-model.mjs.
import { AFFILIATE } from "@/lib/priceModel";

export type Kind = "natural" | "lab";
export type ColorKey = "pink" | "yellow" | "red" | "blue" | "green" | "purple" | "orange" | "brown" | "gray";
export type ColoredStone = [number, string, number, string, string, string, string, string, number, number, string]; // id, kind, ct, intensity, hue, clarity, shape, lab, price, was, path

interface Fit {
  n: number; colors: string[]; names: string[]; beta: number[]; clarities: string[]; claCount: Record<string, number>;
  shapes: Record<string, string[]>; residByColor: Record<string, Record<string, number>>;
  accuracy: { tested: number; medianError: number; coverageP10P90: number; byColor: Record<string, { tested: number; medianError: number; coverage: number }> };
  counts: Record<string, number>; caratRange: Record<string, [number, number]>;
}
export interface KindFacts {
  n: number; intensities?: [string, number][]; modifiers?: [string, number][]; clarities?: [string, number][]; shapes?: [string, number][];
  minPrice?: number; maxPrice?: number; medianPrice?: number; medianPerCarat?: number; medianCarat?: number;
  cheapest?: ColoredStone; priciest?: ColoredStone; examples?: Record<string, ColoredStone>; hues?: [string, number][];
}
export interface ColoredModel {
  built: string; newestPriceDate: string; total: number; natural: Fit; lab: Fit;
  facts: Record<string, { Natural: KindFacts; Lab: KindFacts }>;
}

export const INTENSITIES = ["Fancy", "Fancy Intense", "Fancy Vivid"] as const;
export const CLARITY_ORDER = ["FL", "IF", "VVS1", "VVS2", "VS1", "VS2", "SI1", "SI2"]; // best → worst; CO = color-only report
export const SHAPE_ORDER = ["Round", "Oval", "Cushion", "Emerald", "Pear", "Radiant", "Princess", "Marquise", "Asscher", "Heart"];
export const COLOR_LABEL: Record<ColorKey, string> = { pink: "Pink", yellow: "Yellow", red: "Red", blue: "Blue", green: "Green", purple: "Purple", orange: "Orange", brown: "Brown", gray: "Gray" };
/** Page for each color (gray lives on the hub). */
export const COLORED_PAGES: Partial<Record<ColorKey, string>> = {
  pink: "/pink-diamond-price-calculator", yellow: "/yellow-diamond-price-calculator", red: "/red-diamond-price-calculator", blue: "/blue-diamond-price-calculator",
  green: "/green-diamond-price-calculator", purple: "/purple-diamond-price-calculator", orange: "/orange-diamond-price-calculator", brown: "/brown-diamond-price-calculator",
};
/** Below this many listings for a color and type, we show real stones but no model estimate. */
export const MIN_FOR_ESTIMATE = 30;

export interface ColoredInput { color: ColorKey; kind: Kind; intensity: string; carat: number; clarity: string; shape: string; modifier: string } // modifier: "" = pure color
export interface ColoredBand { p10: number; p25: number; p50: number; p75: number; p90: number; carat: number }

const fit = (m: ColoredModel, k: Kind) => (k === "lab" ? m.lab : m.natural);

export function hasEstimate(m: ColoredModel, color: ColorKey, kind: Kind): boolean {
  return (fit(m, kind).counts[color] ?? 0) >= MIN_FOR_ESTIMATE;
}
export function caratRange(m: ColoredModel, color: ColorKey, kind: Kind): [number, number] {
  const r = fit(m, kind).caratRange[color] ?? [0.3, 3];
  return [Math.max(0.2, Math.floor(r[0] * 20) / 20), Math.ceil(r[1] * 4) / 4];
}
export function shapesFor(m: ColoredModel, color: ColorKey, kind: Kind): string[] {
  const s = fit(m, kind).shapes[color] ?? [];
  return s.length ? s : ["Round"];
}
export function claritiesFor(m: ColoredModel, kind: Kind): string[] {
  return fit(m, kind).clarities;
}
/** Hue choices, most common first: "" = pure color, else the second color in the name ("Orangy", "Yellow"…). */
export function modifiersFor(m: ColoredModel, color: ColorKey, kind: Kind): string[] {
  const f = m.facts[color]?.[kind === "lab" ? "Lab" : "Natural"];
  const list = (f?.hues ?? []).filter(([w, n]) => (w === "" ? n >= 5 : n >= 10 && /^[A-Za-z]+$/.test(w))).map(([w]) => w).slice(0, 5);
  return list.length ? list : [""];
}
export function intensitiesFor(m: ColoredModel, color: ColorKey, kind: Kind): string[] {
  const f = m.facts[color]?.[kind === "lab" ? "Lab" : "Natural"];
  const have = new Set((f?.intensities ?? []).filter(([, n]) => n >= 3).map(([i]) => i));
  const list = INTENSITIES.filter((i) => have.has(i));
  return list.length ? list : ["Fancy"];
}

function coef(F: Fit): Record<string, number> {
  return Object.fromEntries(F.names.map((n, i) => [n, F.beta[i]]));
}
const cache = new WeakMap<Fit, Record<string, number>>();
const B = (F: Fit) => { let c = cache.get(F); if (!c) { c = coef(F); cache.set(F, c); } return c; };

/** Clarity effect, forced so a better grade never costs less than a lower one. */
function clarityEffect(F: Fit, clarity: string): number {
  const b = B(F);
  if (clarity === "CO") return Math.min(b["q:CO"] ?? 0, clarityEffect(F, "SI2"));
  const usable = CLARITY_ORDER.filter((c) => F.clarities.includes(c)).reverse(); // worst → best
  let run = -Infinity; const eff: Record<string, number> = {};
  for (const c of usable) { run = Math.max(run, c === "VS2" ? 0 : (b[`q:${c}`] ?? 0)); eff[c] = run; }
  if (eff[clarity] !== undefined) return eff[clarity];
  // grade outside the usable list: snap to the nearest usable one
  const idx = CLARITY_ORDER.indexOf(clarity);
  const near = usable.reduce((a, c) => (Math.abs(CLARITY_ORDER.indexOf(c) - idx) < Math.abs(CLARITY_ORDER.indexOf(a) - idx) ? c : a), usable[0]);
  return eff[near] ?? 0;
}
/** Intensity effect for this color, forced so Vivid ≥ Intense ≥ Fancy. */
function intensityEffect(F: Fit, color: string, intensity: string): number {
  const b = B(F);
  const raw = (i: string) => (i === "Fancy" ? 0 : (b[`i:${i}`] ?? 0) + (b[`ci:${color}:${i}`] ?? 0));
  const intense = Math.max(0, raw("Fancy Intense"));
  if (intensity === "Fancy Intense") return intense;
  if (intensity === "Fancy Vivid") return Math.max(intense, raw("Fancy Vivid"));
  return 0;
}
function lnBase(F: Fit, i: ColoredInput, ct: number): number {
  const b = B(F), lx = Math.log(ct);
  let v = (b.int ?? 0) + (b.x ?? 0) * lx + (b.x2 ?? 0) * lx * lx + (b.x3 ?? 0) * lx * lx * lx;
  v += (b[`c:${i.color}`] ?? 0) + (b[`cx:${i.color}`] ?? 0) * lx + (b[`cx2:${i.color}`] ?? 0) * lx * lx;
  v += intensityEffect(F, i.color, i.intensity) + clarityEffect(F, i.clarity);
  v += b[`s:${i.shape}`] ?? 0;
  if (i.modifier) for (const w of i.modifier.split(/\s+/)) v += b[`m:${w}`] ?? 0; // every secondary-color word in the name
  v += b[i.kind === "lab" ? "l:IGI" : "l:GIA"] ?? 0;
  return v;
}

/** Price band for any spec. Bigger never costs less: the middle price is kept rising with carat. */
export function coloredBand(m: ColoredModel, i: ColoredInput): ColoredBand {
  const F = fit(m, i.kind);
  const [lo, hi] = caratRange(m, i.color, i.kind);
  const ct = Math.min(hi, Math.max(lo, i.carat));
  let best = -Infinity;
  for (let k = 0; k <= 24; k++) { const c = lo + ((ct - lo) * k) / 24; best = Math.max(best, lnBase(F, i, c)); }
  const q = F.residByColor[i.color] ?? { p10: -0.4, p25: -0.2, p50: 0, p75: 0.2, p90: 0.4 };
  const r = (v: number) => { const x = Math.exp(best + v); return x >= 10000 ? Math.round(x / 100) * 100 : Math.round(x / 10) * 10; };
  return { p10: r(q.p10), p25: r(q.p25), p50: r(q.p50), p75: r(q.p75), p90: r(q.p90), carat: ct };
}
/** Price curve across the carat range: [carat, p25, p50, p75]. */
export function coloredCurve(m: ColoredModel, i: Omit<ColoredInput, "carat">): [number, number, number, number][] {
  const [lo, hi] = caratRange(m, i.color, i.kind);
  const out: [number, number, number, number][] = [];
  for (let k = 0; k <= 40; k++) { const c = lo + ((hi - lo) * k) / 40; const b = coloredBand(m, { ...i, carat: c }); out.push([c, b.p25, b.p50, b.p75]); }
  return out;
}
export function coloredConfidence(m: ColoredModel, color: ColorKey, kind: Kind, intensity?: string): { label: "High" | "Medium" | "Limited"; note: string; error: number | null } {
  const F = fit(m, kind); const n = F.counts[color] ?? 0; const a = F.accuracy.byColor[color];
  const error = a && a.tested >= 10 ? a.medianError : null;
  const ni = intensity ? (m.facts[color]?.[kind === "lab" ? "Lab" : "Natural"]?.intensities ?? []).find(([x]) => x === intensity)?.[1] ?? 0 : n;
  if (ni < 20) return { label: "Limited", note: `Only ${ni} ${kind === "lab" ? "lab" : "natural"} ${color} diamonds in ${intensity} were for sale, so this leans on the other intensities. Treat it as a rough guide.`, error };
  if (n >= 150 && error !== null && error <= 0.2) return { label: "High", note: `Plenty of real ${kind === "lab" ? "lab" : "natural"} ${color} diamonds behind this estimate.`, error };
  if (n >= 100) return { label: "Medium", note: "Natural colored diamonds vary a lot with the exact shade. Use the range, not just the middle.", error };
  return { label: "Limited", note: `Only ${n} ${kind === "lab" ? "lab" : "natural"} ${color} diamonds were for sale, so treat this as a rough guide.`, error };
}

// ── Links (affiliate) ──
export function coloredStoneUrl(path: string): string {
  return `https://www.bluenile.com${path}?${AFFILIATE}`;
}
/** Search of this color and type, limited to the price range around the estimate (the price filter is the one we verified). */
export function coloredSearchUrl(color: ColorKey, kind: Kind, band?: { p10: number; p90: number }): string {
  const q = [`Color=${color}`, `IsLabDiamond=${kind === "lab" ? "True" : "False"}`];
  if (band) { q.push(`PriceFrom=${Math.max(0, Math.floor((band.p10 * 0.85) / 50) * 50)}`); q.push(`PriceTo=${Math.ceil((band.p90 * 1.15) / 50) * 50}`); }
  return `https://www.bluenile.com/diamonds/fancy-color-diamonds?${q.join("&")}&${AFFILIATE}`;
}

// ── Real stones (data-private/colored-stones-<color>.json) ──
/** [id, isLab, ct, intensityIdx, hue, clarity, shape, lab, price, was, path] */
export type ColoredRow = [number, number, number, number, string, string, string, string, number, number, string];
export interface ColoredMatch { id: number; ct: number; intensity: string; hue: string; clarity: string; shape: string; price: number; was: number; url: string; vsEstimate: number }

const rowInput = (r: ColoredRow, color: ColorKey): ColoredInput => {
  const mod = r[4].split(/\s+/).slice(0, -1).join(" "); // full name, e.g. "Brownish Orangy" or "Brown"
  return { color, kind: r[1] ? "lab" : "natural", intensity: INTENSITIES[r[3]] ?? "Fancy", carat: r[2], clarity: r[5], shape: r[6], modifier: mod };
};

export function coloredMatches(m: ColoredModel, rows: ColoredRow[], i: ColoredInput, limit = 4): ColoredMatch[] {
  const want = i.kind === "lab" ? 1 : 0, ii = INTENSITIES.indexOf(i.intensity as typeof INTENSITIES[number]);
  const ci = CLARITY_ORDER.indexOf(i.clarity);
  const score = (r: ColoredRow) => Math.abs(Math.log(r[2] / i.carat)) * 3 + Math.abs(r[3] - ii) * 0.8 + (r[6] === i.shape ? 0 : 0.45)
    + (ci >= 0 && CLARITY_ORDER.indexOf(r[5]) >= 0 ? Math.abs(CLARITY_ORDER.indexOf(r[5]) - ci) * 0.12 : 0.3)
    + ((i.modifier ? r[4].includes(i.modifier) : r[4].split(/\s+/).length === 1) ? 0 : 0.9);
  const seen = new Set<string>(); const est = hasEstimate(m, i.color, i.kind);
  return rows.filter((r) => r[1] === want).sort((a, b) => score(a) - score(b))
    .filter((r) => { const k = `${r[2]}|${r[3]}|${r[4]}|${r[5]}|${r[6]}|${r[8]}`; if (seen.has(k)) return false; seen.add(k); return true; })
    .slice(0, limit)
    .map((r) => ({ id: r[0], ct: r[2], intensity: INTENSITIES[r[3]] ?? "Fancy", hue: r[4], clarity: r[5], shape: r[6], price: r[8], was: r[9], url: coloredStoneUrl(r[10]),
      vsEstimate: est ? r[8] / coloredBand(m, rowInput(r, i.color)).p50 - 1 : 0 }));
}
/** Prices of real stones of this type and intensity within ~20% of the size. */
export function coloredNearby(rows: ColoredRow[], i: ColoredInput): number[] {
  const want = i.kind === "lab" ? 1 : 0, ii = INTENSITIES.indexOf(i.intensity as typeof INTENSITIES[number]);
  return rows.filter((r) => r[1] === want && r[3] === ii && Math.abs(Math.log(r[2] / i.carat)) < 0.2).map((r) => r[8]);
}
/** Stones priced furthest below our estimate for their own specs (same type), at least 1 in 4 cheaper. */
export function coloredBargains(m: ColoredModel, rows: ColoredRow[], color: ColorKey, kind: Kind, modifier = "", limit = 3): ColoredMatch[] {
  if (!hasEstimate(m, color, kind)) return [];
  const want = kind === "lab" ? 1 : 0;
  return rows.filter((r) => r[1] === want && rowInput(r, color).modifier === modifier).map((r) => ({ r, d: r[8] / coloredBand(m, rowInput(r, color)).p50 - 1 }))
    .filter((x) => x.d <= -0.25 && x.d > -0.7).sort((a, b) => a.d - b.d).slice(0, limit)
    .map(({ r, d }) => ({ id: r[0], ct: r[2], intensity: INTENSITIES[r[3]] ?? "Fancy", hue: r[4], clarity: r[5], shape: r[6], price: r[8], was: r[9], url: coloredStoneUrl(r[10]), vsEstimate: d }));
}
