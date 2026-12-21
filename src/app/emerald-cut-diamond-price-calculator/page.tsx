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

// Every number on this page comes from the natural and lab models (emerald cut stones), so it updates on each rebuild.
const URL = "https://diamondcritics.com/emerald-cut-diamond-price-calculator";
const FEATURE = "https://diamondcritics.com/images/emerald-cut-diamond-price-calculator.jpg";
const OG = "https://diamondcritics.com/images/og/emerald-cut-diamond-price-calculator.jpg";
const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const NAT_N = NM.counts.emerald, LAB_N = LM.counts.emerald, ALL_N = NAT_N + LAB_N;
const ROUNDED = `${(Math.floor(ALL_N / 1000) * 1000).toLocaleString("en-US")}+`;
const UPDATED = monthYear(NM.newestPriceDate);
const ACC = (NM.accuracy as unknown as { byShape: Record<string, { tested: number; medianError: number; within20: number; coverageP10P90: number }> }).byShape.emerald;

// ── prices ──
const nat = (ct: number, color = "G", clarity = "VS1", shape = "emerald") => priceAny({ origin: "natural", shape, carat: ct, color, clarity });
const lab = (ct: number, color = "G", clarity = "VS1") => priceAny({ origin: "lab", shape: "emerald", carat: ct, color, clarity });
const [LAB_LO, LAB_HI] = labCaratRange(LM, "emerald");
const hasLab = (ct: number) => ct >= Math.max(0.7, LAB_LO) && ct <= LAB_HI;
// Same link logic as the calculator's main button: a price window when enough real stones fit it, and never an empty page.
const natUrl = (ct: number, color = "G", clarity = "VS1", shape = "emerald") => {
  const i = { origin: "natural" as const, shape, carat: ct, color, clarity };
  if (!freshNat(i)) return blueNileSearchUrl(i);
  const e = priceAny(i);
  return blueNileSearchUrl(i, linkPlan(NM, rowsFor("natural", shape), i, e.low, e.high, 0.85, "GIA"));
};
const labUrl = (ct: number, color = "G", clarity = "VS1") => {
  const i = { origin: "lab" as const, shape: "emerald", carat: ct, color, clarity };
  if (!freshLab(i)) return blueNileSearchUrl(i);
  const e = priceAny(i);
  return blueNileSearchUrl(i, linkPlan(LM, rowsFor("lab", "emerald"), i, e.low, e.high, 0.6));
};
const pctLess = (a: number, b: number) => Math.round((1 - a / b) * 100);

const n1 = nat(1), n2 = nat(2), n3 = nat(3), n5 = nat(5), n15 = nat(1.5), l1 = lab(1), l2 = lab(2), l3 = lab(3);
const r1 = nat(1, "G", "VS1", "round"), r2 = nat(2, "G", "VS1", "round"), r3 = nat(3, "G", "VS1", "round");
const o1 = nat(1, "G", "VS1", "oval"), o2 = nat(2, "G", "VS1", "oval");
const n09 = nat(0.9);
const SAVE_09 = pctLess(n09.typical, n1.typical);
const vs2 = nat(1, "G", "VS2"), si1 = nat(1, "G", "SI1"), h1 = nat(1, "H", "VS1"), d1 = nat(1, "D", "VS1"), dfl1 = nat(1, "D", "FL");
const labShare1 = Math.round((l1.typical / n1.typical) * 1000) / 10;

// biggest G-VS1 emerald cut a budget buys
function biggest(budget: number, origin: "natural" | "lab"): { ct: number; capped: boolean } {
  const hi = origin === "lab" ? Math.min(LAB_HI, 10) : 5.8;
  let best = 0;
  for (let c = 0.5; c <= hi + 1e-9; c = Math.round((c + 0.01) * 100) / 100) {
    const p = (origin === "lab" ? lab(c) : nat(c)).typical;
    if (p <= budget) best = c;
  }
  return { ct: best, capped: best >= hi - 0.01 };
}
const BUDGETS = [3000, 5000, 10000, 15000, 20000, 50000].map((b) => ({ b, n: biggest(b, "natural"), l: biggest(b, "lab") }));
const B5 = BUDGETS.find((x) => x.b === 5000)!, B20 = BUDGETS.find((x) => x.b === 20000)!;
const ctTxt = (x: { ct: number; capped: boolean }) => (x.ct === 0 ? "under 0.5 ct" : x.capped ? `${x.ct.toFixed(1)}+ ct` : `${x.ct.toFixed(2)} ct`);

