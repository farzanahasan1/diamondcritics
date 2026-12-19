import type { Metadata } from "next";
import Link from "next/link";
import PearlCalculator from "@/components/PearlCalculator";
import pModel from "@/data/pearl-model.json";
import pPieces from "@/data/pearl-pieces.json";
import { pearlBand, pearlCount, pearlPieceUrl, pearlSearchUrl, type PearlModel, type PearlPiece, type PearlType, type PearlStyle, type PearlInput } from "@/lib/pearlModel";

const M = pModel as unknown as PearlModel;
const PIECES = pPieces as unknown as PearlPiece[];
const URL = "https://diamondcritics.com/pearl-value-calculator";
const FEATURE = "https://diamondcritics.com/images/pearl-value-calculator.jpg";
const OG = "https://diamondcritics.com/images/og/pearl-value-calculator.jpg";
const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const monthYear = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
const UPDATED = monthYear(M.newestPriceDate);
const TOTAL = M.total;

// ── Real pieces we cite (ids from the dataset; the build fails if one goes missing) ──
const byId = new Map(PIECES.map((p) => [p[0], p]));
function P(id: number): PearlPiece {
  const p = byId.get(id);
  if (!p) throw new Error(`pearl piece ${id} missing from dataset`);
  return p;
}
const FW16_7 = P(194184), AK16_7 = P(194702);
const FW18 = { s4: P(201535), s6: P(201518), s7: P(201570), s8: P(201618) };
const AK16 = { s65: P(201602), s7: P(194702), s8: P(195813) };
const FW_LEN = [P(194184), P(201570), P(201571), P(201572), P(201573)]; // 16/18/20/24/36", 7–7.5 mm, 14K white
const AK_LEN: (PearlPiece | null)[] = [P(194702), null, P(201489), P(201608), P(201609)]; // same lengths, Akoya 7–7.5 mm, 18K
const TA_DROP = P(194423);
const STUDS = {
  fw: [P(201166), P(194513), P(194514), P(194208)],
  ak: [P(202460), P(194704), P(202461)],
  ta: [P(194691), P(194692), P(194717)],
  ss: [P(194505)],
};
const SS_STRAND = P(195708), FW_BIG1 = P(194684), FW_BIG2 = P(202489), AK18_8 = P(201615);
const PINK_STUD = P(194186), PINK_NECK = P(315768), BAROQUE1 = P(316103), BAROQUE2 = P(194212), TA_PEND = P(194436), CHEAPEST = P(194181);
const DISC_EX = P(201609);
const MOP_URL = "https://www.bluenile.com/jewelry/necklaces/17-petite-turquoise-and-mother-of-pearl-locket-pendant-in-18k-yellow-gold-item-195954?a_aid=69d7c31a91b8d&a_cid=55e51e63&chan=Calculator";

// ── Facts from the data ──
const typeGap = AK16_7[8] / FW16_7[8];
const est = (i: Partial<PearlInput> & { type: PearlType; style: PearlStyle; mm: number }) => pearlBand(M, { metal: "gold14", diamonds: false, ...i }).p50;
const sameMetal = est({ type: "akoya", style: "strand", mm: 7.25, len: 18 }) / est({ type: "freshwater", style: "strand", mm: 7.25, len: 18 });
const perMm = est({ type: "freshwater", style: "strand", mm: 8.5, len: 18 }) / est({ type: "freshwater", style: "strand", mm: 7.5, len: 18 }) - 1;
const coef = (n: string) => Math.exp(M.beta[M.names.indexOf(n)]) - 1;
const gold18 = coef("gold18"), diaUp = coef("diamonds"), silverDown = 1 - Math.exp(M.beta[M.names.indexOf("silver")]);
const fw8 = est({ type: "freshwater", style: "strand", mm: 8, len: 18 }), fw10 = est({ type: "freshwater", style: "strand", mm: 10, len: 18 });
const sorted = [...PIECES].sort((a, b) => a[8] - b[8]);
const median = sorted[Math.floor(sorted.length / 2)][8];
const onSale = PIECES.filter((p) => p[9]).length;
const discCount: Record<number, number> = {};
PIECES.filter((p) => p[9]).forEach((p) => { const d = Math.round((1 - p[8] / p[9]!) * 100); discCount[d] = (discCount[d] || 0) + 1; });
const topDisc = Object.entries(discCount).sort((a, b) => b[1] - a[1])[0];
// one real example per markdown level: the piece closest to the middle price
const discExample = (d: number) => PIECES.filter((p) => p[9] && Math.round((1 - p[8] / p[9]) * 100) === d).sort((a, b) => Math.abs(Math.log(a[8] / 531)) - Math.abs(Math.log(b[8] / 531)))[0];
const saleShare = Math.round((1 - M.medianSaleToList) * 100);
const strandsOf = (t: number) => PIECES.filter((p) => p[1] === t && p[2] === 0 && !/triple|three-strand/i.test(p[11])).map((p) => p[8]);
const fwStr = strandsOf(0), akStr = strandsOf(1);
const onePearl = FW18.s7[8] / pearlCount(18, 7.25);
const typeStats = M.types.map((t, ti) => {
  const ps = PIECES.filter((p) => p[1] === ti).sort((a, b) => a[8] - b[8]);
  return { t, n: ps.length, lo: ps[0], mid: ps[Math.floor(ps.length / 2)], hi: ps[ps.length - 1] };
});
const TYPE_LABEL: Record<PearlType, string> = { freshwater: "Freshwater", akoya: "Akoya", tahitian: "Tahitian (black)", southsea: "South Sea" };

