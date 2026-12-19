import type { Metadata } from "next";
import Link from "next/link";
import SapphireCalculator from "@/components/SapphireCalculator";
import sModel from "@/data/sapphire-model.json";
import dModel from "@/data/price-model.json";
import { sapphireBand, sapphireStoneUrl, sapphireSearchUrl, type SapphireModel, type SapphireColor, type BandStone } from "@/lib/sapphireModel";
import { estimatePrice, blueNileSearchUrl, type PriceModel } from "@/lib/priceModel";

const M = sModel as unknown as SapphireModel;
const D = dModel as unknown as PriceModel;
const URL = "https://diamondcritics.com/sapphire-value-calculator";
const FEATURE = "https://diamondcritics.com/images/sapphire-value-calculator.jpg";
const OG = "https://diamondcritics.com/images/og/sapphire-value-calculator.jpg";
const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const monthYear = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
const UPDATED = monthYear(M.newestPriceDate);
const TOTAL = M.total.toLocaleString("en-US");

// ── Facts pulled from the data (they update when the model is rebuilt) ──
const band = (c: SapphireColor, lo: number) => M.colors[c].bands.find((b) => b.lo === lo)!;
const B = (lo: number) => band("blue", lo);
const P = (lo: number) => band("pink", lo);
const tax = B(4); // the 4–5 ct blue band: cheapest vs priciest
const taxDiff = tax.max[3] - tax.min[3];
const taxX = tax.max[3] / tax.min[3];
const oneCt = B(1);
const ovalN = M.shapes.oval.n;
const mid = (c: SapphireColor, ct: number, shape = "oval") => sapphireBand(M, { color: c, shape, carat: ct }).p50;
const dia = (ct: number, origin: "natural" | "lab") => estimatePrice(D, { origin, shape: "oval", carat: ct, color: "G", clarity: "VS2" }).typical;

