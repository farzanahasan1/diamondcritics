import type { Metadata } from "next";
import DiamondCalculator from "@/components/DiamondCalculator";
import { NM } from "@/lib/diamondPrice";
import { shapeKit, shapesAt, fmt, pctLess, vsWord, signed, ctTxt, SHAPE_NAME, UPDATED, LAB_UPDATED } from "@/lib/shapePageKit";
import { AnswerBox, Ext, FaqList, Go, H2, H3, Hero, P, Para, Quote, Stone, Table, Verdict, pageSchema, prose, type Faq } from "@/components/ShapePageUi";

// Princess page. Its own story, from the princess data: a princess keeps a steady discount to a round at every size,
// its price falls hardest just under 1 carat, and depth and table (a deep, heavy princess looks small) move it most.
export const dynamic = "force-static";
const K = shapeKit("princess");
const { nat, lab, natUrl, labUrl, hasLab } = K;
const URL = "https://diamondcritics.com/princess-cut-diamond-price-calculator";
const FEATURE = "https://diamondcritics.com/images/princess-cut-diamond-price-calculator.jpg";
const OG = "https://diamondcritics.com/images/og/princess-cut-diamond-price-calculator.jpg";

const n1 = nat(1), n15 = nat(1.5), n2 = nat(2), n3 = nat(3);
const l1 = lab(1), l2 = lab(2);
const rnd = (ct: number) => nat(ct, "G", "VS1", "round");
const GAP = [0.5, 1, 1.5, 2, 3].map((ct) => ({ ct, p: nat(ct).typical, r: rnd(ct).typical }));
const RANK = shapesAt(1), POS = RANK.findIndex(([s]) => s === "princess") + 1; // 1 = cheapest
const ORD = ["", "cheapest", "second cheapest", "third cheapest", "fourth cheapest", "fifth cheapest"];
// depth, table, ratio, fluorescence at 1.5 ct G-VS1, priced like the calculator's More details
const dep = (v: number) => nat(1.5, "G", "VS1", "princess", undefined, { depth: v });
const tab = (v: number) => nat(1.5, "G", "VS1", "princess", undefined, { table: v });
const rat = (v: number) => nat(1.5, "G", "VS1", "princess", undefined, { ratio: v });
const DEPTHS = [66, 68, 70, 72, 74, 76, 78];
const TABLES = [64, 67, 70, 72, 75, 78];
const dShallow = dep(68), dDeep = dep(77);
const flu = (c: string, f: string) => nat(1.5, c, "VS1", "princess", undefined, { fluor: f });
const fr = (sh: string, f: string) => nat(1.5, "G", "VS1", sh, undefined, { fluor: f });
// grades
const vs2 = nat(1, "G", "VS2"), si1 = nat(1, "G", "SI1"), h1 = nat(1, "H", "VS1"), hvs2 = nat(1, "H", "VS2"), d1 = nat(1, "D", "VS1"), d2 = nat(2, "D", "VS1");
const J1 = K.jump(0.9, 1), J15 = K.jump(1.4, 1.5), J2 = K.jump(1.9, 2);
const B3 = K.biggest(3000, "natural"), B5 = K.biggest(5000, "natural"), B10 = K.biggest(10000, "natural"), B5L = K.biggest(5000, "lab");

