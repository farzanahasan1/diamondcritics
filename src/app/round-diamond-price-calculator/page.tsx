import type { Metadata } from "next";
import DiamondCalculator from "@/components/DiamondCalculator";
import { NM } from "@/lib/diamondPrice";
import { shapeKit, shapesAt, fmt, pctLess, pctMore, vsWord, signed, ctTxt, SHAPE_NAME, UPDATED, LAB_UPDATED } from "@/lib/shapePageKit";
import { AnswerBox, Ext, FaqList, Go, H2, H3, Hero, P, Para, Quote, Stone, Table, Verdict, pageSchema, prose, type Faq } from "@/components/ShapePageUi";

// Round page. Its own story, from the round data: the round is the benchmark shape, and past the 4Cs its price is
// decided by cut grade, depth and table (the biggest detail effects of any shape). Every number comes from the models.
export const dynamic = "force-static";
const K = shapeKit("round");
const { nat, lab, natUrl, labUrl, hasLab } = K;
const URL = "https://diamondcritics.com/round-diamond-price-calculator";
const FEATURE = "https://diamondcritics.com/images/round-diamond-price-calculator.jpg";
const OG = "https://diamondcritics.com/images/og/round-diamond-price-calculator.jpg";

const n05 = nat(0.5), n1 = nat(1), n15 = nat(1.5), n2 = nat(2), n3 = nat(3);
const l1 = lab(1), l2 = lab(2);
// cut: GIA grades rounds up to Excellent
const exc = nat(1, "G", "VS1", "round", "Excellent"), vg = nat(1, "G", "VS1", "round", "Very Good");
const EXC_N = K.cutCount("Excellent"), VG_N = K.cutCount("Very Good"), GOOD_N = K.cutCount("Good");
const EXC_SHARE = Math.round((EXC_N / (EXC_N + VG_N + GOOD_N)) * 100);
// depth and table at 1.5 ct G-VS1, priced like the calculator's More details
const dep = (v: number) => nat(1.5, "G", "VS1", "round", undefined, { depth: v });
const tab = (v: number) => nat(1.5, "G", "VS1", "round", undefined, { table: v });
const DEPTHS = [59, 60.5, 61.5, 62.5, 63.5, 64.5];
const TABLES = [54, 56, 57, 58, 60, 62];
const dLow = dep(60.5), dHigh = dep(64.5);
// fluorescence, by color
const flu = (c: string, f: string) => nat(1.5, c, "VS1", "round", undefined, { fluor: f });
// shape ranking
const RANK = shapesAt(1), RANK_POS = RANK.length - RANK.findIndex(([s]) => s === "round"); // 1 = priciest
const ABOVE = RANK.slice(RANK.findIndex(([s]) => s === "round") + 1).map(([s]) => SHAPE_NAME[s].toLowerCase());
// grades
const h1 = nat(1, "H", "VS1"), vs2 = nat(1, "G", "VS2"), hvs2 = nat(1, "H", "VS2"), si1 = nat(1, "G", "SI1"), d1 = nat(1, "D", "VS1"), vvs2 = nat(1, "G", "VVS2"), ifl = nat(1, "D", "IF");
const JUMPS = [K.jump(0.9, 1), K.jump(1.4, 1.5), K.jump(1.9, 2), K.jump(2.9, 3)];
const B5 = K.biggest(5000, "natural"), B10 = K.biggest(10000, "natural"), B20 = K.biggest(20000, "natural"), B5L = K.biggest(5000, "lab");

