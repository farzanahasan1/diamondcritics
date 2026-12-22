import type { Metadata } from "next";
import Link from "next/link";
import LabPriceCalculator from "@/components/LabPriceCalculator";
import lModel from "@/data/lab-model.json";
import dModel from "@/data/price-model.json";
import { labBand, labStoneUrl, labSearchUrl, LAB_SHAPE_LABEL, type LabModel, type LabStone } from "@/lib/labModel";
import { factsFor } from "@/lib/shapePageKit";
import { estimatePrice, blueNileSearchUrl, type PriceModel } from "@/lib/priceModel";
import { SOURCES, LAB } from "@/lib/resale";

const M = lModel as unknown as LabModel;
const D = dModel as unknown as PriceModel;
const F = factsFor("lab");
const URL = "https://diamondcritics.com/lab-diamond-price-calculator";
const FEATURE = "https://diamondcritics.com/images/lab-diamond-price-calculator.jpg";
const OG = "https://diamondcritics.com/images/og/lab-diamond-price-calculator.jpg";
const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const pct = (r: number) => Math.round(r * 100);
const monthYear = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
const UPDATED = monthYear(M.newestPriceDate);
const TOTAL = M.total.toLocaleString("en-US");

// ── Facts computed from the data (they update when the model is rebuilt) ──
const REFG = { color: "G", clarity: "VS1", lab: "IGI" };
const lab = (ct: number, shape = "round", g: Partial<typeof REFG> = {}) => labBand(M, { shape, carat: ct, ...REFG, ...g });
const nat = (ct: number, shape = "round") => estimatePrice(D, { origin: "natural", shape, carat: ct, color: "G", clarity: "VS1" }).typical;
const SIZES = [1, 1.5, 2, 3, 4, 5];
const r1 = lab(1), r2 = lab(2), r3 = lab(3), r5 = lab(5);
const round10 = (v: number) => Math.round(v / 10) * 10;
const share = (ct: number) => lab(ct).p50 / nat(ct);
const dvvs2 = lab(2, "round", { color: "D", clarity: "VVS2" }).p50;
const dVsG = Math.exp(M.effects.color.D - M.effects.color.G) - 1;
const flVsVs1 = Math.exp(M.effects.clarity.FL - M.effects.clarity.VS1) - 1;
const vvs2VsVs1 = Math.exp(M.effects.clarity.VVS2 - M.effects.clarity.VS1) - 1;
const GIA_PAIR = F.pairs.find((p) => p.lab === "GIA")!, GCAL_PAIR = F.pairs.find((p) => p.lab === "GCAL")!;
const shapes2 = Object.entries(F.perShapeAt["2"]).sort((a, b) => a[1] - b[1]);
const cheapestShape = shapes2[0], priciestShape = shapes2[shapes2.length - 1];
const topColorShare = Math.round(((M.gradeCounts.color.D + M.gradeCounts.color.E) / M.total) * 100);
const salePct = Math.round((1 - M.medianSaleToList) * 100);
// Same-stone price check, run on 2026-12-14: 7 lab diamonds first recorded in October 2026 or earlier,
// matched by retailer stone ID with today's listing. Median change −69% (range −18% to −78%).
const SAME_STONE = { n: 7, median: 69, lo: 18, hi: 78 };
const ex = (shape: string, ct: number): LabStone | undefined => F.examples[`${shape}:${ct}`];

