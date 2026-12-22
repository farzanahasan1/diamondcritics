import type { Metadata } from "next";
import DiamondCalculator from "@/components/DiamondCalculator";
import { NM } from "@/lib/diamondPrice";
import { shapeKit, fmt, pctLess, pctMore, vsWord, signed, ctTxt, UPDATED, LAB_UPDATED } from "@/lib/shapePageKit";
import { AnswerBox, Ext, FaqList, Go, H2, H3, Hero, P, Para, Quote, Stone, Table, Verdict, pageSchema, prose, type Faq } from "@/components/ShapePageUi";

// Pear page. Its own story, from the pear data: a pear starts near a round's price at 1 carat and passes it as it
// grows; its ratio doesn't move the price at all, while cut grade, depth and the point's clarity do.
export const dynamic = "force-static";
const K = shapeKit("pear");
const { nat, lab, natUrl, labUrl, hasLab } = K;
const URL = "https://diamondcritics.com/pear-diamond-price-calculator";
const FEATURE = "https://diamondcritics.com/images/pear-diamond-price-calculator.jpg";
const OG = "https://diamondcritics.com/images/og/pear-diamond-price-calculator.jpg";

const n1 = nat(1), n15 = nat(1.5), n2 = nat(2), n3 = nat(3);
const l1 = lab(1), l2 = lab(2);
const rnd = (ct: number) => nat(ct, "G", "VS1", "round"), ovl = (ct: number) => nat(ct, "G", "VS1", "oval"), mq = (ct: number) => nat(ct, "G", "VS1", "marquise");
const VS_ROUND = [1, 1.5, 2, 3].map((ct) => ({ ct, p: nat(ct).typical, r: rnd(ct).typical }));
const PASSES = VS_ROUND[0].p / VS_ROUND[0].r < VS_ROUND[VS_ROUND.length - 1].p / VS_ROUND[VS_ROUND.length - 1].r;
// cut
const cg = nat(1.5, "G", "VS1", "pear", "Good"), cv = nat(1.5, "G", "VS1", "pear", "Very Good"), ci = nat(1.5, "G", "VS1", "pear", "Ideal");
// details at 1.5 ct G-VS1
const rat = (v: number) => nat(1.5, "G", "VS1", "pear", undefined, { ratio: v });
const RATIOS = [1.45, 1.55, 1.65, 1.75];
const RATIO_MOVE = Math.max(...RATIOS.map((v) => rat(v).typical)) / Math.min(...RATIOS.map((v) => rat(v).typical)) - 1;
const dep = (v: number) => nat(1.5, "G", "VS1", "pear", undefined, { depth: v });
const tab = (v: number) => nat(1.5, "G", "VS1", "pear", undefined, { table: v });
const DT = [[56, 55], [59, 57], [61, 59], [63, 61], [65, 63], [67, 64]];
const flu = (f: string) => nat(1.5, "G", "VS1", "pear", undefined, { fluor: f });
// grades
const vs2 = nat(1, "G", "VS2"), si1 = nat(1, "G", "SI1"), h1 = nat(1, "H", "VS1"), hvs2 = nat(1, "H", "VS2"), i1 = nat(1, "I", "VS1");
const JUMPS = [K.jump(0.9, 1), K.jump(1.4, 1.5), K.jump(1.9, 2)];
const B5 = K.biggest(5000, "natural"), B10 = K.biggest(10000, "natural"), B5L = K.biggest(5000, "lab");

