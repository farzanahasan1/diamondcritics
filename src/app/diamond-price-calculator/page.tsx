import type { Metadata } from "next";
import DiamondCalculator from "@/components/DiamondCalculator";
import DiamondIcon from "@/components/DiamondIcon";
import { NM, LM, monthYear } from "@/lib/diamondPrice";
import { getDetailModel, detailEffect } from "@/lib/detailModel";
import { shapeKit, shapesAt, fmt, pctLess, signed, SHAPE_NAME, UPDATED, LAB_UPDATED } from "@/lib/shapePageKit";
import { AnswerBox, Ext, FaqList, Go, H2, H3, Hero, P, Para, Quote, Table, Verdict, pageSchema, prose, type Faq } from "@/components/ShapePageUi";

// Main diamond price calculator: any shape, natural or lab. Prices come from the shared models (same as the shape
// pages, unchanged). This page targets the broad searches — "diamond price calculator", "diamond value calculator",
// "how much is a diamond worth", "diamond price per carat" — using round as the reference shape plus a shape table.
export const dynamic = "force-static";
const R = shapeKit("round");
const { nat, lab, natUrl, labUrl, hasLab } = R;
const URL = "https://diamondcritics.com/diamond-price-calculator";
const FEATURE = "https://diamondcritics.com/images/diamond-price-calculator.jpg";
const OG = "https://diamondcritics.com/images/og/diamond-price-calculator.jpg";
const NAT_N = NM.total, LAB_N = LM.total, ALL_N = NAT_N + LAB_N;
const ROUNDED = `${(Math.floor(ALL_N / 1000) * 1000).toLocaleString("en-US")}+`;
const NAT_MISS = Math.round(NM.accuracy.medianError * 1000) / 10, LAB_MISS = Math.round(LM.accuracy.medianError * 1000) / 10;
const NAT_COV = Math.round(NM.accuracy.coverageP10P90 * 100);
// "More details" accuracy, from the detail model's own held-out test (a different, smaller test set than NAT_MISS)
// Fail the build if the detail model is missing. Never throw at request time: the Cloudflare worker has no
// data-private folder, and it serves this page from the build anyway.
const BUILDING = process.env.NEXT_PHASE === "phase-production-build";
const DM = getDetailModel();
if (!DM && BUILDING) throw new Error("natural-detail-model.json missing: More details accuracy cannot be stated");
const [DET_BEFORE, DET_AFTER] = DM ? DM.accuracy.anyCut.map((x) => Math.round(x * 1000) / 10) : [0, 0];
const DET_TESTED = DM?.accuracy.tested ?? 0;

const n1 = nat(1), n2 = nat(2), n3 = nat(3);
const l1 = lab(1), l2 = lab(2);
// cheapest and priciest shape at 1 carat, from the live model
const RANK = shapesAt(1); const cheap = RANK[0], dear = RANK[RANK.length - 1];
// lab vs natural at 1 carat, across shapes
const LAB_LESS = RANK.map(([sh]) => pctLess(lab(1, "G", "VS1", sh).typical, nat(1, "G", "VS1", sh).typical)).filter((x) => x > 0);
const LAB_LO = Math.min(...LAB_LESS), LAB_HI = Math.max(...LAB_LESS);
// 0.90 vs 1.00 ct
const SAVE_09 = pctLess(nat(0.9).typical, n1.typical);
// grade effects on a 1 ct round
const d1 = nat(1, "D", "VS1"), vs2 = nat(1, "G", "VS2"), hvs2 = nat(1, "H", "VS2"), exc = nat(1, "G", "VS1", "round", "Excellent"), vg = nat(1, "G", "VS1", "round", "Very Good");
const CUT_DROP = pctLess(vg.typical, exc.typical);
// the value pick, priced with the cut it names (Excellent), and a D with the same cut for a like-for-like gap
const hx = nat(1, "H", "VS2", "round", "Excellent"), dx = nat(1, "D", "VS2", "round", "Excellent");
// shape spread at 1 ct: how much less the cheapest shape costs than the priciest
const SHAPE_SPREAD = pctLess(cheap[1], dear[1]);
// G vs the D–F top colors (D, E and F price almost the same in real 1 ct listings)
const G_VS_TOP = pctLess(n1.typical, Math.min(d1.typical, nat(1, "E").typical, nat(1, "F").typical));
// strong fluorescence discount, from the detail model, across every shape at 0.7–2 ct
const fluorRange = (colors: string[]) => {
  const v: number[] = [];
  for (const [sh] of RANK) for (const ct of [0.7, 1, 1.5, 2]) for (const c of colors) {
    const e = detailEffect(sh, ct, c, undefined, { fluor: "Strong" }); if (e) v.push(Math.round((1 - Math.exp(e.ln)) * 100));
  }
  if (!v.length && BUILDING) throw new Error("fluorescence effect missing from the detail model");
  return v.length ? [Math.min(...v), Math.max(...v)] : [0, 0];
};
const [FL_TOP_LO, FL_TOP_HI] = fluorRange(["D", "E", "F"]), [FL_LOW_LO, FL_LOW_HI] = fluorRange(["I", "J", "K"]);

