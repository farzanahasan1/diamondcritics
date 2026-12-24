import type { Metadata } from "next";
import Link from "next/link";
import { CALCULATORS, CALC_GROUPS, TOTAL_LISTINGS } from "@/lib/calculators";

const URL = "https://diamondcritics.com/calculators";
const TOTAL = TOTAL_LISTINGS.toLocaleString("en-US");
const TITLE = `Diamond & Gemstone Calculators: ${CALCULATORS.length} Free Tools, ${TOTAL} Real Prices`;
const DESC = `Free diamond and gemstone calculators. Price diamonds, sapphires, rubies, emeralds and pearls from ${TOTAL} real listings, and check resale value.`;
const OG = "https://diamondcritics.com/images/og/sapphire-value-calculator.jpg";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESC, url: URL, type: "website", siteName: "Diamond Critics", images: [{ url: OG, width: 1500, height: 1000, alt: "Diamond and gemstone calculators by Diamond Critics" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

const FAQS = [
  { q: "Are these diamond and gemstone calculators free?", a: "Yes. Every calculator is free to use, with no sign-up. Some links go to retailer listings, and we may earn a commission if you buy." },
  { q: "Where do the prices come from?", a: `From ${TOTAL} real retail listings we checked by hand. Each calculator shows the range real stones list for, not a made-up formula.` },
  { q: "Which calculator should I use?", a: "Got a quote already? Use the diamond price checker. Use the diamond price calculator to price a diamond you want to buy. Use the resale calculator if you plan to sell one. For colored stones, pick the sapphire, ruby or emerald calculator. For pearl jewelry, use the pearl calculator." },
  { q: "Are the results an appraisal?", a: "No. They show fair retail ranges for similar stones. An appraisal needs someone to examine your actual stone and its lab report." },
  { q: "How often are the prices updated?", a: "We add fresh listings regularly and rebuild the calculators each time. Each calculator page shows the date of its newest prices." },
];

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage", "@id": `${URL}#page`, url: URL, name: TITLE, description: DESC,
      isPartOf: { "@type": "WebSite", name: "Diamond Critics", url: "https://diamondcritics.com" },
      author: { "@type": "Person", name: "Farzana Hasan", url: "https://diamondcritics.com/about-farzana", jobTitle: "Diamond Expert" },
      mainEntity: { "@id": `${URL}#list` },
    },
    {
      "@type": "ItemList", "@id": `${URL}#list`, name: "Diamond & Gemstone Calculators",
      itemListElement: CALCULATORS.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: `https://diamondcritics.com${c.href}`, name: c.name })),
    },
    { "@type": "FAQPage", "@id": `${URL}#faq`, mainEntity: FAQS.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://diamondcritics.com" },
        { "@type": "ListItem", position: 2, name: "Calculators", item: URL },
      ],
    },
  ],
};

const h2Style: React.CSSProperties = { fontFamily: "var(--body)", fontSize: "clamp(1.35rem, 2.5vw, 1.65rem)", fontWeight: 700, color: "#111", letterSpacing: "-0.02em", marginBottom: "1rem", marginTop: "3rem" };
const pStyle: React.CSSProperties = { fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, marginBottom: "1rem" };
const th: React.CSSProperties = { padding: "10px 12px", textAlign: "left", fontWeight: 600 };
const td: React.CSSProperties = { padding: "10px 12px", color: "#444", verticalAlign: "top" };
const gold = { color: "var(--gold)" };

