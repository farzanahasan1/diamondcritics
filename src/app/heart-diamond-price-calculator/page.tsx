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

// Every number on this page comes from the natural and lab models (heart stones), so it updates on each rebuild.
// Sentences that compare two prices are worded from the numbers too, so they stay true after a rebuild.
// No cut grade choice here: in our data the cut grade does not move heart prices (see effects.shapeCut.heart).
const URL = "https://diamondcritics.com/heart-diamond-price-calculator";
const FEATURE = "https://diamondcritics.com/images/heart-diamond-price-calculator.jpg";
const OG = "https://diamondcritics.com/images/og/heart-diamond-price-calculator.jpg";
const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const NAT_N = NM.counts.heart, LAB_N = LM.counts.heart, ALL_N = NAT_N + LAB_N;
const ROUNDED = `${(Math.floor(ALL_N / 1000) * 1000).toLocaleString("en-US")}+`;
const UPDATED = monthYear(NM.newestPriceDate);
const ACC = (NM.accuracy as unknown as { byShape: Record<string, { tested: number; medianError: number; within20: number; coverageP10P90: number }> }).byShape.heart;

// ── prices ──
const nat = (ct: number, color = "G", clarity = "VS1", shape = "heart") => priceAny({ origin: "natural", shape, carat: ct, color, clarity });
const lab = (ct: number, color = "G", clarity = "VS1") => priceAny({ origin: "lab", shape: "heart", carat: ct, color, clarity });
const [LAB_LO, LAB_HI] = labCaratRange(LM, "heart");
const [NAT_LO, NAT_HI] = labCaratRange(NM, "heart");
const hasLab = (ct: number) => ct >= Math.max(0.7, LAB_LO) && ct <= LAB_HI;
// Same link logic as the calculator's main button: a price window when enough real stones fit it, and never an empty page.
const natUrl = (ct: number, color = "G", clarity = "VS1", shape = "heart") => {
  const i = { origin: "natural" as const, shape, carat: ct, color, clarity };
  if (!freshNat(i)) return blueNileSearchUrl(i);
  const e = priceAny(i);
  return blueNileSearchUrl(i, linkPlan(NM, rowsFor("natural", shape), i, e.low, e.high, 0.85, "GIA"));
};
const labUrl = (ct: number, color = "G", clarity = "VS1") => {
  const i = { origin: "lab" as const, shape: "heart", carat: ct, color, clarity };
  if (!freshLab(i)) return blueNileSearchUrl(i);
  const e = priceAny(i);
  return blueNileSearchUrl(i, linkPlan(LM, rowsFor("lab", "heart"), i, e.low, e.high, 0.6));
};
const pctLess = (a: number, b: number) => Math.round((1 - a / b) * 100);
const pctMore = (a: number, b: number) => Math.round((a / b - 1) * 100);
// "about the same as" / "12% less than" / "8% more than", from two prices
const vsWord = (a: number, b: number) => {
  const d = a / b - 1;
  return Math.abs(d) < 0.05 ? "about the same as" : d < 0 ? `${Math.round(-d * 100)}% less than` : `${Math.round(d * 100)}% more than`;
};

const n05 = nat(0.5), n09 = nat(0.9), n1 = nat(1), n15 = nat(1.5), n2 = nat(2), n3 = nat(3), n4 = nat(4), n5 = nat(5);
const l05 = lab(0.5), l1 = lab(1), l15 = lab(1.5), l2 = lab(2), l3 = lab(3);
const r1 = nat(1, "G", "VS1", "round"), r2 = nat(2, "G", "VS1", "round");
const p1 = nat(1, "G", "VS1", "pear");
const SAVE_09 = pctLess(n09.typical, n1.typical);
// heart vs round, worded from the data at both sizes the FAQ answer names
const HVR = n1.typical / r1.typical - 1, HVR2 = n2.typical / r2.typical - 1;
const side = (d: number) => (Math.abs(d) < 0.05 ? 0 : Math.sign(d));
const HVR_LEAD = side(HVR) !== side(HVR2) ? "It depends on the size, in the inventory we checked."
  : side(HVR) < 0 ? (Math.max(HVR, HVR2) < -0.1 ? "Yes." : "Yes, a little.")
  : side(HVR) === 0 ? "Not really, in the inventory we checked." : "No. In the inventory we checked, hearts cost more.";
