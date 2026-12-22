import type { Metadata } from "next";
import DiamondCalculator from "@/components/DiamondCalculator";
import { NM } from "@/lib/diamondPrice";
import { shapeKit, fmt, pctLess, vsWord, signed, ctTxt, UPDATED, LAB_UPDATED } from "@/lib/shapePageKit";
import { AnswerBox, Ext, FaqList, Go, H2, H3, Hero, P, Para, Quote, Stone, Table, Verdict, pageSchema, prose, type Faq } from "@/components/ShapePageUi";

// Emerald page. Its own story, from the emerald data: an emerald cut's saving over a round shrinks as the stone gets
// bigger, open step facets show flaws and color (so clarity and color steps cost more to skip), and the jump at 1 carat
// is the steepest of any shape. Every number comes from the models.
export const dynamic = "force-static";
const K = shapeKit("emerald");
const { nat, lab, natUrl, labUrl, hasLab } = K;
const URL = "https://diamondcritics.com/emerald-cut-diamond-price-calculator";
const FEATURE = "https://diamondcritics.com/images/emerald-cut-diamond-price-calculator.jpg";
const OG = "https://diamondcritics.com/images/og/emerald-cut-diamond-price-calculator.jpg";
const ROUNDED = `${(Math.floor(K.ALL_N / 1000) * 1000).toLocaleString("en-US")}+`;

const n1 = nat(1), n15 = nat(1.5), n2 = nat(2), n3 = nat(3), n4 = nat(4);
const l1 = lab(1), l2 = lab(2), l3 = lab(3);
const r = (ct: number) => nat(ct, "G", "VS1", "round");
const GAP = [1, 1.5, 2, 3, 4].map((ct) => ({ ct, e: nat(ct).typical, r: r(ct).typical }));
const SHRINKS = GAP[0].e / GAP[0].r < GAP[GAP.length - 2].e / GAP[GAP.length - 2].r;
// grades
const vs2 = nat(1, "G", "VS2"), si1 = nat(1, "G", "SI1"), vvs2 = nat(1, "G", "VVS2"), h1 = nat(1, "H", "VS1"), i1 = nat(1, "I", "VS1"), d1 = nat(1, "D", "VS1");
// cut: retailer grades on emerald cuts (most are Good or Very Good)
const GOOD_N = K.cutCount("Good"), VG_N = K.cutCount("Very Good"), IDEAL_N = K.cutCount("Ideal") + K.cutCount("Excellent");
// depth, ratio, fluorescence at 1.5 ct G-VS1, priced like the calculator's More details
const dep = (v: number) => nat(1.5, "G", "VS1", "emerald", undefined, { depth: v });
const DEPTHS = [61, 63, 65, 67, 69, 71, 73];
const dGood = dep(65), dDeep = dep(72);
const rat = (v: number) => nat(1.5, "G", "VS1", "emerald", undefined, { ratio: v });
const RATIOS = [1.2, 1.3, 1.35, 1.4, 1.45, 1.5, 1.6];
const flu = (c: string, f: string) => nat(1.5, c, "VS1", "emerald", undefined, { fluor: f });
const J1 = K.jump(0.9, 1), J15 = K.jump(1.4, 1.5), J2 = K.jump(1.9, 2);
const B5 = K.biggest(5000, "natural"), B10 = K.biggest(10000, "natural"), B20 = K.biggest(20000, "natural"), B5L = K.biggest(5000, "lab");

