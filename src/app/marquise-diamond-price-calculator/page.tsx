import type { Metadata } from "next";
import DiamondCalculator from "@/components/DiamondCalculator";
import { NM } from "@/lib/diamondPrice";
import { shapeKit, shapesAt, fmt, pctLess, pctMore, vsWord, signed, ctTxt, SHAPE_NAME, UPDATED, LAB_UPDATED } from "@/lib/shapePageKit";
import { AnswerBox, Ext, FaqList, Go, H2, H3, Hero, P, Para, Quote, Stone, Table, Verdict, pageSchema, prose, type Faq } from "@/components/ShapePageUi";

// Marquise page. Its own story, from the marquise data: the shape people call "out of style" is the priciest per
// carat in our data, it faces up the longest for its weight, and its ratio barely moves the price while cut grade does.
export const dynamic = "force-static";
const K = shapeKit("marquise");
const { nat, lab, natUrl, labUrl, hasLab } = K;
const URL = "https://diamondcritics.com/marquise-diamond-price-calculator";
const FEATURE = "https://diamondcritics.com/images/marquise-diamond-price-calculator.jpg";
const OG = "https://diamondcritics.com/images/og/marquise-diamond-price-calculator.jpg";

const n05 = nat(0.5), n1 = nat(1), n15 = nat(1.5), n2 = nat(2), n3 = nat(3);
const l1 = lab(1), l2 = lab(2);
const sh = (s: string, ct = 1) => nat(ct, "G", "VS1", s);
// is the marquise estimate the most accurate of the ten shapes (held-out test)?
const ACCS = (NM.accuracy as unknown as { byShape: Record<string, { medianError: number }> }).byShape;
const BEST_ACC = Object.entries(ACCS).filter(([s]) => s in SHAPE_NAME).every(([s, v]) => s === "marquise" || v.medianError >= ACCS.marquise.medianError);
const RANK = shapesAt(1), TOP = RANK[RANK.length - 1][0] === "marquise";
const GAP = [0.5, 1, 1.5, 2, 3].map((ct) => ({ ct, m: nat(ct).typical, r: sh("round", ct).typical }));
// cut
const cG = nat(1, "G", "VS1", "marquise", "Good"), cV = nat(1, "G", "VS1", "marquise", "Very Good"), cI = nat(1, "G", "VS1", "marquise", "Ideal");
// details at 1.5 ct G-VS1
const rat = (v: number) => nat(1.5, "G", "VS1", "marquise", undefined, { ratio: v });
const RATIOS = [1.75, 1.85, 1.95, 2.05, 2.15, 2.3];
const RATIO_MOVE = Math.max(...RATIOS.map((v) => rat(v).typical)) / Math.min(...RATIOS.map((v) => rat(v).typical)) - 1;
const dep = (v: number) => nat(1.5, "G", "VS1", "marquise", undefined, { depth: v });
const flu = (c: string, f: string) => nat(1.5, c, "VS1", "marquise", undefined, { fluor: f });
const fl = (s: string, f: string) => nat(1.5, "G", "VS1", s, undefined, { fluor: f });
// grades
const vs2 = nat(1, "G", "VS2"), si1 = nat(1, "G", "SI1"), h1 = nat(1, "H", "VS1"), hvs2 = nat(1, "H", "VS2"), i1 = nat(1, "I", "VS1");
const J1 = K.jump(0.9, 1), J15 = K.jump(1.4, 1.5);
const B3 = K.biggest(3000, "natural"), B5 = K.biggest(5000, "natural"), B10 = K.biggest(10000, "natural"), B5L = K.biggest(5000, "lab");