const TITLE = "Diamond Price Calculator: What Is My Diamond Worth?";
const DESC = `Free diamond price calculator. See what any natural or lab-grown diamond is worth by shape, carat, color and clarity, from ${ROUNDED} real prices.`;
export const metadata: Metadata = {
  title: { absolute: TITLE }, description: DESC, alternates: { canonical: URL },
  openGraph: { title: `${TITLE} | Diamond Critics`, description: DESC, url: URL, type: "website", siteName: "Diamond Critics", images: [{ url: OG, width: 1500, height: 1000, alt: "Diamond price calculator — fair market value estimator by Diamond Critics" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

const FAQS: Faq[] = [
  { q: "How much is my diamond worth?", a: `Set your diamond's shape, carat, color and clarity above. The calculator shows the typical retail price and the usual range. A natural 1 carat G-VS1 round is worth about ${fmt(n1.typical)}. Resale is far lower, usually 30% to 50% of retail.`, urls: [natUrl(1)], more: { href: "/diamond-resale-value-calculator", text: "diamond resale value calculator" } },
  { q: "How do you calculate the price of a diamond?", a: `Multiply the carat weight by the price per carat for its shape and grades. A 1 carat G-VS1 round runs about ${fmt(n1.typical)} per carat. At 2 carats the rate rises to about ${fmt(n2.typical / 2)}, so the stone costs about ${fmt(n2.typical)}.`, urls: [natUrl(1), natUrl(2), natUrl(2)] },
  { q: "What is the diamond price per carat?", a: `It depends on size, shape and grades, and it climbs as stones get bigger. A 1 carat G-VS1 round is about ${fmt(n1.typical)} per carat; a 2 carat is about ${fmt(n2.typical / 2)} per carat. Lab-grown costs far less, about ${fmt(l1.typical)} per carat at 1 carat.`, urls: [natUrl(1), natUrl(2), labUrl(1)] },
  { q: "How much does a 1 carat diamond cost?", a: `A natural 1 carat G-VS1 round costs about ${fmt(n1.typical)}; most sell between ${fmt(n1.low)} and ${fmt(n1.high)}. A lab-grown 1 carat costs about ${fmt(l1.typical)}. Shape changes it: ${SHAPE_NAME[cheap[0]].toLowerCase()} is cheapest at about ${fmt(cheap[1])}.`, urls: [natUrl(1), natUrl(1), natUrl(1), labUrl(1), natUrl(1, "G", "VS1", cheap[0])] },
  { q: "How much is a 2 carat diamond worth?", a: `A natural 2 carat G-VS1 round is worth about ${fmt(n2.typical)} at retail. Most sell between ${fmt(n2.low)} and ${fmt(n2.high)}. A lab-grown 2 carat costs about ${fmt(l2.typical)}.`, urls: [natUrl(2), natUrl(2), natUrl(2), labUrl(2)] },
  { q: "How much is a 3 carat diamond?", a: `About ${fmt(n3.typical)} for a natural G-VS1 round. A 3 carat costs roughly ${(n3.typical / n1.typical).toFixed(0)} times a 1 carat, because big gem-quality rough is far rarer.`, urls: [natUrl(3), natUrl(3)] },
  { q: "Why is the diamond price per carat higher at 1.00 carat?", a: `People shop by round numbers, so prices step up at 1.00, 1.50 and 2.00 carats. A 0.90 carat round costs about ${SAVE_09}% less than a 1.00 carat and looks almost the same size. Shop just under the round number to save.`, urls: [] },
  { q: "Are lab-grown diamonds cheaper than natural?", a: `Much cheaper. A 1 carat lab-grown costs ${LAB_LO}% to ${LAB_HI}% less than natural, depending on shape. Labs can make more, while mined supply is limited. Lab prices also keep falling.`, urls: [], more: { href: "/lab-grown-vs-natural-diamond-price", text: "lab-grown vs natural price guide" } },
  { q: "Which diamond shape is cheapest?", a: `At 1 carat G-VS1, ${SHAPE_NAME[cheap[0]].toLowerCase()} is cheapest at about ${fmt(cheap[1])}. ${SHAPE_NAME[dear[0]]} is priciest, about ${fmt(dear[1])}; round is about ${fmt(n1.typical)}. The order shifts with size, so price your exact weight above.`, urls: [natUrl(1, "G", "VS1", cheap[0]), natUrl(1, "G", "VS1", dear[0]), natUrl(1)] },
  { q: "What is the best 4Cs combination for value?", a: `For most people: an Excellent or Ideal cut, G-H color, and VS2 clarity in a brilliant shape. A 1 carat Excellent-cut H-VS2 round costs about ${fmt(hx.typical)}. A D-VS2 with the same cut costs ${fmt(dx.typical)}. Once set, few people can tell them apart.`, urls: [natUrl(1, "H", "VS2", "round", "Excellent"), natUrl(1, "D", "VS2", "round", "Excellent")] },
  { q: "Does cut grade change the price much?", a: `Yes, and it is the cheapest C to get right. A 1 carat G-VS1 round costs about ${fmt(exc.typical)} with an Excellent cut. Very Good costs about ${fmt(vg.typical)}, ${CUT_DROP}% less. Cut decides the sparkle, so keep it high.`, urls: [natUrl(1, "G", "VS1", "round", "Excellent"), natUrl(1, "G", "VS1", "round", "Very Good")] },
  { q: "Does the price include the retailer's markup?", a: "Yes. The result is a typical retail price from real online listings. The retailer's margin is already in it. A local jeweler may charge more." },
  { q: "Does fluorescence change a diamond's price?", a: `Yes, though it isn't a 4C. Strong blue fluorescence takes about ${FL_TOP_LO}% to ${FL_TOP_HI}% off a D to F stone. It can look hazy. In I to K color the discount is ${FL_LOW_LO}% to ${FL_LOW_HI}%. The glow can even make the stone look whiter. Open More details above to price it.` },
  { q: "How do I get a diamond appraised?", a: "An insurance appraisal needs a qualified appraiser to inspect the stone. It usually values the stone higher than resale. Use this calculator to sanity-check an appraisal or quote, not to replace one." },
  { q: "Can I use this to check a diamond quote?", a: "Yes. Set the exact grades from the grading report. Then type the quoted price into the quote checker below your result. It flags prices below, at or above the market range." },
  { q: "How accurate is this diamond price calculator?", a: `We tested it on real listings it never saw. Natural estimates were typically within ${NAT_MISS}% of the real price. ${NAT_COV}% landed inside the range; lab-grown within ${LAB_MISS}%. That's why it shows a range. Open More details for a tighter estimate.` },
  { q: "How often are the diamond prices updated?", a: `We retrain whenever we add new price checks. Natural prices here were last checked in ${monthYear(NM.newestPriceDate)} and lab-grown in ${monthYear(LM.newestPriceDate)}. Lab prices fall fastest, so check the live listing before buying.` },
];

const STEPS = [
  { name: "Choose natural or lab-grown", text: "This changes the price more than any grade. Lab-grown costs a small fraction of natural." },
  { name: "Pick the shape", text: `Shape moves the price a lot. At 1 carat, ${SHAPE_NAME[cheap[0]].toLowerCase()} costs about ${SHAPE_SPREAD}% less than ${SHAPE_NAME[dear[0]].toLowerCase()}.` },
  { name: "Enter the carat weight", text: "Watch the price step up at 1, 1.5 and 2 carats. Just under the line saves the most." },
  { name: "Set color, clarity and cut", text: "G-H color and VS2 clarity are the value sweet spot for most people." },
  { name: "Add report details", text: "Open More details to enter fluorescence, depth, table and ratio for a tighter estimate." },
  { name: "Check a quote or see stones", text: "Type a quote to test it, or open real diamonds that match your pick." },
];
const schema = pageSchema({
  url: URL, title: TITLE, desc: DESC, feature: FEATURE, published: "2024-06-01", modified: NM.newestPriceDate, crumb: "Diamond Price Calculator",
  about: ["Diamond price", "Diamond value", "Diamond price per carat", "How much is a diamond worth", "Lab grown diamond price"],
  tool: { name: "Diamond Price Calculator", alternateName: ["Diamond Value Calculator", "Diamond Worth Calculator", "Diamond Price Estimator", "Diamond Cost Calculator"],
    description: `Free calculator that estimates the price of any natural or lab-grown diamond by shape, carat, color, clarity and cut, from ${ALL_N.toLocaleString("en-US")} real listings.`,
    featureList: ["Diamond price by shape, carat, color and clarity", "Diamond value and worth estimate", "Diamond price per carat", "Natural and lab-grown prices", "Fluorescence, depth, table and ratio in More details", "Price quote checker"] },
  dataset: { name: "Diamond Retail Price Snapshot", description: `${NAT_N.toLocaleString("en-US")} natural and ${LAB_N.toLocaleString("en-US")} lab-grown diamond listings across 10 shapes, with carat, color, clarity, cut, grading lab and price.`,
    variables: ["shape", "carat weight", "color", "clarity", "cut", "grading lab", "price (USD)"] },
  faqs: FAQS, howTo: { name: "How to Calculate a Diamond's Price", steps: STEPS },
});

const CHART = [0.3, 0.5, 0.7, 0.9, 1, 1.5, 2, 3, 4, 5];
const COLOR_TIERS: [string, string, number, string, string][] = [
  ["D–E", "Premium", nat(1, "E").typical, "E", "No visible color. The rarest, priciest grades."],
  ["F–G", "Sweet spot", nat(1, "G").typical, "G", "Colorless to near-colorless. The best balance."],
  ["H–I", "Smart save", nat(1, "I").typical, "I", "Looks white in white metal. Strong value."],
  ["J–K", "Budget", nat(1, "K").typical, "K", "Faint warmth. Best in yellow or rose gold."],
];
const CLARITY_TIERS: [string, string, number, string, string][] = [
  ["FL–IF", "Premium", nat(1, "G", "IF").typical, "IF", "Flawless under 10x. A luxury, not a need."],
  ["VVS1–VVS2", "Optional", nat(1, "G", "VVS2").typical, "VVS2", "Spotless to the eye, even up close."],
  ["VS1–VS2", "Sweet spot", nat(1, "G", "VS2").typical, "VS2", "Eye-clean in brilliant shapes. Our pick."],
  ["SI1–SI2", "Budget", nat(1, "G", "SI2").typical, "SI2", "Can show a mark. Great value on video."],
];
const IMPACT: [string, string, string][] = [
  ["Carat and shape", "High", `Weight is the biggest driver. Shape alone can move a 1 carat price by ${SHAPE_SPREAD}%.`],
  ["Color and clarity", "High", "Each grade step moves the price; the top grades cost the most."],
  ["Cut and certification", "Medium", "Cut decides sparkle. A GIA report usually prices above others."],
  ["Live market", "Varies", "Two stones of the same grade can sell far apart. Compare several."],
];


const CARD: React.CSSProperties = { border: "1px solid #e8e4dc", background: "#fff", padding: "1.25rem 1.35rem" };
const BADGE: React.CSSProperties = { display: "inline-block", fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--gold)", background: "#fafaf8", border: "1px solid #eadfb8", padding: "3px 8px", marginBottom: "0.6rem" };
const GRID4: React.CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: "0.9rem", margin: "0 0 1.25rem" };
function TierCards({ tiers, clarity, tint }: { tiers: [string, string, number, string, string][]; clarity?: boolean; tint?: string[] }) {
  return (
    <div style={GRID4}>
      {tiers.map(([name, badge, price, g, note], i) => (
        <div key={name} style={CARD}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.5rem" }}>
            <DiamondIcon shape="round" size={34} color={tint?.[i] ?? "#141414"} />
            <span style={{ ...BADGE, marginBottom: 0 }}>{badge}</span>
          </div>
          <p style={{ fontFamily: "var(--body)", fontSize: "1rem", fontWeight: 700, color: "#111", margin: "0 0 0.15rem" }}>{name}</p>
          <p style={{ fontFamily: "var(--heading)", fontSize: "1.5rem", fontWeight: 300, color: "#111", margin: "0 0 0.4rem" }}>
            <span style={{ fontFamily: "var(--body)", fontSize: "0.75rem", color: "#777" }}>from </span><a href={clarity ? natUrl(1, "G", g) : natUrl(1, g)} target="_blank" rel="sponsored noopener noreferrer" style={{ color: "#111", textDecoration: "none" }}>{fmt(price)}</a>
          </p>
          <p style={{ fontFamily: "var(--body)", fontSize: "0.82rem", color: "#555", lineHeight: 1.5, margin: 0 }}>{note}</p>
        </div>
      ))}
    </div>
  );
}
function StatCards({ items }: { items: [string, string][] }) {
  return (
    <div style={GRID4}>
      {items.map(([big, label]) => (
        <div key={label} style={CARD}>
          <p style={{ fontFamily: "var(--heading)", fontSize: "1.9rem", fontWeight: 300, color: "#111", margin: "0 0 0.2rem" }}>{big}</p>
          <p style={{ fontFamily: "var(--body)", fontSize: "0.82rem", color: "#555", lineHeight: 1.5, margin: 0 }}>{label}</p>
        </div>
      ))}
    </div>
  );
}
// Real stone photos (retailer listing photos, hosted here), each linking to that shape's stones; cheapest first
const SHAPE_IMG: Record<string, string> = {
  round: "round-cut", oval: "oval-cut", cushion: "cushion-cut", emerald: "emerald-cut", pear: "pear-shaped",
  princess: "princess-cut", radiant: "radiant-cut", asscher: "asscher-cut", marquise: "marquise-cut", heart: "heart-shaped",
};
function ShapeCards() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: "0.75rem", margin: "0 0 1.25rem" }}>
      {RANK.filter(([sh]) => SHAPE_IMG[sh]).map(([sh, v]) => {
        const name = SHAPE_NAME[sh], store = natUrl(1, "G", "VS1", sh);
        return (
          <div key={sh} style={{ ...CARD, padding: 0, display: "flex", flexDirection: "column" }}>
            <a href={store} target="_blank" rel="sponsored noopener noreferrer" aria-label={`See ${name.toLowerCase()} diamonds`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/images/shapes/${SHAPE_IMG[sh]}-diamond.jpg`} alt={`${name} cut diamond, top view`} width={400} height={400} loading="lazy" style={{ width: "100%", height: "auto", aspectRatio: "1 / 1", display: "block" }} />
            </a>
            <div style={{ padding: "0.8rem 0.9rem 0.9rem", display: "flex", flexDirection: "column", gap: "0.2rem", flex: 1 }}>
              <p style={{ fontFamily: "var(--body)", fontSize: "0.95rem", fontWeight: 700, color: "#111", margin: 0 }}>{name}</p>
              <p style={{ fontFamily: "var(--heading)", fontSize: "1.3rem", fontWeight: 300, color: "#111", margin: 0 }}><P v={v} href={store} /></p>
              <p style={{ fontFamily: "var(--body)", fontSize: "0.78rem", color: "#666", margin: 0 }}>{sh === "round" ? "The benchmark" : `${signed(v, n1.typical)} vs round`}</p>
              {SHAPE_LINK[sh] && <p style={{ fontFamily: "var(--body)", fontSize: "0.78rem", margin: "auto 0 0", paddingTop: "0.35rem" }}><Go href={SHAPE_LINK[sh]}>{name} calculator</Go></p>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
export default function DiamondPriceCalculatorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Hero crumb="Diamond Price Calculator" kicker={`${ALL_N.toLocaleString("en-US")} real diamond prices · Updated ${UPDATED}`} h1="Diamond Price Calculator" sub="What any natural or lab-grown diamond is worth">
        Set the shape, carat, color and clarity, and get a typical retail price and the range most stones sell for. Built on {ROUNDED} real diamond prices, natural and lab-grown.
      </Hero>
      <div style={{ background: "#f6f4ef" }}><DiamondCalculator /></div>

      <div style={{ background: "#fff", padding: "1rem 0 5rem" }}>
        <div style={prose}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/diamond-price-calculator.jpg" alt="Diamond price calculator showing round brilliant diamonds" width={1500} height={1000} loading="lazy" style={{ width: "100%", height: "auto", display: "block", marginBottom: "2.5rem" }} />

          <AnswerBox title="What your diamond is worth">
            <li>A natural 1 carat G-VS1 round is worth about <P v={n1.typical} href={natUrl(1)} />. A 2 carat is about <P v={n2.typical} href={natUrl(2)} />.</li>
            <li>Lab-grown costs {LAB_LO}% to {LAB_HI}% less: about <P v={l1.typical} href={labUrl(1)} /> for a 1 carat.</li>
            <li>Shape matters: {SHAPE_NAME[cheap[0]].toLowerCase()} is cheapest at 1 carat (about <P v={cheap[1]} href={natUrl(1, "G", "VS1", cheap[0])} />), {SHAPE_NAME[dear[0]].toLowerCase()} the priciest (about <P v={dear[1]} href={natUrl(1, "G", "VS1", dear[0])} />).</li>
            <li>Resale is far below retail, usually 30% to 50%. Check the <Go href="/diamond-resale-value-calculator">resale value calculator</Go>.</li>
          </AnswerBox>

          <H2>What Affects a Diamond&apos;s Price</H2>
          <Para>Four things set the price, and the calculator weighs all four. Here is how much each one moves it.</Para>
          <div style={GRID4}>
            {IMPACT.map(([t, badge, note]) => (
              <div key={t} style={CARD}>
                <span style={BADGE}>{badge} impact</span>
                <p style={{ fontFamily: "var(--body)", fontSize: "1rem", fontWeight: 700, color: "#111", margin: "0 0 0.3rem" }}>{t}</p>
                <p style={{ fontFamily: "var(--body)", fontSize: "0.82rem", color: "#555", lineHeight: 1.5, margin: 0 }}>{note}</p>
              </div>
            ))}
          </div>

          <H2>How Much Is a Diamond Worth?</H2>
          <Para>
            A diamond is worth what similar diamonds sell for today. The calculator above reads that from {NAT_N.toLocaleString("en-US")} real natural and {LAB_N.toLocaleString("en-US")} lab-grown listings. Enter your stone&apos;s shape, carat, color and clarity to see its typical retail price and range. For the grades behind the price, start with our <Go href="/diamond-4cs">diamond 4Cs guide</Go>.
          </Para>
          <Para>
            Retail is not resale. A natural 1 carat G-VS1 round retails near <P v={n1.typical} href={natUrl(1)} />. Sell it, and most stones bring 30% to 50% of that. Our <Go href="/diamond-resale-value-calculator">diamond resale value calculator</Go> shows the gap, and it&apos;s wider for lab-grown.
          </Para>
          <Verdict>To check a quote or appraisal, set the exact grades above. Then type the price into the quote checker below. It flags prices above the market range.</Verdict>
          <Quote>People ask me what their diamond is worth. I ask two questions back: worth to insure, to sell, or to buy? Each answer is a different number. This tool gives the buy-it-today number.</Quote>

          <H2>Diamond Price Per Carat</H2>
          <Para>
            Price per carat is the total price divided by the weight. It rises as diamonds get bigger, because large gem-quality rough is rarer. Below is a natural round in G color and VS1 clarity, with lab-grown alongside. See each weight&apos;s size in our <Go href="/diamond-size-chart">diamond size chart</Go>.
          </Para>
          <Table head={["Carat", "Natural price", "Per carat", "Most sell for", "Lab-grown"]}
            rows={CHART.map((ct) => { const n = nat(ct); return [`${ct} ct`, <P key="p" v={n.typical} href={natUrl(ct)} />, <P key="pc" v={n.typical / ct} href={natUrl(ct)} />, <span key="r"><P v={n.low} href={natUrl(ct)} />–<P v={n.high} href={natUrl(ct)} /></span>, hasLab(ct) ? <P key="l" v={lab(ct).typical} href={labUrl(ct)} /> : "—"]; })} />
          <Verdict>A 2 carat costs about {(n2.typical / n1.typical).toFixed(1)} times a 1 carat, not double, because the per-carat rate climbs. Compare two stones by price per carat to spot one priced too high. Full chart: <Go href="/round-diamond-price-per-carat-chart">diamond price per carat chart</Go>.</Verdict>

          <H2>1, 2 and 3 Carat Diamond Prices</H2>
          <Para>These are the sizes people search for most, as a natural G-VS1 round. Change the shape or grades above to price yours exactly.</Para>
          <H3>How much is a 1 carat diamond?</H3>
          <Para>A natural 1 carat G-VS1 round costs about <P v={n1.typical} href={natUrl(1)} />, or <P v={n1.typical / 1} href={natUrl(1)} /> per carat. Most sell for <P v={n1.low} href={natUrl(1)} /> to <P v={n1.high} href={natUrl(1)} />. Lab-grown costs about <P v={l1.typical} href={labUrl(1)} />.</Para>
          <H3>How much is a 2 carat diamond?</H3>
          <Para>A natural 2 carat G-VS1 round costs about <P v={n2.typical} href={natUrl(2)} />, with most between <P v={n2.low} href={natUrl(2)} /> and <P v={n2.high} href={natUrl(2)} />. Lab-grown costs about <P v={l2.typical} href={labUrl(2)} />.</Para>
          <H3>How much is a 3 carat diamond?</H3>
          <Para>A natural 3 carat G-VS1 round costs about <P v={n3.typical} href={natUrl(3)} />. That&apos;s about {(n3.typical / n1.typical).toFixed(0)} times a 1 carat. At this size, each stone is priced almost on its own, so compare several.</Para>
          <Verdict>Whatever size you want, shop just under the round number. A 0.90 carat costs about {SAVE_09}% less than a 1.00 carat. You can&apos;t tell them apart on the hand.</Verdict>

          <H2>How to Calculate a Diamond&apos;s Price</H2>
          <Para>Dealers price every diamond the same way: carat weight times a price per carat. Three things set that rate, and each moves it a lot.</Para>
          <ol style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, paddingLeft: "1.25rem", marginBottom: "1rem" }}>
            <li><strong>Natural or lab-grown, and the shape.</strong> Origin is the biggest lever; lab-grown costs {LAB_LO}–{LAB_HI}% less. At 1 carat, {SHAPE_NAME[dear[0]].toLowerCase()} costs the most and {SHAPE_NAME[cheap[0]].toLowerCase()} the least.</li>
            <li><strong>Carat weight and its size band.</strong> Rates step up at 0.5, 0.7, 1, 1.5, 2 and 3 carats.</li>
            <li><strong>Color, clarity and cut.</strong> Each grade moves the rate. An H-VS2 round costs {pctLess(hvs2.typical, n1.typical)}% less than G-VS1, and looks the same set.</li>
          </ol>
          <Verdict>The calculator does this math from real stones, so you don&apos;t have to. It also shows the range, because two stones of the same grade can sell far apart.</Verdict>

          <H2>Which Diamond Shape Is Cheapest?</H2>
          <Para>Every shape wastes a different amount of rough when it&apos;s cut, and demand differs too. Here is each shape at 1 carat, G-VS1, natural, cheapest first. Tap a photo to see real stones.</Para>
          <ShapeCards />
          <Verdict>{SHAPE_NAME[cheap[0]]} gives the most carat for the money; {SHAPE_NAME[dear[0]].toLowerCase()} the least. For every shape at five sizes, see the <Go href="/diamond-prices">diamond price chart</Go>. Or try the <Go href="/lab-diamond-price-calculator">lab</Go> or <Go href="/colored-diamond-price-calculator">colored diamond price calculator</Go>.</Verdict>

          <H2>Natural vs Lab-Grown Diamond Prices</H2>
          <Para>Natural and lab-grown are two separate markets. Natural prices rest on mined scarcity; lab prices follow production cost and keep falling. Same grades below: G color, VS1 clarity, round.</Para>
          <Table head={["Carat", "Natural", "Lab-grown", "Lab costs", "What this means"]}
            rows={[1, 1.5, 2, 3].filter(hasLab).map((ct) => { const nn = nat(ct).typical, ll = lab(ct).typical; return [`${ct} ct`, <P key="n" v={nn} href={natUrl(ct)} />, <P key="l" v={ll} href={labUrl(ct)} />, `${Math.round((ll / nn) * 1000) / 10}% of natural`, ct <= 1.5 ? "The lab savings could pay for the setting." : ll < n1.typical ? `A ${ct} ct lab costs less than a 1 ct natural.` : "The gap grows with size."]; })} />
          <Verdict>Choose natural for rarity and better resale; lab-grown for size per dollar. Lab prices date from {LAB_UPDATED} and fall fast. See the full picture in our <Go href="/lab-grown-vs-natural-diamond-price">lab-grown vs natural price guide</Go>.</Verdict>
          <Quote>If a lab-grown quote sits near natural prices, walk away. I&apos;ve seen lab stones sold at mined-diamond markups. Run the number here first.</Quote>

          <H2>What Each of the 4Cs Costs</H2>
          <Para>The 4Cs don&apos;t carry equal weight. Here is how much each moves a 1 carat natural round, with the value verdict on each.</Para>
          <Table head={["The C", "Example", "Price", "Our take"]}
            rows={[
              ["Cut", <>Excellent → Very Good</>, <>−{CUT_DROP}%</>, "Cheapest C to get right. Keep it high; it decides sparkle."],
              ["Color", <>G vs D</>, <>{signed(n1.typical, d1.typical)}</>, "G-H looks white in white metal. Skip D-F and save."],
              ["Clarity", <>VS2 vs VS1</>, <>{signed(vs2.typical, n1.typical)}</>, "VS2 is eye-clean in brilliant shapes. Don't pay for IF."],
              ["Carat", <>2 ct vs 1 ct</>, <>×{(n2.typical / n1.typical).toFixed(1)}</>, "Rates jump at round numbers. Buy just under."],
            ]} />
          <Verdict>The value pick for most people is an Excellent-cut H-VS2 round at about <P v={hx.typical} href={natUrl(1, "H", "VS2", "round", "Excellent")} />. Learn each grade in our <Go href="/diamond-cut-guide">cut guide</Go>, <Go href="/diamond-color-scale">color scale</Go> and <Go href="/diamond-clarity-chart">clarity chart</Go>.</Verdict>

          <H2>Diamond Color and Price</H2>
          <Para>Color runs from D (icy white) to K and beyond. Prices below are a 1 carat natural round in VS1, from the lower grade of each tier. Learn the grades in our <Go href="/diamond-color-scale">color scale</Go>.</Para>
          <TierCards tiers={COLOR_TIERS} tint={["#141414", "#6b6b6b", "#b79a53", "#caa23e"]} />
          <Verdict>G is the value pick. It costs about {G_VS_TOP}% less than D to F and still looks white. In yellow or rose gold, J–K looks warm and costs least.</Verdict>

          <H2>Diamond Clarity and Price</H2>
          <Para>Clarity grades how clean a stone is. For most people the look stops improving long before the price does. Prices are a 1 carat G round, from the lower grade of each tier. See our <Go href="/diamond-clarity-chart">clarity chart</Go>.</Para>
          <TierCards tiers={CLARITY_TIERS} clarity />
          <Verdict>VS1–VS2 is the eye-clean sweet spot. SI saves more, but buy it from a clear photo or video. FL–IF rarely earns its premium.</Verdict>

          <H2>The Magic-Size Trick: Buy Just Under 1 or 2 Carats</H2>
          <Para>Prices jump at the round numbers because that&apos;s what people search. A stone just under the line looks identical on the hand.</Para>
          <Table head={["Instead of", "Buy", "You save", "Width lost"]}
            rows={[R.jump(0.9, 1), R.jump(1.4, 1.5), R.jump(1.9, 2)].map((j) => [<>{j.b} ct (<P key="b" v={j.pb} href={natUrl(j.b)} />)</>, <>{j.a.toFixed(2)} ct at <P key="a" v={j.pa} href={natUrl(j.a)} /></>, `${pctLess(j.pa, j.pb)}%`, `${(100 * (1 - Math.cbrt(j.a / j.b))).toFixed(1)}%`])} />
          <Verdict>The 0.90 carat saves the most: about {SAVE_09}% off the 1 carat price. The stone is only about {(100 * (1 - Math.cbrt(0.9))).toFixed(1)}% narrower. Nobody counts the last tenth of a carat.</Verdict>

          <H2>Fluorescence and Other Price Factors</H2>
          <Para>Fluorescence isn&apos;t a 4C, but it moves the price. Strong blue glow takes about {FL_TOP_LO}% to {FL_TOP_HI}% off a D to F stone. It can look hazy. In I to K color it takes {FL_LOW_LO}% to {FL_LOW_HI}% off and can make the stone look whiter. Depth, table and length-to-width ratio matter too.</Para>
          <Verdict>Open <strong>More details</strong> on the calculator to price fluorescence, depth, table and ratio from the grading report. We tested this on {DET_TESTED.toLocaleString("en-US")} stones with full reports. The typical miss fell from {DET_BEFORE}% to {DET_AFTER}%.</Verdict>

          <H2>How We Price Diamonds</H2>
          <StatCards items={[[ALL_N.toLocaleString("en-US"), "Real diamond prices we checked ourselves, natural and lab-grown."], ["10 shapes", "Each shape gets its own size-to-price curve."], [`${NAT_MISS}%`, "Typical miss for natural on stones the model never saw."], ["±range", "Every result shows the range most stones sell for, not one number."]]} />
          <Para>
            The calculator runs on two models we built ourselves, across 10 shapes. They use {NAT_N.toLocaleString("en-US")} natural and {LAB_N.toLocaleString("en-US")} lab-grown listings. Natural and lab-grown each get their own model, since their prices behave differently. Most natural stones are <Ext href="https://www.gia.edu/">GIA</Ext>-graded; most lab-grown are <Ext href="https://www.igi.org/">IGI</Ext>-graded.
          </Para>
          <Para>
            The model learns what each grade is worth, then reads your size from real stones near it. Two rules sit on top: a better grade never costs less, and a bigger stone never costs less. On listings it never saw, natural estimates were typically within {NAT_MISS}% and lab-grown within {LAB_MISS}%. Natural prices were last checked in {monthYear(NM.newestPriceDate)}, lab-grown in {monthYear(LM.newestPriceDate)}.
          </Para>

          <H2>Frequently Asked Questions</H2>
          <FaqList faqs={FAQS} />

          <H2>Expert Summary</H2>
          <Para>
            <Go href="/about-farzana">Farzana Hasan, diamond expert</Go>, recommends an Excellent-cut H-VS2 diamond and buying just under a round carat size. A natural 1 carat G-VS1 round is worth about <P v={n1.typical} href={natUrl(1)} />; the same lab-grown is about <P v={l1.typical} href={labUrl(1)} />. Price yours above, then check any quote before you pay.
          </Para>

          <H2>See Also</H2>
          <ul style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, paddingLeft: "1.25rem", columns: 2 }}>
            <li><Go href="/diamond-prices">Diamond prices today</Go></li>
            <li><Go href="/diamond-resale-value-calculator">Diamond resale value calculator</Go></li>
            <li><Go href="/lab-diamond-price-calculator">Lab diamond price calculator</Go></li>
            <li><Go href="/colored-diamond-price-calculator">Colored diamond price calculator</Go></li>
            <li><Go href="/round-diamond-price-calculator">Round diamond price calculator</Go></li>
            <li><Go href="/diamond-4cs">The diamond 4Cs</Go></li>
            <li><Go href="/diamond-cut-guide">Diamond cut guide</Go></li>
            <li><Go href="/diamond-color-scale">Diamond color scale</Go></li>
            <li><Go href="/diamond-clarity-chart">Diamond clarity chart</Go></li>
            <li><Go href="/diamond-size-chart">Diamond size chart</Go></li>
            <li><Go href="/diamond-shapes-guide">All diamond shapes guide</Go></li>
            <li><Go href="/lab-grown-vs-natural-diamond-price">Lab-grown vs natural price</Go></li>
            <li><Go href="/calculators">All diamond calculators</Go></li>
          </ul>
        </div>
      </div>
    </>
  );
}

const SHAPE_LINK: Record<string, string> = {
  round: "/round-diamond-price-calculator", oval: "/oval-diamond-price-calculator", cushion: "/cushion-cut-diamond-price-calculator",
  emerald: "/emerald-cut-diamond-price-calculator", pear: "/pear-diamond-price-calculator", princess: "/princess-cut-diamond-price-calculator",
  radiant: "/radiant-cut-diamond-price-calculator", asscher: "/asscher-cut-diamond-price-calculator", marquise: "/marquise-diamond-price-calculator", heart: "/heart-diamond-price-calculator",
};
