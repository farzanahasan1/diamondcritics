import type { Metadata } from "next";
import DiamondCalculator from "@/components/DiamondCalculator";
import { NM } from "@/lib/diamondPrice";
import { shapeKit, fmt, pctLess, pctMore, vsWord, signed, ctTxt, UPDATED, LAB_UPDATED } from "@/lib/shapePageKit";
import { AnswerBox, Ext, FaqList, Go, H2, H3, Hero, P, Para, Quote, Stone, Table, Verdict, pageSchema, prose, type Faq } from "@/components/ShapePageUi";

// Asscher page. Its own story, from the asscher data: an asscher keeps a steady discount to a round, the cut grade
// spreads its price wider than any other shape (few asschers are graded Ideal), and as a square step cut it shows
// color, clarity and fluorescence more. Every number comes from the models.
export const dynamic = "force-static";
const K = shapeKit("asscher");
const { nat, lab, natUrl, labUrl, hasLab } = K;
const URL = "https://diamondcritics.com/asscher-cut-diamond-price-calculator";
const FEATURE = "https://diamondcritics.com/images/asscher-cut-diamond-price-calculator.jpg";
const OG = "https://diamondcritics.com/images/og/asscher-cut-diamond-price-calculator.jpg";

const n1 = nat(1), n15 = nat(1.5), n2 = nat(2), n3 = nat(3);
const l1 = lab(1), l2 = lab(2);
const sh = (s: string, ct = 1) => nat(ct, "G", "VS1", s);
const GAP = [1, 1.5, 2, 3].map((ct) => ({ ct, a: nat(ct).typical, r: sh("round", ct).typical }));
// cut grade (retailer grade on asschers)
const cG = nat(1.5, "G", "VS1", "asscher", "Good"), cV = nat(1.5, "G", "VS1", "asscher", "Very Good"), cI = nat(1.5, "G", "VS1", "asscher", "Ideal");
const IDEAL_N = K.cutCount("Ideal"), VG_N = K.cutCount("Very Good"), GOOD_N = K.cutCount("Good");
// details at 1.5 ct G-VS1
const dep = (v: number) => nat(1.5, "G", "VS1", "asscher", undefined, { depth: v });
const DEPTHS = [62, 64, 66, 68, 70, 72];
const tab = (v: number) => nat(1.5, "G", "VS1", "asscher", undefined, { table: v });
const TABLES = [60, 62, 64, 66, 68, 70];
const flu = (c: string, f: string) => nat(1.5, c, "VS1", "asscher", undefined, { fluor: f });
const fl = (s: string, f: string) => nat(1.5, "G", "VS1", s, undefined, { fluor: f });
// grades
const vs2 = nat(1, "G", "VS2"), si1 = nat(1, "G", "SI1"), h1 = nat(1, "H", "VS1"), i1 = nat(1, "I", "VS1"), d1 = nat(1, "D", "VS1"), vvs2 = nat(1, "G", "VVS2");
const h2 = nat(2, "H", "VS1");
const JUMPS = [K.jump(0.9, 1), K.jump(1.4, 1.5), K.jump(1.9, 2)];
const B5 = K.biggest(5000, "natural", "G", "VS1", 0.5), B10 = K.biggest(10000, "natural", "G", "VS1", 0.5), B5L = K.biggest(5000, "lab", "G", "VS1", 0.5);

