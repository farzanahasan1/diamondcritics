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

// Every number on this page comes from the natural and lab models, so it updates on each rebuild.
// "cushion" = Cushion Modified Brilliant (most stones); "cushion-brilliant" = Cushion Brilliant, priced on its own.
// Sentences that compare two prices are worded from the numbers too, so they stay true after a rebuild.
const URL = "https://diamondcritics.com/cushion-cut-diamond-price-calculator";
const FEATURE = "https://diamondcritics.com/images/cushion-cut-diamond-price-calculator.jpg";
const OG = "https://diamondcritics.com/images/og/cushion-cut-diamond-price-calculator.jpg";
const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const NAT_MOD = NM.counts.cushion, NAT_BRI = NM.counts["cushion-brilliant"], LAB_MOD = LM.counts.cushion, LAB_BRI = LM.counts["cushion-brilliant"];
const NAT_N = NAT_MOD + NAT_BRI, LAB_N = LAB_MOD + LAB_BRI, ALL_N = NAT_N + LAB_N;
const ROUNDED = `${(Math.floor(ALL_N / 1000) * 1000).toLocaleString("en-US")}+`;
const UPDATED = monthYear(NM.newestPriceDate);
type Acc = { tested: number; medianError: number; within20: number; coverageP10P90: number };
const ACC = (NM.accuracy as unknown as { byShape: Record<string, Acc> }).byShape.cushion;

// ── prices ──
const BRI = "cushion-brilliant";
const nat = (ct: number, color = "G", clarity = "VS1", shape = "cushion") => priceAny({ origin: "natural", shape, carat: ct, color, clarity });
const lab = (ct: number, color = "G", clarity = "VS1", shape = "cushion") => priceAny({ origin: "lab", shape, carat: ct, color, clarity });
const [LAB_LO, LAB_HI] = labCaratRange(LM, "cushion");
const [, NAT_HI] = labCaratRange(NM, "cushion");
const [BRI_LO] = labCaratRange(NM, BRI);
const hasLab = (ct: number) => ct >= Math.max(0.7, LAB_LO) && ct <= LAB_HI;
const briFresh = (ct: number) => freshNat({ origin: "natural", shape: BRI, carat: ct, color: "G", clarity: "VS1" });
const labFresh = (ct: number, shape: string) => freshLab({ origin: "lab", shape, carat: ct, color: "G", clarity: "VS1" });
// Same link logic as the calculator's main button: a price window when enough real stones fit it, and never an empty page.
const natUrl = (ct: number, color = "G", clarity = "VS1", shape = "cushion") => {
  const i = { origin: "natural" as const, shape, carat: ct, color, clarity };
  if (!freshNat(i)) return blueNileSearchUrl(i);
  const e = priceAny(i);
  return blueNileSearchUrl(i, linkPlan(NM, rowsFor("natural", shape), i, e.low, e.high, 0.85, "GIA"));
};
const labUrl = (ct: number, color = "G", clarity = "VS1", shape = "cushion") => {
  const i = { origin: "lab" as const, shape, carat: ct, color, clarity };
  if (!freshLab(i)) return blueNileSearchUrl(i);
  const e = priceAny(i);
  return blueNileSearchUrl(i, linkPlan(LM, rowsFor("lab", shape), i, e.low, e.high, 0.6));
};
const pctLess = (a: number, b: number) => Math.round((1 - a / b) * 100);
const pctMore = (a: number, b: number) => Math.round((a / b - 1) * 100);
// "about the same as" / "12% less than" / "8% more than", from two prices
const vsWord = (a: number, b: number) => {
  const d = a / b - 1;
  return Math.abs(d) < 0.05 ? "about the same as" : d < 0 ? `${Math.round(-d * 100)}% less than` : `${Math.round(d * 100)}% more than`;
};

const n09 = nat(0.9), n1 = nat(1), n15 = nat(1.5), n2 = nat(2), n3 = nat(3), n5 = nat(5);
const b1 = nat(1, "G", "VS1", BRI);
const l1 = lab(1), l15 = lab(1.5), l2 = lab(2), l3 = lab(3), lb1 = lab(1, "G", "VS1", BRI);
const r1 = nat(1, "G", "VS1", "round"), o1 = nat(1, "G", "VS1", "oval"), rad1 = nat(1, "G", "VS1", "radiant");
const SAVE_09 = pctLess(n09.typical, n1.typical);
const vs2 = nat(1, "G", "VS2"), si1 = nat(1, "G", "SI1"), h1 = nat(1, "H", "VS1"), hvs2 = nat(1, "H", "VS2"), d1 = nat(1, "D", "VS1"), dfl1 = nat(1, "D", "FL");
const labShare1 = Math.round((l1.typical / n1.typical) * 1000) / 10;
// cushion vs round at 1 carat, worded from the data
const CVR = n1.typical / r1.typical - 1;
const CVR_LEAD = CVR < -0.1 ? "Yes." : CVR < -0.05 ? "Yes, a little." : CVR <= 0.05 ? "Not really, in the inventory we checked." : "No. In the inventory we checked, cushions cost more.";
// how wide the usual range is for a 1 carat G-VS1 modified cushion (high end vs low end)
const SPREAD1 = pctMore(n1.high, n1.low);

