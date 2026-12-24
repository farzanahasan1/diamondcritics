import type { Metadata } from "next";
import Link from "next/link";
import ResaleCalculator from "@/components/ResaleCalculator";
import { SOURCES, NATURAL, NATURAL_OFFER_EXAMPLES } from "@/lib/resale";
import { NM, LM } from "@/lib/diamondPrice";
import { shapeKit, fmt } from "@/lib/shapePageKit";

// today's 1 ct round (G VS2) prices from the live models, linked to real stones
const RK = shapeKit("round");
const LAB1 = RK.lab(1, "G", "VS2"), NAT1 = RK.nat(1, "G", "VS2");

// today's prices come from the same natural and lab models as the Diamond Price Calculator
const LISTINGS = `${(Math.floor((NM.total + LM.total) / 1000) * 1000).toLocaleString("en-US")}+`;

const TITLE = "Diamond Resale Value Calculator — What You'd Really Get Back";
const DESC =
  `Estimate what a natural or lab-grown diamond would resell for, using published resale ranges and today's prices from ${LISTINGS} real listings. By Farzana Hasan.`;
const URL = "https://diamondcritics.com/diamond-resale-value-calculator";
const pct = (x: number) => Math.round(x * 100) + "%";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: URL },
  openGraph: {
    title: `${TITLE} | Diamond Critics`,
    description: DESC,
    url: URL,
    type: "website",
    siteName: "Diamond Critics",
    images: [
      {
        url: "https://diamondcritics.com/images/og/diamond-resale-value-calculator.jpg",
        width: 1500,
        height: 1000,
        alt: "Diamond resale value calculator by Diamond Critics",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESC,
    images: ["https://diamondcritics.com/images/og/diamond-resale-value-calculator.jpg"],
  },
};

const FAQS: { q: string; a: string }[] = [
  {
    q: "How much can I sell my diamond for?",
    a: `For a natural diamond, published guides put typical resale at ${pct(NATURAL.fullLow)} to ${pct(NATURAL.fullHigh)} of what it cost new, and most often ${pct(NATURAL.likelyLow)} to ${pct(NATURAL.likelyHigh)}. Lab-grown diamonds resell for far less, and many buyers won't make an offer at all.`,
  },
  {
    q: "How accurate is this resale calculator?",
    a: "It shows typical ranges from published sources, not a quote or a prediction. Your real offer depends on the stone, its paperwork, its condition and who you sell to. Use it to set expectations, then get several real offers.",
  },
  {
    q: "Do diamonds go up in value?",
    a: `We haven't seen evidence that a typical engagement diamond resells above what it cost at retail. The published range for natural diamonds is ${pct(NATURAL.fullLow)} to ${pct(NATURAL.fullHigh)} of the original price. Buy a diamond because you love it, not as an investment.`,
  },
  {
    q: "Do lab-grown diamonds have resale value?",
    a: "Very little. GoBankingRates reports that lab-grown diamonds often lose up to 90% of the purchase price. JCK found that many resale buyers and trade-in programs don't accept lab-grown stones at all.",
  },
  {
    q: "Why is resale so much lower than the retail price?",
    a: "Retail prices include the store's markup, and resale buyers need room to resell at a profit. GoBankingRates puts the average retail markup on diamonds at 100% to 200%.",
  },
  {
    q: "Does a grading report help when I sell?",
    a: "Yes. GoBankingRates reports that GIA-certified diamonds sell for 15 to 25% more on average than uncertified stones, and that original certificates, receipts and appraisals can boost offers by 10 to 20%.",
  },
  {
    q: "Where should I sell a diamond?",
    a: `Get offers from more than one type of buyer. When The Diamond Pro priced one $4,500 ring, offers ranged from ${pct(NATURAL_OFFER_EXAMPLES[2].share)} to ${pct(NATURAL_OFFER_EXAMPLES[0].share)} of its original price, depending on the buyer.`,
  },
  {
    q: "Does damage affect resale value?",
    a: "Yes. GoBankingRates notes that even a small chip can reduce a diamond's value by 10 to 20%. Keep the stone protected and its paperwork safe.",
  },
];

const STEPS: { name: string; text: string }[] = [
  { name: "Choose natural or lab-grown", text: "This matters more than any other choice. Natural diamonds keep some resale value. Lab-grown diamonds keep very little." },
  { name: "Enter the stone's details", text: "Pick the shape, carat, color and clarity from the grading report. These set today's replacement price." },
  { name: "Add what you paid", text: "Enter your purchase price if you know it. Leave it blank to use today's typical retail price for those specs." },
  { name: "Read the range, then get real offers", text: "The result is a typical range from published sources. Get several real offers before you sell." },
];

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "@id": `${URL}#tool`,
      "image": "https://diamondcritics.com/images/diamond-resale-value-calculator.jpg",
      "name": "Diamond Resale Value Calculator",
      "url": URL,
      "description": "Free calculator that estimates the resale value of natural and lab-grown diamonds using published resale ranges and today's replacement prices from real listings.",
      "applicationCategory": "FinanceApplication",
      "browserRequirements": "Requires JavaScript",
      "operatingSystem": "Web Browser",
      "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
      "featureList": [
        "Natural and lab-grown resale estimates",
        "Published, cited resale ranges",
        `Replacement price from ${LISTINGS} real listings`,
        "10 diamond shapes",
      ],
      "author": { "@type": "Person", "name": "Farzana Hasan", "url": "https://diamondcritics.com/about-farzana", "jobTitle": "Diamond Expert" },
      "datePublished": "2024-06-01",
      "dateModified": "2026-12-24",
    },
    {
      "@type": "FAQPage",
      "@id": `${URL}#faq`,
      "mainEntity": FAQS.map(({ q, a }) => ({ "@type": "Question", "name": q, "acceptedAnswer": { "@type": "Answer", "text": a } })),
    },
    {
      "@type": "HowTo",
      "@id": `${URL}#howto`,
      "name": "How to Estimate a Diamond's Resale Value",
      "step": STEPS.map((s, i) => ({ "@type": "HowToStep", "position": i + 1, "name": s.name, "text": s.text })),
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://diamondcritics.com" },
        { "@type": "ListItem", "position": 2, "name": "Calculators", "item": "https://diamondcritics.com/calculators" },
        { "@type": "ListItem", "position": 3, "name": "Diamond Resale Value Calculator", "item": URL },
      ],
    },
  ],
};

