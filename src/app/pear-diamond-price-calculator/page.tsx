import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import DiamondCalculator from "@/components/DiamondCalculator";
import { NM, LM, priceAny, monthYear, freshNat, freshLab } from "@/lib/diamondPrice";
import { labCaratRange, labStoneUrl, linkPlan, type LabStone, type LabRow } from "@/lib/labModel";
import { blueNileSearchUrl } from "@/lib/priceModel";

// Built once at deploy time: the price links below are checked against our real stones (read from public/data).
export const dynamic = "force-static";
const rowsCache: Record<string, LabRow[]> = {};
const rowsFor = (kind: "natural" | "lab", shape: string): LabRow[] => {
  const f = `${kind}-stones-${shape}.json`;
  if (!rowsCache[f]) {
    try { rowsCache[f] = JSON.parse(fs.readFileSync(path.join(/*turbopackIgnore: true*/ process.cwd(), "public/data", f), "utf8")); } catch { rowsCache[f] = []; }
  }
  return rowsCache[f];
};

// Every number on this page comes from the natural and lab models (pear stones), so it updates on each rebuild.
// Sentences that compare two prices are worded from the numbers too, so they stay true after a rebuild.
const URL = "https://diamondcritics.com/pear-diamond-price-calculator";
const FEATURE = "https://diamondcritics.com/images/pear-diamond-price-calculator.jpg";
const OG = "https://diamondcritics.com/images/og/pear-diamond-price-calculator.jpg";
const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const NAT_N = NM.counts.pear, LAB_N = LM.counts.pear, ALL_N = NAT_N + LAB_N;
const ROUNDED = `${(Math.floor(ALL_N / 1000) * 1000).toLocaleString("en-US")}+`;
const UPDATED = monthYear(NM.newestPriceDate);
const ACC = (NM.accuracy as unknown as { byShape: Record<string, { tested: number; medianError: number; within20: number; coverageP10P90: number }> }).byShape.pear;

// ── prices ──
type Cut = "Good" | "Very Good" | "Ideal";
const nat = (ct: number, color = "G", clarity = "VS1", shape = "pear", cut?: Cut) => priceAny({ origin: "natural", shape, carat: ct, color, clarity, ...(cut ? { cut } : {}) });
const lab = (ct: number, color = "G", clarity = "VS1") => priceAny({ origin: "lab", shape: "pear", carat: ct, color, clarity });
const [LAB_LO, LAB_HI] = labCaratRange(LM, "pear");
const [, NAT_HI] = labCaratRange(NM, "pear");
const hasLab = (ct: number) => ct >= Math.max(0.7, LAB_LO) && ct <= LAB_HI;
// Same link logic as the calculator's main button: a price window when enough real stones fit it, and never an empty page.
const natUrl = (ct: number, color = "G", clarity = "VS1", shape = "pear", cut?: Cut) => {
  const i = { origin: "natural" as const, shape, carat: ct, color, clarity, ...(cut ? { cut } : {}) };
  if (!freshNat(i)) return blueNileSearchUrl(i);
  const e = priceAny(i);
  return blueNileSearchUrl(i, linkPlan(NM, rowsFor("natural", shape), i, e.low, e.high, 0.85, "GIA"));
};
const labUrl = (ct: number, color = "G", clarity = "VS1") => {
  const i = { origin: "lab" as const, shape: "pear", carat: ct, color, clarity };
  if (!freshLab(i)) return blueNileSearchUrl(i);
  const e = priceAny(i);
  return blueNileSearchUrl(i, linkPlan(LM, rowsFor("lab", "pear"), i, e.low, e.high, 0.6));
};
const pctLess = (a: number, b: number) => Math.round((1 - a / b) * 100);
const pctMore = (a: number, b: number) => Math.round((a / b - 1) * 100);
// "about the same as" / "12% less than" / "8% more than", from two prices
const vsWord = (a: number, b: number) => {
  const d = a / b - 1;
  return Math.abs(d) < 0.05 ? "about the same as" : d < 0 ? `${Math.round(-d * 100)}% less than` : `${Math.round(d * 100)}% more than`;
};

const n09 = nat(0.9), n1 = nat(1), n15 = nat(1.5), n2 = nat(2), n3 = nat(3), n4 = nat(4), n5 = nat(5);
const l1 = lab(1), l15 = lab(1.5), l2 = lab(2), l3 = lab(3), l4 = lab(4), l5 = lab(5);
const r1 = nat(1, "G", "VS1", "round"), r2 = nat(2, "G", "VS1", "round");
const o1 = nat(1, "G", "VS1", "oval"), o2 = nat(2, "G", "VS1", "oval");
const m1 = nat(1, "G", "VS1", "marquise");
const SAVE_09 = pctLess(n09.typical, n1.typical);
// pear vs round at 1 carat, worded from the data (many guides say pears cost far less than rounds)
const PVR = n1.typical / r1.typical - 1;
// the FAQ answers give 1 and 2 carat prices, so its first words must hold at both sizes
const PVR2 = n2.typical / r2.typical - 1;
const side = (d: number) => (Math.abs(d) < 0.05 ? 0 : Math.sign(d));
const PVR_LEAD = side(PVR) !== side(PVR2) ? "It depends on the size, in the inventory we checked."
  : side(PVR) < 0 ? (Math.max(PVR, PVR2) < -0.1 ? "Yes." : "Yes, a little.")
  : side(PVR) === 0 ? "Not really, in the inventory we checked."
  : `No. In the inventory we checked, pears cost ${Math.min(PVR, PVR2) > 0.15 ? "more" : "a little more"}.`;
const PVR_INTRO = PVR < -0.1 ? "Pears cost less than rounds in the inventory we checked." : "Many guides say pears cost far less than rounds. The inventory we checked tells a different story.";
const PVO = n1.typical / o1.typical - 1;
const PVO2 = n2.typical / o2.typical - 1;
const PVO_LEAD = side(PVO) !== side(PVO2) ? "It depends on the size." : side(PVO) === 0 ? "They cost about the same." : side(PVO) > 0 ? "Pear costs more in our data." : "Oval costs more in our data.";
const vs2 = nat(1, "G", "VS2"), si1 = nat(1, "G", "SI1"), h1 = nat(1, "H", "VS1"), hvs2 = nat(1, "H", "VS2"), d1 = nat(1, "D", "VS1"), dfl1 = nat(1, "D", "FL");
const labShare1 = Math.round((l1.typical / n1.typical) * 1000) / 10;
const cutG1 = nat(1, "G", "VS1", "pear", "Good"), cutV1 = nat(1, "G", "VS1", "pear", "Very Good"), cutI1 = nat(1, "G", "VS1", "pear", "Ideal");
// "Is $600 a fair price for a 1 carat lab pear?" (a question people ask about lab diamonds), answered from the lab range
const FAIR = 600;
const FAIR_LEAD = FAIR > l1.high ? `It's on the high side for a G-VS1 pear.` : FAIR < l1.low ? `It's a low price for a G-VS1 pear, so check the grading report.` : `Yes, for a G-VS1 pear.`;

