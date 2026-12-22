import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DiamondCalculator from "@/components/DiamondCalculator";
import { fmt, pctLess, UPDATED, LAB_UPDATED } from "@/lib/shapePageKit";
import Link from "next/link";
import { Ext, FaqList, Go, H2, Hero, P, Para, Quote, Table, Verdict, pageSchema, prose, type Faq } from "@/components/ShapePageUi";
import { ORIGINS, SECTION_SHAPES, SHAPE_WORD, sectionData, sectionPath, type OriginSlug, type SectionShape, type Pick } from "@/lib/priceSection";
import { LAB_POST_SLUG } from "@/lib/labPricePages";

// /diamond-prices/{natural,lab-grown}/<shape>: the shape price pages under the Diamond Prices hub.
// Keywords (Bing, 2026-12-22): "natural <shape> diamond prices" (+ per carat / today / vs lab grown / comparison),
// "<shape> diamond prices today", "fair price", "best deal"; "lab grown <shape> diamond prices" (+ per carat / range / chart / today).
// The shape calculators keep "<shape> diamond price calculator / price chart by carat" — this page never uses "calculator" in
// its title or headings, so the two don't compete.
export const dynamic = "force-static";
export const dynamicParams = false;
type Params = { origin: OriginSlug; shape: SectionShape };
export function generateStaticParams() { return ORIGINS.flatMap((origin) => SECTION_SHAPES.map((shape) => ({ origin, shape }))); }

const BASE = "https://diamondcritics.com";
const IMG: Record<SectionShape, string> = { round: "round-cut", oval: "oval-cut", cushion: "cushion-cut", emerald: "emerald-cut", pear: "pear-shaped", princess: "princess-cut", radiant: "radiant-cut", asscher: "asscher-cut", marquise: "marquise-cut", heart: "heart-shaped" };
const CALC: Record<SectionShape, string> = { round: "/round-diamond-price-calculator", oval: "/oval-diamond-price-calculator", cushion: "/cushion-cut-diamond-price-calculator", emerald: "/emerald-cut-diamond-price-calculator", pear: "/pear-diamond-price-calculator", princess: "/princess-cut-diamond-price-calculator", radiant: "/radiant-cut-diamond-price-calculator", asscher: "/asscher-cut-diamond-price-calculator", marquise: "/marquise-diamond-price-calculator", heart: "/heart-diamond-price-calculator" };
const valid = (p: { origin: string; shape: string }): p is Params => (ORIGINS as readonly string[]).includes(p.origin) && (SECTION_SHAPES as readonly string[]).includes(p.shape);

function words(o: OriginSlug, s: SectionShape) {
  const shape = SHAPE_WORD[s], ol = o === "natural" ? "Natural" : "Lab Grown";
  const long = `${ol} ${shape} Diamond Prices Today: Fair Price & Best Deals`;
  const title = o === "natural" ? (long.length <= 65 ? long : `${ol} ${shape} Diamond Prices: Fair Price & Best Deals`) : `${ol} ${shape} Diamond Prices: Per Carat, Range & Deals`;
  return { shape, lshape: shape.toLowerCase(), ol, title, h1: `${ol} ${shape} Diamond Prices` };
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const p = await params; if (!valid(p)) return {};
  const w = words(p.origin, p.shape), D = sectionData(p.origin, p.shape), e1 = D.price(1);
  const desc = `${w.ol} ${w.lshape} diamond prices today: a 1 carat costs about ${fmt(e1.typical)}. Fair price, market range, the best deal and prices by carat.`;
  const url = `${BASE}${sectionPath(p.origin, p.shape)}`, og = `${BASE}/images/og/diamond-prices-${p.origin}-${p.shape}.jpg`;
  return { title: { absolute: w.title }, description: desc, alternates: { canonical: url },
    openGraph: { title: `${w.title} | Diamond Critics`, description: desc, url, type: "website", siteName: "Diamond Critics", images: [{ url: og, width: 1500, height: 1000, alt: `${w.h1} today` }] },
    twitter: { card: "summary_large_image", title: w.title, description: desc, images: [og] } };
}