const TITLE = "Emerald Diamond Price Calculator: Emerald Cut Prices by Carat";
const DESC = `See what an emerald cut should cost. This emerald diamond price calculator uses ${K.ALL_N.toLocaleString("en-US")} real stones, priced per carat to 4 carats.`;
export const metadata: Metadata = {
  title: { absolute: TITLE }, description: DESC, alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESC, url: URL, type: "website", siteName: "Diamond Critics", images: [{ url: OG, width: 1500, height: 1000, alt: "Emerald cut diamond price calculator with real natural and lab-grown emerald cut prices" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

// a size question from Bing, answered from the model (every price links to matching stones)
const sizeFaq = (q: string, ct: number, tip: string, more?: { href: string; text: string }): Faq => {
  const n = nat(ct), l = lab(ct);
  return { q, a: `Near ${fmt(n.typical)} for a natural G-VS1. Most fall between ${fmt(n.low)} and ${fmt(n.high)}.${hasLab(ct) ? ` Lab-grown runs near ${fmt(l.typical)}.` : ""} ${tip}`,
    urls: [natUrl(ct), natUrl(ct), natUrl(ct), ...(hasLab(ct) ? [labUrl(ct)] : [])], ...(more ? { more } : {}) };
};
const FAQS: Faq[] = [
  { q: "What is the emerald cut diamond price per carat?", a: `About ${fmt(n1.typical)} per carat at 1 carat, for a natural G-VS1. At 2 carats it's about ${fmt(n2.typical / 2)} per carat, and at 3 carats about ${fmt(n3.typical / 3)}.`, urls: [natUrl(1), natUrl(2), natUrl(3)] },
  sizeFaq("How much is a 1 carat emerald cut diamond?", 1, "A 0.90 carat costs far less and looks nearly the same.", { href: "/1-carat-emerald-cut-diamond-ring", text: "1 carat emerald cut ring guide" }),
  sizeFaq("How much is a 3 carat emerald cut diamond?", 3, "Stay at VS1, since flaws show more at this size.", { href: "/3-carat-emerald-cut-diamond-ring", text: "3 carat emerald cut ring guide" }),
  { q: "Are emerald cut diamonds cheaper than round?", a: `Yes, most of all in small sizes. A 1 carat G-VS1 emerald cut costs ${vsWord(n1.typical, r(1).typical)} a round. At 3 carats it costs ${vsWord(n3.typical, r(3).typical)} a round.`, urls: [], more: { href: "/round-diamond-vs-emerald-cut", text: "round vs emerald cut guide" } },
  { q: "Why are emerald cut diamonds cheaper?", a: "Cutting one keeps more of the rough crystal, so less is wasted. Fewer people shop for them than rounds or ovals. Big, clean emerald cuts are rare, so the saving shrinks with size." },
  { q: "How much is a 2 carat emerald cut diamond?", a: `About ${fmt(n2.typical)} natural, in G color and VS1 clarity. Most sell between ${fmt(n2.low)} and ${fmt(n2.high)}. Lab-grown costs about ${fmt(l2.typical)}.`, urls: [natUrl(2), natUrl(2), natUrl(2), labUrl(2)], more: { href: "/2-carat-emerald-cut-diamond", text: "2 carat emerald cut diamond guide" } },
  { q: "How much is a 4 carat emerald cut diamond?", a: `About ${fmt(n4.typical)} natural, in G-VS1. Most sell between ${fmt(n4.low)} and ${fmt(n4.high)}. Stones this big are rare, so compare several.`, urls: [natUrl(4), natUrl(4), natUrl(4)], more: { href: "/4-carat-emerald-cut-diamond-ring", text: "4 carat emerald cut ring guide" } },
  { q: "What clarity is best for an emerald cut diamond?", a: `VS1 or better. Long open facets show flaws that a round would hide. G-VS2 costs about ${fmt(vs2.typical)} at 1 carat, but check the video closely.`, urls: [natUrl(1, "G", "VS2")], more: { href: "/emerald-cut-diamond-clarity-guide", text: "emerald cut clarity guide" } },
  { q: "What is the best color for an emerald cut diamond?", a: `G or better in white metal. The big open table shows body color. H costs ${pctLess(h1.typical, n1.typical)}% less than G at 1 carat. In yellow gold, H or I looks fine.`, urls: [] },
  { q: "What is the best ratio for an emerald cut diamond?", a: "1.40 to 1.50 is the classic look. Under 1.30 looks almost square, and over 1.60 looks long and slim. Ratio barely moves the price, so choose by eye.", more: { href: "/emerald-cut-diamond-ideal-proportions", text: "emerald cut ideal proportions guide" } },
  { q: "Are emerald cut diamonds rare?", a: `Not rare, but clean big ones are. We counted ${K.NAT_N.toLocaleString("en-US")} natural emerald cuts for sale. Few are 3 carats and up with VS1 clarity or better.` },
  { q: "Are emerald cut diamonds worth it?", a: "Yes, if you love the hall-of-mirrors look. You get a large-looking stone for less than a round. Just don't save on clarity." },
  { q: "Is an emerald worth more than a diamond?", a: "That's a different stone. An emerald is a green gem; an emerald cut diamond is a diamond with a step-cut shape. Fine emeralds can cost more per carat than diamonds. Price the gem with our emerald value calculator.", more: { href: "/emerald-value-calculator", text: "emerald value calculator" } },
  { q: "How big is a $5,000 emerald cut diamond?", a: `About ${ctTxt(B5)} natural, in G-VS1. Lab-grown, $5,000 buys about ${ctTxt(B5L)}.`, urls: [null] },
  { q: "How accurate is this emerald diamond price calculator?", a: `We tested it on ${K.ACC.tested.toLocaleString("en-US")} natural emerald cuts it never saw. The typical miss was ${(K.ACC.medianError * 100).toFixed(1)}%. Adding depth and fluorescence under "More details" tightens it.` },
];

const STEPS = [
  { name: "Choose natural or lab-grown", text: "Lab-grown emerald cuts cost a small fraction of natural ones." },
  { name: "Enter the carat weight", text: "Use the weight from the grading report." },
  { name: "Set clarity first", text: "Stay at VS1 or better. Open facets show flaws." },
  { name: "Set the color", text: "G or better in white gold or platinum." },
  { name: "Pick a cut grade if listed", text: "Any prices the usual mix. Better cuts cost a little more." },
  { name: "Add depth and ratio", text: "Open More details. Depth over 70% lowers the price." },
];
const schema = pageSchema({
  url: URL, title: TITLE, desc: DESC, feature: FEATURE, published: "2026-12-19", modified: NM.newestPriceDate, crumb: "Emerald Diamond Price Calculator",
  about: ["Emerald diamond price", "Emerald cut diamond price per carat", "Emerald cut diamond clarity", "Emerald cut vs round diamond price", "Lab grown emerald cut diamond price"],
  tool: { name: "Emerald Diamond Price Calculator", alternateName: ["Emerald Cut Diamond Price Calculator", "Emerald Cut Diamond Price Per Carat Calculator", "Emerald Cut Diamond Value Calculator"],
    description: `Free calculator that prices natural and lab-grown emerald cut diamonds from ${K.ALL_N.toLocaleString("en-US")} real listings, with depth, ratio and fluorescence.`,
    featureList: ["Emerald cut price per carat", "1 to 4 carat emerald cut prices", "Clarity and color effects for step cuts", "Depth, ratio and fluorescence", "Real emerald cuts near your pick"] },
  dataset: { name: "Emerald Cut Diamond Retail Price Snapshot", description: `${K.NAT_N.toLocaleString("en-US")} natural and ${K.LAB_N.toLocaleString("en-US")} lab-grown emerald cut listings; ${K.ranges.n.toLocaleString("en-US")} natural emerald cuts with depth, table, ratio and fluorescence.`,
    variables: ["carat weight", "color", "clarity", "cut", "depth %", "length-to-width ratio", "fluorescence", "price (USD)"] },
  faqs: FAQS, howTo: { name: "How to Price an Emerald Cut Diamond", steps: STEPS },
});

const SIZES: { ct: number; slug: string; tip: string }[] = [
  { ct: 1, slug: "/1-carat-emerald-cut-diamond-ring", tip: "About 7 x 5 mm at a 1.40 ratio. It looks larger than a 1 carat round from the top." },
  { ct: 1.5, slug: "/1-5-carat-emerald-cut-diamond-ring", tip: "A favorite ring size. Clarity starts to show here, so stay at VS1." },
  { ct: 2, slug: "/2-carat-emerald-cut-diamond", tip: "About 8.5 x 6 mm. Check for dark patches at the ends of the stone." },
  { ct: 3, slug: "/3-carat-emerald-cut-diamond-ring", tip: "A classic statement size. The saving over a round is small by now." },
  { ct: 4, slug: "/4-carat-emerald-cut-diamond-ring", tip: "Rare in VS1 and better. Expect a wide range between stones." },
];

export default function EmeraldCutDiamondPriceCalculatorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Hero crumb="Emerald Diamond Price Calculator" kicker={`${K.ALL_N.toLocaleString("en-US")} real emerald cut listings · Updated ${UPDATED}`} h1="Emerald Diamond Price Calculator" sub="Emerald cut diamond prices, natural and lab-grown">
        An emerald cut shows everything: flaws, color and cutting. That&apos;s why its price rules differ from a round&apos;s. Price yours from {ROUNDED} real emerald cuts.
      </Hero>
      <div style={{ background: "#f6f4ef" }}><DiamondCalculator fixedShape="emerald" /></div>

      <div style={{ background: "#fff", padding: "1rem 0 5rem" }}>
        <div style={prose}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/emerald-cut-diamond-price-calculator.jpg" alt="Emerald diamond price calculator: a loose emerald cut diamond" width={1500} height={1000} loading="lazy" style={{ width: "100%", height: "auto", display: "block", marginBottom: "2.5rem" }} />

          <AnswerBox title="Emerald cut prices in short">
            <li>Emerald cuts run about <P v={n1.typical} href={natUrl(1)} /> at 1 carat in G-VS1, and about <P v={n2.typical} href={natUrl(2)} /> at 2 carats.</li>
            <li>At 1 carat it costs {vsWord(n1.typical, r(1).typical)} a round. At 3 carats it costs {vsWord(n3.typical, r(3).typical)} one.</li>
            <li>A 0.90 carat costs {pctLess(J1.pa, J1.pb)}% less than a 1 carat. That&apos;s the biggest jump of any size.</li>
            <li>Don&apos;t save on clarity. VS1 is our floor for a step cut.</li>
          </AnswerBox>

          <H2>Emerald Diamond Price Per Carat</H2>
          <Para>Natural emerald cuts in G color and VS1 clarity. The range shows where most real stones sell. New to the shape? Our <Go href="/emerald-cut-diamond">emerald cut diamond guide</Go> covers the look.</Para>
          <Table head={["Carat", "Price", "Per carat", "Most sell for", "Lab-grown"]}
            rows={[0.5, 0.7, 0.9, 1, 1.5, 2, 2.5, 3, 4, 5].map((ct) => { const n = nat(ct); return [`${ct} ct`, <P key="p" v={n.typical} href={natUrl(ct)} />, <P key="pc" v={n.typical / ct} href={natUrl(ct)} />, <span key="rg"><P v={n.low} href={natUrl(ct)} />–<P v={n.high} href={natUrl(ct)} /></span>, hasLab(ct) ? <P key="l" v={lab(ct).typical} href={labUrl(ct)} /> : "—"]; })} />
          <Verdict>The per-carat price rises steeply with size. A 3 carat costs about {(n3.typical / n1.typical).toFixed(0)} times a 1 carat. Compare stones by price per carat. Our <Go href="/emerald-cut-diamond-size-chart">emerald cut size chart</Go> shows each weight in millimeters.</Verdict>

          <H2>Emerald Cut Diamond Prices by Size</H2>
          {SIZES.map(({ ct, slug, tip }) => { const n = nat(ct); return (
            <div key={ct}>
              <H3>{ct} Carat Emerald Cut Diamond Price</H3>
              <Para>At {ct} carats, a G-VS1 emerald cut lists near <P v={n.typical} href={natUrl(ct)} />. Most fall between <P v={n.low} href={natUrl(ct)} /> and <P v={n.high} href={natUrl(ct)} />. Per carat, that&apos;s about <P v={n.typical / ct} href={natUrl(ct)} />.{[1, 1.5, 2, 3].includes(ct) ? <> The {(ct - 0.1).toFixed(2)} carat costs about <P v={nat(ct - 0.1).typical} href={natUrl(ct - 0.1)} />.</> : null}{hasLab(ct) ? <> Lab-grown runs near <P v={lab(ct).typical} href={labUrl(ct)} />.</> : null} {tip} <Go href={slug}>Read the {ct} carat guide.</Go></Para>
            </div>); })}

          <H2>Emerald Cut Diamond Worth Today: Real Listings</H2>
          <Para>In today&apos;s market, a 1 carat G-VS1 emerald cut sells for about <P v={n1.typical} href={natUrl(1)} />. Move to 2 carats and it&apos;s about <P v={n2.typical} href={natUrl(2)} />. On resale, plan for 30% to 50% of what you paid.</Para>
          <Table head={["Size", "Natural emerald cut", "Lab-grown emerald cut"]}
            rows={["1", "1.5", "2", "3"].map((s) => [`${s} ct`, <Stone key="n" s={K.example("natural", s)} />, <Stone key="l" s={K.example("lab", s)} />])} />
          <Verdict>Check every report at <Ext href="https://www.gia.edu/report-check-landing">GIA Report Check</Ext>, or <Ext href="https://www.igi.org/">IGI</Ext> for lab-grown. Which lab to trust? See <Go href="/emerald-cut-diamond-gia-vs-igi">emerald cut GIA vs IGI</Go>.</Verdict>

          <H2>Lab-Grown vs Natural Emerald Cut: What You Save</H2>
          <Para>Every size and grade: <Go href="/diamond-prices/lab-grown/emerald">lab grown emerald cut diamond prices</Go>.</Para>
          <Table head={["Carat", "Lab-grown", "Natural", "Lab costs"]}
            rows={[1, 1.5, 2, 3].filter(hasLab).map((ct) => [`${ct} ct`, <P key="l" v={lab(ct).typical} href={labUrl(ct)} />, <P key="n" v={nat(ct).typical} href={natUrl(ct)} />, `${Math.round((lab(ct).typical / nat(ct).typical) * 1000) / 10}% of natural`])} />
          <Verdict>Grown in a lab, a 3 carat emerald cut is about <P v={l3.typical} href={labUrl(3)} />. Those lab figures date from {LAB_UPDATED}. See our <Go href="/lab-grown-emerald-cut-diamond">lab grown emerald cut guide</Go>.</Verdict>

          <H2>Emerald Cut Diamond Cost vs Round by Size</H2>
          <Para>Most guides say emerald cuts cost less than rounds. {SHRINKS ? "That's true, but the gap closes as the stone grows." : "In our data, the gap holds at every size."} Here are both at G-VS1.</Para>
          <Table head={["Carat", "Emerald cut", "Round", "Emerald costs"]}
            rows={GAP.map(({ ct, e, r: rr }) => [`${ct} ct`, <P key="e" v={e} href={natUrl(ct)} />, <P key="r" v={rr} href={natUrl(ct, "G", "VS1", "round")} />, `${vsWord(e, rr)} round`])} />
          <Verdict>Big, clean emerald cuts are scarce, so their price catches up with rounds. The best value sits at 1 to 2 carats. Weighing other shapes? Read <Go href="/round-diamond-vs-emerald-cut">round vs emerald cut</Go>, <Go href="/oval-vs-emerald-cut-diamond">oval vs emerald cut</Go> or <Go href="/radiant-cut-vs-emerald-cut-diamond">radiant vs emerald cut</Go>.</Verdict>
          <Quote>A 3 carat emerald cut is where I stop calling it the budget shape. At that size, buy it because you love the look.</Quote>

          <H2>Emerald Cut Diamond Clarity: Why VS1 Matters</H2>
          <Para>An emerald cut has long, flat facets. They work like windows into the stone. A flaw a round would hide can show in an emerald cut. So the clarity you pick matters more than the price gap suggests.</Para>
          <Table head={["Clarity", "1 ct price", "vs VS1", "What you'll see"]}
            rows={["IF", "VVS1", "VVS2", "VS1", "VS2", "SI1"].map((q) => { const e = nat(1, "G", q); return [q, <P key="p" v={e.typical} href={natUrl(1, "G", q)} />, q === "VS1" ? "—" : signed(e.typical, n1.typical),
              q === "IF" ? "Nothing inside. A luxury, not a need." : q === "VVS1" || q === "VVS2" ? "Clean even up close." : q === "VS1" ? "Our floor. Clean to the eye." : q === "VS2" ? "Often clean, but check the video." : "Flaws often show through the table."]; })} />
          <Verdict>VS2 saves {pctLess(vs2.typical, n1.typical)}% over VS1, and SI1 saves {pctLess(si1.typical, n1.typical)}%. In a round we&apos;d take that saving. In an emerald cut, we&apos;d stay at VS1 unless a video shows the stone clean. See our <Go href="/emerald-cut-diamond-clarity-guide">emerald cut clarity guide</Go>.</Verdict>

          <H2>Best Emerald Cut Diamond Color for an Open Table</H2>
          <Para><strong>Our pick:</strong> G or better in platinum or white gold. H or I in yellow gold.</Para>
          <Para>Step facets don&apos;t scatter light the way brilliant facets do. So body color is easier to see, most of all in white metal.</Para>
          <Table head={["Color", "1 ct price", "vs G", "What this means"]}
            rows={([["D", d1], ["G", n1], ["H", h1], ["I", i1]] as const).map(([c, e]) => [c, <P key="p" v={e.typical} href={natUrl(1, c)} />, c === "G" ? "—" : signed(e.typical, n1.typical),
              c === "D" ? "Icy white. You pay for the grade." : c === "G" ? "Our pick in platinum or white gold." : c === "H" ? "Fine in white gold, a touch warm." : "Warm. Lovely in yellow gold."])} />
          <Verdict>H saves {pctLess(h1.typical, n1.typical)}% over G. In a <Go href="/emerald-cut-diamond-ring-yellow-gold">yellow gold emerald cut ring</Go>, I color looks white and saves {pctLess(i1.typical, n1.typical)}%. In <Go href="/emerald-cut-diamond-platinum-ring">platinum</Go>, stay at G.</Verdict>

          <H2>Emerald Cut Diamond Depth and the Dark Center</H2>
          <Para>Depth is the stone&apos;s height as a share of its width. Most emerald cuts we checked sit at {K.ranges.depth?.[0]}–{K.ranges.depth?.[2]}%. Too deep, and the center can look dark. Too shallow, and you see through the stone.</Para>
          <Table head={["Depth", "1.5 ct G-VS1", "vs typical", "What this means"]}
            rows={DEPTHS.map((v) => { const e = dep(v); return [`${v}%`, <P key="p" v={e.typical} href={natUrl(1.5, "G", "VS1", "emerald", undefined, { depth: v })} />, signed(e.typical, n15.typical),
              v < 62 ? "Shallow. Watch for a see-through look." : v <= 68 ? "Our range. Bright with crisp steps." : v <= 70 ? "Common. Fine with a good video." : "Deep. Can look dark and small."]; })} />
          <Verdict>A 72% emerald cut costs {vsWord(dDeep.typical, dGood.typical)} a 65% one. The discount reflects a smaller, darker look. We&apos;d stay between 61% and 69%.</Verdict>

          <H2>Emerald Cut Diamond Ratio vs Round and Price</H2>
          <Para>A round always has a 1.00 ratio. An emerald cut usually runs about 1.40. So it looks longer and covers more finger at the same weight.</Para>
          <Para>Ratio means length divided by width. Most emerald cuts sit between {K.ranges.ratio?.[0]} and {K.ranges.ratio?.[2]}.</Para>
          <Table head={["Ratio", "1.5 ct G-VS1", "vs typical", "Look"]}
            rows={RATIOS.map((v) => { const e = rat(v); return [v.toFixed(2), <P key="p" v={e.typical} href={natUrl(1.5, "G", "VS1", "emerald", undefined, { ratio: v })} />, signed(e.typical, n15.typical),
              v < 1.3 ? "Nearly square. Close to an asscher." : v <= 1.45 ? "The classic emerald cut." : v <= 1.5 ? "Slim and elegant." : "Long. Dramatic on the finger."]; })} />
          <Verdict>Ratio moves the price only a little. Choose by look: the classic 1.40 to 1.50, or a long <Go href="/elongated-emerald-cut-diamond">elongated emerald cut</Go>. Nearly square? Compare it with an asscher in <Go href="/asscher-vs-emerald-cut-diamond">asscher vs emerald cut</Go>.</Verdict>

          <H2>Emerald Cut Diamond Fluorescence</H2>
          <Para>A glow under UV light. In daylight, most stones look the same. The market still marks it down.</Para>
          <Table head={["Color", "None", "Faint", "Medium", "Strong"]}
            rows={["D", "G", "J"].map((c) => [c, ...["None", "Faint", "Medium", "Strong"].map((f) => <P key={f} v={flu(c, f).typical} href={natUrl(1.5, c, "VS1", "emerald", undefined, { fluor: f })} />)])} />
          <Verdict>Strong fluorescence takes {pctLess(flu("G", "Strong").typical, flu("G", "None").typical)}% off a G emerald cut. Open facets can show haze more than a round does. Buy strong glow only after a video check.</Verdict>

          <H2>Emerald Cut Diamond Cheapest Price: The 0.90 Carat</H2>
          <Para>Emerald cut prices jump hardest at 1 carat. A stone just under the line looks the same on the hand.</Para>
          <Table head={["Instead of", "Buy", "You save"]}
            rows={[J1, J15, J2].map((j) => [<span key="b">{j.b} ct (<P v={j.pb} href={natUrl(j.b)} />)</span>, <>{j.a.toFixed(2)} ct at <P key="a" v={j.pa} href={natUrl(j.a)} /></>, j.thin ? `about ${pctLess(j.pa, j.pb)}% (few listings)` : `${pctLess(j.pa, j.pb)}%`])} />
          <Verdict>The 0.90 carat saves {pctLess(J1.pa, J1.pb)}%. With $5,000 you get about {ctTxt(B5)}; $10,000 gets about {ctTxt(B10)}; $20,000 gets about {ctTxt(B20)}.</Verdict>
          <Quote>I always pull up 0.90 to 0.99 carat emerald cuts for clients. The face-up size is nearly identical, and the saving pays for the setting.</Quote>

          <H2>How the Emerald Diamond Price Calculator Works</H2>
          <Para>In {UPDATED} we priced {K.NAT_N.toLocaleString("en-US")} natural and {K.LAB_N.toLocaleString("en-US")} lab-grown emerald cuts. Most natural ones carry a <Ext href="https://www.gia.edu/">GIA</Ext> report. Retailers grade their cut: we saw {GOOD_N.toLocaleString("en-US")} Good, {VG_N.toLocaleString("en-US")} Very Good and {IDEAL_N.toLocaleString("en-US")} Ideal or Excellent.</Para>
          <Para>We tested it on {K.ACC.tested.toLocaleString("en-US")} emerald cuts it hadn&apos;t seen. The typical miss was {(K.ACC.medianError * 100).toFixed(1)}%. For a square step cut, use the <Go href="/asscher-cut-diamond-price-calculator">asscher cut diamond price calculator</Go>. For a sparkly rectangle, try the <Go href="/radiant-cut-diamond-price-calculator">radiant cut diamond price calculator</Go>.</Para>

          <H2>Frequently Asked Questions</H2>
          <FaqList faqs={FAQS} />

          <H2>Expert Summary</H2>
          <Para><Go href="/about-farzana">Farzana Hasan, diamond expert</Go>, recommends a G-VS1 emerald cut at 61–69% depth, ratio 1.40 to 1.50. Save on carat by buying just under 1 or 2 carats, not on clarity. Expect about <P v={n15.typical} href={natUrl(1.5)} />.</Para>

          <H2>See Also</H2>
          <ul style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, paddingLeft: "1.25rem" }}>
            <li><Go href="/emerald-cut-diamond">Emerald cut diamond guide</Go></li>
            <li><Go href="/emerald-cut-diamond-ideal-proportions">Emerald cut ideal proportions</Go></li>
            <li><Go href="/emerald-cut-diamond-engagement-rings">Emerald cut engagement rings</Go></li>
            <li><Go href="/loose-emerald-cut-diamond">Loose emerald cut diamond</Go></li>
            <li><Go href="/east-west-emerald-cut-diamond-ring">East-west emerald cut ring</Go></li>
            <li><Go href="/cushion-cut-vs-emerald-cut-diamond">Cushion vs emerald cut</Go></li>
            <li><Go href="/diamond-price-calculator">Diamond price calculator</Go></li>
            <li><Go href="/calculators">All diamond and gemstone calculators</Go></li>
          </ul>
        </div>
      </div>
    </>
  );
}