const TITLE = "Asscher Cut Diamond Price Calculator: What Asschers Cost";
const DESC = `What should an asscher cost? Our asscher cut diamond price calculator uses ${K.ALL_N.toLocaleString("en-US")} listings: price per carat, cut and clarity.`;
export const metadata: Metadata = {
  title: { absolute: TITLE }, description: DESC, alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESC, url: URL, type: "website", siteName: "Diamond Critics", images: [{ url: OG, width: 1500, height: 1000, alt: "Asscher cut diamond price calculator with real natural and lab-grown asscher prices" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

// a size question from Bing, answered from the model (every price links to matching stones)
const sizeFaq = (q: string, ct: number, tip: string, more?: { href: string; text: string }): Faq => {
  const n = nat(ct), l = lab(ct);
  return { q, a: `A natural G-VS1 asscher lists around ${fmt(n.typical)}. Most cluster from ${fmt(n.low)} to ${fmt(n.high)}.${hasLab(ct) ? ` A lab asscher costs about ${fmt(l.typical)}.` : ""} ${tip}`,
    urls: [natUrl(ct), natUrl(ct), natUrl(ct), ...(hasLab(ct) ? [labUrl(ct)] : [])], ...(more ? { more } : {}) };
};
const FAQS: Faq[] = [
  { q: "What is the asscher cut diamond price per carat?", a: `About ${fmt(n1.typical)} per carat at 1 carat, natural G-VS1. At 2 carats it's about ${fmt(n2.typical / 2)} per carat, and at 3 carats about ${fmt(n3.typical / 3)}.`, urls: [natUrl(1), natUrl(2), natUrl(3)] },
  sizeFaq("How much is a 1 carat asscher cut diamond worth?", 1, "Look for a clear windmill pattern.", { href: "/1-carat-asscher-cut-diamond-ring", text: "1 carat asscher ring guide" }),
  sizeFaq("How much is a 3 carat asscher cut diamond?", 3, "Clean 3 carat asschers are rare, so compare several.", { href: "/3-carat-asscher-cut-diamond-ring", text: "3 carat asscher ring guide" }),
  { q: "Is an asscher cut cheaper than a round?", a: `Yes. A 1 carat G-VS1 asscher costs ${vsWord(n1.typical, sh("round").typical)} a round. At 3 carats it still costs ${vsWord(n3.typical, sh("round", 3).typical)} one.`, urls: [], more: { href: "/round-diamond-vs-asscher-cut", text: "round vs asscher guide" } },
  { q: "How much is a 2 carat asscher cut diamond worth?", a: `About ${fmt(n2.typical)} natural in G-VS1. Most sell between ${fmt(n2.low)} and ${fmt(n2.high)}. A 2 carat round costs about ${fmt(sh("round", 2).typical)}.`, urls: [natUrl(2), natUrl(2), natUrl(2), natUrl(2, "G", "VS1", "round")], more: { href: "/2-carat-asscher-cut-diamond-ring", text: "2 carat asscher ring guide" } },
  { q: "Why are some asscher cut diamonds so expensive?", a: `Cut grade. Only ${IDEAL_N.toLocaleString("en-US")} of the asschers we checked carry an Ideal grade. An Ideal 1.5 carat costs ${vsWord(cI.typical, cG.typical)} a Good one.`, urls: [] },
  { q: "Why are asscher cut diamonds cheaper than rounds?", a: "A square step cut keeps more of the rough crystal than a round. Fewer people shop for asschers too. Both keep the price down." },
  { q: "Is an asscher cut more expensive than a brilliant cut?", a: `No. A 1 carat G-VS1 asscher costs about ${fmt(n1.typical)}. A round brilliant costs about ${fmt(sh("round").typical)} and a princess about ${fmt(sh("princess").typical)}.`, urls: [natUrl(1), natUrl(1, "G", "VS1", "round"), natUrl(1, "G", "VS1", "princess")] },
  { q: "What clarity is best for an asscher cut diamond?", a: `VS1 or better. Step facets act like windows, so flaws show. VS2 saves ${pctLess(vs2.typical, n1.typical)}% at 1 carat, but only buy one you've seen on video.`, urls: [], more: { href: "/asscher-cut-diamond-clarity", text: "asscher clarity guide" } },
  { q: "What is the best color for an asscher cut diamond?", a: `G or better in white metal. The open table shows color, and H already costs ${pctLess(h1.typical, n1.typical)}% less at 1 carat for a reason. In yellow gold, H or I looks fine.`, urls: [], more: { href: "/asscher-cut-diamond-color-guide", text: "asscher color guide" } },
  { q: "What ratio should an asscher cut have?", a: "1.00 to 1.05, a true square. Asschers outside that look like a short emerald cut. Ratio doesn't change the price in our data." },
  { q: "What is a royal asscher cut?", a: "A trademarked version with 74 facets, made by the Asscher family. Standard asschers have about 58. Royal asschers sell for a premium.", more: { href: "/royal-asscher-cut-diamond", text: "royal asscher cut guide" } },
  { q: "Are asscher cut diamonds worth it?", a: "Yes, if you love the art deco look. You get a big square for less than a round. Don't save on clarity or cut." },
  { q: "How big is a $5,000 asscher cut diamond?", a: `About ${ctTxt(B5)} natural in G-VS1. Lab-grown, $5,000 buys about ${ctTxt(B5L)}.`, urls: [null] },
  { q: "How accurate is this asscher cut diamond price calculator?", a: `We tested it on ${K.ACC.tested.toLocaleString("en-US")} natural asschers it never saw. The typical miss was ${(K.ACC.medianError * 100).toFixed(1)}%. Pick the cut grade and add depth under "More details" to narrow it.` },
];

const STEPS = [
  { name: "Choose natural or lab-grown", text: "Lab-grown asschers cost a small fraction of natural ones." },
  { name: "Enter the carat weight", text: "Copy it from the grading report." },
  { name: "Set clarity", text: "Stay at VS1 or better. Step facets show flaws." },
  { name: "Set color", text: "G or better in white metal." },
  { name: "Pick the cut grade", text: "Cut moves an asscher's price more than any other shape's." },
  { name: "Add depth and fluorescence", text: "Open More details and copy them from the report." },
];
const schema = pageSchema({
  url: URL, title: TITLE, desc: DESC, feature: FEATURE, published: "2026-12-20", modified: NM.newestPriceDate, crumb: "Asscher Cut Diamond Price Calculator",
  about: ["Asscher cut diamond price", "Asscher cut diamond price per carat", "Asscher vs round diamond price", "Asscher cut grade", "Royal asscher cut"],
  tool: { name: "Asscher Cut Diamond Price Calculator", alternateName: ["Asscher Diamond Price Calculator", "Asscher Cut Diamond Price Per Carat Calculator", "Asscher Cut Diamond Value Calculator"],
    description: `Free calculator that prices natural and lab-grown asscher cut diamonds from ${K.ALL_N.toLocaleString("en-US")} real listings, with cut grade, depth, table and fluorescence.`,
    featureList: ["Asscher price per carat", "1 to 3 carat asscher prices", "Cut grade effect", "Depth, table and fluorescence effects", "Real asschers near your pick"] },
  dataset: { name: "Asscher Cut Diamond Retail Price Snapshot", description: `${K.NAT_N.toLocaleString("en-US")} natural and ${K.LAB_N.toLocaleString("en-US")} lab-grown asscher listings; ${K.ranges.n.toLocaleString("en-US")} natural asschers with depth, table, symmetry and fluorescence.`,
    variables: ["carat weight", "color", "clarity", "cut", "depth %", "table %", "symmetry", "fluorescence", "price (USD)"] },
  faqs: FAQS, howTo: { name: "How to Price an Asscher Cut Diamond", steps: STEPS },
});

const SIZES: { ct: number; slug: string; tip: string }[] = [
  { ct: 1, slug: "/1-carat-asscher-cut-diamond-ring", tip: "About 5.5 mm a side. Step cuts look a little smaller than brilliants." },
  { ct: 1.5, slug: "/1-5-carat-asscher-cut-diamond-ring", tip: "About 6.3 mm. The windmill pattern shows clearly from here up." },
  { ct: 2, slug: "/2-carat-asscher-cut-diamond-ring", tip: "About 7 mm. Clarity matters more at this size." },
  { ct: 2.5, slug: "/2-5-carat-asscher-cut-diamond-ring", tip: "A statement square. Compare several videos." },
  { ct: 3, slug: "/3-carat-asscher-cut-diamond-ring", tip: "About 8 mm. Rare in VS1 and better." },
];

export default function AsscherCutDiamondPriceCalculatorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Hero crumb="Asscher Cut Diamond Price Calculator" kicker={`${K.ALL_N.toLocaleString("en-US")} real asscher listings · Updated ${UPDATED}`} h1="Asscher Cut Diamond Price Calculator" sub="Square step cut prices, natural and lab-grown">
        An asscher is a square step cut with deep corners and a windmill pattern. It costs less than a round, but cut and clarity matter more. Price yours from real asschers.
      </Hero>
      <div style={{ background: "#f6f4ef" }}><DiamondCalculator fixedShape="asscher" /></div>

      <div style={{ background: "#fff", padding: "1rem 0 5rem" }}>
        <div style={prose}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/asscher-cut-diamond-price-calculator.jpg" alt="Asscher cut diamond price calculator: a loose asscher cut diamond" width={1500} height={1000} loading="lazy" style={{ width: "100%", height: "auto", display: "block", marginBottom: "2.5rem" }} />

          <AnswerBox title="Asscher prices in short">
            <li>At 1 carat G-VS1, natural asschers sell near <P v={n1.typical} href={natUrl(1)} />, {vsWord(n1.typical, sh("round").typical)} a round.</li>
            <li>Cut grade moves the price most: Ideal costs {vsWord(cI.typical, cG.typical)} Good at 1.5 carats.</li>
            <li>Stay at VS1 and G color. Step facets show flaws and color.</li>
            <li>Lab-grown costs about <P v={l1.typical} href={labUrl(1)} /> at 1 carat.</li>
          </AnswerBox>

          <H2>Asscher Cut Diamond Price Per Carat</H2>
          <Para>Natural asschers in G color and VS1 clarity, any cut grade. New to the shape? Our <Go href="/asscher-cut-diamond">asscher cut diamond guide</Go> shows the windmill pattern.</Para>
          <Table head={["Carat", "Price", "Per carat", "Most sell for", "Lab-grown"]}
            rows={[0.7, 0.9, 1, 1.5, 2, 2.5, 3, 4].map((ct) => { const n = nat(ct); return [`${ct} ct`, <P key="p" v={n.typical} href={natUrl(ct)} />, <P key="pc" v={n.typical / ct} href={natUrl(ct)} />, <span key="rg"><P v={n.low} href={natUrl(ct)} />–<P v={n.high} href={natUrl(ct)} /></span>, hasLab(ct) ? <P key="l" v={lab(ct).typical} href={labUrl(ct)} /> : "—"]; })} />
          <Verdict>Going from 1 to 2 carats multiplies the price by {(n2.typical / n1.typical).toFixed(1)}. Open the <Go href="/asscher-cut-diamond-size-chart">asscher size chart</Go> to see each weight in millimeters.</Verdict>

          <H2>Asscher Cut Diamond Cheaper Than Round at Every Size</H2>
          <Table head={["Carat", "Asscher", "Round", "Asscher costs"]}
            rows={GAP.map(({ ct, a, r }) => [`${ct} ct`, <P key="a" v={a} href={natUrl(ct)} />, <P key="r" v={r} href={natUrl(ct, "G", "VS1", "round")} />, `${vsWord(a, r)} round`])} />
          <Verdict>The asscher saving stays about the same at every size. A 2 carat costs {vsWord(n2.typical, sh("round", 2).typical)} a round. It looks a little smaller face-up, so compare in <Go href="/round-diamond-vs-asscher-cut">round vs asscher</Go>.</Verdict>

          <H2>How Much Is an Asscher Cut Diamond Worth by Carat?</H2>
          {SIZES.map(({ ct, slug, tip }) => { const n = nat(ct); return (
            <div key={ct}>
              <H3>{ct} Carat Asscher Cut Diamond Price</H3>
              <Para>A {ct} carat G-VS1 asscher lists around <P v={n.typical} href={natUrl(ct)} />. Listings cluster from <P v={n.low} href={natUrl(ct)} /> to <P v={n.high} href={natUrl(ct)} />, near <P v={n.typical / ct} href={natUrl(ct)} /> per carat.{[1, 1.5, 2, 3].includes(ct) ? <> Just under, {(ct - 0.1).toFixed(2)} carats costs about <P v={nat(ct - 0.1).typical} href={natUrl(ct - 0.1)} />.</> : null}{hasLab(ct) ? <> A lab asscher costs about <P v={lab(ct).typical} href={labUrl(ct)} />.</> : null} {tip} <Go href={slug}>See {ct} carat asscher rings.</Go></Para>
            </div>); })}

          <H2>Asscher Cut Diamond Value: Real Listings</H2>
          <Para>Current listings put a 1 carat G-VS1 asscher at about <P v={n1.typical} href={natUrl(1)} />. A 2 carat lists near <P v={n2.typical} href={natUrl(2)} />. Expect a resale offer of 30% to 50% of that.</Para>
          <Table head={["Size", "Natural asscher", "Lab-grown asscher"]}
            rows={["1", "1.5", "2", "3"].map((s) => [`${s} ct`, <Stone key="n" s={K.example("natural", s)} />, <Stone key="l" s={K.example("lab", s)} />])} />
          <Verdict>Verify every report at <Ext href="https://www.gia.edu/report-check-landing">GIA Report Check</Ext>, or <Ext href="https://www.igi.org/">IGI</Ext> for lab-grown. Buying loose? Read <Go href="/loose-asscher-cut-diamond">loose asscher cut diamonds</Go>.</Verdict>

          <H2>Lab-Grown vs Natural Asscher: What You Save</H2>
          <Para>Every size and grade: <Go href="/diamond-prices/lab-grown/asscher">lab grown asscher cut diamond prices</Go>.</Para>
          <Table head={["Carat", "Lab-grown", "Natural", "Lab costs"]}
            rows={[1, 1.5, 2, 3].filter(hasLab).map((ct) => [`${ct} ct`, <P key="l" v={lab(ct).typical} href={labUrl(ct)} />, <P key="n" v={nat(ct).typical} href={natUrl(ct)} />, `${Math.round((lab(ct).typical / nat(ct).typical) * 1000) / 10}% of natural`])} />
          <Verdict>A lab-grown 2 carat asscher lists near <P v={l2.typical} href={labUrl(2)} />. A big lab asscher looks striking in a <Go href="/vintage-asscher-cut-engagement-ring">vintage setting</Go>.</Verdict>

          <H2>Best Asscher Cut Diamond Cut Grade and Price</H2>
          <Para><strong>Our pick:</strong> Very Good, with a clear windmill pattern.</Para>
          <Para>GIA doesn&apos;t give fancy shapes a cut grade, so retailers grade them. We saw {GOOD_N.toLocaleString("en-US")} Good, {VG_N.toLocaleString("en-US")} Very Good and only {IDEAL_N.toLocaleString("en-US")} Ideal asschers. Ideal stones are rare, and many are signature cuts.</Para>
          <Table head={["Cut", "1.5 ct G-VS1", "vs Good", "What this means"]}
            rows={([["Good", cG], ["Very Good", cV], ["Ideal", cI]] as const).map(([c, e]) => [c, <P key="p" v={e.typical} href={natUrl(1.5, "G", "VS1", "asscher", c)} />, c === "Good" ? "—" : signed(e.typical, cG.typical),
              c === "Good" ? "Cheapest. Check for a clear windmill pattern." : c === "Very Good" ? "The value pick with a crisp video." : "Rare and priced high. Often a branded cut."])} />
          <Verdict>Very Good costs {pctMore(cV.typical, cG.typical)}% more than Good and is our pick. Ideal costs {vsWord(cI.typical, cV.typical)} Very Good, a premium we&apos;d pay only for a stone you love. Learn what to look for in our <Go href="/asscher-cut-diamond-ideal-proportions">asscher ideal proportions</Go> guide.</Verdict>
          <Quote>With an asscher, I look for the windmill first. If the four corners don&apos;t flash in turn, the cut grade doesn&apos;t matter.</Quote>

          <H2>Asscher Cut Diamond Clarity: Step Facets Show Everything</H2>
          <Table head={["Clarity", "1 ct price", "vs VS1", "What you'll see"]}
            rows={([["VVS2", vvs2], ["VS1", n1], ["VS2", vs2], ["SI1", si1]] as const).map(([q, e]) => [q, <P key="p" v={e.typical} href={natUrl(1, "G", q)} />, q === "VS1" ? "—" : signed(e.typical, n1.typical),
              q === "VVS2" ? "Clean even up close." : q === "VS1" ? "Our floor. Clean to the eye." : q === "VS2" ? "Sometimes a mark shows. Check the video." : "Flaws often visible through the table."])} />
          <Verdict>VS2 saves {pctLess(vs2.typical, n1.typical)}% and SI1 saves {pctLess(si1.typical, n1.typical)}%. In a step cut, that saving can cost you a clean look. Read our <Go href="/asscher-cut-diamond-clarity">asscher clarity guide</Go>.</Verdict>

          <H2>Best Asscher Cut Diamond Color: G or Better</H2>
          <Para><strong>Our pick:</strong> G or better in white metal. H or I only in yellow gold.</Para>
          <Table head={["Color", "1 ct price", "vs G", "What this means"]}
            rows={([["D", d1], ["G", n1], ["H", h1], ["I", i1]] as const).map(([c, e]) => [c, <P key="p" v={e.typical} href={natUrl(1, c)} />, c === "G" ? "—" : signed(e.typical, n1.typical),
              c === "D" ? "Icy white." : c === "G" ? "Our pick in white metal." : c === "H" ? "A touch warm in a step cut." : "Warm. Best in yellow or rose gold."])} />
          <Verdict>H costs {pctLess(h1.typical, n1.typical)}% less than G at 1 carat, and about <P v={h2.typical} href={natUrl(2, "H")} /> at 2 carats. If you love warmth, an I asscher in a <Go href="/yellow-gold-asscher-cut-engagement-ring">yellow gold ring</Go> looks rich. See our <Go href="/asscher-cut-diamond-color-guide">asscher color guide</Go>.</Verdict>

          <H2>Asscher Cut Diamond Fluorescence Costs More</H2>
          <Para>Open step facets can show a hazy glow more than brilliant cuts do. The market marks asschers down a bit more for it.</Para>
          <Table head={["Fluorescence", "Asscher (G)", "Round (G)", "Princess (G)"]}
            rows={["None", "Faint", "Medium", "Strong"].map((f) => [f, ...["asscher", "round", "princess"].map((s) => <P key={s} v={fl(s, f).typical} href={natUrl(1.5, "G", "VS1", s, undefined, { fluor: f })} />)])} />
          <Verdict>Medium fluorescence already takes {pctLess(flu("G", "Medium").typical, flu("G", "None").typical)}% off a G asscher. Strong takes {pctLess(flu("G", "Strong").typical, flu("G", "None").typical)}%. Buy one only after a daylight video.</Verdict>

          <H2>Asscher Cut Diamond Depth and Table</H2>
          <Para>Most asschers sit at {K.ranges.depth?.[0]}–{K.ranges.depth?.[2]}% depth and {K.ranges.table?.[0]}–{K.ranges.table?.[2]}% table.</Para>
          <H3>Depth</H3>
          <Table head={["Depth", "1.5 ct G-VS1", "vs typical"]}
            rows={DEPTHS.map((v) => [`${v}%`, <P key="p" v={dep(v).typical} href={natUrl(1.5, "G", "VS1", "asscher", undefined, { depth: v })} />, signed(dep(v).typical, n15.typical)])} />
          <H3>Table</H3>
          <Table head={["Table", "1.5 ct G-VS1", "vs typical"]}
            rows={TABLES.map((v) => [`${v}%`, <P key="p" v={tab(v).typical} href={natUrl(1.5, "G", "VS1", "asscher", undefined, { table: v })} />, signed(tab(v).typical, n15.typical)])} />
          <Verdict>Shallower asschers with smaller tables sell for more; they show a crisper windmill. A deep stone at 72% costs {vsWord(dep(72).typical, dep(66).typical)} one at 66%.</Verdict>

          <H2>Asscher Cut Diamond Price vs Emerald, Cushion and Princess</H2>
          <Table head={["Carat", "Asscher", "Emerald", "Cushion", "Princess"]}
            rows={[1, 2].map((ct) => [`${ct} ct`, ...["asscher", "emerald", "cushion", "princess"].map((s) => <P key={s} v={sh(s, ct).typical} href={natUrl(ct, "G", "VS1", s)} />)])} />
          <Verdict>Asscher, emerald, cushion and princess are the value shapes. Compare looks in <Go href="/asscher-vs-emerald-cut-diamond">asscher vs emerald</Go>, <Go href="/asscher-cut-vs-cushion-cut-diamond">asscher vs cushion</Go> and <Go href="/princess-cut-vs-asscher-cut-diamond">princess vs asscher</Go>.</Verdict>

          <H2>Asscher Cut Diamond Cheapest Price: Just Under the Size</H2>
          <Table head={["Instead of", "Buy", "You save"]}
            rows={JUMPS.map((j) => [<span key="b">{j.b} ct (<P v={j.pb} href={natUrl(j.b)} />)</span>, <>{j.a.toFixed(2)} ct at <P key="a" v={j.pa} href={natUrl(j.a)} /></>, j.thin ? `about ${pctLess(j.pa, j.pb)}% (few listings)` : `${pctLess(j.pa, j.pb)}%`])} />
          <Verdict>$5,000 buys about {ctTxt(B5)} natural; $10,000 about {ctTxt(B10)}. Lab-grown, $5,000 reaches {ctTxt(B5L)}. Lab numbers come from {LAB_UPDATED}; see our <Go href="/lab-grown-asscher-cut-diamond">lab grown asscher guide</Go>.</Verdict>

          <H2>Asscher Cut Diamond Price Calculator: Our Data</H2>
          <Para>Our asscher sample: {K.NAT_N.toLocaleString("en-US")} natural and {K.LAB_N.toLocaleString("en-US")} lab-grown stones from {UPDATED}. For {K.ranges.n.toLocaleString("en-US")} we have depth, table, symmetry and fluorescence. On {K.ACC.tested.toLocaleString("en-US")} asschers the model never saw, the typical miss was {(K.ACC.medianError * 100).toFixed(1)}%.</Para>
          <Para>Asschers are fewer than other shapes, so their ranges run wider. For a long step cut, use the <Go href="/emerald-cut-diamond-price-calculator">emerald diamond price calculator</Go>. For a brilliant square, try the <Go href="/princess-cut-diamond-price-calculator">princess cut diamond price calculator</Go>.</Para>

          <H2>Frequently Asked Questions</H2>
          <FaqList faqs={FAQS} />

          <H2>Expert Summary</H2>
          <Para><Go href="/about-farzana">Farzana Hasan, diamond expert</Go>, recommends a G-VS1 asscher with a Very Good cut. Look for a clear windmill pattern. Skip strong fluorescence and SI clarity in this shape. A natural 1.5 carat G-VS1 costs about <P v={n15.typical} href={natUrl(1.5)} />.</Para>

          <H2>See Also</H2>
          <ul style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, paddingLeft: "1.25rem" }}>
            <li><Go href="/asscher-cut-diamond">Asscher cut diamond guide</Go></li>
            <li><Go href="/asscher-cut-diamond-engagement-rings">Asscher cut engagement rings</Go></li>
            <li><Go href="/asscher-cut-solitaire-engagement-ring">Asscher solitaire rings</Go></li>
            <li><Go href="/royal-asscher-cut-diamond">Royal asscher cut</Go></li>
            <li><Go href="/asscher-cut-vs-radiant-cut-diamond">Asscher vs radiant</Go></li>
            <li><Go href="/mens-asscher-cut-ring">Men&apos;s asscher cut ring</Go></li>
            <li><Go href="/diamond-price-calculator">Diamond price calculator</Go></li>
            <li><Go href="/calculators">All diamond and gemstone calculators</Go></li>
          </ul>
        </div>
      </div>
    </>
  );
}
