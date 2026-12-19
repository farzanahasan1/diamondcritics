import type { Metadata } from "next";
import Link from "next/link";
import EmeraldCalculator from "@/components/EmeraldCalculator";
import eModel from "@/data/emerald-model.json";
import rModel from "@/data/ruby-model.json";
import sModel from "@/data/sapphire-model.json";
import dModel from "@/data/price-model.json";
import { sapphireBand, type SapphireModel, type BandStone } from "@/lib/sapphireModel";
import { emeraldBand, emeraldStoneUrl, emeraldSearchUrl } from "@/lib/emeraldModel";
import { rubyBand } from "@/lib/rubyModel";
import { estimatePrice, blueNileSearchUrl, type PriceModel } from "@/lib/priceModel";

const M = eModel as unknown as SapphireModel;
const RM = rModel as unknown as SapphireModel;
const S = sModel as unknown as SapphireModel;
const D = dModel as unknown as PriceModel;
const URL = "https://diamondcritics.com/emerald-value-calculator";
const FEATURE = "https://diamondcritics.com/images/emerald-value-calculator.jpg";
const OG = "https://diamondcritics.com/images/og/emerald-value-calculator.jpg";
const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const monthYear = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
const UPDATED = monthYear(M.newestPriceDate);
const G = M.colors.green;
const TOTAL = G.n.toLocaleString("en-US");

// ── Facts pulled from the data (they update when the model is rebuilt) ──
const B = (lo: number) => G.bands.find((b) => b.lo === lo)!;
const mid = (ct: number, shape = "emerald") => emeraldBand(M, shape, ct).p50;
const top = (ct: number, shape = "emerald") => emeraldBand(M, shape, ct).p90;
const ruby = (ct: number) => rubyBand(RM, "oval", Math.min(ct, RM.colors.red.maxCt)).p50;
const blue = (ct: number) => sapphireBand(S, { color: "blue", shape: "oval", carat: Math.max(ct, S.colors.blue.minCt) }).p50;
const dia = (ct: number, origin: "natural" | "lab") => estimatePrice(D, { origin, shape: "emerald", carat: ct, color: "G", clarity: "VS2" }).typical;
const sizeUp = Math.round((B(3).med[3] / B(1).med[3] - 1) * 100); // middle 3–4 ct vs middle 1–1.5 ct
// The Jardin Gap: two ~2 ct emerald cuts, cheapest vs priciest
const GAP_LO: BandStone = [129256, "emerald", 2.2, 1050];
const GAP_HI: BandStone = [113604, "emerald", 2.11, 17100];
const gapX = GAP_HI[3] / GAP_LO[3];
const emeraldCutN = M.shapes.emerald.n;
const priciest = G.maxPrice;