const TITLE = `Pearl Value Calculator: Why Akoya Costs ${typeGap.toFixed(1)}x Freshwater`;
const HOOK = TITLE.split(": ").slice(1).join(": ");
const DESC = `Free pearl value calculator and pearl price guide. Price freshwater, Akoya, Tahitian and South Sea pearl jewelry from ${TOTAL} real listings.`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: URL },
  openGraph: {
    title: TITLE, description: DESC, url: URL, type: "website", siteName: "Diamond Critics",
    images: [{ url: OG, width: 1500, height: 1000, alt: "Pearl value calculator with real pearl jewelry prices" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

const GIA = {
  pearl: "https://www.gia.edu/pearl",
  quality: "https://www.gia.edu/pearl-quality-factor",
  desc: "https://www.gia.edu/pearl-description",
  june: "https://www.gia.edu/birthstones/june-birthstones",
};

// ── FAQs: shared by the visible section and the FAQPage schema ──
type LinkTo = PearlType | "all";
const FAQS: { q: string; a: string; link?: LinkTo }[] = [
  // General & single pearl pricing
  { q: "How much is a real pearl worth?", a: `It depends on type, size and luster. In our data, real pearl jewelry sells from ${fmt(sorted[0][8])} to ${fmt(sorted[sorted.length - 1][8])}. The middle piece sells for ${fmt(median)}. Use the calculator to price your exact piece.`, link: "all" },
  { q: "How much does one single pearl cost?", a: `Less than you'd think inside a strand. An 18-inch freshwater strand of 7–7.5 mm pearls sells for ${fmt(FW18.s7[8])}. That's about ${pearlCount(18, 7.25)} pearls, or roughly ${fmt(onePearl)} each with the clasp. A pair of 8 mm freshwater studs sells for ${fmt(STUDS.fw[2][8])}.`, link: "freshwater" },
  { q: "How much is a pearl worth per carat or per gram?", a: "Cultured pearl jewelry isn't sold by the carat or gram. It's priced by size in millimeters, pearl type and quality. Our listings don't give weights, so we won't quote a per-gram price. Use the millimeter size in the calculator instead." },
  { q: "Why are real pearls so expensive?", a: "Fine ones are hard to find. GIA says centuries of pearl fishing decimated the natural pearl beds. Cultured pearls now make up the vast majority of sales. A matched strand also needs dozens of pearls that look alike." },
  { q: "What is the average price of a real pearl?", a: `The middle pearl piece in our data sells for ${fmt(median)}. Freshwater pieces run lower, with a middle of ${fmt(typeStats[0].mid[8])}. South Sea pieces run higher, with a middle of ${fmt(typeStats[3].mid[8])}.`, link: "all" },
  // Pearl types & varieties
  { q: "How much do freshwater pearls cost vs saltwater pearls?", a: `Freshwater costs far less. A 16-inch freshwater strand of 7–7.5 mm pearls sells for ${fmt(FW16_7[8])}. A 16-inch Akoya strand of the same size sells for ${fmt(AK16_7[8])}. Tahitian and South Sea pearls are saltwater too, and they cost more again.`, link: "all" },
  { q: "How much is a South Sea pearl necklace worth?", a: `We found one South Sea strand. It's 11–13.9 mm in 18K white gold and sells for ${fmt(SS_STRAND[8])}. That's the priciest piece in our data. South Sea studs start near ${fmt(STUDS.ss[0][8])} for 9–9.5 mm.`, link: "southsea" },
  { q: "Why are Akoya pearls more expensive than freshwater pearls?", a: `Part of it is the pearl and part is the gold. With the same metal, our model prices Akoya about ${sameMetal.toFixed(1)}x freshwater. Most Akoya pieces we found use 18K gold, which adds about ${Math.round(gold18 * 100)}%. GIA notes freshwater pearls are often grown many at a time.` },
  { q: "How much are black Tahitian pearls worth?", a: `Tahitian studs in 18K white gold sell for ${fmt(STUDS.ta[0][8])} at 9–9.5 mm. Studs at 11–12 mm sell for ${fmt(STUDS.ta[2][8])}. A Tahitian pendant in sterling silver starts at ${fmt(TA_PEND[8])}. GIA says Tahitian pearls can be gray, black or brown.`, link: "tahitian" },
  { q: "What is the most expensive type of pearl in the world?", a: "Among cultured pearls in our data, South Sea pearls cost the most. GIA says South Sea pearls are coveted for their large size. Natural pearls can cost far more, but none were in our listings." },
  { q: "How much do baroque pearls cost compared to round pearls?", a: `Baroque pearls usually cost less. GIA lists shape as one of its seven value factors. In our data, baroque freshwater pieces sell for ${fmt(BAROQUE1[8])} to ${fmt(BAROQUE2[8])}. They're small or set in silver, so it isn't a perfect comparison.`, link: "freshwater" },
  // Jewelry & size
  { q: "How much does a real pearl necklace cost?", a: `Freshwater strands start at ${fmt(Math.min(...fwStr))} in our data. Akoya strands start at ${fmt(Math.min(...akStr))}. Pearl size, length and gold type move the price most.`, link: "all" },
  { q: "How much are real pearl earrings worth?", a: `Freshwater studs start at ${fmt(STUDS.fw[0][8])} for 6 mm. Akoya studs start at ${fmt(STUDS.ak[0][8])}, and Tahitian studs at ${fmt(STUDS.ta[0][8])}. Bigger pearls cost more, so set your size in the calculator. The Type Tax table above lists every size we found.`, link: "all" },
  { q: "How much does an 8mm vs 10mm pearl strand cost?", a: `For an 18-inch freshwater strand in 14K gold, our model says about ${fmt(fw8)} at 8 mm. At 10 mm it's about ${fmt(fw10)}. A real 18-inch Akoya strand of 8–8.5 mm sells for ${fmt(AK18_8[8])}.`, link: "all" },
  { q: "How much do Mikimoto pearls cost and why are they expensive?", a: "We don't track Mikimoto prices, so we won't quote any. Famous brand names often add a premium over the pearls alone. Judge any strand by GIA's seven value factors. Then compare it with our calculator." },
  // Valuation, authenticity & resale
  { q: "How do I know if my pearls are worth anything?", a: "Start with type, size and luster. Then enter them in the calculator for a retail range. GIA says luster might be the most important of the seven value factors. For natural vs cultured, only a lab report gives a sure answer." },
  { q: "Do real pearls hold their value or appreciate over time?", a: "Cultured pearl jewelry rarely gains value. We haven't found reliable resale figures, so we won't guess a number. Expect offers well below what you paid at retail. Natural pearls with lab reports are a different market." },
  { q: "How much are vintage or antique natural pearls worth?", a: "First find out if they're natural or cultured. GIA says natural pearls form without human help of any kind. Only a lab can confirm that. Our calculator prices modern cultured pearls, not antiques." },
  { q: "Where can I get old pearls appraised for free?", a: "Free written appraisals are rare. A local jeweler may take a quick look at no charge. A written appraisal usually costs a fee. A lab report identifies the pearl, but it doesn't set a dollar value." },
  // From keyword research
  { q: "What makes a pearl necklace worth the price?", a: "GIA names seven value factors. Size, shape and color come first. Then luster, surface, nacre quality and matching. For a necklace, length and the clasp metal add to the price too." },
  { q: "Are black pearls worth the higher price?", a: `If you love the dark color, yes. Tahitian studs of 9–9.5 mm sell for ${fmt(STUDS.ta[0][8])}. Freshwater studs of 9 mm sell for ${fmt(STUDS.fw[3][8])}. The Tahitian pair is in 18K gold, which explains part of the gap.`, link: "tahitian" },
  { q: "What is mother of pearl, and how much is it worth?", a: "It's the shiny layer lining the inside of a shell. It's cut into flat pieces, not grown as a round pearl. A turquoise and mother-of-pearl locket we checked sells for $1,920. Most of that price is the 18K gold and design." },
  { q: "How much are pink pearls worth?", a: `Pink freshwater pearls cost about the same as white ones. Pink freshwater studs of 7 mm sell for ${fmt(PINK_STUD[8])}. A pink freshwater necklace of 6–7 mm sells for ${fmt(PINK_NECK[8])}.`, link: "freshwater" },
  { q: "What is an oyster pearl?", a: "GIA says pearls grow inside a saltwater or freshwater mollusk, either an oyster or a mussel. Akoya, Tahitian and South Sea pearls come from saltwater oysters. GIA names the species Pinctada fucata, Pinctada margaritifera and Pinctada maxima." },
  { q: "Is pearl the June birthstone?", a: "Yes. GIA says pearl is the birthstone for June. It shares the month with alexandrite and moonstone." },
  { q: "How do you care for pearls?", a: "GIA rates pearls 2.5 to 3.0 on the Mohs scale, so they scratch easily. Put on perfume and makeup before your pearls. Wipe them with a soft, damp cloth after wearing. Store them apart from other jewelry, and never in a plastic bag." },
  // About the calculator
  { q: "How does the pearl value calculator work?", a: `It compares your piece with ${TOTAL} real pearl jewelry listings. Our model learns how each detail changes the price. That includes type, size, length and metal. You pick a luster tier to place your piece in the range.` },
  { q: "How accurate is the pearl value calculator?", a: `We tested it on pieces it never saw. ${Math.round(M.coverageP10P90 * 100)}% landed inside the range shown. The typical miss was about ${Math.round(M.looMedianError * 100)}%. Listings don't grade luster, so the tier you pick matters. Treat it as a retail guide, not an appraisal.` },
];

const STEPS = [
  { name: "Pick the pearl type", text: "Freshwater, Akoya, Tahitian or South Sea. Check the listing or receipt if you're not sure." },
  { name: "Choose the jewelry", text: "Pick a strand, pendant, studs or drops. Bracelets and rings work too." },
  { name: "Set the pearl size", text: "Use the size in millimeters. For a range like 7.0–7.5 mm, use the middle." },
  { name: "Add length, metal and diamonds", text: "Length matters for strands and bracelets. 18K gold and diamonds raise the price." },
  { name: "Choose the luster", text: "Pick soft, good, high or top luster. Not sure? Good luster is the middle of the market." },
];

const author = { "@type": "Person", "@id": "https://diamondcritics.com/about-farzana#person", name: "Farzana Hasan", url: "https://diamondcritics.com/about-farzana", jobTitle: "Diamond Expert" };
const publisher = { "@type": "Organization", "@id": "https://diamondcritics.com#org", name: "Diamond Critics", url: "https://diamondcritics.com", logo: { "@type": "ImageObject", url: "https://diamondcritics.com/favicon.ico" } };
const schema = {
  "@context": "https://schema.org",
  "@graph": [
    publisher,
    author,
    {
      "@type": "WebPage", "@id": `${URL}#page`, url: URL, name: TITLE, description: DESC,
      isPartOf: { "@type": "WebSite", name: "Diamond Critics", url: "https://diamondcritics.com" },
      primaryImageOfPage: { "@type": "ImageObject", url: FEATURE, width: 1500, height: 1000 }, author: { "@id": author["@id"] }, publisher: { "@id": publisher["@id"] },
      datePublished: "2026-12-14", dateModified: M.newestPriceDate, inLanguage: "en-US", mainEntity: { "@id": `${URL}#tool` },
    },
    {
      "@type": "Article", "@id": `${URL}#article`, headline: TITLE, description: DESC, image: FEATURE,
      author: { "@id": author["@id"] }, publisher: { "@id": publisher["@id"] },
      datePublished: "2026-12-14", dateModified: M.newestPriceDate, mainEntityOfPage: { "@id": `${URL}#page` },
      about: ["Pearl", "Pearl price", "Pearl jewelry", "Akoya pearl", "Freshwater pearl", "Tahitian pearl", "South Sea pearl"],
    },
    {
      "@type": "WebApplication", "@id": `${URL}#tool`, name: "Pearl Value Calculator", alternateName: ["Pearl Price Calculator", "Freshwater Pearl Value Calculator"], url: URL,
      description: `Free calculator that prices pearl jewelry from ${TOTAL} real retail listings.`,
      applicationCategory: "FinanceApplication", operatingSystem: "Web Browser", browserRequirements: "Requires JavaScript",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      featureList: ["Freshwater, Akoya, Tahitian and South Sea pearls", "Strands, pendants, studs, drops, bracelets and rings", "Pearl size, strand length, metal and diamonds", "Four luster tiers", "Price per pearl for strands", "Real pieces near your pick", "Shareable result links"],
      author: { "@id": author["@id"] }, publisher: { "@id": publisher["@id"] }, image: FEATURE,
      datePublished: "2026-12-14", dateModified: M.newestPriceDate,
    },
    {
      "@type": "Dataset", "@id": `${URL}#data`, name: "Pearl Jewelry Retail Price Sample",
      description: `${TOTAL} pearl jewelry retail listings with pearl type, item, pearl size, length, metal, sale price and list price, checked through ${UPDATED}.`,
      creator: { "@id": publisher["@id"] }, url: URL, temporalCoverage: M.newestPriceDate, isAccessibleForFree: true, license: "https://creativecommons.org/licenses/by/4.0/",
      variableMeasured: ["pearl type", "jewelry type", "pearl size (mm)", "length (in)", "metal", "sale price (USD)", "list price (USD)"],
      distribution: { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: "https://diamondcritics.com/data/pearl-pieces.json" },
    },
    { "@type": "FAQPage", "@id": `${URL}#faq`, mainEntity: FAQS.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    {
      "@type": "HowTo", "@id": `${URL}#howto`, name: "How to Check What Your Pearls Are Worth", totalTime: "PT1M",
      step: STEPS.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.name, text: s.text, url: `${URL}#calculator` })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://diamondcritics.com" },
        { "@type": "ListItem", position: 2, name: "Calculators", item: "https://diamondcritics.com/calculators" },
        { "@type": "ListItem", position: 3, name: "Pearl Value Calculator", item: URL },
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

/** A real piece, linked: price only, or a short label + price. */
function Piece({ p, label }: { p: PearlPiece; label?: string }) {
  return <a href={pearlPieceUrl(p[12])} {...aff}>{label ? `${label} — ` : ""}{fmt(p[8])}</a>;
}
const Est = ({ v, type, style }: { v: number; type?: PearlType; style?: PearlStyle }) => <a href={pearlSearchUrl({ type, style })} {...aff}>{fmt(v)}</a>;
function Linked({ text, link }: { text: string; link?: LinkTo }) {
  const url = link === "all" || !link ? pearlSearchUrl() : pearlSearchUrl({ type: link });
  const mop = text.includes("mother-of-pearl locket");
  return <>{text.split(/(\$[\d,]+)/).map((part, i) => /^\$[\d,]+$/.test(part) ? <a key={i} href={mop ? MOP_URL : url} {...aff}>{part}</a> : part)}</>;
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

export default function PearlValueCalculatorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <div style={{ background: "#141414", padding: "4rem 0 3.25rem" }}>
        <div style={{ maxWidth: "1180px", margin: "0 auto", padding: "0 2rem" }}>
          <nav aria-label="Breadcrumb" style={{ fontFamily: "var(--body)", fontSize: "0.7rem", color: "rgba(255,255,255,0.4)", marginBottom: "1.25rem" }}>
            <Link href="/" style={{ color: "rgba(255,255,255,0.4)" }}>Home</Link> / <Link href="/calculators" style={{ color: "rgba(255,255,255,0.4)" }}>Calculators</Link> / Pearl Value Calculator
          </nav>
          <p style={{ fontFamily: "var(--body)", fontSize: "0.68rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "1rem" }}>
            {TOTAL} real listings · Updated {UPDATED}
          </p>
          <h1 style={{ fontFamily: "var(--heading)", fontWeight: 300, color: "#fff", fontSize: "clamp(2.2rem, 5vw, 4rem)", lineHeight: 1.05, letterSpacing: "-0.025em", maxWidth: "760px", marginBottom: "1.25rem" }}>
            Pearl Value Calculator
            <span style={{ display: "block", fontSize: "0.42em", lineHeight: 1.3, color: "rgba(255,255,255,0.75)", marginTop: "0.6rem", letterSpacing: "0" }}>{HOOK}</span>
          </h1>
          <p style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "rgba(255,255,255,0.6)", lineHeight: 1.75, maxWidth: "620px", marginBottom: "2rem" }}>
            Our pearl value calculator prices a pearl necklace, earrings, bracelet or ring in seconds. Every number comes from real pearl jewelry prices.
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
        <PearlCalculator />
      </div>

      <div style={{ background: "#fff", padding: "3.5rem 0 5rem" }}>
        <div style={prose}>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/pearl-value-calculator.jpg" alt="Pearl value calculator showing freshwater, Akoya, Tahitian and South Sea pearls" width={1500} height={1000} loading="lazy" style={{ width: "100%", height: "auto", display: "block", marginBottom: "2.5rem" }} />

          <div style={{ background: "#fafaf8", border: "1px solid #e8e4dc", borderTop: "3px solid var(--gold)", padding: "1.5rem 1.75rem", marginBottom: "2rem" }}>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "0.5rem" }}>60-Second Summary</p>
            <ul style={{ fontFamily: "var(--body)", fontSize: "0.95rem", color: "#333", lineHeight: 1.75, paddingLeft: "1.25rem", margin: 0 }}>
              <li><strong>Pearl type sets the price.</strong> A 16-inch 7–7.5 mm strand sells for <Piece p={FW16_7} /> in freshwater and <Piece p={AK16_7} /> in Akoya.</li>
              <li><strong>Size climbs fast.</strong> Each extra millimeter adds about {Math.round(perMm * 100)}% to a strand.</li>
              <li><strong>Ignore the list price.</strong> {onSale} of {TOTAL} pieces we checked were on sale. The most common markdown was {topDisc[0]}%.</li>
              <li><strong>Luster matters most.</strong> GIA says luster might be the most important value factor.</li>
              <li>→ Best value to start with: an 18-inch freshwater strand of 7–7.5 mm at <Piece p={FW18.s7} />.</li>
            </ul>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.85rem", color: "#666", marginTop: "0.75rem", marginBottom: 0 }}>
              Priority: choose the pearl type first. It moves price more than anything else.
            </p>
          </div>

          <Table
            head={["Quick pick", "Piece", "Price", "What this means"]}
            rows={[
              ["Entry", "Freshwater studs, 7 mm, 14K white gold", <Piece key="a" p={STUDS.fw[1]} />, "Real pearls in gold at the lowest price."],
              ["Best value", "18″ freshwater strand, 7–7.5 mm, 14K", <Piece key="b" p={FW18.s7} />, "The classic strand at a fair price."],
              ["Classic", "16″ Akoya strand, 7–7.5 mm, 18K", <Piece key="c" p={AK16_7} />, "Rounder, brighter pearls. Costs more."],
              ["Statement", "Tahitian studs, 9–9.5 mm, 18K", <Piece key="d" p={STUDS.ta[0]} />, "Dark pearls that stand out."],
            ]}
          />
          <p style={pStyle}><strong>Verdict:</strong> Start with freshwater if you want real pearls on a budget. Move up to Akoya for the classic round white look.</p>

          <h2 style={h2Style}>Pearl Price Guide by Type</h2>
          <p style={pStyle}>
            Here&apos;s the full pearl price range for each type in our data. The middle column is the piece in the middle of the price list.
          </p>
          <Table
            head={["Pearl type", "Pieces", "Lowest", "Middle", "Highest", "What this means"]}
            rows={typeStats.map((s) => [TYPE_LABEL[s.t], s.n, <Piece key="a" p={s.lo} />, <Piece key="b" p={s.mid} />, <Piece key="c" p={s.hi} />,
              s.t === "freshwater" ? "The widest choice and the lowest prices." : s.t === "akoya" ? "Classic white pearls. Mostly in 18K gold." : s.t === "tahitian" ? "Black pearl prices. Few pieces, so check the range." : "The priciest pearls. Very few pieces."])}
          />
          <p style={pStyle}><strong>Verdict:</strong> Freshwater and Akoya cover most budgets. Tahitian and South Sea cost more, and we have fewer of them, so lean on the range.</p>

          <h2 style={h2Style}>The Type Tax: Why Akoya Costs {typeGap.toFixed(1)}x Freshwater</h2>
          <p style={pStyle}>
            Short answer: the pearl type, plus the gold. A 16-inch freshwater strand of 7–7.5 mm sells for <Piece p={FW16_7} />. The same length and size in Akoya sells for <Piece p={AK16_7} />.
          </p>
          <p style={pStyle}>
            We call this the Type Tax. Part of it is the metal. The Akoya strand is 18K gold and the freshwater one is 14K.
          </p>
          <p style={pStyle}>
            With the same metal, our model still prices an Akoya strand about {sameMetal.toFixed(1)}x freshwater.
          </p>
          <Table
            head={["Stud earrings (18K unless noted)", "Smaller", "Middle", "Larger", "What this means"]}
            rows={[
              ["Freshwater (14K)", <Piece key="a" p={STUDS.fw[0]} label="6 mm" />, <Piece key="b" p={STUDS.fw[2]} label="8 mm" />, <Piece key="c" p={STUDS.fw[3]} label="9 mm" />, "The budget pick. Real pearls for little money."],
              ["Akoya", <Piece key="a" p={STUDS.ak[0]} label="6–6.5 mm" />, <Piece key="b" p={STUDS.ak[1]} label="7–8 mm" />, <Piece key="c" p={STUDS.ak[2]} label="8–8.5 mm" />, "The classic white stud. Worth the step up."],
              ["Tahitian", <Piece key="a" p={STUDS.ta[0]} label="9–9.5 mm" />, <Piece key="b" p={STUDS.ta[1]} label="10–10.5 mm" />, <Piece key="c" p={STUDS.ta[2]} label="11–12 mm" />, "Bigger, darker pearls. A bold look."],
              ["South Sea", <Piece key="a" p={STUDS.ss[0]} label="9–9.5 mm" />, "—", "—", "The top tier. Few pieces in our data."],
            ]}
          />
          <p style={pStyle}><strong>Verdict:</strong> Pick the type for the look you want, then the size. Freshwater gives you the most pearl for the money. Akoya gives you the classic shine.</p>
          <p style={pStyle}>
            <Ext href={GIA.desc}>GIA</Ext> says Tahitian pearls are sometimes called black pearls. It says they might be gray, black or brown. GIA describes South Sea pearls as white to silver or golden.
          </p>
          <Quote>When I compare pearls side by side, the Akoya shine jumps out first. If a client wants that look, I tell them it&apos;s worth the step up from freshwater.</Quote>
          <p style={pStyle}>→ Pick: <Piece p={STUDS.ak[1]} label="Akoya studs, 7–8 mm, 18K" />.</p>

          <h2 style={h2Style}>The Millimeter Multiplier: Each mm Adds About {Math.round(perMm * 100)}%</h2>
          <p style={pStyle}>
            Bigger pearls cost a lot more. In our model, going from 7.5 mm to 8.5 mm adds about {Math.round(perMm * 100)}% to a freshwater strand. We call this the Millimeter Multiplier.
          </p>
          <p style={pStyle}>
            <Ext href={GIA.quality}>GIA</Ext> backs this up. It says larger pearls are rarer and more valuable than smaller ones. That holds when other factors are equal.
          </p>
          <Table
            head={["Strand", "Pearl size", "Price", "What this means"]}
            rows={[
              ["18″ freshwater, 14K", "3.5–4 mm", <Piece key="a" p={FW18.s4} />, "Dainty and cheap. Many small pearls."],
              ["18″ freshwater, 14K", "6–6.5 mm", <Piece key="b" p={FW18.s6} />, "A light everyday strand."],
              ["18″ freshwater, 14K", "7–7.5 mm", <Piece key="c" p={FW18.s7} />, "The sweet spot for most people."],
              ["18″ freshwater, 14K", "8–8.5 mm", <Piece key="d" p={FW18.s8} />, "Fuller look. The price starts to climb."],
              ["16″ Akoya, 18K", "6.5–7 mm", <Piece key="e" p={AK16.s65} />, "The entry Akoya strand."],
              ["16″ Akoya, 18K", "7–7.5 mm", <Piece key="f" p={AK16.s7} />, "The classic Akoya size."],
              ["16″ Akoya, 18K", "8–8.5 mm", <Piece key="g" p={AK16.s8} />, "Big Akoya pearls cost far more."],
            ]}
          />
          <p style={pStyle}><strong>Verdict:</strong> For most necklaces, 7–7.5 mm gives the best look for the money. Go bigger only if you want a bold strand.</p>
          <p style={pStyle}>
            The biggest freshwater strands we found sell for <Piece p={FW_BIG1} /> at 9.5–10.5 mm. At 10.5–11.5 mm, one sells for <Piece p={FW_BIG2} />.
          </p>
          <Quote>I&apos;d buy 7 to 7.5 mm for a first strand. It looks right on almost everyone, and it keeps money free for better luster.</Quote>
          <p style={pStyle}>→ Pick: <Piece p={FW18.s7} label="18″ freshwater strand, 7–7.5 mm" />.</p>

          <h2 style={h2Style}>Pearl Necklace Price by Length</h2>
          <p style={pStyle}>
            Longer strands need more pearls, so they cost more. Here&apos;s a 7–7.5 mm freshwater strand in 14K white gold at five lengths. The Akoya column shows 7–7.5 mm Akoya in 18K gold.
          </p>
          <Table
            head={["Length", "About how many pearls", "Freshwater", "Akoya", "What this means"]}
            rows={FW_LEN.map((p, i) => [`${p[5]}″`, pearlCount(p[5]!, 7.25), <Piece key={i} p={p} />, AK_LEN[i] ? <Piece key={`a${i}`} p={AK_LEN[i]!} /> : "—",
              p[5]! <= 16 ? "Sits close to the neck." : p[5]! <= 18 ? "The most popular length." : p[5]! <= 20 ? "Falls just below the collarbone." : p[5]! <= 24 ? "Smaller sale on this one, so it jumps." : "Long enough to wrap twice."])}
          />
          <p style={pStyle}><strong>Verdict:</strong> 18 inches is the safe choice. Check the sale on longer strands. The 24-inch one had a smaller markdown, so it costs more than the trend suggests.</p>

          <h2 style={h2Style}>The List-Price Mirage: {onSale} of {TOTAL} Pieces Were on Sale</h2>
          <p style={pStyle}>
            Don&apos;t judge pearls by the crossed-out price. {onSale} of the {TOTAL} pieces we checked were on sale.
          </p>
          <p style={pStyle}>
            Half sold at {saleShare}% or more below list. We call this the List-Price Mirage.
          </p>
          <p style={pStyle}>
            Here&apos;s one example. A 36-inch Akoya strand lists at <a href={pearlPieceUrl(DISC_EX[12])} {...aff}>{fmt(DISC_EX[9]!)}</a> but sells for <Piece p={DISC_EX} />.
          </p>
          <Table
            head={["Markdown", "Pieces", "Real example", "What this means"]}
            rows={Object.entries(discCount).sort((a, b) => +a[0] - +b[0]).map(([d, n]) => [`${d}% off`, n, <Piece key={d} p={discExample(+d)} />,
              +d === +topDisc[0] ? "The most common sale level." : +d >= 50 ? "Deep sale. Check the price history." : "A light sale."])}
          />
          <p style={pStyle}><strong>Verdict:</strong> Compare sale prices, not list prices. Our calculator uses sale prices, so it shows what pieces actually cost today.</p>
          <p style={pStyle}>→ Pick: <Piece p={DISC_EX} label="36″ Akoya strand, 60% off" />.</p>

          <h2 style={h2Style}>Freshwater Pearl Value: The Most Pearl per Dollar</h2>
          <p style={pStyle}>
            Freshwater pearls are the budget pick. They make up {M.counts.freshwater.n} of our {TOTAL} pieces.
          </p>
          <p style={pStyle}>
            The cheapest real pearl piece we found sells for <Piece p={CHEAPEST} />. Pink freshwater studs sell for <Piece p={PINK_STUD} />.
          </p>
          <p style={pStyle}>
            <Ext href={GIA.desc}>GIA</Ext> notes freshwater pearls are often grown many at a time. That&apos;s one reason they cost less.
          </p>
          <p style={pStyle}>
            Use the calculator above as a freshwater pearl value calculator. Just leave the type on Freshwater.
          </p>
          <p style={pStyle}>→ Pick: <Piece p={STUDS.fw[2]} label="freshwater studs, 8 mm, 14K" />.</p>

          <h2 style={h2Style}>Black Pearl Price: Tahitian Pearls</h2>
          <p style={pStyle}>
            Most black pearls are Tahitian. In 18K white gold, Tahitian studs sell for <Piece p={STUDS.ta[0]} /> at 9–9.5 mm. At 11–12 mm they sell for <Piece p={STUDS.ta[2]} />.
          </p>
          <p style={pStyle}>
            For a cheaper black pearl, a sterling silver Tahitian pendant sells for <Piece p={TA_PEND} />. Tahitian drop earrings in silver sell for <Piece p={TA_DROP} />. We have {M.counts.tahitian.n} Tahitian pieces, so the calculator marks these results as limited.
          </p>
          <p style={pStyle}>→ Pick: <Piece p={STUDS.ta[1]} label="Tahitian studs, 10–10.5 mm, 18K" />.</p>

          <h2 style={h2Style}>How to Use the Pearl Value Calculator</h2>
          <p style={pStyle}>
            The pearl value calculator takes about a minute. It works like our <Link href="/emerald-value-calculator" style={gold}>emerald value calculator</Link>. You can find all our tools on the <Link href="/calculators" style={gold}>calculators page</Link>.
          </p>
          <ol style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            {STEPS.map((s) => <li key={s.name} style={{ marginBottom: "0.5rem" }}><strong>{s.name}.</strong> {s.text}</li>)}
          </ol>

          <h2 style={h2Style}>Real, Natural or Mother of Pearl: What Are You Pricing?</h2>
          <p style={pStyle}>
            Nearly every pearl you can buy today is cultured. <Ext href={GIA.june}>GIA</Ext> says cultured pearls account for the vast majority of pearl sales. It says natural pearls form without human help of any kind.
          </p>
          <p style={pStyle}>
            Our calculator prices cultured pearl jewelry. If you think you own natural pearls, get a lab report before you sell.
          </p>
          <p style={pStyle}>
            Mother of pearl isn&apos;t a pearl. It&apos;s the shiny lining inside a shell, cut into flat pieces.
          </p>
          <p style={pStyle}>
            A turquoise and mother-of-pearl locket we checked sells for <a href={MOP_URL} {...aff}>$1,920</a>. You pay mostly for the 18K gold.
          </p>

          <h2 style={h2Style}>What Makes a Pearl Valuable: GIA&apos;s 7 Factors</h2>
          <p style={pStyle}>
            <Ext href={GIA.quality}>GIA</Ext> names seven value factors. Our calculator covers the ones listings show. You set the rest with the luster tier.
          </p>
          <Table
            head={["Value factor", "In the calculator?", "What this means"]}
            rows={[
              ["Size", "Yes, in mm", "Bigger pearls cost more, fast."],
              ["Shape", "Partly, by type", "Round costs more than baroque."],
              ["Color", "By type", "Tahitian dark and South Sea golden cost more."],
              ["Luster", "Yes, the quality tier", "GIA says it might matter most."],
              ["Surface quality", "In the quality tier", "Fewer spots means a higher price."],
              ["Nacre quality", "In the quality tier", "Thick nacre gives deeper shine."],
              ["Matching", "In the quality tier", "Strands and pairs need pearls that look alike."],
            ]}
          />
          <p style={pStyle}><strong>Verdict:</strong> Size and type you can read off a listing. Luster you have to see. If two pieces cost the same, buy the one that shines more.</p>
          <Quote>When I check a strand, I roll it in my hand under a plain light. Sharp, bright reflections tell me more than any label.</Quote>

          <h2 style={h2Style}>How Metal and Diamonds Change the Price</h2>
          <p style={pStyle}>
            The setting adds real money. In our model, 18K gold adds about {Math.round(gold18 * 100)}% over 14K.
          </p>
          <p style={pStyle}>
            Diamond accents add about {Math.round(diaUp * 100)}%. Sterling silver pieces cost about {Math.round(silverDown * 100)}% less than 14K.
          </p>
          <Table
            head={["Setting", "Price vs 14K gold", "What this means"]}
            rows={[
              ["Sterling silver", `−${Math.round(silverDown * 100)}%`, "Cheapest, but often smaller pearls."],
              ["14K gold", "Base", "The usual choice for freshwater."],
              ["18K gold", `+${Math.round(gold18 * 100)}%`, "Common for Akoya, Tahitian and South Sea."],
              ["Diamond accents", `+${Math.round(diaUp * 100)}%`, "Adds sparkle and cost."],
            ]}
          />
          <p style={pStyle}><strong>Verdict:</strong> 14K gold is the value sweet spot. Pay for 18K or diamonds only if you want the look.</p>

          <h2 style={h2Style}>Retail Value vs What You&apos;d Get Selling</h2>
          <p style={pStyle}>
            This calculator shows retail sale prices. That&apos;s what a similar piece costs today. Expect much less if you sell.
          </p>
          <p style={pStyle}>
            We haven&apos;t found reliable published resale figures for pearls, so we won&apos;t guess a number. Compare with our <Link href="/diamond-resale-value-calculator" style={gold}>diamond resale calculator</Link> to see how far resale can fall below retail.
          </p>

          <h2 style={h2Style}>How We Built This Calculator</h2>
          <p style={pStyle}>
            We checked {TOTAL} pearl jewelry listings through {UPDATED}. Each one shows the pearl type, size, metal and price.
          </p>
          <p style={pStyle}>
            Our model learns how each detail moves the price. It explains {Math.round(M.r2 * 100)}% of the price differences. We then tested it on pieces it never saw.
          </p>
          <p style={pStyle}>
            {Math.round(M.coverageP10P90 * 100)}% of those pieces landed inside the range shown. The typical miss was about {Math.round(M.looMedianError * 100)}%.
          </p>
          <h3 style={h3Style}>Pros: what it does well</h3>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            <li>Uses real sale prices, not list prices.</li>
            <li>Covers necklaces, earrings, bracelets and rings.</li>
            <li>Shows the price per pearl for strands.</li>
            <li>Links to real pieces you can check yourself.</li>
          </ul>
          <h3 style={h3Style}>Cons: its limits</h3>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            <li>Listings don&apos;t grade luster or surface. You set quality yourself.</li>
            <li>We have few Tahitian and South Sea pieces, so those results are rough.</li>
            <li>It prices cultured pearl jewelry, not loose or natural pearls.</li>
            <li>Brand names like Mikimoto aren&apos;t in our data.</li>
          </ul>

          <h2 style={h2Style}>Recent Update</h2>
          <p style={pStyle}>
            {UPDATED}: we launched the pearl value calculator with {TOTAL} listings. It covers four pearl types, six kinds of jewelry and real sale prices.
          </p>

          <h2 style={h2Style}>Expert Summary</h2>
          <p style={pStyle}>
            <Link href="/about-farzana" style={gold}>Farzana Hasan, diamond expert</Link>, put this page together.
          </p>
          <p style={pStyle}>
            Her advice is simple. Pick the pearl type first, then the size. Judge luster with your own eyes.
          </p>
          <p style={pStyle}>
            We recommend a 7–7.5 mm freshwater or Akoya strand for a first pearl necklace.
          </p>

          <h2 style={h2Style}>Best Pearls for You</h2>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            <li><strong>First pearls on a budget:</strong> freshwater studs. Try <Piece p={STUDS.fw[1]} label="7 mm in 14K" />.</li>
            <li><strong>Classic gift:</strong> an Akoya strand. Try <Piece p={AK16_7} label="16″, 7–7.5 mm" />.</li>
            <li><strong>Bold everyday look:</strong> Tahitian studs. Try <Piece p={STUDS.ta[0]} label="9–9.5 mm" />.</li>
            <li><strong>Once-in-a-lifetime piece:</strong> South Sea pearls. Start with <Piece p={STUDS.ss[0]} label="9–9.5 mm studs" />.</li>
          </ul>
          <p style={pStyle}>
            Want more pearl picks? Read our <Link href="/blue-nile-pearl-earrings-review" style={gold}>pearl earrings review</Link> and <Link href="/blue-nile-pearl-bracelets-review" style={gold}>pearl bracelets review</Link>.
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
            <li><Ext href={GIA.quality}>GIA — Pearl Quality Factors</Ext>: the seven value factors, luster and size.</li>
            <li><Ext href={GIA.desc}>GIA — Pearl Description</Ext>: pearl types, colors and oysters.</li>
            <li><Ext href={GIA.june}>GIA — June Birthstones</Ext>: natural vs cultured, hardness and care.</li>
            <li><Ext href={GIA.pearl}>GIA — Pearl</Ext>: pearl overview.</li>
            <li>For lab reports on colored gems, see <Ext href="https://www.igi.org/">IGI</Ext> and <Ext href="https://www.gia.edu/">GIA</Ext>.</li>
            <li>Diamond Critics price data: {TOTAL} pearl jewelry listings, checked through {UPDATED}.</li>
          </ul>

          <h2 style={h2Style}>See Also</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "0.5rem 1.5rem", fontFamily: "var(--body)", fontSize: "0.9rem" }}>
            {[
              ["/calculators", "All Calculators"],
              ["/sapphire-value-calculator", "Sapphire Value Calculator"],
              ["/ruby-value-calculator", "Ruby Value Calculator"],
              ["/emerald-value-calculator", "Emerald Value Calculator"],
              ["/diamond-price-calculator", "Diamond Price Calculator"],
              ["/diamond-resale-value-calculator", "Diamond Resale Calculator"],
              ["/blue-nile-pearl-earrings-review", "Pearl Earrings Review"],
              ["/blue-nile-pearl-bracelets-review", "Pearl Bracelets Review"],
              ["/blue-nile-necklaces-review", "Necklaces Review"],
              ["/blue-nile-gemstone-necklaces-review", "Gemstone Necklaces Review"],
            ].map(([href, label]) => (
              <Link key={href} href={href} style={{ color: "var(--gold)", textDecoration: "none", lineHeight: 1.6 }}>→ {label}</Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
