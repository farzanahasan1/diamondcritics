import type { Metadata } from "next";
import DiamondCalculator from "@/components/DiamondCalculator";
import { NM } from "@/lib/diamondPrice";
import { DM, shapeKit, shapesAt, fmt, pctLess, pctMore, vsWord, signed, ctTxt, SHAPE_NAME, UPDATED, LAB_UPDATED } from "@/lib/shapePageKit";
import { AnswerBox, Ext, FaqList, Go, H2, H3, Hero, P, Para, Quote, Stone, Table, Verdict, pageSchema, prose, type Faq } from "@/components/ShapePageUi";

// Cushion page. Its own story, from the cushion data: the outline (square vs elongated) moves a cushion's price more
// than any grade step, cushions are the cheapest shape, and two cushions with the same grades can differ widely in
// price. Two cushion types are priced: "Cushion Modified Brilliant" (most stones) and "Cushion Brilliant".
export const dynamic = "force-static";
const K = shapeKit("cushion");
const B = shapeKit("cushion-brilliant");
const { nat, lab, natUrl, labUrl, hasLab } = K;
const BRI = "cushion-brilliant";
const URL = "https://diamondcritics.com/cushion-cut-diamond-price-calculator";
const FEATURE = "https://diamondcritics.com/images/cushion-cut-diamond-price-calculator.jpg";
const OG = "https://diamondcritics.com/images/og/cushion-cut-diamond-price-calculator.jpg";
const NAT_N = K.NAT_N + B.NAT_N, LAB_N = K.LAB_N + B.LAB_N, ALL_N = NAT_N + LAB_N;
const ROUNDED = `${(Math.floor(ALL_N / 1000) * 1000).toLocaleString("en-US")}+`;

const n1 = nat(1), n15 = nat(1.5), n2 = nat(2), n3 = nat(3);
const l1 = lab(1), l2 = lab(2);
const b1 = nat(1, "G", "VS1", BRI), b2 = nat(2, "G", "VS1", BRI);
const r1 = nat(1, "G", "VS1", "round"), o1 = nat(1, "G", "VS1", "oval"), rad1 = nat(1, "G", "VS1", "radiant");
const RANK = shapesAt(1), CHEAPEST = RANK[0][0] === "cushion";
// ratio: square to elongated, priced like the calculator's More details (1.5 ct G-VS1 modified)
const rat = (v: number) => nat(1.5, "G", "VS1", "cushion", undefined, { ratio: v });
const RATIOS = [1.0, 1.05, 1.1, 1.15, 1.2, 1.3, 1.4, 1.5];
const sq = rat(1.0), el = rat(1.3);
const SQUARE_N = K.detailCount((r) => r[6] <= 1.05), ELONG_N = K.detailCount((r) => r[6] >= 1.15), DET_N = K.ranges.n;
// depth
const dep = (v: number) => nat(1.5, "G", "VS1", "cushion", undefined, { depth: v });
const RD = shapeKit("round").ranges; // round depth range, for the depth-vs-round comparison
const DEPTHS = [62, 64, 66, 68, 70, 72];
const dMid = dep(67), dDeep = dep(72);
// fluorescence, cushion vs round, 1.5 ct G-VS1
const fl = (sh: string, f: string) => nat(1.5, "G", "VS1", sh, undefined, { fluor: f });
const flCut = pctLess(fl("cushion", "Strong").typical, fl("cushion", "None").typical), flRound = pctLess(fl("round", "Strong").typical, fl("round", "None").typical);
// grades
const h1 = nat(1, "H", "VS1"), vs2 = nat(1, "G", "VS2"), hvs2 = nat(1, "H", "VS2"), si1 = nat(1, "G", "SI1"), i1 = nat(1, "I", "VS2");
const SPREAD = pctMore(n1.high, n1.low);
// which shape's estimates improved most with details (held-out test, 2 ct and up)
const GAIN = Object.entries(DM.accuracy.byShape).filter(([k]) => k.endsWith("2ct+")).map(([k, v]) => [k.split(" ")[0], v[1] - v[2]] as [string, number]).sort((a, b) => b[1] - a[1]);
const CUSHION_GAINS_MOST = GAIN[0]?.[0] === "cushion";
const JUMPS = [K.jump(0.9, 1), K.jump(1.4, 1.5), K.jump(1.9, 2)];
const B5 = K.biggest(5000, "natural"), B10 = K.biggest(10000, "natural"), B5L = K.biggest(5000, "lab");

