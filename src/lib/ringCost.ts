// Engagement Ring Cost Calculator: one price engine for every center stone we price (natural and lab diamonds,
// colored diamonds, sapphires, rubies, emeralds), plus the true-size math for the ring preview.
// No "use client": the page uses it at build time for its tables, the calculator in the browser.
import { priceAny } from "@/lib/diamondPrice";
import cModel from "@/data/colored-model.json";
import sModel from "@/data/sapphire-model.json";
import rModel from "@/data/ruby-model.json";
import eModel from "@/data/emerald-model.json";
import { coloredBand, hasEstimate, caratRange, shapesFor, claritiesFor, COLOR_LABEL, type ColoredModel, type ColorKey, type Kind } from "@/lib/coloredModel";
import { sapphireBand, SAPPHIRE_SHAPES, type SapphireModel, type Tier, type SapphireColor } from "@/lib/sapphireModel";
import { RUBY_SHAPES } from "@/lib/rubyModel";
import { EMERALD_SHAPES } from "@/lib/emeraldModel";

export const CM = cModel as unknown as ColoredModel;
export const SM = sModel as unknown as SapphireModel;
export const RM = rModel as unknown as SapphireModel;
export const EM = eModel as unknown as SapphireModel;

export type Family = "natural" | "lab" | "colored" | "sapphire" | "ruby" | "emerald";
export const FAMILIES: { key: Family; label: string; short: string }[] = [
  { key: "natural", label: "Natural diamond", short: "Natural" },
  { key: "lab", label: "Lab-grown diamond", short: "Lab-grown" },
  { key: "colored", label: "Colored diamond", short: "Colored" },
  { key: "sapphire", label: "Sapphire", short: "Sapphire" },
  { key: "ruby", label: "Ruby", short: "Ruby" },
  { key: "emerald", label: "Emerald", short: "Emerald" },
];
export const SHAPES = ["round", "oval", "cushion", "emerald", "pear", "princess", "radiant", "asscher", "marquise", "heart"] as const;
export type Shape = (typeof SHAPES)[number];
export const SHAPE_LABEL: Record<string, string> = { round: "Round", oval: "Oval", cushion: "Cushion", emerald: "Emerald", pear: "Pear", princess: "Princess", radiant: "Radiant", asscher: "Asscher", marquise: "Marquise", heart: "Heart" };
export const D_COLORS = ["D", "E", "F", "G", "H", "I", "J", "K"];
export const D_CLARITIES = ["FL", "IF", "VVS1", "VVS2", "VS1", "VS2", "SI1", "SI2"];
export const COLORED_KEYS: ColorKey[] = ["pink", "yellow", "blue", "green", "purple", "orange", "red", "brown", "gray"];
export const SAPPHIRE_KEYS: SapphireColor[] = ["blue", "pink", "yellow", "green"];
export const GEM_TIERS: { key: Tier; label: string; hint: string }[] = [
  { key: "p25", label: "Commercial", hint: "Lighter or uneven color, visible inclusions" },
  { key: "p50", label: "Typical", hint: "Even, pleasant color: the middle of the market" },
  { key: "p75", label: "Fine", hint: "Rich color, clean to the eye" },
  { key: "p90", label: "Top", hint: "The best color and clarity at this size" },
];
export const INTENSITY_LABEL: Record<string, string> = { Fancy: "Fancy", "Fancy Intense": "Intense", "Fancy Vivid": "Vivid" };

/** One center stone. color: D–K (diamonds), a colored-diamond key, or a sapphire color. */
export type StoneSpec = { family: Family; shape: string; carat: number; color: string; clarity: string; kind: Kind; intensity: string; tier: Tier };
export type StonePrice = { ok: boolean; typical: number; low: number; high: number; limited: boolean; why?: string; note?: string };

const NO = (why: string): StonePrice => ({ ok: false, typical: 0, low: 0, high: 0, limited: true, why });
const round = (v: number) => (v >= 10000 ? Math.round(v / 100) * 100 : Math.round(v / 10) * 10);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Shapes we can price for this stone. */
export function shapesForStone(s: Pick<StoneSpec, "family" | "color" | "kind">): string[] {
  switch (s.family) {
    case "natural": case "lab": return [...SHAPES];
    case "colored": {
      const have = new Set(shapesFor(CM, s.color as ColorKey, s.kind).map((x) => x.toLowerCase()));
      return SHAPES.filter((x) => have.has(x));
    }
    case "sapphire": return SHAPES.filter((x) => SAPPHIRE_SHAPES.includes(x));
    case "ruby": return SHAPES.filter((x) => RUBY_SHAPES.includes(x));
    case "emerald": return SHAPES.filter((x) => EMERALD_SHAPES.includes(x));
  }
}
/** Carat sizes we hold real listings for (diamonds: the calculator's range). */
export function caratRangeFor(s: Pick<StoneSpec, "family" | "color" | "kind">): [number, number] {
  switch (s.family) {
    case "natural": case "lab": return [0.25, 5];
    case "colored": return caratRange(CM, s.color as ColorKey, s.kind);
    case "sapphire": { const m = SM.colors[s.color]; return m ? [m.minCt, m.maxCt] : [1, 5]; }
    case "ruby": return [RM.colors.red.minCt, RM.colors.red.maxCt];
    case "emerald": return [EM.colors.green.minCt, EM.colors.green.maxCt];
  }
}
/** Is there enough real data to price this stone type at all? */
export function stoneAvailable(s: Pick<StoneSpec, "family" | "color" | "kind">): boolean {
  if (s.family === "colored") return hasEstimate(CM, s.color as ColorKey, s.kind);
  if (s.family === "sapphire") return !!SM.colors[s.color];
  return true;
}
/** Colored diamonds: the clarity we price at (VS2 when sold, else the most common one we hold). */
export function coloredClarity(kind: Kind): string {
  const list = claritiesFor(CM, kind);
  return list.includes("VS2") ? "VS2" : list[Math.floor(list.length / 2)];
}
const TIER_RANGE: Record<Tier, [Tier | "p10", Tier]> = { p25: ["p10", "p50"], p50: ["p25", "p75"], p75: ["p50", "p90"], p90: ["p75", "p90"] };