const TITLE = `Lab Diamond Price Calculator: Why a 1ct Costs Just ${fmt(round10(r1.p50))}`;
const HOOK = TITLE.split(": ").slice(1).join(": ");
const DESC = `Free lab diamond price calculator. See lab diamond price per carat by shape, color and clarity from ${TOTAL} real listings, plus resale value.`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: URL },
  openGraph: {
    title: TITLE, description: DESC, url: URL, type: "website", siteName: "Diamond Critics",
    images: [{ url: OG, width: 1500, height: 1000, alt: "Lab diamond price calculator with real lab-grown diamond prices" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

const SRC = {
  giaTerms: "https://www.gia.edu/gia-news-press/new-descriptive-terminology-for-laboratory-grown-diamonds",
  giaOct: "https://www.gia.edu/gia-news-press/updated-laboratory-grown-diamond-services-to-launch-october-1",
  giaGG: "https://www.gia.edu/gems-gemology/summer-2024-gia-update-on-laboratory-grown-diamonds",
  ftc: "https://www.ftc.gov/business-guidance/resources/loupe-advertising-diamond-gemstones-pearls",
  jckRap: "https://www.jckonline.com/editorial-article/lab-grown-diamond-rap-list/",
  rapaport: "https://rapaport.com/news/consumer-alert-synthetic-diamond-prices-crashing/",
  street: "https://finance.yahoo.com/markets/commodities/articles/price-diamonds-crashes-lowest-level-181700046.html",
  igi: "https://www.igi.org/",
};

// ── FAQs: shared by the visible section and the FAQPage schema ──
type LinkTo = "round" | "all" | "natural";
const FAQS: { q: string; a: string; link?: LinkTo }[] = [
  // 1. Retail pricing & fair price
  { q: "How much is a 1 carat lab-grown diamond worth right now?", a: `A 1 carat round lab diamond in G color and VS1 clarity sells for about ${fmt(r1.p50)}. Most sell between ${fmt(r1.p10)} and ${fmt(r1.p90)}. Top grades cost more, like this 1.03 carat D-Flawless at ${fmt(F.cheapestDFL1ct![6])}.`, link: "round" },
  { q: "What is the average price per carat for lab-grown diamonds?", a: `It rises with size. A round lab diamond runs about ${fmt(r1.p50)} per carat at 1 carat. At 3 carats it's about ${fmt(r3.p50 / 3)} per carat. That's for G color, VS1 clarity and IGI grading.`, link: "round" },
  { q: "Why is a jeweler quoting me higher than an online diamond price calculator?", a: `Store prices cover rent, staff and markup. Our prices are mostly online sale prices, and ${salePct}% off list was typical. Some sellers also price lab diamonds off the Rapaport list for natural diamonds. JCK reported in 2023 that 57% of lab sellers use that list for every sale.` },
  { q: "How much should a 2 carat D VVS2 lab-grown diamond cost?", a: `About ${fmt(dvvs2)} for a round one with IGI grading. The cheapest real ones in our data start at ${fmt(F.dvvs2_2ct[0][6])}. A GIA report adds about ${pct(GIA_PAIR.medianRatio - 1)}%.`, link: "round" },
  { q: "How much cheaper are lab-grown diamonds than natural diamonds by carat weight?", a: `The gap grows with size. At 1 carat, a lab diamond costs about ${(share(1) * 100).toFixed(1)}% of a natural one. At 3 carats it's about ${(share(3) * 100).toFixed(1)}%. At 5 carats it's about ${(share(5) * 100).toFixed(1)}%.`, link: "natural" },
  { q: "Does the price of a lab-grown diamond include the ring setting or just the loose stone?", a: "Our prices are for the loose diamond only. The ring setting is a separate cost. Always check whether a quote is for the stone or the whole ring." },
  // 2. Resale, buyback & pawn
  { q: "How much is my used lab-grown diamond ring actually worth if I sell it?", a: "Expect very little for the diamond itself. GoBankingRates says lab-grown diamonds often lose up to 90% of the purchase price. The gold in the setting may be worth more than the stone. Our resale calculator gives a range." },
  { q: "What percentage of retail price do lab-grown diamonds resell for?", a: "Often 10% or less of what you paid. GoBankingRates says lab diamonds often lose up to 90% of the purchase price. JCK reports the resale market for lab diamonds is still small." },
  { q: "Why is the resale value of a lab-grown diamond so much lower than what I paid?", a: "New lab diamonds keep getting cheaper. Anyone can get a new one for little money. So demand for used ones is weak, and offers are low." },
  { q: "Will pawn shops or local jewelers buy back a lab-grown diamond?", a: "Some will and many won't. JCK reports there is a secondary market for lab diamonds, but it's small. Expect a low offer, sometimes based on the gold alone." },
  { q: "Where is the best place to sell a pre-owned lab-grown diamond for the highest payout?", a: "Start with the jeweler that sold it, if it has a trade-in or upgrade program. Then compare offers from shops that accept lab diamonds. Keep the grading report, since it builds trust in the stone." },
  { q: "How do I calculate the separate value of the gold setting vs. the lab diamond when selling?", a: "Ask a jeweler to weigh the setting and test the gold. Its value depends on weight, purity and today's gold price. Subtract that from the offer to see what you're paid for the diamond." },
  // 3. Grading, certification & specs
  { q: "Does an IGI or GIA certificate make a lab-grown diamond worth more?", a: `At retail, yes. In our data, the same lab diamond graded by GIA costs a median ${pct(GIA_PAIR.medianRatio - 1)}% more than with IGI. GCAL-graded stones cost about ${pct(GCAL_PAIR.medianRatio - 1)}% more. That's from ${GIA_PAIR.n.toLocaleString("en-US")} matched GIA and IGI pairs.`, link: "round" },
  { q: "How did GIA's new lab-grown diamond grading system affect prices and valuations?", a: "Since October 1, 2025, GIA rates lab diamonds as \"Premium\" or \"Standard\". GIA said it would use descriptive terms rather than its natural-diamond nomenclature. We can't yet measure a price effect in our data, so we won't guess one." },
  { q: "Are HPHT lab-grown diamonds more expensive or valuable than CVD diamonds?", a: "Neither method is better by itself. GIA reports that about 80% of CVD diamonds it has seen since 2020 had post-growth processing. Judge the stone by its grades and report. Our listings don't state the method, so we can't price it." },
  { q: "Which diamond shape has the lowest price per carat in lab-grown diamonds?", a: `${LAB_SHAPE_LABEL[cheapestShape[0]]}, in our data. A 2 carat ${LAB_SHAPE_LABEL[cheapestShape[0]].toLowerCase()} lab diamond costs about ${fmt(cheapestShape[1])} at G-VS1. The priciest shape at that size is ${LAB_SHAPE_LABEL[priciestShape[0]].toLowerCase()}, at about ${fmt(priciestShape[1])}.`, link: "round" },
  { q: "Why do two lab-grown diamonds with the exact same 4Cs have different prices?", a: `The grading lab is the biggest reason. GIA and GCAL stones cost about ${pct(GIA_PAIR.medianRatio - 1)}% more than IGI ones. Sales, measurements and polish also play a part. Two stones can also be priced at different dates.` },
  // 4. Market trends, insurance & appraisal
  { q: "Why do lab-grown diamond prices keep dropping every year?", a: "Production keeps growing. TheStreet reported lab prices fell 74% from 2020 to 2024, citing Edahn Golan Diamond Research and StoneAlgo. It tied the drop to a more than 300% jump in production capacity." },
  { q: "Will lab-grown diamonds ever increase in value or hold value over time?", a: `We don't expect it. In our own check, ${SAME_STONE.n} stones first listed in October or earlier now cost a median ${SAME_STONE.median}% less. Buy a lab diamond to wear, not as an investment.` },
  { q: "Why is my insurance appraisal value so much higher than my diamond's resale value?", a: "An insurance appraisal estimates what it would cost to replace your ring at retail. Resale is what someone would pay you, which is far lower. With lab diamonds, both can fall as new prices drop." },
  { q: "Do I need a separate appraisal to insure a lab-grown diamond engagement ring?", a: "Ask your insurer what it needs. Many accept a receipt or an appraisal. Update it now and then, since lab prices keep changing." },
  { q: "Is a lab-grown diamond worth more than moissanite on the secondhand market?", a: "We don't have moissanite resale data, so we won't guess. Both resell for far less than you paid. Buy either one because you love it, not for resale." },
  { q: "Do lab-grown diamonds show up on standard Rapaport diamond price lists?", a: "The Rapaport Price List is for natural diamonds. In 2023 Rapaport said synthetics trade as low as 98% below its list for natural diamonds. JCK reported that 57% of lab sellers still price off the Rap list." },
  { q: "How do upgrade or trade-in programs calculate the value of my current lab diamond?", a: "Each seller sets its own rules. Ask whether lab diamonds qualify and how the credit is set. Get the rules in writing before you buy." },
  // From our keyword research
  { q: "How much is a 3 carat lab diamond?", a: `About ${fmt(r3.p50)} for a round one in G color and VS1 clarity. Most sell between ${fmt(r3.p10)} and ${fmt(r3.p90)}. A natural diamond with the same specs costs about ${fmt(nat(3))}.`, link: "round" },
  { q: "What is the price range for lab diamond rings?", a: `Start with the stone. Loose lab diamonds in our data run from ${fmt(M.minPrice)} to ${fmt(M.maxPrice)}. Then add the setting. A simple solitaire setting usually costs less than a halo or pavé one.` },
  { q: "Are lab-grown diamonds real diamonds?", a: "Yes. The FTC tells sellers to call them \"laboratory-grown\" or \"laboratory-created\" to show they aren't mined. It says those terms fit only stones with essentially the same properties as a mined diamond." },
  { q: "How does the lab diamond price calculator work?", a: `It uses ${TOTAL} lab diamonds we checked on one day. A model learns what each color, clarity and grading lab adds. Then it reads the price for your size from real stones near that size.` },
  { q: "How accurate is the lab diamond price calculator?", a: `We tested it on ${M.accuracy.tested.toLocaleString("en-US")} stones it never saw. The typical miss was ${(M.accuracy.medianError * 100).toFixed(1)}%. ${Math.round(M.accuracy.coverageP10P90 * 100)}% landed inside the range shown. Lab prices change fast, so check the live listing.` },
];

const STEPS = [
  { name: "Pick the shape", text: "Round, oval, cushion, emerald, pear, radiant, princess, marquise, asscher or heart." },
  { name: "Set the carat weight", text: "Use the slider or type the weight from the grading report." },
  { name: "Choose color and clarity", text: "Most lab diamonds are D to F color and VS1 or better." },
  { name: "Pick the grading lab", text: "IGI, GIA or GCAL. GIA and GCAL stones cost more." },
  { name: "Check a quote", text: "Type the price you were offered to see if it's fair." },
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
      datePublished: "2026-12-15", dateModified: M.newestPriceDate, inLanguage: "en-US", mainEntity: { "@id": `${URL}#tool` },
    },
    {
      "@type": "Article", "@id": `${URL}#article`, headline: TITLE, description: DESC, image: FEATURE,
      author: { "@id": author["@id"] }, publisher: { "@id": publisher["@id"] },
      datePublished: "2026-12-15", dateModified: M.newestPriceDate, mainEntityOfPage: { "@id": `${URL}#page` },
      about: ["Lab-grown diamond", "Lab diamond price", "Lab diamond price per carat", "Diamond price calculator"],
    },
    {
      "@type": "WebApplication", "@id": `${URL}#tool`, name: "Lab Diamond Price Calculator", alternateName: ["Lab Diamond Value Calculator", "Lab-Grown Diamond Price Calculator"], url: URL,
      description: `Free calculator that prices lab-grown diamonds from ${TOTAL} real retail listings.`,
      applicationCategory: "FinanceApplication", operatingSystem: "Web Browser", browserRequirements: "Requires JavaScript",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      featureList: ["Lab diamond price by shape, carat, color, clarity and grading lab", "Price per carat", "Natural diamond comparison", "Resale estimate", "Price quote checker", "Real lab diamonds near your pick", "Lab diamond price chart"],
      author: { "@id": author["@id"] }, publisher: { "@id": publisher["@id"] }, image: FEATURE,
      datePublished: "2026-12-15", dateModified: M.newestPriceDate,
    },
    {
      "@type": "Dataset", "@id": `${URL}#data`, name: "Lab-Grown Diamond Retail Price Snapshot",
      description: `${TOTAL} lab-grown diamond retail listings with shape, carat, color, clarity, cut, grading lab, sale price and list price, checked on ${UPDATED}.`,
      creator: { "@id": publisher["@id"] }, url: URL, temporalCoverage: M.newestPriceDate, isAccessibleForFree: true, license: "https://creativecommons.org/licenses/by/4.0/",
      variableMeasured: ["shape", "carat weight", "color", "clarity", "cut", "grading lab", "sale price (USD)", "list price (USD)"],
    },
    { "@type": "FAQPage", "@id": `${URL}#faq`, mainEntity: FAQS.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    { "@type": "HowTo", "@id": `${URL}#howto`, name: "How to Check a Lab Diamond's Price", totalTime: "PT1M", step: STEPS.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.name, text: s.text, url: `${URL}#calculator` })) },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://diamondcritics.com" },
        { "@type": "ListItem", position: 2, name: "Calculators", item: "https://diamondcritics.com/calculators" },
        { "@type": "ListItem", position: 3, name: "Lab Diamond Price Calculator", item: URL },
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

function Stone({ s, label }: { s?: LabStone | null; label?: boolean }) {
  if (!s) return <>—</>;
  const [id, shape, ct, color, clarity, lb, price] = s;
  return <a href={labStoneUrl(id)} {...aff}>{label ? `${ct.toFixed(2)} ct ${shape} ${color}-${clarity} ${lb} — ` : ""}{fmt(price)}</a>;
}
const Est = ({ v, shape = "round", ct }: { v: number; shape?: string; ct?: number }) => <a href={labSearchUrl({ shape, carat: ct, color: "G", clarity: "VS1" })} {...aff}>{fmt(v)}</a>;
const Nat = ({ ct, shape = "round" }: { ct: number; shape?: string }) => <a href={blueNileSearchUrl({ origin: "natural", shape, carat: ct, color: "G", clarity: "VS1" })} {...aff}>{fmt(nat(ct, shape))}</a>;
function Linked({ text, link }: { text: string; link?: LinkTo }) {
  const url = link === "natural" ? blueNileSearchUrl({ origin: "natural", shape: "round", carat: 1, color: "G", clarity: "VS1" }) : link === "round" ? labSearchUrl({ shape: "round" }) : labSearchUrl();
  return <>{text.split(/(\$[\d,]+)/).map((part, i) => /^\$[\d,]+$/.test(part) ? <a key={i} href={url} {...aff}>{part}</a> : part)}</>;
}
function chunks(text: string): string[] {
  const s = text.split(/(?<=[.!?])\s+(?=[A-Z])/);
  const out: string[] = [];
  for (let i = 0; i < s.length; i += 2) out.push(s.slice(i, i + 2).join(" "));
  return out;
}
const Ext = ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href} target="_blank" rel="noopener noreferrer" style={gold}>{children}</a>;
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
        <thead><tr style={{ background: "#111", color: "#fff" }}>{head.map((h) => <th key={h} style={th}>{h}</th>)}</tr></thead>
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

export default function LabDiamondPriceCalculatorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <div style={{ background: "#141414", padding: "4rem 0 3.25rem" }}>
        <div style={{ maxWidth: "1180px", margin: "0 auto", padding: "0 2rem" }}>
          <nav aria-label="Breadcrumb" style={{ fontFamily: "var(--body)", fontSize: "0.7rem", color: "rgba(255,255,255,0.4)", marginBottom: "1.25rem" }}>
            <Link href="/" style={{ color: "rgba(255,255,255,0.4)" }}>Home</Link> / <Link href="/calculators" style={{ color: "rgba(255,255,255,0.4)" }}>Calculators</Link> / Lab Diamond Price Calculator
          </nav>
          <p style={{ fontFamily: "var(--body)", fontSize: "0.68rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "1rem" }}>
            {TOTAL} real listings · Updated {UPDATED}
          </p>
          <h1 style={{ fontFamily: "var(--heading)", fontWeight: 300, color: "#fff", fontSize: "clamp(2.2rem, 5vw, 4rem)", lineHeight: 1.05, letterSpacing: "-0.025em", maxWidth: "760px", marginBottom: "1.25rem" }}>
            Lab Diamond Price Calculator
            <span style={{ display: "block", fontSize: "0.42em", lineHeight: 1.3, color: "rgba(255,255,255,0.75)", marginTop: "0.6rem", letterSpacing: "0" }}>{HOOK}</span>
          </h1>
          <p style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "rgba(255,255,255,0.6)", lineHeight: 1.75, maxWidth: "620px", marginBottom: "2rem" }}>
            Our lab diamond price calculator shows the fair lab diamond price for any shape, size and grade. It also works as a lab diamond value calculator, with resale shown too.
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
        <LabPriceCalculator />
      </div>

      <div style={{ background: "#fff", padding: "3.5rem 0 5rem" }}>
        <div style={prose}>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/lab-diamond-price-calculator.jpg" alt="Lab diamond price calculator showing lab-grown diamond prices by carat" width={1500} height={1000} loading="lazy" style={{ width: "100%", height: "auto", display: "block", marginBottom: "2.5rem" }} />

          <div style={{ background: "#fafaf8", border: "1px solid #e8e4dc", borderTop: "3px solid var(--gold)", padding: "1.5rem 1.75rem", marginBottom: "2rem" }}>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "0.5rem" }}>60-Second Summary</p>
            <ul style={{ fontFamily: "var(--body)", fontSize: "0.95rem", color: "#333", lineHeight: 1.75, paddingLeft: "1.25rem", margin: 0 }}>
              <li><strong>Lab diamonds are cheap now.</strong> A 1 ct round in G-VS1 sells for about <Est v={r1.p50} ct={1} />. Here&apos;s a real one at <Stone s={ex("round", 1)} />.</li>
              <li><strong>The gap with natural grows with size.</strong> At 1 ct you pay {(share(1) * 100).toFixed(1)}% of natural. At 5 ct you pay {(share(5) * 100).toFixed(1)}%.</li>
              <li><strong>The grading lab changes the price.</strong> The same stone costs about {pct(GIA_PAIR.medianRatio - 1)}% more with a GIA report than an IGI one.</li>
              <li><strong>Resale is close to zero.</strong> Lab diamonds often lose up to 90% of what you paid.</li>
              <li>→ Best value to start with: a 2 ct round lab diamond, like this one at <Stone s={ex("round", 2)} />.</li>
            </ul>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.85rem", color: "#666", marginTop: "0.75rem", marginBottom: 0 }}>
              Priority: buy a lab diamond to wear, not to resell. Then pick the size you love.
            </p>
          </div>

          <Table
            head={["Quick pick", "Real lab diamond", "Price", "What this means"]}
            rows={[
              ["Entry", "1 ct round", <Stone key="a" s={ex("round", 1)} />, "A real 1 carat diamond for a few hundred dollars."],
              ["Best value", "2 ct round", <Stone key="b" s={ex("round", 2)} />, "Twice the size for a small step up in price."],
              ["Fancy shape", "2 ct oval", <Stone key="c" s={ex("oval", 2)} />, "Looks bigger than a round of the same weight."],
              ["Statement", "3 ct round", <Stone key="d" s={ex("round", 3)} />, "A big stone that costs tens of thousands in natural."],
            ]}
          />
          <p style={pStyle}><strong>Verdict:</strong> Size is cheap in lab diamonds. Most people get the best value at 1.5 to 3 carats in E to G color.</p>

          <h2 style={h2Style}>Lab Diamond Price Per Carat</h2>
          <p style={pStyle}>
            Short answer: the lab diamond price per carat rises with size, but slowly. These are middle prices for a round lab diamond in G color, VS1 clarity, graded by IGI.
          </p>
          <p style={pStyle}>
            The table also shows a natural diamond with the same specs. That&apos;s where lab diamonds really stand out. See our <Link href="/lab-grown-vs-natural-diamond-price" style={gold}>lab vs natural price guide</Link> for more.
          </p>
          <Table
            head={["Carat", "Lab price", "Per carat", "Natural, same specs", "Lab as % of natural", "Real lab example", "What this means"]}
            rows={SIZES.map((ct) => {
              const b = lab(ct);
              return [`${ct} ct`, <Est key="a" v={b.p50} ct={ct} />, <Est key="pc" v={b.p50 / ct} ct={ct} />, <Nat key="n" ct={ct} />, `${(share(ct) * 100).toFixed(1)}%`, <Stone key="s" s={ex("round", ct)} label />,
                ct <= 1 ? "Easy entry. A ring-ready stone for a few hundred dollars." : ct <= 2 ? "The sweet spot. Big look, small bill." : ct <= 3 ? "Natural stones cost tens of thousands here." : "Huge stones for the price of a small natural one."];
            })}
          />
          <p style={pStyle}><strong>Verdict:</strong> Bigger lab diamonds cost more per carat, but nothing like natural ones. Going from 1 to 3 carats roughly doubles the per-carat price. In natural, it multiplies it many times over.</p>
          <Quote>When I compare a 3 carat lab diamond with a 1 carat natural one, the price is close. That&apos;s the trade-off I walk clients through first.</Quote>
          <p style={pStyle}>→ Pick: <Stone s={ex("round", 1.5)} label />.</p>

          <h2 style={h2Style}>The Shrinking Share: Why Bigger Lab Diamonds Save You More</h2>
          <p style={pStyle}>
            The bigger the stone, the smaller the lab price is next to natural. At 1 carat a lab diamond costs {(share(1) * 100).toFixed(1)}% of a natural one. At 5 carats it costs {(share(5) * 100).toFixed(1)}%.
          </p>
          <p style={pStyle}>
            We call this the Shrinking Share. Natural prices climb steeply with size because big natural stones are rare. Lab diamonds aren&apos;t rare, so their prices climb gently.
          </p>
          <Table
            head={["Carat", "Natural G-VS1", "Lab G-VS1", "You save", "What this means"]}
            rows={[1, 2, 3, 5].map((ct) => [`${ct} ct`, <Nat key="n" ct={ct} />, <Est key="l" v={lab(ct).p50} ct={ct} />, <Est key="sv" v={nat(ct) - lab(ct).p50} ct={ct} />,
              ct === 1 ? "Already a big saving." : ct === 2 ? "You save tens of thousands." : ct === 3 ? "You save more than a car costs." : "Natural is a luxury purchase. Lab is a ring budget."])}
          />
          <p style={pStyle}><strong>Verdict:</strong> If size matters most to you, lab diamonds win by a mile. If rarity and long-term value matter, natural is the only choice.</p>

          <h2 style={h2Style}>Lab Diamond Price by Shape</h2>
          <p style={pStyle}>
            {LAB_SHAPE_LABEL[cheapestShape[0]]} is the cheapest lab shape per carat in our data. That&apos;s the opposite of natural diamonds, where round is among the priciest shapes. Our <Link href="/round-diamond-price-calculator" style={gold}>round</Link>, <Link href="/oval-diamond-price-calculator" style={gold}>oval</Link>, <Link href="/cushion-cut-diamond-price-calculator" style={gold}>cushion</Link>, <Link href="/pear-diamond-price-calculator" style={gold}>pear</Link>, <Link href="/heart-diamond-price-calculator" style={gold}>heart</Link>, <Link href="/princess-cut-diamond-price-calculator" style={gold}>princess</Link>, <Link href="/radiant-cut-diamond-price-calculator" style={gold}>radiant</Link>, <Link href="/asscher-cut-diamond-price-calculator" style={gold}>asscher</Link>, <Link href="/marquise-diamond-price-calculator" style={gold}>marquise</Link> and <Link href="/emerald-cut-diamond-price-calculator" style={gold}>emerald cut</Link> calculators price each shape in more detail.
          </p>
          <Table
            head={["Shape (2 ct, G-VS1, IGI)", "Middle price", "Real lab example", "What this means"]}
            rows={shapes2.map(([sh, v]) => [LAB_SHAPE_LABEL[sh], <Est key="a" v={v} shape={sh} ct={2} />, <Stone key="s" s={ex(sh, 2)} label />,
              sh === cheapestShape[0] ? "The cheapest shape here. Great value." : v - cheapestShape[1] < 120 ? "Close to the cheapest." : "Costs a little more for the same weight."])}
          />
          <p style={pStyle}><strong>Verdict:</strong> Shape barely changes lab prices. All ten shapes sit within about <Est v={priciestShape[1] - cheapestShape[1]} ct={2} /> of each other at 2 carats.</p>
          <p style={pStyle}>Pick the shape you love. Compare them in our <Link href="/diamond-shapes-guide" style={gold}>shapes guide</Link>.</p>

          <h2 style={h2Style}>The Certificate Premium: GIA Costs About {pct(GIA_PAIR.medianRatio - 1)}% More Than IGI</h2>
          <p style={pStyle}>
            Same diamond, different report, different price.
          </p>
          <p style={pStyle}>
            We matched {GIA_PAIR.n.toLocaleString("en-US")} GIA stones with IGI stones of the same specs. Shape, color, clarity and size all matched. The GIA stone cost a median {pct(GIA_PAIR.medianRatio - 1)}% more.
          </p>
          <p style={pStyle}>
            We call this the Certificate Premium. Take two {GIA_PAIR.a[2]} ct {GIA_PAIR.a[1]} {GIA_PAIR.a[3]}-{GIA_PAIR.a[4]} stones. The GIA one sells for <Stone s={GIA_PAIR.a} /> and the IGI one for <Stone s={GIA_PAIR.b} />.
          </p>
          <Table
            head={["Grading lab", "Lab diamonds in our data", "Price vs IGI", "What this means"]}
            rows={[
              ["IGI", M.gradeCounts.lab.IGI.toLocaleString("en-US"), "Base", "Most lab diamonds. The value choice."],
              ["GIA", M.gradeCounts.lab.GIA.toLocaleString("en-US"), `+${pct(GIA_PAIR.medianRatio - 1)}%`, "Pricier for the same specs."],
              ["GCAL", M.gradeCounts.lab.GCAL.toLocaleString("en-US"), `+${pct(GCAL_PAIR.medianRatio - 1)}%`, "Pricier, and few stones to choose from."],
            ]}
          />
          <p style={pStyle}><strong>Verdict:</strong> For most lab diamonds, IGI is fine and saves money. Check any report number on the <Ext href={SRC.igi}>IGI</Ext> or <Ext href="https://www.gia.edu/">GIA</Ext> website before you pay.</p>
          <p style={pStyle}>
            GIA changed how it grades lab diamonds. <Ext href={SRC.giaOct}>GIA</Ext> said it would launch revised lab-grown services on October 1, 2025. It now uses descriptive terms like &ldquo;Premium&rdquo; or &ldquo;Standard&rdquo; instead of its natural-diamond scales.
          </p>
          <Quote>When I read a lab diamond report, I check the lab first and the grades second. Two stones with the same grades can be a few hundred dollars apart for that reason alone.</Quote>

          <h2 style={h2Style}>1, 2, 3, 4 and 5 Carat Lab Diamond Price</h2>
          <p style={pStyle}>
            Here are real lab diamonds near each size, across the most popular shapes. Each one is a single stone you can open and check.
          </p>
          <Table
            head={["Size", "Round", "Oval", "Emerald", "Cushion", "What this means"]}
            rows={[1, 2, 3, 4, 5].map((ct) => [`${ct} carat`, <Stone key="r" s={ex("round", ct)} />, <Stone key="o" s={ex("oval", ct)} />, <Stone key="e" s={ex("emerald", ct)} />, <Stone key="c" s={ex("cushion", ct)} />,
              ct === 1 ? "Every shape is affordable here." : ct === 2 ? "The most popular size for rings." : ct === 3 ? "Big presence. Still a few thousand dollars." : "Statement stones. Check the report closely."])}
          />
          <p style={pStyle}><strong>Verdict:</strong> A 2 carat lab diamond is the sweet spot for most budgets. Real examples differ in color and clarity, so use the calculator for your exact specs.</p>
          <p style={pStyle}>→ Pick: <Stone s={ex("oval", 2)} label />.</p>

          <h2 style={h2Style}>What Color and Clarity Add to a Lab Diamond Price</h2>
          <p style={pStyle}>
            Lab diamonds are sold mostly in top grades. In our data, {topColorShare}% of lab diamonds are D or E color. Going from G to D color adds about {pct(dVsG)}%.
          </p>
          <p style={pStyle}>
            Clarity matters more at the top. VVS2 adds about {pct(vvs2VsVs1)}% over VS1. Flawless adds about {pct(flVsVs1)}%, yet you won&apos;t see the difference without magnification.
          </p>
          <Table
            head={["2 ct round, IGI", "Middle price", "What this means"]}
            rows={[
              ["G-VS1", <Est key="a" v={lab(2).p50} ct={2} />, "Our reference grade. Clean to the eye."],
              ["D-VS1", <Est key="b" v={lab(2, "round", { color: "D" }).p50} ct={2} />, "Top color for a small step up."],
              ["G-VVS2", <Est key="c" v={lab(2, "round", { clarity: "VVS2" }).p50} ct={2} />, "Cleaner, but you won't see it."],
              ["D-VVS2", <Est key="d" v={dvvs2} ct={2} />, "A popular top grade."],
              ["D-FL", <Est key="e" v={lab(2, "round", { color: "D", clarity: "FL" }).p50} ct={2} />, "Flawless costs much more for no visible gain."],
            ]}
          />
          <p style={pStyle}><strong>Verdict:</strong> Buy VS1 or VS2 and spend the savings on size. Read more in our <Link href="/vs1-clarity-diamonds" style={gold}>VS1 clarity guide</Link> and <Link href="/vvs2-diamond-clarity" style={gold}>VVS2 clarity guide</Link>.</p>

          <h2 style={h2Style}>Why Lab Diamond Prices Keep Falling</h2>
          <p style={pStyle}>
            Production keeps growing. <Ext href={SRC.street}>TheStreet</Ext> reported lab prices fell 74% from 2020 to 2024, citing Edahn Golan Diamond Research and StoneAlgo. It tied the drop to a more than 300% jump in production capacity.
          </p>
          <p style={pStyle}>
            We see it in our own data too. We matched {SAME_STONE.n} lab diamonds first listed in October or earlier with today&apos;s listings. They now cost a median {SAME_STONE.median}% less, from {SAME_STONE.lo}% to {SAME_STONE.hi}% less.
          </p>
          <p style={pStyle}>
            That&apos;s a small sample, so treat it as a sign, not a rule. Prices we checked a week apart didn&apos;t change at all.
          </p>

          <h2 style={h2Style}>The Resale Cliff: What a Lab Diamond Is Worth After You Buy It</h2>
          <p style={pStyle}>
            Expect very little back. <Ext href={SOURCES.goBankingRates.url}>GoBankingRates</Ext> says lab-grown diamonds often lose up to 90% of the purchase price. <Ext href={SOURCES.jck.url}>JCK</Ext> reports the resale market for lab diamonds is still small.
          </p>
          <p style={pStyle}>
            We call this the Resale Cliff. A 2 carat lab diamond at <Est v={r2.p50} ct={2} /> may bring back about <Est v={r2.p50 * LAB.roughShare} ct={2} /> or less. Try our <Link href="/diamond-resale-value-calculator" style={gold}>diamond resale calculator</Link> for a range.
          </p>
          <Quote>I tell every client the same thing. A lab diamond is a beautiful stone to wear, not an asset to sell later.</Quote>

          <h2 style={h2Style}>HPHT vs CVD, Rapaport and Disclosure</h2>
          <p style={pStyle}>
            Growth method doesn&apos;t set the price on its own. <Ext href={SRC.giaGG}>GIA</Ext> reports that about 80% of CVD diamonds it has seen since 2020 had post-growth processing. Judge the stone by its grades and report.
          </p>
          <p style={pStyle}>
            The Rapaport Price List covers natural diamonds. In 2023, <Ext href={SRC.rapaport}>Rapaport</Ext> said synthetics trade as low as 98% below its list for natural diamonds. <Ext href={SRC.jckRap}>JCK</Ext> reported that 57% of lab sellers still price off that list.
          </p>
          <p style={pStyle}>
            Sellers must say the stone is lab-grown. The <Ext href={SRC.ftc}>FTC</Ext> tells sellers to use terms like &ldquo;laboratory-grown&rdquo; or &ldquo;laboratory-created.&rdquo;
          </p>

          <h2 style={h2Style}>How We Built This Calculator</h2>
          <p style={pStyle}>
            We checked {TOTAL} lab diamond listings on {UPDATED}, from the cheapest to the most expensive. Each listing shows the 4Cs, the grading lab and the price.
          </p>
          <p style={pStyle}>
            First, a model learns what each color, clarity and grading lab adds. Then it reads the price for your size from real stones near that size. Bigger never costs less.
          </p>
          <p style={pStyle}>
            We tested it on {M.accuracy.tested.toLocaleString("en-US")} stones it never saw. The typical miss was {(M.accuracy.medianError * 100).toFixed(1)}%, and {Math.round(M.accuracy.coverageP10P90 * 100)}% landed inside the range shown.
          </p>
          <h3 style={h3Style}>Pros: what it does well</h3>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            <li>Uses one fresh day of prices, so old prices don&apos;t skew it.</li>
            <li>Covers ten shapes from about 0.3 to 11 carats.</li>
            <li>Shows natural price, resale and a quote checker side by side.</li>
            <li>Links to real lab diamonds you can check yourself.</li>
          </ul>
          <h3 style={h3Style}>Cons: its limits</h3>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            <li>Few lab diamonds sell below H color or below SI1, so we leave those out.</li>
            <li>Lab prices change often. Recheck before you buy.</li>
            <li>Listings don&apos;t say HPHT or CVD, so growth method isn&apos;t priced.</li>
            <li>Prices are for loose stones, not rings.</li>
            <li>Natural prices come from our natural diamond data, collected over recent months.</li>
          </ul>

          <h2 style={h2Style}>Recent Update</h2>
          <p style={pStyle}>
            {UPDATED}: we launched the lab diamond price calculator with {TOTAL} lab diamonds across ten shapes. It includes the natural comparison, the resale estimate and the quote checker.
          </p>

          <h2 style={h2Style}>Expert Summary</h2>
          <p style={pStyle}><Link href="/about-farzana" style={gold}>Farzana Hasan, diamond expert</Link>, put this page together.</p>
          <p style={pStyle}>
            Her advice is simple. Buy a lab diamond for the size and look you love, not for resale.
          </p>
          <p style={pStyle}>
            We recommend an IGI-graded stone in E to G color and VS1 or VS2 clarity. Choose the shape you like best.
          </p>

          <h2 style={h2Style}>Best Lab Diamond for You</h2>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            <li><strong>Tight budget:</strong> a 1 ct round. Try <Stone s={ex("round", 1)} label />.</li>
            <li><strong>Best value:</strong> a 2 ct round or oval. Try <Stone s={ex("round", 2)} label />.</li>
            <li><strong>Big look:</strong> a 3 ct elongated shape. Try <Stone s={ex("oval", 3)} label />.</li>
            <li><strong>Top grade:</strong> D-Flawless for the bragging rights. Try <Stone s={F.cheapestDFL1ct} label />.</li>
          </ul>
          <p style={pStyle}>
            Picking a ring too? See our <Link href="/blue-nile-lab-grown-diamond-rings-review" style={gold}>lab-grown diamond rings review</Link>.
          </p>

          <h2 style={h2Style}>Frequently Asked Questions</h2>
          {FAQS.map(({ q, a, link }) => (
            <div key={q} style={{ marginBottom: "1.25rem", borderBottom: "1px solid #eee", paddingBottom: "1.25rem" }}>
              <h3 style={{ ...h3Style, marginTop: 0 }}>{q}</h3>
              {chunks(a).map((c, i, arr) => <p key={i} style={{ ...pStyle, marginBottom: i === arr.length - 1 ? 0 : "0.75rem" }}><Linked text={c} link={link} /></p>)}
            </div>
          ))}

          <h2 style={h2Style}>Sources</h2>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem", fontSize: "0.9rem" }}>
            <li><Ext href={SRC.giaTerms}>GIA — New Descriptive Terminology for Laboratory-Grown Diamonds</Ext> (June 2025).</li>
            <li><Ext href={SRC.giaOct}>GIA — Updated Laboratory-Grown Diamond Services Launch October 1</Ext> (August 2025).</li>
            <li><Ext href={SRC.giaGG}>GIA Gems &amp; Gemology — Lab-Grown Diamond Update</Ext> (Summer 2024): CVD processing.</li>
            <li><Ext href={SRC.ftc}>FTC — Advertising Diamonds, Gemstones and Pearls</Ext>: lab-grown disclosure.</li>
            <li><Ext href={SRC.rapaport}>Rapaport — Consumer Alert: Synthetic Diamond Prices Crashing</Ext> (November 2023).</li>
            <li><Ext href={SRC.jckRap}>JCK — Lab-Grown Sellers and the Rap List</Ext> (January 2023).</li>
            <li><Ext href={SRC.street}>TheStreet via Yahoo Finance — Diamond prices</Ext> (April 2026): lab price decline.</li>
            <li><Ext href={SOURCES.goBankingRates.url}>GoBankingRates — Diamond Resale Value</Ext> and <Ext href={SOURCES.jck.url}>JCK — Lab-Grown Resale</Ext>.</li>
            <li>Diamond Critics price data: {TOTAL} lab diamond listings, checked {UPDATED}.</li>
          </ul>

          <h2 style={h2Style}>See Also</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "0.5rem 1.5rem", fontFamily: "var(--body)", fontSize: "0.9rem" }}>
            {[
              ["/calculators", "All Calculators"],
              ["/diamond-price-calculator", "Diamond Price Calculator"],
              ["/diamond-resale-value-calculator", "Diamond Resale Calculator"],
              ["/round-diamond-price-calculator", "Round Diamond Price Calculator"],
              ["/oval-diamond-price-calculator", "Oval Diamond Price Calculator"],
              ["/cushion-cut-diamond-price-calculator", "Cushion Cut Diamond Price Calculator"],
              ["/pear-diamond-price-calculator", "Pear Diamond Price Calculator"],
              ["/heart-diamond-price-calculator", "Heart Diamond Price Calculator"],
              ["/princess-cut-diamond-price-calculator", "Princess Cut Diamond Price Calculator"],
              ["/radiant-cut-diamond-price-calculator", "Radiant Cut Diamond Price Calculator"],
              ["/asscher-cut-diamond-price-calculator", "Asscher Cut Diamond Price Calculator"],
              ["/marquise-diamond-price-calculator", "Marquise Diamond Price Calculator"],
              ["/emerald-cut-diamond-price-calculator", "Emerald Cut Diamond Price Calculator"],
              ["/lab-grown-vs-natural-diamond-price", "Lab vs Natural Diamond Price"],
              ["/blue-nile-lab-grown-vs-natural-price", "Lab vs Natural: Real Prices"],
              ["/blue-nile-lab-grown-diamond-rings-review", "Lab-Grown Diamond Rings Review"],
              ["/lab-grown-cushion-cut-diamond", "Lab-Grown Cushion Cut Diamond"],
              ["/vs1-clarity-diamonds", "VS1 Clarity Guide"],
              ["/vvs2-diamond-clarity", "VVS2 Clarity Guide"],
              ["/diamond-shapes-guide", "Diamond Shapes Guide"],
            ].map(([href, l]) => (
              <Link key={href} href={href} style={{ color: "var(--gold)", textDecoration: "none", lineHeight: 1.6 }}>→ {l}</Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