const TITLE = "Cushion Cut Diamond Price Calculator: Square vs Elongated";
const DESC = `Square or elongated? Our cushion cut diamond price calculator prices both, plus modified vs brilliant, from ${ALL_N.toLocaleString("en-US")} listings.`;
export const metadata: Metadata = {
  title: { absolute: TITLE }, description: DESC, alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESC, url: URL, type: "website", siteName: "Diamond Critics", images: [{ url: OG, width: 1500, height: 1000, alt: "Cushion cut diamond price calculator with real natural and lab-grown cushion prices" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

// a size question from Bing, answered from the model (every price links to matching stones)
const sizeFaq = (q: string, ct: number, tip: string, more?: { href: string; text: string }): Faq => {
  const n = nat(ct), l = lab(ct);
  return { q, a: `Budget about ${fmt(n.typical)} for a natural G-VS1 cushion. Real ones run ${fmt(n.low)} to ${fmt(n.high)}.${hasLab(ct) ? ` A lab cushion costs about ${fmt(l.typical)}.` : ""} ${tip}`,
    urls: [natUrl(ct), natUrl(ct), natUrl(ct), ...(hasLab(ct) ? [labUrl(ct)] : [])], ...(more ? { more } : {}) };
};
const FAQS: Faq[] = [
  { q: "What is the cushion cut diamond price per carat?", a: `About ${fmt(n1.typical)} per carat at 1 carat, for a natural G-VS1 cushion modified. At 2 carats it's about ${fmt(n2.typical / 2)} per carat, and at 3 carats about ${fmt(n3.typical / 3)}.`, urls: [natUrl(1), natUrl(2), natUrl(3)] },
  sizeFaq("How much does a 1 carat cushion cut diamond cost?", 1, "An elongated one costs more than a square one.", { href: "/1-carat-cushion-cut-diamond-ring", text: "1 carat cushion ring guide" }),
  sizeFaq("How much is a 2 carat cushion cut diamond?", 2, "Check the face-up size, since cushions run deep.", { href: "/2-carat-cushion-cut-diamond-ring", text: "2 carat cushion ring guide" }),
  { q: "Are cushion cut diamonds cheaper than round?", a: `Yes. A natural 1 carat G-VS1 cushion modified costs about ${fmt(n1.typical)}. A round costs about ${fmt(r1.typical)}, so the cushion costs ${vsWord(n1.typical, r1.typical)} the round. A cushion brilliant is the exception: it costs ${vsWord(b1.typical, r1.typical)} the round.`, urls: [natUrl(1), natUrl(1, "G", "VS1", "round")], more: { href: "/cushion-cut-vs-round-diamond", text: "cushion vs round diamond guide" } },
  { q: "Is a cushion cut diamond cheaper than an oval?", a: `Yes. At 1 carat G-VS1, a cushion costs about ${fmt(n1.typical)} and an oval about ${fmt(o1.typical)}. That makes the cushion ${vsWord(n1.typical, o1.typical)} the oval.`, urls: [natUrl(1), natUrl(1, "G", "VS1", "oval")] },
  { q: "Why are cushion cut diamonds cheaper?", a: "A cushion keeps more of the rough crystal when it's cut, so less is wasted. Rounds and ovals are also in higher demand. Elongated cushions cost more." },
  { q: "Why are some cushion cut diamonds so expensive?", a: `Shape and type. An elongated cushion costs ${vsWord(el.typical, sq.typical)} a square one with the same grades. A cushion brilliant costs ${vsWord(b1.typical, n1.typical)} a modified one at 1 carat.`, urls: [] },
  { q: "What is the best cushion cut diamond shape?", a: `It depends on the look you want. Square cushions (ratio 1.00 to 1.05) cost least. Elongated ones (1.15 and up) look bigger on the finger and cost more. We like 1.05 to 1.15 for a soft square.`, more: { href: "/elongated-cushion-cut-diamond", text: "elongated cushion cut diamond guide" } },
  { q: "What is the difference between cushion modified brilliant and cushion brilliant?", a: `The facets under the table. A cushion brilliant shows big, chunky flashes. A modified one has extra facets that often look like crushed ice. At 1 carat G-VS1, a brilliant costs about ${fmt(b1.typical)} and a modified about ${fmt(n1.typical)}.`, urls: [natUrl(1, "G", "VS1", BRI), natUrl(1)], more: { href: "/old-mine-cushion-cut-diamond", text: "old mine cushion guide" } },
  { q: "What does crushed ice mean in a cushion diamond?", a: "It's a sparkle pattern of many tiny flashes, like broken glass. Many modified cushions have it. The grading report won't say, so judge the video." },
  { q: "Does fluorescence lower a cushion's price more than a round's?", a: `About the same. Strong fluorescence takes about ${flCut}% off a 1.5 carat G-VS1 cushion and ${flRound}% off a round. In I color and lower, blue glow can make a cushion look whiter.`, urls: [] },
  { q: "What depth is best for a cushion cut diamond?", a: `Under 70%. A 1.5 carat cushion at 72% depth costs about ${fmt(dDeep.typical)}, ${vsWord(dDeep.typical, dMid.typical)} one at 67%. Deep cushions hide weight underneath and look smaller.`, urls: [natUrl(1.5, "G", "VS1", "cushion", undefined, { depth: 72 }), natUrl(1.5, "G", "VS1", "cushion", undefined, { depth: 67 })] },
  { q: "Are cushion cut diamonds worth it?", a: `Yes, if you like the soft, vintage look. You get the most stone for the money of any shape. A natural 1 carat G-VS1 cushion costs about ${fmt(n1.typical)}.`, urls: [natUrl(1)] },
  { q: "Is a cushion cut diamond a good investment?", a: "No diamond is a good investment for most people. Most resell for 30% to 50% of retail. Buy a cushion because you love it, not to make money." },
  { q: "How big is a $5,000 cushion cut diamond?", a: `About ${ctTxt(B5)} natural in G-VS1. Lab-grown, $5,000 buys about ${ctTxt(B5L)}. A cushion gives you more carat per dollar than any other shape.`, urls: [null] },
  { q: "How much is a lab grown cushion cut diamond?", a: `About ${fmt(l1.typical)} for 1 carat G-VS1, and ${fmt(l2.typical)} for 2 carats. A natural 2 carat costs about ${fmt(n2.typical)}.`, urls: [labUrl(1), labUrl(2), natUrl(2)], more: { href: "/lab-grown-cushion-cut-diamond", text: "lab grown cushion cut diamond guide" } },
  { q: "How accurate is this cushion cut diamond price calculator?", a: `Less exact than for other shapes, and we'd rather say so. The typical miss was ${(K.ACC.medianError * 100).toFixed(1)}% on cushions it never saw. Enter the ratio and depth under "More details" and it gets much closer.` },
];

const STEPS = [
  { name: "Choose natural or lab-grown", text: "Lab-grown cushions cost a small fraction of natural ones." },
  { name: "Pick the cushion type", text: "Read the shape line on the report: cushion modified brilliant or cushion brilliant." },
  { name: "Enter carat, color and clarity", text: "G or H color and VS2 clarity are the value picks." },
  { name: "Enter the ratio", text: "Open More details. Square cushions cost less than elongated ones." },
  { name: "Add depth and fluorescence", text: "Copy them from the report for a tighter range." },
  { name: "Compare real cushions", text: "Check the price, then open real cushions that match." },
];
const schema = pageSchema({
  url: URL, title: TITLE, desc: DESC, feature: FEATURE, published: "2026-12-19", modified: NM.newestPriceDate, crumb: "Cushion Cut Diamond Price Calculator",
  about: ["Cushion cut diamond price", "Cushion cut diamond price per carat", "Elongated cushion cut diamond", "Cushion modified brilliant", "Cushion brilliant"],
  tool: { name: "Cushion Cut Diamond Price Calculator", alternateName: ["Cushion Diamond Price Calculator", "Cushion Cut Diamond Price Per Carat Calculator", "Cushion Diamond Value Calculator"],
    description: `Free calculator that prices natural and lab-grown cushion cut diamonds, modified or brilliant, from ${ALL_N.toLocaleString("en-US")} real listings, with ratio, depth and fluorescence.`,
    featureList: ["Cushion cut diamond price per carat", "Square vs elongated cushion prices", "Cushion modified brilliant vs cushion brilliant", "Depth and fluorescence effects", "Real cushions near your pick"] },
  dataset: { name: "Cushion Cut Diamond Retail Price Snapshot", description: `${NAT_N.toLocaleString("en-US")} natural and ${LAB_N.toLocaleString("en-US")} lab-grown cushion listings; ${DET_N.toLocaleString("en-US")} natural cushions with ratio, depth, table and fluorescence.`,
    variables: ["carat weight", "color", "clarity", "cushion type", "length-to-width ratio", "depth %", "fluorescence", "price (USD)"] },
  faqs: FAQS, howTo: { name: "How to Price a Cushion Cut Diamond", steps: STEPS },
});

const SIZES: { ct: number; slug: string; tip: string }[] = [
  { ct: 1, slug: "/1-carat-cushion-cut-diamond-ring", tip: "A square 1 carat cushion measures about 5.5 mm. It looks a little smaller than a 1 carat round." },
  { ct: 1.5, slug: "/1-5-carat-cushion-cut-diamond-ring", tip: "A popular ring size. Elongated stones look closer to 2 carats." },
  { ct: 2, slug: "/2-carat-cushion-cut-diamond-ring", tip: "About 7 to 7.5 mm square. Check the video for a dark center." },
  { ct: 2.5, slug: "/2-5-carat-cushion-cut-diamond-ring", tip: "A statement size where cushions still cost far less than rounds." },
  { ct: 3, slug: "/3-carat-cushion-cut-diamond-ring", tip: "Rare in natural. The spread between stones is wide, so compare many." },
];

export default function CushionCutDiamondPriceCalculatorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Hero crumb="Cushion Cut Diamond Price Calculator" kicker={`${ALL_N.toLocaleString("en-US")} real cushion listings · Updated ${UPDATED}`} h1="Cushion Cut Diamond Price Calculator" sub="Square or elongated, modified or brilliant">
        Two cushions with the same grades can differ by thousands. This calculator prices the cushion type, and its ratio and depth too. Built on {ROUNDED} real cushions.
      </Hero>
      <div style={{ background: "#f6f4ef" }}><DiamondCalculator fixedShape="cushion" /></div>

      <div style={{ background: "#fff", padding: "1rem 0 5rem" }}>
        <div style={prose}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/cushion-cut-diamond-price-calculator.jpg" alt="Cushion cut diamond price calculator: a loose cushion cut diamond" width={1500} height={1000} loading="lazy" style={{ width: "100%", height: "auto", display: "block", marginBottom: "2.5rem" }} />

          <AnswerBox title="Cushion prices in one look">
            <li>A 1 carat G-VS1 cushion modified sells for about <P v={n1.typical} href={natUrl(1)} />. That&apos;s {vsWord(n1.typical, r1.typical)} a round.</li>
            <li>{CHEAPEST ? "Cushion is the cheapest of 10 shapes at 1 carat." : "Cushion is one of the cheapest shapes at 1 carat."}</li>
            <li>Shape matters most: an elongated cushion costs {vsWord(el.typical, sq.typical)} a square one with the same grades.</li>
            <li>A cushion brilliant costs about <P v={b1.typical} href={natUrl(1, "G", "VS1", BRI)} /> at 1 carat, {vsWord(b1.typical, n1.typical)} a modified one.</li>
          <li>At 1.5 carats, a square cushion costs about <P v={sq.typical} href={natUrl(1.5, "G", "VS1", "cushion", undefined, { ratio: 1.0 })} />; an elongated one about <P v={el.typical} href={natUrl(1.5, "G", "VS1", "cushion", undefined, { ratio: 1.3 })} />.</li>
          <li>Lab-grown: about <P v={l1.typical} href={labUrl(1)} /> at 1 carat and <P v={l2.typical} href={labUrl(2)} /> at 2 carats.</li>
          </AnswerBox>

          <H2>Cushion Cut Diamond Price Per Carat</H2>
          <Para>Here is what natural cushion modified brilliants cost per carat, in G color and VS1 clarity. Start with our <Go href="/cushion-cut-diamond">cushion cut diamond guide</Go> if the shape is new to you.</Para>
          <Table head={["Carat", "Price", "Per carat", "Most sell for", "Lab-grown"]}
            rows={[0.5, 0.7, 0.9, 1, 1.5, 2, 2.5, 3, 4, 5].map((ct) => { const n = nat(ct); return [`${ct} ct`, <P key="p" v={n.typical} href={natUrl(ct)} />, <P key="pc" v={n.typical / ct} href={natUrl(ct)} />, <span key="rg"><P v={n.low} href={natUrl(ct)} />–<P v={n.high} href={natUrl(ct)} /></span>, hasLab(ct) ? <P key="l" v={lab(ct).typical} href={labUrl(ct)} /> : "—"]; })} />
          <Verdict>Look at how wide the ranges are. At 1 carat, the top of the range runs {SPREAD}% above the bottom. That gap mostly comes from shape and cut style, which the sections below price.</Verdict>

          <H2>Square vs Elongated Cushion: The Ratio Price Gap</H2>
          <Para>The ratio is length over width. A 1.00 cushion is square. At 1.15 and above, it reads as a rectangle with soft corners. Of the {DET_N.toLocaleString("en-US")} cushions we checked in detail, {SQUARE_N.toLocaleString("en-US")} were near square and {ELONG_N.toLocaleString("en-US")} were elongated.</Para>
          <Table head={["Ratio", "1.5 ct G-VS1", "vs typical", "What this means"]}
            rows={RATIOS.map((v) => { const e = rat(v); return [v.toFixed(2), <P key="p" v={e.typical} href={natUrl(1.5, "G", "VS1", "cushion", undefined, { ratio: v })} />, signed(e.typical, n15.typical),
              v <= 1.05 ? "Square. The best value cushion." : v <= 1.1 ? "Soft square. Hard to tell from square." : v <= 1.2 ? "Slightly long. A gentle rectangle." : "Elongated. Looks bigger and costs more."]; })} />
          <Verdict>An elongated cushion at 1.30 costs {vsWord(el.typical, sq.typical)} a square one. That&apos;s more than a full color grade. Love the long look? Price it in. Happy with square? It&apos;s the biggest saving in this shape. See <Go href="/square-cushion-cut-diamond">square cushions</Go> and <Go href="/elongated-cushion-cut-diamond-ring">elongated cushion rings</Go>.</Verdict>
          <Quote>When a client wants &ldquo;a cushion,&rdquo; I ask square or long first. That one answer moves the budget more than color does.</Quote>

          <H2>Cushion Modified Brilliant vs Cushion Brilliant</H2>
          <Para>Every cushion report names one of two types. The modified brilliant has extra facets under the table. Many look like crushed ice. The cushion brilliant shows bigger, chunkier flashes, and it&apos;s much rarer: {B.NAT_N.toLocaleString("en-US")} natural ones vs {K.NAT_N.toLocaleString("en-US")} modified.</Para>
          <Table head={["Carat", "Modified brilliant", "Cushion brilliant", "Gap"]}
            rows={[1, 1.5, 2, 3].map((ct) => { const m = nat(ct), b = nat(ct, "G", "VS1", BRI); return [`${ct} ct`, <P key="m" v={m.typical} href={natUrl(ct)} />, <P key="b" v={b.typical} href={natUrl(ct, "G", "VS1", BRI)} />, `brilliant ${signed(b.typical, m.typical)}`]; })} />
          <Verdict>A 2 carat cushion brilliant costs about <P v={b2.typical} href={natUrl(2, "G", "VS1", BRI)} />. Want chunky, antique-style flashes? That&apos;s the one to pay for. Read our <Go href="/old-mine-cushion-cut-diamond">old mine cushion guide</Go> and <Go href="/antique-cushion-cut-diamond-ring">antique cushion ring guide</Go>.</Verdict>

          <H2>Cushion Cut Diamond Cheaper Than Round: By How Much?</H2>
          <Para>At 1 carat G-VS1, a cushion costs {vsWord(n1.typical, r1.typical)} a round. At 2 carats it costs {vsWord(n2.typical, nat(2, "G", "VS1", "round").typical)} one, and at 3 carats {vsWord(n3.typical, nat(3, "G", "VS1", "round").typical)}.</Para>
          <Para>A cushion keeps more of the rough crystal when it&apos;s cut. Rounds and ovals are also in higher demand. Here is how cushion compares at 1 carat, G-VS1.</Para>
          <Table head={["Shape", "1 ct price", "vs cushion"]}
            rows={RANK.slice(0, 6).map(([sh, v]) => [SHAPE_NAME[sh], <P key="p" v={v} href={natUrl(1, "G", "VS1", sh)} />, sh === "cushion" ? "—" : signed(v, n1.typical)])} />
          <Verdict>A cushion costs {vsWord(n1.typical, r1.typical)} a round and {vsWord(n1.typical, rad1.typical)} a radiant. It&apos;s the shape to pick if you want the most carat for the money. Compare looks in <Go href="/cushion-cut-vs-round-diamond">cushion vs round</Go>, <Go href="/cushion-cut-vs-radiant-cut-diamond">cushion vs radiant</Go> and <Go href="/princess-cut-vs-cushion-cut-diamond">princess vs cushion</Go>.</Verdict>

          <H2>How Much Does a Cushion Cut Diamond Cost by Carat?</H2>
          {SIZES.map(({ ct, slug, tip }) => { const n = nat(ct); return (
            <div key={ct}>
              <H3>{ct} Carat Cushion Cut Diamond Price</H3>
              <Para>Budget about <P v={n.typical} href={natUrl(ct)} /> for a {ct} carat G-VS1 cushion modified. Real cushions run <P v={n.low} href={natUrl(ct)} /> to <P v={n.high} href={natUrl(ct)} />, about <P v={n.typical / ct} href={natUrl(ct)} /> per carat.{[1, 1.5, 2, 3].includes(ct) ? <> A {(ct - 0.1).toFixed(2)} carat runs about <P v={nat(ct - 0.1).typical} href={natUrl(ct - 0.1)} />.</> : null}{hasLab(ct) ? <> A lab cushion costs about <P v={lab(ct).typical} href={labUrl(ct)} />.</> : null} {tip} <Go href={slug}>See {ct} carat cushion rings.</Go></Para>
            </div>); })}

          <H2>Is a Cushion Cut Diamond Worth It? Real Listings</H2>
          <Para>Yes, if you want the most carat for the money. A natural 1 carat G-VS1 cushion sells for about <P v={n1.typical} href={natUrl(1)} />, {vsWord(n1.typical, r1.typical)} a round. Resale is another story: 30% to 50% of retail is typical. Here are real cushions near the typical price.</Para>
          <Table head={["Size", "Natural cushion", "Lab-grown cushion"]}
            rows={["1", "1.5", "2", "3"].map((s) => [`${s} ct`, <Stone key="n" s={K.example("natural", s)} />, <Stone key="l" s={K.example("lab", s)} />])} />
          <Verdict>Verify any report at <Ext href="https://www.gia.edu/report-check-landing">GIA Report Check</Ext>, or at <Ext href="https://www.igi.org/">IGI</Ext> for lab-grown. Shopping loose? Read <Go href="/loose-cushion-cut-diamond">loose cushion cut diamonds</Go>.</Verdict>

          <H2>Lab-Grown vs Natural Cushion: What You Save</H2>
          <Para>Every size and grade: <Go href="/diamond-prices/lab-grown/cushion">lab grown cushion cut diamond prices</Go>.</Para>
          <Table head={["Carat", "Lab-grown", "Natural", "Lab costs"]}
            rows={[1, 1.5, 2, 3].filter(hasLab).map((ct) => [`${ct} ct`, <P key="l" v={lab(ct).typical} href={labUrl(ct)} />, <P key="n" v={nat(ct).typical} href={natUrl(ct)} />, `${Math.round((lab(ct).typical / nat(ct).typical) * 1000) / 10}% of natural`])} />
          <Verdict>These lab prices, from {LAB_UPDATED}, keep sliding. A long lab cushion is an easy way to get a big look. See our <Go href="/elongated-cushion-cut-lab-grown-diamond">elongated lab cushion guide</Go>.</Verdict>

          <H2>Cushion Cut Diamond Depth vs Round</H2>
          <Para>Cushions are cut much deeper than rounds. Most cushions we checked sit at {K.ranges.depth?.[0]}–{K.ranges.depth?.[2]}% depth; most rounds sit at {RD.depth?.[0]}–{RD.depth?.[2]}%. So a 1 carat cushion faces up smaller than a 1 carat round.</Para>
          <Para>Cushions are often cut deep to save weight from the rough. Most we checked sit at {K.ranges.depth?.[0]}–{K.ranges.depth?.[2]}% depth. A deep cushion carries weight below the girdle, so it faces up small for its carat.</Para>
          <Table head={["Depth", "1.5 ct G-VS1", "vs typical", "What this means"]}
            rows={DEPTHS.map((v) => { const e = dep(v); return [`${v}%`, <P key="p" v={e.typical} href={natUrl(1.5, "G", "VS1", "cushion", undefined, { depth: v })} />, signed(e.typical, n15.typical),
              v < 64 ? "Shallow for a cushion. Faces up large." : v <= 68 ? "A good range. Bright and well spread." : v <= 70 ? "Common, but a bit deep." : "Deep. Looks smaller than its weight."]; })} />
          <Verdict>A 72% cushion costs {vsWord(dDeep.typical, dMid.typical)} a 67% one. Cushions run deeper than rounds, so judge them by face-up millimeters, not carats.</Verdict>

          <H2>Cushion Cut Diamond Fluorescence vs Round</H2>
          <Para>Fluorescence is a glow under UV light. The market discounts it on every shape. Here is how much, side by side at 1.5 carats, G-VS1.</Para>
          <Table head={["Fluorescence", "Cushion", "Round"]}
            rows={["None", "Faint", "Medium", "Strong"].map((f) => [f, <P key="c" v={fl("cushion", f).typical} href={natUrl(1.5, "G", "VS1", "cushion", undefined, { fluor: f })} />, <P key="r" v={fl("round", f).typical} href={natUrl(1.5, "G", "VS1", "round", undefined, { fluor: f })} />])} />
          <Verdict>Strong fluorescence takes {flCut}% off a cushion and {flRound}% off a round. In H to J color, it&apos;s a fair way to save. Just check the video for a milky look.</Verdict>

          <H2>Best Cushion Cut Diamond Color: Watch the Corners</H2>
          <Para><strong>Our pick:</strong> H or better in white metal. I or J in yellow or rose gold.</Para>
          <Para>A cushion&apos;s corners can gather a little body color. In white metal, stay at H or better. In yellow or rose gold, I or J looks fine.</Para>
          <Table head={["Grade", "1 ct price", "vs G-VS1", "What this means"]}
            rows={([["G-VS1", n1], ["G-VS2", vs2], ["H-VS1", h1], ["H-VS2", hvs2], ["I-VS2", i1], ["G-SI1", si1]] as const).map(([g, e]) => [g, <P key="p" v={e.typical} href={natUrl(1, g.split("-")[0], g.split("-")[1])} />, g === "G-VS1" ? "—" : signed(e.typical, n1.typical),
              g === "G-VS1" ? "Our benchmark." : g === "G-VS2" ? "Clean to the eye in most modified cushions." : g === "H-VS1" ? "Looks white in platinum." : g === "H-VS2" ? "The value sweet spot." : g === "I-VS2" ? "Warm corners. Great in yellow gold." : "Check the video. Chunky facets can show flaws."])} />
          <Verdict>H-VS2 costs <P v={hvs2.typical} href={natUrl(1, "H", "VS2")} /> at 1 carat. For a chunky cushion brilliant, stay at VS1, since big facets show more. See our <Go href="/vs2-cushion-diamond">VS2 cushion</Go> and <Go href="/vs1-cushion-diamond">VS1 cushion</Go> guides.</Verdict>

          <H2>Cushion Cut Diamond Cheapest Price: Buy Under the Size</H2>
          <Table head={["Instead of", "Buy", "You save"]}
            rows={JUMPS.map((j) => [<span key="b">{j.b} ct (<P v={j.pb} href={natUrl(j.b)} />)</span>, <>{j.a.toFixed(2)} ct at <P key="a" v={j.pa} href={natUrl(j.a)} /></>, j.thin ? `about ${pctLess(j.pa, j.pb)}% (few listings)` : `${pctLess(j.pa, j.pb)}%`])} />
          <Verdict>$5,000 buys about {ctTxt(B5)} natural. $10,000 buys about {ctTxt(B10)}. That&apos;s more size than any other shape at the same money.</Verdict>

          <H2>Cushion Cut Diamond Worth Calculator: Our Data</H2>
          <Para>{NAT_N.toLocaleString("en-US")} natural and {LAB_N.toLocaleString("en-US")} lab-grown cushions went into these prices, all checked in {UPDATED}. For {DET_N.toLocaleString("en-US")} of them we have ratio, depth and fluorescence too. Cushions vary more than other shapes, so their typical miss is higher: {(K.ACC.medianError * 100).toFixed(1)}%.</Para>
          <Para>Adding the ratio fixes much of that.{CUSHION_GAINS_MOST ? " In our held-out test, details cut the miss more for cushions than for any other shape." : " In our held-out test, details cut the cushion miss clearly."} Comparing a square step cut? Try the <Go href="/asscher-cut-diamond-price-calculator">asscher cut diamond price calculator</Go>. For a sparkly rectangle, use the <Go href="/radiant-cut-diamond-price-calculator">radiant cut diamond price calculator</Go>.</Para>

          <H2>Frequently Asked Questions</H2>
          <FaqList faqs={FAQS} />

          <H2>Expert Summary</H2>
          <Para><Go href="/about-farzana">Farzana Hasan, diamond expert</Go>, recommends an H-VS2 cushion modified with depth under 70%. Decide square or elongated first, since that sets the price. A 1.5 carat G-VS1 cushion modified runs about <P v={n15.typical} href={natUrl(1.5)} />.</Para>

          <H2>See Also</H2>
          <ul style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, paddingLeft: "1.25rem" }}>
            <li><Go href="/cushion-cut-diamond">Cushion cut diamond guide</Go></li>
            <li><Go href="/elongated-cushion-cut-diamond">Elongated cushion cut diamond</Go></li>
            <li><Go href="/square-cushion-cut-diamond">Square cushion cut diamond</Go></li>
            <li><Go href="/cushion-cut-diamond-engagement-ring">Cushion cut engagement rings</Go></li>
            <li><Go href="/lab-grown-cushion-cut-diamond">Lab grown cushion cut diamond</Go></li>
            <li><Go href="/cushion-cut-vs-emerald-cut-diamond">Cushion vs emerald cut</Go></li>
            <li><Go href="/round-diamond-price-calculator">Round diamond price calculator</Go></li>
            <li><Go href="/calculators">All diamond and gemstone calculators</Go></li>
          </ul>
        </div>
      </div>
    </>
  );
}