// biggest G-VS1 pear a budget buys
function biggest(budget: number, origin: "natural" | "lab"): { ct: number; capped: boolean } {
  const hi = origin === "lab" ? Math.min(LAB_HI, 10) : Math.min(NAT_HI, 5);
  let best = 0;
  for (let c = 0.5; c <= hi + 1e-9; c = Math.round((c + 0.01) * 100) / 100) {
    const p = (origin === "lab" ? lab(c) : nat(c)).typical;
    if (p <= budget) best = c;
  }
  return { ct: best, capped: best >= hi - 0.01 };
}
const BUDGETS = [3000, 5000, 10000, 15000, 20000, 50000].map((b) => ({ b, n: biggest(b, "natural"), l: biggest(b, "lab") }));
const B5 = BUDGETS.find((x) => x.b === 5000)!, B10 = BUDGETS.find((x) => x.b === 10000)!, B20 = BUDGETS.find((x) => x.b === 20000)!;
const ctTxt = (x: { ct: number; capped: boolean }) => (x.ct === 0 ? "under 0.5 ct" : x.capped ? `${x.ct.toFixed(1)}+ ct` : `${x.ct.toFixed(2)} ct`);
const LAB2_UNDER_5K = l2.typical <= 5000;

// shape comparison (G-VS1 natural)
const SHAPE_SIZES = [1, 1.5, 2, 3];
const SHAPE_NAME: Record<string, string> = { round: "Round", oval: "Oval", cushion: "Cushion", emerald: "Emerald", pear: "Pear", radiant: "Radiant", princess: "Princess", marquise: "Marquise", asscher: "Asscher", heart: "Heart" };
const perShape1 = Object.keys(SHAPE_NAME).map((sh) => [sh, nat(1, "G", "VS1", sh).typical] as [string, number]).sort((a, b) => a[1] - b[1]);
const cheapestShape1 = perShape1[0], priciestShape1 = perShape1[perShape1.length - 1];
const pearRank1 = perShape1.findIndex(([sh]) => sh === "pear") + 1;

// round-number jumps
// thin = few real stones just under the line, so that row is only a rough guide
const nearCount = (lo: number, hi: number) => rowsFor("natural", "pear").filter((r) => r[1] >= lo && r[1] < hi).length;
const JUMPS = [[0.9, 1], [1.4, 1.5], [1.9, 2], [2.9, 3]].map(([a, b]) => ({ a, b, pa: nat(a).typical, pb: nat(b).typical, thin: nearCount(a * 0.97, b) < 20 || nearCount(b, b * 1.03) < 20 }));
const BIG_JUMP = [...JUMPS].filter((j) => !j.thin).sort((x, y) => (1 - x.pa / x.pb) - (1 - y.pa / y.pb)).pop()!;

// real listings (closest real stone to the model's middle price at each size)
const natEx = (NM.facts as unknown as { examples: Record<string, LabStone> }).examples;
const labEx = (LM.facts as unknown as { examples: Record<string, LabStone> }).examples;
const EX_SIZES = ["0.5", "1", "1.5", "2", "3", "4", "5"];
// a real listing is shown only when its price sits inside the calculator's range for its own grades ("close to the typical price")
const inR = (s: LabStone | undefined, origin: "natural" | "lab", shape: string) => {
  if (!s) return null;
  const e = priceAny({ origin, shape, carat: s[2], color: s[3], clarity: s[4] });
  return s[6] >= e.low && s[6] <= e.high ? s : null;
};

