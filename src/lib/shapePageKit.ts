// Data helpers for the one-shape calculator pages (built once at deploy time, server only).
// Only machinery lives here: prices from the models, result links checked against our real stones, and the
// detail effects (ratio, depth, fluorescence...). Each page writes its own content around these numbers.
import fs from "node:fs";
import path from "node:path";
import { NM, LM, priceAny, monthYear, freshNat, freshLab, type In } from "@/lib/diamondPrice";
import { labCaratRange, linkPlan, type LabRow, type LabStone, type ModelFacts } from "@/lib/labModel";
import { blueNileSearchUrl } from "@/lib/priceModel";
import natFacts from "../../data-private/natural-facts.json";
import labFacts from "../../data-private/lab-facts.json";
import { setDetailModel, getDetailModel, detailParams, planWithDetails, type DetailModel, type Details, type DetRow } from "@/lib/detailModel";

const dataFile = (f: string) => path.join(/*turbopackIgnore: true*/ process.cwd(), "data-private", f);
const cache: Record<string, unknown> = {};
function readJson<T>(f: string, empty: T): T {
  if (!(f in cache)) { try { cache[f] = JSON.parse(fs.readFileSync(dataFile(f), "utf8")); } catch { cache[f] = empty; } }
  return cache[f] as T;
}
export const rowsFor = (kind: "natural" | "lab", shape: string) => readJson<LabRow[]>(`${kind}-stones-${shape}.json`, []);
/** The model builders' example stones (server only). Imported, not read from disk: the Cloudflare worker has no
 *  data-private folder at request time, and a missing file fails the build instead of dropping the examples. */
export function factsFor(kind: "natural" | "lab"): ModelFacts {
  return (kind === "natural" ? natFacts : labFacts) as unknown as ModelFacts;
}
// the detail model, so pages can price a ratio, depth or fluorescence exactly as the calculator does
if (!getDetailModel()) { const m = readJson<DetailModel | null>("natural-detail-model.json", null); if (m) setDetailModel(m); }
export const DM = getDetailModel()!;
const detailRows = (shape: string) => {
  const k = `det-map-${shape}`;
  if (!(k in cache)) cache[k] = new Map(readJson<DetRow[]>(`natural-details-${shape}.json`, []).map((r) => [r[0], r]));
  return cache[k] as Map<number, DetRow>;
};

export const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
export const pctLess = (a: number, b: number) => Math.round((1 - a / b) * 100);
export const pctMore = (a: number, b: number) => Math.round((a / b - 1) * 100);
/** "about the same as" / "12% less than" / "8% more than", from two prices */
export const vsWord = (a: number, b: number) => {
  const d = a / b - 1;
  return Math.abs(d) < 0.05 ? "about the same as" : d < 0 ? `${Math.round(-d * 100)}% less than` : `${Math.round(d * 100)}% more than`;
};
/** signed percent text: "+12%", "−8%", "0%" */
export const signed = (a: number, b: number) => { const d = Math.round((a / b - 1) * 100); return d === 0 ? "0%" : `${d > 0 ? "+" : "−"}${Math.abs(d)}%`; };
export const ctTxt = (x: { ct: number; capped: boolean }, floor = 0.5) => (x.ct === 0 ? `under ${floor} ct` : x.capped ? `${x.ct.toFixed(1)}+ ct` : `${x.ct.toFixed(2)} ct`);
export const SHAPE_NAME: Record<string, string> = { round: "Round", oval: "Oval", cushion: "Cushion", emerald: "Emerald", pear: "Pear", radiant: "Radiant", princess: "Princess", marquise: "Marquise", asscher: "Asscher", heart: "Heart" };
export const UPDATED = monthYear(NM.newestPriceDate);
export const LAB_UPDATED = monthYear(LM.newestPriceDate);
export type Acc = { tested: number; medianError: number; within20: number; coverageP10P90: number };

export type Cut = "Good" | "Very Good" | "Ideal" | "Excellent";
export type Pick = { ct: number; color?: string; clarity?: string; shape?: string; cut?: Cut; det?: Details };