const vs2 = nat(1, "G", "VS2"), si1 = nat(1, "G", "SI1"), h1 = nat(1, "H", "VS1"), hvs2 = nat(1, "H", "VS2"), d1 = nat(1, "D", "VS1"), dfl1 = nat(1, "D", "FL");
const labShare1 = Math.round((l1.typical / n1.typical) * 1000) / 10;
// "Is $600 a fair price for a 1 carat lab heart?" (a question people ask about lab diamonds), answered from the lab range
const FAIR = 600;
const FAIR_LEAD = FAIR > l1.high ? `It's on the high side for a G-VS1 heart.` : FAIR < l1.low ? `It's a low price for a G-VS1 heart, so check the grading report.` : `Yes, for a G-VS1 heart.`;
// how many ovals we found for every heart (natural listings checked), for "are heart shaped diamonds rare?"
const OVALS_PER_HEART = Math.round(NM.counts.oval / NAT_N), PEARS_PER_HEART = Math.round(NM.counts.pear / NAT_N);
// few natural hearts under half a carat: those prices are a rough guide
const SMALL_N = rowsFor("natural", "heart").filter((r) => r[1] < 0.5).length;

// biggest G-VS1 heart a budget buys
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
const heartRank1 = perShape1.findIndex(([sh]) => sh === "heart") + 1;

// round-number jumps; thin = few real stones just under the line, so that row is only a rough guide
const nearCount = (lo: number, hi: number) => rowsFor("natural", "heart").filter((r) => r[1] >= lo && r[1] < hi).length;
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