export function priceStone(s: StoneSpec): StonePrice {
  const [lo, hi] = caratRangeFor(s);
  const label = stoneLabel(s, true);
  if (!stoneAvailable(s)) return NO(`We don't hold enough ${label} listings to price one fairly.`);
  if (!shapesForStone(s).includes(s.shape)) return NO(`We found no ${label} in ${SHAPE_LABEL[s.shape]?.toLowerCase() ?? s.shape} shape for sale.`);
  if (s.carat < lo - 1e-9 || s.carat > hi + 1e-9) return NO(`Our ${label} listings run from ${lo.toFixed(2)} to ${hi.toFixed(2)} ct.`);
  switch (s.family) {
    case "natural": case "lab": {
      const e = priceAny({ origin: s.family, shape: s.shape, carat: s.carat, color: s.color, clarity: s.clarity });
      return { ok: true, typical: e.typical, low: e.low, high: e.high, limited: e.confidence === "low", note: e.notes[e.notes.length - 1] };
    }
    case "colored": {
      const b = coloredBand(CM, { color: s.color as ColorKey, kind: s.kind, intensity: s.intensity, carat: s.carat, clarity: coloredClarity(s.kind), shape: cap(s.shape), modifier: "" });
      return { ok: true, typical: b.p50, low: b.p10, high: b.p90, limited: false };
    }
    default: {
      const m = s.family === "sapphire" ? SM : s.family === "ruby" ? RM : EM;
      const color = s.family === "sapphire" ? s.color : s.family === "ruby" ? "red" : "green";
      const b = sapphireBand(m, { color, shape: s.shape, carat: s.carat });
      const [a, z] = TIER_RANGE[s.tier];
      return { ok: true, typical: round(b[s.tier]), low: round(b[a]), high: round(b[z]), limited: b.neff < 25 };
    }
  }
}

/** "1.50 ct oval lab-grown diamond, G VS2" style labels. short: just the stone type. */
export function stoneLabel(s: Pick<StoneSpec, "family" | "color" | "kind" | "intensity">, short = false): string {
  switch (s.family) {
    case "natural": return "natural diamond";
    case "lab": return "lab-grown diamond";
    case "colored": return `${s.kind === "lab" ? "lab-grown " : "natural "}${short ? "" : (INTENSITY_LABEL[s.intensity] ?? "").toLowerCase() + " "}${COLOR_LABEL[s.color as ColorKey]?.toLowerCase()} diamond`.replace(/\s+/g, " ");
    case "sapphire": return `${s.color} sapphire`;
    case "ruby": return "ruby";
    case "emerald": return "emerald";
  }
}

// ── True size ──
/** Face-up size of a 1 ct diamond, length × width in mm (typical proportions). Size grows with the cube root of weight. */
export const MM_1CT: Record<string, [number, number]> = {
  round: [6.45, 6.45], oval: [7.7, 5.7], cushion: [6.0, 5.6], emerald: [7.0, 5.0], pear: [8.5, 5.5], princess: [5.5, 5.5],
  radiant: [6.5, 5.3], asscher: [5.5, 5.5], marquise: [10.0, 5.0], heart: [6.5, 6.5],
};
/** Density vs diamond (3.52): heavier stones look smaller at the same carat weight. */
const DENSITY: Record<Family, number> = { natural: 3.52, lab: 3.52, colored: 3.52, sapphire: 4.0, ruby: 4.0, emerald: 2.72 };
export function stoneMM(family: Family, shape: string, carat: number): [number, number] {
  const [l, w] = MM_1CT[shape] ?? MM_1CT.round;
  const k = Math.cbrt(carat) * Math.cbrt(3.52 / DENSITY[family]);
  return [l * k, w * k];
}
/** Face-up area of a stone's outline, mm² (shape fill factor × length × width). */
const AREA_K: Record<string, number> = { round: Math.PI / 4, oval: Math.PI / 4, cushion: 0.92, emerald: 0.93, asscher: 0.9, princess: 0.99, radiant: 0.96, marquise: 0.67, pear: 0.68, heart: 0.75 };
export const faceArea = (shape: string, ct: number, family: Family = "natural") => { const [l, w] = stoneMM(family, shape, ct); return l * w * (AREA_K[shape] ?? 0.8); };
/** US ring size → inside diameter in mm (about the finger's width). */
export const fingerMM = (size: number) => 11.63 + 0.8128 * size;
export const RING_SIZES = [4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 10, 11];
