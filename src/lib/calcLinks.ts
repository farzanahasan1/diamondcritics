// Which calculator a blog post links to near its top (one contextual internal link per post).
// Rules run in order; the first match wins. Checked against every post slug before use.
import { CALCULATORS } from "@/lib/calculators";

export type PostCalc = { href: string; name: string; sentence: string; listings?: number };

const COLOR_PAGES: Record<string, string> = {
  pink: "/pink-diamond-price-calculator", yellow: "/yellow-diamond-price-calculator", red: "/red-diamond-price-calculator", blue: "/blue-diamond-price-calculator",
  green: "/green-diamond-price-calculator", purple: "/purple-diamond-price-calculator", orange: "/orange-diamond-price-calculator", brown: "/brown-diamond-price-calculator",
};
// a colored diamond, not "yellow gold", "rose gold" or "Blue Nile"
const COLOR_RE = /(?:^|-)(pink|yellow|blue|green|red|purple|orange|brown)-(?!gold|nile)/;
const SHAPE_CALC: Record<string, { href: string; noun: string }> = {
  cushion: { href: "/cushion-cut-diamond-price-calculator", noun: "cushion cut diamond" },
  oval: { href: "/oval-diamond-price-calculator", noun: "oval diamond" },
  emerald: { href: "/emerald-cut-diamond-price-calculator", noun: "emerald cut diamond" },
  pear: { href: "/pear-diamond-price-calculator", noun: "pear shaped diamond" },
  heart: { href: "/heart-diamond-price-calculator", noun: "heart shaped diamond" },
  princess: { href: "/princess-cut-diamond-price-calculator", noun: "princess cut diamond" },
  radiant: { href: "/radiant-cut-diamond-price-calculator", noun: "radiant cut diamond" },
  asscher: { href: "/asscher-cut-diamond-price-calculator", noun: "asscher cut diamond" },
  marquise: { href: "/marquise-diamond-price-calculator", noun: "marquise diamond" },
};
const SHAPE_CATEGORY: Record<string, string> = { "cushion-cut-diamond": "cushion", "oval-cut-diamond": "oval", "emerald-cut-diamond": "emerald", "pear-cut-diamond": "pear", "princess-cut-diamond": "princess", "radiant-cut-diamond": "radiant", "asscher-cut-diamond": "asscher", "marquise-cut-diamond": "marquise" };
const SHAPE_SLUG: [string, RegExp][] = [["cushion", /cushion/], ["oval", /(?:^|-)oval(?:-|$)/], ["emerald", /emerald-cut/], ["pear", /(?:^|-)pear(?:-|$)/], ["heart", /(?:^|-)heart-(?:shaped?|cut)(?:-|$)/], ["princess", /princess/], ["radiant", /radiant/], ["asscher", /asscher/], ["marquise", /marquise/]];
// shapes the main Diamond Price Calculator covers (no page of their own yet)
const OTHER_SHAPE_CATEGORY: Record<string, string> = {
  "round-cut-diamond": "round",
};
const OTHER_SHAPE_SLUG: [string, RegExp][] = [["round", /(?:^|-)round(?:-|$)/]];
// jewelry pieces and non-diamond stones: no loose-diamond calculator fits
const NO_CALC = /moissanite|gemstone|bracelet|necklace|pendant|chain|bangle|cuff|signet|infinity|anniversary|wedding-band|bands-review/;
const GENERAL_CATEGORIES = new Set(["diamond-clarity", "diamond-buying-guides", "market-value-price-trends", "diamond-retailer-reviews"]);

const calc = (href: string) => CALCULATORS.find((c) => c.href === href);
const earliest = (slug: string, list: [string, RegExp][]) =>
  list.map(([k, re]) => ({ k, at: slug.search(re) })).filter((x) => x.at >= 0).sort((a, b) => a.at - b.at)[0]?.k;

export function calcForPost(slug: string, category?: string): PostCalc | null {
  // 1. colored diamonds → that color's page (a pink cushion is priced as a pink diamond, not a white cushion)
  const color = /diamond/.test(slug) ? slug.match(COLOR_RE)?.[1] : undefined;
  if (color && COLOR_PAGES[color]) {
    const name = `${color[0].toUpperCase()}${color.slice(1)} Diamond Price Calculator`;
    return { href: COLOR_PAGES[color], name, sentence: `see what a natural or lab ${color} diamond should cost with our` };
  }
  // 2. gemstones (an "emerald" that isn't an emerald cut diamond is the green gemstone)
  if (/(?:^|-)emerald(?!-cut|-diamond)(?:-|$)/.test(slug)) return withCount("/emerald-value-calculator", "see what an emerald is worth with our");
  if (/sapphire/.test(slug)) return withCount("/sapphire-value-calculator", "see what a sapphire is worth with our");
  if (/(?:^|-)ruby(?:-|$)/.test(slug)) return withCount("/ruby-value-calculator", "see what a ruby is worth with our");
  if (/pearl/.test(slug)) return withCount("/pearl-value-calculator", "see what pearl jewelry is worth with our");
  // jewelry reviews (bracelets, bands...) and moissanite: no loose-diamond calculator fits. Shape posts such as
  // "oval diamond necklace" are not filtered: they are about that shape's stones.
  if ((category === "diamond-retailer-reviews" || category === "mens-diamond-rings") && NO_CALC.test(slug)) return null;
  if (/moissanite/.test(slug) && !/diamond/.test(slug)) return null; // "round diamond vs moissanite" keeps its diamond calculator
  // black diamonds are priced nothing like white ones, and we have no black diamond calculator
  if (/(?:^|-)black-/.test(slug)) return null;
  // 3. selling a diamond
  if (/(?:^|-)(resale|resell|sell)(?:-|$)/.test(slug)) return withCount("/diamond-resale-value-calculator", "see what a diamond would resell for with our");
  // 4. shapes with their own calculator (natural and lab): by category, then the shape named first in the slug
  const shape = SHAPE_CATEGORY[category ?? ""] ?? earliest(slug, SHAPE_SLUG);
  if (shape) return withCount(SHAPE_CALC[shape].href, `see what any natural or lab ${SHAPE_CALC[shape].noun} should cost with our`);
  // 5. lab vs natural comparisons → the main calculator (it prices both); lab-grown posts → the lab calculator
  if (/lab-vs-natural|natural-vs-lab|lab-grown-vs-natural/.test(slug)) return withCount("/diamond-price-calculator", "see what any natural or lab diamond should cost with our");
  if (/(?:^|-)lab(?:-grown|-created)?-/.test(slug)) return withCount("/lab-diamond-price-calculator", "see what any lab-grown diamond should cost with our");
  // 6. other shapes → the main diamond price calculator
  const other = OTHER_SHAPE_CATEGORY[category ?? ""] ?? earliest(slug, OTHER_SHAPE_SLUG);
  if (other) return withCount("/diamond-price-calculator", `see what any natural or lab ${other} diamond should cost with our`);
  // 7. general diamond guides, and men's rings sized by carat
  if (GENERAL_CATEGORIES.has(category ?? "") || (category === "mens-diamond-rings" && /\d-carat/.test(slug))) return withCount("/diamond-price-calculator", "see what any natural or lab diamond should cost with our");
  return null; // e.g. men's rings: no loose-stone calculator fits
}
function withCount(href: string, sentence: string): PostCalc | null {
  const c = calc(href);
  // the resale calculator works from published resale ranges, so no listing count is claimed for it
  return c ? { href, name: c.name, sentence, listings: href === "/diamond-resale-value-calculator" ? undefined : c.listings } : null;
}
