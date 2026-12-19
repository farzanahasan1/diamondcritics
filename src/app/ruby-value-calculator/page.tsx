import type { Metadata } from "next";
import Link from "next/link";
import RubyCalculator from "@/components/RubyCalculator";
import rModel from "@/data/ruby-model.json";
import sModel from "@/data/sapphire-model.json";
import dModel from "@/data/price-model.json";
import { sapphireBand, type SapphireModel, type BandStone } from "@/lib/sapphireModel";
import { rubyBand, rubyStoneUrl, rubySearchUrl } from "@/lib/rubyModel";
import { estimatePrice, blueNileSearchUrl, type PriceModel } from "@/lib/priceModel";

const M = rModel as unknown as SapphireModel;
const S = sModel as unknown as SapphireModel;
const D = dModel as unknown as PriceModel;
const URL = "https://diamondcritics.com/ruby-value-calculator";
const FEATURE = "https://diamondcritics.com/images/ruby-value-calculator.jpg";
const OG = "https://diamondcritics.com/images/og/ruby-value-calculator.jpg";
const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const monthYear = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
const UPDATED = monthYear(M.newestPriceDate);
const R = M.colors.red;
const TOTAL = R.n.toLocaleString("en-US");

// ── Facts pulled from the data (they update when the model is rebuilt) ──
const B = (lo: number) => R.bands.find((b) => b.lo === lo)!;
const mid = (ct: number, shape = "oval") => rubyBand(M, shape, ct).p50;
const top = (ct: number, shape = "oval") => rubyBand(M, shape, ct).p90;
const sap = (c: "blue" | "pink", ct: number, k: "p50" | "p90" = "p50") => sapphireBand(S, { color: c, shape: "oval", carat: ct })[k];
const dia = (ct: number, origin: "natural" | "lab") => estimatePrice(D, { origin, shape: "oval", carat: ct, color: "G", clarity: "VS2" }).typical;
// The Red Tax: two ~4 ct ovals, cheapest vs priciest
const TAX_LO: BandStone = [113139, "oval", 4.08, 7000];
const TAX_HI: BandStone = [67473, "oval", 4.0, 152310];
const taxDiff = TAX_HI[3] - TAX_LO[3];
const cliff4 = top(4) / mid(4);
const cliffBlue4 = sap("blue", 4, "p90") / sap("blue", 4);
const ovalN = M.shapes.oval.n;
const priciest = R.maxPrice;