/** Everything a one-shape page needs to price and link, for one shape. */
export function shapeKit(shape: string) {
  const natIn = (p: Pick): In => ({ origin: "natural", shape: p.shape ?? shape, carat: p.ct, color: p.color ?? "G", clarity: p.clarity ?? "VS1", ...(p.cut ? { cut: p.cut } : {}), ...(p.det ? { det: p.det } : {}) });
  const nat = (ct: number, color = "G", clarity = "VS1", sh = shape, cut?: Cut, det?: Details) => priceAny(natIn({ ct, color, clarity, shape: sh, cut, det }));
  const lab = (ct: number, color = "G", clarity = "VS1", sh = shape) => priceAny({ origin: "lab", shape: sh, carat: ct, color, clarity });
  // same link logic as the calculator's main button: a price window when enough real stones fit, never an empty page;
  // with details, the store's detail filters too (checked against our stones with full details)
  const natUrl = (ct: number, color = "G", clarity = "VS1", sh = shape, cut?: Cut, det?: Details) => {
    const i = natIn({ ct, color, clarity, shape: sh, cut, det });
    if (!freshNat(i)) return blueNileSearchUrl(i);
    const e = priceAny(i), rows = rowsFor("natural", sh);
    if (det) { const dp = planWithDetails(NM, rows, detailRows(sh), i, e.low, e.high); if (dp) return blueNileSearchUrl(i, dp.plan, detailParams(dp.f)); }
    return blueNileSearchUrl(i, linkPlan(NM, rows, i, e.low, e.high, 0.85, "GIA"));
  };
  const labUrl = (ct: number, color = "G", clarity = "VS1", sh = shape) => {
    const i = { origin: "lab" as const, shape: sh, carat: ct, color, clarity };
    if (!freshLab(i)) return blueNileSearchUrl(i);
    const e = priceAny(i);
    return blueNileSearchUrl(i, linkPlan(LM, rowsFor("lab", sh), i, e.low, e.high, 0.6));
  };
  const [LAB_LO, LAB_HI] = LM.curves[shape] ? labCaratRange(LM, shape) : [Infinity, 0];
  const [NAT_LO, NAT_HI] = labCaratRange(NM, shape);
  const hasLab = (ct: number) => ct >= Math.max(0.5, LAB_LO) && ct <= LAB_HI;
  const NAT_N = NM.counts[shape] ?? 0, LAB_N = LM.counts[shape] ?? 0;
  const ACC = (NM.accuracy as unknown as { byShape: Record<string, Acc> }).byShape[shape];

  /** biggest stone a budget buys at the given grades */
  function biggest(budget: number, origin: "natural" | "lab", color = "G", clarity = "VS1", from = 0.3, cap = origin === "lab" ? Math.min(LAB_HI, 10) : Math.min(NAT_HI, 5)) {
    let best = 0;
    for (let c = from; c <= cap + 1e-9; c = Math.round((c + 0.01) * 100) / 100) {
      const p = (origin === "lab" ? lab(c, color, clarity) : nat(c, color, clarity)).typical;
      if (p <= budget) best = c;
    }
    return { ct: best, capped: best >= cap - 0.01 };
  }
  const nearCount = (lo: number, hi: number) => rowsFor("natural", shape).filter((r) => r[1] >= lo && r[1] < hi).length;
  /** price just under a round size vs at it; thin = few real stones on either side */
  const jump = (a: number, b: number, color = "G", clarity = "VS1") => ({ a, b, pa: nat(a, color, clarity).typical, pb: nat(b, color, clarity).typical, thin: nearCount(a * 0.97, b) < 20 || nearCount(b, b * 1.03) < 20 });
  /** real listings near the model's middle price, kept only if inside the calculator's range for their own grades */
  const natEx = factsFor("natural").examples;
  const labEx = factsFor("lab").examples;
  const example = (origin: "natural" | "lab", size: string): LabStone | null => {
    const s = (origin === "natural" ? natEx : labEx)[`${shape}:${size}`]; if (!s) return null;
    const e = priceAny({ origin, shape, carat: s[2], color: s[3], clarity: s[4] });
    return s[6] >= e.low && s[6] <= e.high ? s : null;
  };
  /** how many of our natural stones carry each cut grade */
  const cutCount = (c: string) => rowsFor("natural", shape).filter((r) => (NM.cuts as string[])[r[4] as number] === c).length;
  /** our detail stones' typical ranges for this shape: [p10, p50, p90, p1, p99] */
  // never crash at request time (the Cloudflare worker has no data-private; it serves these pages from the build);
  // a missing detail model fails the build instead
  if (!DM && process.env.NEXT_PHASE === "phase-production-build") throw new Error("natural-detail-model.json missing");
  const ranges = (DM?.ranges[shape] ?? {}) as NonNullable<typeof DM>["ranges"][string];
  /** share of detail stones with each value of a detail (counts from the detail data) */
  const detailCount = (pred: (r: DetRow) => boolean) => { let n = 0; for (const r of detailRows(shape).values()) if (pred(r)) n++; return n; };
  return { shape, nat, lab, natUrl, labUrl, hasLab, biggest, jump, example, cutCount, nearCount, ranges, detailCount, NAT_N, LAB_N, ALL_N: NAT_N + LAB_N, ACC, LAB_LO, LAB_HI, NAT_LO, NAT_HI };
}

/** every shape at one size and grade, cheapest first */
export function shapesAt(ct: number, color = "G", clarity = "VS1") {
  return Object.keys(SHAPE_NAME).map((sh) => [sh, priceAny({ origin: "natural", shape: sh, carat: ct, color, clarity }).typical] as [string, number]).sort((a, b) => a[1] - b[1]);
}