const TITLE = `Heart Diamond Price Calculator: ${ROUNDED} Real Heart Shaped Prices`;
const DESC = `Free heart diamond price calculator. Price any natural or lab heart shaped diamond by carat, color and clarity from ${ALL_N.toLocaleString("en-US")} real listings.`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: URL },
  openGraph: {
    title: TITLE, description: DESC, url: URL, type: "website", siteName: "Diamond Critics",
    images: [{ url: OG, width: 1500, height: 1000, alt: "Heart diamond price calculator with real natural and lab-grown heart shaped diamond prices" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

// ── FAQs (from the questions people ask on Google, Bing and Brave), shared by the page and the FAQPage schema ──
// urls: one link per dollar amount in the answer, in order (null = plain text, e.g. a budget)
const FAQS: { q: string; a: string; urls?: (string | null)[]; more?: { href: string; text: string } }[] = [
  { q: "How much is a 1 carat heart diamond?", a: `A natural 1 carat heart in G color and VS1 clarity costs about ${fmt(n1.typical)}. Most sell between ${fmt(n1.low)} and ${fmt(n1.high)}. A lab-grown one with the same grades costs about ${fmt(l1.typical)}.`, urls: [natUrl(1), natUrl(1), natUrl(1), labUrl(1)], more: { href: "/heart-shape-diamond", text: "heart shape diamond guide" } },
  { q: "How much is a half carat heart shaped diamond worth?", a: `About ${fmt(n05.typical)} for a natural G-VS1 at 0.5 carat. Most sell between ${fmt(n05.low)} and ${fmt(n05.high)}. ${hasLab(0.5) ? `Lab-grown costs about ${fmt(l05.typical)}.` : "Lab-grown hearts this small are rare, so we don't price them."}`, urls: [natUrl(0.5), natUrl(0.5), natUrl(0.5), ...(hasLab(0.5) ? [labUrl(0.5)] : [])] },
  { q: "How much is a 1.5 carat heart shaped diamond?", a: `About ${fmt(n15.typical)} for a natural G-VS1. Most sell between ${fmt(n15.low)} and ${fmt(n15.high)}. Lab-grown costs about ${fmt(l15.typical)}.`, urls: [natUrl(1.5), natUrl(1.5), natUrl(1.5), labUrl(1.5)] },
  { q: "How much is a 2 carat heart diamond?", a: `About ${fmt(n2.typical)} for a natural G-VS1. Most sell between ${fmt(n2.low)} and ${fmt(n2.high)}. Lab-grown costs about ${fmt(l2.typical)}.`, urls: [natUrl(2), natUrl(2), natUrl(2), labUrl(2)] },
  { q: "How much is a 3 carat heart shaped diamond?", a: `About ${fmt(n3.typical)} for a natural G-VS1. Most sell between ${fmt(n3.low)} and ${fmt(n3.high)}. Lab-grown costs about ${fmt(l3.typical)}.`, urls: [natUrl(3), natUrl(3), natUrl(3), labUrl(3)] },
  { q: "How much is a 4 carat heart diamond?", a: `About ${fmt(n4.typical)} for a natural G-VS1. Most sell between ${fmt(n4.low)} and ${fmt(n4.high)}.`, urls: [natUrl(4), natUrl(4), natUrl(4)] },
  { q: "How much is a 5 carat heart diamond?", a: `About ${fmt(n5.typical)} for a natural G-VS1. Most sell between ${fmt(n5.low)} and ${fmt(n5.high)}. Few natural hearts this big are for sale, so prices vary a lot.`, urls: [natUrl(5), natUrl(5), natUrl(5)] },
  { q: "How much is a 1 carat lab grown heart diamond?", a: `About ${fmt(l1.typical)} in G color and VS1 clarity. That's about ${labShare1}% of the natural price. A 2 carat lab heart costs about ${fmt(l2.typical)}, and a 3 carat about ${fmt(l3.typical)}.`, urls: [labUrl(1), labUrl(2), labUrl(3)] },
  { q: "Is $600 a fair price for a 1 carat lab grown heart diamond?", a: `${FAIR_LEAD} Most 1 carat G-VS1 lab hearts sell between ${fmt(l1.low)} and ${fmt(l1.high)}. Higher grades cost more, so check the color and clarity first.`, urls: [labUrl(1), labUrl(1)] },
  { q: "Are heart shaped diamonds cheaper than round?", a: `${HVR_LEAD} A 1 carat G-VS1 heart costs about ${fmt(n1.typical)}, ${vsWord(n1.typical, r1.typical)} a round at ${fmt(r1.typical)}. At 2 carats the heart runs ${vsWord(n2.typical, r2.typical)} the round.`, urls: [natUrl(1), natUrl(1, "G", "VS1", "round")], more: { href: "/round-diamond-vs-heart-shape", text: "round vs heart shape guide" } },
  { q: "Is a heart shaped diamond expensive?", a: `${heartRank1 <= 3 ? "Less than most shapes." : heartRank1 <= 7 ? "It's mid-priced." : "More than most shapes."} At 1 carat G-VS1, a heart costs about ${fmt(n1.typical)} and ranks ${heartRank1} of 10 shapes from cheapest. A pear costs ${fmt(p1.typical)} and a round ${fmt(r1.typical)}.`, urls: [natUrl(1), natUrl(1, "G", "VS1", "pear"), natUrl(1, "G", "VS1", "round")] },
  { q: "What is the cheapest diamond shape?", a: `In our natural data, ${SHAPE_NAME[cheapestShape1[0]].toLowerCase()} is the cheapest at 1 carat G-VS1, at about ${fmt(cheapestShape1[1])}. The priciest is ${SHAPE_NAME[priciestShape1[0]].toLowerCase()}, at about ${fmt(priciestShape1[1])}. Heart ranks ${heartRank1} of 10.`, urls: [natUrl(1, "G", "VS1", cheapestShape1[0]), natUrl(1, "G", "VS1", priciestShape1[0])] },
  { q: "Are heart shaped diamonds valuable?", a: "Yes, but price them by the 4Cs, not the shape. A heart sells for less than a round of the same grades. Expect resale to be lower too, because fewer people shop for hearts.", more: { href: "/diamond-resale-value-calculator", text: "diamond resale value calculator" } },
  { q: "Are heart shaped diamonds rare?", a: `They're less common than popular shapes. In the inventory we checked, we found about ${OVALS_PER_HEART} natural ovals and ${PEARS_PER_HEART} pears for every heart. You'll have fewer stones to choose from at each size.` },
  { q: "How big is a 1 carat heart diamond?", a: "About 6.3 x 6.3 mm face-up. That's close to a 1 carat round, which is about 6.4 mm across. A heart doesn't look much bigger for its weight." },
  { q: "What size heart diamond should I buy?", a: `We'd buy 0.70 carat or more. On smaller hearts, the lobes and cleft are hard to see. The shape can look like a blob. We also found only ${SMALL_N} natural hearts under 0.5 carat.` },
  { q: "How big is a $5,000 heart diamond?", a: `About ${ctTxt(B5.n)} natural, in G color and VS1 clarity. Choose lab-grown and $5,000 buys ${ctTxt(B5.l)}. Dropping to H color or VS2 clarity gets you a little more size.`, urls: [null] },
  { q: "How many carats is a $10,000 heart diamond?", a: `About ${ctTxt(B10.n)} natural, in G color and VS1 clarity. Lab-grown, $10,000 buys ${ctTxt(B10.l)}.`, urls: [null] },
  { q: "How big is a $20,000 heart diamond?", a: `About ${ctTxt(B20.n)} natural, in G color and VS1 clarity. Lab-grown, $20,000 buys ${ctTxt(B20.l)}. Most people spend far less on a lab stone and put the rest into the setting.`, urls: [null] },
  { q: "Can you get a 2 carat heart diamond for $5,000?", a: LAB2_UNDER_5K ? `Yes, if it's lab-grown. A 2 carat G-VS1 lab heart costs about ${fmt(l2.typical)}. A natural one costs about ${fmt(n2.typical)}, so $5,000 buys about ${ctTxt(B5.n)} natural.` : `Not in G-VS1. A 2 carat lab heart costs about ${fmt(l2.typical)} and a natural one about ${fmt(n2.typical)}.`, urls: [labUrl(2), natUrl(2), null] },
  { q: "What is the heart diamond price per carat?", a: `It climbs with size. A 1 carat G-VS1 heart costs about ${fmt(n1.typical)} per carat. At 2 carats it's about ${fmt(n2.typical / 2)} per carat, and at 3 carats about ${fmt(n3.typical / 3)}.`, urls: [natUrl(1), natUrl(2), natUrl(3)] },
  { q: "Does cut grade change the price of a heart diamond?", a: "Not in our data. Ideal, Very Good and Good hearts sell for about the same at the same size and grades. So judge the cut by eye: even lobes, a crisp cleft and a sharp point." },
  { q: "What clarity and color are best for a heart diamond?", a: `G color and VS2 clarity give the best value. A 1 carat G-VS2 costs about ${fmt(vs2.typical)}. Color can gather at the point and in the cleft. Stay at H or better in white gold.`, urls: [natUrl(1, "G", "VS2")] },
  { q: "How many facets does a heart diamond have?", a: "Usually 56 to 58. It's a brilliant cut, like a round, so it sparkles the same way." },
  { q: "How accurate is this heart diamond price calculator?", a: `We tested it on ${ACC.tested.toLocaleString("en-US")} natural hearts it never saw. The typical miss was ${(ACC.medianError * 100).toFixed(1)}%, and ${Math.round(ACC.within20 * 100)}% landed within 20% of the real price. Hearts vary more than most shapes, so use the range.` },
  { q: "Does the price include the ring setting?", a: "No. Every price here is for the loose diamond only. Add the cost of the setting on top." },
];

const STEPS = [
  { name: "Choose natural or lab-grown", text: "This is the biggest price driver. Lab-grown hearts cost a small fraction of natural ones." },
  { name: "Set the carat weight", text: "Use the slider or type the weight from the grading report." },
  { name: "Pick the color", text: "G or H looks white in most settings. Color shows first at the point and the cleft." },
  { name: "Pick the clarity", text: "Hearts hide small flaws well. VS2 is a smart value pick." },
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
      about: ["Heart diamond price", "Heart shaped diamond price", "Heart cut diamond price", "Heart shaped diamond", "Lab grown heart diamond price", "Diamond price calculator"],
    },
    {
      "@type": "WebApplication", "@id": `${URL}#tool`, name: "Heart Diamond Price Calculator",
      alternateName: ["Heart Shaped Diamond Price Calculator", "Heart Cut Diamond Price Calculator", "Heart Diamond Value Calculator", "Heart Diamond Cost Calculator"], url: URL,
      description: `Free calculator that prices natural and lab-grown heart shaped diamonds from ${ALL_N.toLocaleString("en-US")} real retail listings.`,
      applicationCategory: "FinanceApplication", operatingSystem: "Web Browser", browserRequirements: "Requires JavaScript",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      featureList: ["Heart diamond price by carat, color and clarity", "Natural and lab-grown heart prices", "Heart diamond price per carat", "Price quote checker", "Real heart diamonds near your pick", "Heart diamond price chart"],
      author: { "@id": author["@id"] }, publisher: { "@id": publisher["@id"] }, image: FEATURE,
      datePublished: "2026-12-20", dateModified: NM.newestPriceDate,
    },
    {
      "@type": "Dataset", "@id": `${URL}#data`, name: "Heart Shaped Diamond Retail Price Snapshot",
      description: `${NAT_N.toLocaleString("en-US")} natural and ${LAB_N.toLocaleString("en-US")} lab-grown heart shaped diamond retail listings with carat, color, clarity, cut, grading lab and price.`,
      creator: { "@id": publisher["@id"] }, url: URL, temporalCoverage: NM.newestPriceDate, isAccessibleForFree: true, license: "https://creativecommons.org/licenses/by/4.0/",
      variableMeasured: ["carat weight", "color", "clarity", "cut", "grading lab", "price (USD)"],
    },
    { "@type": "FAQPage", "@id": `${URL}#faq`, mainEntity: FAQS.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    { "@type": "HowTo", "@id": `${URL}#howto`, name: "How to Check a Heart Diamond Price", totalTime: "PT1M", step: STEPS.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.name, text: s.text, url: `${URL}#calculator` })) },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://diamondcritics.com" },
        { "@type": "ListItem", position: 2, name: "Calculators", item: "https://diamondcritics.com/calculators" },
        { "@type": "ListItem", position: 3, name: "Heart Diamond Price Calculator", item: URL },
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
  0.5: "Small for a heart. The lobes and cleft are hard to see at this size.",
  0.7: "Where the heart shape starts to read clearly. A good starting size.",
  0.9: `Looks almost like 1 carat and costs about ${SAVE_09}% less.`,
  1: "The most searched size. Prices step up right here.",
  1.2: "A little more presence than 1 carat for a modest step up.",
  1.5: "A clear heart on the hand. Popular for pendants and rings.",
  2: "Bold look. Check that both lobes match in the photo.",
  2.5: "Statement size. Fewer stones to choose from.",
  3: "Rare and pricey. Lab-grown saves the most here.",
  4: "Collector size. Each stone is priced almost one by one.",
  5: "Very rare. Expect a wide range between stones.",
} as Record<number, string>)[ct];