const TITLE = `Sapphire Value Calculator: Why Two 4.5ct Blues Differ by ${fmt(taxDiff)}`;
const HOOK = TITLE.split(": ").slice(1).join(": ");
const DESC = `Free sapphire value calculator for blue, pink, yellow and green sapphires. Same-size stones can cost ${taxX.toFixed(0)}x more. See ${TOTAL} real prices.`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: URL },
  openGraph: {
    title: TITLE,
    description: DESC,
    url: URL,
    type: "website",
    siteName: "Diamond Critics",
    images: [{ url: OG, width: 1500, height: 1000, alt: "Sapphire value calculator with blue, pink, yellow and green sapphire prices" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

// ── Sources (quotes checked word-for-word on the pages) ──
const GIA = {
  quality: "https://www.gia.edu/sapphire-quality-factor",
  birth: "https://www.gia.edu/birthstones/september-birthstones",
  desc: "https://www.gia.edu/sapphire-description",
  sapphire: "https://www.gia.edu/sapphire",
  synth: "https://www.gia.edu/gem-synthetic",
};

// ── FAQs: shared by the visible section and the FAQPage schema ──
const FAQS: { q: string; a: string; link?: SapphireColor | "diamond" }[] = [
  // Quality, treatment & authenticity
  { q: "How to tell if a blue sapphire is real or fake?", a: "You can't be sure by eye. Glass and lab-made sapphire can look just like a natural stone. GIA says a synthetic gem shares virtually all the chemical, optical and physical traits of the natural one. Ask for a report from an independent gem lab that states the stone is natural. Buy only from a seller who accepts returns." },
  { q: "Is a heat treated sapphire worth buying or should I buy unheated?", a: "Heated is fine for most budgets. GIA says heat treatment is common, the results are permanent, and it is well accepted in the trade. Unheated sapphires with fine color are rarer and usually priced higher. Pay for unheated only if rarity matters to you, and get a lab report that confirms it." },
  { q: "What is the difference between natural sapphire and lab created sapphire?", a: "A natural sapphire formed in the earth. A lab-created one was grown by people. GIA notes the two share virtually all the same chemical and physical traits. The difference is rarity and price. Lab-created sapphire costs far less. Our calculator prices natural sapphires only." },
  { q: "Why do some sapphires look too dark or black in indoor lighting?", a: "The color tone is too deep. GIA explains that more iron in the crystal makes a darker blue. It lists too dark as a sign of a less valuable blue. A stone that looks great in sunlight can look inky under lamps. Ask for a video in normal indoor light before you buy." },
  { q: "What is a window in a sapphire and how does it affect value?", a: "A window is a washed-out, see-through patch in the middle of the stone. It usually comes from a cut that is too shallow. Light leaks out the bottom instead of bouncing back to your eye. A window makes the color look pale and lowers value. Tilt the stone in a video to check." },
  { q: "Which gemological lab certificate is best for buying a sapphire?", a: "Choose an independent lab that tests colored stones, such as GIA or AGL. A useful report states natural or synthetic and names any treatment. Some reports also give an opinion on origin. Origin reports matter most on costly stones, where a famous source can change the price a lot." },
  // Pricing & value comparison
  { q: "How much is a 1 carat natural blue sapphire worth?", a: `In our data, blue sapphires from 1 to 1.5 carats listed from ${fmt(oneCt.min[3])} to ${fmt(oneCt.max[3])}. The middle price was ${fmt(oneCt.med[3])} across ${oneCt.n} listings. Our sample starts at about $2,000, so cheaper stones also exist. Use the calculator and pick a color quality to narrow it down.`, link: "blue" },
  { q: "Why are Ceylon and Kashmir sapphires more expensive than others?", a: "Reputation and rarity. GIA calls Kashmir, Myanmar (Burma) and Sri Lanka three historically important sources. It says rare Kashmir sapphires set the standard for blue. Stones with a lab report naming these origins can cost much more. Our listings don't state origin, so the calculator can't price that premium." },
  { q: "Is a sapphire cheaper than a diamond of the same size?", a: `Usually, compared with a natural diamond. In our data a 2 ct oval blue sapphire of medium color runs about ${fmt(mid("blue", 2))}. A natural 2 ct oval diamond in G color and VS2 runs about ${fmt(dia(2, "natural"))}. A lab-grown diamond of the same size costs about ${fmt(dia(2, "lab"))}, which is less than most natural sapphires.`, link: "diamond" },
  { q: "Do sapphire engagement rings hold their resale value over time?", a: "Expect to get back less than you paid at retail. We haven't found reliable published resale figures for sapphires, so we won't guess a percentage. Fine, unheated stones with strong lab reports tend to draw the best offers. Keep every report and receipt, and get several offers before you sell." },
  { q: "What color blue sapphire is the most valuable and rarest?", a: "GIA says the most valued blue sapphires are velvety blue to violetish blue, in medium to medium-dark tones. Strong to vivid saturation is preferred. Blues that look grayish, too light or too dark are worth less. In the calculator, pick the top tier to see what that color costs at your size." },
  // Buying & engagement ring questions
  { q: "Is a sapphire durable enough for an everyday engagement ring?", a: "Yes. GIA ranks sapphire 9 on the Mohs scale, second only to diamond. It says sapphire has excellent toughness and no cleavage. GIA calls it a great choice for rings subject to daily wear. Pick a setting that guards the edges if you work with your hands." },
  { q: "What is the best cut and shape for a blue sapphire ring?", a: `Oval is the easiest to find. It makes up ${ovalN} of the ${TOTAL} sapphires in our data. It often costs less than cushion or emerald of the same weight. Cushion is the next most common. Whatever the shape, look for even color face-up with no washed-out center.` },
  { q: "Why does a 1 carat sapphire look smaller than a 1 carat diamond?", a: "Sapphire is heavier for its size. GIA lists its specific gravity at 4.00, while diamond's is about 3.52. So a 1 carat sapphire has about 12% less volume than a 1 carat diamond. Face-up, it looks about 4% smaller across. Compare sizes in millimeters, not just carats." },
  { q: "What metal looks best with a blue sapphire engagement ring?", a: "White gold and platinum make blue look crisp and cool. Yellow gold gives blue a warm, vintage feel. Pink sapphires glow in rose gold. Yellow sapphires look richest in yellow gold. There's no wrong answer, so match the metal to the jewelry you already wear." },
  { q: "How to clean and care for a sapphire ring at home safely?", a: "GIA says warm, soapy water is always a safe choice. Soak the ring, brush gently behind the stone, then rinse and dry. GIA notes ultrasonic and steam cleaners are usually safe for untreated and heat-treated stones. Fracture-filled or dyed stones should only be cleaned with a damp cloth." },
  // Colors & varieties
  { q: "Are all sapphires blue or do they come in other colors?", a: "No. GIA says sapphires come in every color except red, because red corundum is called ruby. You'll often see pink, yellow, green and purple sapphires in jewelry. Our calculator covers the four colors with the most listings: blue, pink, yellow and green." },
  { q: "What is a padparadscha sapphire and why is it so expensive?", a: "Padparadscha is a rare pink-orange sapphire. GIA calls it an extremely rare and collectible variety. It says these gems typically have a high value, much higher than many other fancy sapphires. We don't have enough padparadscha listings to price them, so the calculator leaves them out." },
  { q: "What is the difference between a white sapphire and a diamond?", a: "A diamond is harder and shows more fire, the colorful flashes you see when it moves. GIA notes colorless sapphires were once popular diamond imitations. A white sapphire ranks 9 on the Mohs scale, and diamond ranks 10. A white sapphire costs far less but looks less lively next to a diamond." },
  { q: "What is a parti sapphire and what makes it unique?", a: "A parti sapphire shows two or more colors in one stone, often blue, green and yellow zones. GIA describes these as parti-colored sapphires that show combinations of different colors. No two look alike, which is their appeal. Our calculator doesn't price parti sapphires, since few appear in our data." },
  // About the calculator
  { q: "How does the sapphire value calculator work?", a: `It compares your sapphire with ${TOTAL} real natural sapphire listings. For your color and size, it finds the stones nearby and shows their price range. You pick a color quality to place your stone inside that range. Shape adjusts the price a little.` },
  { q: "How accurate is this sapphire value calculator?", a: `In our test, ${Math.round(M.coverageP10P90 * 100)}% of real listings fell inside the range shown for their size. The quality tier you pick matters most, because listings don't state color grade, origin or treatment. Treat the result as a fair retail range, not an appraisal.` },
  { q: "How much is a pink sapphire worth?", a: `A 2 ct oval pink sapphire of medium color runs about ${fmt(mid("pink", 2))} in our data. At 4 carats, the middle price jumps to about ${fmt(mid("pink", 4))}. Rich, pure pinks cost far more than pale ones. Use the calculator to pick your size and color quality.`, link: "pink" },
  { q: "What is a blue sapphire worth per carat?", a: `It depends on size and color. In our data the middle price per carat for 3 to 4 carat blues is about ${fmt(B(3).ppc)}. For blues over 7 carats it rises to about ${fmt(B(7).ppc)}. Bigger fine sapphires are rarer, so each carat costs more.`, link: "blue" },
  { q: "Is this sapphire value calculator an appraisal?", a: "No. It shows what similar sapphires list for at retail today. An appraisal needs someone to examine your actual stone and its lab report. Use the calculator to check whether an asking price or an appraisal looks fair." },
];

const STEPS: { name: string; text: string }[] = [
  { name: "Pick the color", text: "Choose blue, pink, yellow or green. Each color has its own price curve from real listings." },
  { name: "Pick the shape", text: "Oval and cushion have the most listings. Rare shapes give a rougher estimate." },
  { name: "Set the carat weight", text: "Use the slider or type the weight from your report. The range shows where we have enough data." },
  { name: "Choose the color quality", text: "Pick light, medium, rich or top color. Not sure? Medium is the middle of the market." },
  { name: "Check real stones", text: "Compare your price with real sapphires near your size, then open any listing to see it live." },
];

// ── Schema (one @graph) ──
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
      datePublished: "2026-12-14", dateModified: M.newestPriceDate, inLanguage: "en-US",
      mainEntity: { "@id": `${URL}#tool` },
    },
    {
      "@type": "Article", "@id": `${URL}#article`, headline: TITLE, description: DESC, image: FEATURE,
      author: { "@id": author["@id"] }, publisher: { "@id": publisher["@id"] },
      datePublished: "2026-12-14", dateModified: M.newestPriceDate, mainEntityOfPage: { "@id": `${URL}#page` },
      about: ["Sapphire", "Sapphire price", "Blue sapphire", "Pink sapphire"],
    },
    {
      "@type": "WebApplication", "@id": `${URL}#tool`, name: "Sapphire Value Calculator", url: URL,
      description: `Free calculator that prices natural blue, pink, yellow and green sapphires from ${TOTAL} real retail listings.`,
      applicationCategory: "FinanceApplication", operatingSystem: "Web Browser", browserRequirements: "Requires JavaScript",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      featureList: ["Blue, pink, yellow and green sapphire prices", "9 shapes", "Four color-quality tiers", "Real listings near your size", "Price curve by carat", "Side-by-side diamond comparison", "Shareable result links"],
      author: { "@id": author["@id"] }, publisher: { "@id": publisher["@id"] }, image: FEATURE,
      datePublished: "2026-12-14", dateModified: M.newestPriceDate,
    },
    {
      "@type": "Dataset", "@id": `${URL}#data`, name: "Natural Sapphire Retail Price Sample",
      description: `${TOTAL} natural sapphire retail listings (blue, pink, yellow and green) with color, shape, carat weight and price, checked through ${UPDATED}.`,
      creator: { "@id": publisher["@id"] }, url: URL, temporalCoverage: M.newestPriceDate, isAccessibleForFree: true, license: "https://creativecommons.org/licenses/by/4.0/",
      variableMeasured: ["color", "shape", "carat weight", "price (USD)"],
      distribution: { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: "https://diamondcritics.com/data/sapphire-stones.json" },
    },
    {
      "@type": "FAQPage", "@id": `${URL}#faq`,
      mainEntity: FAQS.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
    {
      "@type": "HowTo", "@id": `${URL}#howto`, name: "How to Check a Sapphire's Value", totalTime: "PT1M",
      step: STEPS.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.name, text: s.text, url: `${URL}#calculator` })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://diamondcritics.com" },
        { "@type": "ListItem", position: 2, name: "Calculators", item: "https://diamondcritics.com/calculators" },
        { "@type": "ListItem", position: 3, name: "Sapphire Value Calculator", item: URL },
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

/** A price that links to the real listing (affiliate). */
function Stone({ c, s, withCt = false }: { c: SapphireColor; s: BandStone; withCt?: boolean }) {
  const [id, shape, ct, price] = s;
  return (
    <a href={sapphireStoneUrl(c, shape, ct, id)} target="_blank" rel="sponsored noopener noreferrer" style={gold}>
      {withCt ? `${ct.toFixed(2)} ct ${shape} — ` : ""}{fmt(price)}
    </a>
  );
}
/** A model estimate, linked to the live search for that color (affiliate). */
function Est({ c, v }: { c: SapphireColor; v: number }) {
  return <a href={sapphireSearchUrl(c)} target="_blank" rel="sponsored noopener noreferrer" style={gold}>{fmt(v)}</a>;
}
/** A diamond estimate, linked to the matching diamond search (affiliate). */
function Dia({ ct, origin }: { ct: number; origin: "natural" | "lab" }) {
  const url = blueNileSearchUrl({ origin, shape: "oval", carat: ct, color: "G", clarity: "VS2" });
  return <a href={url} target="_blank" rel="sponsored noopener noreferrer" style={gold}>{fmt(dia(ct, origin))}</a>;
}
/** Plain-text answer with every $ amount linked. */
function Linked({ text, link }: { text: string; link?: SapphireColor | "diamond" }) {
  const url = link === "diamond" ? blueNileSearchUrl({ origin: "natural", shape: "oval", carat: 2, color: "G", clarity: "VS2" }) : sapphireSearchUrl(link || "blue");
  return <>{text.split(/(\$[\d,]+)/).map((part, i) => /^\$[\d,]+$/.test(part) ? <a key={i} href={url} target="_blank" rel="sponsored noopener noreferrer" style={gold}>{part}</a> : part)}</>;
}
/** Split an answer into paragraphs of at most 2 sentences (site rule: max 3 per paragraph). */
function chunks(text: string): string[] {
  const s = text.split(/(?<=[.!?])\s+(?=[A-Z])/);
  const out: string[] = [];
  for (let i = 0; i < s.length; i += 2) out.push(s.slice(i, i + 2).join(" "));
  return out;
}
function Ext({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" style={gold}>{children}</a>;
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

export default function SapphireValueCalculatorPage() {
  const blueBands = M.colors.blue.bands, pinkBands = M.colors.pink.bands;
  const yellow = M.colors.yellow.bands, green = M.colors.green.bands;
  const sizes = [1.5, 2, 3, 4];
  const shapeRows = (["oval", "cushion", "round", "emerald", "pear", "heart"] as const).map((s) => ({ s, eff: M.shapes[s].effect, n: M.shapes[s].n }));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      {/* ── Hero ── */}
      <div style={{ background: "#141414", padding: "4rem 0 3.25rem" }}>
        <div style={{ maxWidth: "1180px", margin: "0 auto", padding: "0 2rem" }}>
          <nav aria-label="Breadcrumb" style={{ fontFamily: "var(--body)", fontSize: "0.7rem", color: "rgba(255,255,255,0.4)", marginBottom: "1.25rem" }}>
            <Link href="/" style={{ color: "rgba(255,255,255,0.4)" }}>Home</Link> / <Link href="/calculators" style={{ color: "rgba(255,255,255,0.4)" }}>Calculators</Link> / Sapphire Value Calculator
          </nav>
          <p style={{ fontFamily: "var(--body)", fontSize: "0.68rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "1rem" }}>
            {TOTAL} real listings · Updated {UPDATED}
          </p>
          <h1 style={{ fontFamily: "var(--heading)", fontWeight: 300, color: "#fff", fontSize: "clamp(2.2rem, 5vw, 4rem)", lineHeight: 1.05, letterSpacing: "-0.025em", maxWidth: "760px", marginBottom: "1.25rem" }}>
            Sapphire Value Calculator
            <span style={{ display: "block", fontSize: "0.42em", lineHeight: 1.3, color: "rgba(255,255,255,0.75)", marginTop: "0.6rem", letterSpacing: "0" }}>{HOOK}</span>
          </h1>
          <p style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "rgba(255,255,255,0.6)", lineHeight: 1.75, maxWidth: "620px", marginBottom: "2rem" }}>
            Our sapphire value calculator prices a natural blue, pink, yellow or green sapphire in seconds. Every number comes from real retail listings.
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

      {/* ── Calculator ── */}
      <div style={{ background: "#f6f4ef" }}>
        <SapphireCalculator />
      </div>

      {/* ── Content ── */}
      <div style={{ background: "#fff", padding: "3.5rem 0 5rem" }}>
        <div style={prose}>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/sapphire-value-calculator.jpg" alt="Sapphire value calculator showing blue, pink, yellow and green sapphires" width={1500} height={1000} loading="lazy" style={{ width: "100%", height: "auto", display: "block", marginBottom: "2.5rem" }} />

          <div style={{ background: "#fafaf8", border: "1px solid #e8e4dc", borderTop: "3px solid var(--gold)", padding: "1.5rem 1.75rem", marginBottom: "2.5rem" }}>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "0.5rem" }}>60-Second Summary</p>
            <ul style={{ fontFamily: "var(--body)", fontSize: "0.95rem", color: "#333", lineHeight: 1.75, paddingLeft: "1.25rem", margin: 0 }}>
              <li><strong>Color quality sets the price, not size alone.</strong> Two 4.5 ct blue sapphires in our data list at <Stone c="blue" s={tax.min} /> and <Stone c="blue" s={tax.max} />.</li>
              <li><strong>Pink overtakes blue past 3 carats.</strong> The middle 3–4 ct pink lists at <Stone c="pink" s={P(3).med} />. The middle blue lists at <Stone c="blue" s={B(3).med} />.</li>
              <li><strong>Yellow and green cost the least per carat.</strong> They&apos;re a smart way to get a big stone.</li>
              <li><strong>Heated is normal.</strong> GIA says heat treatment is common and well accepted in the trade.</li>
              <li>→ Best value to start with: a mid-priced 2–3 ct blue, like this <Stone c="blue" s={B(2).med} withCt />.</li>
            </ul>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.85rem", color: "#666", marginTop: "0.75rem", marginBottom: 0 }}>
              Priority: decide your color quality first. It moves the price more than shape or a few points of carat.
            </p>
          </div>

          <h2 style={h2Style}>How to Use the Sapphire Value Calculator</h2>
          <p style={pStyle}>
            The sapphire value calculator takes about a minute. You give it five things, and it does the rest. Like our <Link href="/diamond-price-calculator" style={gold}>diamond price calculator</Link>, it only uses real prices.
          </p>
          <ol style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            {STEPS.map((s) => <li key={s.name} style={{ marginBottom: "0.5rem" }}><strong>{s.name}.</strong> {s.text}</li>)}
          </ol>

          <h2 style={h2Style}>The Color Tax: Why Two 4.5ct Sapphires Differ by {fmt(taxDiff)}</h2>
          <p style={pStyle}>
            Simple answer: color quality. Size sets the floor, but color sets the price.</p><p style={pStyle}>We call this gap the Color Tax. It&apos;s the extra you pay for richer, more even color at the same weight.
          </p>
          <p style={pStyle}>
            Here&apos;s the proof from our data. Look at how far apart same-size sapphires sit.
          </p>
          <Table
            head={["Size", "Lowest listing", "Highest listing", "Gap", "What this means"]}
            rows={[
              ["Blue 2–3 ct", <Stone key="a" c="blue" s={B(2).min} withCt />, <Stone key="b" c="blue" s={B(2).max} withCt />, `${(B(2).max[3] / B(2).min[3]).toFixed(1)}×`, "Same size range, very different color. Pay for color you can see."],
              ["Blue 3–4 ct", <Stone key="a" c="blue" s={B(3).min} withCt />, <Stone key="b" c="blue" s={B(3).max} withCt />, `${(B(3).max[3] / B(3).min[3]).toFixed(1)}×`, "The cheap end is often pale or grayish. Ask for a video."],
              ["Blue 4–5 ct", <Stone key="a" c="blue" s={tax.min} withCt />, <Stone key="b" c="blue" s={tax.max} withCt />, `${taxX.toFixed(1)}×`, <>Nearly the same weight, a gap of <Est c="blue" v={taxDiff} />.</>],
              ["Pink 4–5 ct", <Stone key="a" c="pink" s={P(4).min} withCt />, <Stone key="b" c="pink" s={P(4).max} withCt />, `${(P(4).max[3] / P(4).min[3]).toFixed(1)}×`, "Pink spreads even wider than blue at this size."],
            ]}
          />
          <p style={pStyle}><strong>Verdict:</strong> Never judge a sapphire price by carats alone. Decide what color you want first. Then use the quality tier in the calculator to see the fair price.</p>
          <p style={pStyle}>
            GIA backs this up. <Ext href={GIA.quality}>GIA</Ext> puts it plainly: &ldquo;Color has the greatest influence on a sapphire&rsquo;s value.&rdquo;</p><p style={pStyle}>GIA adds that preferred sapphires have strong to vivid saturation.
          </p>
          <Quote>When I see two same-size blues this far apart, I check the color first. The cheaper one is usually paler or grayer indoors. The pricier one stays blue under any light.</Quote>

          <h2 style={h2Style}>Blue Sapphire Value Calculator: Prices by Size</h2>
          <p style={pStyle}>
            A mid-color blue sapphire runs about <Est c="blue" v={mid("blue", 2)} /> at 2 carats and <Est c="blue" v={mid("blue", 4)} /> at 4 carats. That&apos;s for an oval in our calculator. The table shows the real spread behind those numbers.
          </p>
          <Table
            head={["Size", "Listings", "Lowest", "Middle", "Highest", "Middle per carat", "What this means"]}
            rows={blueBands.map((b) => [
              bandLabel(b.lo, b.hi), b.n,
              <Stone key="a" c="blue" s={b.min} />, <Stone key="b" c="blue" s={b.med} />, <Stone key="c" c="blue" s={b.max} />,
              <Est key="p" c="blue" v={b.ppc} />,
              b.lo < 2 ? "Plenty of choice. Hunt for even color." : b.lo < 4 ? "The sweet spot for rings. Prices spread wide." : b.lo < 7 ? "Fine color gets rare here. Per-carat price climbs." : "Collector sizes. Every stone is priced on its own.",
            ])}
          />
          <p style={pStyle}><strong>Verdict:</strong> For an engagement ring, 2 to 3 carats gives you the most choice. Per-carat prices stay fairly flat up to about 5 carats. Past 5 carats, you pay a real size premium.</p>
          <p style={pStyle}>
            <Ext href={GIA.quality}>GIA</Ext> explains why. Size &ldquo;makes more of a difference in the price of fine-quality sapphire.&rdquo; GIA also notes most commercial blue sapphires weigh under 5 carats.
          </p>
          <Quote>When I shop blue for a client, I start at 2 carats and medium-dark tone. I skip anything that looks black under a desk lamp. The best blues still glow indoors.</Quote>
          <p style={pStyle}>→ Pick: a mid-priced 3–4 ct blue at <Stone c="blue" s={B(3).med} withCt />, or browse <a href={sapphireSearchUrl("blue")} target="_blank" rel="sponsored noopener noreferrer" style={gold}>all blue sapphires</a>.</p>

          <h2 style={h2Style}>Pink Sapphire Value Calculator: Prices by Size</h2>
          <p style={pStyle}>
            A mid-color pink sapphire runs about <Est c="pink" v={mid("pink", 2)} /> at 2 carats. At 4 carats it jumps to about <Est c="pink" v={mid("pink", 4)} />. Pink climbs much faster with size than blue does.
          </p>
          <Table
            head={["Size", "Listings", "Lowest", "Middle", "Highest", "Middle per carat", "What this means"]}
            rows={pinkBands.map((b) => [
              bandLabel(b.lo, b.hi), b.n,
              <Stone key="a" c="pink" s={b.min} />, <Stone key="b" c="pink" s={b.med} />, <Stone key="c" c="pink" s={b.max} />,
              <Est key="p" c="pink" v={b.ppc} />,
              b.lo < 2 ? "Cheaper than blue at this size. Great for side stones." : b.lo < 3 ? "Close to blue in price. Pick by taste." : "Strong pink gets scarce. Prices jump fast.",
            ])}
          />
          <p style={pStyle}><strong>Verdict:</strong> Under 2 carats, pink is a bargain next to blue. From 3 carats up, a rich pink costs more than a mid blue. Set your budget before you fall for a big pink.</p>
          <p style={pStyle}>
            <Ext href={GIA.quality}>GIA</Ext> describes pink sapphires as light red to light purple, with weak to intense saturation. The more intense the pink, the higher the price.
          </p>
          <p style={pStyle}>→ Pick: a mid-priced 2–3 ct pink at <Stone c="pink" s={P(2).med} withCt />, or browse <a href={sapphireSearchUrl("pink")} target="_blank" rel="sponsored noopener noreferrer" style={gold}>all pink sapphires</a>.</p>

          <h2 style={h2Style}>The Pink Crossover: Where Pink Starts Costing More Than Blue</h2>
          <p style={pStyle}>
            Short answer: at about 3 carats. Below that, pink costs a bit less than blue.</p><p style={pStyle}>From 3 to 5 carats, the middle pink price runs about double the middle blue. We call this the Pink Crossover.
          </p>
          <Table
            head={["Size", "Middle blue", "Middle pink", "Pink vs blue", "What this means"]}
            rows={blueBands.filter((b) => pinkBands.some((p) => p.lo === b.lo)).map((b) => {
              const p = pinkBands.find((x) => x.lo === b.lo)!;
              const d = p.med[3] / b.med[3] - 1;
              return [
                bandLabel(b.lo, b.hi), <Stone key="a" c="blue" s={b.med} />, <Stone key="b" c="pink" s={p.med} />,
                `${d >= 0 ? "+" : ""}${Math.round(d * 100)}%`,
                d < -0.05 ? "Pink is the cheaper pick here." : d < 0.15 ? "About even. Choose the color you love." : "Pink costs more. Big pinks are rare.",
              ];
            })}
          />
          <p style={pStyle}><strong>Verdict:</strong> Want a big, saturated stone on a budget? Pick blue past 3 carats. If you want pink, stay under 3 carats for the best value.</p>
          <p style={pStyle}>
            One caution: our sample isn&apos;t every listing on the market. It&apos;s {TOTAL} stones we checked.</p><p style={pStyle}>It starts at about <Est c="blue" v={2000} />. The pattern held across every size band we had.
          </p>
          <Quote>I often suggest pink sapphire in rose gold when a client wants something softer than blue. Under 2 carats, it saves money and looks warm in every light.</Quote>

          <h2 style={h2Style}>Yellow and Green Sapphire Prices</h2>
          <p style={pStyle}>
            Yellow and green sapphires cost the least per carat in our data. A 3–4 ct yellow sits around <Est c="yellow" v={band("yellow", 3).ppc} /> per carat. A 3–4 ct blue sits around <Est c="blue" v={B(3).ppc} /> per carat.
          </p>
          <Table
            head={["Color & size", "Listings", "Lowest", "Middle", "Highest", "What this means"]}
            rows={[
              ...yellow.map((b) => [`Yellow ${bandLabel(b.lo, b.hi)}`, b.n, <Stone key="a" c="yellow" s={b.min} />, <Stone key="b" c="yellow" s={b.med} />, <Stone key="c" c="yellow" s={b.max} />, b.lo < 5 ? "Big look for the money." : "Large yellows with vivid color climb fast."]),
              ...green.map((b) => [`Green ${bandLabel(b.lo, b.hi)}`, b.n, <Stone key="a" c="green" s={b.min} />, <Stone key="b" c="green" s={b.med} />, <Stone key="c" c="green" s={b.max} />, b.lo < 4 ? "Unusual color at a fair price." : "Even, saturated green is rare here."]),
            ]}
          />
          <p style={pStyle}><strong>Verdict:</strong> For a bold, large stone on a budget, yellow and green win. Fewer listings mean a rougher estimate, so compare real stones in the calculator.</p>
          <p style={pStyle}>
            <Ext href={GIA.quality}>GIA</Ext> says the finest yellow is yellow to orangy yellow with vivid saturation. It also notes evenly saturated green sapphires are rare and prized by collectors.
          </p>

          <h2 style={h2Style}>What the Calculator Can&apos;t See (And Why It Matters)</h2>
          <p style={pStyle}>
            Simple answer: color grade, origin, treatment and cut quality. Listings rarely state them, so you set them through the quality tier. Here&apos;s how each one moves value.
          </p>
          <h3 style={h3Style}>1. Color: the biggest factor</h3>
          <p style={pStyle}>
            <Ext href={GIA.quality}>GIA</Ext> says the most valued blues are velvety blue to violetish blue, in medium to medium-dark tones. Blues that look grayish, too light or too dark are worth less.
          </p>
          <h3 style={h3Style}>2. Treatment: heated is normal</h3>
          <p style={pStyle}>
            <Ext href={GIA.birth}>GIA</Ext> calls heat treatment common and permanent. It says heating &ldquo;is well accepted in the trade.&rdquo;</p><p style={pStyle}>Unheated stones with fine color are rarer and usually cost more. A report from an independent lab such as <Ext href="https://www.gia.edu/">GIA</Ext> or <Ext href="https://www.igi.org/">IGI</Ext> tells you which one you have.
          </p>
          <h3 style={h3Style}>3. Origin: Kashmir, Burma and Sri Lanka</h3>
          <p style={pStyle}>
            GIA names Kashmir, Myanmar (Burma) and Sri Lanka as three historically important sources. A lab report naming a famous origin can raise the price a lot. Our listings don&apos;t state origin.
          </p>
          <h3 style={h3Style}>4. Clarity: mostly eye-clean</h3>
          <p style={pStyle}>
            GIA says inclusions usually make a sapphire less valuable. It also says blue sapphires with very high clarity are rare. For a ring, aim for a stone that looks clean to your eye.
          </p>
          <h3 style={h3Style}>5. Cut: watch for a window</h3>
          <p style={pStyle}>
            A window is a pale, see-through patch in the middle. It comes from a cut that is too shallow.</p><p style={pStyle}>Light leaks out the bottom instead of coming back to you. Tilt the stone in a video to spot it.
          </p>
          <Quote>When I grade a sapphire, I look at it face-up under plain office light first. If the color holds there, the rest usually checks out. Then I ask for the lab report.</Quote>

          <h2 style={h2Style}>Sapphire vs Diamond: Price at the Same Size</h2>
          <p style={pStyle}>
            A natural sapphire usually costs less than a natural diamond of the same weight. A lab-grown diamond often costs less than both. Here&apos;s a side-by-side for ovals, using our two price models.
          </p>
          <Table
            head={["Size (oval)", "Mid-color blue sapphire", "Mid-color pink sapphire", "Natural diamond G-VS2", "Lab diamond G-VS2", "What this means"]}
            rows={sizes.map((s) => [
              `${s} ct`, <Est key="mblue" c="blue" v={mid("blue", s)} />, <Est key="mpink" c="pink" v={mid("pink", s)} />, <Dia key="dn" ct={s} origin="natural" />, <Dia key="dl" ct={s} origin="lab" />,
              dia(s, "natural") > mid("blue", s) * 2 ? "Sapphire saves a lot next to natural diamond." : "Closer in price at this size.",
            ])}
          />
          <p style={pStyle}><strong>Verdict:</strong> Choose sapphire for color and value next to a natural diamond. If you just want the biggest sparkle for the money, lab-grown diamond wins. See our <Link href="/lab-grown-vs-natural-diamond-price" style={gold}>lab vs natural diamond prices</Link> for more.</p>
          <p style={pStyle}>
            Sizes differ too.</p><p style={pStyle}><Ext href={GIA.sapphire}>GIA</Ext> lists sapphire&apos;s specific gravity at 4.00, against about 3.52 for diamond. So a 2 ct sapphire looks about 4% smaller across than a 2 ct diamond. Our <Link href="/diamond-size-chart" style={gold}>diamond size chart</Link> shows diamond sizes in millimeters.
          </p>

          <h2 style={h2Style}>Does Shape Change Sapphire Value?</h2>
          <p style={pStyle}>
            A little. Shape moves price far less than color does. The calculator adjusts for shape using all {TOTAL} listings, with oval as the baseline.
          </p>
          <Table
            head={["Shape", "Listings", "Price vs oval", "What this means"]}
            rows={shapeRows.map(({ s, eff, n }) => [
              s[0].toUpperCase() + s.slice(1), n, `${eff >= 0 ? "+" : ""}${Math.round((Math.exp(eff) - 1) * 100)}%`,
              s === "oval" ? "Most listings. Easiest to compare." : eff > 0.05 ? "Costs more for the same weight." : eff < -0.05 ? "Costs less for the same weight." : "About the same as oval.",
            ])}
          />
          <p style={pStyle}><strong>Verdict:</strong> Oval gives you the most choice and a fair price. Cushion and emerald cost more per carat, but they show color beautifully.</p><p style={pStyle}>Pear is a good value pick. Compare cuts in our <Link href="/diamond-shapes-guide" style={gold}>shapes guide</Link>.</p>

          <h2 style={h2Style}>Retail Value vs What You&apos;d Get Selling</h2>
          <p style={pStyle}>
            This sapphire value calculator shows retail prices. That&apos;s what you&apos;d pay to buy a similar stone today. Selling is different, and you should expect offers well below retail.
          </p>
          <p style={pStyle}>
            We haven&apos;t found reliable published resale figures for sapphires, so we won&apos;t guess a number. For diamonds, our <Link href="/diamond-resale-value-calculator" style={gold}>diamond resale value calculator</Link> uses cited ranges. Keep your sapphire&apos;s lab report and receipt to get better offers.
          </p>

          <h2 style={h2Style}>How We Built This Calculator</h2>
          <p style={pStyle}>
            We checked {TOTAL} natural sapphire listings by hand through {UPDATED}. That includes {M.colors.blue.n} blue, {M.colors.pink.n} pink, {M.colors.green.n} green and {M.colors.yellow.n} yellow stones. Each one has its color, shape, carat weight and price.
          </p>
          <p style={pStyle}>
            For your size, the calculator weighs the listings closest in carat most. It finds the low, middle and high prices among them. Shape then nudges the result up or down.
          </p>
          <p style={pStyle}>
            We tested it on our own data. {Math.round(M.coverageP10P90 * 100)}% of real listings landed inside their size&apos;s range. Prices can only rise as carat rises, so small changes never give odd jumps.
          </p>
          <h3 style={h3Style}>Pros: what it does well</h3>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            <li>Uses real prices, not a formula.</li>
            <li>Shows the full spread, not one number.</li>
            <li>Links to real stones you can check yourself.</li>
          </ul>
          <h3 style={h3Style}>Cons: its limits</h3>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            <li>Our sample starts at about <Est c="blue" v={2000} />. Small, cheap stones aren&apos;t included.</li>
            <li>Listings don&apos;t state origin or treatment. You set quality yourself.</li>
            <li>Yellow, green and rare shapes have fewer listings, so estimates are rougher.</li>
            <li>It covers natural sapphires only, not lab-created ones.</li>
          </ul>

          <h2 style={h2Style}>Recent Update</h2>
          <p style={pStyle}>
            {UPDATED}: we launched the sapphire value calculator with {TOTAL} listings across four colors. We added the real-listing strip, the price curve and the diamond comparison. We&apos;ll add more colors as we collect enough listings.
          </p>

          <h2 style={h2Style}>Expert Summary</h2>
          <p style={pStyle}>
            <Link href="/about-farzana" style={gold}>Farzana Hasan, diamond expert</Link>, put this page together.</p><p style={pStyle}>Her advice is simple. Pick the color you love and check it in indoor light. Pay for color, not just carats.
          </p>
          <p style={pStyle}>
            We recommend a heated, mid-to-rich blue oval around 2 to 3 carats for most rings. It gives you the widest choice at a fair price. For a lot of size on less money, look at yellow or green.
          </p>

          <h2 style={h2Style}>Best Sapphire for You</h2>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            <li><strong>Classic engagement ring:</strong> a mid-to-rich blue from 2 to 3 ct. Try this <Stone c="blue" s={B(2).med} withCt />.</li>
            <li><strong>Softer look:</strong> a pink under 2 ct in rose gold. Try this <Stone c="pink" s={P(1.5).med} withCt />.</li>
            <li><strong>Big stone, smaller budget:</strong> a yellow from 3 to 4 ct. Try this <Stone c="yellow" s={band("yellow", 3).med} withCt />.</li>
            <li><strong>Something different:</strong> a green from 2 to 3 ct. Try this <Stone c="green" s={band("green", 2).med} withCt />.</li>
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
            <li><Ext href={GIA.quality}>GIA — Sapphire Quality Factors</Ext>: what drives sapphire value.</li>
            <li><Ext href={GIA.birth}>GIA — September Birthstones</Ext>: durability, treatment, origin and care.</li>
            <li><Ext href={GIA.desc}>GIA — Sapphire Description</Ext>: colors, colorless and parti-colored sapphires.</li>
            <li><Ext href={GIA.sapphire}>GIA — Sapphire</Ext>: specific gravity and Kashmir sapphire.</li>
            <li><Ext href={GIA.synth}>GIA — Synthetic Gems</Ext>: lab-grown vs natural.</li>
            <li>Diamond Critics price data: {TOTAL} natural sapphire listings, checked through {UPDATED}.</li>
          </ul>

          <h2 style={h2Style}>See Also</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "0.5rem 1.5rem", fontFamily: "var(--body)", fontSize: "0.9rem" }}>
            {[
              ["/blue-nile-sapphire-rings-review", "Sapphire Rings Review"],
              ["/blue-nile-gemstone-necklaces-review", "Gemstone Necklaces Review"],
              ["/blue-nile-gemstone-bracelets-review", "Gemstone Bracelets Review"],
              ["/ruby-value-calculator", "Ruby Value Calculator"],
              ["/emerald-value-calculator", "Emerald Value Calculator"],
              ["/blue-nile-ruby-rings-review", "Ruby Rings Review"],
              ["/blue-nile-emerald-rings-review", "Emerald Rings Review"],
              ["/diamond-price-calculator", "Diamond Price Calculator"],
              ["/diamond-resale-value-calculator", "Diamond Resale Value Calculator"],
              ["/lab-grown-vs-natural-diamond-price", "Lab-Grown vs Natural Diamond Price"],
              ["/diamond-size-chart", "Diamond Size Chart"],
              ["/diamond-shapes-guide", "Diamond Shapes Guide"],
              ["/oval-cut-diamond", "Oval Cut Diamond Guide"],
              ["/cushion-cut-diamond", "Cushion Cut Diamond Guide"],
            ].map(([href, label]) => (
              <Link key={href} href={href} style={{ color: "var(--gold)", textDecoration: "none", lineHeight: 1.6 }}>→ {label}</Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
