import type { Metadata } from "next";
import Link from "next/link";
import DiamondIcon from "@/components/DiamondIcon";
import { CALCULATORS, TOTAL_LISTINGS } from "@/lib/calculators";
import { HERO, QUICK, CALC_GROUPS_MENU, SHAPES, type Tool } from "@/lib/calcMenu";
import { shapeKit, fmt } from "@/lib/shapePageKit";

const URL = "https://diamondcritics.com/calculators";
const TOTAL = TOTAL_LISTINGS.toLocaleString("en-US");
const N = CALCULATORS.length;
const TITLE = `Diamond & Gemstone Calculators: ${N} Free Tools, ${TOTAL} Real Prices`;
const DESC = `Free diamond and gemstone calculators. Price diamonds, rings, jewelry, sapphires, rubies, emeralds and pearls from ${TOTAL} real listings.`;
const OG = "https://diamondcritics.com/images/og/diamond-price-calculator.jpg";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESC, url: URL, type: "website", siteName: "Diamond Critics", images: [{ url: OG, width: 1500, height: 1000, alt: "Diamond and gemstone calculators by Diamond Critics" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

const info = (href: string) => CALCULATORS.find((c) => c.href === href)!;
const [RING, DIA, JEW, GEM] = CALC_GROUPS_MENU;
// the page puts the main calculator, checker and comparison tool with the diamond group
const DIA_TOOLS: Tool[] = [HERO, ...QUICK, ...DIA.tools];
const SECTIONS = [
  { ...DIA, tools: DIA_TOOLS },
  { ...RING, tools: RING.tools },
  { ...JEW, tools: JEW.tools },
  { ...GEM, tools: GEM.tools },
];
// 1 ct G VS1 natural, typical price, per shape (same model as the shape calculators)
const SHAPE_CARDS = SHAPES.map((s) => { const k = shapeKit(s.k); return { ...s, price: k.nat(1, "G", "VS1").typical, n: info(s.href).listings }; })
  .sort((a, b) => a.price - b.price);

const WANT: Record<string, string> = {
  "/engagement-ring-cost-calculator": "Price a whole engagement ring",
  "/engagement-ring-payment-calculator": "Plan monthly payments",
  "/ring-size-chart": "Find a ring size",
  "/diamond-size-on-hand": "See how big a carat looks",
  "/wedding-band-price-calculator": "Price a wedding band",
  "/diamond-price-calculator": "Buy a diamond at a fair price",
  "/diamond-price-checker": "Check a quote you were given",
  "/diamond-comparison-tool": "Compare diamonds side by side",
  "/lab-diamond-price-calculator": "Price a lab-grown diamond",
  "/colored-diamond-price-calculator": "Price a colored diamond",
  "/diamond-resale-value-calculator": "Sell a diamond you own",
  "/diamond-stud-earrings-price-calculator": "Price diamond stud earrings",
  "/tennis-necklace-price-calculator": "Price a tennis necklace",
  "/sapphire-value-calculator": "Price a sapphire",
  "/ruby-value-calculator": "Price a ruby",
  "/emerald-value-calculator": "Price an emerald",
  "/pearl-value-calculator": "Price pearl jewelry",
};

const FAQS = [
  { q: "Are these diamond and gemstone calculators free?", a: "Yes. Every calculator is free, with no sign-up. Some links go to retailer listings, and we may earn a commission if you buy." },
  { q: "Where do the prices come from?", a: `From ${TOTAL} real retail listings we checked. Each calculator shows the range real stones list for, not a made-up formula.` },
  { q: "Which calculator should I use?", a: "Got a quote? Use the diamond price checker. To buy a loose diamond, use the diamond price calculator or the one for your shape. For a whole ring, use the engagement ring cost calculator. To sell, use the resale calculator." },
  { q: "How accurate is an online diamond calculator?", a: "Ours land close to real asking prices because they're built from real listings. Each result shows a range, since two stones with the same grades can still differ in price." },
  { q: "Do the calculators work for lab-grown diamonds?", a: "Yes. The diamond, shape, stud earring and tennis necklace calculators all price lab-grown and natural. The lab diamond price calculator shows lab prices on their own." },
  { q: "Can I work out a diamond's value myself?", a: "You can get close. Enter the carat, color, clarity and cut from the lab report into the diamond price calculator. An appraisal still needs someone to examine the stone." },
  { q: "Is there a calculator for the cost of a whole engagement ring?", a: "Yes. The engagement ring cost calculator prices a real setting plus any center stone together. The payment calculator then shows the monthly cost." },
  { q: "Are the results an appraisal?", a: "No. They show fair retail ranges for similar stones. An appraisal needs someone to examine your actual stone and its lab report." },
  { q: "How often are the prices updated?", a: "We add fresh listings regularly and rebuild the calculators each time. Each calculator page shows the date of its newest prices." },
];

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage", "@id": `${URL}#page`, url: URL, name: TITLE, description: DESC, inLanguage: "en-US",
      isPartOf: { "@type": "WebSite", name: "Diamond Critics", url: "https://diamondcritics.com" },
      author: { "@type": "Person", name: "Farzana Hasan", url: "https://diamondcritics.com/about-farzana", jobTitle: "Diamond Expert" },
      about: ["Diamond prices", "Engagement rings", "Diamond jewelry", "Gemstone value"].map((name) => ({ "@type": "Thing", name })),
      mainEntity: { "@id": `${URL}#list` },
      hasPart: [...SECTIONS.map((s) => ({ "@type": "WebPageElement", name: s.h2, url: `${URL}#${s.id}` })), { "@type": "WebPageElement", name: "Diamond Shape Price Calculators", url: `${URL}#shape-calculators` }],
    },
    {
      "@type": "ItemList", "@id": `${URL}#list`, name: "Diamond & Gemstone Calculators", numberOfItems: N,
      itemListElement: [...SECTIONS.flatMap((s) => s.tools.map((t) => t.href)), ...SHAPES.map((s) => s.href)].map((href, i) => {
        const c = info(href);
        return { "@type": "ListItem", position: i + 1, item: { "@type": "WebApplication", name: c.name, url: `https://diamondcritics.com${c.href}`, applicationCategory: "FinanceApplication", operatingSystem: "Any", description: c.blurb, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } } };
      }),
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

const CSS = `
.ch-doors{display:grid;grid-template-columns:repeat(5,1fr);gap:.75rem;margin-top:2rem}
.ch-door{display:flex;flex-direction:column;justify-content:space-between;min-height:118px;padding:1rem 1.05rem;border:1px solid rgba(255,255,255,.14);border-radius:14px;text-decoration:none;color:#fff;transition:border-color .15s,background .15s}
.ch-door:hover{border-color:var(--gold);background:rgba(255,255,255,.04)}
.ch-door .q{font-family:var(--heading);font-size:1.2rem;line-height:1.2}
.ch-door .n{font-size:.68rem;letter-spacing:.14em;text-transform:uppercase;color:var(--gold);font-weight:700}
.ch-start{display:grid;grid-template-columns:1.4fr 1fr;gap:1rem;margin:0 0 1rem}
.ch-fill{display:flex;flex-direction:column;justify-content:center;gap:.35rem;border:1px dashed #d8cfbd;border-radius:16px;padding:1.25rem 1.5rem;text-decoration:none;color:#141414;transition:border-color .15s,background .15s}
.ch-fill:hover{border-color:var(--gold);background:#fffdf8}
.ch-fill b{font-family:var(--heading);font-weight:300;font-size:1.35rem}
.ch-fill span{font-size:.85rem;color:#6b665d}
.ch-hero{display:flex;gap:1.5rem;align-items:center;background:#fff;border:1px solid #e9e3d6;border-radius:18px;padding:1.25rem;text-decoration:none;color:#141414}
.ch-hero img{width:46%;height:auto;border-radius:10px;display:block}
.ch-hero .k{font-size:.62rem;letter-spacing:.18em;text-transform:uppercase;color:#a8864a;font-weight:700}
.ch-hero .t{display:block;font-family:var(--heading);font-weight:300;font-size:1.9rem;line-height:1.1;margin:.4rem 0 .5rem}
.ch-hero p{font-size:.9rem;color:#5d5850;line-height:1.55;margin:0 0 .9rem}
.ch-btn{display:inline-block;background:#141414;color:#fff;border-radius:999px;padding:9px 16px;font-size:.78rem;font-weight:700}
.ch-quick{display:grid;gap:1rem}
.ch-q{display:block;background:#fff;border:1px solid #e9e3d6;border-radius:18px;padding:1.1rem 1.25rem;text-decoration:none;color:#141414;transition:border-color .15s}
.ch-q:hover,.ch-hero:hover,.ch-card:hover{border-color:var(--gold)}
.ch-q b{display:block;font-family:var(--heading);font-weight:300;font-size:1.35rem}
.ch-q span{display:block;font-size:.85rem;color:#6b665d;margin-top:.2rem}
.ch-sec{max-width:1180px;margin:0 auto;padding:2.75rem 1.25rem 0;scroll-margin-top:90px}
.ch-sec h2{font-family:var(--heading);font-weight:300;font-size:clamp(1.6rem,3vw,2.2rem);color:#111;margin:0 0 .3rem}
.ch-sec .intro{font-size:.95rem;color:#5d5850;margin:0 0 1.25rem}
.ch-grid{display:grid;grid-template-columns:1fr 1fr;gap:1rem}
.ch-card{display:grid;grid-template-columns:42% 1fr;gap:1rem;align-items:center;background:#fff;border:1px solid #ebe7df;border-radius:16px;padding:.8rem;text-decoration:none;color:#222;transition:border-color .15s}
.ch-card img{width:100%;height:auto;border-radius:10px;display:block}
.ch-card .m{font-size:.6rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--gold)}
.ch-card h3{font-family:var(--heading);font-size:1.25rem;font-weight:300;color:#111;margin:.3rem 0 .35rem;line-height:1.15}
.ch-card p{font-size:.84rem;color:#5d5850;line-height:1.5;margin:0}
.ch-shapes{display:grid;grid-template-columns:repeat(5,1fr);gap:.75rem}
.ch-shape{display:flex;flex-direction:column;align-items:center;text-align:center;gap:.35rem;background:#fff;border:1px solid #ebe7df;border-radius:16px;padding:1.1rem .5rem 1rem;text-decoration:none;color:#141414;transition:border-color .15s,transform .15s}
.ch-shape:hover{border-color:var(--gold);transform:translateY(-2px)}
.ch-shape h3{font-family:var(--body);font-size:.9rem;font-weight:600;margin:.35rem 0 0}
.ch-shape .p{font-family:var(--heading);font-size:1.25rem}
.ch-shape .s{font-size:.66rem;color:#8a857b}
@media (max-width:1000px){.ch-doors{grid-template-columns:repeat(3,1fr)}.ch-start{grid-template-columns:1fr}}
@media (max-width:760px){.ch-grid{grid-template-columns:1fr}.ch-shapes{grid-template-columns:repeat(2,1fr)}.ch-doors{grid-template-columns:1fr 1fr}.ch-door{min-height:96px}.ch-door:last-child{grid-column:1/-1}.ch-hero{flex-direction:column;align-items:stretch}.ch-hero img{width:100%}}
@media (max-width:420px){.ch-card{grid-template-columns:38% 1fr;gap:.75rem}.ch-card h3{font-size:1.08rem}.ch-card p{font-size:.78rem}}
`;

const Card = ({ t }: { t: Tool }) => {
  const c = info(t.href);
  return (
    <Link href={t.href} className="ch-card">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={c.image} alt={c.name} width={1500} height={1000} loading="lazy" />
      <div>
        <span className="m">{c.listings ? `${c.listings.toLocaleString("en-US")} real prices` : "Free tool"}</span>
        <h3>{c.name}</h3>
        <p>{c.blurb}</p>
      </div>
    </Link>
  );
};

const h2Style: React.CSSProperties = { fontFamily: "var(--body)", fontSize: "clamp(1.35rem, 2.5vw, 1.65rem)", fontWeight: 700, color: "#111", letterSpacing: "-0.02em", marginBottom: "1rem", marginTop: "3rem" };
const pStyle: React.CSSProperties = { fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, marginBottom: "1rem" };
const th: React.CSSProperties = { padding: "10px 12px", textAlign: "left", fontWeight: 600 };
const td: React.CSSProperties = { padding: "10px 12px", color: "#444", verticalAlign: "top" };
const gold = { color: "var(--gold)" };

export default function CalculatorsHubPage() {
  const hero = info(HERO.href);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <style>{CSS}</style>

      <div style={{ background: "#141414", padding: "3.5rem 0 3rem" }}>
        <div style={{ maxWidth: "1180px", margin: "0 auto", padding: "0 1.25rem" }}>
          <nav aria-label="Breadcrumb" style={{ fontFamily: "var(--body)", fontSize: "0.7rem", color: "rgba(255,255,255,0.4)", marginBottom: "1.25rem" }}>
            <Link href="/" style={{ color: "rgba(255,255,255,0.4)" }}>Home</Link> / Calculators
          </nav>
          <h1 style={{ fontFamily: "var(--heading)", fontWeight: 300, color: "#fff", fontSize: "clamp(2.2rem, 5vw, 4rem)", lineHeight: 1.05, letterSpacing: "-0.025em", maxWidth: "820px", marginBottom: "1rem" }}>
            Diamond &amp; Gemstone Calculators
            <span style={{ display: "block", fontSize: "0.42em", lineHeight: 1.3, color: "rgba(255,255,255,0.75)", marginTop: "0.6rem" }}>{N} Free Tools, {TOTAL} Real Prices</span>
          </h1>
          <p style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "rgba(255,255,255,0.6)", lineHeight: 1.75, maxWidth: "640px", margin: 0 }}>
            Every tool prices real stones from real retail listings. Tell us what you&apos;re doing and we&apos;ll point you to the right one.
          </p>
          <nav aria-label="Calculator groups" className="ch-doors">
            {SECTIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`} className="ch-door"><span className="q">{s.door}</span><span className="n">{s.tools.length} tools ↓</span></a>
            ))}
            <a href="#shape-calculators" className="ch-door"><span className="q">Got a shape in mind?</span><span className="n">{SHAPES.length} shapes ↓</span></a>
          </nav>
        </div>
      </div>

      <div style={{ background: "#f6f4ef", padding: "0.5rem 0 3.5rem" }}>
        {SECTIONS.map((s, i) => (
          <div key={s.id}>
            <section id={s.id} className="ch-sec">
              <h2>{s.h2}</h2>
              <p className="intro">{s.intro}</p>
              {i === 0 && (
              <div className="ch-start">
          <Link href={HERO.href} className="ch-hero">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={hero.image} alt={hero.name} width={1500} height={1000} />
            <div>
              <span className="k">Start here · most used</span>
              <span className="t">{hero.name}</span>
              <p>{HERO.sub} Built from {hero.listings.toLocaleString("en-US")} real natural and lab-grown diamonds.</p>
              <span className="ch-btn">Price a diamond →</span>
            </div>
          </Link>
          <div className="ch-quick">
            {QUICK.map((t) => <Link key={t.href} href={t.href} className="ch-q"><b>{t.label}</b><span>{t.sub}.</span></Link>)}
          </div>
        </div>
              )}
              {(() => { const rest = s.tools.filter((t) => t.href !== HERO.href && !QUICK.some((q) => q.href === t.href)); return (
                <div className="ch-grid">{rest.map((t) => <Card key={t.href} t={t} />)}
                  {rest.length % 2 === 1 && <a href="#which-calculator" className="ch-fill"><b>Not sure which one?</b><span>Pick by what you want to do in the 30-second guide ↓</span></a>}
                </div>); })()}
            </section>
            {i === 0 && (
              <section id="shape-calculators" className="ch-sec">
                <h2>Diamond Shape Price Calculators</h2>
                <p className="intro">One calculator per shape, each with its own price chart. Prices below are a 1 carat G VS1 natural diamond, lowest first. To choose a shape, read our <Link href="/diamond-shapes-guide" style={{ color: "#a8864a" }}>diamond shapes guide</Link>.</p>
                <div className="ch-shapes">
                  {SHAPE_CARDS.map((s) => (
                    <Link key={s.k} href={s.href} className="ch-shape" title={`${s.name} diamond price calculator`}>
                      <DiamondIcon shape={s.k} size={46} strokeWidth={1.1} />
                      <h3>{info(s.href).name.replace(" Price Calculator", "")}</h3>
                      <span className="p">{fmt(s.price)}</span>
                      <span className="s">{s.n.toLocaleString("en-US")} real prices</span>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        ))}
      </div>

      <div style={{ background: "#fff", padding: "3rem 0 5rem" }}>
        <div style={{ maxWidth: "860px", margin: "0 auto", padding: "0 2rem" }}>
          <h2 id="which-calculator" style={{ ...h2Style, marginTop: 0, scrollMarginTop: "90px" }}>Which Calculator Do You Need?</h2>
          <p style={pStyle}>Simple answer: pick by what you want to know. Here&apos;s the quick guide.</p>
          <div style={{ overflowX: "auto", marginBottom: "1rem" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "var(--body)", fontSize: "0.9rem" }}>
              <thead><tr style={{ background: "#111", color: "#fff" }}><th style={th}>You want to…</th><th style={th}>Use</th><th style={th}>What this means</th></tr></thead>
              <tbody>
                {[...SECTIONS.flatMap((s) => s.tools.map((t) => [WANT[t.href], t.href, info(t.href).name, t.sub])),
                  ["Price a diamond of one shape", "#shape-calculators", "Diamond Shape Price Calculators", "Ten shapes, each with its own price chart"]]
                  .map(([want, href, name, mean], i) => (
                  <tr key={href} style={{ background: i % 2 === 0 ? "#fafaf8" : "#fff", borderBottom: "1px solid #eee" }}>
                    <td style={{ ...td, fontWeight: 600, color: "#111" }}>{want}</td>
                    <td style={td}>{href.startsWith("#") ? <a href={href} style={gold}>{name}</a> : <Link href={href} style={gold}>{name}</Link>}</td>
                    <td style={td}>{mean.replace(/\.$/, "")}.</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={pStyle}><strong>Verdict:</strong> Buying a loose diamond? Start with the price calculator. Buying a ring? Start with the ring cost calculator.</p>

          <h2 style={h2Style}>How Our Calculators Work</h2>
          <p style={pStyle}>
            Every calculator uses real prices. We checked {TOTAL} listings, then built each tool from them. No calculator uses a made-up price formula.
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