// biggest G-VS1 modified cushion a budget buys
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
const B5 = BUDGETS.find((x) => x.b === 5000)!, B10 = BUDGETS.find((x) => x.b === 10000)!;
const ctTxt = (x: { ct: number; capped: boolean }) => (x.ct === 0 ? "under 0.5 ct" : x.capped ? `${x.ct.toFixed(1)}+ ct` : `${x.ct.toFixed(2)} ct`);
const LAB2_UNDER_5K = l2.typical <= 5000;

// shape comparison (G-VS1 natural)
const SHAPE_SIZES = [1, 1.5, 2, 3];

// round-number jumps
// thin = few real stones just under the line (e.g. ~2.9 ct, where prices pass $15,000 and our data is a light sample)
const nearCount = (lo: number, hi: number) => rowsFor("natural", "cushion").filter((r) => r[1] >= lo && r[1] < hi).length;
const JUMPS = [[0.9, 1], [1.4, 1.5], [1.9, 2], [2.9, 3]].map(([a, b]) => ({ a, b, pa: nat(a).typical, pb: nat(b).typical, thin: nearCount(a * 0.97, b) < 20 || nearCount(b, b * 1.03) < 20 }));
const BIG_JUMP = [...JUMPS].filter((j) => !j.thin).sort((x, y) => (1 - x.pa / x.pb) - (1 - y.pa / y.pb)).pop()!;

// real listings (closest real stone to the model's middle price at each size)
const natEx = (NM.facts as unknown as { examples: Record<string, LabStone> }).examples;
const labEx = (LM.facts as unknown as { examples: Record<string, LabStone> }).examples;
const EX_SIZES = ["1", "1.5", "2", "3", "4", "5"];
// a real listing is shown only when its price sits inside the calculator's range for its own grades ("close to the typical price")
const inR = (s: LabStone | undefined, origin: "natural" | "lab", shape: string) => {
  if (!s) return null;
  const e = priceAny({ origin, shape, carat: s[2], color: s[3], clarity: s[4] });
  return s[6] >= e.low && s[6] <= e.high ? s : null;
};

