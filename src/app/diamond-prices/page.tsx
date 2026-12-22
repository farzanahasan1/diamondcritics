import type { Metadata } from "next";
import { NM, LM, monthYear } from "@/lib/diamondPrice";
import { getArchivedPost } from "@/lib/content";
import { shapeKit, shapesAt, fmt, pctLess, ctTxt, SHAPE_NAME, UPDATED, LAB_UPDATED } from "@/lib/shapePageKit";
import { AnswerBox, Ext, FaqList, Go, H2, Hero, P, Para, Quote, Table, Verdict, pageSchema, prose, type Faq } from "@/components/ShapePageUi";
import { LAB_PRICE_SHAPES, LAB_PRICE_NAME, type LabPriceShape } from "@/lib/labPricePages";
import { sectionPath } from "@/lib/priceSection";
// the hub links down to its 20 shape price pages
const guideText = (sh: LabPriceShape) => `Lab grown ${LAB_PRICE_NAME[sh].toLowerCase()} diamond prices`;

// /diamond-prices — the price-chart hub. It also carries the text of the retired "Diamond Prices" post (March 2026 market
// report, content/archive/diamond-prices.mdoc) as its dated news section, so the address keeps what Google knew it for:
// "diamond price news", "diamond prices (today)", "diamond price per carat 2026", "are diamond prices falling".
// Targets "diamond prices", "diamond price chart", "diamond prices today",
// "price per gram" and the budget questions people ask Google. It doesn't repeat the main calculator (that page answers
// "what is my diamond worth"): here every table is a reference chart, and the hub feeds the 10 lab-grown shape pages
// and the shape calculators. Every number comes from the same models as the calculators.
export const dynamic = "force-static";
const URL = "https://diamondcritics.com/diamond-prices";
const FEATURE = "https://diamondcritics.com/images/diamond-prices.jpg";
const OG = "https://diamondcritics.com/images/og/diamond-prices.jpg";
const NAT_N = NM.total, LAB_N = LM.total, ALL_N = NAT_N + LAB_N;
const ROUNDED = `${(Math.floor(ALL_N / 1000) * 1000).toLocaleString("en-US")}+`;