const COLOR_ROWS = ["D", "E", "F", "G", "H", "I", "J"];
const COLOR_NOTE: Record<string, string> = {
  D: "Top color. You pay for a grade you can't see once it's set.", E: "Still colorless. Hard to tell from D.", F: "Last colorless grade. Good in platinum.",
  G: "Our pick. Looks white in white gold or platinum.", H: "Great value. Most people can't tell it from G.", I: "A faint warmth can gather at the point. Fine in yellow gold.",
  J: "Warm tint shows at the point and cleft. Best in yellow or rose gold.",
};
const CLARITY_ROWS = ["FL", "IF", "VVS1", "VVS2", "VS1", "VS2", "SI1", "SI2"];
const CLARITY_NOTE: Record<string, string> = {
  FL: "Flawless. A rare luxury, not a must.", IF: "Same look as FL to the eye.", VVS1: "Spotless to the eye. Pay for it only if you want the grade.",
  VVS2: "Clean to the eye, even up close.", VS1: "Clean to the eye in nearly every heart.",
  VS2: "Our pick for hearts. The sparkle hides tiny flaws.", SI1: "Big saving. Many look clean, so check the photo.", SI2: "Flaws often show. Avoid any near the point or cleft.",
};
// a grade that costs the same as the grade above it gets that fact added to its note
const tieNote = (v: number, prevV: number | null, prevName: string) => (prevV !== null && Math.round(v) >= Math.round(prevV) ? ` Same price as ${prevName} in our data right now.` : "");
const LAB_SIZES = [1, 1.5, 2, 2.5, 3, 4, 5];

export default function HeartDiamondPriceCalculatorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <div style={{ background: "#141414", padding: "4rem 0 3.25rem" }}>
        <div style={{ maxWidth: "1180px", margin: "0 auto", padding: "0 2rem" }}>
          <nav aria-label="Breadcrumb" style={{ fontFamily: "var(--body)", fontSize: "0.7rem", color: "rgba(255,255,255,0.4)", marginBottom: "1.25rem" }}>
            <Link href="/" style={{ color: "rgba(255,255,255,0.4)" }}>Home</Link> / <Link href="/calculators" style={{ color: "rgba(255,255,255,0.4)" }}>Calculators</Link> / Heart Diamond Price Calculator
          </nav>
          <p style={{ fontFamily: "var(--body)", fontSize: "0.68rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "1rem" }}>
            {ALL_N.toLocaleString("en-US")} real heart listings · Updated {UPDATED}
          </p>
          <h1 style={{ fontFamily: "var(--heading)", fontWeight: 300, color: "#fff", fontSize: "clamp(2.2rem, 5vw, 4rem)", lineHeight: 1.05, letterSpacing: "-0.025em", maxWidth: "760px", marginBottom: "1.25rem" }}>
            Heart Diamond Price Calculator
            <span style={{ display: "block", fontSize: "0.42em", lineHeight: 1.3, color: "rgba(255,255,255,0.75)", marginTop: "0.6rem", letterSpacing: "0" }}>Heart shaped diamond prices, natural and lab-grown</span>
          </h1>
          <p style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "rgba(255,255,255,0.6)", lineHeight: 1.75, maxWidth: "620px", marginBottom: "2rem" }}>
            Our heart diamond price calculator shows what a heart shaped diamond should cost. Pick natural or lab-grown, then carat, color and clarity. You get the fair price range from {NAT_N.toLocaleString("en-US")} natural and {LAB_N.toLocaleString("en-US")} lab-grown hearts.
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
        <DiamondCalculator fixedShape="heart" />
      </div>

      <div style={{ background: "#fff", padding: "1rem 0 5rem" }}>
        <div style={prose}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/heart-diamond-price-calculator.jpg" alt="Heart shape diamond price calculator: a loose heart shaped diamond on a black background" width={1500} height={1000} loading="lazy" style={{ width: "100%", height: "auto", display: "block", marginBottom: "2.5rem" }} />

          <div style={{ background: "#fafaf8", border: "1px solid #e8e4dc", borderTop: "3px solid var(--gold)", padding: "1.5rem 1.75rem", marginBottom: "2.5rem" }}>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "0.5rem" }}>Quick answer</p>
            <ul style={{ fontFamily: "var(--body)", fontSize: "0.95rem", color: "#333", lineHeight: 1.75, paddingLeft: "1.25rem", margin: 0 }}>
              <li>A natural 1 carat G-VS1 heart costs about <P v={n1.typical} href={natUrl(1)} />. Lab-grown costs about <P v={l1.typical} href={labUrl(1)} />.</li>
              <li>A 2 carat costs about <P v={n2.typical} href={natUrl(2)} /> natural or <P v={l2.typical} href={labUrl(2)} /> lab-grown.</li>
              <li>In the inventory we checked, a 1 carat heart costs {vsWord(n1.typical, r1.typical)} a round.</li>
              <li>A 0.90 carat costs about <P v={n09.typical} href={natUrl(0.9)} />, {SAVE_09}% less than 1 carat. It looks almost the same size.</li>
              <li>VS2 clarity and G or H color give the best value. Buy 0.70 carat or more so the heart shape reads clearly.</li>
            </ul>
          </div>

          <h2 style={h2Style}>Heart Diamond Price Chart by Carat</h2>
          <p style={pStyle}>
            Here is the heart diamond price at every popular size. Prices are for G color and VS1 clarity. The range shows where most real stones sell. New to the shape? Start with our <Link href="/heart-shape-diamond" style={gold}>heart shape diamond guide</Link>.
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
            <strong>Verdict:</strong> The price per carat climbs fast with size. A 2 carat heart costs about {Math.round(n2.typical / n1.typical)} times a 1 carat, not 2 times. If size matters most, lab-grown gives you the most stone for the money.
          </p>
          <Quote>When I price a heart, I look at the two lobes first. If one side looks bigger in the photo, I skip it, whatever the grades say.</Quote>

          <h2 style={h2Style}>Lab Grown Heart Diamond Price</h2>
          <p style={pStyle}>
            Lab-grown hearts cost a small fraction of natural ones. The gap grows with size. Same grades below: G color, VS1 clarity.
          </p>
          <Table
            head={["Carat", "Lab-grown", "Natural", "Lab costs", "What this means"]}
            rows={LAB_SIZES.filter((ct) => hasLab(ct) && ct <= NAT_HI).map((ct) => {
              const l = lab(ct).typical, n = nat(ct).typical;
              return [`${ct} ct`, <P key="l" v={l} href={labUrl(ct)} />, <P key="n" v={n} href={natUrl(ct)} />, `${Math.round((l / n) * 1000) / 10}% of natural`,
                ct <= 1.5 ? "Lab-grown leaves room in the budget for a better setting." : ct <= 2.5 ? "A big lab heart costs less than a 1 carat natural one." : "Natural at this size is rare. Lab-grown is the practical route."];
            })}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> A 2 carat lab heart costs about <P v={l2.typical} href={labUrl(2)} />, while a natural one costs about <P v={n2.typical} href={natUrl(2)} />. Lab prices fall fast, so check the live listing. Our lab prices date from {monthYear(LM.newestPriceDate)}.
          </p>

          <h2 style={h2Style}>How Color Changes the Heart Diamond Price</h2>
          <p style={pStyle}>
            Hearts can show color at the point and in the cleft. Here is a 1 carat VS1 natural heart at each color grade.
          </p>
          <Table
            head={["Color", "1 ct price", "vs G", "What this means"]}
            rows={COLOR_ROWS.map((c, k) => { const v = nat(1, c).typical; const d = Math.round((v / n1.typical - 1) * 100); const prev = k > 0 ? nat(1, COLOR_ROWS[k - 1]).typical : null;
              return [c, <P key="p" v={v} href={natUrl(1, c)} />, c === "G" ? "—" : `${d > 0 ? "+" : ""}${d}%`, COLOR_NOTE[c] + tieNote(v, prev, k > 0 ? COLOR_ROWS[k - 1] : "")]; })}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> G is the best value. D costs about {pctMore(d1.typical, n1.typical)}% more, and you can&apos;t see that difference once it&apos;s set. H saves another {pctLess(h1.typical, n1.typical)}% and still looks white in most settings.
          </p>

          <h2 style={h2Style}>How Clarity Changes the Heart Diamond Price</h2>
          <p style={pStyle}>
            Hearts are brilliant cuts, so their sparkle hides small flaws. That makes clarity an easy place to save. Here is a 1 carat G natural heart at each clarity grade.
          </p>
          <Table
            head={["Clarity", "1 ct price", "vs VS1", "What this means"]}
            rows={CLARITY_ROWS.map((q, k) => { const v = nat(1, "G", q).typical; const d = Math.round((v / n1.typical - 1) * 100); const prev = k > 0 ? nat(1, "G", CLARITY_ROWS[k - 1]).typical : null;
              return [q, <P key="p" v={v} href={natUrl(1, "G", q)} />, q === "VS1" ? "—" : `${d > 0 ? "+" : ""}${d}%`, CLARITY_NOTE[q] + tieNote(v, prev, k > 0 ? CLARITY_ROWS[k - 1] : "")]; })}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> VS2 saves {pctLess(vs2.typical, n1.typical)}% over VS1 and looks the same in most hearts. SI1 saves {pctLess(si1.typical, n1.typical)}%, but skip any stone with a flaw near the point or cleft. An H-VS2 at <P v={hvs2.typical} href={natUrl(1, "H", "VS2")} /> is the value sweet spot.
          </p>
          <Quote>I&apos;d buy a VS2 heart before a VS1 almost every time. The places I check hard are the point and the cleft. A flaw there is the first thing you notice.</Quote>

          <h2 style={h2Style}>Heart vs Round vs Pear: Price Side by Side</h2>
          <p style={pStyle}>
            Same grades below: G color, VS1 clarity, natural. See our <Link href="/round-diamond-vs-heart-shape" style={gold}>round vs heart shape guide</Link> for how they look side by side.
          </p>
          <Table
            head={["Carat", "Heart", "Round", "Pear", "Oval", "What this means"]}
            rows={SHAPE_SIZES.map((ct) => {
              const h = nat(ct).typical, r = nat(ct, "G", "VS1", "round").typical, p = nat(ct, "G", "VS1", "pear").typical, o = nat(ct, "G", "VS1", "oval").typical;
              return [`${ct} ct`, <P key="h" v={h} href={natUrl(ct)} />, <P key="r" v={r} href={natUrl(ct, "G", "VS1", "round")} />, <P key="p" v={p} href={natUrl(ct, "G", "VS1", "pear")} />, <P key="o" v={o} href={natUrl(ct, "G", "VS1", "oval")} />,
                `Heart costs ${vsWord(h, r)} round here.`];
            })}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> At 1 carat, a heart costs {vsWord(n1.typical, r1.typical)} a round and {vsWord(n1.typical, p1.typical)} a pear. {side(HVR) < 0 ? "If you love the shape, you also get a lower price than a round." : "Buy a heart for its meaning and its look, not to save money."}
          </p>

          <h2 style={h2Style}>What Your Budget Buys in a Heart Diamond</h2>
          <p style={pStyle}>
            Here is the biggest G-VS1 heart each budget buys. Natural and lab-grown are side by side.
          </p>
          <Table
            head={["Budget", "Natural", "Lab-grown", "What this means"]}
            rows={BUDGETS.map(({ b, n, l }) => [
              fmt(b), n.ct ? <a key="n" href={natUrl(n.ct)} {...aff}>{ctTxt(n)}</a> : ctTxt(n), l.ct ? <a key="l" href={labUrl(l.ct)} {...aff}>{ctTxt(l)}</a> : ctTxt(l),
              n.ct < 0.95 ? "Natural stays just under 1 carat. Lab-grown goes much bigger." : n.ct < 1.3 ? "Natural stays near 1 carat. Lab-grown goes much bigger." : `Natural reaches about ${n.ct.toFixed(1)} carats. Check that both lobes match.`,
            ])}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> Under $10,000, lab-grown gives you a much bigger heart. Want natural? Stay just under 1, 1.5 or 2 carats to stretch your budget.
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

          <h2 style={h2Style}>Real Heart Diamonds We Checked</h2>
          <p style={pStyle}>
            These are real listings from our price checks. Each one sits close to the typical price for its size and grade. Prices change daily, so check the live listing.
          </p>
          <Table
            head={["Size", "Natural listing", "Lab-grown listing"]}
            rows={EX_SIZES.filter((k) => inR(natEx[`heart:${k}`], "natural", "heart") || inR(labEx[`heart:${k}`], "lab", "heart")).map((k) => [`${k} ct`, <Stone key="n" s={inR(natEx[`heart:${k}`], "natural", "heart")} />, <Stone key="l" s={inR(labEx[`heart:${k}`], "lab", "heart")} />])}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> Real prices track the calculator closely. Use it to spot a stone priced too high before you buy. Then verify the grading report at <a href="https://www.gia.edu/report-check-landing" target="_blank" rel="noopener noreferrer" style={gold}>GIA Report Check</a> or <a href="https://www.igi.org/" target="_blank" rel="noopener noreferrer" style={gold}>IGI</a>.
          </p>
          <Quote>For a natural heart, I&apos;d buy GIA-graded. For lab-grown, an IGI report is fine. Then I&apos;d set it with a V-prong at the point to protect it.</Quote>

          <h2 style={h2Style}>How to Use the Heart Diamond Price Calculator</h2>
          <ol style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            {STEPS.map((s) => <li key={s.name} style={{ marginBottom: "0.4rem" }}><strong>{s.name}.</strong> {s.text}</li>)}
          </ol>

          <h2 style={h2Style}>How We Built It</h2>
          <p style={pStyle}>
            We checked {NAT_N.toLocaleString("en-US")} natural hearts and {LAB_N.toLocaleString("en-US")} lab-grown ones{UPDATED === monthYear(LM.newestPriceDate) ? ` in ${UPDATED}` : ""}. All are certified, most by <a href="https://www.gia.edu/" target="_blank" rel="noopener noreferrer" style={gold}>GIA</a> or <a href="https://www.igi.org/" target="_blank" rel="noopener noreferrer" style={gold}>IGI</a>. The model learns what each color and clarity grade adds. Then it reads the price for your size from real stones near that size.
          </p>
          <p style={pStyle}>
            We tested it on {ACC.tested.toLocaleString("en-US")} natural hearts it never saw. The typical miss was {(ACC.medianError * 100).toFixed(1)}%. About {Math.round(ACC.coverageP10P90 * 100)}% of real prices landed inside the range the calculator shows. Hearts vary more than most shapes. One reason: cutters shape the lobes and cleft differently.
          </p>
          <p style={pStyle}>
            We collected every natural heart above $2,000 and a sample of cheaper ones. Hearts under {NAT_LO < 0.5 ? "half a carat" : `${NAT_LO.toFixed(2)} carat`} are rare in our data, so treat small sizes as a rough guide. A 1 carat D-FL, for example, runs about <P v={dfl1.typical} href={natUrl(1, "D", "FL")} />.
          </p>
          <p style={pStyle}>
            Pricing another shape? Use the <Link href="/diamond-price-calculator" style={gold}>diamond price calculator</Link>. For a round brilliant, use the <Link href="/round-diamond-price-calculator" style={gold}>round diamond price calculator</Link>. We also have a <Link href="/pear-diamond-price-calculator" style={gold}>pear diamond price calculator</Link> and an <Link href="/oval-diamond-price-calculator" style={gold}>oval diamond price calculator</Link>. <Link href="/cushion-cut-diamond-price-calculator" style={gold}>Cushion cut</Link> and <Link href="/emerald-cut-diamond-price-calculator" style={gold}>emerald cut</Link> diamonds have their own calculators too. So do <Link href="/princess-cut-diamond-price-calculator" style={gold}>princess cut</Link> and <Link href="/radiant-cut-diamond-price-calculator" style={gold}>radiant cut</Link> diamonds. For lab-grown only, try the <Link href="/lab-diamond-price-calculator" style={gold}>lab diamond price calculator</Link>. For a square step cut, use the <Link href="/asscher-cut-diamond-price-calculator" style={gold}>asscher cut diamond price calculator</Link>. For a long, pointed shape, use the <Link href="/marquise-diamond-price-calculator" style={gold}>marquise diamond price calculator</Link>.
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
            <Link href="/about-farzana" style={gold}>Farzana Hasan, diamond expert</Link>, recommends a G or H color VS2 heart of 0.70 carat or more. Check that the two lobes match and the cleft is crisp. A natural 1.5 carat G-VS1 costs about <P v={n15.typical} href={natUrl(1.5)} />. If size matters more than origin, lab-grown gives you far more stone per dollar.
          </p>

          <h2 style={h2Style}>See Also</h2>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            <li><Link href="/heart-shape-diamond" style={gold}>Heart shape diamond guide</Link></li>
            <li><Link href="/round-diamond-vs-heart-shape" style={gold}>Round diamond vs heart shape</Link></li>
            <li><Link href="/pear-diamond-price-calculator" style={gold}>Pear diamond price calculator</Link></li>
            <li><Link href="/lab-diamond-price-calculator" style={gold}>Lab diamond price calculator</Link></li>
            <li><Link href="/diamond-resale-value-calculator" style={gold}>Diamond resale value calculator</Link></li>
            <li><Link href="/diamond-price-calculator" style={gold}>Diamond price calculator</Link></li>
            <li><Link href="/calculators" style={gold}>All diamond and gemstone calculators</Link></li>
          </ul>
        </div>
      </div>
    </>
  );
}