const TITLE = "Princess Cut Diamond Price Calculator & Price Per Carat";
const DESC = `Princess cut diamond price calculator with price per carat from ${K.ALL_N.toLocaleString("en-US")} real listings, 0.5 to 3 carats, and how depth moves price.`;
export const metadata: Metadata = {
  title: { absolute: TITLE }, description: DESC, alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESC, url: URL, type: "website", siteName: "Diamond Critics", images: [{ url: OG, width: 1500, height: 1000, alt: "Princess cut diamond price calculator with real natural and lab-grown princess cut prices" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

// a size question from Bing, answered from the model (every price links to matching stones)
const sizeFaq = (q: string, ct: number, tip: string, more?: { href: string; text: string }): Faq => {
  const n = nat(ct), l = lab(ct);
  return { q, a: `Plan on about ${fmt(n.typical)} for a natural G-VS1. Most cost ${fmt(n.low)} to ${fmt(n.high)}.${hasLab(ct) ? ` Lab-grown is about ${fmt(l.typical)}.` : ""} ${tip}`,
    urls: [natUrl(ct), natUrl(ct), natUrl(ct), ...(hasLab(ct) ? [labUrl(ct)] : [])], ...(more ? { more } : {}) };
};
const FAQS: Faq[] = [
  { q: "What is the princess cut diamond price per carat?", a: `About ${fmt(n1.typical)} per carat at 1 carat, natural G-VS1. At 2 carats it's about ${fmt(n2.typical / 2)} per carat, and at 3 carats about ${fmt(n3.typical / 3)}.`, urls: [natUrl(1), natUrl(2), natUrl(3)], more: { href: "/princess-cut-diamond-price-per-carat", text: "princess cut price per carat guide" } },
  sizeFaq("How much does a 1 carat princess cut diamond cost?", 1, "A 0.90 carat saves the most in this shape.", { href: "/1-carat-princess-cut-diamond-price", text: "1 carat princess cut price guide" }),
  sizeFaq("How much is a 2 carat princess cut diamond?", 2, "Protect the corners with V-prongs.", { href: "/2-carat-princess-cut-diamond-price", text: "2 carat princess cut price guide" }),
  { q: "Is a princess cut diamond cheaper than a round?", a: `Yes, at every size. A 1 carat G-VS1 princess costs ${vsWord(n1.typical, rnd(1).typical)} a round. At 2 carats it costs ${vsWord(n2.typical, rnd(2).typical)} one.`, urls: [], more: { href: "/princess-cut-vs-round-diamond", text: "princess cut vs round guide" } },
  { q: "Is a princess cut cheaper than an oval?", a: `Yes. At 1 carat G-VS1, a princess costs about ${fmt(n1.typical)} and an oval about ${fmt(nat(1, "G", "VS1", "oval").typical)}.`, urls: [natUrl(1), natUrl(1, "G", "VS1", "oval")], more: { href: "/princess-cut-vs-oval-diamond", text: "princess cut vs oval guide" } },
  { q: "Why are princess cut diamonds cheaper?", a: "A princess can keep up to about 80% of the rough crystal. A round keeps closer to half. Less waste means a lower price. Demand also shifted to ovals and rounds." },
  { q: "How does a 2 carat princess cut compare to a round?", a: `A 2 carat G-VS1 princess costs about ${fmt(n2.typical)}. A round costs about ${fmt(rnd(2).typical)}. The princess measures about 7 mm a side, a little smaller across than a 2 carat round.`, urls: [natUrl(2), natUrl(2, "G", "VS1", "round")] },
  { q: "Are princess cut diamonds out of style?", a: "No. They peaked in the 2000s and ovals took the spotlight, but princess cuts still sell steadily. That lower demand is part of why they cost less now." },
  { q: "What depth is best for a princess cut diamond?", a: `68% to 74%. A deep princess holds weight underneath and looks small. A 1.5 carat at 77% depth costs ${vsWord(dDeep.typical, dShallow.typical)} one at 68%.`, urls: [], more: { href: "/princess-cut-diamond-ideal-proportions", text: "princess cut ideal proportions guide" } },
  { q: "Does fluorescence lower a princess cut's price more than a round's?", a: `Less. Strong fluorescence takes about ${pctLess(fr("princess", "Strong").typical, fr("princess", "None").typical)}% off a 1.5 carat G princess, and ${pctLess(fr("round", "Strong").typical, fr("round", "None").typical)}% off a round.`, more: { href: "/princess-cut-diamond-fluorescence", text: "princess cut fluorescence guide" } },
  { q: "What is the best color for a princess cut diamond?", a: `G or H. The corners can show a little color. H costs ${pctLess(h1.typical, n1.typical)}% less than G at 1 carat and looks white once set.`, urls: [], more: { href: "/princess-cut-diamond-color-guide", text: "princess cut color guide" } },
  { q: "Is VS2 good for a princess cut diamond?", a: `Yes, and it saves a lot here. A 1 carat G-VS2 princess costs ${pctLess(vs2.typical, n1.typical)}% less than VS1. The brilliant facets hide small marks well.`, urls: [], more: { href: "/princess-cut-diamond-vs1-vs-vs2", text: "princess cut VS1 vs VS2 guide" } },
  { q: "Are princess cut diamonds worth it?", a: "Yes, if you want a crisp square with lots of sparkle for less than a round. Protect the four corners with prongs, since they can chip." },
  { q: "How big is a $5,000 princess cut diamond?", a: `About ${ctTxt(B5)} natural in G-VS1. Lab-grown, $5,000 buys about ${ctTxt(B5L)}.`, urls: [null], more: { href: "/princess-cut-diamond-under-5000", text: "princess cut diamonds under $5,000" } },
  { q: "How accurate is this princess cut diamond price calculator?", a: `We tested it on ${K.ACC.tested.toLocaleString("en-US")} natural princess cuts it never saw. The typical miss was ${(K.ACC.medianError * 100).toFixed(1)}%. Add depth and table under "More details" for a tighter range.` },
];

const STEPS = [
  { name: "Choose natural or lab-grown", text: "Lab-grown princess cuts cost a small fraction of natural ones." },
  { name: "Enter the carat weight", text: "Try 0.90 to 0.99 carat for the biggest saving." },
  { name: "Set color and clarity", text: "H color and VS2 clarity are the value sweet spot." },
  { name: "Add depth and table", text: "Open More details. Deep princess cuts cost less and look smaller." },
  { name: "Add fluorescence", text: "Copy it from the report. Strong glow lowers the price." },
  { name: "Compare real stones", text: "Check the price, then open princess cuts that match." },
];
const schema = pageSchema({
  url: URL, title: TITLE, desc: DESC, feature: FEATURE, published: "2026-12-20", modified: NM.newestPriceDate, crumb: "Princess Cut Diamond Price Calculator",
  about: ["Princess cut diamond price", "Princess cut diamond price per carat", "Princess cut vs round diamond price", "Princess cut diamond depth", "Lab grown princess cut diamond price"],
  tool: { name: "Princess Cut Diamond Price Calculator", alternateName: ["Princess Diamond Price Calculator", "Princess Cut Diamond Price Per Carat Calculator", "Princess Cut Diamond Value Calculator"],
    description: `Free calculator that prices natural and lab-grown princess cut diamonds from ${K.ALL_N.toLocaleString("en-US")} real listings, with depth, table, ratio and fluorescence.`,
    featureList: ["Princess cut price per carat", "0.5 to 3 carat princess prices", "Princess vs round by size", "Depth, table and fluorescence effects", "Real princess cuts near your pick"] },
  dataset: { name: "Princess Cut Diamond Retail Price Snapshot", description: `${K.NAT_N.toLocaleString("en-US")} natural and ${K.LAB_N.toLocaleString("en-US")} lab-grown princess cut listings; ${K.ranges.n.toLocaleString("en-US")} natural princess cuts with depth, table, ratio and fluorescence.`,
    variables: ["carat weight", "color", "clarity", "depth %", "table %", "length-to-width ratio", "fluorescence", "price (USD)"] },
  faqs: FAQS, howTo: { name: "How to Price a Princess Cut Diamond", steps: STEPS },
});

const SIZES: { ct: number; slug: string; tip: string }[] = [
  { ct: 0.5, slug: "/0-5-carat-princess-cut-diamond-price", tip: "About 4.4 mm a side. A favorite for studs and petite rings." },
  { ct: 1, slug: "/1-carat-princess-cut-diamond-price", tip: "About 5.5 mm a side. It looks a little smaller than a 1 carat round." },
  { ct: 1.5, slug: "/1-5-carat-princess-cut-diamond-price", tip: "About 6.3 mm a side. A sharp, modern center stone." },
  { ct: 2, slug: "/2-carat-princess-cut-diamond-price", tip: "About 7 mm a side. Check the corners are protected by prongs." },
  { ct: 3, slug: "/3-carat-princess-cut-diamond-price", tip: "About 8 mm a side. A big square that costs far less than a round." },
];

export default function PrincessCutDiamondPriceCalculatorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Hero crumb="Princess Cut Diamond Price Calculator" kicker={`${K.ALL_N.toLocaleString("en-US")} real princess cut listings · Updated ${UPDATED}`} h1="Princess Cut Diamond Price Calculator" sub="Princess cut diamond price per carat, by size and depth">
        A princess cut gives you a sharp square with round-like sparkle, for much less money. Price yours by carat, color and clarity. Then add depth and table from the report.
      </Hero>
      <div style={{ background: "#f6f4ef" }}><DiamondCalculator fixedShape="princess" /></div>

      <div style={{ background: "#fff", padding: "1rem 0 5rem" }}>
        <div style={prose}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/princess-cut-diamond-price-calculator.jpg" alt="Princess cut diamond price calculator: a loose princess cut diamond" width={1500} height={1000} loading="lazy" style={{ width: "100%", height: "auto", display: "block", marginBottom: "2.5rem" }} />

          <AnswerBox title="Princess cut prices, fast">
            <li>You can buy a natural 1 carat G-VS1 princess for about <P v={n1.typical} href={natUrl(1)} />, {vsWord(n1.typical, rnd(1).typical)} a round.</li>
            <li>Princess is the {ORD[POS] ?? `number ${POS} cheapest`} of 10 shapes at 1 carat.</li>
            <li>A 0.90 carat costs {pctLess(J1.pa, J1.pb)}% less than a 1 carat. It&apos;s one of the steepest drops in any shape.</li>
            <li>A deep princess costs less and looks smaller. Stay between 68% and 74% depth.</li>
          </AnswerBox>

          <H2>Princess Cut Diamond Price Per Carat</H2>
          <Para>Natural princess cuts in G color and VS1 clarity. Our <Go href="/princess-cut-diamond">princess cut diamond guide</Go> explains the shape, and the <Go href="/princess-cut-diamond-price-per-carat">price per carat guide</Go> goes deeper.</Para>
          <Table head={["Carat", "Price", "Per carat", "Most sell for", "Lab-grown"]}
            rows={[0.5, 0.75, 0.9, 1, 1.5, 2, 2.5, 3, 4].map((ct) => { const n = nat(ct); return [`${ct} ct`, <P key="p" v={n.typical} href={natUrl(ct)} />, <P key="pc" v={n.typical / ct} href={natUrl(ct)} />, <span key="rg"><P v={n.low} href={natUrl(ct)} />–<P v={n.high} href={natUrl(ct)} /></span>, hasLab(ct) ? <P key="l" v={lab(ct).typical} href={labUrl(ct)} /> : "—"]; })} />
          <Verdict>Look at 0.9 vs 1 carat: the per-carat price jumps hard at the line. A princess just under 1 carat is the best buy in this shape.</Verdict>

          <H2>Princess Cut Diamond Cheaper Than Round at Every Size</H2>
          <Para>Some shapes only save money at small sizes. A princess keeps its discount as it grows. Cutting one wastes less of the rough crystal than cutting a round.</Para>
          <Table head={["Carat", "Princess", "Round", "Princess costs"]}
            rows={GAP.map(({ ct, p, r }) => [`${ct} ct`, <P key="p" v={p} href={natUrl(ct)} />, <P key="r" v={r} href={natUrl(ct, "G", "VS1", "round")} />, `${vsWord(p, r)} round`])} />
          <Verdict>At 2 carats a princess costs {vsWord(n2.typical, rnd(2).typical)} a round. It faces up a little smaller, about 7 mm a side versus 8.1 mm across. See <Go href="/princess-cut-vs-round-diamond">princess vs round</Go> and our <Go href="/princess-cut-diamond-face-up-size-guide">face-up size guide</Go>.</Verdict>
          <Quote>A client once wanted a big look on a small budget. I showed a princess first. The saving holds at every size.</Quote>

          <H2>How Much Is a Princess Cut Diamond Worth by Size?</H2>
          {SIZES.map(({ ct, slug, tip }) => { const n = nat(ct); return (
            <div key={ct}>
              <H3>{ct} Carat Princess Cut Diamond Price</H3>
              <Para>Plan on about <P v={n.typical} href={natUrl(ct)} /> for a {ct} carat G-VS1 princess. Most cost <P v={n.low} href={natUrl(ct)} /> to <P v={n.high} href={natUrl(ct)} />, or <P v={n.typical / ct} href={natUrl(ct)} /> per carat.{[1, 1.5, 2, 3].includes(ct) ? <> Step down to {(ct - 0.1).toFixed(2)} carats for about <P v={nat(ct - 0.1).typical} href={natUrl(ct - 0.1)} />.</> : null}{hasLab(ct) ? <> Lab-grown is about <P v={lab(ct).typical} href={labUrl(ct)} />.</> : null} {tip} <Go href={slug}>Read the {ct} carat guide.</Go></Para>
            </div>); })}

          <H2>Princess Cut Diamond Price Today: Real Listings</H2>
          <Para>A natural 1 carat G-VS1 princess sells today for about <P v={n1.typical} href={natUrl(1)} />. Double the weight and it&apos;s about <P v={n2.typical} href={natUrl(2)} />. A resale offer usually lands at 30% to 50% of retail.</Para>
          <Table head={["Size", "Natural princess", "Lab-grown princess"]}
            rows={["0.5", "1", "1.5", "2", "3"].map((s) => [`${s} ct`, <Stone key="n" s={K.example("natural", s)} />, <Stone key="l" s={K.example("lab", s)} />])} />
          <Verdict>Verify every report at <Ext href="https://www.gia.edu/report-check-landing">GIA Report Check</Ext>, or <Ext href="https://www.igi.org/">IGI</Ext> for lab-grown. See <Go href="/princess-cut-diamond-gia-vs-igi">GIA vs IGI princess cuts</Go>.</Verdict>

          <H2>Lab-Grown vs Natural Princess Cut: What You Save</H2>
          <Para>Every size and grade: <Go href="/diamond-prices/lab-grown/princess">lab grown princess cut diamond prices</Go>.</Para>
          <Table head={["Carat", "Lab-grown", "Natural", "Lab costs"]}
            rows={[1, 1.5, 2, 3].filter(hasLab).map((ct) => [`${ct} ct`, <P key="l" v={lab(ct).typical} href={labUrl(ct)} />, <P key="n" v={nat(ct).typical} href={natUrl(ct)} />, `${Math.round((lab(ct).typical / nat(ct).typical) * 1000) / 10}% of natural`])} />
          <Verdict>Lab-grown 2 carat princess cuts sell near <P v={l2.typical} href={labUrl(2)} />. Prices for lab stones are from {LAB_UPDATED}. Read <Go href="/princess-cut-diamond-natural-vs-lab">natural vs lab princess cuts</Go> before you decide.</Verdict>

          <H2>Princess Cut Diamond Cheapest Price: The 0.90 Carat</H2>
          <Table head={["Instead of", "Buy", "You save", "Width lost"]}
            rows={[J1, J15, J2].map((j) => [<span key="b">{j.b} ct (<P v={j.pb} href={natUrl(j.b)} />)</span>, <>{j.a.toFixed(2)} ct at <P key="a" v={j.pa} href={natUrl(j.a)} /></>, j.thin ? `about ${pctLess(j.pa, j.pb)}% (few listings)` : `${pctLess(j.pa, j.pb)}%`, `${(100 * (1 - Math.cbrt(j.a / j.b))).toFixed(1)}%`])} />
          <Verdict>A 0.90 carat princess saves {pctLess(J1.pa, J1.pb)}% for a stone about {(100 * (1 - Math.cbrt(0.9))).toFixed(1)}% narrower. No one can see that on a hand. $3,000 buys about {ctTxt(B3)}; $5,000 buys about {ctTxt(B5)}; $10,000 about {ctTxt(B10)}.</Verdict>

          <H2>Princess Cut Diamond Depth: Why Heavy Stones Look Small</H2>
          <Para>Princess cuts are cut deep to keep weight from the rough. Most we checked sit at {K.ranges.depth?.[0]}–{K.ranges.depth?.[2]}% depth. The deeper the stone, the more weight hides below, where you can&apos;t see it.</Para>
          <Table head={["Depth", "1.5 ct G-VS1", "vs typical", "What this means"]}
            rows={DEPTHS.map((v) => { const e = dep(v); return [`${v}%`, <P key="p" v={e.typical} href={natUrl(1.5, "G", "VS1", "princess", undefined, { depth: v })} />, signed(e.typical, n15.typical),
              v < 68 ? "Shallow. Faces up large, but may lose sparkle." : v <= 74 ? "Our range. Good size and sparkle." : v <= 76 ? "Deep. Smaller face-up." : "Very deep. You pay for hidden weight."]; })} />
          <Verdict>A 77% princess costs {vsWord(dDeep.typical, dShallow.typical)} a 68% one. That&apos;s fair, since it looks smaller. Read our <Go href="/princess-cut-diamond-ideal-proportions">princess ideal proportions</Go> guide before you choose.</Verdict>

          <H2>Princess Cut Diamond Table Size and Price</H2>
          <Para>Table is the top facet&apos;s width as a share of the stone&apos;s. Most princess cuts sit at {K.ranges.table?.[0]}–{K.ranges.table?.[2]}%.</Para>
          <Table head={["Table", "1.5 ct G-VS1", "vs typical"]}
            rows={TABLES.map((v) => [`${v}%`, <P key="p" v={tab(v).typical} href={natUrl(1.5, "G", "VS1", "princess", undefined, { table: v })} />, signed(tab(v).typical, n15.typical)])} />
          <Verdict>Smaller tables sell for a little more; very large ones for less. A 67% to 75% table balances brightness and fire. Our <Go href="/princess-cut-diamond-cut-quality-guide">cut quality guide</Go> shows the difference.</Verdict>

          <H2>Best Princess Cut Diamond Shape: Square or Long?</H2>
          <Para><strong>Our pick:</strong> A true square, ratio 1.00 to 1.03.</Para>
          <Para>Most princess cuts are square, ratio 1.00 to 1.03. A few run longer.</Para>
          <Table head={["Ratio", "1.5 ct G-VS1", "vs typical"]}
            rows={[1.0, 1.02, 1.04, 1.07].map((v) => [v.toFixed(2), <P key="p" v={rat(v).typical} href={natUrl(1.5, "G", "VS1", "princess", undefined, { ratio: v })} />, signed(rat(v).typical, n15.typical)])} />
          <Verdict>A slightly long princess sells for a bit more. If you want a square, aim for 1.00 to 1.03. More in our <Go href="/princess-cut-diamond-length-to-width-ratio">princess ratio guide</Go>.</Verdict>

          <H2>Princess Cut Diamond Clarity: Where VS2 Saves the Most</H2>
          <Para>A princess has brilliant facets, so its sparkle hides small marks. That makes VS2 a bigger bargain here than in most shapes.</Para>
          <Table head={["Grade", "1 ct price", "vs G-VS1", "What this means"]}
            rows={([["D-VS1", d1], ["G-VS1", n1], ["G-VS2", vs2], ["H-VS1", h1], ["H-VS2", hvs2], ["G-SI1", si1]] as const).map(([g, e]) => [g, <P key="p" v={e.typical} href={natUrl(1, g.split("-")[0], g.split("-")[1])} />, g === "G-VS1" ? "—" : signed(e.typical, n1.typical),
              g === "D-VS1" ? "Top color for little extra at 1 carat." : g === "G-VS1" ? "Our benchmark." : g === "G-VS2" ? "A big saving. Looks the same." : g === "H-VS1" ? "White once set." : g === "H-VS2" ? "Our value pick." : "Check the corners. Flaws there can chip."])} />
          <Verdict>VS2 saves {pctLess(vs2.typical, n1.typical)}% over VS1 at 1 carat. D color costs {vsWord(d1.typical, n1.typical)} G at 1 carat. At 2 carats it costs {vsWord(d2.typical, n2.typical)} G. See <Go href="/princess-cut-diamond-vs1-vs-vs2">VS1 vs VS2</Go> and the <Go href="/princess-cut-diamond-si1-clarity">SI1 princess guide</Go>.</Verdict>

          <H2>Princess Cut Diamond Fluorescence vs Round</H2>
          <Table head={["Fluorescence", "Princess (G)", "Round (G)"]}
            rows={["None", "Faint", "Medium", "Strong"].map((f) => [f, <P key="p" v={fr("princess", f).typical} href={natUrl(1.5, "G", "VS1", "princess", undefined, { fluor: f })} />, <P key="r" v={fr("round", f).typical} href={natUrl(1.5, "G", "VS1", "round", undefined, { fluor: f })} />])} />
          <Verdict>Strong glow takes {pctLess(fr("princess", "Strong").typical, fr("princess", "None").typical)}% off a princess and {pctLess(fr("round", "Strong").typical, fr("round", "None").typical)}% off a round. In J color it&apos;s only {pctLess(flu("J", "Strong").typical, flu("J", "None").typical)}%. Our <Go href="/princess-cut-diamond-fluorescence">princess fluorescence guide</Go> has photos.</Verdict>

          <H2>Is a Princess Cut More Expensive Than Other Shapes?</H2>
          <Para>No. At 1 carat G-VS1, princess is the {ORD[POS] ?? `number ${POS} cheapest`} of 10 shapes, at about <P v={n1.typical} href={natUrl(1)} />.</Para>
          <Table head={["Shape", "1 ct G-VS1", "vs princess"]}
            rows={RANK.slice(0, 6).map(([sh, v]) => [SHAPE_NAME[sh], <P key="p" v={v} href={natUrl(1, "G", "VS1", sh)} />, sh === "princess" ? "—" : signed(v, n1.typical)])} />
          <Verdict>Only a few shapes cost less than a princess. Torn between squares? Compare <Go href="/princess-cut-vs-cushion-cut-diamond">princess vs cushion</Go>, <Go href="/princess-cut-vs-asscher-cut-diamond">princess vs asscher</Go> and <Go href="/princess-cut-vs-radiant-cut-diamond">princess vs radiant</Go>.</Verdict>

          <H2>Princess Cut Diamond Worth Calculator: Our Data</H2>
          <Para>We pulled {K.NAT_N.toLocaleString("en-US")} natural and {K.LAB_N.toLocaleString("en-US")} lab-grown princess cuts in {UPDATED}. For {K.ranges.n.toLocaleString("en-US")} we have depth, table, ratio and fluorescence. We kept {K.ACC.tested.toLocaleString("en-US")} princess cuts aside to test it. The typical miss was {(K.ACC.medianError * 100).toFixed(1)}%.</Para>
          <Para>Want a square step cut instead? Use the <Go href="/asscher-cut-diamond-price-calculator">asscher cut diamond price calculator</Go>. For a softer square, try the <Go href="/cushion-cut-diamond-price-calculator">cushion cut diamond price calculator</Go>.</Para>

          <H2>Frequently Asked Questions</H2>
          <FaqList faqs={FAQS} />

          <H2>Expert Summary</H2>
          <Para><Go href="/about-farzana">Farzana Hasan, diamond expert</Go>, recommends an H-VS2 princess cut at 68–74% depth. Buy just under 1 or 2 carats. Protect the corners with V-prongs. A natural 1 carat G-VS1 princess sells near <P v={n1.typical} href={natUrl(1)} />.</Para>

          <H2>See Also</H2>
          <ul style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, paddingLeft: "1.25rem" }}>
            <li><Go href="/princess-cut-diamond">Princess cut diamond guide</Go></li>
            <li><Go href="/how-to-buy-princess-cut-diamond">How to buy a princess cut diamond</Go></li>
            <li><Go href="/princess-cut-diamond-size-chart">Princess cut diamond size chart</Go></li>
            <li><Go href="/best-princess-cut-diamond-engagement-ring">Best princess cut engagement rings</Go></li>
            <li><Go href="/lab-grown-princess-cut-diamond">Lab grown princess cut diamond</Go></li>
            <li><Go href="/princess-cut-diamond-resale-value">Princess cut resale value</Go></li>
            <li><Go href="/round-diamond-price-calculator">Round diamond price calculator</Go></li>
            <li><Go href="/calculators">All diamond and gemstone calculators</Go></li>
          </ul>
        </div>
      </div>
    </>
  );
}