const K = Object.fromEntries(LAB_PRICE_SHAPES.map((sh) => [sh, shapeKit(sh)])) as Record<LabPriceShape, ReturnType<typeof shapeKit>>;
const R = K.round;
const BUILDING = process.env.NEXT_PHASE === "phase-production-build";
const ARCH = getArchivedPost("diamond-prices");
if (!ARCH && BUILDING) throw new Error("content/archive/diamond-prices.mdoc missing: the news section needs it");
const REPORT_DATE = String(ARCH?.data.publishedAt ?? "2026-03-22");
// the report's own link lists go (this page has its own See Also); its headings drop one level under the news H2
const REPORT_HTML = (() => {
  let h = ARCH?.contentHtml ?? "";
  const cont = h.search(/(<hr>\s*)?<h3[^>]*>Continue Your Research Journey/);
  if (cont >= 0) { const next = h.slice(cont + 4).search(/<h2/); h = h.slice(0, cont) + (next < 0 ? "" : h.slice(cont + 4 + next)); }
  const see = h.search(/<h2[^>]*>See Also<\/h2>/); if (see >= 0) h = h.slice(0, see);
  return h.replace(/<h3/g, "<h4").replace(/<\/h3>/g, "</h4>").replace(/<h2/g, "<h3").replace(/<\/h2>/g, "</h3>");
})();
const SIZES = [0.5, 1, 1.5, 2, 3];
const natOk = (sh: LabPriceShape, ct: number) => ct >= K[sh].NAT_LO && ct <= K[sh].NAT_HI;
const n1 = R.nat(1), l1 = R.lab(1), n2 = R.nat(2), n05 = R.nat(0.5), n09 = R.nat(0.9);
const RANK = shapesAt(1); const cheap = RANK[0], dear = RANK[RANK.length - 1];
// lab-grown as a share of natural at 1 carat, every shape
const LAB_SHARE = LAB_PRICE_SHAPES.map((sh) => [sh, (K[sh].lab(1).typical / K[sh].nat(1).typical) * 100] as const);
const SHARE_LO = Math.min(...LAB_SHARE.map(([, v]) => v)), SHARE_HI = Math.max(...LAB_SHARE.map(([, v]) => v));
const pct1 = (x: number) => (Math.round(x * 10) / 10).toFixed(1);
// the price step at 1 carat: rate per carat just under vs at
const PER_099 = R.nat(0.99).typical / 0.99, PER_1 = n1.typical;
const STEP_1 = Math.round((PER_1 / PER_099 - 1) * 100);
const SAVE_09 = pctLess(n09.typical, n1.typical);
// one gram = 5 carats
const n5 = R.nat(5), l5 = R.hasLab(5) ? R.lab(5) : null;
// budgets
const BUDGETS = [1000, 3000, 5000, 10000, 20000, 50000, 100000];
const big = (b: number) => ({ n: R.biggest(b, "natural"), l: R.biggest(b, "lab") });
const b10 = big(10000), b100 = big(100000), b5 = big(5000);
const COLORS = ["D", "E", "F", "G", "H", "I", "J", "K"], CLARITIES = ["IF", "VVS1", "VVS2", "VS1", "VS2", "SI1", "SI2"];
const COLOR_NOTE: Record<string, string> = {
  D: "The top grade. You pay most for the IF corner.", E: "Looks the same as D once set.", F: "Colorless, and often the same price as D.",
  G: "Looks white in white gold. Our value pick.", H: "A whisker of warmth, rarely seen.", I: "Fine in yellow or rose gold.",
  J: "Warm tint. Pick a yellow-gold setting.", K: "Clearly warm. Cheapest here.",
};