export default function CalculatorsHubPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <div style={{ background: "#141414", padding: "4rem 0 3.25rem" }}>
        <div style={{ maxWidth: "1180px", margin: "0 auto", padding: "0 2rem" }}>
          <nav aria-label="Breadcrumb" style={{ fontFamily: "var(--body)", fontSize: "0.7rem", color: "rgba(255,255,255,0.4)", marginBottom: "1.25rem" }}>
            <Link href="/" style={{ color: "rgba(255,255,255,0.4)" }}>Home</Link> / Calculators
          </nav>
          <h1 style={{ fontFamily: "var(--heading)", fontWeight: 300, color: "#fff", fontSize: "clamp(2.2rem, 5vw, 4rem)", lineHeight: 1.05, letterSpacing: "-0.025em", maxWidth: "820px", marginBottom: "1.25rem" }}>
            Diamond &amp; Gemstone Calculators
            <span style={{ display: "block", fontSize: "0.42em", lineHeight: 1.3, color: "rgba(255,255,255,0.75)", marginTop: "0.6rem" }}>{CALCULATORS.length} Free Tools, {TOTAL} Real Prices</span>
          </h1>
          <p style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "rgba(255,255,255,0.6)", lineHeight: 1.75, maxWidth: "640px", margin: 0 }}>
            Our diamond and gemstone calculators price real stones from real retail listings. Pick a tool below and get a fair price in under a minute.
          </p>
        </div>
      </div>

      <div style={{ background: "#f6f4ef", padding: "2rem 0 3rem" }}>
        <nav aria-label="Tool groups" style={{ maxWidth: "1180px", margin: "0 auto 1rem", padding: "0 1.25rem", display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
          {CALC_GROUPS.map((g) => (
            <a key={g.id} href={`#${g.id}`} style={{ fontFamily: "var(--body)", fontSize: "0.8rem", fontWeight: 600, color: "#141414", background: "#fff", border: "1px solid #e2dccf", borderRadius: 999, padding: "0.5rem 1rem", textDecoration: "none" }}>{g.name} <span style={{ color: "#a8864a" }}>{g.hrefs.length}</span></a>
          ))}
        </nav>
        {CALC_GROUPS.map((g) => (
          <section key={g.id} id={g.id} style={{ maxWidth: "1180px", margin: "0 auto", padding: "1.5rem 1.25rem 0", scrollMarginTop: "90px" }}>
            <h2 style={{ fontFamily: "var(--heading)", fontWeight: 300, fontSize: "clamp(1.6rem, 3vw, 2.2rem)", color: "#111", margin: "0 0 0.3rem" }}>{g.name}</h2>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.95rem", color: "#5d5850", margin: "0 0 1.25rem" }}>{g.intro}</p>
            <div className="calc-grid" style={{ display: "grid", gap: "1.5rem" }}>
              {g.hrefs.map((h) => CALCULATORS.find((c) => c.href === h)!).map((c) => (
                <Link key={c.href} href={c.href} style={{ display: "block", background: "#fff", border: "1px solid #ebe7df", textDecoration: "none", color: "#222" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.image} alt={c.name} width={1500} height={1000} loading="lazy" style={{ width: "100%", height: "auto", display: "block" }} />
                  <div style={{ padding: "1.25rem 1.4rem 1.5rem" }}>
                    <p style={{ fontFamily: "var(--body)", fontSize: "0.64rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", margin: "0 0 0.4rem" }}>
                      {c.listings ? `${c.kind} · ${c.listings.toLocaleString("en-US")} listings` : "Free tool"}
                    </p>
                    <h3 style={{ fontFamily: "var(--heading)", fontSize: "1.45rem", fontWeight: 300, color: "#111", margin: "0 0 0.5rem" }}>{c.name}</h3>
                    <p style={{ fontFamily: "var(--body)", fontSize: "0.9rem", color: "#555", lineHeight: 1.6, margin: "0 0 0.9rem" }}>{c.blurb}</p>
                    <span style={{ fontFamily: "var(--body)", fontSize: "0.78rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#111" }}>Open tool →</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
        <style>{`
          .calc-grid { grid-template-columns: 1fr; }
          @media (min-width: 700px) { .calc-grid { grid-template-columns: 1fr 1fr; } }
          @media (min-width: 1040px) { .calc-grid { grid-template-columns: 1fr 1fr 1fr; } }
        `}</style>
      </div>

      <div style={{ background: "#fff", padding: "3rem 0 5rem" }}>
        <div style={{ maxWidth: "860px", margin: "0 auto", padding: "0 2rem" }}>
          <h2 style={{ ...h2Style, marginTop: 0 }}>Which Calculator Do You Need?</h2>
          <p style={pStyle}>Simple answer: pick by what you want to know. Here&apos;s the quick guide.</p>
          <div style={{ overflowX: "auto", marginBottom: "1rem" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "var(--body)", fontSize: "0.9rem" }}>
              <thead><tr style={{ background: "#111", color: "#fff" }}><th style={th}>You want to…</th><th style={th}>Use</th><th style={th}>What this means</th></tr></thead>
              <tbody>
                {[
                  ["Price a whole engagement ring", "/engagement-ring-cost-calculator", "Engagement Ring Cost Calculator", "A real setting plus any center stone, priced together."],
                  ["Check a quote you were given", "/diamond-price-checker", "Diamond Price Checker", "Tells you if it's a good price and what to ask for."],
                  ["Compare diamonds side by side", "/diamond-comparison-tool", "Diamond Comparison Tool", "Names the best value among 2 to 4 diamonds."],
                  ["Plan monthly payments", "/engagement-ring-payment-calculator", "Engagement Ring Payment Calculator", "Monthly cost, interest and what your budget buys."],
                  ["Price diamond stud earrings", "/diamond-stud-earrings-price-calculator", "Diamond Stud Earrings Price Calculator", "Natural or lab-grown studs by total carat weight."],
                  ["Price a tennis necklace", "/tennis-necklace-price-calculator", "Tennis Necklace Price Calculator", "Natural or lab-grown, by carat weight."],
                  ["Price a wedding band", "/wedding-band-price-calculator", "Wedding Band Price Calculator", "Women's and men's bands by style, metal and width."],
                  ["See how big a carat looks", "/diamond-size-on-hand", "Diamond Size on Hand", "Any carat and shape, true to scale on your hand."],
                  ["Find your ring size", "/ring-size-chart", "Ring Size Chart & Finder", "Measures on your screen, with string, or on paper."],
                  ["Buy a diamond at a fair price", "/diamond-price-calculator", "Diamond Price Calculator", "Shows the fair range for your exact specs."],
                  ["Sell a diamond you own", "/diamond-resale-value-calculator", "Diamond Resale Value Calculator", "Sets honest expectations before you get offers."],
                  ["Price a lab-grown diamond", "/lab-diamond-price-calculator", "Lab Diamond Price Calculator", "Today's lab prices, with natural and resale side by side."],
                  ["Price a round diamond", "/round-diamond-price-calculator", "Round Diamond Price Calculator", "Round prices and price chart by carat, with a cut grade choice."],
                  ["Price an oval diamond", "/oval-diamond-price-calculator", "Oval Diamond Price Calculator", "Oval prices by carat, color, clarity and cut, natural and lab."],
                  ["Price a cushion cut diamond", "/cushion-cut-diamond-price-calculator", "Cushion Cut Diamond Price Calculator", "Cushion prices for modified and brilliant types, natural and lab."],
                  ["Price a pear shaped diamond", "/pear-diamond-price-calculator", "Pear Diamond Price Calculator", "Pear prices by carat, color, clarity and cut, natural and lab."],
                  ["Price a heart shaped diamond", "/heart-diamond-price-calculator", "Heart Diamond Price Calculator", "Heart prices by carat, color and clarity, natural and lab."],
                  ["Price a princess cut diamond", "/princess-cut-diamond-price-calculator", "Princess Cut Diamond Price Calculator", "Princess cut prices and price chart by carat, natural and lab."],
                  ["Price a radiant cut diamond", "/radiant-cut-diamond-price-calculator", "Radiant Cut Diamond Price Calculator", "Radiant cut prices and price chart by carat, natural and lab."],
                  ["Price an asscher cut diamond", "/asscher-cut-diamond-price-calculator", "Asscher Cut Diamond Price Calculator", "Asscher prices and price chart by carat, with a cut grade choice."],
                  ["Price a marquise diamond", "/marquise-diamond-price-calculator", "Marquise Diamond Price Calculator", "Marquise prices and price chart by carat, with a cut grade choice."],
                  ["Price an emerald cut diamond", "/emerald-cut-diamond-price-calculator", "Emerald Cut Diamond Price Calculator", "Emerald cut prices, with a cut grade choice for natural stones."],
                  ["Price a colored diamond", "/colored-diamond-price-calculator", "Colored Diamond Price Calculator", "Pink, red, blue, yellow, green and more, natural and lab."],
                  ["Price a sapphire", "/sapphire-value-calculator", "Sapphire Value Calculator", "Covers blue, pink, yellow and green."],
                  ["Price a ruby", "/ruby-value-calculator", "Ruby Value Calculator", "Shows how fast top red climbs in price."],
                  ["Price an emerald", "/emerald-value-calculator", "Emerald Value Calculator", "Shows why big emeralds can be a bargain."],
                  ["Price pearl jewelry", "/pearl-value-calculator", "Pearl Value Calculator", "Compares freshwater, Akoya, Tahitian and South Sea."],
                ].map(([want, href, name, mean], i) => (
                  <tr key={href} style={{ background: i % 2 === 0 ? "#fafaf8" : "#fff", borderBottom: "1px solid #eee" }}>
                    <td style={{ ...td, fontWeight: 600, color: "#111" }}>{want}</td>
                    <td style={td}><Link href={href} style={gold}>{name}</Link></td>
                    <td style={td}>{mean}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={pStyle}><strong>Verdict:</strong> Buying? Start with the price calculator for your stone. Selling a diamond? Start with the resale calculator.</p>

          <h2 style={h2Style}>How Our Calculators Work</h2>
          <p style={pStyle}>
            Every calculator uses real prices. We checked {TOTAL} listings by hand, then built each tool from them. No calculator uses a made-up price formula.
          </p>
          <p style={pStyle}>
            Each result shows a fair range and real stones near your pick. You can open any of them to check the price yourself. <Link href="/about-farzana" style={gold}>Farzana Hasan, diamond expert</Link>, reviews every tool.
          </p>

          <h2 style={h2Style}>Frequently Asked Questions</h2>
          {FAQS.map(({ q, a }) => (
            <div key={q} style={{ marginBottom: "1.25rem", borderBottom: "1px solid #eee", paddingBottom: "1.25rem" }}>
              <h3 style={{ fontFamily: "var(--body)", fontSize: "1.1rem", fontWeight: 700, color: "#111", margin: "0 0 0.6rem" }}>{q}</h3>
              <p style={{ ...pStyle, marginBottom: 0 }}>{a}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