const TITLE = "Pear Diamond Price Calculator: Pear Shaped Diamond Prices";
const DESC = `Pear diamond price calculator built on ${K.ALL_N.toLocaleString("en-US")} real pear shaped diamonds. Price per carat, 1 to 5 carats, cut and depth effects.`;
export const metadata: Metadata = {
  title: { absolute: TITLE }, description: DESC, alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESC, url: URL, type: "website", siteName: "Diamond Critics", images: [{ url: OG, width: 1500, height: 1000, alt: "Pear diamond price calculator with real natural and lab-grown pear shaped diamond prices" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

// a size question from Bing, answered from the model (every price links to matching stones)
const sizeFaq = (q: string, ct: number, tip: string, more?: { href: string; text: string }): Faq => {
  const n = nat(ct), l = lab(ct);
  return { q, a: `About ${fmt(n.typical)} in natural G-VS1. Listings run ${fmt(n.low)} to ${fmt(n.high)}.${hasLab(ct) ? ` The lab version costs about ${fmt(l.typical)}.` : ""} ${tip}`,
    urls: [natUrl(ct), natUrl(ct), natUrl(ct), ...(hasLab(ct) ? [labUrl(ct)] : [])], ...(more ? { more } : {}) };
};
const FAQS: Faq[] = [
  { q: "What is the pear diamond price per carat?", a: `About ${fmt(n1.typical)} per carat at 1 carat, natural G-VS1. At 2 carats it's about ${fmt(n2.typical / 2)} per carat, and at 3 carats about ${fmt(n3.typical / 3)}.`, urls: [natUrl(1), natUrl(2), natUrl(3)] },
  sizeFaq("How much does a 1 carat pear diamond cost?", 1, "It looks longer than a 1 carat round.", { href: "/1-carat-pear-shaped-diamond", text: "1 carat pear shaped diamond guide" }),
  sizeFaq("How much is a 3 carat pear shaped diamond?", 3, "At this size a pear costs more than a round.", { href: "/3-carat-pear-shaped-diamond", text: "3 carat pear shaped diamond guide" }),
  { q: "Are pear diamonds cheaper than round?", a: PASSES ? `Only at small sizes. A 1 carat G-VS1 pear costs ${vsWord(n1.typical, rnd(1).typical)} a round. At 3 carats it costs ${vsWord(n3.typical, rnd(3).typical)} the round.` : `A 1 carat G-VS1 pear costs ${vsWord(n1.typical, rnd(1).typical)} a round. At 3 carats it costs ${vsWord(n3.typical, rnd(3).typical)} the round.`, urls: [], more: { href: "/round-diamond-vs-pear-shape", text: "round vs pear guide" } },
  { q: "Why are pear diamonds so expensive?", a: "Big, well-shaped pears are hard to cut. The point must be sharp, the belly full and the shoulders even. Few large stones get all three right, so prices climb with size." },
  { q: "Are pear shaped diamonds rare?", a: `Not rare, but less common than rounds or ovals. We counted ${K.NAT_N.toLocaleString("en-US")} natural pears for sale. Pears over 3 carats with a good outline are scarce.` },
  { q: "What is the best ratio for a pear diamond?", a: `1.50 to 1.70 is the classic teardrop. In our data, ratio barely moves the price: about ${Math.round(RATIO_MOVE * 100)}% from 1.45 to 1.75. Pick the outline you love.`, more: { href: "/pear-diamond-ideal-proportions", text: "pear diamond ideal proportions guide" } },
  { q: "What depth and table are best for a pear diamond?", a: `Depth of 58% to 64% and a table of 53% to 63%. A 1.5 carat pear at 67% depth costs ${vsWord(dep(67).typical, dep(61).typical)} one at 61%. Deep pears look small for their weight.`, urls: [] },
  { q: "What is the best girdle for a pear diamond?", a: "Thin to slightly thick, and never extremely thin at the point. The point is the weakest spot on a pear. A V-prong over the tip protects it." },
  { q: "What is the best color for a pear diamond?", a: `G or H in white metal. Color gathers in the point, so I can look warm there. H costs ${pctLess(h1.typical, n1.typical)}% less than G at 1 carat.`, urls: [] },
  { q: "Does cut grade matter for a pear diamond?", a: `Yes. An Ideal pear costs about ${fmt(ci.typical)} at 1.5 carats; a Good one about ${fmt(cg.typical)}. A better cut usually means a softer bow-tie across the belly.`, urls: [natUrl(1.5, "G", "VS1", "pear", "Ideal"), natUrl(1.5, "G", "VS1", "pear", "Good")] },
  { q: "Is a pear diamond a good investment?", a: "Not for most people. Diamonds resell for 30% to 50% of retail. Buy a pear because you love the shape." },
  { q: "How much is a 2 carat pear shaped diamond?", a: `About ${fmt(n2.typical)} natural in G-VS1. Most sell between ${fmt(n2.low)} and ${fmt(n2.high)}. Lab-grown costs about ${fmt(l2.typical)}.`, urls: [natUrl(2), natUrl(2), natUrl(2), labUrl(2)], more: { href: "/2-carat-pear-shaped-diamond", text: "2 carat pear shaped diamond guide" } },
  { q: "Is a pear diamond the same as a teardrop diamond?", a: "Yes. Teardrop is another name for the pear shape. Grading reports call it pear brilliant." },
  { q: "How big is a $5,000 pear diamond?", a: `About ${ctTxt(B5)} natural in G-VS1. Lab-grown, $5,000 buys about ${ctTxt(B5L)}.`, urls: [null] },
  { q: "How accurate is this pear diamond price calculator?", a: `We tested it on ${K.ACC.tested.toLocaleString("en-US")} natural pears it never saw. The typical miss was ${(K.ACC.medianError * 100).toFixed(1)}%. Add depth and fluorescence under "More details" to tighten it.` },
];

const STEPS = [
  { name: "Choose natural or lab-grown", text: "Lab-grown pears cost a small fraction of natural ones." },
  { name: "Enter the carat weight", text: "Copy it from the grading report." },
  { name: "Set color and clarity", text: "G-H and VS2 are the value picks. Check the point for flaws." },
  { name: "Pick the cut grade", text: "Ideal usually means a softer bow-tie." },
  { name: "Add depth and fluorescence", text: "Open More details. Deep pears cost less and look smaller." },
  { name: "Open real pears", text: "Compare the price with real stones that match." },
];
const schema = pageSchema({
  url: URL, title: TITLE, desc: DESC, feature: FEATURE, published: "2026-12-20", modified: NM.newestPriceDate, crumb: "Pear Diamond Price Calculator",
  about: ["Pear diamond price", "Pear shaped diamond price per carat", "Pear vs round diamond price", "Teardrop diamond", "Pear diamond ratio"],
  tool: { name: "Pear Diamond Price Calculator", alternateName: ["Pear Shaped Diamond Price Calculator", "Teardrop Diamond Price Calculator", "Pear Cut Diamond Value Calculator"],
    description: `Free calculator that prices natural and lab-grown pear shaped diamonds from ${K.ALL_N.toLocaleString("en-US")} real listings, with cut, depth and fluorescence.`,
    featureList: ["Pear diamond price per carat", "1 to 5 carat pear prices", "Pear vs round by size", "Cut, depth and fluorescence effects", "Real pears near your pick"] },
  dataset: { name: "Pear Shaped Diamond Retail Price Snapshot", description: `${K.NAT_N.toLocaleString("en-US")} natural and ${K.LAB_N.toLocaleString("en-US")} lab-grown pear listings; ${K.ranges.n.toLocaleString("en-US")} natural pears with depth, table, ratio and fluorescence.`,
    variables: ["carat weight", "color", "clarity", "cut", "depth %", "table %", "length-to-width ratio", "fluorescence", "price (USD)"] },
  faqs: FAQS, howTo: { name: "How to Price a Pear Diamond", steps: STEPS },
});

const SIZES: { ct: number; slug: string; tip: string }[] = [
  { ct: 1, slug: "/1-carat-pear-shaped-diamond", tip: "About 8 x 5.4 mm. From the top it looks larger than a 1 carat round." },
  { ct: 2, slug: "/2-carat-pear-shaped-diamond", tip: "About 10 x 6.8 mm. Here the pear starts to cost more than a round." },
  { ct: 3, slug: "/3-carat-pear-shaped-diamond", tip: "A big, bold drop. Check the shoulders are even on both sides." },
  { ct: 4, slug: "/4-carat-pear-shaped-diamond", tip: "Rare with a good outline. Compare every stone's photo." },
  { ct: 5, slug: "/5-carat-pear-shaped-diamond", tip: "Collector size. Each stone is priced almost on its own." },
];

export default function PearDiamondPriceCalculatorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Hero crumb="Pear Diamond Price Calculator" kicker={`${K.ALL_N.toLocaleString("en-US")} real pear listings · Updated ${UPDATED}`} h1="Pear Diamond Price Calculator" sub="Pear shaped and teardrop diamond prices">
        A pear costs about what a round does at 1 carat, then more as it grows. See exactly where yours lands. Set the carat, grades and cut, then add depth from the report.
      </Hero>
      <div style={{ background: "#f6f4ef" }}><DiamondCalculator fixedShape="pear" /></div>

      <div style={{ background: "#fff", padding: "1rem 0 5rem" }}>
        <div style={prose}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/pear-diamond-price-calculator.jpg" alt="Pear diamond price calculator: a loose pear shaped diamond" width={1500} height={1000} loading="lazy" style={{ width: "100%", height: "auto", display: "block", marginBottom: "2.5rem" }} />

          <AnswerBox title="Pear prices at a glance">
            <li>Natural G-VS1 pears go for about <P v={n1.typical} href={natUrl(1)} /> at 1 carat and about <P v={n2.typical} href={natUrl(2)} /> at 2.</li>
            <li>At 1 carat a pear costs {vsWord(n1.typical, rnd(1).typical)} a round. At 3 carats it costs {vsWord(n3.typical, rnd(3).typical)} one.</li>
            <li>Ratio doesn&apos;t change the price. Cut grade does: Ideal costs {pctMore(ci.typical, cg.typical)}% more than Good.</li>
            <li>Lab-grown costs about <P v={l1.typical} href={labUrl(1)} /> at 1 carat.</li>
          </AnswerBox>

          <H2>Pear Diamond Price Per Carat</H2>
          <Para>Natural pears in G color and VS1 clarity. Teardrop, pear brilliant and pear shaped all mean the same stone. Read our <Go href="/pear-cut-diamond">pear cut diamond guide</Go> for the basics.</Para>
          <Table head={["Carat", "Price", "Per carat", "Most sell for", "Lab-grown"]}
            rows={[0.5, 0.7, 0.9, 1, 1.5, 2, 2.5, 3, 4, 5].map((ct) => { const n = nat(ct); return [`${ct} ct`, <P key="p" v={n.typical} href={natUrl(ct)} />, <P key="pc" v={n.typical / ct} href={natUrl(ct)} />, <span key="rg"><P v={n.low} href={natUrl(ct)} />–<P v={n.high} href={natUrl(ct)} /></span>, hasLab(ct) ? <P key="l" v={lab(ct).typical} href={labUrl(ct)} /> : "—"]; })} />
          <Verdict>Twice the weight costs {(n2.typical / n1.typical).toFixed(1)} times the price. To see each weight in millimeters, open our <Go href="/pear-diamond-size-chart">pear diamond size chart</Go>.</Verdict>

          <H2>Pear Diamond Cost vs Round by Size</H2>
          <Para>Small pears cost about what rounds do. {PASSES ? "Then the pear pulls ahead as size grows." : "The gap holds steady as size grows."} A big pear needs a sharp point, a full belly and even shoulders. Few rough crystals allow all three.</Para>
          <Table head={["Carat", "Pear", "Round", "Pear costs"]}
            rows={VS_ROUND.map(({ ct, p, r }) => [`${ct} ct`, <P key="p" v={p} href={natUrl(ct)} />, <P key="r" v={r} href={natUrl(ct, "G", "VS1", "round")} />, `${vsWord(p, r)} round`])} />
          <Verdict>Want the most drama for the money? A 1 to 1.5 carat pear is the sweet spot. Bigger than that, a round or <Go href="/oval-vs-pear-diamond">oval</Go> may cost less. See <Go href="/round-diamond-vs-pear-shape">round vs pear</Go> and <Go href="/pear-vs-marquise-diamond">pear vs marquise</Go>.</Verdict>
          <Quote>I tell clients a 1.5 carat pear gives the most look per dollar. At about 9.5 mm long, it runs longer than a 2 carat round is wide.</Quote>

          <H2>Pear Shaped Diamond Prices, 1 to 5 Carats</H2>
          {SIZES.map(({ ct, slug, tip }) => { const n = nat(ct); return (
            <div key={ct}>
              <H3>{ct} Carat Pear Shaped Diamond Price</H3>
              <Para>{ct} carats of G-VS1 pear costs about <P v={n.typical} href={natUrl(ct)} />. Real listings run <P v={n.low} href={natUrl(ct)} /> to <P v={n.high} href={natUrl(ct)} />, roughly <P v={n.typical / ct} href={natUrl(ct)} /> a carat.{[1, 1.5, 2, 3].includes(ct) ? <> A {(ct - 0.1).toFixed(2)} carat pear costs about <P v={nat(ct - 0.1).typical} href={natUrl(ct - 0.1)} />.</> : null}{hasLab(ct) ? <> The lab version costs about <P v={lab(ct).typical} href={labUrl(ct)} />.</> : null} {tip} <Go href={slug}>See the {ct} carat pear guide.</Go></Para>
            </div>); })}

          <H2>How Much Is a Pear Diamond Worth Today?</H2>
          <Para>Today&apos;s retail price for a natural 1 carat G-VS1 pear is about <P v={n1.typical} href={natUrl(1)} /> at retail. At 2 carats it&apos;s about <P v={n2.typical} href={natUrl(2)} />. Selling back? Most stones fetch 30% to 50% of retail.</Para>
          <Table head={["Size", "Natural pear", "Lab-grown pear"]}
            rows={["1", "1.5", "2", "3"].map((s) => [`${s} ct`, <Stone key="n" s={K.example("natural", s)} />, <Stone key="l" s={K.example("lab", s)} />])} />
          <Verdict>Verify the report at <Ext href="https://www.gia.edu/report-check-landing">GIA Report Check</Ext>, or <Ext href="https://www.igi.org/">IGI</Ext> for lab-grown. Buying loose? Read <Go href="/loose-pear-diamonds">loose pear diamonds</Go>.</Verdict>

          <H2>Best Pear Diamond Shape and Ratio</H2>
          <Para><strong>Our pick:</strong> Any ratio from 1.45 to 1.75. Pick by eye, since the price barely moves.</Para>
          <Para>Length divided by width gives the ratio. A 1.45 pear is plump. A 1.75 pear is long and slim. Most we checked sit between {K.ranges.ratio?.[0]} and {K.ranges.ratio?.[2]}.</Para>
          <Table head={["Ratio", "1.5 ct G-VS1", "Look"]}
            rows={RATIOS.map((v) => [v.toFixed(2), <P key="p" v={rat(v).typical} href={natUrl(1.5, "G", "VS1", "pear", undefined, { ratio: v })} />,
              v < 1.5 ? "Plump and soft." : v < 1.6 ? "Classic teardrop." : v < 1.7 ? "Slim and elegant." : "Long. Makes fingers look longer."])} />
          <Verdict>From 1.45 to 1.75 the price moves about {Math.round(RATIO_MOVE * 100)}%. Unlike cushions or radiants, a pear&apos;s outline is free. Choose by eye, then check it in a <Go href="/pear-shaped-solitaire-diamond-ring">solitaire</Go> or <Go href="/pear-diamond-halo-ring">halo setting</Go>.</Verdict>

          <H2>Pear Diamond Depth vs Table</H2>
          <Para><strong>Our pick:</strong> Depth matters more. Aim for 58–64% depth and a 53–63% table.</Para>
          <Para>Depth is height over width, and table is the top facet&apos;s share of the width. Most pears sit at {K.ranges.depth?.[0]}–{K.ranges.depth?.[2]}% depth and {K.ranges.table?.[0]}–{K.ranges.table?.[2]}% table. Here are common pairs at 1.5 carats.</Para>
          <Table head={["Depth / table", "Depth only", "Table only", "What this means"]}
            rows={DT.map(([d, t]) => [`${d}% / ${t}%`, <P key="d" v={dep(d).typical} href={natUrl(1.5, "G", "VS1", "pear", undefined, { depth: d })} />, <P key="t" v={tab(t).typical} href={natUrl(1.5, "G", "VS1", "pear", undefined, { table: t })} />,
              d <= 57 ? "Shallow. Big outline, watch for a see-through belly." : d <= 63 ? "Our range. Bright and well spread." : "Deep. Looks smaller for its weight."])} />
          <Verdict>Depth moves the price more than table. A 67% pear costs {vsWord(dep(67).typical, dep(61).typical)} a 61% one. Stay between 58% and 64%.</Verdict>

          <H2>Best Pear Diamond Cut and the Bow-Tie</H2>
          <Para><strong>Our pick:</strong> Ideal or Very Good, with a soft bow-tie on video.</Para>
          <Para>Pears show a dark band across the belly, the bow-tie. A better cut softens it.</Para>
          <Table head={["Cut", "1.5 ct G-VS1", "vs Good", "What this means"]}
            rows={([["Good", cg], ["Very Good", cv], ["Ideal", ci]] as const).map(([c, e]) => [c, <P key="p" v={e.typical} href={natUrl(1.5, "G", "VS1", "pear", c)} />, c === "Good" ? "—" : signed(e.typical, cg.typical),
              c === "Good" ? "Cheapest. Judge the bow-tie on video." : c === "Very Good" ? "Most common. Fine with a clean video." : "Best light. Usually the softest bow-tie."])} />
          <Verdict>Ideal costs {pctMore(ci.typical, cg.typical)}% more than Good. On a pear, a strong bow-tie hurts more than one color grade, so we&apos;d pay it.</Verdict>

          <H2>Pear Diamond Color and Clarity: Watch the Point</H2>
          <Para>A flaw near the point is the one to avoid. It can weaken the tip. Color also gathers in the point, so it shows sooner than in a round.</Para>
          <Table head={["Grade", "1 ct price", "vs G-VS1", "What this means"]}
            rows={([["G-VS1", n1], ["G-VS2", vs2], ["H-VS1", h1], ["H-VS2", hvs2], ["I-VS1", i1], ["G-SI1", si1]] as const).map(([g, e]) => [g, <P key="p" v={e.typical} href={natUrl(1, g.split("-")[0], g.split("-")[1])} />, g === "G-VS1" ? "—" : signed(e.typical, n1.typical),
              g === "G-VS1" ? "Our benchmark." : g === "G-VS2" ? "Clean to the eye in most pears." : g === "H-VS1" ? "White in white gold." : g === "H-VS2" ? "Our value pick." : g === "I-VS1" ? "Warm point. Lovely in yellow gold." : "Check where the flaw sits. Avoid the point."])} />
          <Verdict>H-VS2 costs <P v={hvs2.typical} href={natUrl(1, "H", "VS2")} /> at 1 carat. Choosing I? Set it in a <Go href="/yellow-gold-pear-diamond-ring">yellow gold pear ring</Go>, where warmth looks intended.</Verdict>

          <H2>Pear Diamond Fluorescence and Price</H2>
          <Table head={["Fluorescence", "1.5 ct G-VS1", "vs typical"]}
            rows={["None", "Faint", "Medium", "Strong"].map((f) => [f, <P key="p" v={flu(f).typical} href={natUrl(1.5, "G", "VS1", "pear", undefined, { fluor: f })} />, signed(flu(f).typical, n15.typical)])} />
          <Verdict>Strong fluorescence takes {pctLess(flu("Strong").typical, flu("None").typical)}% off versus none. Most look fine in daylight. Ask for a video in sunlight to rule out haze.</Verdict>

          <H2>Pear vs Oval vs Marquise Diamond Price</H2>
          <Table head={["Carat", "Pear", "Oval", "Marquise"]}
            rows={[1, 2, 3].map((ct) => [`${ct} ct`, <P key="p" v={nat(ct).typical} href={natUrl(ct)} />, <P key="o" v={ovl(ct).typical} href={natUrl(ct, "G", "VS1", "oval")} />, <P key="m" v={mq(ct).typical} href={natUrl(ct, "G", "VS1", "marquise")} />])} />
          <Verdict>The three long shapes sit close in price. A pear costs {vsWord(n2.typical, ovl(2).typical)} an oval at 2 carats. Price them side by side with the <Go href="/oval-diamond-price-calculator">oval</Go> and <Go href="/marquise-diamond-price-calculator">marquise</Go> calculators.</Verdict>

          <H2>Why Are Pear Diamonds Cheap Just Under 1 Carat?</H2>
          <Para>Because prices step up at round numbers. A 0.90 carat pear costs about <P v={JUMPS[0].pa} href={natUrl(0.9)} />, {pctLess(JUMPS[0].pa, JUMPS[0].pb)}% less than a 1 carat at {fmt(JUMPS[0].pb)}. On the hand, the two look almost the same.</Para>
          <Table head={["Instead of", "Buy", "You save"]}
            rows={JUMPS.map((j) => [<span key="b">{j.b} ct (<P v={j.pb} href={natUrl(j.b)} />)</span>, <>{j.a.toFixed(2)} ct at <P key="a" v={j.pa} href={natUrl(j.a)} /></>, j.thin ? `about ${pctLess(j.pa, j.pb)}% (few listings)` : `${pctLess(j.pa, j.pb)}%`])} />
          <Verdict>$5,000 buys about {ctTxt(B5)} natural; $10,000 about {ctTxt(B10)}. Lab-grown, $5,000 reaches {ctTxt(B5L)}. Lab figures are from {LAB_UPDATED}; see our <Go href="/lab-grown-pear-diamond">lab grown pear diamond guide</Go>.</Verdict>

          <H2>Pear Shaped Diamond Worth Calculator: How It Works</H2>
          <Para>The pear model rests on {K.NAT_N.toLocaleString("en-US")} natural and {K.LAB_N.toLocaleString("en-US")} lab-grown pears from {UPDATED}. Most are graded by <Ext href="https://www.gia.edu/">GIA</Ext>. For {K.ranges.n.toLocaleString("en-US")} we also have depth, table, ratio and fluorescence. Against {K.ACC.tested.toLocaleString("en-US")} pears kept out of the model, the typical miss was {(K.ACC.medianError * 100).toFixed(1)}%.</Para>
          <Para>Want a heart instead? Use the <Go href="/heart-diamond-price-calculator">heart diamond price calculator</Go>. For any shape, try the <Go href="/diamond-price-calculator">diamond price calculator</Go>.</Para>

          <H2>Frequently Asked Questions</H2>
          <FaqList faqs={FAQS} />

          <H2>Expert Summary</H2>
          <Para><Go href="/about-farzana">Farzana Hasan, diamond expert</Go>, recommends an H-VS2 pear with an Ideal or Very Good cut. Keep depth under 64%, pick any ratio you love, and keep flaws away from the point. A natural 1.5 carat G-VS1 costs about <P v={n15.typical} href={natUrl(1.5)} />.</Para>

          <H2>See Also</H2>
          <ul style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, paddingLeft: "1.25rem" }}>
            <li><Go href="/pear-cut-diamond">Pear cut diamond guide</Go></li>
            <li><Go href="/pear-diamond-ideal-proportions">Pear diamond ideal proportions</Go></li>
            <li><Go href="/pear-diamond-engagement-ring">Pear diamond engagement rings</Go></li>
            <li><Go href="/pear-diamond-drop-earrings">Pear diamond drop earrings</Go></li>
            <li><Go href="/pear-cut-vs-emerald-cut-diamond">Pear vs emerald cut</Go></li>
            <li><Go href="/princess-cut-vs-pear-diamond">Princess cut vs pear</Go></li>
            <li><Go href="/round-diamond-price-calculator">Round diamond price calculator</Go></li>
            <li><Go href="/calculators">All diamond and gemstone calculators</Go></li>
          </ul>
        </div>
      </div>
    </>
  );
}