const TITLE = "Diamond Prices Today (Updated): Price Chart, News & Per Carat";
const DESC = `Diamond prices today from ${ROUNDED} real listings: price per carat, charts by shape and color, diamond price news, and what $10k buys.`;
export const metadata: Metadata = {
  title: { absolute: TITLE }, description: DESC, alternates: { canonical: URL },
  openGraph: { title: `${TITLE} | Diamond Critics`, description: DESC, url: URL, type: "website", siteName: "Diamond Critics", images: [{ url: OG, width: 1500, height: 1000, alt: "Diamond prices today: price chart and price per carat for 10 diamond shapes" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

const FAQS: Faq[] = [
  { q: "How much do diamonds cost today?", a: `A natural 1 carat G-VS1 round costs about ${fmt(n1.typical)} today. A lab-grown one costs about ${fmt(l1.typical)}. A half carat natural round starts near ${fmt(n05.typical)}.`, urls: [R.natUrl(1), R.labUrl(1), R.natUrl(0.5)] },
  { q: "What is the actual price of a 1 carat diamond?", a: `Most natural 1 carat G-VS1 rounds sell between ${fmt(n1.low)} and ${fmt(n1.high)}. The typical price is ${fmt(n1.typical)}. Shape changes it: ${SHAPE_NAME[cheap[0]].toLowerCase()} costs about ${fmt(cheap[1])}.`, urls: [R.natUrl(1), R.natUrl(1), R.natUrl(1), R.natUrl(1, "G", "VS1", cheap[0])] },
  { q: "Why is 1 carat so expensive?", a: `People shop by round numbers, so the rate jumps at 1.00 carat. A 0.99 carat costs about ${fmt(PER_099)} per carat; a 1.00 carat about ${fmt(PER_1)}. A 0.90 carat saves about ${SAVE_09}% and looks the same size.`, urls: [R.natUrl(0.99), R.natUrl(1), R.natUrl(0.9)] },
  { q: "How big a diamond will $10,000 buy?", a: `About ${ctTxt(b10.n)} in a natural G-VS1 round. In lab-grown, $10,000 buys ${b10.l.capped ? "the biggest stones we found, near 10 carats" : ctTxt(b10.l)}. Most people spend far less on lab.`, urls: [R.natUrl(b10.n.ct), R.labUrl(Math.min(b10.l.ct, R.LAB_HI))] },
  { q: "How big is a $100,000 diamond?", a: `About ${ctTxt(b100.n)} in a natural G-VS1 round. At that budget you can also step up to D color or flawless clarity at a smaller size.`, urls: [null] },
  { q: "What is 1 gram of diamond worth?", a: `One gram is 5 carats. A natural 5 carat G-VS1 round costs about ${fmt(n5.typical)}.${l5 ? ` A lab-grown one costs about ${fmt(l5.typical)}.` : ""} Diamonds are priced by the carat, never by the gram.`, urls: [R.natUrl(5), ...(l5 ? [R.labUrl(5)] : [])] },
  { q: "Are diamond prices falling?", a: `Lab-grown prices keep falling as more labs open; a lab 1 carat round now costs about ${fmt(l1.typical)}. Natural prices move month to month, and our ${monthYear(REPORT_DATE)} report on this page tracked a drop.`, urls: [R.labUrl(1)] },
  { q: "Do diamond prices fluctuate?", a: `Yes. Lab-grown prices keep sliding as production grows, while natural prices rise and fall with demand. A natural 1 carat G-VS1 round costs about ${fmt(n1.typical)} as of ${UPDATED}.`, urls: [R.natUrl(1)] },
  { q: "Are diamonds cheap now?", a: `Lab-grown diamonds are. They cost ${pct1(SHARE_LO)}% to ${pct1(SHARE_HI)}% of natural at 1 carat. Natural diamonds are not cheap: a 2 carat G-VS1 round still costs about ${fmt(n2.typical)}.`, urls: [R.natUrl(2)] },
  { q: "How much are lab grown diamonds?", a: `About ${fmt(l1.typical)} for a 1 carat G-VS1 round and ${fmt(R.lab(2).typical)} for a 2 carat. Each shape has its own page below with full prices.`, urls: [R.labUrl(1), R.labUrl(2)] },
  { q: "Which diamond shape gives the most for the money?", a: `At 1 carat, ${SHAPE_NAME[cheap[0]].toLowerCase()} costs least, about ${fmt(cheap[1])}. ${SHAPE_NAME[dear[0]]} costs most, about ${fmt(dear[1])}. The order shifts with size, so check the chart.`, urls: [R.natUrl(1, "G", "VS1", cheap[0]), R.natUrl(1, "G", "VS1", dear[0])] },
  { q: "How do I check my diamond's value?", a: "Enter its shape, carat, color and clarity from the grading report in our diamond price calculator. It shows the typical retail price and the usual range.", more: { href: "/diamond-price-calculator", text: "diamond price calculator" } },
  { q: "Does 1 carat look big?", a: "A 1 carat round measures about 6.4 mm across. It looks generous on most hands. Elongated shapes like oval and marquise look bigger at the same weight.", more: { href: "/diamond-size-chart", text: "diamond size chart" } },
  { q: "How big is a 2 carat diamond?", a: "A 2 carat round measures about 8.1 mm across. That's only about 27% wider than a 1 carat, though it costs several times more.", more: { href: "/diamond-size-chart", text: "diamond size chart" } },
  { q: "Is it worth selling a diamond?", a: "Expect 30% to 50% of the retail price for a natural stone, and far less for lab-grown. Check the number before you sell.", more: { href: "/diamond-resale-value-calculator", text: "diamond resale value calculator" } },
];

const schema = pageSchema({
  url: URL, title: TITLE, desc: DESC, feature: FEATURE, published: REPORT_DATE, modified: NM.newestPriceDate, crumb: "Diamond Prices", parent: null,
  about: ["Diamond prices", "Diamond prices today", "Diamond price news", "Diamond price chart", "Diamond price per carat", "Lab grown diamond prices"],
  dataset: { name: "Diamond Prices by Carat, Shape, Color and Clarity", description: `${NAT_N.toLocaleString("en-US")} natural and ${LAB_N.toLocaleString("en-US")} lab-grown diamond listings across 10 shapes, with carat, color, clarity, cut, grading lab and price.`,
    variables: ["shape", "carat weight", "color", "clarity", "cut", "grading lab", "price (USD)"] },
  faqs: FAQS,
});
// the hub's list of shape guides, so search engines see the hub → shape structure
(schema["@graph"] as object[]).push({
  "@type": "ItemList", "@id": `${URL}#shapes`, name: "Diamond prices by shape",
  itemListElement: (["natural", "lab-grown"] as const).flatMap((o) => LAB_PRICE_SHAPES.map((sh) => ({ name: `${o === "natural" ? "Natural" : "Lab grown"} ${LAB_PRICE_NAME[sh].toLowerCase()} diamond prices`, url: `https://diamondcritics.com${sectionPath(o, sh)}` })))
    .map((x, i) => ({ "@type": "ListItem", position: i + 1, ...x })),
});

const CARD: React.CSSProperties = { border: "1px solid #e8e4dc", background: "#fff" };
const GRID: React.CSSProperties = { display: "grid", gap: "0.75rem", margin: "0 0 1.25rem" };
const small: React.CSSProperties = { fontFamily: "var(--body)", fontSize: "0.78rem", color: "#666", margin: 0 };
const IMG: Record<LabPriceShape, string> = { round: "round-cut", oval: "oval-cut", cushion: "cushion-cut", emerald: "emerald-cut", pear: "pear-shaped", princess: "princess-cut", radiant: "radiant-cut", asscher: "asscher-cut", marquise: "marquise-cut", heart: "heart-shaped" };

function Stat({ big, label, href }: { big: number; label: string; href: string }) {
  return (
    <div style={{ ...CARD, padding: "1.1rem 1.2rem" }}>
      <p style={{ fontFamily: "var(--heading)", fontSize: "1.7rem", fontWeight: 300, color: "#111", margin: "0 0 0.25rem" }}><P v={big} href={href} /></p>
      <p style={{ fontFamily: "var(--body)", fontSize: "0.8rem", color: "#555", lineHeight: 1.5, margin: 0 }}>{label}</p>
    </div>
  );
}
/** photo cards: photo + 1 ct price → the stones; name → that shape's price page */
function ShapeCards({ origin }: { origin: "natural" | "lab-grown" }) {
  const lab = origin === "lab-grown";
  return (
    <div style={{ ...GRID, gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))" }}>
      {LAB_PRICE_SHAPES.map((sh) => {
        const k = K[sh], name = LAB_PRICE_NAME[sh];
        const v = lab ? k.lab(1).typical : k.nat(1).typical, store = lab ? k.labUrl(1) : k.natUrl(1);
        return (
          <div key={sh} style={{ ...CARD, display: "flex", flexDirection: "column" }}>
            <a href={store} target="_blank" rel="sponsored noopener noreferrer" aria-label={`See ${lab ? "lab-grown" : "natural"} ${name.toLowerCase()} diamonds`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/images/shapes/${IMG[sh]}-diamond.jpg`} alt={`${name} diamond, top view`} width={400} height={400} loading="lazy" style={{ width: "100%", height: "auto", aspectRatio: "1 / 1", display: "block" }} />
            </a>
            <div style={{ padding: "0.75rem 0.85rem 0.85rem", display: "flex", flexDirection: "column", gap: "0.2rem", flex: 1 }}>
              <p style={{ fontFamily: "var(--body)", fontSize: "0.95rem", fontWeight: 700, color: "#111", margin: 0 }}>{name}</p>
              <p style={{ fontFamily: "var(--heading)", fontSize: "1.3rem", fontWeight: 300, margin: 0 }}><P v={v} href={store} /></p>
              <p style={small}>{lab ? `1 ct lab · ${pct1((v / k.nat(1).typical) * 100)}% of natural` : `1 ct natural · G-VS1`}</p>
              <p style={{ fontFamily: "var(--body)", fontSize: "0.78rem", margin: "auto 0 0", paddingTop: "0.35rem" }}><Go href={sectionPath(origin, sh)}>{lab ? guideText(sh) : `Natural ${name.toLowerCase()} diamond prices`}</Go></p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function DiamondPricesPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Hero crumb="Diamond Prices" parent={null} kicker={`${ALL_N.toLocaleString("en-US")} real diamond prices · Updated ${UPDATED}`} h1="Diamond Prices" sub="Today's prices, price per carat and market news">
        Diamond prices today for natural and lab-grown diamonds in 10 shapes. Every price below comes from {ROUNDED} real listings we checked, and each one opens matching stones.
      </Hero>

      <div style={{ background: "#fff", padding: "2.5rem 0 5rem" }}>
        <div style={prose}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/diamond-prices.jpg" alt="Diamond prices today for 10 diamond shapes, natural and lab-grown" width={1500} height={1000} style={{ width: "100%", height: "auto", display: "block", marginBottom: "2.5rem" }} />

          <AnswerBox title="Diamond prices today">
            <li>A natural 1 carat G-VS1 round costs about <P v={n1.typical} href={R.natUrl(1)} />. Most sell for <P v={n1.low} href={R.natUrl(1)} /> to <P v={n1.high} href={R.natUrl(1)} />.</li>
            <li>The same stone lab-grown costs about <P v={l1.typical} href={R.labUrl(1)} />, just {pct1((l1.typical / n1.typical) * 100)}% of natural.</li>
            <li>{SHAPE_NAME[cheap[0]]} is the cheapest shape at 1 carat (<P v={cheap[1]} href={R.natUrl(1, "G", "VS1", cheap[0])} />); {SHAPE_NAME[dear[0]].toLowerCase()} the priciest (<P v={dear[1]} href={R.natUrl(1, "G", "VS1", dear[0])} />).</li>
            <li>Want a price for your own stone? Use the <Go href="/diamond-price-calculator">diamond price calculator</Go>.</li>
          </AnswerBox>

          <H2>Diamond Prices Today</H2>
          <Para>
            These are today&apos;s typical retail prices for a round diamond in G color and VS1 clarity. Natural prices were checked in {UPDATED}; lab-grown in {LAB_UPDATED}. For what drives each number, see our <Go href="/diamond-4cs">diamond 4Cs guide</Go>.
          </Para>
          <div style={{ ...GRID, gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))" }}>
            <Stat big={n1.typical} href={R.natUrl(1)} label="Natural 1 carat round, G-VS1" />
            <Stat big={l1.typical} href={R.labUrl(1)} label="Lab-grown 1 carat round, G-VS1" />
            <Stat big={n2.typical} href={R.natUrl(2)} label="Natural 2 carat round, G-VS1" />
            <Stat big={cheap[1]} href={R.natUrl(1, "G", "VS1", cheap[0])} label={`Cheapest 1 carat shape: ${SHAPE_NAME[cheap[0]].toLowerCase()}`} />
          </div>
          <Verdict>A natural 2 carat costs about {(n2.typical / n1.typical).toFixed(1)} times a 1 carat, not twice as much. Size is the steepest price driver, so pick your carat first.</Verdict>

          <H2>Diamond Price Chart by Carat and Shape</H2>
          <Para>Here is every popular shape at five sizes, natural, G color, VS1 clarity. Read across to see how fast price climbs with weight. Read down to compare shapes at one size. Tap a shape name for its full natural price guide.</Para>
          <ShapeCards origin="natural" />
          <Table head={["Shape", "0.5 ct", "1 ct", "1.5 ct", "2 ct", "3 ct", "What this means"]}
            rows={LAB_PRICE_SHAPES.map((sh) => {
              const k = K[sh], one = k.nat(1).typical;
              const note = sh === "round" ? "The benchmark. Most rough is lost cutting it." : one < n1.typical * 0.75 ? "Far below round at 1 carat." : one > n1.typical * 1.05 ? "Costs more than round at 1 carat." : "Close to round, a little cheaper.";
              return [<Go key="s" href={sectionPath("natural", sh)}>{SHAPE_NAME[sh]}</Go>,
                ...SIZES.map((ct) => (natOk(sh, ct) ? <P key={ct} v={k.nat(ct).typical} href={k.natUrl(ct)} /> : "—")), note];
            })} />
          <Verdict>{SHAPE_NAME[cheap[0]]} gives the most diamond for the money at 1 carat; {SHAPE_NAME[dear[0]].toLowerCase()} the least. Each shape name opens its natural price page, with the best deals and every size.</Verdict>
          <Quote>When a client wants size on a budget, I show them this chart first. The same money buys a much bigger cushion than a round. Most people never knew the gap existed.</Quote>

          <H2>Diamond Price Per Carat Today</H2>
          <Para>Price per carat is the total price divided by the weight. It climbs with size, so compare stones of similar weight. Here is a round in G color and VS1 clarity.</Para>
          <Table head={["Carat", "Natural per carat", "Lab-grown per carat", "What this means"]}
            rows={[0.5, 1, 1.5, 2, 3, 5].map((ct) => [`${ct} ct`, <P key="n" v={R.nat(ct).typical / ct} href={R.natUrl(ct)} />, R.hasLab(ct) ? <P key="l" v={R.lab(ct).typical / ct} href={R.labUrl(ct)} /> : "—",
              ct < 1 ? "Small stones cost least per carat." : ct === 1 ? "The rate jumps at 1 carat." : ct >= 3 ? "Big natural stones are priced one by one." : "The rate keeps climbing with size."])} />
          <Verdict>A natural 2 carat costs about <P v={R.nat(2).typical / 2} href={R.natUrl(2)} /> per carat, against <P v={n1.typical} href={R.natUrl(1)} /> at 1 carat. Lab-grown stays far flatter, so size costs little extra there.</Verdict>

          <H2>How Big a Diamond Can You Buy?</H2>
          <Para>Here is the biggest round G-VS1 each budget buys today, natural and lab-grown. These are typical prices for the loose stone only.</Para>
          <Table head={["Budget", "Natural", "Lab-grown", "What this means"]}
            rows={BUDGETS.map((b) => {
              const x = big(b);
              const nCell = x.n.ct ? <a key="n" href={R.natUrl(x.n.ct)} target="_blank" rel="sponsored noopener noreferrer" style={{ color: "var(--gold)" }}>{ctTxt(x.n)}</a> : ctTxt(x.n);
              const lCell = x.l.ct ? <a key="l" href={R.labUrl(Math.min(x.l.ct, R.LAB_HI))} target="_blank" rel="sponsored noopener noreferrer" style={{ color: "var(--gold)" }}>{x.l.capped ? "near 10 ct (our biggest)" : ctTxt(x.l)}</a> : ctTxt(x.l);
              const note = b <= 3000 ? "Lab-grown buys several times the size." : b <= 10000 ? "Natural stops just under a round size." : "Natural reaches a statement size.";
              return [x.n.ct ? <P key="b" v={b} href={R.natUrl(x.n.ct)} /> : `$${b.toLocaleString("en-US")}`, nCell, lCell, note];
            })} />
          <Verdict>Natural budgets land just under round sizes, like {ctTxt(b10.n)} for <P v={10000} href={R.natUrl(b10.n.ct)} />. That&apos;s the sweet spot, since the price jumps at the round number. In lab-grown, <P v={5000} href={R.labUrl(b5.l.ct)} /> buys about {ctTxt(b5.l)}.</Verdict>

          <H2>Lab Grown Diamond Prices by Shape</H2>
          <Para>Lab-grown diamonds are real diamonds, made above ground. They cost {pct1(SHARE_LO)}% to {pct1(SHARE_HI)}% of natural at 1 carat, depending on shape. Tap a photo to see real stones. Each shape name opens its lab-grown guide with live prices.</Para>
          <ShapeCards origin="lab-grown" />
          <Table head={["Shape", "1 ct", "1.5 ct", "2 ct", "3 ct", "What this means"]}
            rows={LAB_PRICE_SHAPES.map((sh) => {
              const k = K[sh], share = (k.lab(1).typical / k.nat(1).typical) * 100;
              return [<Go key="s" href={sectionPath("lab-grown", sh)}>{LAB_PRICE_NAME[sh]}</Go>, ...[1, 1.5, 2, 3].map((ct) => (k.hasLab(ct) ? <P key={ct} v={k.lab(ct).typical} href={k.labUrl(ct)} /> : "—")),
                `${pct1(share)}% of natural at 1 ct. ${share < 9 ? "The biggest lab saving." : share > 12 ? "A smaller saving, still huge." : "Typical lab saving."}`];
            })} />
          <Verdict>Lab prices bunch close together across shapes, unlike natural. Shape barely moves a lab price, so pick the shape you love. Lab prices date from {LAB_UPDATED} and fall fast, so check the live listing.</Verdict>

          <H2>Diamond Price Chart by Color and Clarity</H2>
          <Para>This grid prices a natural 1 carat round at every common color and clarity. Each price opens stones with those grades. Learn the grades in our <Go href="/diamond-color-scale">color scale</Go> and <Go href="/diamond-clarity-chart">clarity chart</Go>.</Para>
          <Table head={["Color", ...CLARITIES, "What this means"]}
            rows={COLORS.map((c) => [<strong key="c">{c}</strong>, ...CLARITIES.map((q) => <P key={q} v={R.nat(1, c, q).typical} href={R.natUrl(1, c, q)} />), COLOR_NOTE[c]])} />
          <Verdict>D, E and F cost about the same below IF, so take F if you want colorless. G-VS2 at <P v={R.nat(1, "G", "VS2").typical} href={R.natUrl(1, "G", "VS2")} /> is our value pick. The D-IF corner costs <P v={R.nat(1, "D", "IF").typical} href={R.natUrl(1, "D", "IF")} />, a premium you can&apos;t see.</Verdict>

          <H2>Diamond Price Per Gram</H2>
          <Para>One gram equals 5 carats, so a gram of diamond is a 5 carat stone. Nobody sells diamonds by the gram, but the math is simple.</Para>
          <Table head={["Origin", "1 gram (5 ct round, G-VS1)", "Per carat", "What this means"]}
            rows={[
              ["Natural", <P key="n" v={n5.typical} href={R.natUrl(5)} />, <P key="pn" v={n5.typical / 5} href={R.natUrl(5)} />, "Rare size. Each big stone is priced on its own."],
              ...(l5 ? [["Lab-grown", <P key="l" v={l5.typical} href={R.labUrl(5)} />, <P key="pl" v={l5.typical / 5} href={R.labUrl(5)} />, "Labs grow big stones easily, so size is cheap."]] : []),
            ]} />
          <Verdict>A gram of natural diamond costs about {l5 ? Math.round(n5.typical / l5.typical) : "many"} times a gram of lab-grown. Twenty grams would be a 100 carat stone, far beyond any retail listing.</Verdict>

          <H2>Why Is a 1 Carat Diamond So Expensive?</H2>
          <Para>Everyone shops for &quot;1 carat,&quot; so sellers charge more the moment a stone reaches it. The rate per carat jumps about {STEP_1}% between 0.99 and 1.00 carat. The stone looks no bigger.</Para>
          <Verdict>Buy a 0.90 to 0.95 carat. A 0.90 carat costs about <P v={n09.typical} href={R.natUrl(0.9)} />, {SAVE_09}% less than <P v={n1.typical} href={R.natUrl(1)} />. You can&apos;t see the difference once it&apos;s set.</Verdict>

          <H2>Are Diamond Prices Falling?</H2>
          <Para>Lab-grown prices are, as more labs open and grow stones faster. Natural prices go up and down from month to month. Our {monthYear(REPORT_DATE)} market report below tracked one of those drops.</Para>
          <Para>Today&apos;s gap is clear: a lab-grown 1 carat round costs {pct1((l1.typical / n1.typical) * 100)}% of a natural one. Every price on this page carries the month we checked it.</Para>
          <Verdict>Buy natural for rarity and better resale. Buy lab-grown for size per dollar, knowing its price will likely keep dropping. Our <Go href="/lab-grown-vs-natural-diamond-price">lab-grown vs natural price guide</Go> covers the trade-off.</Verdict>
          <Quote>I tell clients the same thing every time. A lab-grown stone is a great ring, not an investment. If resale matters to you, buy natural and buy it well.</Quote>

          <H2>Diamond Price News: Latest Market Report</H2>
          <Para>Our latest market report was published in {monthYear(REPORT_DATE)}. Its figures are from that month. The tables above show current prices.</Para>
          <div className="prose-article" dangerouslySetInnerHTML={{ __html: REPORT_HTML }} />

          <H2>How We Track Diamond Prices</H2>
          <Para>
            We checked {NAT_N.toLocaleString("en-US")} natural and {LAB_N.toLocaleString("en-US")} lab-grown listings across 10 shapes. Most natural stones are <Ext href="https://www.gia.edu/">GIA</Ext>-graded; most lab-grown are <Ext href="https://www.igi.org/">IGI</Ext>-graded. Our models turn those listings into a typical price and a range for any size and grade.
          </Para>
          <Para>On listings they never saw, natural estimates were typically within {Math.round(NM.accuracy.medianError * 1000) / 10}% of the real price. Natural prices were checked in {monthYear(NM.newestPriceDate)}, lab-grown in {monthYear(LM.newestPriceDate)}.</Para>

          <H2>Frequently Asked Questions</H2>
          <FaqList faqs={FAQS} />

          <H2>Expert Summary</H2>
          <Para>
            <Go href="/about-farzana">Farzana Hasan, diamond expert</Go>, recommends choosing size first, then G-H color and VS2 clarity. A natural 1 carat G-VS1 round costs about <P v={n1.typical} href={R.natUrl(1)} /> today; lab-grown about <P v={l1.typical} href={R.labUrl(1)} />. Price your own stone in the <Go href="/diamond-price-calculator">diamond price calculator</Go>.
          </Para>

          <H2>See Also</H2>
          <ul style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, paddingLeft: "1.25rem", columns: 2 }}>
            <li><Go href="/diamond-price-calculator">Diamond price calculator</Go></li>
            <li><Go href="/lab-diamond-price-calculator">Lab diamond price calculator</Go></li>
            <li><Go href="/round-diamond-price-calculator">Round diamond price calculator</Go></li>
            <li><Go href="/diamond-resale-value-calculator">Diamond resale value calculator</Go></li>
            <li><Go href="/1-carat-round-diamond-price">1 carat round diamond price</Go></li>
            <li><Go href="/2-carat-round-diamond-price">2 carat round diamond price</Go></li>
            <li><Go href="/lab-grown-vs-natural-diamond-price">Lab-grown vs natural price</Go></li>
            <li><Go href="/diamond-size-chart">Diamond size chart</Go></li>
            <li><Go href="/diamond-4cs">The diamond 4Cs</Go></li>
            <li><Go href="/calculators">All diamond calculators</Go></li>
          </ul>
        </div>
      </div>
    </>
  );
}