// shape comparison (G-VS1 natural)
const SHAPE_SIZES = [1, 1.5, 2, 3];
const perShape1 = ["round", "oval", "cushion", "emerald", "pear", "radiant", "princess", "marquise", "asscher", "heart"].map((sh) => [sh, nat(1, "G", "VS1", sh).typical] as [string, number]).sort((a, b) => a[1] - b[1]);
const SHAPE_NAME: Record<string, string> = { round: "Round", oval: "Oval", cushion: "Cushion", emerald: "Emerald", pear: "Pear", radiant: "Radiant", princess: "Princess", marquise: "Marquise", asscher: "Asscher", heart: "Heart" };
const cheapestShape1 = perShape1[0], priciestShape1 = perShape1[perShape1.length - 1];

// round-number jumps
// thin = few real stones just under the line (e.g. ~2.9 ct, where prices pass $15,000 and our data is a light sample)
const nearCount = (lo: number, hi: number) => rowsFor("natural", "emerald").filter((r) => r[1] >= lo && r[1] < hi).length;
const JUMPS = [[0.9, 1], [1.4, 1.5], [1.9, 2], [2.9, 3]].map(([a, b]) => ({ a, b, pa: nat(a).typical, pb: nat(b).typical, thin: nearCount(a * 0.97, b) < 20 || nearCount(b, b * 1.03) < 20 }));
const BIG_JUMP = [...JUMPS].filter((j) => !j.thin).sort((x, y) => (1 - x.pa / x.pb) - (1 - y.pa / y.pb)).pop()!;

// real listings (closest real stone to the model's middle price at each size)
const natEx = (NM.facts as unknown as { examples: Record<string, LabStone> }).examples;
const labEx = (LM.facts as unknown as { examples: Record<string, LabStone> }).examples;
const EX_SIZES = ["1", "1.5", "2", "3", "4", "5"];

