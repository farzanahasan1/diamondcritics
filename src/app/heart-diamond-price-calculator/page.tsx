import type { Metadata } from "next";
import DiamondCalculator from "@/components/DiamondCalculator";
import { NM } from "@/lib/diamondPrice";
import { shapeKit, shapesAt, fmt, pctLess, vsWord, signed, ctTxt, SHAPE_NAME, UPDATED, LAB_UPDATED } from "@/lib/shapePageKit";
import { AnswerBox, Ext, FaqList, Go, H2, H3, Hero, P, Para, Quote, Stone, Table, Verdict, pageSchema, prose, type Faq } from "@/components/ShapePageUi";

// Heart page. Its own story, from the heart data: a heart is one of the cheapest shapes at 1 carat but the gap to a
// round closes fast as it grows, depth moves its price more than any other fancy shape's, and small hearts lose their
// outline (so size matters more than grade). Every number comes from the models.
export const dynamic = "force-static";
const K = shapeKit("heart");
const { nat, lab, natUrl, labUrl, hasLab } = K;
const URL = "https://diamondcritics.com/heart-diamond-price-calculator";
const FEATURE = "https://diamondcritics.com/images/heart-diamond-price-calculator.jpg";
const OG = "https://diamondcritics.com/images/og/heart-diamond-price-calculator.jpg";

const n05 = nat(0.5), n1 = nat(1), n15 = nat(1.5), n2 = nat(2), n3 = nat(3);
const l1 = lab(1), l2 = lab(2);
const sh = (s: string, ct = 1) => nat(ct, "G", "VS1", s);
const RANK = shapesAt(1), POS = RANK.findIndex(([s]) => s === "heart") + 1;
const GAP = [1, 1.5, 2, 3].map((ct) => ({ ct, h: nat(ct).typical, r: sh("round", ct).typical }));
// depth, ratio, fluorescence at 1.5 ct G-VS1, priced like the calculator's More details
const dep = (v: number) => nat(1.5, "G", "VS1", "heart", undefined, { depth: v });
const DEPTHS = [52, 55, 57.5, 59.5, 61.5, 63.5];
const tab = (v: number) => nat(1.5, "G", "VS1", "heart", undefined, { table: v });
const dShallow = dep(55), dDeep = dep(63.5);
const rat = (v: number) => nat(1.5, "G", "VS1", "heart", undefined, { ratio: v });
const RATIOS = [1.04, 1.08, 1.12, 1.15, 1.18, 1.21];
const rLow = rat(1.04), rHigh = rat(1.19);
const flu = (c: string, f: string) => nat(1.5, c, "VS1", "heart", undefined, { fluor: f });
// grades
const d1 = nat(1, "D", "VS1"), h1 = nat(1, "H", "VS1"), vs2 = nat(1, "G", "VS2"), si1 = nat(1, "G", "SI1"), hvs2 = nat(1, "H", "VS2"), ifl = nat(1, "G", "IF");
const JUMPS = [K.jump(0.9, 1), K.jump(1.4, 1.5), K.jump(1.9, 2)];
const B3 = K.biggest(3000, "natural", "G", "VS1", 0.5), B5 = K.biggest(5000, "natural", "G", "VS1", 0.5), B10 = K.biggest(10000, "natural", "G", "VS1", 0.5), B5L = K.biggest(5000, "lab", "G", "VS1", 0.5);