const TITLE = `Pear Diamond Price Calculator: ${ROUNDED} Real Pear Shaped Prices`;
const DESC = `Free pear diamond price calculator. Price any natural or lab pear shaped diamond by carat, color, clarity and cut from ${ALL_N.toLocaleString("en-US")} real listings.`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: URL },
  openGraph: {
    title: TITLE, description: DESC, url: URL, type: "website", siteName: "Diamond Critics",
    images: [{ url: OG, width: 1500, height: 1000, alt: "Pear diamond price calculator with real natural and lab-grown pear shaped diamond prices" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

// ── FAQs (from the questions people ask on Google and Bing), shared by the page and the FAQPage schema ──
// urls: one link per dollar amount in the answer, in order (null = plain text, e.g. a budget)
const FAQS: { q: string; a: string; urls?: (string | null)[]; more?: { href: string; text: string } }[] = [
  { q: "How much is a 1 carat pear diamond?", a: `A natural 1 carat pear in G color and VS1 clarity costs about ${fmt(n1.typical)}. Most sell between ${fmt(n1.low)} and ${fmt(n1.high)}. A lab-grown one with the same grades costs about ${fmt(l1.typical)}.`, urls: [natUrl(1), natUrl(1), natUrl(1), labUrl(1)], more: { href: "/1-carat-pear-shaped-diamond", text: "1 carat pear shaped diamond guide" } },
  { q: "How much is a 1.5 carat pear diamond?", a: `About ${fmt(n15.typical)} for a natural G-VS1. Most sell between ${fmt(n15.low)} and ${fmt(n15.high)}. Lab-grown costs about ${fmt(l15.typical)}.`, urls: [natUrl(1.5), natUrl(1.5), natUrl(1.5), labUrl(1.5)] },
  { q: "How much is a 2 carat pear shaped diamond?", a: `About ${fmt(n2.typical)} for a natural G-VS1. Most sell between ${fmt(n2.low)} and ${fmt(n2.high)}. Lab-grown costs about ${fmt(l2.typical)}.`, urls: [natUrl(2), natUrl(2), natUrl(2), labUrl(2)], more: { href: "/2-carat-pear-shaped-diamond", text: "2 carat pear shaped diamond guide" } },
  { q: "How much is a 3 carat pear diamond?", a: `About ${fmt(n3.typical)} for a natural G-VS1. Most sell between ${fmt(n3.low)} and ${fmt(n3.high)}. Lab-grown costs about ${fmt(l3.typical)}.`, urls: [natUrl(3), natUrl(3), natUrl(3), labUrl(3)], more: { href: "/3-carat-pear-shaped-diamond", text: "3 carat pear shaped diamond guide" } },
  { q: "How much is a 4 carat pear diamond?", a: `About ${fmt(n4.typical)} for a natural G-VS1. Most sell between ${fmt(n4.low)} and ${fmt(n4.high)}. Lab-grown costs about ${fmt(l4.typical)}.`, urls: [natUrl(4), natUrl(4), natUrl(4), labUrl(4)], more: { href: "/4-carat-pear-shaped-diamond", text: "4 carat pear shaped diamond guide" } },
  { q: "How much is a 5 carat pear diamond?", a: `About ${fmt(n5.typical)} for a natural G-VS1. Most sell between ${fmt(n5.low)} and ${fmt(n5.high)}. A lab-grown 5 carat costs about ${fmt(l5.typical)}.`, urls: [natUrl(5), natUrl(5), natUrl(5), labUrl(5)], more: { href: "/5-carat-pear-shaped-diamond", text: "5 carat pear shaped diamond guide" } },
  { q: "How much is a 1 carat lab grown pear diamond?", a: `About ${fmt(l1.typical)} in G color and VS1 clarity. That's about ${labShare1}% of the natural price. A 2 carat lab pear costs about ${fmt(l2.typical)}, and a 3 carat about ${fmt(l3.typical)}.`, urls: [labUrl(1), labUrl(2), labUrl(3)], more: { href: "/lab-grown-pear-diamond", text: "lab grown pear diamond guide" } },
  { q: "Is $600 a fair price for a 1 carat lab grown pear diamond?", a: `${FAIR_LEAD} Most 1 carat G-VS1 lab pears sell between ${fmt(l1.low)} and ${fmt(l1.high)}. Higher grades cost more, so check the color and clarity first.`, urls: [labUrl(1), labUrl(1)] },
  { q: "Are pear shaped diamonds cheaper than round?", a: `${PVR_LEAD} A 1 carat G-VS1 pear costs about ${fmt(n1.typical)}, ${vsWord(n1.typical, r1.typical)} a round at ${fmt(r1.typical)}. At 2 carats the pear runs ${vsWord(n2.typical, r2.typical)} the round. Pears do look bigger from the top for the same weight.`, urls: [natUrl(1), natUrl(1, "G", "VS1", "round")], more: { href: "/round-diamond-vs-pear-shape", text: "round vs pear guide" } },
  { q: "Is oval or pear more expensive?", a: `${PVO_LEAD} A 1 carat G-VS1 pear costs about ${fmt(n1.typical)}, ${vsWord(n1.typical, o1.typical)} an oval at ${fmt(o1.typical)}. At 2 carats the pear runs ${vsWord(n2.typical, o2.typical)} the oval.`, urls: [natUrl(1), natUrl(1, "G", "VS1", "oval")], more: { href: "/oval-vs-pear-diamond", text: "oval vs pear diamond guide" } },
  { q: "What is the cheapest diamond shape?", a: `In our natural data, ${SHAPE_NAME[cheapestShape1[0]].toLowerCase()} is the cheapest at 1 carat G-VS1, at about ${fmt(cheapestShape1[1])}. Pear costs about ${fmt(n1.typical)} and ranks ${pearRank1} of 10. The priciest is ${SHAPE_NAME[priciestShape1[0]].toLowerCase()}, at about ${fmt(priciestShape1[1])}.`, urls: [natUrl(1, "G", "VS1", cheapestShape1[0]), natUrl(1), natUrl(1, "G", "VS1", priciestShape1[0])] },
  { q: "How big is a 1 carat pear diamond?", a: "About 8 x 5.4 mm face-up. A slimmer pear can reach about 9.4 mm long at the same weight. A 1 carat round is about 6.4 mm across.", more: { href: "/pear-diamond-size-chart", text: "pear diamond size chart" } },
  { q: "Is a 2 carat pear diamond big?", a: "Yes. A 2 carat pear measures about 10 x 6.8 mm. The long outline covers more finger than a 2 carat round. On most hands it reads as a bold center stone.", more: { href: "/pear-diamond-size-chart", text: "pear diamond size chart" } },
  { q: "Do pear diamonds look bigger?", a: "Yes. A pear spreads its weight into a long outline. From the top, it looks bigger than a round of the same weight. It also makes the finger look longer." },
  { q: "How big is a $5,000 pear diamond?", a: `About ${ctTxt(B5.n)} natural, in G color and VS1 clarity. Choose lab-grown and $5,000 buys ${ctTxt(B5.l)}. Dropping to H color or VS2 clarity gets you a little more size.`, urls: [null] },
  { q: "How many carats is a $10,000 pear diamond?", a: `About ${ctTxt(B10.n)} natural, in G color and VS1 clarity. Lab-grown, $10,000 buys ${ctTxt(B10.l)}.`, urls: [null] },
  { q: "How big is a $20,000 pear diamond?", a: `About ${ctTxt(B20.n)} natural, in G color and VS1 clarity. Lab-grown, $20,000 buys ${ctTxt(B20.l)}. Most people spend far less on a lab stone and put the rest into the setting.`, urls: [null] },
  { q: "Can you get a 2 carat pear diamond for $5,000?", a: LAB2_UNDER_5K ? `Yes, if it's lab-grown. A 2 carat G-VS1 lab pear costs about ${fmt(l2.typical)}. A natural one costs about ${fmt(n2.typical)}, so $5,000 buys about ${ctTxt(B5.n)} natural.` : `Not in G-VS1. A 2 carat lab pear costs about ${fmt(l2.typical)} and a natural one about ${fmt(n2.typical)}.`, urls: [labUrl(2), natUrl(2), null] },
  { q: "What is the pear diamond price per carat?", a: `It climbs with size. A 1 carat G-VS1 pear costs about ${fmt(n1.typical)} per carat. At 2 carats it's about ${fmt(n2.typical / 2)} per carat, and at 3 carats about ${fmt(n3.typical / 3)}.`, urls: [natUrl(1), natUrl(2), natUrl(3)] },
  { q: "Is a pear diamond the same as a teardrop diamond?", a: "Yes. Teardrop is another name for the pear shape. GIA reports call it \"Pear Brilliant\" or \"Pear Modified Brilliant.\" Search by pear when you shop.", more: { href: "/pear-cut-diamond", text: "pear cut diamond guide" } },
  { q: "Does cut grade change the price of a pear diamond?", a: `A little. A 1 carat G-VS1 pear with an Ideal cut costs about ${fmt(cutI1.typical)}. A Good cut costs about ${fmt(cutG1.typical)}, ${pctLess(cutG1.typical, cutI1.typical)}% less. A better cut usually means a softer bow-tie.`, urls: [natUrl(1, "G", "VS1", "pear", "Ideal"), natUrl(1, "G", "VS1", "pear", "Good")], more: { href: "/pear-diamond-ideal-proportions", text: "pear ideal proportions guide" } },
  { q: "What clarity and color are best for a pear diamond?", a: `G color and VS2 clarity give the best value. A 1 carat G-VS2 costs about ${fmt(vs2.typical)}. Color gathers at the point, so stay at H or better in white gold.`, urls: [natUrl(1, "G", "VS2")] },
  { q: "How accurate is this pear diamond price calculator?", a: `We tested it on ${ACC.tested.toLocaleString("en-US")} natural pears it never saw. The typical miss was ${(ACC.medianError * 100).toFixed(1)}%, and ${Math.round(ACC.within20 * 100)}% landed within 20% of the real price. That's why it shows a range, not one number.` },
  { q: "Does the price include the ring setting?", a: "No. Every price here is for the loose diamond only. Add the cost of the setting on top." },
];

const STEPS = [
  { name: "Choose natural or lab-grown", text: "This is the biggest price driver. Lab-grown pears cost a small fraction of natural ones." },
  { name: "Set the carat weight", text: "Use the slider or type the weight from the grading report." },
  { name: "Pick the color", text: "G or H looks white in most settings. Color shows first at the point." },
  { name: "Pick the clarity", text: "Pears hide small flaws well. VS2 is a smart value pick." },
  { name: "Pick the cut", text: "Natural pears only. Ideal costs a little more and usually shows less bow-tie. Choose Any for the usual mix." },
  { name: "Check the result", text: "See the typical price and the usual range. Real stones near your pick and a link to every match show too." },
];

const author = { "@type": "Person", "@id": "https://diamondcritics.com/about-farzana#person", name: "Farzana Hasan", url: "https://diamondcritics.com/about-farzana", jobTitle: "Diamond Expert" };
const publisher = { "@type": "Organization", "@id": "https://diamondcritics.com#org", name: "Diamond Critics", url: "https://diamondcritics.com", logo: { "@type": "ImageObject", url: "https://diamondcritics.com/favicon.ico" } };
const schema = {
  "@context": "https://schema.org",
  "@graph": [
    publisher, author,
    {
      "@type": "WebPage", "@id": `${URL}#page`, url: URL, name: TITLE, description: DESC,
      isPartOf: { "@type": "WebSite", name: "Diamond Critics", url: "https://diamondcritics.com" },
      primaryImageOfPage: { "@type": "ImageObject", url: FEATURE, width: 1500, height: 1000 }, author: { "@id": author["@id"] }, publisher: { "@id": publisher["@id"] },
      datePublished: "2026-12-20", dateModified: NM.newestPriceDate, inLanguage: "en-US", mainEntity: { "@id": `${URL}#tool` },
    },
    {
      "@type": "Article", "@id": `${URL}#article`, headline: TITLE, description: DESC, image: FEATURE,
      author: { "@id": author["@id"] }, publisher: { "@id": publisher["@id"] },
      datePublished: "2026-12-20", dateModified: NM.newestPriceDate, mainEntityOfPage: { "@id": `${URL}#page` },
      about: ["Pear shaped diamond", "Pear diamond price", "Pear shaped diamond price", "Pear cut diamond price", "Lab grown pear diamond price", "Diamond price calculator"],
    },
    {
      "@type": "WebApplication", "@id": `${URL}#tool`, name: "Pear Diamond Price Calculator",
      alternateName: ["Pear Shaped Diamond Price Calculator", "Pear Cut Diamond Price Calculator", "Teardrop Diamond Price Calculator", "Pear Diamond Value Calculator"], url: URL,
      description: `Free calculator that prices natural and lab-grown pear shaped diamonds from ${ALL_N.toLocaleString("en-US")} real retail listings.`,
      applicationCategory: "FinanceApplication", operatingSystem: "Web Browser", browserRequirements: "Requires JavaScript",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      featureList: ["Pear diamond price by carat, color, clarity and cut", "Natural and lab-grown pear prices", "Pear diamond price per carat", "Price quote checker", "Real pear diamonds near your pick", "Pear diamond price chart"],
      author: { "@id": author["@id"] }, publisher: { "@id": publisher["@id"] }, image: FEATURE,
      datePublished: "2026-12-20", dateModified: NM.newestPriceDate,
    },
    {
      "@type": "Dataset", "@id": `${URL}#data`, name: "Pear Shaped Diamond Retail Price Snapshot",
      description: `${NAT_N.toLocaleString("en-US")} natural and ${LAB_N.toLocaleString("en-US")} lab-grown pear shaped diamond retail listings with carat, color, clarity, cut, grading lab and price.`,
      creator: { "@id": publisher["@id"] }, url: URL, temporalCoverage: NM.newestPriceDate, isAccessibleForFree: true, license: "https://creativecommons.org/licenses/by/4.0/",
      variableMeasured: ["carat weight", "color", "clarity", "cut", "grading lab", "price (USD)"],
    },
    { "@type": "FAQPage", "@id": `${URL}#faq`, mainEntity: FAQS.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    { "@type": "HowTo", "@id": `${URL}#howto`, name: "How to Check a Pear Diamond Price", totalTime: "PT1M", step: STEPS.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.name, text: s.text, url: `${URL}#calculator` })) },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://diamondcritics.com" },
        { "@type": "ListItem", position: 2, name: "Calculators", item: "https://diamondcritics.com/calculators" },
        { "@type": "ListItem", position: 3, name: "Pear Diamond Price Calculator", item: URL },
      ],
    },
  ],
};

