// Data for the /diamond-prices/{natural,lab-grown}/<shape> pages (server only, built at deploy time).
// Fair price and range come from the same models as the calculators; the deal picks are real listings from our latest
// price check, scored against that fair price for their own carat, color, clarity and cut.
import { NM, LM, priceAny, type In } from "@/lib/diamondPrice";
import { labStoneUrl, type LabRow, type LabModel } from "@/lib/labModel";
import { shapeKit, rowsFor } from "@/lib/shapePageKit";

export const ORIGINS = ["natural", "lab-grown"] as const;
export type OriginSlug = (typeof ORIGINS)[number];
export const SECTION_SHAPES = ["round", "oval", "cushion", "emerald", "pear", "princess", "radiant", "asscher", "marquise", "heart"] as const;
export type SectionShape = (typeof SECTION_SHAPES)[number];
export const SHAPE_WORD: Record<SectionShape, string> = {
  round: "Round", oval: "Oval", cushion: "Cushion Cut", emerald: "Emerald Cut", pear: "Pear", princess: "Princess Cut",
  radiant: "Radiant Cut", asscher: "Asscher Cut", marquise: "Marquise", heart: "Heart Shaped",
};
export const sectionPath = (o: OriginSlug, s: SectionShape) => `/diamond-prices/${o}/${s}`;
export const CARATS = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4, 5];

export type Pick = { id: number; ct: number; color: string; clarity: string; cut: string; lab: string; price: number; fair: number; url: string };

export function sectionData(o: OriginSlug, shape: SectionShape) {
  const origin = o === "natural" ? "natural" : "lab";
  const M = (origin === "natural" ? NM : LM) as LabModel;
  const K = shapeKit(shape);
  const has = (ct: number) => (origin === "natural" ? ct >= K.NAT_LO && ct <= K.NAT_HI : K.hasLab(ct));
  const price = (ct: number, color = "G", clarity = "VS1", cut?: string) => priceAny({ origin, shape, carat: ct, color, clarity, ...(cut ? { cut } : {}) } as In);
  const url = (ct: number, color = "G", clarity = "VS1") => (origin === "natural" ? K.natUrl(ct, color, clarity) : K.labUrl(ct, color, clarity));
  const rows: LabRow[] = rowsFor(origin, shape);
  const near = (ct: number) => rows.filter((r) => r[1] >= ct * 0.97 && r[1] <= ct * 1.08);
  // stones near 1 carat in the grades most people buy, each with its own fair price
  const goodColors = origin === "natural" ? ["D", "E", "F", "G", "H", "I"] : ["D", "E", "F", "G", "H"];
  const goodClar = ["FL", "IF", "VVS1", "VVS2", "VS1", "VS2", "SI1"];
  const okCut = (c: string) => !c || ["Ideal", "Excellent", "Very Good"].includes(c);
  const pool: Pick[] = near(1).map((r) => {
    const color = M.colors[r[2]], clarity = M.clarities[r[3]], cut = M.cuts[r[4]] ?? "", lab = M.labs[r[5]] ?? "";
    const fair = price(r[1], color, clarity, cut || undefined).typical;
    return { id: r[0], ct: r[1], color, clarity, cut, lab, price: r[6], fair, url: labStoneUrl(r[0]) };
  }).filter((p) => goodColors.includes(p.color) && goodClar.includes(p.clarity) && okCut(p.cut) && p.price > 0 && p.price / p.fair > 0.55
    // natural fair prices are GIA prices; IGI natural stones sell ~27% lower across the board, so they'd look like false deals
    && (origin !== "natural" || p.lab === "GIA"));
  const by = (f: (p: Pick) => boolean, key: (p: Pick) => number) => pool.filter(f).sort((a, b) => key(a) - key(b))[0] ?? null;
  const ratio = (p: Pick) => p.price / p.fair;
  const picks = {
    best: by(() => true, ratio),
    lowest: by(() => true, (p) => p.price),
    value: by((p) => ["G", "H"].includes(p.color) && ["VS1", "VS2"].includes(p.clarity) && (!p.cut || p.cut === "Excellent" || p.cut === "Ideal"), ratio),
    quality: by((p) => ["D", "E", "F"].includes(p.color) && ["FL", "IF", "VVS1", "VVS2"].includes(p.clarity), ratio),
  };
  const below10 = pool.length ? pool.filter((p) => ratio(p) <= 0.9).length / pool.length : 0;
  const carats = CARATS.filter(has).map((ct) => ({ ct, e: price(ct), n: near(ct).length, url: url(ct) }));
  return { origin, M, K, has, price, url, pool, picks, below10, carats, count1: near(1).length, total: origin === "natural" ? K.NAT_N : K.LAB_N };
}