const TITLE = `Emerald Diamond Price Calculator: ${ROUNDED} Real Emerald Cuts`;
const DESC = `Free emerald diamond price calculator. Price any natural or lab emerald cut diamond by carat, color and clarity from ${ALL_N.toLocaleString("en-US")} real listings.`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: URL },
  openGraph: {
    title: TITLE, description: DESC, url: URL, type: "website", siteName: "Diamond Critics",
    images: [{ url: OG, width: 1500, height: 1000, alt: "Emerald cut diamond price calculator with real natural and lab emerald cut prices" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

// ── FAQs (from the questions people ask on Google and Bing), shared by the page and the FAQPage schema ──
// urls: one link per dollar amount in the answer, in order (null = plain text, e.g. a budget)
const FAQS: { q: string; a: string; urls?: (string | null)[] }[] = [
  { q: "How much is a 1 carat emerald cut diamond?", a: `A natural 1 carat emerald cut in G color and VS1 clarity costs about ${fmt(n1.typical)}. Most sell between ${fmt(n1.low)} and ${fmt(n1.high)}. A lab-grown one with the same grades costs about ${fmt(l1.typical)}.`, urls: [natUrl(1), natUrl(1), natUrl(1), labUrl(1)] },
  { q: "How much is a 2 carat emerald cut diamond?", a: `About ${fmt(n2.typical)} for a natural G-VS1. Most sell between ${fmt(n2.low)} and ${fmt(n2.high)}. Lab-grown costs about ${fmt(l2.typical)}.`, urls: [natUrl(2), natUrl(2), natUrl(2), labUrl(2)] },
  { q: "How much is a 3 carat emerald cut diamond?", a: `About ${fmt(n3.typical)} for a natural G-VS1. Most sell between ${fmt(n3.low)} and ${fmt(n3.high)}. Lab-grown costs about ${fmt(l3.typical)}.`, urls: [natUrl(3), natUrl(3), natUrl(3), labUrl(3)] },
  { q: "How much is a 5 carat emerald cut diamond?", a: `About ${fmt(n5.typical)} for a natural G-VS1. Most sell between ${fmt(n5.low)} and ${fmt(n5.high)}. A lab-grown 5 carat costs a small fraction of that.`, urls: [natUrl(5), natUrl(5), natUrl(5)] },
  { q: "How much is a 10 carat emerald cut diamond?", a: `Our data stops near 6 carats, so we won't guess. Stones that big are rare and priced one by one. For scale, a natural 5 carat G-VS1 already costs about ${fmt(n5.typical)}.`, urls: [natUrl(5)] },
  { q: "Is an emerald cut diamond cheaper than a round diamond?", a: `Yes. A 1 carat natural G-VS1 emerald cut costs about ${pctLess(n1.typical, r1.typical)}% less than a round (${fmt(n1.typical)} vs ${fmt(r1.typical)}). The gap shrinks as stones get bigger. At 3 carats it's about ${pctLess(n3.typical, r3.typical)}%.`, urls: [natUrl(1), natUrl(1, "G", "VS1", "round")] },
  { q: "Is an emerald cut diamond expensive?", a: `Less than most popular shapes. At 1 carat G-VS1, emerald costs about ${fmt(n1.typical)}, oval about ${fmt(o1.typical)} and round about ${fmt(r1.typical)}. You also look bigger for the money, because the long shape faces up large.`, urls: [natUrl(1), natUrl(1, "G", "VS1", "oval"), natUrl(1, "G", "VS1", "round")] },
  { q: "What is the price of a real emerald cut diamond vs a lab-grown one?", a: `A lab-grown 1 carat G-VS1 emerald cut costs about ${fmt(l1.typical)}. A natural one costs about ${fmt(n1.typical)}. So lab-grown runs about ${labShare1}% of the natural price at that size.`, urls: [labUrl(1), natUrl(1)] },
  { q: "How big is a $5,000 emerald cut diamond?", a: `About ${ctTxt(B5.n)} natural, in G color and VS1 clarity. Choose lab-grown and $5,000 buys ${ctTxt(B5.l)}. Dropping to H color or VS2 clarity gets you a little more size.`, urls: [null] },
  { q: "How big is a $20,000 emerald cut diamond?", a: `About ${ctTxt(B20.n)} natural, in G color and VS1 clarity. Lab-grown, $20,000 buys ${ctTxt(B20.l)}. Most people spend far less on a lab stone and put the rest into the setting.`, urls: [null] },
  { q: "Is emerald cut a good cut for a diamond?", a: "Yes, if you pick clarity with care. The long open facets make a calm hall-of-mirrors look instead of sparkle. They also show flaws more than brilliant cuts do, so buy VS1 or better." },
  { q: "Which emerald cut is best?", a: "Look for a length-to-width ratio of 1.3 to 1.5, VS1 clarity or better, and G or H color. Check the photo for a clean, bright center. Avoid stones with dark patches at the ends." },
  { q: "Is oval or emerald cut better?", a: `It depends on the look you want. Oval sparkles more and hides flaws better. Emerald looks calmer and costs less: a 2 carat G-VS1 emerald runs about ${fmt(n2.typical)} vs ${fmt(o2.typical)} for oval.`, urls: [natUrl(2), natUrl(2, "G", "VS1", "oval")] },
  { q: "What is the cheapest diamond shape?", a: `In our natural data, ${SHAPE_NAME[cheapestShape1[0]].toLowerCase()} is the cheapest at 1 carat G-VS1, at about ${fmt(cheapestShape1[1])}. Emerald costs about ${fmt(n1.typical)}. The priciest is ${SHAPE_NAME[priciestShape1[0]].toLowerCase()}, at about ${fmt(priciestShape1[1])}.`, urls: [natUrl(1, "G", "VS1", cheapestShape1[0]), natUrl(1), natUrl(1, "G", "VS1", priciestShape1[0])] },
  { q: "Is an emerald cheaper than a diamond?", a: "The green emerald gemstone and an emerald cut diamond are different things. An emerald cut diamond is a diamond with a step-cut shape. To price the green gemstone, use our emerald value calculator." },
  { q: "Why do emerald cut diamonds need higher clarity?", a: `The big open facets work like a window into the stone. Flaws that a round would hide can show. A 1 carat G-SI1 emerald costs about ${fmt(si1.typical)}, or ${pctLess(si1.typical, n1.typical)}% less than VS1. But it often isn't clean to the eye.`, urls: [natUrl(1, "G", "SI1")] },
  { q: "How accurate is this emerald cut diamond price calculator?", a: `We tested it on ${ACC.tested.toLocaleString("en-US")} natural emerald cuts it never saw. The typical miss was ${(ACC.medianError * 100).toFixed(1)}%, and ${Math.round(ACC.within20 * 100)}% landed within 20% of the real price. That's why it shows a range, not one number.` },
  { q: "Does the price include the ring setting?", a: "No. Every price here is for the loose diamond only. Add the cost of the setting on top." },
];

const STEPS = [
  { name: "Choose natural or lab-grown", text: "This is the biggest price driver. Lab-grown emerald cuts cost a small fraction of natural ones." },
  { name: "Set the carat weight", text: "Use the slider or type the weight from the grading report." },
  { name: "Pick the color", text: "G or H looks white in most settings and costs less than D to F." },
  { name: "Pick the clarity", text: "Emerald cuts show flaws easily. VS1 or better is the safe choice." },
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
      about: ["Emerald cut diamond", "Emerald cut diamond price", "Emerald diamond price", "Diamond price calculator"],
    },
    {
      "@type": "WebApplication", "@id": `${URL}#tool`, name: "Emerald Cut Diamond Price Calculator",
      alternateName: ["Emerald Diamond Price Calculator", "Emerald Cut Diamond Value Calculator"], url: URL,
      description: `Free calculator that prices natural and lab-grown emerald cut diamonds from ${ALL_N.toLocaleString("en-US")} real retail listings.`,
      applicationCategory: "FinanceApplication", operatingSystem: "Web Browser", browserRequirements: "Requires JavaScript",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      featureList: ["Emerald cut diamond price by carat, color and clarity", "Natural and lab-grown prices", "Price per carat", "Price quote checker", "Real emerald cut diamonds near your pick", "Emerald cut diamond price chart"],
      author: { "@id": author["@id"] }, publisher: { "@id": publisher["@id"] }, image: FEATURE,
      datePublished: "2026-12-19", dateModified: NM.newestPriceDate,
    },
    {
      "@type": "Dataset", "@id": `${URL}#data`, name: "Emerald Cut Diamond Retail Price Snapshot",
      description: `${NAT_N.toLocaleString("en-US")} natural and ${LAB_N.toLocaleString("en-US")} lab-grown emerald cut diamond retail listings with carat, color, clarity, cut, grading lab and price.`,
      creator: { "@id": publisher["@id"] }, url: URL, temporalCoverage: NM.newestPriceDate, isAccessibleForFree: true, license: "https://creativecommons.org/licenses/by/4.0/",
      variableMeasured: ["carat weight", "color", "clarity", "cut", "grading lab", "price (USD)"],
    },
    { "@type": "FAQPage", "@id": `${URL}#faq`, mainEntity: FAQS.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    { "@type": "HowTo", "@id": `${URL}#howto`, name: "How to Check an Emerald Cut Diamond Price", totalTime: "PT1M", step: STEPS.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.name, text: s.text, url: `${URL}#calculator` })) },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://diamondcritics.com" },
        { "@type": "ListItem", position: 2, name: "Calculators", item: "https://diamondcritics.com/calculators" },
        { "@type": "ListItem", position: 3, name: "Emerald Cut Diamond Price Calculator", item: URL },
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

const CHART_SIZES = [0.5, 0.7, 0.9, 1, 1.5, 2, 2.5, 3, 4, 5];
const chartNote = (ct: number) => ({
  0.5: "Small and affordable. Good for side stones or a petite solitaire.",
  0.7: "A sweet spot for a delicate ring on a budget.",
  0.9: `Looks almost like 1 carat and costs about ${SAVE_09}% less.`,
  1: "The most searched size. Prices step up right here.",
  1.5: "Big jump in presence on the hand. Very popular for engagement rings.",
  2: "The emerald cut really shows its long mirrors at this size.",
  2.5: "Bold look. Clarity matters more as the facets get bigger.",
  3: "Statement size. Check every stone's photo before you buy.",
  4: "Rare and pricey. Lab-grown saves the most here.",
  5: "Collector size. Each stone is priced almost one by one.",
} as Record<number, string>)[ct];

const COLOR_ROWS = ["D", "E", "F", "G", "H", "I", "J"];
const COLOR_NOTE: Record<string, string> = {
  D: "Top color. You pay for a grade you can't see once it's set.", E: "Still colorless. Small saving over D.", F: "Last colorless grade. Good in platinum.",
  G: "Our pick. Looks white in white gold or platinum.", H: "Great value. Most people can't tell it from G.", I: "Faint warmth in big emerald cuts. Fine in yellow gold.",
  J: "Warm tint shows through the open facets. Yellow gold only.",
};
const CLARITY_ROWS = ["FL", "IF", "VVS1", "VVS2", "VS1", "VS2", "SI1", "SI2"];
const CLARITY_NOTE: Record<string, string> = {
  FL: "Flawless. A rare luxury, not a must.", IF: "Same look as FL to the eye.", VVS1: "Spotless to the eye. Pay for it only if you want the grade.",
  VVS2: "Clean. A safe pick if VS1 stones look cloudy.", VS1: "Our pick for emerald cuts. Clean to the eye in most stones.",
  VS2: "Often clean. Check the photo before you buy.", SI1: "Risky in a step cut. Flaws often show through the table.", SI2: "Skip it for emerald cuts. You'll usually see the flaws.",
};

export default function EmeraldCutDiamondPriceCalculatorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <div style={{ background: "#141414", padding: "4rem 0 3.25rem" }}>
        <div style={{ maxWidth: "1180px", margin: "0 auto", padding: "0 2rem" }}>
          <nav aria-label="Breadcrumb" style={{ fontFamily: "var(--body)", fontSize: "0.7rem", color: "rgba(255,255,255,0.4)", marginBottom: "1.25rem" }}>
            <Link href="/" style={{ color: "rgba(255,255,255,0.4)" }}>Home</Link> / <Link href="/calculators" style={{ color: "rgba(255,255,255,0.4)" }}>Calculators</Link> / Emerald Cut Diamond Price Calculator
          </nav>
          <p style={{ fontFamily: "var(--body)", fontSize: "0.68rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "1rem" }}>
            {ALL_N.toLocaleString("en-US")} real emerald cut listings · Updated {UPDATED}
          </p>
          <h1 style={{ fontFamily: "var(--heading)", fontWeight: 300, color: "#fff", fontSize: "clamp(2.2rem, 5vw, 4rem)", lineHeight: 1.05, letterSpacing: "-0.025em", maxWidth: "760px", marginBottom: "1.25rem" }}>
            Emerald Diamond Price Calculator
            <span style={{ display: "block", fontSize: "0.42em", lineHeight: 1.3, color: "rgba(255,255,255,0.75)", marginTop: "0.6rem", letterSpacing: "0" }}>Emerald cut diamond prices, natural and lab-grown</span>
          </h1>
          <p style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "rgba(255,255,255,0.6)", lineHeight: 1.75, maxWidth: "620px", marginBottom: "2rem" }}>
            Our emerald diamond price calculator shows what an emerald cut diamond should cost. Pick natural or lab-grown, then carat, color and clarity. You get the fair price range from {NAT_N.toLocaleString("en-US")} natural and {LAB_N.toLocaleString("en-US")} lab-grown emerald cuts.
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
        <DiamondCalculator fixedShape="emerald" />
      </div>

      <div style={{ background: "#fff", padding: "1rem 0 5rem" }}>
        <div style={prose}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/emerald-cut-diamond-price-calculator.jpg" alt="Loose emerald cut diamond for the emerald cut diamond price calculator" width={1500} height={1000} loading="lazy" style={{ width: "100%", height: "auto", display: "block", marginBottom: "2.5rem" }} />

          <div style={{ background: "#fafaf8", border: "1px solid #e8e4dc", borderTop: "3px solid var(--gold)", padding: "1.5rem 1.75rem", marginBottom: "2.5rem" }}>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "0.5rem" }}>Quick answer</p>
            <ul style={{ fontFamily: "var(--body)", fontSize: "0.95rem", color: "#333", lineHeight: 1.75, paddingLeft: "1.25rem", margin: 0 }}>
              <li>A natural 1 carat G-VS1 emerald cut costs about <P v={n1.typical} href={natUrl(1)} />. Lab-grown costs about <P v={l1.typical} href={labUrl(1)} />.</li>
              <li>Emerald cuts cost about {pctLess(n1.typical, r1.typical)}% less than rounds at 1 carat. The gap shrinks as stones get bigger.</li>
              <li>A 0.90 carat costs about <P v={n09.typical} href={natUrl(0.9)} />, {SAVE_09}% less than 1 carat. It looks almost the same size.</li>
              <li>Buy VS1 clarity or better. The open facets show flaws that a round would hide.</li>
              <li>G or H color looks white in most settings and saves you money over D to F.</li>
            </ul>
          </div>

          <h2 style={h2Style}>Emerald Diamond Price Chart by Carat</h2>
          <p style={pStyle}>
            Here is the emerald cut diamond price at every popular size. Prices are for G color and VS1 clarity, the grades we recommend. The range shows where most real stones sell.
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
            <strong>Verdict:</strong> The price per carat climbs fast with size. A 2 carat costs about {Math.round(n2.typical / n1.typical)} times a 1 carat, not 2 times. If size matters most, lab-grown gives you the most stone for the money.
          </p>
          <Quote>When I price an emerald cut, I check clarity before anything else. A clean VS1 at 1.5 carats beats a cloudy SI1 at 2 carats every time.</Quote>

          <h2 style={h2Style}>How Color Changes the Emerald Cut Price</h2>
          <p style={pStyle}>
            Emerald cuts show color more than rounds do. The long, open facets give you a clear look into the stone. Here is a 1 carat VS1 natural emerald cut at each color grade.
          </p>
          <Table
            head={["Color", "1 ct price", "vs G", "What this means"]}
            rows={COLOR_ROWS.map((c) => { const v = nat(1, c).typical; const d = Math.round((v / n1.typical - 1) * 100); return [c, <P key="p" v={v} href={natUrl(1, c)} />, c === "G" ? "—" : `${d > 0 ? "+" : ""}${d}%`, COLOR_NOTE[c]]; })}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> G is the best value. D costs about {Math.round((d1.typical / n1.typical - 1) * 100)}% more, and you can&apos;t see that difference once it&apos;s set. H saves another {pctLess(h1.typical, n1.typical)}% if you set it in white gold with care.
          </p>

          <h2 style={h2Style}>How Clarity Changes the Emerald Cut Price</h2>
          <p style={pStyle}>
            Clarity is where emerald cuts differ most from other shapes. Gemologists call the long mirror look the &ldquo;hall of mirrors.&rdquo; It is beautiful, but it shows flaws. Read our <Link href="/emerald-cut-diamond-clarity-guide" style={gold}>emerald cut clarity guide</Link> for photos.
          </p>
          <Table
            head={["Clarity", "1 ct price", "vs VS1", "What this means"]}
            rows={CLARITY_ROWS.map((q) => { const v = nat(1, "G", q).typical; const d = Math.round((v / n1.typical - 1) * 100); return [q, <P key="p" v={v} href={natUrl(1, "G", q)} />, q === "VS1" ? "—" : `${d > 0 ? "+" : ""}${d}%`, CLARITY_NOTE[q]]; })}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> Stop at VS1. SI1 saves {pctLess(si1.typical, n1.typical)}%, but the flaws often show in a step cut. VS2 at <P v={vs2.typical} href={natUrl(1, "G", "VS2")} /> can work if the photo looks clean.
          </p>
          <Quote>I tell clients to look at the center of an emerald cut first. If you can spot a mark there in the photo, you will see it on your hand too.</Quote>

          <h2 style={h2Style}>Emerald vs Round vs Oval: Price Side by Side</h2>
          <p style={pStyle}>
            Emerald cuts cost less than rounds at every size we checked. Same grades below: G color, VS1 clarity, natural. See our <Link href="/round-diamond-vs-emerald-cut" style={gold}>round vs emerald cut guide</Link> and <Link href="/oval-vs-emerald-cut-diamond" style={gold}>oval vs emerald cut guide</Link> for looks.
          </p>
          <Table
            head={["Carat", "Emerald", "Round", "Oval", "What this means"]}
            rows={SHAPE_SIZES.map((ct) => {
              const e = nat(ct).typical, r = nat(ct, "G", "VS1", "round").typical, o = nat(ct, "G", "VS1", "oval").typical;
              return [`${ct} ct`, <P key="e" v={e} href={natUrl(ct)} />, <P key="r" v={r} href={natUrl(ct, "G", "VS1", "round")} />, <P key="o" v={o} href={natUrl(ct, "G", "VS1", "oval")} />,
                `Emerald saves about ${pctLess(e, r)}% vs round and ${pctLess(e, o)}% vs oval.`];
            })}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> The emerald cut saves the most at small sizes, about {pctLess(n1.typical, r1.typical)}% vs round at 1 carat. By 3 carats the gap shrinks to about {pctLess(n3.typical, r3.typical)}%. Pick the shape you love at that size.
          </p>

          <h2 style={h2Style}>What Your Budget Buys in an Emerald Cut</h2>
          <p style={pStyle}>
            Here is the biggest G-VS1 emerald cut each budget buys. Natural and lab-grown are side by side.
          </p>
          <Table
            head={["Budget", "Natural", "Lab-grown", "What this means"]}
            rows={BUDGETS.map(({ b, n, l }) => [
              fmt(b), n.ct ? <a key="n" href={natUrl(n.ct)} {...aff}>{ctTxt(n)}</a> : ctTxt(n), l.ct ? <a key="l" href={labUrl(l.ct)} {...aff}>{ctTxt(l)}</a> : ctTxt(l),
              n.ct < 0.95 ? "Natural stays just under 1 carat. Lab-grown goes much bigger." : n.ct < 1.3 ? "Natural stays near 1 carat. Lab-grown goes much bigger." : `Natural reaches about ${n.ct.toFixed(1)} carats. Check clarity closely at this size.`,
            ])}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> Under $10,000, lab-grown gives you a much bigger stone. Want natural? Stay just under 1, 1.5 or 2 carats to stretch your budget.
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

          <h2 style={h2Style}>Real Emerald Cut Diamonds We Checked</h2>
          <p style={pStyle}>
            These are real listings from our price checks. Each one sits close to the typical price for its size and grade. Prices change daily, so check the live listing.
          </p>
          <Table
            head={["Size", "Natural listing", "Lab-grown listing"]}
            rows={EX_SIZES.map((k) => [`${k} ct`, <Stone key="n" s={natEx[`emerald:${k}`]} />, <Stone key="l" s={labEx[`emerald:${k}`]} />])}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> Real prices track the calculator closely. Use it to spot a stone priced too high before you buy. Then verify the grading report at <a href="https://www.gia.edu/report-check-landing" target="_blank" rel="noopener noreferrer" style={gold}>GIA Report Check</a> or <a href="https://www.igi.org/" target="_blank" rel="noopener noreferrer" style={gold}>IGI</a>.
          </p>
          <Quote>For a natural emerald cut, I&apos;d buy GIA-graded. For lab-grown, an IGI report is fine. Just compare stones graded by the same lab.</Quote>

          <h2 style={h2Style}>How to Use the Emerald Cut Diamond Price Calculator</h2>
          <ol style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            {STEPS.map((s) => <li key={s.name} style={{ marginBottom: "0.4rem" }}><strong>{s.name}.</strong> {s.text}</li>)}
          </ol>

          <h2 style={h2Style}>How We Built It</h2>
          <p style={pStyle}>
            We checked {NAT_N.toLocaleString("en-US")} natural emerald cut diamonds in {UPDATED} and {LAB_N.toLocaleString("en-US")} lab-grown ones in {monthYear(LM.newestPriceDate)}. All are certified, most by <a href="https://www.gia.edu/" target="_blank" rel="noopener noreferrer" style={gold}>GIA</a> or <a href="https://www.igi.org/" target="_blank" rel="noopener noreferrer" style={gold}>IGI</a>. The model learns what each color and clarity grade adds. Then it reads the price for your size from real stones near that size.
          </p>
          <p style={pStyle}>
            We tested it on {ACC.tested.toLocaleString("en-US")} natural emerald cuts it never saw. The typical miss was {(ACC.medianError * 100).toFixed(1)}%. About {Math.round(ACC.coverageP10P90 * 100)}% of real prices landed inside the range the calculator shows.
          </p>
          <p style={pStyle}>
            Most of our natural data is between $1,500 and $15,000, where most people shop. Very large or top-grade stones have fewer listings, so their ranges are wider. A 1 carat D-FL, for example, runs about <P v={dfl1.typical} href={natUrl(1, "D", "FL")} />.
          </p>
          <p style={pStyle}>
            Looking for the green gemstone instead? Use our <Link href="/emerald-value-calculator" style={gold}>emerald value calculator</Link>. For any shape, use the <Link href="/diamond-price-calculator" style={gold}>diamond price calculator</Link>. For a round brilliant, use the <Link href="/round-diamond-price-calculator" style={gold}>round diamond price calculator</Link>. We also have an <Link href="/oval-diamond-price-calculator" style={gold}>oval diamond price calculator</Link> and a <Link href="/cushion-cut-diamond-price-calculator" style={gold}>cushion cut diamond price calculator</Link>. Pricing a teardrop? Use the <Link href="/pear-diamond-price-calculator" style={gold}>pear diamond price calculator</Link>. Shopping for a heart shape? Try the <Link href="/heart-diamond-price-calculator" style={gold}>heart diamond price calculator</Link>. For a square shape, use the <Link href="/princess-cut-diamond-price-calculator" style={gold}>princess cut diamond price calculator</Link>. For a rectangle with sparkle, try the <Link href="/radiant-cut-diamond-price-calculator" style={gold}>radiant cut diamond price calculator</Link>. For lab-grown only, try the <Link href="/lab-diamond-price-calculator" style={gold}>lab diamond price calculator</Link>. Its square cousin has one too: the <Link href="/asscher-cut-diamond-price-calculator" style={gold}>asscher cut diamond price calculator</Link>. For a long, pointed shape, use the <Link href="/marquise-diamond-price-calculator" style={gold}>marquise diamond price calculator</Link>.
          </p>

          <h2 style={h2Style}>Frequently Asked Questions</h2>
          {FAQS.map(({ q, a, urls }) => (
            <div key={q}>
              <h3 style={h3Style}>{q}</h3>
              <p style={pStyle}><Linked text={a} urls={urls} />{q === "Is an emerald cheaper than a diamond?" && <> <Link href="/emerald-value-calculator" style={gold}>Open the emerald value calculator →</Link></>}</p>
            </div>
          ))}

          <h2 style={h2Style}>Expert Summary</h2>
          <p style={pStyle}>
            <Link href="/about-farzana" style={gold}>Farzana Hasan, diamond expert</Link>, recommends a G-VS1 emerald cut for most people. It looks white and clean and costs about <P v={n15.typical} href={natUrl(1.5)} /> at 1.5 carats. If size matters more than origin, lab-grown gives you far more stone per dollar.
          </p>

          <h2 style={h2Style}>See Also</h2>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            <li><Link href="/emerald-cut-diamond" style={gold}>Emerald cut diamond guide</Link></li>
            <li><Link href="/emerald-cut-diamond-clarity-guide" style={gold}>Emerald cut diamond clarity guide</Link></li>
            <li><Link href="/emerald-cut-diamond-ideal-proportions" style={gold}>Emerald cut ideal proportions</Link></li>
            <li><Link href="/emerald-cut-diamond-size-chart" style={gold}>Emerald cut diamond size chart</Link></li>
            <li><Link href="/lab-grown-emerald-cut-diamond" style={gold}>Lab grown emerald cut diamond</Link></li>
            <li><Link href="/1-carat-emerald-cut-diamond-ring" style={gold}>1 carat emerald cut diamond ring</Link></li>
            <li><Link href="/2-carat-emerald-cut-diamond" style={gold}>2 carat emerald cut diamond</Link></li>
            <li><Link href="/3-carat-emerald-cut-diamond-ring" style={gold}>3 carat emerald cut diamond ring</Link></li>
            <li><Link href="/emerald-cut-diamond-engagement-rings" style={gold}>Emerald cut diamond engagement rings</Link></li>
            <li><Link href="/calculators" style={gold}>All diamond and gemstone calculators</Link></li>
          </ul>
        </div>
      </div>
    </>
  );
}