const TITLE = "Round Diamond Price Calculator & Price Chart by Carat";
const DESC = `Free round diamond price calculator and price chart by carat from ${K.ALL_N.toLocaleString("en-US")} real listings. See what cut, depth and table do to the price.`;
export const metadata: Metadata = {
  title: { absolute: TITLE }, description: DESC, alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESC, url: URL, type: "website", siteName: "Diamond Critics", images: [{ url: OG, width: 1500, height: 1000, alt: "Round diamond price calculator and price chart with real natural and lab-grown round diamond prices" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

// a size question from Bing, answered from the model (every price links to matching stones)
const sizeFaq = (q: string, ct: number, tip: string, more?: { href: string; text: string }): Faq => {
  const n = nat(ct), l = lab(ct);
  return { q, a: `A natural G-VS1 round runs about ${fmt(n.typical)}. Real stones span ${fmt(n.low)} to ${fmt(n.high)}.${hasLab(ct) ? ` Lab-grown: about ${fmt(l.typical)}.` : ""} ${tip}`,
    urls: [natUrl(ct), natUrl(ct), natUrl(ct), ...(hasLab(ct) ? [labUrl(ct)] : [])], ...(more ? { more } : {}) };
};
const FAQS: Faq[] = [
  { q: "How do you calculate the price of a round diamond?", a: `Multiply the carat weight by the price per carat for its size and grades. A 1 carat G-VS1 round runs about ${fmt(n1.typical)} per carat. At 2 carats the rate is about ${fmt(n2.typical / 2)}, so the stone costs about ${fmt(n2.typical)}.`, urls: [natUrl(1), natUrl(2), natUrl(2)] },
  sizeFaq("How much does a 2 carat round diamond cost?", 2, "Stay at Excellent cut at this size.", { href: "/2-carat-round-diamond-price", text: "2 carat round diamond price guide" }),
  sizeFaq("How much is a 3 carat round diamond?", 3, "A 2.90 carat looks the same and costs less.", { href: "/3-carat-round-diamond-price", text: "3 carat round diamond price guide" }),
  { q: "How much is a 1 carat round diamond worth?", a: `A natural 1 carat G-VS1 round with an Excellent cut sells for about ${fmt(exc.typical)}. Most sell between ${fmt(n1.low)} and ${fmt(n1.high)}. Resale value is much lower, often 30% to 50% of that.`, urls: [natUrl(1, "G", "VS1", "round", "Excellent"), natUrl(1), natUrl(1)], more: { href: "/1-carat-round-diamond-price", text: "1 carat round diamond price guide" } },
  { q: "What is the full carat diamond price?", a: `A full 1.00 carat round in G-VS1 costs about ${fmt(n1.typical)}. A 0.90 carat costs about ${fmt(nat(0.9).typical)}, ${pctLess(nat(0.9).typical, n1.typical)}% less. Full carat weights cost more because people shop by round numbers.`, urls: [natUrl(1), natUrl(0.9)] },
  { q: "Is Excellent cut worth it for a round diamond?", a: `Yes. A 1 carat G-VS1 round with an Excellent cut costs about ${fmt(exc.typical)}. Very Good costs about ${fmt(vg.typical)}. Cut decides how much a round sparkles, so we'd pay the ${pctMore(exc.typical, vg.typical)}%.`, urls: [natUrl(1, "G", "VS1", "round", "Excellent"), natUrl(1, "G", "VS1", "round", "Very Good")], more: { href: "/round-diamond-ideal-proportions", text: "round diamond ideal proportions guide" } },
  { q: "What depth is best for a round diamond?", a: `About 59.5% to 62.5%. In that range a round looks its biggest and brightest. A 1.5 carat round at 64.5% depth costs about ${fmt(dHigh.typical)}, ${vsWord(dHigh.typical, dLow.typical)} one at 60.5%.`, urls: [natUrl(1.5, "G", "VS1", "round", undefined, { depth: 64.5 }), natUrl(1.5, "G", "VS1", "round", undefined, { depth: 60.5 })] },
  { q: "Is a round diamond a good investment?", a: "Not as an investment. Most diamonds resell for 30% to 50% of retail. A round does resell more easily than other shapes, because dealers always want them.", more: { href: "/round-diamond-investment-value", text: "round diamond investment guide" } },
  { q: "Are round or oval diamonds more expensive?", a: `Round, by a little. A 1 carat G-VS1 round costs about ${fmt(n1.typical)}. An oval with the same grades costs about ${fmt(nat(1, "G", "VS1", "oval").typical)}. So the oval costs ${vsWord(nat(1, "G", "VS1", "oval").typical, n1.typical)} the round.`, urls: [natUrl(1), natUrl(1, "G", "VS1", "oval")], more: { href: "/round-diamond-vs-oval-diamond", text: "round vs oval diamond guide" } },
  { q: "Why are round diamonds so expensive?", a: `Two reasons. Cutting a round wastes more of the rough crystal, and it's the shape most people want. At 1 carat G-VS1, round is the ${RANK_POS === 1 ? "" : RANK_POS === 2 ? "second " : RANK_POS === 3 ? "third " : `number ${RANK_POS} `}priciest shape in our data${ABOVE.length ? `, behind ${ABOVE.join(" and ")}` : ""}.` },
  { q: "Does fluorescence lower a round diamond's price?", a: `Yes, mostly in top colors. A 1.5 carat D-VS1 round with strong fluorescence costs about ${fmt(flu("D", "Strong").typical)}. With none, it costs about ${fmt(flu("D", "None").typical)}.`, urls: [natUrl(1.5, "D", "VS1", "round", undefined, { fluor: "Strong" }), natUrl(1.5, "D", "VS1", "round", undefined, { fluor: "None" })] },
  { q: "What color and clarity are best for a round diamond?", a: `G or H color with VS2 clarity. A 1 carat H-VS2 costs about ${fmt(hvs2.typical)}, ${pctLess(hvs2.typical, n1.typical)}% less than G-VS1. A round's sparkle hides small flaws well.`, urls: [natUrl(1, "H", "VS2")] },
  { q: "How big is a $5,000 round diamond?", a: `About ${ctTxt(B5, 0.3)} natural in G-VS1. Lab-grown, $5,000 buys about ${ctTxt(B5L, 0.3)}. Step down to H-VS2 to gain a little size.`, urls: [null] },
  { q: "How much does a 2 carat round lab grown diamond cost?", a: `About ${fmt(l2.typical)} in G color and VS1 clarity. A natural one costs about ${fmt(n2.typical)}. Lab prices keep dropping, so check the live listing.`, urls: [labUrl(2), natUrl(2)] },
  { q: "Is this the same as the Rapaport price list?", a: "No. Rapaport is a trade price sheet that dealers use. This calculator uses retail prices from real round diamonds for sale today.", more: { href: "/rapaport-diamond-price-index", text: "Rapaport diamond price index explainer" } },
  { q: "How accurate is this round diamond price calculator?", a: `We tested it on ${K.ACC.tested.toLocaleString("en-US")} natural rounds it never saw. The typical miss was ${(K.ACC.medianError * 100).toFixed(1)}%. Add depth, table and fluorescence under "More details" and it gets closer.` },
];

const STEPS = [
  { name: "Pick natural or lab-grown", text: "This choice changes the price more than any grade." },
  { name: "Enter the carat weight", text: "Use the exact weight on the grading report." },
  { name: "Set color and clarity", text: "G-H color and VS2 clarity look clean in most rounds." },
  { name: "Choose the cut grade", text: "Excellent sparkles most. Very Good costs less." },
  { name: "Add depth, table and fluorescence", text: "Open More details and copy them from the report." },
  { name: "Check real rounds", text: "Compare your price with real rounds and open the matches." },
];
const schema = pageSchema({
  url: URL, title: TITLE, desc: DESC, feature: FEATURE, published: "2026-12-21", modified: NM.newestPriceDate, crumb: "Round Diamond Price Calculator",
  about: ["Round diamond price", "Round diamond price chart", "Diamond price per carat", "How to calculate diamond price", "Round brilliant diamond cut grade"],
  tool: { name: "Round Diamond Price Calculator", alternateName: ["Round Brilliant Diamond Price Calculator", "Diamond Price Estimator", "Diamond Value Calculator"],
    description: `Free calculator that prices natural and lab-grown round diamonds from ${K.ALL_N.toLocaleString("en-US")} real listings, with cut grade, depth, table and fluorescence.`,
    featureList: ["Round diamond price chart by carat", "Price per carat", "Excellent vs Very Good cut prices", "Depth, table and fluorescence effects", "Real rounds near your pick"] },
  dataset: { name: "Round Diamond Retail Price Snapshot", description: `${K.NAT_N.toLocaleString("en-US")} natural and ${K.LAB_N.toLocaleString("en-US")} lab-grown round diamond listings; ${K.ranges.n.toLocaleString("en-US")} natural rounds with depth, table, symmetry and fluorescence.`,
    variables: ["carat weight", "color", "clarity", "cut grade", "depth %", "table %", "symmetry", "fluorescence", "price (USD)"] },
  faqs: FAQS, howTo: { name: "How to Price a Round Diamond", steps: STEPS },
});

const SIZES: { ct: number; slug: string; tip: string }[] = [
  { ct: 0.5, slug: "/0-5-carat-round-diamond-price", tip: "A half carat measures about 5.1 mm across. It suits small hands and stud earrings." },
  { ct: 1, slug: "/1-carat-round-diamond-price", tip: "The size people search most. Prices jump right at 1.00 carat." },
  { ct: 1.5, slug: "/1-5-carat-round-diamond-price", tip: "About 7.4 mm across. Cut grade starts to show more at this size." },
  { ct: 2, slug: "/2-carat-round-diamond-price", tip: "About 8.1 mm across. Ask for the light performance images." },
  { ct: 3, slug: "/3-carat-round-diamond-price", tip: "About 9.3 mm across. A rare size, so compare many stones." },
  { ct: 5, slug: "/5-carat-round-diamond-price", tip: "About 11 mm across. Each stone is priced almost on its own." },
];

export default function RoundDiamondPriceCalculatorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Hero crumb="Round Diamond Price Calculator" kicker={`${K.ALL_N.toLocaleString("en-US")} real round listings · Updated ${UPDATED}`} h1="Round Diamond Price Calculator" sub="Round brilliant prices by carat, cut, depth and table">
        What should a round diamond cost? Enter the carat, color, clarity and cut grade. Add depth, table and fluorescence from the report, and the range gets tighter.
      </Hero>
      <div style={{ background: "#f6f4ef" }}><DiamondCalculator fixedShape="round" /></div>

      <div style={{ background: "#fff", padding: "1rem 0 5rem" }}>
        <div style={prose}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/round-diamond-price-calculator.jpg" alt="Round diamond price calculator: a round brilliant diamond with its price chart" width={1500} height={1000} loading="lazy" style={{ width: "100%", height: "auto", display: "block", marginBottom: "2.5rem" }} />

          <AnswerBox title="Round diamond prices right now">
            <li>The benchmark 1 carat G-VS1 round sells near <P v={n1.typical} href={natUrl(1)} />. Double the weight and the price jumps to about <P v={n2.typical} href={natUrl(2)} />.</li>
            <li>An Excellent cut costs {pctMore(exc.typical, vg.typical)}% more than Very Good. {EXC_SHARE}% of the rounds we checked are Excellent.</li>
            <li>Depth matters most after cut: a round at 64.5% costs {vsWord(dHigh.typical, dLow.typical)} one at 60.5%.</li>
            <li>Lab-grown costs about <P v={l1.typical} href={labUrl(1)} /> at 1 carat.</li>
          </AnswerBox>

          <H2>Round Diamond Price Chart by Carat</H2>
          <Para>Here is what natural rounds cost at each size, in G color and VS1 clarity. The range shows where most real stones sell. Read our <Go href="/round-cut-diamond">round cut diamond guide</Go> for the basics.</Para>
          <Table head={["Carat", "Price", "Price per carat", "Most sell for", "Lab-grown"]}
            rows={[0.3, 0.5, 0.7, 0.9, 1, 1.2, 1.5, 2, 2.5, 3, 4, 5].map((ct) => { const n = nat(ct); return [`${ct} ct`, <P key="p" v={n.typical} href={natUrl(ct)} />, <P key="pc" v={n.typical / ct} href={natUrl(ct)} />, <span key="rg"><P v={n.low} href={natUrl(ct)} />–<P v={n.high} href={natUrl(ct)} /></span>, hasLab(ct) ? <P key="l" v={lab(ct).typical} href={labUrl(ct)} /> : "—"]; })} />
          <Verdict>The price per carat more than doubles from 1 to 2 carats. That&apos;s why a 2 carat costs about {(n2.typical / n1.typical).toFixed(1)} times a 1 carat. Bigger rounds are rarer.</Verdict>

          <H2>How to Calculate a Round Diamond Price</H2>
          <Para>Dealers price every diamond the same way: weight times a price per carat. The rate depends on three things. Each one moves the price a lot.</Para>
          <ol style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, paddingLeft: "1.25rem", marginBottom: "1rem" }}>
            <li><strong>The size band.</strong> See the <Go href="/round-diamond-size-chart">round diamond size chart</Go> for what each weight looks like. Rates step up at 0.5, 0.7, 0.9, 1, 1.5, 2 and 3 carats. A 1.00 carat runs {fmt(n1.typical)} per carat. A 0.50 carat runs {fmt(n05.typical / 0.5)}.</li>
            <li><strong>Color and clarity.</strong> Each grade moves the rate. Our <Go href="/round-diamond-color-guide">color guide</Go> and <Go href="/round-diamond-clarity-guide">clarity guide</Go> show which grades you can see. H-VS2 runs {pctLess(hvs2.typical, n1.typical)}% under G-VS1 at 1 carat.</li>
            <li><strong>Cut and proportions.</strong> A Very Good cut, a deep stone or strong fluorescence each take money off.</li>
          </ol>
          <Para>Example: a 1.50 carat G-VS1 round runs about {fmt(n15.typical / 1.5)} per carat. Times 1.5, that&apos;s about <P v={n15.typical} href={natUrl(1.5)} />. The calculator above does this math from real stones.</Para>
          <Verdict>Compare rounds by price per carat, not by total price. It&apos;s the quickest way to spot one priced too high. See our <Go href="/round-diamond-price-per-carat-chart">round diamond price per carat chart</Go>.</Verdict>

          <H2>Round Diamond Prices by Carat Size</H2>
          {SIZES.map(({ ct, slug, tip }) => { const n = nat(ct); return (
            <div key={ct}>
              <H3>{ct} Carat Round Diamond Price</H3>
              <Para>A {ct} carat G-VS1 round runs about <P v={n.typical} href={natUrl(ct)} />, or <P v={n.typical / ct} href={natUrl(ct)} /> per carat. Real stones span <P v={n.low} href={natUrl(ct)} /> to <P v={n.high} href={natUrl(ct)} />.{[1, 1.5, 2, 3].includes(ct) ? <> Just under, a {(ct - 0.1).toFixed(2)} carat costs about <P v={nat(ct - 0.1).typical} href={natUrl(ct - 0.1)} />.</> : null}{hasLab(ct) ? <> Lab-grown: about <P v={lab(ct).typical} href={labUrl(ct)} />.</> : null} {tip} <Go href={slug}>Full {ct} carat round guide.</Go></Para>
            </div>); })}

          <H2>Round Diamond Worth: Real Listings Today</H2>
          <Para>Today, a natural 1 carat G-VS1 round is worth about <P v={n1.typical} href={natUrl(1)} /> at retail. A 2 carat is worth about <P v={n2.typical} href={natUrl(2)} />. If you resell, dealers usually pay 30% to 50% of retail.</Para>
          <Table head={["Size", "Natural round", "Lab-grown round"]}
            rows={["0.5", "1", "1.5", "2", "3"].map((s) => [`${s} ct`, <Stone key="n" s={K.example("natural", s)} />, <Stone key="l" s={K.example("lab", s)} />])} />
          <Verdict>Each listing sits inside the calculator&apos;s range for its grades. Verify any report at <Ext href="https://www.gia.edu/report-check-landing">GIA Report Check</Ext>, or at <Ext href="https://www.igi.org/">IGI</Ext> for lab-grown. Which report to trust? Read <Go href="/round-diamond-gia-vs-igi">GIA vs IGI for rounds</Go>.</Verdict>

          <H2>Lab-Grown vs Natural Round: What You Save</H2>
          <Para>Every size and grade: <Go href="/diamond-prices/lab-grown/round">lab grown round diamond prices</Go>.</Para>
          <Para>A lab-grown round costs a small fraction of a natural one. Same grades below: G color, VS1 clarity. Our lab prices date from {LAB_UPDATED}.</Para>
          <Table head={["Carat", "Lab-grown", "Natural", "Lab costs"]}
            rows={[0.5, 1, 1.5, 2, 3].filter(hasLab).map((ct) => [`${ct} ct`, <P key="l" v={lab(ct).typical} href={labUrl(ct)} />, <P key="n" v={nat(ct).typical} href={natUrl(ct)} />, `${Math.round((lab(ct).typical / nat(ct).typical) * 1000) / 10}% of natural`])} />
          <Verdict>Lab-grown, a 2 carat round is about <P v={l2.typical} href={labUrl(2)} />. Lab-grown resells for far less, so buy it to wear, not to sell. Read <Go href="/round-diamond-natural-vs-lab">natural vs lab rounds</Go> and our <Go href="/lab-grown-round-diamond">lab grown round guide</Go>.</Verdict>

          <H2>Best Round Diamond Cut: Excellent vs Very Good Price</H2>
          <Para><strong>Our pick:</strong> Excellent, for any round over half a carat.</Para>
          <Para>GIA grades round cuts from Excellent down to Poor. Most rounds sold online are Excellent: {EXC_N.toLocaleString("en-US")} of the {(EXC_N + VG_N + GOOD_N).toLocaleString("en-US")} we checked. Very Good is the next step down.</Para>
          <Table head={["Carat", "Excellent", "Very Good", "You save", "What this means"]}
            rows={[0.5, 1, 1.5, 2, 3].map((ct) => { const e = nat(ct, "G", "VS1", "round", "Excellent"), v = nat(ct, "G", "VS1", "round", "Very Good"); return [`${ct} ct`, <P key="e" v={e.typical} href={natUrl(ct, "G", "VS1", "round", "Excellent")} />, <P key="v" v={v.typical} href={natUrl(ct, "G", "VS1", "round", "Very Good")} />, `${pctLess(v.typical, e.typical)}%`,
              ct < 1 ? "Small stones hide a weaker cut better." : "Big stones show cut quality. Stay Excellent."]; })} />
          <Verdict>Read the angles behind the grade in our <Go href="/round-diamond-crown-angle">crown angle</Go> and <Go href="/round-diamond-pavilion-angle">pavilion angle</Go> guides. A Very Good round saves about {pctLess(vg.typical, exc.typical)}%. On a small stone, that can be smart. On 1 carat and up, we&apos;d buy Excellent, since cut is what makes a round sparkle.</Verdict>
          <Quote>With rounds, I grade the cut before anything else. I&apos;ve seen a well-cut H outshine a poorly cut E.</Quote>

          <H2>Round Diamond Depth and Table: The Numbers Behind Sparkle</H2>
          <Para>Two numbers on the report shape a round&apos;s light. Depth is height divided by width. Table is the top facet&apos;s width divided by the stone&apos;s. Most rounds we checked sit at {K.ranges.depth?.[0]}–{K.ranges.depth?.[2]}% depth and {K.ranges.table?.[0]}–{K.ranges.table?.[2]}% table.</Para>
          <H3>Round diamond depth and price</H3>
          <Para>More on why in our <Go href="/round-diamond-depth-percentage">round diamond depth guide</Go>.</Para>
          <Table head={["Depth", "1.5 ct G-VS1", "vs typical", "What this means"]}
            rows={DEPTHS.map((v) => { const e = dep(v); return [`${v}%`, <P key="p" v={e.typical} href={natUrl(1.5, "G", "VS1", "round", undefined, { depth: v })} />, signed(e.typical, n15.typical),
              v < 60 ? "Shallow. Faces up big. Check it isn't glassy." : v <= 62.5 ? "The sweet spot. Big and bright." : v <= 63.5 ? "A bit deep. Slightly smaller face-up." : "Deep. Weight hides below, so it looks small."]; })} />
          <H3>Round diamond table and price</H3>
          <Para>See photos at each size in our <Go href="/round-diamond-table-percentage">round diamond table guide</Go>.</Para>
          <Table head={["Table", "1.5 ct G-VS1", "vs typical", "What this means"]}
            rows={TABLES.map((v) => { const e = tab(v); return [`${v}%`, <P key="p" v={e.typical} href={natUrl(1.5, "G", "VS1", "round", undefined, { table: v })} />, signed(e.typical, n15.typical),
              v <= 57 ? "Smaller table. More fire, the colored flashes." : v <= 58 ? "Typical." : "Larger table. More brightness, less fire."]; })} />
          <Verdict>Depth moves a round&apos;s price more than table. A 64.5% stone costs {vsWord(dHigh.typical, dLow.typical)} a 60.5% one, and it looks smaller too. Aim for 59.5–62.5% depth and 54–58% table.</Verdict>

          <H2>Round Diamond Fluorescence and Price</H2>
          <Para>About {Math.round((1 - K.ranges.fluor[0] / K.ranges.n) * 10)} in 10 natural rounds we checked glow under UV light. In daylight, most look the same. The market still marks them down, and top colors lose the most.</Para>
          <Table head={["Color", "None", "Faint", "Medium", "Strong"]}
            rows={["D", "G", "J"].map((c) => [c, ...["None", "Faint", "Medium", "Strong"].map((f) => <P key={f} v={flu(c, f).typical} href={natUrl(1.5, c, "VS1", "round", undefined, { fluor: f })} />)])} />
          <Verdict>Strong fluorescence takes {pctLess(flu("D", "Strong").typical, flu("D", "None").typical)}% off a D round but only {pctLess(flu("J", "Strong").typical, flu("J", "None").typical)}% off a J. In I to K color, blue glow can even make a stone look whiter. It&apos;s a quiet bargain there. Our <Go href="/round-diamond-fluorescence-guide">round diamond fluorescence guide</Go> shows side-by-side photos.</Verdict>

          <H2>Why Round Diamonds Cost More Than Other Shapes</H2>
          <Para>A round brilliant loses more of the rough crystal when it&apos;s cut. It&apos;s also the shape most people want. Here is how round compares at 1 carat, G-VS1.</Para>
          <Table head={["Shape", "1 ct price", "vs round"]}
            rows={[...RANK].reverse().map(([sh, v]) => [SHAPE_NAME[sh], <P key="p" v={v} href={natUrl(1, "G", "VS1", sh)} />, sh === "round" ? "—" : signed(v, n1.typical)])} />
          <Verdict>Round is the {RANK_POS === 1 ? "" : RANK_POS === 2 ? "second " : RANK_POS === 3 ? "third " : `number ${RANK_POS} `}priciest shape here. Want the most size for the money? Cushion, princess and emerald cuts cost far less at the same grades. Compare <Go href="/princess-cut-vs-round-diamond">princess vs round</Go> and <Go href="/cushion-cut-vs-round-diamond">cushion vs round</Go>.</Verdict>

          <H2>Round Diamond Color and Clarity Price Ladder</H2>
          <Table head={["Grade", "1 ct price", "vs G-VS1", "What this means"]}
            rows={([["D-IF", ifl], ["D-VS1", d1], ["G-VVS2", vvs2], ["G-VS1", n1], ["G-VS2", vs2], ["H-VS1", h1], ["H-VS2", hvs2], ["G-SI1", si1]] as const).map(([g, e]) => [g, <P key="p" v={e.typical} href={natUrl(1, g.split("-")[0], g.split("-")[1])} />, g === "G-VS1" ? "—" : signed(e.typical, n1.typical),
              g === "D-IF" ? "Collector grade. Priced for rarity, not looks." : g === "D-VS1" ? "Top color. Looks the same as G once set." : g === "G-VVS2" ? "Clean even under a loupe." : g === "G-VS1" ? "Our benchmark." : g === "G-VS2" ? "Clean to the eye in most rounds." : g === "H-VS1" ? "White in a white metal setting." : g === "H-VS2" ? "Our value pick." : "Check the photo. Some show a flaw."])} />
          <Verdict>H-VS2 is the sweet spot at <P v={hvs2.typical} href={natUrl(1, "H", "VS2")} /> for 1 carat. Spend the savings on an Excellent cut instead of a higher color. Not sure? Compare <Go href="/round-diamond-g-vs-h-color">G vs H color</Go>, or see when an <Go href="/round-diamond-si1-eye-clean">SI1 round looks clean</Go>.</Verdict>

          <H2>Full Carat Diamond Price vs 0.90 Carat</H2>
          <Para>A full 1.00 carat G-VS1 round costs about <P v={n1.typical} href={natUrl(1)} />. A 0.90 carat costs about <P v={JUMPS[0].pa} href={natUrl(0.9)} />, {pctLess(JUMPS[0].pa, JUMPS[0].pb)}% less. The full carat costs more because so many people shop by round numbers.</Para>
          <Table head={["Instead of", "Buy", "You save"]}
            rows={JUMPS.map((j) => [<span key="b">{j.b} ct (<P v={j.pb} href={natUrl(j.b)} />)</span>, <>{j.a.toFixed(2)} ct at <P key="a" v={j.pa} href={natUrl(j.a)} /></>, j.thin ? `about ${pctLess(j.pa, j.pb)}% (few listings)` : `${pctLess(j.pa, j.pb)}%`])} />
          <Verdict>A round just under the line looks the same on the hand. We compare them in <Go href="/round-diamond-0-9-carat-vs-1-carat">0.9 vs 1 carat</Go>. With $5,000 you get about {ctTxt(B5, 0.3)}. With $10,000, about {ctTxt(B10, 0.3)}. With $20,000, about {ctTxt(B20, 0.3)}. Real picks: <Go href="/round-diamond-under-5000">rounds under $5,000</Go> and <Go href="/round-diamond-under-10000">under $10,000</Go>.</Verdict>
          <Quote>I tell clients to search 0.90 to 0.99 carats. On the hand, nobody counts the last tenth of a carat.</Quote>

          <H2>How the Round Diamond Price Calculator Works</H2>
          <Para>This calculator draws on {K.NAT_N.toLocaleString("en-US")} natural and {K.LAB_N.toLocaleString("en-US")} lab-grown rounds, checked in {UPDATED}. For {K.ranges.n.toLocaleString("en-US")} rounds we also have depth, table, <Go href="/round-diamond-symmetry">symmetry</Go> and fluorescence. Lab prices date from {LAB_UPDATED}.</Para>
          <Para>Its typical miss on {K.ACC.tested.toLocaleString("en-US")} unseen rounds was {(K.ACC.medianError * 100).toFixed(1)}%. For any other shape, use the <Go href="/diamond-price-calculator">diamond price calculator</Go>. Thinking oval? Price it with the <Go href="/oval-diamond-price-calculator">oval diamond price calculator</Go>.</Para>

          <H2>Frequently Asked Questions</H2>
          <FaqList faqs={FAQS} />

          <H2>Expert Summary</H2>
          <Para><Go href="/about-farzana">Farzana Hasan, diamond expert</Go>, recommends an Excellent-cut H-VS2 round with 59.5–62.5% depth. Skip D to F color and put the money into size. For reference, a natural 1 carat G-VS1 sells near <P v={n1.typical} href={natUrl(1)} />.</Para>

          <H2>See Also</H2>
          <ul style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, paddingLeft: "1.25rem" }}>
            <li><Go href="/round-cut-diamond">Round cut diamond guide</Go></li>
            <li><Go href="/round-diamond-ideal-proportions">Round diamond ideal proportions</Go></li>
            <li><Go href="/1-carat-round-diamond-price">1 carat round diamond price</Go></li>
            <li><Go href="/2-carat-round-diamond-price">2 carat round diamond price</Go></li>
            <li><Go href="/rapaport-diamond-price-index">Rapaport diamond price index</Go></li>
            <li><Go href="/round-diamond-vs-oval-diamond">Round vs oval diamond</Go></li>
            <li><Go href="/lab-diamond-price-calculator">Lab diamond price calculator</Go></li>
            <li><Go href="/calculators">All diamond and gemstone calculators</Go></li>
          </ul>
        </div>
      </div>
    </>
  );
}
