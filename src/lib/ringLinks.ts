// Engagement Ring Cost Calculator, browser side: real stones near the chosen center stone and a search that opens
// stones like it, plus the ring-setting data. Everything loads from the packed private data (see packedData.ts).
import { loadData } from "@/lib/packedData";
import { NM, LM, freshNat, freshLab } from "@/lib/diamondPrice";
import { labMatches, labStoneUrl, linkPlan, type LabRow } from "@/lib/labModel";
import { blueNileSearchUrl, AFFILIATE } from "@/lib/priceModel";
import { coloredMatches, coloredSearchUrl, type ColoredRow, type ColorKey } from "@/lib/coloredModel";
import { sapphireMatches, sapphireSearchUrl, type SapphireRow, type SapphireColor } from "@/lib/sapphireModel";
import { rubyMatches, rubySearchUrl, type RubyRow } from "@/lib/rubyModel";
import { emeraldMatches, emeraldSearchUrl, type EmeraldRow } from "@/lib/emeraldModel";
import { CM, coloredClarity, type StoneSpec, type StonePrice } from "@/lib/ringCost";

export type StoneMatch = { label: string; price: number; url: string };
export type StoneLinks = { search: string; matches: StoneMatch[] };

const rows = <T,>(name: string): Promise<T[]> => loadData<T[]>(name).catch(() => [] as T[]);
const cut = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export async function stoneLinks(s: StoneSpec, p: StonePrice): Promise<StoneLinks> {
  switch (s.family) {
    case "natural": case "lab": {
      const lab = s.family === "lab", m = lab ? LM : NM;
      const i = { origin: s.family, shape: s.shape, carat: s.carat, color: s.color, clarity: s.clarity };
      const r = m.curves[s.shape] ? await rows<LabRow>(`${lab ? "lab" : "natural"}-stones-${s.shape}`) : [];
      let search = blueNileSearchUrl(i);
      if (r.length && (lab ? freshLab(i) : freshNat(i))) search = blueNileSearchUrl(i, linkPlan(m, r, i, p.low, p.high, lab ? 0.6 : 0.85, lab ? undefined : "GIA"));
      const matches = labMatches(m, r, { shape: s.shape, carat: s.carat, color: s.color, clarity: s.clarity, lab: lab ? "IGI" : "GIA" }, p.typical, 3)
        .map((x) => ({ label: `${x.ct.toFixed(2)} ct ${x.color} ${x.clarity} · ${x.lab}`, price: x.price, url: labStoneUrl(x.id) }));
      return { search, matches };
    }
    case "colored": {
      const color = s.color as ColorKey;
      const r = await rows<ColoredRow>(`colored-stones-${color}`);
      const matches = coloredMatches(CM, r, { color, kind: s.kind, intensity: s.intensity, carat: s.carat, clarity: coloredClarity(s.kind), shape: cut(s.shape), modifier: "" }, 3)
        .map((x) => ({ label: `${x.ct.toFixed(2)} ct ${x.hue} · ${x.shape}`, price: x.price, url: x.url }));
      return { search: coloredSearchUrl(color, s.kind, p.ok ? { p10: p.low, p90: p.high } : undefined), matches };
    }
    case "sapphire": {
      const color = s.color as SapphireColor;
      const r = await rows<SapphireRow>("sapphire-stones");
      const matches = sapphireMatches(r, { color, shape: s.shape, carat: s.carat }, p.typical || 1, 3)
        .map((x) => ({ label: `${x.carat.toFixed(2)} ct ${x.shape} ${color} sapphire`, price: x.price, url: x.url }));
      return { search: sapphireSearchUrl(color, { shape: s.shape, carat: s.carat }), matches };
    }
    case "ruby": {
      const r = await rows<RubyRow>("ruby-stones");
      const matches = rubyMatches(r, s.shape, s.carat, p.typical || 1, 3).map((x) => ({ label: `${x.carat.toFixed(2)} ct ${x.shape} ruby`, price: x.price, url: x.url }));
      return { search: rubySearchUrl({ shape: s.shape, carat: s.carat }), matches };
    }
    case "emerald": {
      const r = await rows<EmeraldRow>("emerald-stones");
      const matches = emeraldMatches(r, s.shape, s.carat, p.typical || 1, 3).map((x) => ({ label: `${x.carat.toFixed(2)} ct ${x.shape} emerald`, price: x.price, url: x.url }));
      return { search: emeraldSearchUrl({ shape: s.shape, carat: s.carat }), matches };
    }
  }
}

// ── Ring settings (data-private/ring-settings.json, built by scripts/build-ring-settings.mjs) ──
/** [metalIdx, itemId, price, labAccentPrice, path, img1, img2?] */
export type Variant = [number, number, number, number, string, string, string?];
/** [name, styleIdx, shapeMask, minCt, maxCt, rating, reviews, sideCt, variants] */
export type Design = [string, number, number, number, number, number, number, number, Variant[]];
export type SettingsData = { v: number; date: string; items: number; metals: string[]; styles: string[]; shapes: string[]; img: string; d: Design[] };

export const loadSettings = () => loadData<SettingsData>("ring-settings");
export const settingUrl = (path: string) => `https://www.bluenile.com/engagement-rings/${path}?${AFFILIATE}`;
export const imgUrl = (data: Pick<SettingsData, "img">, p: string) => (p.startsWith("~") ? data.img + p.slice(1) : p);
export const fitsShape = (d: Design, shapeIdx: number) => (d[2] & (1 << shapeIdx)) !== 0;