// ─── Shared style tokens ───────────────────────────────────────────────────────
const prose = { maxWidth: "860px", margin: "0 auto", padding: "0 2rem" };
const h2Style: React.CSSProperties = { fontFamily: "var(--body)", fontSize: "clamp(1.35rem, 2.5vw, 1.65rem)", fontWeight: 700, color: "#111", letterSpacing: "-0.02em", marginBottom: "1rem", marginTop: "2.5rem" };
const h3Style: React.CSSProperties = { fontFamily: "var(--body)", fontSize: "1.1rem", fontWeight: 700, color: "#111", marginBottom: "0.6rem", marginTop: "1.75rem" };
const pStyle: React.CSSProperties = { fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, marginBottom: "1rem" };
const quoteStyle: React.CSSProperties = { borderLeft: "3px solid var(--gold)", padding: "1rem 1.5rem", margin: "2rem 0", background: "#fafaf8" };
const th: React.CSSProperties = { padding: "10px 14px", textAlign: "left", fontWeight: 600 };
const td: React.CSSProperties = { padding: "10px 14px", color: "#444" };
const ext = (s: { name: string; url: string }) => (
  <a href={s.url} target="_blank" rel="noopener noreferrer" style={{ color: "var(--gold)" }}>{s.name.split(" — ")[0]}</a>
);