// ── Style tokens (match the other calculator pages) ──
const prose = { maxWidth: "860px", margin: "0 auto", padding: "0 2rem" };
const h2Style: React.CSSProperties = { fontFamily: "var(--body)", fontSize: "clamp(1.35rem, 2.5vw, 1.65rem)", fontWeight: 700, color: "#111", letterSpacing: "-0.02em", marginBottom: "1rem", marginTop: "3rem" };
const h3Style: React.CSSProperties = { fontFamily: "var(--body)", fontSize: "1.1rem", fontWeight: 700, color: "#111", marginBottom: "0.6rem", marginTop: "1.75rem" };
const pStyle: React.CSSProperties = { fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, marginBottom: "1rem" };
const quoteStyle: React.CSSProperties = { borderLeft: "3px solid var(--gold)", padding: "1rem 1.5rem", margin: "2rem 0", background: "#fafaf8" };
const th: React.CSSProperties = { padding: "10px 12px", textAlign: "left", fontWeight: 600, whiteSpace: "nowrap" };
const td: React.CSSProperties = { padding: "10px 12px", color: "#444", verticalAlign: "top" };
const gold = { color: "var(--gold)" };
const aff = { target: "_blank", rel: "sponsored noopener noreferrer", style: gold } as const;

const P = ({ v, href }: { v: number; href: string }) => <a href={href} {...aff}>{fmt(v)}</a>;
// Links each dollar amount in a FAQ answer to its own search (urls[k] for the k-th amount).
function Linked({ text, urls }: { text: string; urls?: (string | null)[] }) {
  if (!urls) return <>{text}</>;
  let k = 0;
  return <>{text.split(/(\$\d{1,3}(?:,\d{3})*)/).map((part, i) => { if (!/^\$\d{1,3}(?:,\d{3})*$/.test(part)) return part; const u = urls[k++]; return u ? <a key={i} href={u} {...aff}>{part}</a> : part; })}</>;
}
function Stone({ s }: { s?: LabStone | null }) {
  if (!s) return <>—</>;
  const [id, , ct, color, clarity, lb, price] = s;
  return <a href={labStoneUrl(id)} {...aff}>{ct.toFixed(2)} ct {color}-{clarity} ({lb}) — {fmt(price)}</a>;
}
function Quote({ children }: { children: React.ReactNode }) {
  return (
    <blockquote style={quoteStyle}>
      <p style={{ fontFamily: "var(--body)", fontSize: "0.95rem", color: "#333", lineHeight: 1.7, marginBottom: "0.5rem" }}>&ldquo;{children}&rdquo;</p>
      <p style={{ fontFamily: "var(--body)", fontSize: "0.78rem", color: "var(--gold)", fontWeight: 600, margin: 0 }}>Farzana Hasan, Diamond Expert</p>
    </blockquote>
  );
}
function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div style={{ overflowX: "auto", marginBottom: "1rem" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "var(--body)", fontSize: "0.88rem" }}>
        <thead><tr style={{ background: "#111", color: "#fff" }}>{head.map((h, k) => <th key={k} style={th}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} style={{ background: i % 2 === 0 ? "#fafaf8" : "#fff", borderBottom: "1px solid #eee" }}>
              {r.map((cell, j) => <td key={j} style={{ ...td, ...(j === 0 ? { fontWeight: 600, color: "#111", whiteSpace: "nowrap" } : {}) }}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const CHART_SIZES = [0.5, 0.7, 0.9, 1, 1.2, 1.5, 2, 2.5, 3, 4, 5];
const chartNote = (ct: number) => ({
  0.5: "Petite and affordable. The long outline makes it look bigger than it is.",
  0.7: "A sweet spot for a delicate ring or pendant on a budget.",
  0.9: `Looks almost like 1 carat and costs about ${SAVE_09}% less.`,
  1: "The most searched size. Prices step up right here.",
  1.2: "A little more presence than 1 carat for a modest step up.",
  1.5: "Very popular for engagement rings. A clear jump in size on the hand.",
  2: "Bold look. The bow-tie matters more as the stone gets bigger.",
  2.5: "Statement size. Check the photo for a dark band across the middle.",
  3: "Rare and pricey. Lab-grown saves the most here.",
  4: "Collector size. Each stone is priced almost one by one.",
  5: "Very rare. Expect a wide range between stones.",
} as Record<number, string>)[ct];

const COLOR_ROWS = ["D", "E", "F", "G", "H", "I", "J"];
const COLOR_NOTE: Record<string, string> = {
  D: "Top color. You pay for a grade you can't see once it's set.", E: "Still colorless. Hard to tell from D.", F: "Last colorless grade. Good in platinum.",
  G: "Our pick. Looks white in white gold or platinum.", H: "Great value. Most people can't tell it from G.", I: "A faint warmth can gather at the point. Fine in yellow gold.",
  J: "Warm tint shows at the point. Best in yellow or rose gold.",
};
const CLARITY_ROWS = ["FL", "IF", "VVS1", "VVS2", "VS1", "VS2", "SI1", "SI2"];
const CLARITY_NOTE: Record<string, string> = {
  FL: "Flawless. A rare luxury, not a must.", IF: "Same look as FL to the eye.", VVS1: "Spotless to the eye. Pay for it only if you want the grade.",
  VVS2: "Clean to the eye, even up close.", VS1: "Clean to the eye in nearly every pear.",
  VS2: "Our pick for pears. The sparkle hides tiny flaws.", SI1: "Big saving. Many look clean, so check the photo.", SI2: "Flaws often show. Avoid any near the point.",
};
// a grade that costs the same as the grade above it gets that fact added to its note
const tieNote = (v: number, prevV: number | null, prevName: string) => (prevV !== null && Math.round(v) >= Math.round(prevV) ? ` Same price as ${prevName} in our data right now.` : "");
const CUT_ROWS: Cut[] = ["Good", "Very Good", "Ideal"];
const CUT_NOTE: Record<Cut, string> = {
  Good: "Cheapest. More stones show a strong bow-tie, so check the photo.",
  "Very Good": "The most common grade. A solid pick with a good photo.",
  Ideal: "Best light return and usually the softest bow-tie.",
};
const LAB_SIZES = [1, 1.5, 2, 2.5, 3, 4, 5];

export default function PearDiamondPriceCalculatorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <div style={{ background: "#141414", padding: "4rem 0 3.25rem" }}>
        <div style={{ maxWidth: "1180px", margin: "0 auto", padding: "0 2rem" }}>
          <nav aria-label="Breadcrumb" style={{ fontFamily: "var(--body)", fontSize: "0.7rem", color: "rgba(255,255,255,0.4)", marginBottom: "1.25rem" }}>
            <Link href="/" style={{ color: "rgba(255,255,255,0.4)" }}>Home</Link> / <Link href="/calculators" style={{ color: "rgba(255,255,255,0.4)" }}>Calculators</Link> / Pear Diamond Price Calculator
          </nav>
          <p style={{ fontFamily: "var(--body)", fontSize: "0.68rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "1rem" }}>
            {ALL_N.toLocaleString("en-US")} real pear listings · Updated {UPDATED}
          </p>
          <h1 style={{ fontFamily: "var(--heading)", fontWeight: 300, color: "#fff", fontSize: "clamp(2.2rem, 5vw, 4rem)", lineHeight: 1.05, letterSpacing: "-0.025em", maxWidth: "760px", marginBottom: "1.25rem" }}>
            Pear Diamond Price Calculator
            <span style={{ display: "block", fontSize: "0.42em", lineHeight: 1.3, color: "rgba(255,255,255,0.75)", marginTop: "0.6rem", letterSpacing: "0" }}>Pear shaped diamond prices, natural and lab-grown</span>
          </h1>
          <p style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "rgba(255,255,255,0.6)", lineHeight: 1.75, maxWidth: "620px", marginBottom: "2rem" }}>
            Our pear diamond price calculator shows what a pear shaped diamond should cost. Pick natural or lab-grown, then carat, color, clarity and cut. You get the fair price range from {NAT_N.toLocaleString("en-US")} natural and {LAB_N.toLocaleString("en-US")} lab-grown pears.
          </p>
          <div style={{ borderTop: "1px solid #333", paddingTop: "1.5rem", display: "flex", alignItems: "center", gap: "16px" }}>
            <div style={{ width: "36px", height: "36px", background: "var(--gold)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--body)", fontSize: "0.8rem", fontWeight: 600, color: "#fff", flexShrink: 0 }}>F</div>
            <div>
              <p style={{ fontFamily: "var(--heading)", fontSize: "0.9rem", fontWeight: 300, color: "#fff", margin: 0 }}><Link href="/about-farzana" style={{ color: "#fff" }}>Farzana Hasan</Link></p>
              <p style={{ fontFamily: "var(--body)", fontSize: "0.68rem", color: "rgba(255,255,255,0.4)", margin: 0 }}>Diamond Expert · DiamondCritics.com</p>
            </div>
          </div>
        </div>
      </div>

      <div style={{ background: "#f6f4ef" }}>
        <DiamondCalculator fixedShape="pear" />
      </div>

      <div style={{ background: "#fff", padding: "1rem 0 5rem" }}>
        <div style={prose}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/pear-diamond-price-calculator.jpg" alt="Pear cut diamond price calculator: a loose pear shaped diamond on a dark background" width={1500} height={1000} loading="lazy" style={{ width: "100%", height: "auto", display: "block", marginBottom: "2.5rem" }} />

          <div style={{ background: "#fafaf8", border: "1px solid #e8e4dc", borderTop: "3px solid var(--gold)", padding: "1.5rem 1.75rem", marginBottom: "2.5rem" }}>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "0.5rem" }}>Quick answer</p>
            <ul style={{ fontFamily: "var(--body)", fontSize: "0.95rem", color: "#333", lineHeight: 1.75, paddingLeft: "1.25rem", margin: 0 }}>
              <li>A natural 1 carat G-VS1 pear costs about <P v={n1.typical} href={natUrl(1)} />. Lab-grown costs about <P v={l1.typical} href={labUrl(1)} />.</li>
              <li>A 2 carat costs about <P v={n2.typical} href={natUrl(2)} /> natural or <P v={l2.typical} href={labUrl(2)} /> lab-grown.</li>
              <li>In the inventory we checked, a 1 carat pear costs {vsWord(n1.typical, r1.typical)} a round. Pears look bigger for the weight.</li>
              <li>A 0.90 carat costs about <P v={n09.typical} href={natUrl(0.9)} />, {SAVE_09}% less than 1 carat. It looks almost the same size.</li>
              <li>VS2 clarity and G or H color give the best value. Color shows first at the point.</li>
            </ul>
          </div>

          <h2 style={h2Style}>Pear Diamond Price Chart by Carat</h2>
          <p style={pStyle}>
            Here is the pear shaped diamond price at every popular size. Prices are for G color and VS1 clarity. The range shows where most real stones sell. New to the shape? Start with our <Link href="/pear-cut-diamond" style={gold}>pear cut diamond guide</Link>.
          </p>
          <Table
            head={["Carat", "Natural (typical)", "Natural range", "Per carat", "Lab-grown", "What this means"]}
            rows={CHART_SIZES.map((ct) => {
              const n = nat(ct);
              return [
                `${ct} ct`, <P key="n" v={n.typical} href={natUrl(ct)} />, `${fmt(n.low)}–${fmt(n.high)}`, fmt(n.typical / ct),
                hasLab(ct) ? <P key="l" v={lab(ct).typical} href={labUrl(ct)} /> : "—", chartNote(ct),
              ];
            })}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> The price per carat climbs fast with size. A 2 carat pear costs about {Math.round(n2.typical / n1.typical)} times a 1 carat, not 2 times. If size matters most, lab-grown gives you the most stone for the money.
          </p>
          <Quote>When I price a pear, I check the point and the bow-tie in the photo first. A clean point and a soft bow-tie matter more than one grade up.</Quote>

          <h2 style={h2Style}>Lab Grown Pear Diamond Price</h2>
          <p style={pStyle}>
            Lab-grown pears cost a small fraction of natural ones. The gap grows with size. Same grades below: G color, VS1 clarity. Read our <Link href="/lab-grown-pear-diamond" style={gold}>lab grown pear diamond guide</Link> before you pick one.
          </p>
          <Table
            head={["Carat", "Lab-grown", "Natural", "Lab costs", "What this means"]}
            rows={LAB_SIZES.filter((ct) => hasLab(ct) && ct <= NAT_HI).map((ct) => {
              const l = lab(ct).typical, n = nat(ct).typical;
              return [`${ct} ct`, <P key="l" v={l} href={labUrl(ct)} />, <P key="n" v={n} href={natUrl(ct)} />, `${Math.round((l / n) * 1000) / 10}% of natural`,
                ct <= 1.5 ? "Lab-grown leaves room in the budget for a better setting." : ct <= 2.5 ? "A big lab pear costs less than a 1 carat natural one." : "Natural at this size is rare. Lab-grown is the practical route."];
            })}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> A 2 carat lab pear costs about <P v={l2.typical} href={labUrl(2)} />, while a natural one costs about <P v={n2.typical} href={natUrl(2)} />. Lab prices fall fast, so check the live listing. Our lab prices date from {monthYear(LM.newestPriceDate)}.
          </p>

          <h2 style={h2Style}>How Cut Changes the Pear Diamond Price</h2>
          <p style={pStyle}>
            Most pears show a darker band across the middle. Gemologists call it the bow-tie. A good cut keeps it faint. Here is a natural G-VS1 pear at each cut grade. Our <Link href="/pear-diamond-ideal-proportions" style={gold}>pear ideal proportions guide</Link> shows what to look for.
          </p>
          <Table
            head={["Cut", "1 ct", "1.5 ct", "2 ct", "What this means"]}
            rows={CUT_ROWS.map((c) => [c, <P key="a" v={nat(1, "G", "VS1", "pear", c).typical} href={natUrl(1, "G", "VS1", "pear", c)} />, <P key="b" v={nat(1.5, "G", "VS1", "pear", c).typical} href={natUrl(1.5, "G", "VS1", "pear", c)} />, <P key="c" v={nat(2, "G", "VS1", "pear", c).typical} href={natUrl(2, "G", "VS1", "pear", c)} />, CUT_NOTE[c]])}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> An Ideal cut costs about {pctMore(cutI1.typical, cutG1.typical)}% more than Good at 1 carat. That&apos;s a small premium for a brighter pear. A Very Good stone with a clean photo is the value pick at <P v={cutV1.typical} href={natUrl(1, "G", "VS1", "pear", "Very Good")} />.
          </p>

          <h2 style={h2Style}>How Color Changes the Pear Diamond Price</h2>
          <p style={pStyle}>
            Pears show color first at the point. That&apos;s where the stone is thinnest. Here is a 1 carat VS1 natural pear at each color grade.
          </p>
          <Table
            head={["Color", "1 ct price", "vs G", "What this means"]}
            rows={COLOR_ROWS.map((c, k) => { const v = nat(1, c).typical; const d = Math.round((v / n1.typical - 1) * 100); const prev = k > 0 ? nat(1, COLOR_ROWS[k - 1]).typical : null;
              return [c, <P key="p" v={v} href={natUrl(1, c)} />, c === "G" ? "—" : `${d > 0 ? "+" : ""}${d}%`, COLOR_NOTE[c] + tieNote(v, prev, k > 0 ? COLOR_ROWS[k - 1] : "")]; })}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> G is the best value. D costs about {pctMore(d1.typical, n1.typical)}% more, and you can&apos;t see that difference once it&apos;s set. H saves another {pctLess(h1.typical, n1.typical)}% and still looks white in most settings.
          </p>

          <h2 style={h2Style}>How Clarity Changes the Pear Diamond Price</h2>
          <p style={pStyle}>
            Pears are brilliant cuts, so their sparkle hides small flaws. That makes clarity an easy place to save. Here is a 1 carat G natural pear at each clarity grade.
          </p>
          <Table
            head={["Clarity", "1 ct price", "vs VS1", "What this means"]}
            rows={CLARITY_ROWS.map((q, k) => { const v = nat(1, "G", q).typical; const d = Math.round((v / n1.typical - 1) * 100); const prev = k > 0 ? nat(1, "G", CLARITY_ROWS[k - 1]).typical : null;
              return [q, <P key="p" v={v} href={natUrl(1, "G", q)} />, q === "VS1" ? "—" : `${d > 0 ? "+" : ""}${d}%`, CLARITY_NOTE[q] + tieNote(v, prev, k > 0 ? CLARITY_ROWS[k - 1] : "")]; })}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> VS2 saves {pctLess(vs2.typical, n1.typical)}% over VS1 and looks the same in most pears. SI1 saves {pctLess(si1.typical, n1.typical)}%, but skip any stone with a flaw near the point. An H-VS2 at <P v={hvs2.typical} href={natUrl(1, "H", "VS2")} /> is the value sweet spot.
          </p>
          <Quote>I&apos;d buy a VS2 pear before a VS1 almost every time. The one place I look hard is the point. A flaw there can weaken the tip.</Quote>

          <h2 style={h2Style}>Pear vs Round vs Oval: Price Side by Side</h2>
          <p style={pStyle}>
            {PVR_INTRO} Same grades below: G color, VS1 clarity, natural. See our <Link href="/round-diamond-vs-pear-shape" style={gold}>round vs pear guide</Link>, <Link href="/oval-vs-pear-diamond" style={gold}>oval vs pear guide</Link> and <Link href="/pear-vs-marquise-diamond" style={gold}>pear vs marquise guide</Link> for looks.
          </p>
          <Table
            head={["Carat", "Pear", "Round", "Oval", "Marquise", "What this means"]}
            rows={SHAPE_SIZES.map((ct) => {
              const p = nat(ct).typical, r = nat(ct, "G", "VS1", "round").typical, o = nat(ct, "G", "VS1", "oval").typical, m = nat(ct, "G", "VS1", "marquise").typical;
              return [`${ct} ct`, <P key="p" v={p} href={natUrl(ct)} />, <P key="r" v={r} href={natUrl(ct, "G", "VS1", "round")} />, <P key="o" v={o} href={natUrl(ct, "G", "VS1", "oval")} />, <P key="m" v={m} href={natUrl(ct, "G", "VS1", "marquise")} />,
                `Pear costs ${vsWord(p, r)} round here.`];
            })}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> At 1 carat, a pear costs {vsWord(n1.typical, r1.typical)} a round. It costs {vsWord(n1.typical, o1.typical)} an oval and {vsWord(n1.typical, m1.typical)} a marquise. {PVR < -0.05 ? "A pear saves a little and looks bigger on the hand." : "Buy a pear for its look and its size on the hand, not to save money."}
          </p>

          <h2 style={h2Style}>What Your Budget Buys in a Pear Diamond</h2>
          <p style={pStyle}>
            Here is the biggest G-VS1 pear each budget buys. Natural and lab-grown are side by side.
          </p>
          <Table
            head={["Budget", "Natural", "Lab-grown", "What this means"]}
            rows={BUDGETS.map(({ b, n, l }) => [
              fmt(b), n.ct ? <a key="n" href={natUrl(n.ct)} {...aff}>{ctTxt(n)}</a> : ctTxt(n), l.ct ? <a key="l" href={labUrl(l.ct)} {...aff}>{ctTxt(l)}</a> : ctTxt(l),
              n.ct < 0.95 ? "Natural stays just under 1 carat. Lab-grown goes much bigger." : n.ct < 1.3 ? "Natural stays near 1 carat. Lab-grown goes much bigger." : `Natural reaches about ${n.ct.toFixed(1)} carats. Check the bow-tie closely at this size.`,
            ])}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> Under $10,000, lab-grown gives you a much bigger pear. Want natural? Stay just under 1, 1.5 or 2 carats to stretch your budget. Browse <Link href="/loose-pear-diamonds" style={gold}>loose pear diamonds</Link> by size.
          </p>

          <h2 style={h2Style}>The Round-Number Trap</h2>
          <p style={pStyle}>
            Prices jump at round sizes. Many people shop for &ldquo;1 carat&rdquo; or &ldquo;2 carats.&rdquo; A stone just under the line looks the same on your hand.
          </p>
          <Table
            head={["Just under", "Price", "At the line", "Price", "What this means"]}
            rows={JUMPS.map(({ a, b, pa, pb, thin }) => [`${a} ct`, <P key="a" v={pa} href={natUrl(a)} />, `${b} ct`, <P key="b" v={pb} href={natUrl(b)} />, thin ? `About ${pctLess(pa, pb)}% less, but we have few listings just under ${b} carats. Treat it as a rough guide.` : `You save ${fmt(pb - pa)} (${pctLess(pa, pb)}%).`])}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> The biggest jump is at {BIG_JUMP.b} carat{BIG_JUMP.b === 1 ? "" : "s"}. A {BIG_JUMP.a.toFixed(2)} carat saves about {pctLess(BIG_JUMP.pa, BIG_JUMP.pb)}% for a stone only about {(100 * (1 - Math.cbrt(BIG_JUMP.a / BIG_JUMP.b))).toFixed(1)}% smaller across.
          </p>

          <h2 style={h2Style}>Real Pear Diamonds We Checked</h2>
          <p style={pStyle}>
            These are real listings from our price checks. Each one sits close to the typical price for its size and grade. Prices change daily, so check the live listing.
          </p>
          <Table
            head={["Size", "Natural listing", "Lab-grown listing"]}
            rows={EX_SIZES.filter((k) => inR(natEx[`pear:${k}`], "natural", "pear") || inR(labEx[`pear:${k}`], "lab", "pear")).map((k) => [`${k} ct`, <Stone key="n" s={inR(natEx[`pear:${k}`], "natural", "pear")} />, <Stone key="l" s={inR(labEx[`pear:${k}`], "lab", "pear")} />])}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> Real prices track the calculator closely. Use it to spot a stone priced too high before you buy. Then verify the grading report at <a href="https://www.gia.edu/report-check-landing" target="_blank" rel="noopener noreferrer" style={gold}>GIA Report Check</a> or <a href="https://www.igi.org/" target="_blank" rel="noopener noreferrer" style={gold}>IGI</a>.
          </p>
          <Quote>For a natural pear, I&apos;d buy GIA-graded. For lab-grown, an IGI report is fine. Then I&apos;d set it with a V-prong to guard the point.</Quote>

          <h2 style={h2Style}>How to Use the Pear Diamond Price Calculator</h2>
          <ol style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            {STEPS.map((s) => <li key={s.name} style={{ marginBottom: "0.4rem" }}><strong>{s.name}.</strong> {s.text}</li>)}
          </ol>

          <h2 style={h2Style}>How We Built It</h2>
          <p style={pStyle}>
            We checked {NAT_N.toLocaleString("en-US")} natural pears and {LAB_N.toLocaleString("en-US")} lab-grown ones{UPDATED === monthYear(LM.newestPriceDate) ? ` in ${UPDATED}` : ""}. All are certified, most by <a href="https://www.gia.edu/" target="_blank" rel="noopener noreferrer" style={gold}>GIA</a> or <a href="https://www.igi.org/" target="_blank" rel="noopener noreferrer" style={gold}>IGI</a>. The model learns what each color, clarity and cut grade adds. Then it reads the price for your size from real stones near that size.
          </p>
          <p style={pStyle}>
            We tested it on {ACC.tested.toLocaleString("en-US")} natural pears it never saw. The typical miss was {(ACC.medianError * 100).toFixed(1)}%. About {Math.round(ACC.coverageP10P90 * 100)}% of real prices landed inside the range the calculator shows.
          </p>
          <p style={pStyle}>
            We collected every natural pear above $2,000 and a sample of cheaper ones. Very large or top-grade stones have fewer listings, so their ranges are wider. A 1 carat D-FL, for example, runs about <P v={dfl1.typical} href={natUrl(1, "D", "FL")} />.
          </p>
          <p style={pStyle}>
            Pricing another shape? Use the <Link href="/diamond-price-calculator" style={gold}>diamond price calculator</Link>. For a round brilliant, use the <Link href="/round-diamond-price-calculator" style={gold}>round diamond price calculator</Link>. We also have an <Link href="/oval-diamond-price-calculator" style={gold}>oval diamond price calculator</Link> and a <Link href="/cushion-cut-diamond-price-calculator" style={gold}>cushion cut diamond price calculator</Link>. Pricing an emerald cut? Try the <Link href="/emerald-cut-diamond-price-calculator" style={gold}>emerald cut diamond price calculator</Link>. Shopping for a heart shape? Try the <Link href="/heart-diamond-price-calculator" style={gold}>heart diamond price calculator</Link>. For a square shape, use the <Link href="/princess-cut-diamond-price-calculator" style={gold}>princess cut diamond price calculator</Link>. For a rectangle with sparkle, try the <Link href="/radiant-cut-diamond-price-calculator" style={gold}>radiant cut diamond price calculator</Link>. For lab-grown only, try the <Link href="/lab-diamond-price-calculator" style={gold}>lab diamond price calculator</Link>. For a square step cut, use the <Link href="/asscher-cut-diamond-price-calculator" style={gold}>asscher cut diamond price calculator</Link>. For a long, pointed shape, use the <Link href="/marquise-diamond-price-calculator" style={gold}>marquise diamond price calculator</Link>.
          </p>

          <h2 style={h2Style}>Frequently Asked Questions</h2>
          {FAQS.map(({ q, a, urls, more }) => (
            <div key={q}>
              <h3 style={h3Style}>{q}</h3>
              <p style={pStyle}><Linked text={a} urls={urls} />{more && <> <Link href={more.href} style={gold}>Read our {more.text}.</Link></>}</p>
            </div>
          ))}

          <h2 style={h2Style}>Expert Summary</h2>
          <p style={pStyle}>
            <Link href="/about-farzana" style={gold}>Farzana Hasan, diamond expert</Link>, recommends a G or H color VS2 pear. Pick a Very Good or Ideal cut with a clean point. A natural 1.5 carat G-VS1 costs about <P v={n15.typical} href={natUrl(1.5)} />. If size matters more than origin, lab-grown gives you far more stone per dollar.
          </p>

          <h2 style={h2Style}>See Also</h2>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            <li><Link href="/pear-cut-diamond" style={gold}>Pear cut diamond guide</Link></li>
            <li><Link href="/pear-diamond-ideal-proportions" style={gold}>Pear diamond ideal proportions</Link></li>
            <li><Link href="/pear-diamond-size-chart" style={gold}>Pear diamond size chart</Link></li>
            <li><Link href="/lab-grown-pear-diamond" style={gold}>Lab grown pear diamond</Link></li>
            <li><Link href="/loose-pear-diamonds" style={gold}>Loose pear diamonds</Link></li>
            <li><Link href="/1-carat-pear-shaped-diamond" style={gold}>1 carat pear shaped diamond</Link></li>
            <li><Link href="/2-carat-pear-shaped-diamond" style={gold}>2 carat pear shaped diamond</Link></li>
            <li><Link href="/3-carat-pear-shaped-diamond" style={gold}>3 carat pear shaped diamond</Link></li>
            <li><Link href="/pear-diamond-engagement-ring" style={gold}>Pear diamond engagement ring</Link></li>
            <li><Link href="/round-diamond-vs-pear-shape" style={gold}>Round diamond vs pear shape</Link></li>
            <li><Link href="/calculators" style={gold}>All diamond and gemstone calculators</Link></li>
          </ul>
        </div>
      </div>
    </>
  );
}