const TITLE = `Emerald Value Calculator: Why a 3ct Costs Only ${sizeUp}% More Than 1ct`;
const HOOK = TITLE.split(": ").slice(1).join(": ");
const DESC = `Free emerald value calculator and price calculator. Bigger emeralds cost less per carat, but top green costs more. See ${TOTAL} real prices.`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: URL },
  openGraph: {
    title: TITLE, description: DESC, url: URL, type: "website", siteName: "Diamond Critics",
    images: [{ url: OG, width: 1500, height: 1000, alt: "Emerald value calculator with real natural emerald prices" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

const GIA = {
  quality: "https://www.gia.edu/emerald-quality-factor",
  emerald: "https://www.gia.edu/emerald",
  desc: "https://www.gia.edu/emerald-description",
  birth: "https://www.gia.edu/birthstones/may-birthstones",
  synth: "https://www.gia.edu/gem-synthetic",
};

// ── FAQs: shared by the visible section and the FAQPage schema ──
const FAQS: { q: string; a: string; link?: "emerald" | "diamond" }[] = [
  // Value, pricing & rarity
  { q: "How much is a real green emerald worth per carat?", a: `It depends on color and clarity more than size. In our data, the middle price per carat runs about ${fmt(B(1).ppc)} for 1 to 1.5 carat emeralds. For 3 to 4 carats it drops to about ${fmt(B(3).ppc)} per carat. Top-quality stones cost far more, so use the calculator to pick a tier.`, link: "emerald" },
  { q: "Why are green emeralds so expensive compared to other green gemstones?", a: "Fine green is rare. GIA says emerald has been beloved for millennia. It says the most desirable emeralds are bluish green to pure green with vivid color. Eye-clean emeralds are very rare, according to GIA. Many emeralds in jewelry are commercial quality and cost far less." },
  { q: "Are green emeralds rarer than diamonds?", a: "Fine ones are hard to find. GIA says emeralds with no eye-visible inclusions are very rare. Commercial-quality emeralds are common, and our data starts at about $1,050. Rarity depends on quality, not the gem name.", link: "emerald" },
  { q: "Which country produces the most valuable green emeralds?", a: "Colombia. GIA says Colombia has been the source of the finest emeralds for more than 500 years. It calls Colombian emeralds the standard by which all others are measured. Zambia and Brazil are also major sources." },
  { q: "What makes a Colombian emerald more expensive than a Zambian emerald?", a: "Mostly color and reputation. GIA says Colombian emeralds are said to have a warmer and more intense pure green. GIA also names Zambia as a major source. A lab report naming Colombia can raise the price, but our listings don't state origin." },
  { q: "Do green emeralds hold their value over time?", a: "Expect to get back less than you paid at retail. We haven't found reliable published resale figures for emeralds, so we won't guess a number. Fine stones with strong lab reports draw the best offers. Keep the report and receipt." },
  // Authenticity, identification & treatments
  { q: "How can you tell if a green emerald is real or fake at home?", a: "You can't be sure at home. Natural emeralds usually show a mossy garden of inclusions. Glass can look too clean or show round bubbles. GIA notes lab-made emerald shares virtually all traits of the natural gem. A gem lab report is the only sure answer." },
  { q: "What is the difference between a green emerald and green beryl?", a: "Both are the mineral beryl. GIA says emerald is the green to bluish green variety of beryl. It adds that a stone too light in color is more correctly called green beryl. The deeper green is what makes it an emerald, and what raises the price." },
  { q: "Are lab-created green emeralds considered real emeralds?", a: "They are real emerald material, grown in a lab. GIA says a synthetic gem shares virtually all the chemical, optical and physical traits of the natural one. GIA notes hydrothermal synthetic emerald for jewelry appeared in 1960. A seller must disclose it, and it costs far less than natural." },
  { q: "Why are almost all natural emeralds treated with oil?", a: "To hide small cracks. GIA says oils, waxes and resins are often used to fill surface-reaching fractures in emeralds. The goal is to reduce how visible the fractures are. This is normal, but it means you need to clean the stone gently." },
  { q: "How do you tell the difference between a green emerald and green tourmaline or peridot?", a: "By eye, it's hard. Emerald usually shows a soft, mossy garden inside, while tourmaline and peridot are often cleaner. A gemologist can tell them apart in minutes with simple instruments. For a costly stone, ask for a lab report that names the gem." },
  // Quality, color & buying criteria
  { q: "What is the most desirable color for a green emerald?", a: "GIA says the most desirable emerald colors are bluish green to pure green, with vivid saturation. It adds that the tone shouldn't be too dark. GIA also says the most prized emeralds are highly transparent." },
  { q: "Why do natural green emeralds have inclusions inside them?", a: "It's how they grow. GIA says emeralds typically contain inclusions you can see without magnification. It describes them as looking mossy or garden-like. A few inclusions are normal and expected." },
  { q: "What does \"jardin\" mean in an emerald gemstone?", a: "Jardin is French for garden. GIA says emerald inclusions are often described as mossy or garden-like, so they're called jardin. A light jardin is normal. A heavy one that clouds the stone lowers value." },
  { q: "Is an emerald cut the best cut for a green emerald?", a: `It's the classic choice. GIA says emeralds are commonly cut as rectangular step cuts called emerald cuts. It adds the cut can help protect against damage because the corners are faceted. In our data, ${emeraldCutN} of ${TOTAL} emeralds are emerald cut.` },
  // Wearability, care & symbolism
  { q: "Can you wear a green emerald ring every day?", a: "Yes, with care. GIA ranks emerald 7.5 to 8 on the Mohs scale. It says emerald is more brittle than ruby or sapphire. It warns almost all emeralds have fractures that make them vulnerable during careless wear. Pick a protective setting and take it off for hard work." },
  { q: "How hard is a green emerald on the Mohs scale?", a: "GIA ranks emerald 7.5 to 8 on the Mohs scale. That makes it easier to scratch than diamond, which is 10. It's also more brittle than ruby and sapphire, according to GIA." },
  { q: "How do you safely clean a natural green emerald without damaging the oil?", a: "GIA says to gently scrub with a soft brush and warm, soapy water. It warns never to use an ultrasonic cleaner, since heat and vibration can push the filler out. GIA also says to avoid heat, harsh chemicals and very hot dishwater." },
  { q: "What does a green emerald symbolize spiritually and historically?", a: "Rebirth and renewal. GIA says emerald has been loved for millennia and evokes rebirth and renewal. It notes Cleopatra had a passion for emerald. GIA adds that some believed it made one an eloquent speaker." },
  { q: "Which month has the green emerald as its birthstone?", a: "May. GIA calls emerald the birthstone for May." },
  // Emerald gemstone basics
  { q: "Is emerald a gemstone or a crystal?", a: "Both. Emerald is a crystal of the mineral beryl, and it's cut into gemstones. GIA calls it the green to bluish green variety of beryl." },
  { q: "Is emerald the most expensive gemstone?", a: `Not usually, but fine emeralds are among the costliest colored gems. The priciest emerald in our data lists at ${fmt(priciest)}. Most emeralds cost far less.`, link: "emerald" },
  { q: "How do you judge the quality of an emerald gemstone?", a: "Start with color, then clarity. Look for bluish green to pure green that isn't too dark. Accept some jardin, but skip stones that look cloudy or have cracks. Ask how it was treated." },
  // About the calculator
  { q: "How does the emerald value calculator work?", a: `It compares your emerald with ${TOTAL} real natural emerald listings. For your size, it finds nearby stones and shows their price range. You pick a quality tier to place your emerald in that range. Shape adjusts the price a little.` },
  { q: "How accurate is this emerald value calculator?", a: `In our test, ${Math.round(M.coverageP10P90 * 100)}% of real listings fell inside the range shown for their size. Listings don't state color grade, origin or treatment, so the tier you pick matters most. Treat the result as a fair retail range, not an appraisal.` },
];

const STEPS = [
  { name: "Pick the shape", text: "Emerald cut and oval have the most listings. Rare shapes give a rougher estimate." },
  { name: "Set the carat weight", text: "Use the slider or type the weight from your report." },
  { name: "Choose the quality", text: "Pick light, medium, rich or vivid green. Not sure? Medium is the middle of the market." },
  { name: "Check real emeralds", text: "Compare your price with real emeralds near your size, then open any listing." },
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
      about: ["Emerald", "Emerald price", "Emerald gemstone", "Natural emerald"],
    },
    {
      "@type": "WebApplication", "@id": `${URL}#tool`, name: "Emerald Value Calculator", alternateName: "Emerald Price Calculator", url: URL,
      description: `Free calculator that prices natural emeralds from ${TOTAL} real retail listings.`,
      applicationCategory: "FinanceApplication", operatingSystem: "Web Browser", browserRequirements: "Requires JavaScript",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      featureList: ["Natural emerald prices by shape and carat", "Four quality tiers", "Real listings near your size", "Price curve by carat", "Side-by-side ruby, sapphire and diamond comparison", "Shareable result links"],
      author: { "@id": author["@id"] }, publisher: { "@id": publisher["@id"] }, image: FEATURE,
      datePublished: "2026-12-14", dateModified: M.newestPriceDate,
    },
    {
      "@type": "Dataset", "@id": `${URL}#data`, name: "Natural Emerald Retail Price Sample",
      description: `${TOTAL} natural emerald retail listings with shape, carat weight and price, checked through ${UPDATED}.`,
      creator: { "@id": publisher["@id"] }, url: URL, temporalCoverage: M.newestPriceDate, isAccessibleForFree: true, license: "https://creativecommons.org/licenses/by/4.0/",
      variableMeasured: ["shape", "carat weight", "price (USD)"],
      distribution: { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: "https://diamondcritics.com/data/emerald-stones.json" },
    },
    { "@type": "FAQPage", "@id": `${URL}#faq`, mainEntity: FAQS.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    {
      "@type": "HowTo", "@id": `${URL}#howto`, name: "How to Check an Emerald's Value", totalTime: "PT1M",
      step: STEPS.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.name, text: s.text, url: `${URL}#calculator` })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://diamondcritics.com" },
        { "@type": "ListItem", position: 2, name: "Calculators", item: "https://diamondcritics.com/calculators" },
        { "@type": "ListItem", position: 3, name: "Emerald Value Calculator", item: URL },
      ],
    },
  ],
};