const card: React.CSSProperties = { border: "1px solid #e8e4dc", background: "#fff", padding: "1.4rem 1.5rem" };
const label: React.CSSProperties = { fontFamily: "var(--body)", fontSize: "0.72rem", letterSpacing: "0.12em", textTransform: "uppercase", color: "#777", margin: "0 0 0.4rem" };
const big: React.CSSProperties = { fontFamily: "var(--heading)", fontSize: "2.4rem", fontWeight: 300, color: "#111", margin: "0 0 0.3rem", lineHeight: 1.1 };
const small: React.CSSProperties = { fontFamily: "var(--body)", fontSize: "0.82rem", color: "#666", margin: 0, lineHeight: 1.55 };
const aff = { target: "_blank", rel: "sponsored noopener noreferrer" } as const;
const grades = (p: Pick) => `${p.ct.toFixed(2)} ct · ${p.color} color · ${p.clarity}${p.cut ? ` · ${p.cut} cut` : ""}${p.lab ? ` · ${p.lab}` : ""}`;

/** origin toggle + the 10 shape photos: switch pages in one tap (and link every sibling page) */
function ShapeNav({ o, s }: { o: OriginSlug; s: SectionShape }) {
  const pill = (on: boolean): React.CSSProperties => ({ fontFamily: "var(--body)", fontSize: "0.82rem", fontWeight: 600, padding: "0.45rem 1rem", border: "1px solid #d9d4c8", background: on ? "#141414" : "#fff", color: on ? "#fff" : "#333", textDecoration: "none" });
  return (
    <nav aria-label="Diamond prices by shape" style={{ background: "#fff", borderBottom: "1px solid #eee" }}>
      <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "1rem 2rem", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "1rem" }}>
        <div style={{ display: "flex" }}>
          <Link href={sectionPath("natural", s)} style={pill(o === "natural")}>Natural</Link>
          <Link href={sectionPath("lab-grown", s)} style={pill(o === "lab-grown")}>Lab-grown</Link>
        </div>
        <div style={{ display: "flex", gap: "0.35rem", overflowX: "auto", flex: 1 }}>
          {SECTION_SHAPES.map((x) => (
            <Link key={x} href={sectionPath(o, x)} aria-current={x === s ? "page" : undefined} title={`${o === "natural" ? "Natural" : "Lab grown"} ${SHAPE_WORD[x].toLowerCase()} diamond prices`}
              style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.2rem", minWidth: 64, padding: "0.3rem", textDecoration: "none", borderBottom: x === s ? "2px solid var(--gold)" : "2px solid transparent" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/images/shapes/${IMG[x]}-diamond.jpg`} alt="" width={44} height={44} loading="lazy" style={{ width: 44, height: 44, display: "block", opacity: x === s ? 1 : 0.75 }} />
              <span style={{ fontFamily: "var(--body)", fontSize: "0.7rem", color: x === s ? "#111" : "#666", fontWeight: x === s ? 700 : 400, whiteSpace: "nowrap" }}>{SHAPE_WORD[x].replace(" Cut", "").replace(" Shaped", "")}</span>
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}

function PickCard({ tag, p, why, shape }: { tag: string; p: Pick | null; why: string; shape: SectionShape }) {
  if (!p) return null;
  const off = pctLess(p.price, p.fair);
  return (
    <div style={{ ...card, display: "flex", flexDirection: "column", gap: "0.5rem" }}>
      <p style={{ ...label, color: "var(--gold)" }}>{tag}</p>
      <div style={{ display: "flex", gap: "0.9rem", alignItems: "center" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <a href={p.url} {...aff}><img src={`/images/shapes/${IMG[shape]}-diamond.jpg`} alt={`${SHAPE_WORD[shape]} diamond`} width={84} height={84} loading="lazy" style={{ display: "block", width: 84, height: 84 }} /></a>
        <div>
          <p style={small}>{grades(p)}</p>
          <p style={{ fontFamily: "var(--heading)", fontSize: "1.7rem", fontWeight: 300, margin: "0.15rem 0" }}><a href={p.url} {...aff} style={{ color: "#111", textDecoration: "none" }}>{fmt(p.price)}</a></p>
          <p style={{ ...small, color: off > 0 ? "#2e7d4f" : "#666" }}>{off > 0 ? <>{off}% below our fair price of <a href={p.url} {...aff} style={{ color: "inherit" }}>{fmt(p.fair)}</a></> : <>Fair price <a href={p.url} {...aff} style={{ color: "inherit" }}>{fmt(p.fair)}</a></>}</p>
        </div>
      </div>
      <p style={small}>{why}</p>
      <a href={p.url} {...aff} style={{ fontFamily: "var(--body)", fontSize: "0.85rem", fontWeight: 600, color: "var(--gold)", marginTop: "auto" }}>View this diamond →</a>
    </div>
  );
}

export default async function ShapePricePage({ params }: { params: Promise<Params> }) {
  const p = await params; if (!valid(p)) notFound();
  const { origin: o, shape: s } = p, w = words(o, s), D = sectionData(o, s);
  const other: OriginSlug = o === "natural" ? "lab-grown" : "natural", O = sectionData(other, s);
  const e1 = D.price(1), e2 = D.has(2) ? D.price(2) : null, o1 = O.price(1);
  const updated = o === "natural" ? UPDATED : LAB_UPDATED;
  const url = `${BASE}${sectionPath(o, s)}`;
  const share = (D.below10 * 100).toFixed(0);
  const good = D.below10 >= 0.2;
  const natural = o === "natural";
  const n1 = natural ? e1 : o1, l1 = natural ? o1 : e1;
  const labGuide = LAB_POST_SLUG[s] ? `/${LAB_POST_SLUG[s]}` : null;
  const R1 = s === "round" ? e1 : sectionData(o, "round").price(1), vsRound = e1.typical / R1.typical - 1;
  const badge = s === "round" ? "The benchmark" : vsRound <= -0.2 ? "Best value" : vsRound < -0.05 ? "Smart value" : vsRound > 0.05 ? "Premium look" : "Round-level price";
  const e15 = D.has(1.5) ? D.price(1.5) : null, e3 = D.has(3) ? D.price(3) : null, gvs2 = D.price(1, "G", "VS2");
  const b5 = D.K.biggest(5000, natural ? "natural" : "lab");
  const lowP = D.picks.lowest;
  const STEPS = [
    { name: "Find the grades", text: "Read carat, color, clarity and cut from the grading report." },
    { name: "Check the fair price", text: "Find the stone's carat in the table above and note its fair price." },
    { name: "Compare with the range", text: "A quote inside the range is normal. Far above it needs a reason." },
    { name: "Verify the report", text: "Look up the report number at GIA or IGI before you pay." },
  ];
  const insight = s === "round" ? `Round is the most popular shape, so it sets the benchmark price. A 1 carat ${natural ? "natural" : "lab-grown"} round costs about ${fmt(e1.typical)}.`
    : `A 1 carat ${w.lshape} costs ${Math.abs(Math.round(vsRound * 100))}% ${vsRound < 0 ? "less" : "more"} than a round of the same grades, ${natural ? "natural" : "lab-grown"}.`;
  const faqs: Faq[] = [
    { q: `What is a fair price for a 1 carat ${w.ol.toLowerCase()} ${w.lshape} diamond?`, a: `About ${fmt(e1.typical)} for G color and VS1 clarity. Most sell between ${fmt(e1.low)} and ${fmt(e1.high)}. Above that range, ask what justifies the extra.`, urls: [D.url(1), D.url(1), D.url(1)] },
    ...(e2 ? [{ q: `How much is a 2 carat ${w.ol.toLowerCase()} ${w.lshape} diamond today?`, a: `About ${fmt(e2.typical)} in G-VS1, or ${fmt(e2.typical / 2)} per carat. Most sell between ${fmt(e2.low)} and ${fmt(e2.high)}.`, urls: [D.url(2), D.url(2), D.url(2), D.url(2)] }] : []),
    { q: `What is the ${w.ol.toLowerCase()} ${w.lshape} diamond price per carat?`, a: `About ${fmt(e1.typical)} per carat at 1 carat${e2 ? ` and ${fmt(e2.typical / 2)} per carat at 2 carats` : ""}. The table above shows every size.`, urls: [D.url(1), ...(e2 ? [D.url(2)] : [])] },
    { q: `Is a ${natural ? "natural" : "lab grown"} ${w.lshape} cheaper than ${natural ? "lab grown" : "natural"}?`, a: natural ? `No. A natural 1 carat ${w.lshape} costs about ${fmt(n1.typical)}; lab-grown about ${fmt(l1.typical)}, ${pctLess(l1.typical, n1.typical)}% less.` : `Yes. A lab-grown 1 carat ${w.lshape} costs about ${fmt(l1.typical)}, ${pctLess(l1.typical, n1.typical)}% less than natural at ${fmt(n1.typical)}.`, urls: natural ? [D.url(1), O.url(1)] : [D.url(1), O.url(1)] },
    { q: "How do you pick today's best deal?", a: `We check every listing near 1 carat. Each one is scored against our fair price for its own grades and cut. The best deal is the lowest price against fair value, in ${natural ? "D-I" : "D-H"} color and SI1 or better.` },
    { q: `Are ${w.lshape} diamond prices going down?`, a: natural ? `Natural prices move month to month. Today, ${share}% of 1 carat listings sit 10% or more below our fair price.` : `Lab-grown prices keep falling as production grows. Today, ${share}% of 1 carat listings sit 10% or more below our fair price.` },
  ];
  faqs.push(
    ...(e15 ? [{ q: `How much is a 1.5 carat ${w.ol.toLowerCase()} ${w.lshape} diamond?`, a: `About ${fmt(e15.typical)} in G-VS1. Most sell between ${fmt(e15.low)} and ${fmt(e15.high)}.`, urls: [D.url(1.5), D.url(1.5), D.url(1.5)] }] : []),
    ...(e3 ? [{ q: `How much is a 3 carat ${w.ol.toLowerCase()} ${w.lshape} diamond?`, a: `About ${fmt(e3.typical)} in G-VS1, or ${fmt(e3.typical / 3)} per carat.`, urls: [D.url(3), D.url(3)] }] : []),
    ...(lowP ? [{ q: `What is the cheapest 1 carat ${w.ol.toLowerCase()} ${w.lshape} diamond?`, a: `The lowest we found in popular grades was ${fmt(lowP.price)}: a ${lowP.ct.toFixed(2)} carat, ${lowP.color} color, ${lowP.clarity}. Check the live listing, since stones sell.`, urls: [lowP.url] }] : []),
    { q: `How big a ${w.ol.toLowerCase()} ${w.lshape} diamond can I get for $5,000?`, a: `About ${b5.capped ? `${b5.ct.toFixed(1)} carats or more` : `${b5.ct.toFixed(2)} carats`} in G-VS1. ${natural ? "Lab-grown buys several times that size." : "Natural buys far less at the same budget."}` },
    { q: `Which grades give the best value in a ${w.lshape} diamond?`, a: `G-VS2 looks the same as higher grades to the eye. A 1 carat costs about ${fmt(gvs2.typical)}, against ${fmt(e1.typical)} for G-VS1.`, urls: [D.url(1, "G", "VS2"), D.url(1)] },
    ...(s !== "round" ? [{ q: `Is a ${w.lshape} diamond more expensive than a round?`, a: `${vsRound < 0 ? "No" : "Yes"}. At 1 carat, a ${natural ? "natural" : "lab-grown"} ${w.lshape} costs about ${fmt(e1.typical)}. A round with the same grades costs about ${fmt(R1.typical)}.`, urls: [D.url(1), sectionData(o, "round").url(1)] }] : []),
    { q: `How many ${w.ol.toLowerCase()} ${w.lshape} diamonds did you check?`, a: `${D.total.toLocaleString("en-US")} listings in our latest check, including ${D.count1.toLocaleString("en-US")} near 1 carat. We date every price on this page.` },
  );
  const schema = pageSchema({
    url, title: w.title, desc: `${w.h1} today`, feature: `${BASE}/images/diamond-prices-${o}-${s}.jpg`, published: "2026-12-22", modified: natural ? D.M.newestPriceDate : D.M.newestPriceDate,
    crumb: w.h1, parent: { name: "Diamond Prices", url: `${BASE}/diamond-prices` },
    about: [`${w.h1}`, `${w.shape} diamond prices today`, `${w.h1} per carat`, `Fair price for a ${w.lshape} diamond`],
    tool: { name: `${w.h1} Estimator`, alternateName: [`${w.h1} Today`], description: `Fair price and range for any ${w.ol.toLowerCase()} ${w.lshape} diamond by carat, color and clarity.`, featureList: ["Fair market price", "Market range", "Today's best deal", "Prices by carat"] },
    dataset: { name: `${w.h1}`, description: `${D.total.toLocaleString("en-US")} ${w.ol.toLowerCase()} ${w.lshape} diamond listings with carat, color, clarity, cut and price.`, variables: ["carat weight", "color", "clarity", "cut", "price (USD)"] },
    faqs, howTo: { name: `How to Check a ${w.h1.replace(" Prices", "")} Price`, steps: STEPS },
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Hero crumb={`${w.ol} ${w.shape}`} parent={{ href: "/diamond-prices", label: "Diamond Prices" }} kicker={`${D.total.toLocaleString("en-US")} real listings · Updated ${updated}`} h1={w.h1} sub={`Fair price, best deals and prices by carat · ${updated}`}>
        {w.ol} {w.lshape} diamond prices today: US retail prices from our latest check of real listings. See the fair price, the range most stones sell for, and the best deal we found.
      </Hero>

      <ShapeNav o={o} s={s} />
      <div style={{ background: "#f6f4ef", padding: "2.5rem 0" }}>
        <h2 style={{ maxWidth: "1100px", margin: "0 auto 1.2rem", padding: "0 2rem", fontFamily: "var(--body)", fontSize: "clamp(1.25rem, 2.3vw, 1.5rem)", fontWeight: 700, color: "#111" }}>{`${w.h1} Today`}</h2>
        <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "0 2rem", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "1rem" }}>
          <div style={{ ...card, display: "flex", flexDirection: "column", gap: "1.1rem" }}>
            <div>
              <p style={label}>Fair price · 1 ct {w.lshape}, G-VS1</p>
              <p style={big}><P v={e1.typical} href={D.url(1)} /></p>
              <p style={small}>Based on {D.total.toLocaleString("en-US")} listings, checked {updated}. <Go href={CALC[s]}>How we price</Go></p>
            </div>
            <div style={{ borderTop: "1px solid #eee", paddingTop: "1rem" }}>
              <p style={label}>Market range · 1 ct</p>
              <p style={{ ...big, fontSize: "1.8rem" }}><P v={e1.low} href={D.url(1)} /> – <P v={e1.high} href={D.url(1)} /></p>
              <a href={D.url(1)} {...aff} style={{ fontFamily: "var(--body)", fontSize: "0.85rem", fontWeight: 600, color: "var(--gold)" }}>See matching diamonds →</a>
            </div>
          </div>
          <PickCard tag="Today's best deal · 1 ct" p={D.picks.best} shape={s} why="The lowest price against fair value we found. Big discounts can have a reason, so check fluorescence and proportions on the report." />
          <div style={{ ...card, display: "flex", flexDirection: "column", gap: "0.6rem" }}>
            <p style={{ ...label, color: "var(--gold)" }}>Market insight</p>
            <span style={{ alignSelf: "flex-start", fontFamily: "var(--body)", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#7a5f1c", background: "#faf5e6", border: "1px solid #eadfb8", padding: "3px 9px" }}>{badge}</span>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.95rem", color: "#222", lineHeight: 1.6, margin: 0 }}>{insight}</p>
            <p style={small}>{good ? `${share}% of 1 carat listings sit 10%+ below fair price.` : `Only ${share}% of 1 carat listings sit 10%+ below fair price.`}</p>
          </div>
        </div>
      </div>

      <div style={{ background: "#fff", padding: "2rem 0 5rem" }}>
        <div style={prose}>
          <H2>{`Is Now a Good Time to Buy a ${w.ol} ${w.shape} Diamond?`}</H2>
          <Para>{good ? <><strong>Good time to shop.</strong> {share}% of 1 carat listings sit 10% or more below our fair price.</> : <><strong>Prices are tight.</strong> Only {share}% of 1 carat listings sit 10% or more below our fair price.</>} We found {D.count1.toLocaleString("en-US")} listings near 1 carat in our latest check.</Para>
          <Verdict>{good ? "Plenty of stones are priced under fair value, so don't take the first quote. Compare a few from the picks below." : "Deals are scarce, so a quote near the fair price is reasonable. Use the range above to judge any offer."}</Verdict>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/images/diamond-prices-${o}-${s}.jpg`} alt={`${w.h1} today: fair price and best deals`} width={1500} height={1000} loading="lazy" style={{ width: "100%", height: "auto", display: "block", margin: "0.5rem 0 2rem" }} />

          <H2>{natural ? `${w.h1} by Carat` : `${w.ol} ${w.shape} Diamond Price Chart by Carat`}</H2>
          <Para>Typical prices for G color and VS1 clarity, loose. Each price opens matching stones.</Para>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(118px, 1fr))", gap: "0.6rem", margin: "0 0 1.2rem" }}>
            {D.carats.map(({ ct, e, url: u }) => (
              <a key={ct} href={u} {...aff} style={{ border: "1px solid #e8e4dc", padding: "0.85rem 0.5rem", textAlign: "center", textDecoration: "none", background: "#fff" }}>
                <span style={{ display: "block", fontFamily: "var(--heading)", fontSize: "1.5rem", fontWeight: 300, color: "#111" }}>{ct}</span>
                <span style={{ display: "block", fontFamily: "var(--body)", fontSize: "0.66rem", letterSpacing: "0.12em", color: "#888" }}>CARAT</span>
                <span style={{ display: "block", fontFamily: "var(--body)", fontSize: "0.9rem", fontWeight: 600, color: "var(--gold)", marginTop: "0.35rem" }}>{fmt(e.typical)}</span>
              </a>
            ))}
          </div>
          <Table head={["Carat", "Fair price", "Per carat", "Most sell for", "Listings", "What this means"]}
            rows={D.carats.map(({ ct, e, n, url: u }) => [`${ct} ct`, <P key="f" v={e.typical} href={u} />, <P key="pc" v={e.typical / ct} href={u} />,
              <span key="r"><P v={e.low} href={u} />–<P v={e.high} href={u} /></span>, n.toLocaleString("en-US"),
              n < 15 ? "Few listings. Treat the range as a guide." : ct === 1 ? "The most popular size." : ct < 1 ? "Small stones cost least per carat." : "Price per carat climbs with size."])} />
          <Verdict>{e2 ? `A 2 carat costs about ${(e2.typical / e1.typical).toFixed(1)} times a 1 carat. ${natural ? "Natural prices jump at round sizes, so look just under them." : "Lab prices climb smoothly, so buy the exact size you want."}` : "Use the table to compare a quote with the fair price for its size."}</Verdict>

          <H2>{`1 Carat ${w.h1}: Best Value Picks`}</H2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "0.9rem", margin: "0 0 1.25rem" }}>
            <PickCard tag="Lowest price" p={D.picks.lowest} shape={s} why="The cheapest stone in grades most people buy." />
            <PickCard tag="Top value" p={D.picks.value} shape={s} why="G-H color, VS clarity, top cut, priced well." />
            <PickCard tag="High quality" p={D.picks.quality} shape={s} why="D-F color and VVS clarity or better, at a fair price." />
          </div>
          <Para>These are real listings from our {updated} check. Stones sell, so check the live page before you decide.</Para>

          <Quote>{natural ? `I check one number before any client buys: the price against fair value for those exact grades. A ${w.lshape} far below it usually has a reason on the report.` : `Lab ${w.lshape}s sell in a tight range, so I don't overpay for brand names. I'd buy G-VS2 and spend the saving on size.`}</Quote>

          <H2>{`How to Check a ${w.ol} ${w.shape} Diamond Price`}</H2>
          <ol style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, paddingLeft: "1.25rem", marginBottom: "1rem" }}>
            {STEPS.map((st) => <li key={st.name}><strong>{st.name}.</strong> {st.text}</li>)}
          </ol>
          <Verdict>Look up any report at <Ext href="https://www.gia.edu/report-check-landing">GIA Report Check</Ext> or <Ext href="https://www.igi.org/">IGI</Ext>. {natural ? "Most natural stones here are GIA-graded." : "Most lab-grown stones here are IGI-graded."}</Verdict>

          <H2>{natural ? `Natural vs Lab Grown: ${w.shape} Diamond Price Comparison` : `Lab Grown vs Natural: ${w.shape} Diamond Price Comparison`}</H2>
          <Table head={["Carat", "Natural", "Lab-grown", "Lab costs"]}
            rows={[1, 1.5, 2, 3].filter((ct) => D.has(ct) && O.has(ct)).map((ct) => { const nn = (natural ? D : O).price(ct).typical, ll = (natural ? O : D).price(ct).typical;
              return [`${ct} ct`, <P key="n" v={nn} href={(natural ? D : O).url(ct)} />, <P key="l" v={ll} href={(natural ? O : D).url(ct)} />, `${((ll / nn) * 100).toFixed(1)}% of natural`]; })} />
          <Verdict>{natural ? <>Natural holds value better; lab-grown buys far more size. See <Go href={sectionPath("lab-grown", s)}>{`lab grown ${w.lshape} diamond prices`}</Go>.</> : <>Lab-grown buys far more size; natural holds value better. See <Go href={sectionPath("natural", s)}>{`natural ${w.lshape} diamond prices`}</Go>.</>}</Verdict>
        </div>

        <div style={{ ...prose, marginTop: "1rem" }}><H2>{`${w.h1} by Color and Clarity`}</H2><Para>Set the carat, color and clarity from the grading report to see the fair price and range.</Para></div>
        <div style={{ background: "#f6f4ef" }}><DiamondCalculator fixedShape={s} initialOrigin={natural ? "natural" : "lab"} /></div>

        <div style={{ ...prose, marginTop: "2.5rem" }}>
          <H2>Frequently Asked Questions</H2>
          <FaqList faqs={faqs} />
          <H2>Expert Summary</H2>
          <Para><Go href="/about-farzana">Farzana Hasan, diamond expert</Go>, puts the fair price at about <P v={e1.typical} href={D.url(1)} /> today. That&apos;s a 1 carat {w.ol.toLowerCase()} {w.lshape} in G-VS1. {natural ? "Shop just under round sizes to save." : "Size is cheap in lab-grown, so buy the look you want."} Check any quote against the range above before you pay.</Para>

          <H2>More Diamond Prices</H2>
          <ul style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, paddingLeft: "1.25rem", columns: 2 }}>
            <li><Go href="/diamond-prices">Diamond prices today</Go></li>
            <li><Go href={sectionPath(other, s)}>{`${other === "natural" ? "Natural" : "Lab grown"} ${w.lshape} diamond prices`}</Go></li>
            <li><Go href={CALC[s]}>{`${w.shape} diamond price calculator`}</Go></li>
            {!natural && labGuide && <li><Go href={labGuide}>{`Lab grown ${w.lshape} diamond guide`}</Go></li>}
            <li><Go href="/diamond-price-calculator">Diamond price calculator</Go></li>
            <li><Go href="/diamond-4cs">The diamond 4Cs</Go></li>
          </ul>
        </div>
      </div>
    </>
  );
}