const TITLE = `Cushion Cut Diamond Price Calculator: ${ROUNDED} Real Cushions`;
const DESC = `Free cushion cut diamond price calculator. Price natural or lab cushions, modified or brilliant, by carat, color and clarity from ${ALL_N.toLocaleString("en-US")} listings.`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: URL },
  openGraph: {
    title: TITLE, description: DESC, url: URL, type: "website", siteName: "Diamond Critics",
    images: [{ url: OG, width: 1500, height: 1000, alt: "Cushion cut diamond price calculator with real natural and lab-grown cushion prices" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

// ── FAQs (from the questions people ask on Google and Bing), shared by the page and the FAQPage schema ──
// urls: one link per dollar amount in the answer, in order (null = plain text, e.g. a budget)
const FAQS: { q: string; a: string; urls?: (string | null)[]; more?: { href: string; text: string } }[] = [
  { q: "How much is a 1 carat cushion cut diamond?", a: `A natural 1 carat cushion modified brilliant in G color and VS1 clarity costs about ${fmt(n1.typical)}. Most sell between ${fmt(n1.low)} and ${fmt(n1.high)}. A lab-grown one costs about ${fmt(l1.typical)}.`, urls: [natUrl(1), natUrl(1), natUrl(1), labUrl(1)], more: { href: "/1-carat-cushion-cut-diamond-ring", text: "1 carat cushion cut diamond ring guide" } },
  { q: "How much is a 1.5 carat cushion cut diamond?", a: `About ${fmt(n15.typical)} for a natural G-VS1 cushion modified. Most sell between ${fmt(n15.low)} and ${fmt(n15.high)}. Lab-grown costs about ${fmt(l15.typical)}.`, urls: [natUrl(1.5), natUrl(1.5), natUrl(1.5), labUrl(1.5)], more: { href: "/1-5-carat-cushion-cut-diamond-ring", text: "1.5 carat cushion cut diamond ring guide" } },
  { q: "How much is a 2 carat cushion cut diamond?", a: `About ${fmt(n2.typical)} for a natural G-VS1 cushion modified. Most sell between ${fmt(n2.low)} and ${fmt(n2.high)}. Lab-grown costs about ${fmt(l2.typical)}.`, urls: [natUrl(2), natUrl(2), natUrl(2), labUrl(2)], more: { href: "/2-carat-cushion-cut-diamond-ring", text: "2 carat cushion cut diamond ring guide" } },
  { q: "How much is a 3 carat cushion cut diamond?", a: `About ${fmt(n3.typical)} for a natural G-VS1 cushion modified. Most sell between ${fmt(n3.low)} and ${fmt(n3.high)}. Lab-grown costs about ${fmt(l3.typical)}.`, urls: [natUrl(3), natUrl(3), natUrl(3), labUrl(3)], more: { href: "/3-carat-cushion-cut-diamond-ring", text: "3 carat cushion cut diamond ring guide" } },
  { q: "How much is a 5 carat cushion cut diamond?", a: `About ${fmt(n5.typical)} for a natural G-VS1 cushion modified. Most sell between ${fmt(n5.low)} and ${fmt(n5.high)}. Stones this big are rare, so compare several.`, urls: [natUrl(5), natUrl(5), natUrl(5)], more: { href: "/5-carat-cushion-cut-diamond-ring", text: "5 carat cushion cut diamond ring guide" } },
  { q: "How much is a lab grown cushion cut diamond?", a: `A lab-grown 1 carat G-VS1 cushion costs about ${fmt(l1.typical)}. That's about ${labShare1}% of the natural price. A 2 carat lab cushion costs about ${fmt(l2.typical)}, and a 3 carat about ${fmt(l3.typical)}.`, urls: [labUrl(1), labUrl(2), labUrl(3)], more: { href: "/lab-grown-cushion-cut-diamond", text: "lab grown cushion cut diamond guide" } },
  { q: "Are cushion cut diamonds cheaper than round?", a: `${CVR_LEAD} A natural 1 carat G-VS1 cushion modified costs about ${fmt(n1.typical)}, ${vsWord(n1.typical, r1.typical)} a round at ${fmt(r1.typical)}. A cushion brilliant costs about ${fmt(b1.typical)}, ${vsWord(b1.typical, r1.typical)} the round.`, urls: [natUrl(1), natUrl(1, "G", "VS1", "round"), natUrl(1, "G", "VS1", BRI)], more: { href: "/cushion-cut-vs-round-diamond", text: "cushion vs round diamond guide" } },
  { q: "Why are cushion cut diamonds cheaper?", a: CVR < -0.05
    ? `Cutters keep more of the rough crystal when they cut a cushion, so less is wasted. Demand is also lower than for round or oval. In our data, a 1 carat G-VS1 cushion modified costs ${vsWord(n1.typical, r1.typical)} a round. A cushion brilliant isn't cheaper: it costs ${vsWord(b1.typical, r1.typical)} the round.`
    : `In the inventory we checked, they aren't much cheaper right now. A 1 carat G-VS1 cushion modified costs ${vsWord(n1.typical, r1.typical)} a round.`, urls: [] },
  { q: "What is the difference between cushion modified brilliant and cushion brilliant?", a: `They have different facets under the table. A cushion brilliant shows bigger, chunky flashes. A modified one has extra facets that can give a "crushed ice" look. At 1 carat G-VS1, a natural cushion brilliant costs about ${fmt(b1.typical)}. A modified one costs about ${fmt(n1.typical)}.`, urls: [natUrl(1, "G", "VS1", BRI), natUrl(1)] },
  { q: "Is cushion modified brilliant the same as crushed ice?", a: "Not always. Many modified cushions have a crushed ice look, but some show chunky flashes like a brilliant. The grading report won't tell you, so judge the photo or video." },
  { q: "Is a cushion modified brilliant a good choice?", a: `Yes, if you like the look. It's the most common cushion and the best value. At 1 carat G-VS1 it costs about ${fmt(n1.typical)}, ${vsWord(n1.typical, b1.typical)} a cushion brilliant.`, urls: [natUrl(1), natUrl(1, "G", "VS1", BRI)] },
  { q: "How big is a 2 carat cushion diamond?", a: "A square 2 carat cushion measures about 7 to 7.5 mm across. An elongated one is longer and narrower. Size on the hand also depends on the depth.", more: { href: "/square-cushion-cut-diamond", text: "square cushion cut diamond guide" } },
  { q: "How big is a $5,000 cushion cut diamond?", a: `About ${ctTxt(B5.n)} natural, in G color and VS1 clarity. Choose lab-grown and $5,000 buys ${ctTxt(B5.l)}. Dropping to H color or VS2 clarity gets you a little more size.`, urls: [null] },
  { q: "How many carats is a $10,000 cushion cut diamond?", a: `About ${ctTxt(B10.n)} natural, in G color and VS1 clarity. Lab-grown, $10,000 buys ${ctTxt(B10.l)}.`, urls: [null] },
  { q: "Can you get a 2 carat cushion diamond for $5,000?", a: LAB2_UNDER_5K ? `Yes, if it's lab-grown. A 2 carat G-VS1 lab cushion costs about ${fmt(l2.typical)}. A natural one costs about ${fmt(n2.typical)}, so $5,000 buys about ${ctTxt(B5.n)} natural.` : `Not in G-VS1. A 2 carat lab cushion costs about ${fmt(l2.typical)} and a natural one about ${fmt(n2.typical)}.`, urls: [labUrl(2), natUrl(2), null] },
  { q: "What is the cushion cut diamond price per carat?", a: `It climbs with size. A 1 carat G-VS1 cushion modified costs about ${fmt(n1.typical)} per carat. At 2 carats it's about ${fmt(n2.typical / 2)} per carat, and at 3 carats about ${fmt(n3.typical / 3)}.`, urls: [natUrl(1), natUrl(2), natUrl(3)] },
  { q: "What clarity is best for a cushion cut diamond?", a: `VS2 for a modified cushion. Its many facets hide small flaws. A 1 carat G-VS2 costs about ${fmt(vs2.typical)}. For a chunky cushion brilliant, we'd stay at VS1.`, urls: [natUrl(1, "G", "VS2")], more: { href: "/vs2-cushion-diamond", text: "VS2 cushion diamond guide" } },
  { q: "Is cushion cut or round better?", a: `Neither is better. Round has the most sparkle. Cushion has softer corners and a vintage feel. A 1 carat G-VS1 cushion modified costs ${vsWord(n1.typical, r1.typical)} a round. Pick the look you love.` },
  { q: "Why not buy a cushion cut diamond?", a: `Two reasons. Cushions vary a lot in shape and look, so you must check every photo. Their prices vary too: a 1 carat G-VS1 can sell from ${fmt(n1.low)} to ${fmt(n1.high)}.`, urls: [natUrl(1), natUrl(1)] },
  { q: "How accurate is this cushion cut diamond price calculator?", a: `We tested it on ${ACC.tested.toLocaleString("en-US")} natural cushions it never saw. The typical miss was ${(ACC.medianError * 100).toFixed(1)}%. Cushions vary more than other shapes, so the range matters more than the middle price.` },
  { q: "Does the price include the ring setting?", a: "No. Every price here is for the loose diamond only. Add the cost of the setting on top." },
];

const STEPS = [
  { name: "Choose natural or lab-grown", text: "This is the biggest price driver. Lab-grown cushions cost a small fraction of natural ones." },
  { name: "Choose the cushion type", text: "Check the shape line on the grading report: cushion modified brilliant or cushion brilliant." },
  { name: "Set the carat weight", text: "Use the slider or type the weight from the grading report." },
  { name: "Pick the color", text: "G or H looks white in most settings and costs less than D to F." },
  { name: "Pick the clarity", text: "Modified cushions hide small flaws well. VS2 is a smart value pick." },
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
      datePublished: "2026-12-19", dateModified: NM.newestPriceDate, inLanguage: "en-US", mainEntity: { "@id": `${URL}#tool` },
    },
    {
      "@type": "Article", "@id": `${URL}#article`, headline: TITLE, description: DESC, image: FEATURE,
      author: { "@id": author["@id"] }, publisher: { "@id": publisher["@id"] },
      datePublished: "2026-12-19", dateModified: NM.newestPriceDate, mainEntityOfPage: { "@id": `${URL}#page` },
      about: ["Cushion cut diamond", "Cushion cut diamond price", "Cushion diamond price", "Cushion modified brilliant", "Lab grown cushion cut diamond price", "Diamond price calculator"],
    },
    {
      "@type": "WebApplication", "@id": `${URL}#tool`, name: "Cushion Cut Diamond Price Calculator",
      alternateName: ["Cushion Diamond Price Calculator", "Cushion Cut Diamond Cost Calculator", "Cushion Cut Diamond Value Calculator"], url: URL,
      description: `Free calculator that prices natural and lab-grown cushion cut diamonds, modified and brilliant, from ${ALL_N.toLocaleString("en-US")} real retail listings.`,
      applicationCategory: "FinanceApplication", operatingSystem: "Web Browser", browserRequirements: "Requires JavaScript",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      featureList: ["Cushion cut diamond price by carat, color and clarity", "Cushion modified brilliant vs cushion brilliant prices", "Natural and lab-grown cushion prices", "Cushion cut diamond price per carat", "Price quote checker", "Real cushion cut diamonds near your pick", "Cushion cut diamond price chart"],
      author: { "@id": author["@id"] }, publisher: { "@id": publisher["@id"] }, image: FEATURE,
      datePublished: "2026-12-19", dateModified: NM.newestPriceDate,
    },
    {
      "@type": "Dataset", "@id": `${URL}#data`, name: "Cushion Cut Diamond Retail Price Snapshot",
      description: `${NAT_N.toLocaleString("en-US")} natural and ${LAB_N.toLocaleString("en-US")} lab-grown cushion cut diamond retail listings (modified and brilliant) with carat, color, clarity, cut, grading lab and price.`,
      creator: { "@id": publisher["@id"] }, url: URL, temporalCoverage: NM.newestPriceDate, isAccessibleForFree: true, license: "https://creativecommons.org/licenses/by/4.0/",
      variableMeasured: ["carat weight", "color", "clarity", "cut", "cushion type", "grading lab", "price (USD)"],
    },
    { "@type": "FAQPage", "@id": `${URL}#faq`, mainEntity: FAQS.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    { "@type": "HowTo", "@id": `${URL}#howto`, name: "How to Check a Cushion Cut Diamond Price", totalTime: "PT1M", step: STEPS.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.name, text: s.text, url: `${URL}#calculator` })) },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://diamondcritics.com" },
        { "@type": "ListItem", position: 2, name: "Calculators", item: "https://diamondcritics.com/calculators" },
        { "@type": "ListItem", position: 3, name: "Cushion Cut Diamond Price Calculator", item: URL },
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
  0.5: "Petite and affordable. Few listings, so the range is wide.",
  0.7: "A sweet spot for a delicate ring on a budget.",
  0.9: `Looks almost like 1 carat and costs about ${SAVE_09}% less.`,
  1: "The most searched size. Prices step up right here.",
  1.2: "A little more presence than 1 carat for a modest step up.",
  1.5: "Very popular for engagement rings. A clear jump in size on the hand.",
  2: "Bold look. Check the photo for an even, bright face.",
  2.5: "Statement size. Shapes vary a lot, so compare a few.",
  3: "Rare and pricey. Lab-grown saves the most here.",
  4: "Collector size. Each stone is priced almost one by one.",
  5: "Very rare. Expect a wide range between stones.",
} as Record<number, string>)[ct];