const TITLE = `Ruby Value Calculator: Why Two 4ct Rubies Differ by ${fmt(taxDiff)}`;
const HOOK = TITLE.split(": ").slice(1).join(": ");
const DESC = `Free ruby value calculator and ruby price calculator. Two 4ct rubies list at ${fmt(TAX_LO[3])} and ${fmt(TAX_HI[3])}. See where yours fits in ${TOTAL} listings.`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: URL },
  openGraph: {
    title: TITLE, description: DESC, url: URL, type: "website", siteName: "Diamond Critics",
    images: [{ url: OG, width: 1500, height: 1000, alt: "Ruby value calculator with real natural ruby prices" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

const GIA = {
  quality: "https://www.gia.edu/ruby-quality-factor",
  ruby: "https://www.gia.edu/ruby",
  desc: "https://www.gia.edu/ruby-description",
  birth: "https://www.gia.edu/birthstones/july-birthstones",
  treat: "https://www.gia.edu/gem-treatment",
  synth: "https://www.gia.edu/gem-synthetic",
};

// ── FAQs: shared by the visible section and the FAQPage schema ──
const FAQS: { q: string; a: string; link?: "ruby" | "diamond" }[] = [
  // Authenticity, lab-grown & treatments
  { q: "How can I tell if a ruby is natural or synthetic?", a: "Not by eye. GIA says a synthetic gem shares virtually all the chemical, optical and physical traits of the natural one. GIA also says its Identification Report is important in telling natural from synthetic. Ask for an independent lab report before you buy a costly ruby." },
  { q: "Are synthetic lab created rubies considered real or fake?", a: "They are real ruby, made in a lab instead of the earth. They are not fake like glass, because the material is the same. GIA notes ruby was the first gem made in a laboratory, in the late 1800s. A seller must tell you it is lab-created, and it should cost much less than natural." },
  { q: "How do heat treatments affect a ruby's value and durability?", a: "Heating is normal and doesn't weaken a ruby. GIA says rubies are often heated to remove purplish color. It adds that the trade accepts heat treatment because it is stable to normal wear. Unheated rubies with fine color are rarer and usually cost more." },
  { q: "What is a lead glass filled ruby and why should you avoid it?", a: "It's a ruby with many cracks filled with glass to hide them. GIA explains that heat, chemicals and even air pressure changes can affect how filled gems look. GIA also warns some treatments make a ruby more open to damage in normal wear. Skip glass-filled rubies if you want a stone that lasts." },
  { q: "Should I buy a natural ruby with visible inclusions or silk?", a: "Fine silk is fine, but avoid inclusions that dull the stone. GIA says silk can scatter light into areas that would look too dark. It also says obvious inclusions, or ones that cut brightness, lower value dramatically. GIA adds that inclusion-free rubies are practically nonexistent." },
  { q: "Which gemological lab report is best for verifying a natural ruby?", a: "Choose an independent lab that tests colored stones, such as GIA or AGL. GIA says its Identification Report helps show whether a stone is natural or synthetic. A good report also names treatments, and some give an origin opinion. Origin reports matter most on costly rubies." },
  // Color, origin & rarity
  { q: "What is pigeon blood ruby color and why is it so expensive?", a: "It's the trade name for the finest ruby red. GIA describes it as a deep red with a hint of purple. GIA also says pure red colors command the highest prices. Very few rubies reach this color, so the price climbs fast." },
  { q: "How do I tell the difference between a ruby and a pink sapphire?", a: "Both are the same mineral, corundum. GIA says red must be the main hue before a stone can be called a ruby. If the color is too light, it may be called a pink sapphire. GIA notes even gem dealers debate the borderline." },
  { q: "What makes Burmese rubies more valuable than Mozambique rubies?", a: "Reputation and history. GIA says Mogok in Myanmar has produced some of the most sought-after rubies for more than five centuries. It calls Mozambique an important new source. A lab report naming Burma can raise the price a lot. Our listings don't state origin, so the calculator can't price that premium." },
  { q: "Why are fine natural rubies over 1 carat so rare and expensive?", a: "Few rubies grow large with good color and clarity. GIA says fine-quality rubies over one carat are very rare. It also says the price per carat goes up significantly as size increases. Commercial-quality rubies are easier to find in many sizes." },
  { q: "How do rubies compare to red spinel and garnet in hardness and value?", a: "Ruby is the hardest of the three at 9 on the Mohs scale. Red spinel sits around 8, and garnet around 6.5 to 7.5. Some famous historic 'rubies' later proved to be red spinel. A garnet usually costs far less than a ruby of the same size." },
  // Pricing, buying & care
  { q: "How much is a 1 carat natural ruby worth per carat?", a: `In our data, rubies from 1 to 1.5 carats listed from ${fmt(B(1).min[3])} to ${fmt(B(1).max[3])}. The middle price was ${fmt(B(1).med[3])}, or about ${fmt(B(1).ppc)} per carat. Color quality moves it most, so use the calculator and pick a tier.`, link: "ruby" },
  { q: "Are high quality rubies more expensive than diamonds?", a: `A typical ruby costs less than a natural diamond. A top-tier ruby can cost more. In our data, a top-tier 4 ct oval ruby runs about ${fmt(top(4))}. A natural 4 ct oval diamond in G color and VS2 runs about ${fmt(dia(4, "natural"))}.`, link: "diamond" },
  { q: "Is a ruby durable enough for an everyday engagement ring?", a: "Yes, for most rubies. GIA ranks ruby 9 on the Mohs scale, second only to diamond. It also warns that big surface-reaching fractures can be a durability threat. Avoid glass-filled stones for a ring you wear daily." },
  { q: "What ruby cut and shape provides the best brilliance and value?", a: `Oval gives you the most choice. It makes up ${ovalN} of the ${TOTAL} rubies in our data. In our numbers, round and marquise cost a little less than oval at the same weight. Whatever the shape, pick a stone with even red face-up and no dark center.` },
  { q: "Do rubies change color under different indoor and outdoor lighting?", a: "They don't switch colors, but they look different. GIA says fine ruby glows with intense red in sunlight thanks to red fluorescence. Under some indoor lights the same stone can look darker. Ask for photos or video in both daylight and indoor light." },
  { q: "How do you safely clean a ruby ring without damaging treatments?", a: "GIA says warm soapy water and a soft brush are safe. It adds that ultrasonic and steam cleaners are usually safe for untreated and heat-treated stones. Glass-filled or dyed rubies should only be cleaned with a damp cloth. Ask how your ruby was treated before you use a machine." },
  // Ruby gemstone basics
  { q: "Is ruby a gemstone?", a: "Yes. Ruby is the red variety of the mineral corundum, the same mineral as sapphire. GIA calls ruby the July birthstone and one of the most coveted of gems." },
  { q: "Is ruby the most expensive gemstone?", a: `Not always, but fine ruby is among the costliest colored gems. The priciest ruby in our data lists at ${fmt(priciest)}. Price depends mostly on color, size and treatment.`, link: "ruby" },
  { q: "What color is a ruby gemstone?", a: "Red, from slightly pinkish or orangy red to slightly purplish red. GIA says the finest ruby is a pure, vibrant red to slightly purplish red. Stones that are too light are called pink sapphire." },
  { q: "How to buy a ruby gemstone?", a: "Set a budget, then pick shape and size. Decide the color quality you want, since it moves price most. Ask whether it's heated or glass-filled. Get a lab report for costly stones, and buy from a seller with a return policy." },
  { q: "How to identify a real ruby gemstone?", a: "A gem lab is the only sure test. Glass, garnet and lab-made ruby can all look similar. Be wary of big, bright rubies at very low prices. Ask for a lab report that states natural and lists any treatment." },
  { q: "What is a milky ruby gemstone?", a: "A milky ruby looks hazy because of dense, fine inclusions. A little silk can soften and spread the color. Heavy silk makes the stone look cloudy. GIA says inclusions that reduce transparency lower value dramatically." },
  { q: "Where can you find ruby gemstones?", a: "GIA names Myanmar (Burma) and Mozambique as key sources. It also lists Thailand and Cambodia, plus Vietnam, Afghanistan and Tajikistan. Mogok in Myanmar is the most famous. Mozambique is an important newer source." },
  { q: "What is a star ruby?", a: "A star ruby shows a six-rayed star when light hits its rounded top. GIA explains that intersecting needle inclusions cause this effect, called asterism. Star rubies are cut as smooth domes, not faceted stones." },
  // About the calculator
  { q: "How does the ruby value calculator work?", a: `It compares your ruby with ${TOTAL} real natural ruby listings. For your size, it finds nearby stones and shows their price range. You pick a color quality to place your ruby in that range. Shape adjusts the price a little.` },
  { q: "How accurate is this ruby value calculator?", a: `In our test, ${Math.round(M.coverageP10P90 * 100)}% of real listings fell inside the range shown for their size. Listings don't state color grade, origin or treatment, so the tier you pick matters most. Treat the result as a fair retail range, not an appraisal.` },
];

const STEPS = [
  { name: "Pick the shape", text: "Oval has the most listings. Rare shapes give a rougher estimate." },
  { name: "Set the carat weight", text: "Use the slider or type the weight from your report." },
  { name: "Choose the color quality", text: "Pick light, medium, strong or vivid red. Not sure? Medium is the middle of the market." },
  { name: "Check real rubies", text: "Compare your price with real rubies near your size, then open any listing." },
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
      about: ["Ruby", "Ruby price", "Ruby gemstone", "Natural ruby"],
    },
    {
      "@type": "WebApplication", "@id": `${URL}#tool`, name: "Ruby Value Calculator", url: URL,
      description: `Free calculator that prices natural rubies from ${TOTAL} real retail listings.`,
      applicationCategory: "FinanceApplication", operatingSystem: "Web Browser", browserRequirements: "Requires JavaScript",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      featureList: ["Natural ruby prices by shape and carat", "Four color-quality tiers", "Real listings near your size", "Price curve by carat", "Side-by-side sapphire and diamond comparison", "Shareable result links"],
      author: { "@id": author["@id"] }, publisher: { "@id": publisher["@id"] }, image: FEATURE,
      datePublished: "2026-12-14", dateModified: M.newestPriceDate,
    },
    {
      "@type": "Dataset", "@id": `${URL}#data`, name: "Natural Ruby Retail Price Sample",
      description: `${TOTAL} natural ruby retail listings with shape, carat weight and price, checked through ${UPDATED}.`,
      creator: { "@id": publisher["@id"] }, url: URL, temporalCoverage: M.newestPriceDate, isAccessibleForFree: true, license: "https://creativecommons.org/licenses/by/4.0/",
      variableMeasured: ["shape", "carat weight", "price (USD)"],
      distribution: { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: "https://diamondcritics.com/data/ruby-stones.json" },
    },
    { "@type": "FAQPage", "@id": `${URL}#faq`, mainEntity: FAQS.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    {
      "@type": "HowTo", "@id": `${URL}#howto`, name: "How to Check a Ruby's Value", totalTime: "PT1M",
      step: STEPS.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.name, text: s.text, url: `${URL}#calculator` })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://diamondcritics.com" },
        { "@type": "ListItem", position: 2, name: "Calculators", item: "https://diamondcritics.com/calculators" },
        { "@type": "ListItem", position: 3, name: "Ruby Value Calculator", item: URL },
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
  return <a href={rubyStoneUrl(shape, ct, id)} {...aff}>{withCt ? `${ct.toFixed(2)} ct ${shape} — ` : ""}{fmt(price)}</a>;
}
const Est = ({ v }: { v: number }) => <a href={rubySearchUrl()} {...aff}>{fmt(v)}</a>;
const SapEst = ({ c, v }: { c: "blue" | "pink"; v: number }) => <a href={`https://www.bluenile.com/gemstones?ColorID=${c}-sapphire&a_aid=69d7c31a91b8d&a_cid=55e51e63&chan=Calculator`} {...aff}>{fmt(v)}</a>;
const Dia = ({ ct, origin }: { ct: number; origin: "natural" | "lab" }) => (
  <a href={blueNileSearchUrl({ origin, shape: "oval", carat: ct, color: "G", clarity: "VS2" })} {...aff}>{fmt(dia(ct, origin))}</a>
);
function Linked({ text, link }: { text: string; link?: "ruby" | "diamond" }) {
  const url = link === "diamond" ? blueNileSearchUrl({ origin: "natural", shape: "oval", carat: 4, color: "G", clarity: "VS2" }) : rubySearchUrl();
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

export default function RubyValueCalculatorPage() {
  const sizes = [1, 1.5, 2, 3, 4];
  const shapeRows = (["oval", "cushion", "round", "emerald", "pear", "heart", "marquise"] as const).map((s) => ({ s, eff: M.shapes[s].effect, n: R.shapeN[s] || 0 }));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <div style={{ background: "#141414", padding: "4rem 0 3.25rem" }}>
        <div style={{ maxWidth: "1180px", margin: "0 auto", padding: "0 2rem" }}>
          <nav aria-label="Breadcrumb" style={{ fontFamily: "var(--body)", fontSize: "0.7rem", color: "rgba(255,255,255,0.4)", marginBottom: "1.25rem" }}>
            <Link href="/" style={{ color: "rgba(255,255,255,0.4)" }}>Home</Link> / <Link href="/calculators" style={{ color: "rgba(255,255,255,0.4)" }}>Calculators</Link> / Ruby Value Calculator
          </nav>
          <p style={{ fontFamily: "var(--body)", fontSize: "0.68rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "1rem" }}>
            {TOTAL} real listings · Updated {UPDATED}
          </p>
          <h1 style={{ fontFamily: "var(--heading)", fontWeight: 300, color: "#fff", fontSize: "clamp(2.2rem, 5vw, 4rem)", lineHeight: 1.05, letterSpacing: "-0.025em", maxWidth: "760px", marginBottom: "1.25rem" }}>
            Ruby Value Calculator
            <span style={{ display: "block", fontSize: "0.42em", lineHeight: 1.3, color: "rgba(255,255,255,0.75)", marginTop: "0.6rem", letterSpacing: "0" }}>{HOOK}</span>
          </h1>
          <p style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "rgba(255,255,255,0.6)", lineHeight: 1.75, maxWidth: "620px", marginBottom: "2rem" }}>
            Our ruby value calculator prices a natural ruby by shape, size and color in seconds. Every number comes from real retail listings.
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
        <RubyCalculator />
      </div>

      <div style={{ background: "#fff", padding: "3.5rem 0 5rem" }}>
        <div style={prose}>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/ruby-value-calculator.jpg" alt="Ruby value calculator showing a natural red ruby" width={1500} height={1000} loading="lazy" style={{ width: "100%", height: "auto", display: "block", marginBottom: "2.5rem" }} />

          <div style={{ background: "#fafaf8", border: "1px solid #e8e4dc", borderTop: "3px solid var(--gold)", padding: "1.5rem 1.75rem", marginBottom: "2.5rem" }}>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "0.5rem" }}>60-Second Summary</p>
            <ul style={{ fontFamily: "var(--body)", fontSize: "0.95rem", color: "#333", lineHeight: 1.75, paddingLeft: "1.25rem", margin: 0 }}>
              <li><strong>Color sets the price.</strong> Two 4 ct oval rubies in our data list at <Stone s={TAX_LO} /> and <Stone s={TAX_HI} />.</li>
              <li><strong>The top 10% is a different market.</strong> At 4 carats, top-tier rubies run about {cliff4.toFixed(0)} times the middle price.</li>
              <li><strong>Heated is normal.</strong> GIA says the trade accepts heat treatment. Skip glass-filled stones.</li>
              <li><strong>Oval gives the most choice.</strong> It&apos;s {ovalN} of our {TOTAL} rubies.</li>
              <li>→ Best value to start with: a mid-priced 1.5–2 ct ruby, like this <Stone s={B(1.5).med} withCt />.</li>
            </ul>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.85rem", color: "#666", marginTop: "0.75rem", marginBottom: 0 }}>
              Priority: decide your color quality first. It moves ruby prices far more than shape or size.
            </p>
          </div>

          <h2 style={h2Style}>How to Use the Ruby Value Calculator</h2>
          <p style={pStyle}>
            The ruby value calculator takes about a minute. It works like our <Link href="/sapphire-value-calculator" style={gold}>sapphire value calculator</Link> and only uses real prices.
          </p>
          <ol style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            {STEPS.map((s) => <li key={s.name} style={{ marginBottom: "0.5rem" }}><strong>{s.name}.</strong> {s.text}</li>)}
          </ol>

          <h2 style={h2Style}>The Red Tax: Why Two 4ct Rubies Differ by {fmt(taxDiff)}</h2>
          <p style={pStyle}>
            Simple answer: color and quality. Look at two oval rubies of almost the same weight.</p><p style={pStyle}>One lists at <Stone s={TAX_LO} withCt />. The other lists at <Stone s={TAX_HI} withCt />.
          </p>
          <p style={pStyle}>
            We call this gap the Red Tax. It&apos;s what you pay for purer, brighter red at the same size.
          </p>
          <Table
            head={["Size", "Lowest listing", "Highest listing", "Gap", "What this means"]}
            rows={[1, 1.5, 2, 3].map((lo) => {
              const b = B(lo);
              return [bandLabel(b.lo, b.hi), <Stone key="a" s={b.min} withCt />, <Stone key="b" s={b.max} withCt />, `${(b.max[3] / b.min[3]).toFixed(0)}×`,
                lo < 1.5 ? "Even small rubies vary a lot. Check the color." : lo < 2 ? "The gap widens fast past 1.5 ct." : lo < 3 ? "Same size, very different red." : "Big, fine rubies are rare. Prices split hard."];
            })}
          />
          <p style={pStyle}><strong>Verdict:</strong> Never price a ruby by carats alone. Decide the red you want first. Then use the quality tier in the calculator.</p>
          <p style={pStyle}>
            <Ext href={GIA.quality}>GIA</Ext> backs this up. It says pure red colors command the highest prices.
          </p>
          <Quote>When I see two same-size rubies this far apart, I check the red first. The cheap one is often pinkish, brownish or too dark. The pricey one glows.</Quote>

          <h2 style={h2Style}>Ruby Gemstone Price by Size</h2>
          <p style={pStyle}>
            A mid-quality oval ruby runs about <Est v={mid(1)} /> at 1 carat and <Est v={mid(2)} /> at 2 carats. The table shows the real spread behind those numbers.
          </p>
          <Table
            head={["Size", "Listings", "Lowest", "Middle", "Highest", "Middle per carat", "What this means"]}
            rows={R.bands.map((b) => [
              bandLabel(b.lo, b.hi), b.n, <Stone key="a" s={b.min} />, <Stone key="b" s={b.med} />, <Stone key="c" s={b.max} />, <Est key="d" v={b.ppc} />,
              b.lo < 2 ? "Lots of choice. Hunt for even red." : b.lo < 4 ? "Good ring sizes. Prices spread wide." : "Rare sizes. Each stone is priced on its own.",
            ])}
          />
          <p style={pStyle}><strong>Verdict:</strong> For a ring, 1 to 2 carats gives you the most choice. Past 4 carats, listings get scarce and prices jump.</p>
          <p style={pStyle}>
            <Ext href={GIA.quality}>GIA</Ext> says fine-quality rubies over one carat are very rare. It adds that price per carat goes up significantly with size.
          </p>
          <Quote>For most clients, I start at 1.5 carats in medium to strong red. That&apos;s where the choice is widest and the color still shows from across a room.</Quote>
          <p style={pStyle}>→ Pick: a mid-priced 2–3 ct ruby at <Stone s={B(2).med} withCt />, or browse <a href={rubySearchUrl()} {...aff}>all rubies</a>.</p>

          <h2 style={h2Style}>The Top-10% Cliff: Where Ruby Prices Explode</h2>
          <p style={pStyle}>
            Short answer: in the top tier. A 4 ct oval ruby of medium color runs about <Est v={mid(4)} />. The top tier at the same size runs about <Est v={top(4)} />.
          </p>
          <p style={pStyle}>
            That&apos;s about {cliff4.toFixed(0)} times the middle price. For blue sapphire of the same size, the top tier is only about {cliffBlue4.toFixed(1)} times the middle. We call this the Top-10% Cliff.
          </p>
          <Table
            head={["Size (oval)", "Medium red", "Top tier", "Top vs medium", "What this means"]}
            rows={sizes.map((s) => [`${s} ct`, <Est key="a" v={mid(s)} />, <Est key="b" v={top(s)} />, `${(top(s) / mid(s)).toFixed(1)}×`,
              top(s) / mid(s) < 3 ? "The top tier costs more, but not wildly." : top(s) / mid(s) < 6 ? "Top color gets expensive here." : "The cliff. Top rubies are a different market."])}
          />
          <p style={pStyle}><strong>Verdict:</strong> If budget matters, aim for strong red, not the very top. The last step in color costs more than every step before it.</p>
          <Quote>I tell clients the top tier is for collectors. A strong, bright red in a 2 carat stone looks stunning and costs a fraction.</Quote>

          <h2 style={h2Style}>Ruby vs Sapphire vs Diamond: Price at the Same Size</h2>
          <p style={pStyle}>
            In our data, a medium ruby costs about the same as or less than a medium pink sapphire. Top rubies pull far ahead. Here&apos;s a side-by-side for ovals.
          </p>
          <Table
            head={["Size (oval)", "Medium ruby", "Medium pink sapphire", "Medium blue sapphire", "Natural diamond G-VS2", "Lab diamond G-VS2", "What this means"]}
            rows={[1.5, 2, 3, 4].map((s) => [`${s} ct`, <Est key="r" v={mid(s)} />, <SapEst key="p" c="pink" v={sap("pink", s)} />, <SapEst key="b" c="blue" v={sap("blue", s)} />, <Dia key="dn" ct={s} origin="natural" />, <Dia key="dl" ct={s} origin="lab" />,
              mid(s) < dia(s, "natural") / 2 ? "Ruby saves a lot next to natural diamond." : "Closer to diamond prices here."])}
          />
          <p style={pStyle}><strong>Verdict:</strong> Choose ruby for color and meaning. For the most sparkle per dollar, lab-grown diamond wins. See our <Link href="/lab-grown-vs-natural-diamond-price" style={gold}>lab vs natural diamond prices</Link>.</p>
          <p style={pStyle}>
            <Ext href={GIA.ruby}>GIA</Ext> lists ruby&apos;s specific gravity at 4.00, against about 3.52 for diamond. So a ruby looks about 4% smaller across than a diamond of the same weight.
          </p>

          <h2 style={h2Style}>Heated Ruby Price and Treatments</h2>
          <p style={pStyle}>
            Most rubies on the market are heated, and that&apos;s fine. <Ext href={GIA.birth}>GIA</Ext> says rubies are often heated to remove purplish color. It adds that the trade accepts heat treatment because it is stable.
          </p>
          <p style={pStyle}>
            Glass filling is different. <Ext href={GIA.treat}>GIA</Ext> explains that cracks are filled with glass to make them less visible. Heat or chemicals can affect how these filled stones look.
          </p>
          <p style={pStyle}>
            Our calculator prices typical natural rubies. It can&apos;t tell heated from unheated, because listings don&apos;t say.</p><p style={pStyle}>An unheated ruby with fine color usually costs more than the tier shows. Ask for a report from <Ext href="https://www.gia.edu/">GIA</Ext> or <Ext href="https://www.igi.org/">IGI</Ext> on any costly stone.
          </p>

          <h2 style={h2Style}>Synthetic Ruby Price</h2>
          <p style={pStyle}>
            Lab-created rubies cost far less than natural ones. <Ext href={GIA.synth}>GIA</Ext> says ruby was the first gem made in a lab, in the late 1800s. It shares virtually all the traits of natural ruby.
          </p>
          <p style={pStyle}>
            This calculator prices natural rubies only. If a ruby looks big, bright and cheap, ask whether it&apos;s lab-created. A lab report settles it.
          </p>

          <h2 style={h2Style}>What the Calculator Can&apos;t See</h2>
          <p style={pStyle}>
            Simple answer: color grade, origin, treatment and cut quality. Listings rarely state them, so you set them through the quality tier.
          </p>
          <h3 style={h3Style}>1. Color: pigeon blood and below</h3>
          <p style={pStyle}>
            <Ext href={GIA.birth}>GIA</Ext> calls the finest ruby a deep red with a hint of purple. The trade calls it pigeon&apos;s blood. Pinkish, brownish or very dark reds cost less.
          </p>
          <h3 style={h3Style}>2. Origin: Burma, Mozambique and more</h3>
          <p style={pStyle}>
            GIA says Mogok in Myanmar has produced some of the most sought-after rubies for over five centuries. It calls Mozambique an important new source. A report naming a famous origin can raise the price.
          </p>
          <h3 style={h3Style}>3. Clarity: silk is normal</h3>
          <p style={pStyle}>
            GIA says inclusion-free rubies are practically nonexistent. Fine silk can even help, by scattering light into dark areas. Inclusions that dull the stone cut value hard.
          </p>
          <h3 style={h3Style}>4. Cut: watch for dark patches</h3>
          <p style={pStyle}>
            A deep cut can make parts of a ruby look black. A shallow cut leaves a pale center. Look at the stone face-up and tilted in a video.
          </p>
          <Quote>When I grade a ruby, I look at it under plain office light first. If the red holds there, the rest usually checks out. Then I ask about treatment.</Quote>

          <h2 style={h2Style}>Does Shape Change Ruby Value?</h2>
          <p style={pStyle}>
            A little. Shape moves price far less than color. The calculator adjusts for shape using all {TOTAL} listings, with oval as the baseline.
          </p>
          <Table
            head={["Shape", "Listings", "Price vs oval", "What this means"]}
            rows={shapeRows.map(({ s, eff, n }) => [s[0].toUpperCase() + s.slice(1), n, `${eff >= 0 ? "+" : ""}${Math.round((Math.exp(eff) - 1) * 100)}%`,
              s === "oval" ? "Most listings. Easiest to compare." : eff > 0.05 ? "Costs more for the same weight." : eff < -0.05 ? "Costs less for the same weight." : "About the same as oval."])}
          />
          <p style={pStyle}><strong>Verdict:</strong> Oval gives you the most choice. Round and marquise are good value picks. Compare cuts in our <Link href="/diamond-shapes-guide" style={gold}>shapes guide</Link>.</p>

          <h2 style={h2Style}>Retail Value vs What You&apos;d Get Selling</h2>
          <p style={pStyle}>
            This calculator shows retail prices. That&apos;s what you&apos;d pay for a similar ruby today. Expect offers well below retail if you sell.
          </p>
          <p style={pStyle}>
            We haven&apos;t found reliable published resale figures for rubies, so we won&apos;t guess a number. Keep the lab report and receipt to get better offers.
          </p>

          <h2 style={h2Style}>How We Built This Calculator</h2>
          <p style={pStyle}>
            We checked {TOTAL} natural ruby listings through {UPDATED}. Each has its shape, carat weight and price. Prices run from <Est v={R.minPrice} /> to <Est v={R.maxPrice} />.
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
            <li>Links to real rubies you can check yourself.</li>
          </ul>
          <h3 style={h3Style}>Cons: its limits</h3>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            <li>Listings don&apos;t state origin or treatment. You set quality yourself.</li>
            <li>Rubies over 5 carats are scarce, so big-stone estimates are rough.</li>
            <li>It covers natural rubies only, not lab-created ones.</li>
          </ul>

          <h2 style={h2Style}>Recent Update</h2>
          <p style={pStyle}>
            {UPDATED}: we launched the ruby value calculator with {TOTAL} listings. It includes the real-listing strip, the price curve and side-by-side sapphire and diamond prices.
          </p>

          <h2 style={h2Style}>Expert Summary</h2>
          <p style={pStyle}>
            <Link href="/about-farzana" style={gold}>Farzana Hasan, diamond expert</Link>, put this page together.
          </p>
          <p style={pStyle}>
            Her advice is simple. Pay for red you can see, check it in indoor light, and ask about treatment. We recommend a heated, strong-red oval from 1.5 to 2 carats for most rings.
          </p>

          <h2 style={h2Style}>Best Ruby for You</h2>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            <li><strong>Engagement ring:</strong> a strong-red oval from 1.5 to 2 ct. Try this <Stone s={B(1.5).med} withCt />.</li>
            <li><strong>Tight budget:</strong> a ruby just over 1 ct in medium red. Try this <Stone s={B(1).med} withCt />.</li>
            <li><strong>Statement piece:</strong> a 2–3 ct ruby with strong color. Try this <Stone s={B(2).med} withCt />.</li>
            <li><strong>Collector stone:</strong> a top-tier ruby with a full lab report. Start with <a href={rubySearchUrl({ carat: 3 })} {...aff}>3 ct rubies</a>.</li>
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
            <li><Ext href={GIA.quality}>GIA — Ruby Quality Factors</Ext>: what drives ruby value.</li>
            <li><Ext href={GIA.birth}>GIA — July Birthstones</Ext>: origins, treatment and care.</li>
            <li><Ext href={GIA.ruby}>GIA — Ruby</Ext>: hardness and specific gravity.</li>
            <li><Ext href={GIA.desc}>GIA — Ruby Description</Ext>: how rubies form.</li>
            <li><Ext href={GIA.treat}>GIA — Gem Treatments</Ext>: glass filling.</li>
            <li><Ext href={GIA.synth}>GIA — Synthetic Gems</Ext>: lab-created ruby.</li>
            <li>Diamond Critics price data: {TOTAL} natural ruby listings, checked through {UPDATED}.</li>
          </ul>

          <h2 style={h2Style}>See Also</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "0.5rem 1.5rem", fontFamily: "var(--body)", fontSize: "0.9rem" }}>
            {[
              ["/sapphire-value-calculator", "Sapphire Value Calculator"],
              ["/emerald-value-calculator", "Emerald Value Calculator"],
              ["/blue-nile-ruby-rings-review", "Ruby Rings Review"],
              ["/blue-nile-sapphire-rings-review", "Sapphire Rings Review"],
              ["/blue-nile-emerald-rings-review", "Emerald Rings Review"],
              ["/blue-nile-gemstone-necklaces-review", "Gemstone Necklaces Review"],
              ["/blue-nile-gemstone-bracelets-review", "Gemstone Bracelets Review"],
              ["/diamond-price-calculator", "Diamond Price Calculator"],
              ["/diamond-resale-value-calculator", "Diamond Resale Value Calculator"],
              ["/lab-grown-vs-natural-diamond-price", "Lab-Grown vs Natural Diamond Price"],
              ["/diamond-shapes-guide", "Diamond Shapes Guide"],
              ["/oval-cut-diamond", "Oval Cut Diamond Guide"],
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