const TITLE = "Heart Diamond Price Calculator: Heart Shaped Diamond Prices";
const DESC = `Heart diamond price calculator using ${K.ALL_N.toLocaleString("en-US")} real heart shaped diamonds: price per carat, 0.5 to 3 carats, depth and color.`;
export const metadata: Metadata = {
  title: { absolute: TITLE }, description: DESC, alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESC, url: URL, type: "website", siteName: "Diamond Critics", images: [{ url: OG, width: 1500, height: 1000, alt: "Heart diamond price calculator with real natural and lab-grown heart shaped diamond prices" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

// a size question from Bing, answered from the model (every price links to matching stones)
const sizeFaq = (q: string, ct: number, tip: string, more?: { href: string; text: string }): Faq => {
  const n = nat(ct), l = lab(ct);
  return { q, a: `Around ${fmt(n.typical)} for a natural G-VS1 heart. The middle of the market is ${fmt(n.low)} to ${fmt(n.high)}.${hasLab(ct) ? ` A lab heart costs about ${fmt(l.typical)}.` : ""} ${tip}`,
    urls: [natUrl(ct), natUrl(ct), natUrl(ct), ...(hasLab(ct) ? [labUrl(ct)] : [])], ...(more ? { more } : {}) };
};
const FAQS: Faq[] = [
  { q: "What is the heart diamond price per carat?", a: `About ${fmt(n1.typical)} per carat at 1 carat, natural G-VS1. At 2 carats it's about ${fmt(n2.typical / 2)} per carat, and at 3 carats about ${fmt(n3.typical / 3)}.`, urls: [natUrl(1), natUrl(2), natUrl(3)] },
  sizeFaq("How much is a 1 carat heart diamond?", 1, "The heart outline reads clearly at this size."),
  sizeFaq("How much is a 2 carat heart shaped diamond?", 2, "Check that both lobes are even."),
  { q: "How much is a heart shaped diamond worth?", a: `A natural 1 carat G-VS1 heart sells for about ${fmt(n1.typical)}. Most sell between ${fmt(n1.low)} and ${fmt(n1.high)}. Resale is far lower, often 30% to 50% of retail.`, urls: [natUrl(1), natUrl(1), natUrl(1)] },
  { q: "Is a heart diamond more expensive than a round?", a: `No. A 1 carat G-VS1 heart costs ${vsWord(n1.typical, sh("round").typical)} a round. The gap closes with size: at 3 carats it costs ${vsWord(n3.typical, sh("round", 3).typical)} one.`, urls: [], more: { href: "/round-diamond-vs-heart-shape", text: "round vs heart guide" } },
  { q: "Why are heart diamond prices so high at big sizes?", a: "A big heart needs a deep cleft, even lobes and a sharp point, all at once. Few rough crystals allow it. So the heart's discount to a round shrinks as size grows." },
  { q: "Is a heart diamond rare?", a: `Less common than most shapes. We counted ${K.NAT_N.toLocaleString("en-US")} natural hearts for sale, against tens of thousands of rounds. Well-shaped big hearts are scarce.` },
  { q: "Are heart shaped diamonds valuable?", a: "They hold value like other diamonds: they resell for well under retail. A heart is a gift of meaning, not an investment." },
  { q: "Are heart shaped diamonds tacky?", a: "Not when the stone is well cut and simply set. A balanced heart in a plain solitaire or pendant looks classic. Big halos can tip it toward costume." },
  { q: "What size heart diamond should I buy?", a: `At least 0.5 carat, and 1 carat if you can. Under that, the heart outline gets hard to read from a few feet away. A 1 carat G-VS1 costs about ${fmt(n1.typical)}.`, urls: [natUrl(1)] },
  { q: "What depth and table are best for a heart diamond?", a: `Depth of 55% to 61%. A 1.5 carat heart at 63.5% depth costs ${vsWord(dDeep.typical, dShallow.typical)} one at 55%. Table barely changes the price.`, urls: [] },
  { q: "What is the best color for a heart diamond?", a: `G or H in white metal. The point and lobes can hold color. H costs ${pctLess(h1.typical, n1.typical)}% less than G at 1 carat.`, urls: [] },
  { q: "How big is a $5,000 heart diamond?", a: `About ${ctTxt(B5)} natural in G-VS1. Lab-grown, $5,000 buys about ${ctTxt(B5L)}.`, urls: [null] },
  { q: "How much is a lab grown heart diamond?", a: `About ${fmt(l1.typical)} for 1 carat G-VS1, and ${fmt(l2.typical)} for 2 carats. A natural 2 carat costs about ${fmt(n2.typical)}.`, urls: [labUrl(1), labUrl(2), natUrl(2)] },
  { q: "How accurate is this heart diamond price calculator?", a: `We tested it on ${K.ACC.tested.toLocaleString("en-US")} natural hearts it never saw. The typical miss was ${(K.ACC.medianError * 100).toFixed(1)}%. Add the depth under "More details" for a tighter range.` },
];

const STEPS = [
  { name: "Choose natural or lab-grown", text: "Lab-grown hearts cost a small fraction of natural ones." },
  { name: "Enter the carat weight", text: "Aim for 0.5 carat or more so the outline reads." },
  { name: "Set color and clarity", text: "G-H and VS2 are the value picks." },
  { name: "Add depth", text: "Open More details. Depth moves a heart's price more than most shapes." },
  { name: "Add fluorescence and ratio", text: "Copy them from the grading report." },
  { name: "Compare real hearts", text: "Open real heart shaped diamonds that match." },
];
const schema = pageSchema({
  url: URL, title: TITLE, desc: DESC, feature: FEATURE, published: "2026-12-20", modified: NM.newestPriceDate, crumb: "Heart Diamond Price Calculator",
  about: ["Heart diamond price", "Heart shaped diamond price per carat", "Heart diamond depth", "Heart vs round diamond price", "Lab grown heart diamond price"],
  tool: { name: "Heart Diamond Price Calculator", alternateName: ["Heart Shaped Diamond Price Calculator", "Heart Diamond Price Per Carat Calculator", "Heart Diamond Value Calculator"],
    description: `Free calculator that prices natural and lab-grown heart shaped diamonds from ${K.ALL_N.toLocaleString("en-US")} real listings, with depth, ratio and fluorescence.`,
    featureList: ["Heart diamond price per carat", "0.5 to 3 carat heart prices", "Heart vs round by size", "Depth, ratio and fluorescence effects", "Real hearts near your pick"] },
  dataset: { name: "Heart Shaped Diamond Retail Price Snapshot", description: `${K.NAT_N.toLocaleString("en-US")} natural and ${K.LAB_N.toLocaleString("en-US")} lab-grown heart listings; ${K.ranges.n.toLocaleString("en-US")} natural hearts with depth, table, ratio and fluorescence.`,
    variables: ["carat weight", "color", "clarity", "depth %", "table %", "length-to-width ratio", "fluorescence", "price (USD)"] },
  faqs: FAQS, howTo: { name: "How to Price a Heart Diamond", steps: STEPS },
});

const SIZES: { ct: number; tip: string }[] = [
  { ct: 0.5, tip: "About 5.5 mm wide. The smallest size where the heart outline reads well." },
  { ct: 1, tip: "About 6.5 mm wide. The size most people pick for a ring or pendant." },
  { ct: 1.5, tip: "About 7.5 mm wide. A clear, bold heart." },
  { ct: 2, tip: "About 8 mm wide. Check that both lobes are even." },
  { ct: 3, tip: "About 9 mm wide. Rare, and the discount to a round is small here." },
];

export default function HeartDiamondPriceCalculatorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Hero crumb="Heart Diamond Price Calculator" kicker={`${K.ALL_N.toLocaleString("en-US")} real heart listings · Updated ${UPDATED}`} h1="Heart Diamond Price Calculator" sub="Heart shaped diamond prices, natural and lab-grown">
        A heart is one of the best-value shapes at 1 carat, but the saving shrinks as it grows. Price yours by carat and grades, then add depth from the report.
      </Hero>
      <div style={{ background: "#f6f4ef" }}><DiamondCalculator fixedShape="heart" /></div>

      <div style={{ background: "#fff", padding: "1rem 0 5rem" }}>
        <div style={prose}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/heart-diamond-price-calculator.jpg" alt="Heart diamond price calculator: a loose heart shaped diamond" width={1500} height={1000} loading="lazy" style={{ width: "100%", height: "auto", display: "block", marginBottom: "2.5rem" }} />

          <AnswerBox title="Heart diamond prices, short version">
            <li>A 1 carat G-VS1 heart goes for about <P v={n1.typical} href={natUrl(1)} />, {vsWord(n1.typical, sh("round").typical)} a round.</li>
            <li>Heart is the {POS === 1 ? "cheapest" : POS === 2 ? "second cheapest" : POS === 3 ? "third cheapest" : `number ${POS} cheapest`} of 10 shapes at 1 carat.</li>
            <li>At 3 carats the gap is smaller: a heart costs {vsWord(n3.typical, sh("round", 3).typical)} a round.</li>
            <li>A shallow heart (55% depth) costs {vsWord(dShallow.typical, dDeep.typical)} a deep one (63.5%).</li>
          </AnswerBox>

          <H2>Heart Diamond Price Per Carat</H2>
          <Para>Natural heart shaped diamonds in G color and VS1 clarity. New to the shape? Read our <Go href="/heart-shape-diamond">heart shape diamond guide</Go>, then check sizes on the <Go href="/diamond-size-chart">diamond size chart</Go>.</Para>
          <Table head={["Carat", "Price", "Per carat", "Most sell for", "Lab-grown"]}
            rows={[0.5, 0.7, 0.9, 1, 1.5, 2, 2.5, 3, 4].map((ct) => { const n = nat(ct); return [`${ct} ct`, <P key="p" v={n.typical} href={natUrl(ct)} />, <P key="pc" v={n.typical / ct} href={natUrl(ct)} />, <span key="rg"><P v={n.low} href={natUrl(ct)} />–<P v={n.high} href={natUrl(ct)} /></span>, hasLab(ct) ? <P key="l" v={lab(ct).typical} href={labUrl(ct)} /> : "—"]; })} />
          <Verdict>Doubling the weight multiplies the price by {(n2.typical / n1.typical).toFixed(1)}. The <Go href="/diamond-4cs">diamond 4Cs</Go> explain why size moves price so fast. A half carat at <P v={n05.typical} href={natUrl(0.5)} /> is the cheapest way to get a clear heart outline.</Verdict>

          <H2>Heart Diamond Prices by Size</H2>
          {SIZES.map(({ ct, tip }) => { const n = nat(ct); return (
            <div key={ct}>
              <H3>{ct} Carat Heart Diamond Price</H3>
              <Para>A {ct} carat G-VS1 heart costs around <P v={n.typical} href={natUrl(ct)} />. The middle of the market runs <P v={n.low} href={natUrl(ct)} /> to <P v={n.high} href={natUrl(ct)} />, about <P v={n.typical / ct} href={natUrl(ct)} /> per carat.{[1, 1.5, 2, 3].includes(ct) ? <> Choose {(ct - 0.1).toFixed(2)} carats for about <P v={nat(ct - 0.1).typical} href={natUrl(ct - 0.1)} />.</> : null}{hasLab(ct) ? <> A lab heart costs about <P v={lab(ct).typical} href={labUrl(ct)} />.</> : null} {tip}</Para>
            </div>); })}

          <H2>Heart Shaped Diamond Worth: Real Listings</H2>
          <Para>At retail today, a 1 carat G-VS1 heart costs about <P v={n1.typical} href={natUrl(1)} />. The 2 carat costs about <P v={n2.typical} href={natUrl(2)} />. Resold, most diamonds bring 30% to 50% of retail. Check yours with the <Go href="/diamond-resale-value-calculator">diamond resale value calculator</Go>.</Para>
          <Table head={["Size", "Natural heart", "Lab-grown heart"]}
            rows={["0.5", "1", "1.5", "2", "3"].map((s) => [`${s} ct`, <Stone key="n" s={K.example("natural", s)} />, <Stone key="l" s={K.example("lab", s)} />])} />
          <Verdict>Verify every report at <Ext href="https://www.gia.edu/report-check-landing">GIA Report Check</Ext>, or <Ext href="https://www.igi.org/">IGI</Ext> for lab-grown. Our guide on <Go href="/how-to-read-gia-diamond-report">how to read a GIA report</Go> walks through it.</Verdict>

          <H2>Lab Grown Heart Diamond Prices</H2>
          <Table head={["Carat", "Lab-grown", "Natural", "Lab costs"]}
            rows={[1, 1.5, 2, 3].filter(hasLab).map((ct) => [`${ct} ct`, <P key="l" v={lab(ct).typical} href={labUrl(ct)} />, <P key="n" v={nat(ct).typical} href={natUrl(ct)} />, `${Math.round((lab(ct).typical / nat(ct).typical) * 1000) / 10}% of natural`])} />
          <Verdict>A lab-made 2 carat heart is about <P v={l2.typical} href={labUrl(2)} />. Our lab prices are from {LAB_UPDATED}. For lab prices in every shape, try the <Go href="/lab-diamond-price-calculator">lab diamond price calculator</Go>.</Verdict>

          <H2>Heart Shaped Diamond Cost vs Round by Size</H2>
          <Para>Small hearts cost far less than rounds. Big, well-shaped hearts are scarce, so their price climbs toward a round&apos;s.</Para>
          <Table head={["Carat", "Heart", "Round", "Heart costs"]}
            rows={GAP.map(({ ct, h, r }) => [`${ct} ct`, <P key="h" v={h} href={natUrl(ct)} />, <P key="r" v={r} href={natUrl(ct, "G", "VS1", "round")} />, `${vsWord(h, r)} round`])} />
          <Verdict>The best heart value sits at 0.7 to 1.5 carats. Above 2 carats, you pay close to round prices for a rarer shape. Compare looks in our <Go href="/round-diamond-vs-heart-shape">round vs heart</Go> guide. Or price a round with the <Go href="/round-diamond-price-calculator">round diamond price calculator</Go>.</Verdict>
          <Quote>For a heart pendant, I suggest 0.70 to 1 carat. The outline reads clearly at that size, and the price is still gentle.</Quote>

          <H2>Heart Diamond Depth vs Table</H2>
          <Para><strong>Our pick:</strong> Depth matters more. Aim for 55–61% depth; any table from 54% to 63% is fine.</Para>
          <Para>Depth means height as a share of width. Hearts are cut shallower than most shapes; most we checked sit at {K.ranges.depth?.[0]}–{K.ranges.depth?.[2]}%. A deep heart carries weight below and faces up small.</Para>
          <Table head={["Depth", "1.5 ct G-VS1", "vs typical", "What this means"]}
            rows={DEPTHS.map((v) => { const e = dep(v); return [`${v}%`, <P key="p" v={e.typical} href={natUrl(1.5, "G", "VS1", "heart", undefined, { depth: v })} />, signed(e.typical, n15.typical),
              v < 54 ? "Very shallow. Big outline, but check it isn't glassy." : v <= 60 ? "Our range. Bright with a crisp outline." : v <= 62 ? "A bit deep." : "Deep. Looks smaller for its weight."]; })} />
          <H3>Heart diamond table and price</H3>
          <Para>Most hearts we checked have a {K.ranges.table?.[0]}–{K.ranges.table?.[2]}% table.</Para>
          <Table head={["Table", "1.5 ct G-VS1", "vs typical"]}
            rows={[54, 56, 58, 60, 62, 64].map((v) => [`${v}%`, <P key="p" v={tab(v).typical} href={natUrl(1.5, "G", "VS1", "heart", undefined, { table: v })} />, signed(tab(v).typical, n15.typical)])} />
          <Verdict>Depth wins the depth-vs-table question. A 55% heart costs {vsWord(dShallow.typical, dDeep.typical)} a 63.5% one, while table size barely moves the price. Aim for 55–61% depth and a 54–63% table.</Verdict>

          <H2>Heart Shaped Diamond Ratio and Price</H2>
          <Para>The ratio on the report compares the heart&apos;s two outer measurements. Most hearts we checked sit between {K.ranges.ratio?.[0]} and {K.ranges.ratio?.[2]}.</Para>
          <Table head={["Ratio", "1.5 ct G-VS1", "vs typical"]}
            rows={RATIOS.map((v) => [v.toFixed(2), <P key="p" v={rat(v).typical} href={natUrl(1.5, "G", "VS1", "heart", undefined, { ratio: v })} />, signed(rat(v).typical, n15.typical)])} />
          <Verdict>A heart at 1.04 costs {vsWord(rLow.typical, rHigh.typical)} one at 1.19. Ratio matters less than depth. Judge the outline by eye: even lobes, a clear cleft, a sharp point.</Verdict>

          <H2>Best Heart Diamond Color and Clarity</H2>
          <Para><strong>Our pick:</strong> H-VS2 for value. G-VS1 if you want an icy white heart.</Para>
          <Table head={["Grade", "1 ct price", "vs G-VS1", "What this means"]}
            rows={([["D-VS1", d1], ["G-IF", ifl], ["G-VS1", n1], ["G-VS2", vs2], ["H-VS1", h1], ["H-VS2", hvs2], ["G-SI1", si1]] as const).map(([g, e]) => [g, <P key="p" v={e.typical} href={natUrl(1, g.split("-")[0], g.split("-")[1])} />, g === "G-VS1" ? "—" : signed(e.typical, n1.typical),
              g === "D-VS1" ? "Icy. You pay well for it." : g === "G-IF" ? "Flawless inside. A luxury." : g === "G-VS1" ? "Our benchmark." : g === "G-VS2" ? "Clean to the eye in most hearts." : g === "H-VS1" ? "White once set." : g === "H-VS2" ? "Our value pick." : "Check the point and cleft for flaws."])} />
          <Verdict>H-VS2 costs <P v={hvs2.typical} href={natUrl(1, "H", "VS2")} /> at 1 carat. D color costs {vsWord(d1.typical, n1.typical)} G, a lot for a grade you can&apos;t see. Our <Go href="/diamond-color-scale">color scale</Go> and <Go href="/diamond-clarity-chart">clarity chart</Go> explain each grade. See why we like <Go href="/vs2-clarity-diamond">VS2 clarity</Go> over <Go href="/vvs2-diamond-clarity">VVS2</Go> for value.</Verdict>

          <H2>Heart Diamond Fluorescence and Price</H2>
          <Table head={["Color", "None", "Faint", "Medium", "Strong"]}
            rows={["D", "G", "J"].map((c) => [c, ...["None", "Faint", "Medium", "Strong"].map((f) => <P key={f} v={flu(c, f).typical} href={natUrl(1.5, c, "VS1", "heart", undefined, { fluor: f })} />)])} />
          <Verdict>Strong fluorescence takes {pctLess(flu("G", "Strong").typical, flu("G", "None").typical)}% off a G heart. In a pendant, worn in daylight, most look the same. Ask for a sunlight video first. A good <Go href="/diamond-cut-guide">cut</Go> matters more than a little glow.</Verdict>

          <H2>Is a Heart Diamond Expensive Next to Other Shapes?</H2>
          <Para>No. At 1 carat G-VS1, a heart costs about <P v={n1.typical} href={natUrl(1)} />, {vsWord(n1.typical, sh("round").typical)} a round.</Para>
          <Table head={["Shape", "1 ct G-VS1", "vs heart"]}
            rows={RANK.slice(0, 5).map(([s, v]) => [SHAPE_NAME[s], <P key="p" v={v} href={natUrl(1, "G", "VS1", s)} />, s === "heart" ? "—" : signed(v, n1.typical)])} />
          <Verdict>Only {POS - 1 === 0 ? "no shape" : POS - 1 === 1 ? "one shape" : `${POS - 1} shapes`} cost less than a heart at 1 carat. Our <Go href="/diamond-shapes-guide">diamond shapes guide</Go> compares all ten by look. Want the cheapest shape? Try the <Go href="/cushion-cut-diamond-price-calculator">cushion cut diamond price calculator</Go>.</Verdict>

          <H2>Heart Shaped Diamond Cost Per Carat: Buy Below the Jumps</H2>
          <Table head={["Instead of", "Buy", "You save"]}
            rows={JUMPS.map((j) => [<span key="b">{j.b} ct (<P v={j.pb} href={natUrl(j.b)} />)</span>, <>{j.a.toFixed(2)} ct at <P key="a" v={j.pa} href={natUrl(j.a)} /></>, j.thin ? `about ${pctLess(j.pa, j.pb)}% (few listings)` : `${pctLess(j.pa, j.pb)}%`])} />
          <Verdict>$3,000 buys about {ctTxt(B3)} natural, $5,000 about {ctTxt(B5)} and $10,000 about {ctTxt(B10)}. Lab-grown, $5,000 reaches {ctTxt(B5L)}.</Verdict>

          <H2>How the Heart Diamond Price Calculator Works</H2>
          <Para>{K.NAT_N.toLocaleString("en-US")} natural and {K.LAB_N.toLocaleString("en-US")} lab-grown hearts feed this calculator, checked in {UPDATED}. For {K.ranges.n.toLocaleString("en-US")} we have depth, table, ratio and fluorescence. On {K.ACC.tested.toLocaleString("en-US")} hearts kept out of the fit, the typical miss was {(K.ACC.medianError * 100).toFixed(1)}%.</Para>
          <Para>Looking for &ldquo;hearts&rdquo; in a round instead? That&apos;s a cut pattern, explained in <Go href="/hearts-and-arrows-diamond">hearts and arrows diamonds</Go>. For a teardrop, use the <Go href="/pear-diamond-price-calculator">pear diamond price calculator</Go>.</Para>

          <H2>Frequently Asked Questions</H2>
          <FaqList faqs={FAQS} />

          <H2>Expert Summary</H2>
          <Para><Go href="/about-farzana">Farzana Hasan, diamond expert</Go>, recommends an H-VS2 heart of 0.7 to 1.5 carats with depth near 55–61%. Check both lobes are even and the point is clean. Her starting point: a natural 1 carat G-VS1 at about <P v={n1.typical} href={natUrl(1)} />.</Para>

          <H2>See Also</H2>
          <ul style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, paddingLeft: "1.25rem" }}>
            <li><Go href="/heart-shape-diamond">Heart shape diamond guide</Go></li>
            <li><Go href="/round-diamond-vs-heart-shape">Round vs heart shape</Go></li>
            <li><Go href="/hearts-and-arrows-diamond">Hearts and arrows diamonds</Go></li>
            <li><Go href="/diamond-4cs">The diamond 4Cs</Go></li>
            <li><Go href="/diamond-cut-guide">Diamond cut guide</Go></li>
            <li><Go href="/diamond-prices">Diamond prices</Go></li>
            <li><Go href="/diamond-price-calculator">Diamond price calculator</Go></li>
            <li><Go href="/calculators">All diamond and gemstone calculators</Go></li>
          </ul>
        </div>
      </div>
    </>
  );
}