const COLOR_ROWS = ["D", "E", "F", "G", "H", "I", "J"];
const COLOR_NOTE: Record<string, string> = {
  D: "Top color. You pay for a grade you can't see once it's set.", E: "Still colorless. Hard to tell from D.", F: "Last colorless grade. Good in platinum.",
  G: "Our pick. Looks white in white gold or platinum.", H: "Great value. Most people can't tell it from G.", I: "Cushions hold color in the corners. Fine in yellow gold.",
  J: "Warm tint shows. Best in yellow or rose gold.",
};
const CLARITY_ROWS = ["FL", "IF", "VVS1", "VVS2", "VS1", "VS2", "SI1", "SI2"];
const CLARITY_NOTE: Record<string, string> = {
  FL: "Flawless. A rare luxury, not a must.", IF: "Same look as FL to the eye.", VVS1: "Spotless to the eye. Pay for it only if you want the grade.",
  VVS2: "Clean to the eye, even up close.", VS1: "Clean to the eye in nearly every cushion.",
  VS2: "Our pick for modified cushions. The facets hide tiny flaws.", SI1: "Big saving. Many look clean, so check the photo.", SI2: "Flaws often show. Buy only with a clear photo.",
};
// a grade that costs the same as the grade above it gets that fact added to its note
const tieNote = (v: number, prevV: number | null, prevName: string) => (prevV !== null && Math.round(v) >= Math.round(prevV) ? ` Same price as ${prevName} in our data right now.` : "");
const TYPE_SIZES = [0.7, 1, 1.5, 2, 3, 4];
const LAB_SIZES = [1, 1.5, 2, 2.5, 3, 4, 5];

export default function CushionCutDiamondPriceCalculatorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <div style={{ background: "#141414", padding: "4rem 0 3.25rem" }}>
        <div style={{ maxWidth: "1180px", margin: "0 auto", padding: "0 2rem" }}>
          <nav aria-label="Breadcrumb" style={{ fontFamily: "var(--body)", fontSize: "0.7rem", color: "rgba(255,255,255,0.4)", marginBottom: "1.25rem" }}>
            <Link href="/" style={{ color: "rgba(255,255,255,0.4)" }}>Home</Link> / <Link href="/calculators" style={{ color: "rgba(255,255,255,0.4)" }}>Calculators</Link> / Cushion Cut Diamond Price Calculator
          </nav>
          <p style={{ fontFamily: "var(--body)", fontSize: "0.68rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "1rem" }}>
            {ALL_N.toLocaleString("en-US")} real cushion listings · Updated {UPDATED}
          </p>
          <h1 style={{ fontFamily: "var(--heading)", fontWeight: 300, color: "#fff", fontSize: "clamp(2.2rem, 5vw, 4rem)", lineHeight: 1.05, letterSpacing: "-0.025em", maxWidth: "760px", marginBottom: "1.25rem" }}>
            Cushion Cut Diamond Price Calculator
            <span style={{ display: "block", fontSize: "0.42em", lineHeight: 1.3, color: "rgba(255,255,255,0.75)", marginTop: "0.6rem", letterSpacing: "0" }}>Cushion diamond prices, natural and lab-grown, modified and brilliant</span>
          </h1>
          <p style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "rgba(255,255,255,0.6)", lineHeight: 1.75, maxWidth: "620px", marginBottom: "2rem" }}>
            Our cushion cut diamond price calculator shows the fair cushion diamond price for any stone. Pick natural or lab-grown, the cushion type, then carat, color and clarity. You get the fair price range from {NAT_N.toLocaleString("en-US")} natural and {LAB_N.toLocaleString("en-US")} lab-grown cushions.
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
        <DiamondCalculator fixedShape="cushion" />
      </div>

      <div style={{ background: "#fff", padding: "1rem 0 5rem" }}>
        <div style={prose}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/cushion-cut-diamond-price-calculator.jpg" alt="Cushion cut diamond price calculator: a cushion cut diamond halo ring on textured paper" width={1500} height={1000} loading="lazy" style={{ width: "100%", height: "auto", display: "block", marginBottom: "2.5rem" }} />

          <div style={{ background: "#fafaf8", border: "1px solid #e8e4dc", borderTop: "3px solid var(--gold)", padding: "1.5rem 1.75rem", marginBottom: "2.5rem" }}>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "0.5rem" }}>Quick answer</p>
            <ul style={{ fontFamily: "var(--body)", fontSize: "0.95rem", color: "#333", lineHeight: 1.75, paddingLeft: "1.25rem", margin: 0 }}>
              <li>A natural 1 carat G-VS1 cushion modified brilliant costs about <P v={n1.typical} href={natUrl(1)} />. Lab-grown costs about <P v={l1.typical} href={labUrl(1)} />.</li>
              <li>A cushion brilliant costs more: about <P v={b1.typical} href={natUrl(1, "G", "VS1", BRI)} /> at 1 carat. Check the shape line on the grading report.</li>
              <li>A 1 carat cushion modified costs {vsWord(n1.typical, r1.typical)} a round in the inventory we checked.</li>
              <li>Prices vary a lot between cushions. At 1 carat G-VS1, most sell from {fmt(n1.low)} to {fmt(n1.high)}.</li>
              <li>VS2 clarity and G or H color give the best value in a modified cushion.</li>
            </ul>
          </div>

          <h2 style={h2Style}>Cushion Cut Diamond Price Chart by Carat</h2>
          <p style={pStyle}>
            Here is the cushion cut diamond price at every popular size. Prices are for a cushion modified brilliant in G color and VS1 clarity. The range shows where most real stones sell. New to the shape? Start with our <Link href="/cushion-cut-diamond" style={gold}>cushion cut diamond guide</Link>.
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
            <strong>Verdict:</strong> The price per carat climbs fast with size. A 2 carat cushion costs about {Math.round(n2.typical / n1.typical)} times a 1 carat, not 2 times. The ranges are wide, so use the calculator to check any stone you like.
          </p>
          <Quote>When I price a cushion, I look at the shape before the grades. Two stones with the same report can look nothing alike in the photo.</Quote>

          <h2 style={h2Style}>Cushion Modified Brilliant vs Cushion Brilliant Price</h2>
          <p style={pStyle}>
            Your grading report names the cushion type on the shape line. The two types sell at very different prices. Same grades below: G color, VS1 clarity.
          </p>
          <Table
            head={["Carat", "Modified (natural)", "Brilliant (natural)", "Gap", "Lab modified", "Lab brilliant"]}
            rows={TYPE_SIZES.filter((ct) => briFresh(ct)).map((ct) => {
              const m = nat(ct).typical, b = nat(ct, "G", "VS1", BRI).typical;
              return [`${ct} ct`, <P key="m" v={m} href={natUrl(ct)} />, <P key="b" v={b} href={natUrl(ct, "G", "VS1", BRI)} />, `Brilliant costs ${vsWord(b, m)} modified`,
                labFresh(ct, "cushion") ? <P key="lm" v={lab(ct).typical} href={labUrl(ct)} /> : "—", labFresh(ct, BRI) ? <P key="lb" v={lab(ct, "G", "VS1", BRI).typical} href={labUrl(ct, "G", "VS1", BRI)} /> : "—"];
            })}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> In natural diamonds, a 1 carat cushion brilliant costs {vsWord(b1.typical, n1.typical)} a modified one. In lab-grown, the brilliant costs {vsWord(lb1.typical, l1.typical)} the modified. Pick the look you love, then price that type. Our data has few natural brilliants under {BRI_LO.toFixed(1)} carat.
          </p>
          <Quote>I&apos;d decide on the look first. If you love the chunky flashes of a brilliant, pay for it. If crushed ice is fine, the modified saves you a lot.</Quote>

          <h2 style={h2Style}>Lab Grown Cushion Cut Diamond Price</h2>
          <p style={pStyle}>
            Lab-grown cushions cost a small fraction of natural ones. The gap grows with size. Same grades below: G color, VS1 clarity, modified brilliant. Read our <Link href="/lab-grown-cushion-cut-diamond" style={gold}>lab grown cushion cut diamond guide</Link> before you pick one.
          </p>
          <Table
            head={["Carat", "Lab-grown", "Natural", "Lab costs", "What this means"]}
            rows={LAB_SIZES.filter((ct) => hasLab(ct) && ct <= NAT_HI).map((ct) => {
              const l = lab(ct).typical, n = nat(ct).typical;
              return [`${ct} ct`, <P key="l" v={l} href={labUrl(ct)} />, <P key="n" v={n} href={natUrl(ct)} />, `${Math.round((l / n) * 1000) / 10}% of natural`,
                ct <= 1.5 ? "Lab-grown leaves room in the budget for a better setting." : ct <= 2.5 ? "A big lab cushion costs less than a 1 carat natural one." : "Natural at this size is rare. Lab-grown is the practical route."];
            })}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> A 2 carat lab cushion costs about <P v={l2.typical} href={labUrl(2)} />, while a natural one costs about <P v={n2.typical} href={natUrl(2)} />. Lab prices fall fast, so check the live listing. Our lab prices date from {monthYear(LM.newestPriceDate)}.
          </p>

          <h2 style={h2Style}>How Color Changes the Cushion Cut Price</h2>
          <p style={pStyle}>
            Cushions can hold a little color in their corners. Here is a 1 carat VS1 natural cushion modified at each color grade.
          </p>
          <Table
            head={["Color", "1 ct price", "vs G", "What this means"]}
            rows={COLOR_ROWS.map((c, k) => { const v = nat(1, c).typical; const d = Math.round((v / n1.typical - 1) * 100); const prev = k > 0 ? nat(1, COLOR_ROWS[k - 1]).typical : null;
              return [c, <P key="p" v={v} href={natUrl(1, c)} />, c === "G" ? "—" : `${d > 0 ? "+" : ""}${d}%`, COLOR_NOTE[c] + tieNote(v, prev, k > 0 ? COLOR_ROWS[k - 1] : "")]; })}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> G is the best value. D costs about {pctMore(d1.typical, n1.typical)}% more, and you can&apos;t see that difference once it&apos;s set. H saves another {pctLess(h1.typical, n1.typical)}% and still looks white in most settings.
          </p>

          <h2 style={h2Style}>How Clarity Changes the Cushion Cut Price</h2>
          <p style={pStyle}>
            A modified cushion has many small facets that hide flaws. That makes clarity an easy place to save. Here is a 1 carat G natural cushion modified at each clarity grade.
          </p>
          <Table
            head={["Clarity", "1 ct price", "vs VS1", "What this means"]}
            rows={CLARITY_ROWS.map((q, k) => { const v = nat(1, "G", q).typical; const d = Math.round((v / n1.typical - 1) * 100); const prev = k > 0 ? nat(1, "G", CLARITY_ROWS[k - 1]).typical : null;
              return [q, <P key="p" v={v} href={natUrl(1, "G", q)} />, q === "VS1" ? "—" : `${d > 0 ? "+" : ""}${d}%`, CLARITY_NOTE[q] + tieNote(v, prev, k > 0 ? CLARITY_ROWS[k - 1] : "")]; })}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> VS2 saves {pctLess(vs2.typical, n1.typical)}% over VS1 and looks the same in most modified cushions. SI1 saves {pctLess(si1.typical, n1.typical)}%, but check the photo. An H-VS2 at <P v={hvs2.typical} href={natUrl(1, "H", "VS2")} /> is the value sweet spot. See our <Link href="/vs2-cushion-diamond" style={gold}>VS2 cushion diamond guide</Link>.
          </p>

          <h2 style={h2Style}>Cushion vs Round vs Oval vs Radiant: Price Side by Side</h2>
          <p style={pStyle}>
            Same grades below: G color, VS1 clarity, natural. See our <Link href="/cushion-cut-vs-round-diamond" style={gold}>cushion vs round guide</Link> and <Link href="/cushion-cut-vs-radiant-cut-diamond" style={gold}>cushion vs radiant guide</Link> for looks.
          </p>
          <Table
            head={["Carat", "Cushion modified", "Cushion brilliant", "Round", "Oval", "Radiant", "What this means"]}
            rows={SHAPE_SIZES.map((ct) => {
              const c = nat(ct).typical, b = nat(ct, "G", "VS1", BRI).typical, r = nat(ct, "G", "VS1", "round").typical, o = nat(ct, "G", "VS1", "oval").typical, ra = nat(ct, "G", "VS1", "radiant").typical;
              return [`${ct} ct`, <P key="c" v={c} href={natUrl(ct)} />, briFresh(ct) ? <P key="b" v={b} href={natUrl(ct, "G", "VS1", BRI)} /> : "—", <P key="r" v={r} href={natUrl(ct, "G", "VS1", "round")} />, <P key="o" v={o} href={natUrl(ct, "G", "VS1", "oval")} />, <P key="ra" v={ra} href={natUrl(ct, "G", "VS1", "radiant")} />,
                `A modified cushion costs ${vsWord(c, r)} a round here.`];
            })}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> At 1 carat, a cushion modified costs {vsWord(n1.typical, r1.typical)} a round. It costs {vsWord(n1.typical, o1.typical)} an oval and {vsWord(n1.typical, rad1.typical)} a radiant. A cushion brilliant costs {vsWord(b1.typical, r1.typical)} the round.
          </p>

          <h2 style={h2Style}>What Your Budget Buys in a Cushion Cut Diamond</h2>
          <p style={pStyle}>
            Here is the biggest G-VS1 cushion modified each budget buys. Natural and lab-grown are side by side.
          </p>
          <Table
            head={["Budget", "Natural", "Lab-grown", "What this means"]}
            rows={BUDGETS.map(({ b, n, l }) => [
              fmt(b), n.ct ? <a key="n" href={natUrl(n.ct)} {...aff}>{ctTxt(n)}</a> : ctTxt(n), l.ct ? <a key="l" href={labUrl(l.ct)} {...aff}>{ctTxt(l)}</a> : ctTxt(l),
              n.ct < 0.95 ? "Natural stays just under 1 carat. Lab-grown goes much bigger." : n.ct < 1.3 ? "Natural stays near 1 carat. Lab-grown goes much bigger." : `Natural reaches about ${n.ct.toFixed(1)} carats. Compare a few stones at this size.`,
            ])}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> Under $10,000, lab-grown gives you a much bigger cushion. Want natural? Stay just under 1, 1.5 or 2 carats to stretch your budget.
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

          <h2 style={h2Style}>Real Cushion Cut Diamonds We Checked</h2>
          <p style={pStyle}>
            These are real listings from our price checks. Each one sits close to the typical price for its size and grade. Prices change daily, so check the live listing.
          </p>
          <Table
            head={["Size", "Natural modified", "Natural brilliant", "Lab-grown"]}
            rows={EX_SIZES.filter((k) => inR(natEx[`cushion:${k}`], "natural", "cushion") || inR(natEx[`${BRI}:${k}`], "natural", BRI) || inR(labEx[`cushion:${k}`], "lab", "cushion")).map((k) => [`${k} ct`, <Stone key="n" s={inR(natEx[`cushion:${k}`], "natural", "cushion")} />, <Stone key="b" s={inR(natEx[`${BRI}:${k}`], "natural", BRI)} />, <Stone key="l" s={inR(labEx[`cushion:${k}`], "lab", "cushion")} />])}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> Real prices track the calculator, but cushions spread wider than other shapes. Use the range to spot a stone priced too high. Then verify the grading report at <a href="https://www.gia.edu/report-check-landing" target="_blank" rel="noopener noreferrer" style={gold}>GIA Report Check</a> or <a href="https://www.igi.org/" target="_blank" rel="noopener noreferrer" style={gold}>IGI</a>.
          </p>
          <Quote>For a natural cushion, I&apos;d buy GIA-graded and read the shape line. For lab-grown, an IGI report is fine. Compare stones graded by the same lab.</Quote>

          <h2 style={h2Style}>How to Use the Cushion Cut Diamond Price Calculator</h2>
          <ol style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            {STEPS.map((s) => <li key={s.name} style={{ marginBottom: "0.4rem" }}><strong>{s.name}.</strong> {s.text}</li>)}
          </ol>

          <h2 style={h2Style}>How We Built It</h2>
          <p style={pStyle}>
            We checked {NAT_N.toLocaleString("en-US")} natural cushions ({NAT_MOD.toLocaleString("en-US")} modified, {NAT_BRI.toLocaleString("en-US")} brilliant) and {LAB_N.toLocaleString("en-US")} lab-grown ones. All are certified, most by <a href="https://www.gia.edu/" target="_blank" rel="noopener noreferrer" style={gold}>GIA</a> or <a href="https://www.igi.org/" target="_blank" rel="noopener noreferrer" style={gold}>IGI</a>. The model prices the two cushion types on their own. It learns what each color and clarity grade adds. Then it reads the price for your size from real stones.
          </p>
          <p style={pStyle}>
            We tested it on {ACC.tested.toLocaleString("en-US")} natural cushions it never saw. The typical miss was {(ACC.medianError * 100).toFixed(1)}%, wider than for rounds or ovals. Cushions differ in outline, depth and facet style, and reports don&apos;t record all of that. At 1 carat G-VS1, the high end of the usual range costs {SPREAD1}% more than the low end.
          </p>
          <p style={pStyle}>
            Most of our natural data is between $1,500 and $15,000, where most people shop. Very large or top-grade stones have fewer listings, so their ranges are wider. A 1 carat D-FL, for example, runs about <P v={dfl1.typical} href={natUrl(1, "D", "FL")} />. Prices checked in {UPDATED}.
          </p>
          <p style={pStyle}>
            Pricing another shape? Use the <Link href="/diamond-price-calculator" style={gold}>diamond price calculator</Link>. For a round brilliant, use the <Link href="/round-diamond-price-calculator" style={gold}>round diamond price calculator</Link>. We also have an <Link href="/oval-diamond-price-calculator" style={gold}>oval diamond price calculator</Link> and an <Link href="/emerald-cut-diamond-price-calculator" style={gold}>emerald cut diamond price calculator</Link>. Pricing a teardrop instead? Use the <Link href="/pear-diamond-price-calculator" style={gold}>pear diamond price calculator</Link>. Shopping for a heart shape? Try the <Link href="/heart-diamond-price-calculator" style={gold}>heart diamond price calculator</Link>. For a square shape, use the <Link href="/princess-cut-diamond-price-calculator" style={gold}>princess cut diamond price calculator</Link>. For a rectangle with sparkle, try the <Link href="/radiant-cut-diamond-price-calculator" style={gold}>radiant cut diamond price calculator</Link>. For lab-grown only, try the <Link href="/lab-diamond-price-calculator" style={gold}>lab diamond price calculator</Link>. For a square step cut, use the <Link href="/asscher-cut-diamond-price-calculator" style={gold}>asscher cut diamond price calculator</Link>. For a long, pointed shape, use the <Link href="/marquise-diamond-price-calculator" style={gold}>marquise diamond price calculator</Link>.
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
            <Link href="/about-farzana" style={gold}>Farzana Hasan, diamond expert</Link>, recommends a G or H color VS2 cushion modified for most people. A natural 1.5 carat G-VS1 costs about <P v={n15.typical} href={natUrl(1.5)} />. Choose a cushion brilliant only if you love its chunky look. If size matters more than origin, lab-grown gives you far more stone per dollar.
          </p>

          <h2 style={h2Style}>See Also</h2>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            <li><Link href="/cushion-cut-diamond" style={gold}>Cushion cut diamond guide</Link></li>
            <li><Link href="/lab-grown-cushion-cut-diamond" style={gold}>Lab grown cushion cut diamond</Link></li>
            <li><Link href="/loose-cushion-cut-diamond" style={gold}>Loose cushion cut diamond</Link></li>
            <li><Link href="/elongated-cushion-cut-diamond" style={gold}>Elongated cushion cut diamond</Link></li>
            <li><Link href="/square-cushion-cut-diamond" style={gold}>Square cushion cut diamond</Link></li>
            <li><Link href="/old-mine-cushion-cut-diamond" style={gold}>Old mine cushion cut diamond</Link></li>
            <li><Link href="/cushion-cut-diamond-engagement-ring" style={gold}>Cushion cut diamond engagement ring</Link></li>
            <li><Link href="/2-carat-cushion-cut-diamond-ring" style={gold}>2 carat cushion cut diamond ring</Link></li>
            <li><Link href="/cushion-cut-vs-round-diamond" style={gold}>Cushion cut vs round diamond</Link></li>
            <li><Link href="/princess-cut-vs-cushion-cut-diamond" style={gold}>Princess cut vs cushion cut diamond</Link></li>
            <li><Link href="/calculators" style={gold}>All diamond and gemstone calculators</Link></li>
          </ul>
        </div>
      </div>
    </>
  );
}