const TITLE = "Marquise Diamond Price Calculator: Marquise Cut Price Chart";
const DESC = `Marquise diamond price calculator and marquise cut price chart from ${K.ALL_N.toLocaleString("en-US")} real listings, 0.5 to 4 carats, with cut effects.`;
export const metadata: Metadata = {
  title: { absolute: TITLE }, description: DESC, alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESC, url: URL, type: "website", siteName: "Diamond Critics", images: [{ url: OG, width: 1500, height: 1000, alt: "Marquise diamond price calculator with real natural and lab-grown marquise prices" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

// a size question from Bing, answered from the model (every price links to matching stones)
const sizeFaq = (q: string, ct: number, tip: string, more?: { href: string; text: string }): Faq => {
  const n = nat(ct), l = lab(ct);
  return { q, a: `Roughly ${fmt(n.typical)} for natural G-VS1. Prices run ${fmt(n.low)} to ${fmt(n.high)}.${hasLab(ct) ? ` Lab-grown costs about ${fmt(l.typical)}.` : ""} ${tip}`,
    urls: [natUrl(ct), natUrl(ct), natUrl(ct), ...(hasLab(ct) ? [labUrl(ct)] : [])], ...(more ? { more } : {}) };
};
const FAQS: Faq[] = [
  { q: "What is the marquise diamond price per carat?", a: `About ${fmt(n1.typical)} per carat at 1 carat, natural G-VS1. At 2 carats it's about ${fmt(n2.typical / 2)} per carat, and at 3 carats about ${fmt(n3.typical / 3)}.`, urls: [natUrl(1), natUrl(2), natUrl(3)] },
  sizeFaq("How much is a 3 carat marquise diamond?", 3, "Few natural ones come this big, so prices spread wide.", { href: "/3-carat-marquise-diamond-price", text: "3 carat marquise price guide" }),
  sizeFaq("How much is a half carat marquise diamond?", 0.5, "It still looks long on the hand.", { href: "/0-5-carat-marquise-diamond-price", text: "0.5 carat marquise price guide" }),
  { q: "How much is a 1 carat marquise diamond worth?", a: `About ${fmt(n1.typical)} retail for a natural G-VS1. Most sell between ${fmt(n1.low)} and ${fmt(n1.high)}. Resale is much lower, often 30% to 50% of that.`, urls: [natUrl(1), natUrl(1), natUrl(1)], more: { href: "/1-carat-marquise-diamond-price", text: "1 carat marquise price guide" } },
  { q: "How much does a 2 carat marquise diamond cost?", a: `About ${fmt(n2.typical)} natural in G-VS1. Most sell between ${fmt(n2.low)} and ${fmt(n2.high)}. A lab-grown 2 carat costs about ${fmt(l2.typical)}.`, urls: [natUrl(2), natUrl(2), natUrl(2), labUrl(2)], more: { href: "/2-carat-marquise-diamond-price", text: "2 carat marquise price guide" } },
  { q: "Are marquise diamonds more expensive than round?", a: `Yes, in our data. A 1 carat G-VS1 marquise costs ${vsWord(n1.typical, sh("round").typical)} a round. ${TOP ? "It's the priciest of 10 shapes at that size." : ""}`, urls: [], more: { href: "/round-diamond-vs-marquise", text: "round vs marquise guide" } },
  { q: "Why are marquise diamonds so expensive?", a: "Few are cut now, so good ones are scarce. Cutting one also wastes rough, since the two points need extra care. Old stones get recut into ovals or rounds, which shrinks supply further." },
  { q: "Are marquise diamonds out of style?", a: "Not anymore. They peaked in the 1970s and 80s, then faded. Vintage and east-west settings brought them back. Scarce supply is one reason prices are high." },
  { q: "Are marquise diamonds worth anything?", a: `Yes. A natural 1 carat G-VS1 marquise sells for about ${fmt(n1.typical)}. Like any diamond, it resells for well under retail.`, urls: [natUrl(1)], more: { href: "/marquise-diamond-resale-value", text: "marquise resale value guide" } },
  { q: "What is the best ratio for a marquise diamond?", a: `1.85 to 2.10 is the classic shape. In our data, ratio moves the price only about ${Math.round(RATIO_MOVE * 100)}% from 1.75 to 2.30. So choose by look.`, more: { href: "/marquise-diamond-length-to-width-ratio", text: "marquise ratio guide" } },
  { q: "What depth and table are best for a marquise?", a: "Depth of 58% to 64% and a table of 53% to 63%. Table barely moves the price; depth moves it a little.", more: { href: "/marquise-cut-diamond-ideal-proportions", text: "marquise ideal proportions guide" } },
  { q: "What is the best cut for a marquise diamond?", a: `Very Good or Ideal, with a soft bow-tie. An Ideal 1 carat costs ${vsWord(cI.typical, cG.typical)} a Good one.`, urls: [], more: { href: "/marquise-diamond-bow-tie", text: "marquise bow-tie guide" } },
  { q: "What is the best color for a marquise diamond?", a: `G or H in white metal. The two points can hold color. H costs ${pctLess(h1.typical, n1.typical)}% less than G at 1 carat.`, urls: [], more: { href: "/marquise-diamond-color-guide", text: "marquise color guide" } },
  { q: "Is a marquise diamond hard to find?", a: `Harder than most shapes. We counted ${K.NAT_N.toLocaleString("en-US")} natural marquises for sale, against tens of thousands of rounds. Over 2 carats, the choice gets thin.` },
  { q: "How big is a $5,000 marquise diamond?", a: `About ${ctTxt(B5)} natural in G-VS1. Lab-grown, $5,000 buys about ${ctTxt(B5L)}.`, urls: [null], more: { href: "/marquise-engagement-ring-under-5000", text: "marquise rings under $5,000" } },
  { q: "How accurate is this marquise diamond price calculator?", a: `We tested it on ${K.ACC.tested.toLocaleString("en-US")} natural marquises it never saw. The typical miss was ${(K.ACC.medianError * 100).toFixed(1)}%. ${BEST_ACC ? " That's the tightest of any shape in our data." : ""}` },
];

const STEPS = [
  { name: "Choose natural or lab-grown", text: "Lab-grown marquises cost a small fraction of natural ones." },
  { name: "Enter the carat weight", text: "A marquise looks big for its weight, so you may need less." },
  { name: "Set color and clarity", text: "G-H and VS2 are the value picks. Keep flaws away from the points." },
  { name: "Pick the cut grade", text: "Better cuts show a softer bow-tie." },
  { name: "Add fluorescence and depth", text: "Open More details and copy them from the report." },
  { name: "Compare real marquises", text: "Open real marquise diamonds that match your pick." },
];
const schema = pageSchema({
  url: URL, title: TITLE, desc: DESC, feature: FEATURE, published: "2026-12-20", modified: NM.newestPriceDate, crumb: "Marquise Diamond Price Calculator",
  about: ["Marquise diamond price", "Marquise cut diamond price chart", "Marquise diamond price per carat", "Marquise vs round diamond price", "Marquise diamond ratio"],
  tool: { name: "Marquise Diamond Price Calculator", alternateName: ["Marquise Cut Diamond Price Calculator", "Marquise Diamond Price Per Carat Calculator", "Marquise Diamond Value Calculator"],
    description: `Free calculator that prices natural and lab-grown marquise diamonds from ${K.ALL_N.toLocaleString("en-US")} real listings, with cut grade, ratio, depth and fluorescence.`,
    featureList: ["Marquise cut price chart by carat", "Marquise price per carat", "Marquise vs round and oval", "Cut grade and fluorescence effects", "Real marquises near your pick"] },
  dataset: { name: "Marquise Diamond Retail Price Snapshot", description: `${K.NAT_N.toLocaleString("en-US")} natural and ${K.LAB_N.toLocaleString("en-US")} lab-grown marquise listings; ${K.ranges.n.toLocaleString("en-US")} natural marquises with ratio, depth, table and fluorescence.`,
    variables: ["carat weight", "color", "clarity", "cut", "length-to-width ratio", "depth %", "fluorescence", "price (USD)"] },
  faqs: FAQS, howTo: { name: "How to Price a Marquise Diamond", steps: STEPS },
});

const SIZES: { ct: number; slug: string; tip: string }[] = [
  { ct: 0.5, slug: "/0-5-carat-marquise-diamond-price", tip: "About 8 x 4 mm. It looks like a much bigger stone from the top." },
  { ct: 1, slug: "/1-carat-marquise-diamond-price", tip: "About 10 x 5 mm. Longer than any other 1 carat shape." },
  { ct: 1.5, slug: "/1-5-carat-marquise-diamond-price", tip: "About 11.5 x 5.8 mm. A bold length on the finger." },
  { ct: 2, slug: "/2-carat-marquise-diamond-price", tip: "About 12 x 6 mm. Few natural ones at this size." },
  { ct: 3, slug: "/3-carat-marquise-diamond-price", tip: "Rare. Expect a wide range between stones." },
];

export default function MarquiseDiamondPriceCalculatorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Hero crumb="Marquise Diamond Price Calculator" kicker={`${K.ALL_N.toLocaleString("en-US")} real marquise listings · Updated ${UPDATED}`} h1="Marquise Diamond Price Calculator" sub="Marquise cut price chart, natural and lab-grown">
        People call the marquise old-fashioned, yet it&apos;s one of the priciest shapes per carat. Find out what yours should cost, by carat, grades and cut.
      </Hero>
      <div style={{ background: "#f6f4ef" }}><DiamondCalculator fixedShape="marquise" /></div>

      <div style={{ background: "#fff", padding: "1rem 0 5rem" }}>
        <div style={prose}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/marquise-diamond-price-calculator.jpg" alt="Marquise diamond price calculator: a loose marquise cut diamond" width={1500} height={1000} loading="lazy" style={{ width: "100%", height: "auto", display: "block", marginBottom: "2.5rem" }} />

          <AnswerBox title="Marquise prices, quick">
            <li>Plan on about <P v={n1.typical} href={natUrl(1)} /> for a natural 1 carat G-VS1 marquise, {vsWord(n1.typical, sh("round").typical)} a round.</li>
            <li>{TOP ? "Marquise is the priciest of 10 shapes at 1 carat in our data." : "Marquise is one of the priciest shapes at 1 carat."}</li>
            <li>A 1 carat marquise faces up longer than any other 1 carat shape, about 10 mm.</li>
            <li>Lab-grown costs about <P v={l1.typical} href={labUrl(1)} /> at 1 carat.</li>
          </AnswerBox>

          <H2>Marquise Cut Diamond Price Chart</H2>
          <Para>Natural marquises in G color and VS1 clarity. Our <Go href="/marquise-cut-diamond">marquise cut diamond guide</Go> covers the shape, and the <Go href="/marquise-cut-diamond-size-chart">size chart</Go> shows each weight in millimeters.</Para>
          <Table head={["Carat", "Price", "Per carat", "Most sell for", "Lab-grown"]}
            rows={[0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4].map((ct) => { const n = nat(ct); return [`${ct} ct`, <P key="p" v={n.typical} href={natUrl(ct)} />, <P key="pc" v={n.typical / ct} href={natUrl(ct)} />, <span key="rg"><P v={n.low} href={natUrl(ct)} />–<P v={n.high} href={natUrl(ct)} /></span>, hasLab(ct) ? <P key="l" v={lab(ct).typical} href={labUrl(ct)} /> : "—"]; })} />
          <Verdict>The 2 carat marquise runs {(n2.typical / n1.typical).toFixed(1)} times the 1 carat price. Our size guides cover the in-between weights too: <Go href="/0-75-carat-marquise-diamond-price">0.75</Go>, <Go href="/1-25-carat-marquise-diamond-price">1.25</Go> and <Go href="/1-75-carat-marquise-diamond-price">1.75 carats</Go>.</Verdict>

          <H2>Marquise Cut Diamond Cost vs Round</H2>
          <Para>The marquise peaked in the 1970s and 80s. Since then, cutters make few new ones, and many old ones get recut. Less supply means higher prices, even with lower demand.</Para>
          <Table head={["Carat", "Marquise", "Round", "Marquise costs"]}
            rows={GAP.map(({ ct, m, r }) => [`${ct} ct`, <P key="m" v={m} href={natUrl(ct)} />, <P key="r" v={r} href={natUrl(ct, "G", "VS1", "round")} />, `${vsWord(m, r)} round`])} />
          <Verdict>{TOP ? "At 1 carat, marquise is the priciest shape we track." : "Marquise sits near the top of the price list."} The trade-off: it looks far bigger than a round of the same weight. Compare in <Go href="/round-diamond-vs-marquise">round vs marquise</Go>.</Verdict>
          <Quote>I&apos;m often asked if a marquise is a bargain because it&apos;s &ldquo;dated.&rdquo; It isn&apos;t. Good ones are scarce, and the price shows it.</Quote>

          <H2>How Much Is a Marquise Diamond by Carat?</H2>
          {SIZES.map(({ ct, slug, tip }) => { const n = nat(ct); return (
            <div key={ct}>
              <H3>{ct} Carat Marquise Diamond Price</H3>
              <Para>For {ct} carats of G-VS1 marquise, expect about <P v={n.typical} href={natUrl(ct)} />. Most fall between <P v={n.low} href={natUrl(ct)} /> and <P v={n.high} href={natUrl(ct)} />, roughly <P v={n.typical / ct} href={natUrl(ct)} /> a carat.{[1, 1.5, 2, 3].includes(ct) ? <> A {(ct - 0.1).toFixed(2)} carat marquise runs about <P v={nat(ct - 0.1).typical} href={natUrl(ct - 0.1)} />.</> : null}{hasLab(ct) ? <> Lab-grown costs about <P v={lab(ct).typical} href={labUrl(ct)} />.</> : null} {tip} <Go href={slug}>Read the {ct} carat guide.</Go></Para>
            </div>); })}

          <H2>How Much Is a Marquise Diamond Worth? Real Listings</H2>
          <Para>A natural 1 carat G-VS1 marquise sells for about <P v={n1.typical} href={natUrl(1)} /> at retail. At 2 carats, about <P v={n2.typical} href={natUrl(2)} />. Resale runs far lower, usually 30% to 50% of retail.</Para>
          <Table head={["Size", "Natural marquise", "Lab-grown marquise"]}
            rows={["0.5", "1", "1.5", "2", "3"].map((s) => [`${s} ct`, <Stone key="n" s={K.example("natural", s)} />, <Stone key="l" s={K.example("lab", s)} />])} />
          <Verdict>Verify any report at <Ext href="https://www.gia.edu/report-check-landing">GIA Report Check</Ext>, or <Ext href="https://www.igi.org/">IGI</Ext> for lab-grown. Read <Go href="/gia-certified-marquise-diamond">GIA certified marquise</Go> for what the report shows.</Verdict>

          <H2>Lab-Grown vs Natural Marquise: What You Save</H2>
          <Para>Every size and grade: <Go href="/diamond-prices/lab-grown/marquise">lab grown marquise diamond prices</Go>.</Para>
          <Table head={["Carat", "Lab-grown", "Natural", "Lab costs"]}
            rows={[1, 1.5, 2, 3].filter(hasLab).map((ct) => [`${ct} ct`, <P key="l" v={lab(ct).typical} href={labUrl(ct)} />, <P key="n" v={nat(ct).typical} href={natUrl(ct)} />, `${Math.round((lab(ct).typical / nat(ct).typical) * 1000) / 10}% of natural`])} />
          <Verdict>Lab-grown is where a big marquise gets affordable: $5,000 reaches {ctTxt(B5L)}. Lab prices here are from {LAB_UPDATED}. Read <Go href="/marquise-natural-vs-lab">natural vs lab marquise</Go> and the <Go href="/2-carat-lab-marquise-diamond">2 carat lab marquise</Go> guide.</Verdict>

          <H2>Marquise Diamond Value Per Carat vs Other Long Shapes</H2>
          <Para>A marquise costs more per carat, but it faces up longer. Here is what each long shape costs at 1 carat, G-VS1.</Para>
          <Table head={["Shape", "1 ct price", "Length face-up", "vs marquise"]}
            rows={([["marquise", "about 10 mm"], ["pear", "about 8 mm"], ["oval", "about 7.7 mm"], ["emerald", "about 7 mm"], ["round", "6.4 mm across"]] as const).map(([s, mm]) => [SHAPE_NAME[s], <P key="p" v={sh(s).typical} href={natUrl(1, "G", "VS1", s)} />, mm, s === "marquise" ? "—" : signed(sh(s).typical, n1.typical)])} />
          <Verdict>For pure length, a marquise wins: a 0.50 carat at <P v={n05.typical} href={natUrl(0.5)} /> looks long on the hand. For less money at 1 carat, an <Go href="/oval-vs-marquise-diamond">oval</Go> or <Go href="/pear-vs-marquise-diamond">pear</Go> comes close.</Verdict>

          <H2>Best Marquise Diamond Cut: The Bow-Tie Price</H2>
          <Para><strong>Our pick:</strong> Very Good or Ideal, with a soft bow-tie.</Para>
          <Table head={["Cut", "1 ct G-VS1", "vs Good", "What this means"]}
            rows={([["Good", cG], ["Very Good", cV], ["Ideal", cI]] as const).map(([c, e]) => [c, <P key="p" v={e.typical} href={natUrl(1, "G", "VS1", "marquise", c)} />, c === "Good" ? "—" : signed(e.typical, cG.typical),
              c === "Good" ? "Cheapest. Many show a dark bow-tie." : c === "Very Good" ? "Most common. Fine with a clean video." : "Softest bow-tie and best light."])} />
          <Verdict>Ideal costs {pctMore(cI.typical, cG.typical)}% more than Good at 1 carat. We&apos;d pay it on a marquise, where the bow-tie runs across the whole width. See the <Go href="/marquise-diamond-bow-tie">marquise bow-tie guide</Go>.</Verdict>

          <H2>Marquise Diamond Ratio and Price</H2>
          <Para><strong>Our pick:</strong> 1.85 to 2.10 for the classic look. Ratio barely changes the price.</Para>
          <Para>A marquise&apos;s ratio is its length over its width. Most marquises sit between {K.ranges.ratio?.[0]} and {K.ranges.ratio?.[2]}.</Para>
          <Table head={["Ratio", "1.5 ct G-VS1", "vs typical", "Look"]}
            rows={RATIOS.map((v) => [v.toFixed(2), <P key="p" v={rat(v).typical} href={natUrl(1.5, "G", "VS1", "marquise", undefined, { ratio: v })} />, signed(rat(v).typical, n15.typical),
              v < 1.85 ? "Short and wide." : v <= 2.1 ? "Classic marquise." : "Long and slim. Dramatic."])} />
          <Verdict>Ratio moves the price only about {Math.round(RATIO_MOVE * 100)}%. Pick the outline you love, then try it in an <Go href="/east-west-marquise-diamond-ring">east-west setting</Go> or a <Go href="/vintage-marquise-diamond-ring">vintage ring</Go>.</Verdict>

          <H2>Marquise Diamond Color and Clarity: Mind the Points</H2>
          <Table head={["Grade", "1 ct price", "vs G-VS1", "What this means"]}
            rows={([["G-VS1", n1], ["G-VS2", vs2], ["H-VS1", h1], ["H-VS2", hvs2], ["I-VS1", i1], ["G-SI1", si1]] as const).map(([g, e]) => [g, <P key="p" v={e.typical} href={natUrl(1, g.split("-")[0], g.split("-")[1])} />, g === "G-VS1" ? "—" : signed(e.typical, n1.typical),
              g === "G-VS1" ? "Our benchmark." : g === "G-VS2" ? "Clean to the eye in most marquises." : g === "H-VS1" ? "White in white gold." : g === "H-VS2" ? "Our value pick." : g === "I-VS1" ? "Warm points. Pretty in yellow gold." : "Check that no flaw sits near a point."])} />
          <Verdict>H-VS2 costs <P v={hvs2.typical} href={natUrl(1, "H", "VS2")} /> at 1 carat. Protect both points with V-prongs. More in our <Go href="/marquise-diamond-clarity-guide">marquise clarity guide</Go>.</Verdict>

          <H2>Marquise Diamond Fluorescence: A Smaller Discount</H2>
          <Table head={["Fluorescence", "Marquise (G)", "Round (G)"]}
            rows={["None", "Faint", "Medium", "Strong"].map((f) => [f, <P key="m" v={fl("marquise", f).typical} href={natUrl(1.5, "G", "VS1", "marquise", undefined, { fluor: f })} />, <P key="r" v={fl("round", f).typical} href={natUrl(1.5, "G", "VS1", "round", undefined, { fluor: f })} />])} />
          <Verdict>Strong glow takes {pctLess(fl("marquise", "Strong").typical, fl("marquise", "None").typical)}% off a G marquise, versus {pctLess(fl("round", "Strong").typical, fl("round", "None").typical)}% off a round. In J color it&apos;s only {pctLess(flu("J", "Strong").typical, flu("J", "None").typical)}%.</Verdict>

          <H2>Marquise Diamond Cost Per Carat: Buy Below the Steps</H2>
          <Table head={["Instead of", "Buy", "You save"]}
            rows={[J1, J15].map((j) => [<span key="b">{j.b} ct (<P v={j.pb} href={natUrl(j.b)} />)</span>, <>{j.a.toFixed(2)} ct at <P key="a" v={j.pa} href={natUrl(j.a)} /></>, j.thin ? `about ${pctLess(j.pa, j.pb)}% (few listings)` : `${pctLess(j.pa, j.pb)}%`])} />
          <Verdict>$3,000 buys about {ctTxt(B3)} natural, $5,000 about {ctTxt(B5)} and $10,000 about {ctTxt(B10)}. See real picks under <Go href="/marquise-engagement-ring-under-3000">$3,000</Go> and <Go href="/marquise-engagement-ring-under-5000">$5,000</Go>.</Verdict>

          <H2>Marquise Diamond Price Calculator Accuracy</H2>
          <Para>We tracked {K.NAT_N.toLocaleString("en-US")} natural and {K.LAB_N.toLocaleString("en-US")} lab-grown marquises in {UPDATED}. For {K.ranges.n.toLocaleString("en-US")} we have ratio, depth, table and fluorescence. Tested on {K.ACC.tested.toLocaleString("en-US")} unseen marquises, the typical miss was just {(K.ACC.medianError * 100).toFixed(1)}%.</Para>
          <Para>Not sure about the points? Try the <Go href="/oval-diamond-price-calculator">oval diamond price calculator</Go> for a softer long shape. For a teardrop, use the <Go href="/pear-diamond-price-calculator">pear diamond price calculator</Go>.</Para>

          <H2>Frequently Asked Questions</H2>
          <FaqList faqs={FAQS} />

          <H2>Expert Summary</H2>
          <Para><Go href="/about-farzana">Farzana Hasan, diamond expert</Go>, recommends an H-VS2 marquise with a Very Good or Ideal cut. Look for a soft bow-tie. A marquise looks big, so a smaller carat goes far. A natural 1 carat G-VS1 costs about <P v={n1.typical} href={natUrl(1)} />.</Para>

          <H2>See Also</H2>
          <ul style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, paddingLeft: "1.25rem" }}>
            <li><Go href="/how-to-buy-marquise-diamond">How to buy a marquise diamond</Go></li>
            <li><Go href="/best-marquise-engagement-ring">Best marquise engagement rings</Go></li>
            <li><Go href="/marquise-solitaire-engagement-ring">Marquise solitaire rings</Go></li>
            <li><Go href="/lab-grown-marquise-diamond">Lab grown marquise diamond</Go></li>
            <li><Go href="/marquise-cut-vs-emerald-cut-diamond">Marquise vs emerald cut</Go></li>
            <li><Go href="/princess-cut-vs-marquise-diamond">Princess cut vs marquise</Go></li>
            <li><Go href="/round-diamond-price-calculator">Round diamond price calculator</Go></li>
            <li><Go href="/calculators">All diamond and gemstone calculators</Go></li>
          </ul>
        </div>
      </div>
    </>
  );
}