export default function DiamondResaleCalculatorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      {/* ── Hero ── */}
      <div style={{ background: "#141414", padding: "4rem 0 3.5rem" }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 2rem" }}>
          <nav aria-label="Breadcrumb" style={{ fontFamily: "var(--body)", fontSize: "0.7rem", color: "rgba(255,255,255,0.4)", marginBottom: "1.25rem" }}>
            <Link href="/" style={{ color: "rgba(255,255,255,0.4)" }}>Home</Link> / <Link href="/calculators" style={{ color: "rgba(255,255,255,0.4)" }}>Calculators</Link> / Diamond Resale Value Calculator
          </nav>
          <p style={{ fontFamily: "var(--body)", fontSize: "0.68rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "1rem" }}>
            Honest Resale Estimates
          </p>
          <h1 style={{ fontFamily: "var(--heading)", fontWeight: 300, color: "#fff", fontSize: "clamp(2.2rem, 5vw, 4rem)", lineHeight: 1.05, letterSpacing: "-0.025em", maxWidth: "700px", marginBottom: "1.25rem" }}>
            Diamond Resale Value Calculator
          </h1>
          <p style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "rgba(255,255,255,0.55)", lineHeight: 1.75, maxWidth: "560px", marginBottom: "2rem" }}>
            See what a natural or lab-grown diamond would likely resell for. The ranges come from published sources, and today&apos;s prices come from {LISTINGS} real listings.
          </p>
          <div style={{ borderTop: "1px solid #333", paddingTop: "1.5rem", display: "flex", alignItems: "center", gap: "16px" }}>
            <div style={{ width: "36px", height: "36px", background: "var(--gold)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--body)", fontSize: "0.8rem", fontWeight: 600, color: "#fff", flexShrink: 0 }}>F</div>
            <div>
              <p style={{ fontFamily: "var(--heading)", fontSize: "0.9rem", fontWeight: 300, color: "#fff" }}>Farzana Hasan</p>
              <p style={{ fontFamily: "var(--body)", fontSize: "0.68rem", color: "rgba(255,255,255,0.4)" }}>Diamond Expert · DiamondCritics.com</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Calculator ── */}
      <div style={{ background: "#f6f4ef" }}>
        <ResaleCalculator />
      </div>

      {/* ── Content ── */}
      <div style={{ background: "#fff", padding: "3.5rem 0 5rem" }}>
        <div style={prose}>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/diamond-resale-value-calculator.jpg" alt="Diamond resale value calculator showing round brilliant diamonds" width={1500} height={1000} loading="lazy" style={{ width: "100%", height: "auto", display: "block", marginBottom: "2.5rem" }} />

          <div style={{ background: "#fafaf8", border: "1px solid #e8e4dc", borderTop: "3px solid var(--gold)", padding: "1.5rem 1.75rem", marginBottom: "2.5rem" }}>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "0.5rem" }}>60-Second Summary</p>
            <ul style={{ fontFamily: "var(--body)", fontSize: "0.95rem", color: "#333", lineHeight: 1.75, paddingLeft: "1.25rem", margin: 0 }}>
              <li><strong>Natural diamonds</strong> usually resell for {pct(NATURAL.fullLow)} to {pct(NATURAL.fullHigh)} of what they cost new, most often {pct(NATURAL.likelyLow)} to {pct(NATURAL.likelyHigh)}.</li>
              <li><strong>Lab-grown diamonds</strong> resell for very little. Many buyers won&apos;t take them at all.</li>
              <li>Paperwork, condition and who you sell to can move your offer a lot.</li>
              <li>A diamond is a purchase you enjoy, not an investment. Buy the one you love at a fair price.</li>
            </ul>
          </div>

          <h2 style={h2Style}>How to Use the Resale Calculator</h2>
          <ol style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            {STEPS.map((s) => (
              <li key={s.name} style={{ marginBottom: "0.5rem" }}><strong>{s.name}.</strong> {s.text}</li>
            ))}
          </ol>

          <h2 style={h2Style}>What Natural Diamonds Resell For</h2>
          <p style={pStyle}>
            Simple answer: expect about half or less of what you paid. {ext(SOURCES.diamondPro)} puts typical resale at {pct(NATURAL.fullLow)} to {pct(NATURAL.fullHigh)} of the original price. {ext(SOURCES.goBankingRates)} says most diamonds resell for {pct(NATURAL.likelyLow)} to {pct(NATURAL.likelyHigh)}.
          </p>
          <p style={pStyle}>The Diamond Pro tested this with one $4,500 ring. Here are the real offers it received.</p>
          <div style={{ overflowX: "auto", marginBottom: "1.5rem" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "var(--body)", fontSize: "0.9rem" }}>
              <thead><tr style={{ background: "#111", color: "#fff" }}><th style={th}>Buyer</th><th style={th}>Offer (share of $4,500)</th><th style={th}>What this means</th></tr></thead>
              <tbody>
                {NATURAL_OFFER_EXAMPLES.map((o, i) => (
                  <tr key={o.buyer} style={{ background: i % 2 === 0 ? "#fafaf8" : "#fff", borderBottom: "1px solid #eee" }}>
                    <td style={{ ...td, fontWeight: 600, color: "#111" }}>{o.buyer}</td>
                    <td style={td}>{pct(o.share)}</td>
                    <td style={td}>{i === 0 ? "The best offer was nearly double the lowest." : i === 1 ? "Commission comes out of your payout." : "Same ring, much lower offer."}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={pStyle}><strong>Verdict:</strong> Get several offers. The same ring drew offers from 22% to 41% of its price.</p>

          <h2 style={h2Style}>What Lab-Grown Diamonds Resell For</h2>
          <p style={pStyle}>
            Simple answer: very little, and sometimes nothing. GoBankingRates reports that lab-grown diamonds often lose up to 90% of the purchase price. {ext(SOURCES.jck)} found that many resale buyers and trade-in programs don&apos;t accept lab-grown stones at all.
          </p>
          <p style={pStyle}>
            Falling prices are a big reason. A new 1 carat lab-grown round (G, VS2) now lists for about <a href={RK.labUrl(1, "G", "VS2")} target="_blank" rel="sponsored noopener noreferrer" style={{ color: "var(--gold)" }}>{fmt(LAB1.typical)}</a>. A buyer can get a new lab stone for less than yours cost.
          </p>
          <p style={pStyle}>
            That doesn&apos;t make lab-grown a bad buy. It costs far less up front. The same 1 carat round costs about <a href={RK.natUrl(1, "G", "VS2")} target="_blank" rel="sponsored noopener noreferrer" style={{ color: "var(--gold)" }}>{fmt(NAT1.typical)}</a> natural, so lab-grown is {Math.round((1 - LAB1.typical / NAT1.typical) * 100)}% less. Compare any specs in our <Link href="/diamond-price-calculator" style={{ color: "var(--gold)" }}>diamond price calculator</Link>. Just don&apos;t buy one expecting to sell it later.
          </p>
          <blockquote style={quoteStyle}>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.95rem", color: "#333", lineHeight: 1.7, marginBottom: "0.5rem" }}>
              &ldquo;I tell every client the same thing. Buy lab-grown for the look and the price, never for resale. If resale matters to you, buy natural and keep the paperwork.&rdquo;
            </p>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.78rem", color: "var(--gold)", fontWeight: 600 }}>Farzana Hasan, Diamond Expert</p>
          </blockquote>

          <h2 style={h2Style}>Why Resale Is Lower Than Retail</h2>
          <p style={pStyle}>
            Simple answer: the retail price includes the store&apos;s markup. GoBankingRates puts the average retail markup on diamonds at 100% to 200%. A resale buyer pays closer to what they can resell it for, not what you paid.
          </p>

          <h2 style={h2Style}>How to Get the Most When You Sell</h2>
          <h3 style={h3Style}>Keep the paperwork</h3>
          <p style={pStyle}>Original certificates, receipts and appraisals can boost offers by 10 to 20%, according to GoBankingRates. A GIA report helps buyers trust the grades. Our <Link href="/how-to-read-gia-diamond-report" style={{ color: "var(--gold)" }}>GIA report guide</Link> shows what buyers look for.</p>
          <h3 style={h3Style}>Get several offers</h3>
          <p style={pStyle}>Offers for the same ring ranged from 22% to 41% in The Diamond Pro&apos;s test. One offer is never enough.</p>
          <h3 style={h3Style}>Protect the stone</h3>
          <p style={pStyle}>Even a small chip can reduce value by 10 to 20%, per GoBankingRates. Check the prongs once a year.</p>

          <h2 style={h2Style}>Buying With Resale in Mind</h2>
          <p style={pStyle}>
            Simple answer: buy the diamond you love at a fair price, and expect to keep it. Check what a fair price is before you buy with our <Link href="/diamond-price-calculator" style={{ color: "var(--gold)" }}>diamond price calculator</Link>. Paying far above the typical range is the fastest way to lose money.
          </p>
          <p style={pStyle}>
            For more on value, see our guides to <Link href="/lab-grown-vs-natural-diamond-price" style={{ color: "var(--gold)" }}>lab-grown vs natural prices</Link>, <Link href="/princess-cut-diamond-resale-value" style={{ color: "var(--gold)" }}>princess cut resale value</Link> and <Link href="/mens-diamond-ring-resale-value" style={{ color: "var(--gold)" }}>men&apos;s diamond ring resale value</Link>.
          </p>

          <h2 style={h2Style}>Frequently Asked Questions</h2>
          {FAQS.map(({ q, a }) => (
            <div key={q} style={{ marginBottom: "1.25rem", borderBottom: "1px solid #eee", paddingBottom: "1.25rem" }}>
              <h3 style={{ ...h3Style, marginTop: 0 }}>{q}</h3>
              <p style={{ ...pStyle, marginBottom: 0 }}>{a}</p>
            </div>
          ))}

          <h2 style={h2Style}>Sources</h2>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            {Object.values(SOURCES).map((s) => (
              <li key={s.url}>{ext(s)} ({s.date}): &ldquo;{s.quote}&rdquo;</li>
            ))}
          </ul>

          <h2 style={h2Style}>See Also</h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem 1.5rem", fontFamily: "var(--body)", fontSize: "0.9rem" }}>
            {[
              ["/diamond-price-calculator", "Diamond Price Calculator"],
              ["/lab-diamond-price-calculator", "Lab Diamond Price Calculator"],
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
              ["/lab-grown-vs-natural-diamond-price", "Lab-Grown vs Natural Price"],
              ["/how-to-read-gia-diamond-report", "How to Read a GIA Report"],
              ["/diamond-prices", "Current Diamond Prices"],
              ["/diamond-4cs", "The Diamond 4Cs Explained"],
              ["/diamond-clarity-chart", "Diamond Clarity Chart"],
              ["/diamond-color-scale", "Diamond Color Scale"],
              ["/diamond-cut-guide", "Diamond Cut Grade Guide"],
              ["/diamond-size-chart", "Diamond Size Chart"],
              ["/diamond-shapes-guide", "All Diamond Shapes Guide"],
              ["/princess-cut-diamond-resale-value", "Princess Cut Resale Value"],
              ["/mens-diamond-ring-resale-value", "Men's Diamond Ring Resale Value"],
              ["/round-cut-diamond", "Round Cut Diamond Guide"],
              ["/oval-cut-diamond", "Oval Cut Diamond Guide"],
              ["/cushion-cut-diamond", "Cushion Cut Diamond Guide"],
              ["/category/diamond-retailer-reviews", "Diamond Retailer Reviews"],
            ].map(([href, label]) => (
              <Link key={href} href={href} style={{ color: "var(--gold)", textDecoration: "none", lineHeight: 1.6 }}>→ {label}</Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