// ── Style tokens ──
const prose = { maxWidth: "860px", margin: "0 auto", padding: "0 2rem" };
const h2Style: React.CSSProperties = { fontFamily: "var(--body)", fontSize: "clamp(1.35rem, 2.5vw, 1.65rem)", fontWeight: 700, color: "#111", letterSpacing: "-0.02em", marginBottom: "1rem", marginTop: "3rem" };
const h3Style: React.CSSProperties = { fontFamily: "var(--body)", fontSize: "1.1rem", fontWeight: 700, color: "#111", marginBottom: "0.6rem", marginTop: "1.75rem" };
const pStyle: React.CSSProperties = { fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, marginBottom: "1rem" };
const quoteStyle: React.CSSProperties = { borderLeft: "3px solid var(--gold)", padding: "1rem 1.5rem", margin: "2rem 0", background: "#fafaf8" };
const th: React.CSSProperties = { padding: "10px 12px", textAlign: "left", fontWeight: 600, whiteSpace: "nowrap" };
const td: React.CSSProperties = { padding: "10px 12px", color: "#444", verticalAlign: "top" };
const gold = { color: "var(--gold)" };
const aff = { target: "_blank", rel: "sponsored noopener noreferrer", style: gold } as const;

function Stone({ s, withCt = false }: { s: BandStone; withCt?: boolean }) {
  const [id, shape, ct, price] = s;
  return <a href={emeraldStoneUrl(shape, ct, id)} {...aff}>{withCt ? `${ct.toFixed(2)} ct ${shape} — ` : ""}{fmt(price)}</a>;
}
const Est = ({ v }: { v: number }) => <a href={emeraldSearchUrl()} {...aff}>{fmt(v)}</a>;
const SapEst = ({ c, v }: { c: "blue" | "pink"; v: number }) => <a href={`https://www.bluenile.com/gemstones?ColorID=${c}-sapphire&a_aid=69d7c31a91b8d&a_cid=55e51e63&chan=Calculator`} {...aff}>{fmt(v)}</a>;
const Dia = ({ ct, origin }: { ct: number; origin: "natural" | "lab" }) => (
  <a href={blueNileSearchUrl({ origin, shape: "emerald", carat: ct, color: "G", clarity: "VS2" })} {...aff}>{fmt(dia(ct, origin))}</a>
);
function Linked({ text, link }: { text: string; link?: "emerald" | "diamond" }) {
  const url = link === "diamond" ? blueNileSearchUrl({ origin: "natural", shape: "emerald", carat: 2, color: "G", clarity: "VS2" }) : emeraldSearchUrl();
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
const bandLabel = (lo: number, hi: number) => (hi >= 20 ? `${lo}+ ct` : `${lo}–${hi} ct`);

const RubyEst = ({ v }: { v: number }) => <a href="https://www.bluenile.com/gemstones?ColorID=red-ruby&a_aid=69d7c31a91b8d&a_cid=55e51e63&chan=Calculator" {...aff}>{fmt(v)}</a>;

export default function EmeraldValueCalculatorPage() {
  const sizes = [1, 2, 3, 4, 5];
  const shapeRows = (["emerald", "oval", "round", "pear", "cushion", "asscher"] as const).map((s) => ({ s, eff: M.shapes[s].effect, n: G.shapeN[s] || 0 }));
  const baseEff = M.shapes.emerald.effect;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <div style={{ background: "#141414", padding: "4rem 0 3.25rem" }}>
        <div style={{ maxWidth: "1180px", margin: "0 auto", padding: "0 2rem" }}>
          <nav aria-label="Breadcrumb" style={{ fontFamily: "var(--body)", fontSize: "0.7rem", color: "rgba(255,255,255,0.4)", marginBottom: "1.25rem" }}>
            <Link href="/" style={{ color: "rgba(255,255,255,0.4)" }}>Home</Link> / <Link href="/calculators" style={{ color: "rgba(255,255,255,0.4)" }}>Calculators</Link> / Emerald Value Calculator
          </nav>
          <p style={{ fontFamily: "var(--body)", fontSize: "0.68rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "1rem" }}>
            {TOTAL} real listings · Updated {UPDATED}
          </p>
          <h1 style={{ fontFamily: "var(--heading)", fontWeight: 300, color: "#fff", fontSize: "clamp(2.2rem, 5vw, 4rem)", lineHeight: 1.05, letterSpacing: "-0.025em", maxWidth: "760px", marginBottom: "1.25rem" }}>
            Emerald Value Calculator
            <span style={{ display: "block", fontSize: "0.42em", lineHeight: 1.3, color: "rgba(255,255,255,0.75)", marginTop: "0.6rem", letterSpacing: "0" }}>{HOOK}</span>
          </h1>
          <p style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "rgba(255,255,255,0.6)", lineHeight: 1.75, maxWidth: "620px", marginBottom: "2rem" }}>
            Our emerald value calculator prices a natural emerald by shape, size and quality in seconds. Every number comes from real retail listings.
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
        <EmeraldCalculator />
      </div>

      <div style={{ background: "#fff", padding: "3.5rem 0 5rem" }}>
        <div style={prose}>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/emerald-value-calculator.jpg" alt="Emerald value calculator showing a natural green emerald" width={1500} height={1000} loading="lazy" style={{ width: "100%", height: "auto", display: "block", marginBottom: "2.5rem" }} />

          <div style={{ background: "#fafaf8", border: "1px solid #e8e4dc", borderTop: "3px solid var(--gold)", padding: "1.5rem 1.75rem", marginBottom: "2.5rem" }}>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "0.5rem" }}>60-Second Summary</p>
            <ul style={{ fontFamily: "var(--body)", fontSize: "0.95rem", color: "#333", lineHeight: 1.75, paddingLeft: "1.25rem", margin: 0 }}>
              <li><strong>Size is cheap, color is not.</strong> A middle 3–4 ct emerald lists at <Stone s={B(3).med} />. A middle 1–1.5 ct one lists at <Stone s={B(1).med} />.</li>
              <li><strong>Quality sets the price.</strong> Two 2 ct emerald cuts in our data list at <Stone s={GAP_LO} /> and <Stone s={GAP_HI} />.</li>
              <li><strong>Oil is normal.</strong> GIA says oils and resins often fill fractures. Never use an ultrasonic cleaner.</li>
              <li><strong>The emerald cut protects the stone.</strong> It&apos;s {emeraldCutN} of our {TOTAL} emeralds.</li>
              <li>→ Best value to start with: a mid-priced 2–3 ct emerald, like this <Stone s={B(2).med} withCt />.</li>
            </ul>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.85rem", color: "#666", marginTop: "0.75rem", marginBottom: 0 }}>
              Priority: pick the green you want first. It moves emerald prices far more than size.
            </p>
          </div>

          <h2 style={h2Style}>How to Use the Emerald Value Calculator</h2>
          <p style={pStyle}>
            The emerald value calculator takes about a minute. It works like our <Link href="/ruby-value-calculator" style={gold}>ruby value calculator</Link> and only uses real prices.
          </p>
          <ol style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            {STEPS.map((s) => <li key={s.name} style={{ marginBottom: "0.5rem" }}><strong>{s.name}.</strong> {s.text}</li>)}
          </ol>

          <h2 style={h2Style}>The Per-Carat Paradox: Why a 3ct Costs Only {sizeUp}% More Than 1ct</h2>
          <p style={pStyle}>
            Short answer: in the middle of the market, bigger emeralds cost less per carat. A middle 1–1.5 ct emerald lists at <Stone s={B(1).med} />. A middle 3–4 ct one lists at <Stone s={B(3).med} />.
          </p>
          <p style={pStyle}>
            That&apos;s the opposite of diamonds. We call it the Per-Carat Paradox. Commercial-quality emeralds come in many sizes, so size alone adds little.
          </p>
          <Table
            head={["Size", "Listings", "Lowest", "Middle", "Highest", "Middle per carat", "What this means"]}
            rows={G.bands.map((b) => [
              bandLabel(b.lo, b.hi), b.n, <Stone key="a" s={b.min} />, <Stone key="b" s={b.med} />, <Stone key="c" s={b.max} />, <Est key="d" v={b.ppc} />,
              b.lo < 1 ? "Small stones still cost a fair amount per carat." : b.lo < 2 ? "Lots of choice in ring sizes." : b.lo < 5 ? "Per-carat price drops. Big look, fair price." : "Rare sizes. Top stones get very costly.",
            ])}
          />
          <p style={pStyle}><strong>Verdict:</strong> If you want a big green stone, emerald gives you size at a fair price. Spend the money you save on better color, not more carats.</p>
          <p style={pStyle}>
            There&apos;s a catch at the top. <Ext href={GIA.quality}>GIA</Ext> says that, quality for quality, emerald prices can rise dramatically with size. The cheap big stones are mostly commercial quality.
          </p>
          <Quote>When a client wants a big emerald, I steer them to 2 or 3 carats in medium green. They get real presence on the hand without paying top-tier prices.</Quote>

          <h2 style={h2Style}>The Jardin Gap: Same Size, {gapX.toFixed(0)} Times the Price</h2>
          <p style={pStyle}>
            Simple answer: color and clarity. Look at two emerald-cut stones of about 2 carats.
          </p>
          <p style={pStyle}>
            One lists at <Stone s={GAP_LO} withCt />. The other lists at <Stone s={GAP_HI} withCt />. We call this the Jardin Gap.
          </p>
          <Table
            head={["Size (emerald cut)", "Medium green", "Top tier", "Top vs medium", "What this means"]}
            rows={sizes.map((s) => [`${s} ct`, <Est key="a" v={mid(s)} />, <Est key="b" v={top(s)} />, `${(top(s) / mid(s)).toFixed(1)}×`,
              top(s) / mid(s) < 3 ? "The top tier costs more, but not wildly." : top(s) / mid(s) < 5 ? "Top quality gets expensive here." : "Top emeralds are a different market."])}
          />
          <p style={pStyle}><strong>Verdict:</strong> Look past the carat number. Two emeralds of the same weight can differ by thousands. Compare color and how clean the stone looks.</p>
          <p style={pStyle}>
            <Ext href={GIA.quality}>GIA</Ext> says the most desirable colors are bluish green to pure green, with vivid saturation. It adds that the most prized emeralds are highly transparent.
          </p>
          <Quote>When I see two same-size emeralds this far apart, I check the green first. The cheap one is usually pale or cloudy. The pricey one glows even indoors.</Quote>
          <p style={pStyle}>→ Pick: a mid-priced 1.5–2 ct emerald at <Stone s={B(1.5).med} withCt />, or browse <a href={emeraldSearchUrl()} {...aff}>all emeralds</a>.</p>

          <h2 style={h2Style}>Emerald Gemstone Price by Size</h2>
          <p style={pStyle}>
            A medium-quality emerald cut runs about <Est v={mid(1)} /> at 1 carat and <Est v={mid(3)} /> at 3 carats. Prices run from <Est v={G.minPrice} /> to <Est v={G.maxPrice} /> in our data.
          </p>
          <p style={pStyle}>
            The calculator above works as an emerald price calculator too. Set your size and quality, and it shows the fair range.
          </p>

          <h2 style={h2Style}>Emerald vs Ruby vs Sapphire vs Diamond: Price at the Same Size</h2>
          <p style={pStyle}>
            In the middle of the market, emerald costs the least of the natural colored gems. Here&apos;s a side-by-side using our four price models.
          </p>
          <Table
            head={["Size", "Medium emerald", "Medium ruby", "Medium blue sapphire", "Natural diamond G-VS2", "Lab diamond G-VS2", "What this means"]}
            rows={[1.5, 2, 3, 4].map((s) => [`${s} ct`, <Est key="e" v={mid(s)} />, <RubyEst key="r" v={ruby(s)} />, <SapEst key="b" c="blue" v={blue(s)} />, <Dia key="dn" ct={s} origin="natural" />, <Dia key="dl" ct={s} origin="lab" />,
              mid(s) < ruby(s) && mid(s) < blue(s) ? "Emerald is the best value of the colored gems here." : "Close to the other colored gems."])}
          />
          <p style={pStyle}><strong>Verdict:</strong> For the most color and size per dollar, emerald wins among natural colored gems. For hardness and daily wear, ruby and sapphire are tougher.</p>
          <p style={pStyle}>
            Size matters too. <Ext href={GIA.emerald}>GIA</Ext> lists emerald&apos;s specific gravity at 2.72, against about 3.52 for diamond. So a 2 ct emerald looks about 9% larger across than a 2 ct diamond.
          </p>

          <h2 style={h2Style}>Oil, Resin and Emerald Treatments</h2>
          <p style={pStyle}>
            Most emeralds are treated, and that&apos;s normal. <Ext href={GIA.birth}>GIA</Ext> says oils, waxes and resins are often used to fill surface-reaching fractures. The goal is to make the fractures less visible.
          </p>
          <p style={pStyle}>
            Treatment affects care. GIA says to avoid heat, changes in air pressure and harsh chemicals. It warns never to put an emerald in an ultrasonic cleaner.
          </p>
          <p style={pStyle}>
            Our calculator prices typical natural emeralds. It can&apos;t tell how much filler a stone has, because listings don&apos;t say. Ask for a report from <Ext href="https://www.gia.edu/">GIA</Ext> or <Ext href="https://www.igi.org/">IGI</Ext> on any costly stone.
          </p>

          <h2 style={h2Style}>Lab-Grown Emerald Price</h2>
          <p style={pStyle}>
            Lab-grown emeralds cost far less than natural ones. <Ext href={GIA.synth}>GIA</Ext> says hydrothermal synthetic emerald for jewelry came on the scene in 1960. It shares virtually all the traits of natural emerald.
          </p>
          <p style={pStyle}>
            This calculator prices natural emeralds only. If an emerald looks big, clean and cheap, ask whether it&apos;s lab-grown.
          </p>

          <h2 style={h2Style}>Colombian, Zambian and Brazilian Emerald Prices</h2>
          <p style={pStyle}>
            <Ext href={GIA.birth}>GIA</Ext> says Colombia has been the source of the finest emeralds for more than 500 years. It calls Colombian emeralds the standard by which all others are measured.
          </p>
          <p style={pStyle}>
            GIA names Zambia as a major source and lists Minas Gerais in Brazil too. Our listings don&apos;t state origin. A report naming Colombia can raise the price above what the calculator shows.
          </p>
          <Quote>I always ask for the lab report on a costly emerald. It tells me the treatment level and sometimes the origin. Those two facts change the price more than an extra half carat.</Quote>

          <h2 style={h2Style}>Does Shape Change Emerald Value?</h2>
          <p style={pStyle}>
            A little. Shape moves price far less than quality. The table compares each shape with the classic emerald cut.
          </p>
          <Table
            head={["Shape", "Listings", "Price vs emerald cut", "What this means"]}
            rows={shapeRows.map(({ s, eff, n }) => {
              const d = Math.round((Math.exp(eff - baseEff) - 1) * 100);
              return [s === "emerald" ? "Emerald cut" : s[0].toUpperCase() + s.slice(1), n, `${d >= 0 ? "+" : ""}${d}%`,
                s === "emerald" ? "The classic. Most listings, and it protects the corners." : d > 5 ? "Costs more for the same weight." : d < -5 ? "Costs less for the same weight." : "About the same as emerald cut."];
            })}
          />
          <p style={pStyle}><strong>Verdict:</strong> The emerald cut gives you the most choice and some protection. Oval and round are good picks if you want more sparkle. Compare cuts in our <Link href="/diamond-shapes-guide" style={gold}>shapes guide</Link>.</p>

          <h2 style={h2Style}>Retail Value vs What You&apos;d Get Selling</h2>
          <p style={pStyle}>
            This calculator shows retail prices. That&apos;s what you&apos;d pay for a similar emerald today. Expect offers well below retail if you sell.
          </p>
          <p style={pStyle}>
            We haven&apos;t found reliable published resale figures for emeralds, so we won&apos;t guess a number. Keep the lab report and receipt to get better offers.
          </p>

          <h2 style={h2Style}>How We Built This Calculator</h2>
          <p style={pStyle}>
            We checked {TOTAL} natural emerald listings through {UPDATED}. Each has its shape, carat weight and price.
          </p>
          <p style={pStyle}>
            For your size, the calculator weighs the closest listings most. It finds the low, middle and high prices among them. Shape then nudges the result.
          </p>
          <p style={pStyle}>
            {Math.round(M.coverageP10P90 * 100)}% of real listings landed inside their size&apos;s range in our test. Prices can only rise as carat rises.
          </p>
          <h3 style={h3Style}>Pros: what it does well</h3>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            <li>Uses real prices, not a formula.</li>
            <li>Shows the full spread, not one number.</li>
            <li>Links to real emeralds you can check yourself.</li>
          </ul>
          <h3 style={h3Style}>Cons: its limits</h3>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            <li>Listings don&apos;t state origin or treatment. You set quality yourself.</li>
            <li>Emeralds over 8 carats are scarce, so big-stone estimates are rough.</li>
            <li>It covers natural emeralds only, not lab-grown ones.</li>
          </ul>

          <h2 style={h2Style}>Recent Update</h2>
          <p style={pStyle}>
            {UPDATED}: we launched the emerald value calculator with {TOTAL} listings. It includes the real-listing strip, the price curve and side-by-side ruby, sapphire and diamond prices.
          </p>

          <h2 style={h2Style}>Expert Summary</h2>
          <p style={pStyle}>
            <Link href="/about-farzana" style={gold}>Farzana Hasan, diamond expert</Link>, put this page together.
          </p>
          <p style={pStyle}>
            Her advice is simple. Pay for green you can see, accept a little jardin, and ask about treatment. We recommend a medium-to-rich emerald cut from 2 to 3 carats for most rings.
          </p>

          <h2 style={h2Style}>Best Emerald for You</h2>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            <li><strong>Engagement ring:</strong> a medium-to-rich emerald from 2 to 3 ct. Try this <Stone s={B(2).med} withCt />.</li>
            <li><strong>Tight budget:</strong> an emerald just over 1 ct in medium green. Try this <Stone s={B(1).med} withCt />.</li>
            <li><strong>Big statement:</strong> a 4–5 ct emerald in medium green. Try this <Stone s={B(4).med} withCt />.</li>
            <li><strong>Collector stone:</strong> a top-tier emerald with a full lab report. Start with <a href={emeraldSearchUrl({ carat: 3 })} {...aff}>3 ct emeralds</a>.</li>
          </ul>

          <h2 style={h2Style}>Frequently Asked Questions</h2>
          {FAQS.map(({ q, a, link }) => (
            <div key={q} style={{ marginBottom: "1.25rem", borderBottom: "1px solid #eee", paddingBottom: "1.25rem" }}>
              <h3 style={{ ...h3Style, marginTop: 0 }}>{q}</h3>
              {chunks(a).map((c, i, arr) => <p key={i} style={{ ...pStyle, marginBottom: i === arr.length - 1 ? 0 : "0.75rem" }}><Linked text={c} link={link} /></p>)}
            </div>
          ))}

          <h2 style={h2Style}>Sources</h2>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem", fontSize: "0.9rem" }}>
            <li><Ext href={GIA.quality}>GIA — Emerald Quality Factors</Ext>: what drives emerald value.</li>
            <li><Ext href={GIA.birth}>GIA — May Birthstones</Ext>: origins, treatment and care.</li>
            <li><Ext href={GIA.emerald}>GIA — Emerald</Ext>: hardness and specific gravity.</li>
            <li><Ext href={GIA.desc}>GIA — Emerald Description</Ext>: emerald and green beryl.</li>
            <li><Ext href={GIA.synth}>GIA — Synthetic Gems</Ext>: lab-grown emerald.</li>
            <li>Diamond Critics price data: {TOTAL} natural emerald listings, checked through {UPDATED}.</li>
          </ul>

          <h2 style={h2Style}>See Also</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "0.5rem 1.5rem", fontFamily: "var(--body)", fontSize: "0.9rem" }}>
            {[
              ["/ruby-value-calculator", "Ruby Value Calculator"],
              ["/sapphire-value-calculator", "Sapphire Value Calculator"],
              ["/blue-nile-emerald-rings-review", "Emerald Rings Review"],
              ["/blue-nile-ruby-rings-review", "Ruby Rings Review"],
              ["/blue-nile-sapphire-rings-review", "Sapphire Rings Review"],
              ["/blue-nile-gemstone-necklaces-review", "Gemstone Necklaces Review"],
              ["/blue-nile-gemstone-bracelets-review", "Gemstone Bracelets Review"],
              ["/diamond-price-calculator", "Diamond Price Calculator"],
              ["/emerald-cut-diamond", "Emerald Cut Diamond Guide"],
              ["/lab-grown-vs-natural-diamond-price", "Lab-Grown vs Natural Diamond Price"],
              ["/diamond-shapes-guide", "Diamond Shapes Guide"],
              ["/diamond-size-chart", "Diamond Size Chart"],
            ].map(([href, label]) => (
              <Link key={href} href={href} style={{ color: "var(--gold)", textDecoration: "none", lineHeight: 1.6 }}>→ {label}</Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
