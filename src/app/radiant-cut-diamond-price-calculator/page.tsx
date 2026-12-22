import type { Metadata } from "next";
import DiamondCalculator from "@/components/DiamondCalculator";
import { NM } from "@/lib/diamondPrice";
import { shapeKit, fmt, pctLess, vsWord, signed, ctTxt, UPDATED, LAB_UPDATED } from "@/lib/shapePageKit";
import { AnswerBox, Ext, FaqList, Go, H2, H3, Hero, P, Para, Quote, Stone, Table, Verdict, pageSchema, prose, type Faq } from "@/components/ShapePageUi";

// Radiant page. Its own story, from the radiant data: the length-to-width ratio is the radiant's biggest price lever
// (long radiants sell well above square ones), a radiant sits between the cheap squares and the pricier round, and
// depth matters more than table. Every number comes from the models.
export const dynamic = "force-static";
const K = shapeKit("radiant");
const { nat, lab, natUrl, labUrl, hasLab } = K;
const URL = "https://diamondcritics.com/radiant-cut-diamond-price-calculator";
const FEATURE = "https://diamondcritics.com/images/radiant-cut-diamond-price-calculator.jpg";
const OG = "https://diamondcritics.com/images/og/radiant-cut-diamond-price-calculator.jpg";

const n1 = nat(1), n15 = nat(1.5), n2 = nat(2), n3 = nat(3);
const l1 = lab(1), l3 = lab(3);
const sh1 = (sh: string, ct = 1) => nat(ct, "G", "VS1", sh);
// ratio, depth and fluorescence at 1.5 ct G-VS1, priced like the calculator's More details
const rat = (v: number) => nat(1.5, "G", "VS1", "radiant", undefined, { ratio: v });
const RATIOS = [1.0, 1.05, 1.15, 1.25, 1.3, 1.35, 1.4, 1.5];
const sq = rat(1.02), lg = rat(1.4);
const SQ_N = K.detailCount((r) => r[6] <= 1.08), LONG_N = K.detailCount((r) => r[6] >= 1.25);
const dep = (v: number) => nat(1.5, "G", "VS1", "radiant", undefined, { depth: v });
const DEPTHS = [62, 64, 66, 68, 70, 72, 74];
const flu = (c: string, f: string) => nat(1.5, c, "VS1", "radiant", undefined, { fluor: f });
// grades
const vs2 = nat(1, "G", "VS2"), si1 = nat(1, "G", "SI1"), h1 = nat(1, "H", "VS1"), hvs2 = nat(1, "H", "VS2"), vvs2 = nat(1, "G", "VVS2");
const JUMPS = [K.jump(0.9, 1), K.jump(1.4, 1.5), K.jump(1.9, 2)];
const B5 = K.biggest(5000, "natural"), B10 = K.biggest(10000, "natural"), B5L = K.biggest(5000, "lab");

const TITLE = "Radiant Cut Diamond Price Calculator by Carat and Ratio";
const DESC = `Square or long radiant? This radiant cut diamond price calculator prices both from ${K.ALL_N.toLocaleString("en-US")} listings, per carat up to 5 carats.`;
export const metadata: Metadata = {
  title: { absolute: TITLE }, description: DESC, alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESC, url: URL, type: "website", siteName: "Diamond Critics", images: [{ url: OG, width: 1500, height: 1000, alt: "Radiant cut diamond price calculator with real natural and lab-grown radiant cut prices" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

// a size question from Bing, answered from the model (every price links to matching stones)
const sizeFaq = (q: string, ct: number, tip: string, more?: { href: string; text: string }): Faq => {
  const n = nat(ct), l = lab(ct);
  return { q, a: `Around ${fmt(n.typical)} for a natural G-VS1 radiant. The usual range is ${fmt(n.low)} to ${fmt(n.high)}.${hasLab(ct) ? ` Lab-grown: about ${fmt(l.typical)}.` : ""} ${tip}`,
    urls: [natUrl(ct), natUrl(ct), natUrl(ct), ...(hasLab(ct) ? [labUrl(ct)] : [])], ...(more ? { more } : {}) };
};
const FAQS: Faq[] = [
  { q: "What is the radiant cut diamond price per carat?", a: `About ${fmt(n1.typical)} per carat at 1 carat, natural G-VS1. At 2 carats it's about ${fmt(n2.typical / 2)} per carat, and at 3 carats about ${fmt(n3.typical / 3)}.`, urls: [natUrl(1), natUrl(2), natUrl(3)] },
  sizeFaq("How much is a 1 carat radiant cut diamond?", 1, "A long radiant costs more than a square one.", { href: "/1-carat-radiant-cut-diamond-ring", text: "1 carat radiant ring guide" }),
  sizeFaq("How much does a 2 carat radiant cut diamond cost?", 2, "Pick square or long first, since ratio moves the price.", { href: "/2-carat-radiant-cut-diamond-ring", text: "2 carat radiant ring guide" }),
  { q: "Is a radiant cut cheaper than a round?", a: `Yes. A 1 carat G-VS1 radiant costs ${vsWord(n1.typical, sh1("round").typical)} a round. At 2 carats it costs ${vsWord(n2.typical, sh1("round", 2).typical)} one.`, urls: [], more: { href: "/round-diamond-vs-radiant-cut", text: "round vs radiant guide" } },
  { q: "What is a good ratio for a radiant diamond?", a: `1.00 to 1.05 for a square look, or 1.25 to 1.40 for a classic rectangle. A long radiant at 1.40 costs ${vsWord(lg.typical, sq.typical)} a square one at 1.02.`, urls: [], more: { href: "/radiant-cut-diamond-ideal-proportions", text: "radiant ideal proportions guide" } },
  { q: "Are radiant cuts more expensive than princess cuts?", a: `At 1 carat G-VS1, a radiant costs about ${fmt(n1.typical)} and a princess about ${fmt(sh1("princess").typical)}. So the radiant costs ${vsWord(n1.typical, sh1("princess").typical)} the princess. A square radiant prices closest to it.`, urls: [natUrl(1), natUrl(1, "G", "VS1", "princess")], more: { href: "/princess-cut-vs-radiant-cut-diamond", text: "princess vs radiant guide" } },
  { q: "Is a radiant cut more expensive than an emerald cut?", a: `At 1 carat G-VS1, a radiant costs about ${fmt(n1.typical)} and an emerald cut about ${fmt(sh1("emerald").typical)}. The radiant costs ${vsWord(n1.typical, sh1("emerald").typical)} the emerald cut. It also hides flaws better.`, urls: [natUrl(1), natUrl(1, "G", "VS1", "emerald")], more: { href: "/radiant-cut-vs-emerald-cut-diamond", text: "radiant vs emerald cut guide" } },
  { q: "How does a 3 carat radiant compare to an oval?", a: `A 3 carat G-VS1 radiant costs about ${fmt(n3.typical)}. An oval costs about ${fmt(sh1("oval", 3).typical)}. The radiant costs ${vsWord(n3.typical, sh1("oval", 3).typical)} the oval.`, urls: [natUrl(3), natUrl(3, "G", "VS1", "oval")], more: { href: "/radiant-vs-oval-cut-diamond", text: "radiant vs oval guide" } },
  { q: "Why are radiant cut diamonds popular?", a: "They mix the clean rectangle of an emerald cut with the sparkle of a round. The cropped corners are less likely to chip than a princess's points." },
  { q: "What is the best clarity for a radiant cut diamond?", a: `VS2. The brilliant facets hide small marks. A 1 carat G-VS2 costs ${pctLess(vs2.typical, n1.typical)}% less than VS1. SI1 saves more but check the video.`, urls: [] },
  { q: "What is the best color for a radiant cut diamond?", a: `G or H in white metal. Radiants hold color in the corners a little more than rounds. H costs ${pctLess(h1.typical, n1.typical)}% less than G at 1 carat.`, urls: [] },
  { q: "Is a radiant cut diamond a good investment?", a: "Not as an investment. Diamonds resell for 30% to 50% of retail. Buy it for the look, and pick a ratio you love." },
  { q: "How big is a $5,000 radiant cut diamond?", a: `About ${ctTxt(B5)} natural in G-VS1. Lab-grown, $5,000 buys about ${ctTxt(B5L)}.`, urls: [null] },
  { q: "How accurate is this radiant cut diamond price calculator?", a: `We tested it on ${K.ACC.tested.toLocaleString("en-US")} natural radiants it never saw. The typical miss was ${(K.ACC.medianError * 100).toFixed(1)}%. Enter the ratio under "More details" and it gets much closer.` },
];

const STEPS = [
  { name: "Choose natural or lab-grown", text: "Lab-grown radiants cost a small fraction of natural ones." },
  { name: "Enter the carat weight", text: "Copy it from the grading report." },
  { name: "Set color and clarity", text: "G-H and VS2 are the value picks for a radiant." },
  { name: "Enter the ratio", text: "Open More details. Long radiants cost more than square ones." },
  { name: "Add depth and fluorescence", text: "Copy them from the report for a tighter range." },
  { name: "Compare real radiants", text: "Open radiants that match your pick." },
];
const schema = pageSchema({
  url: URL, title: TITLE, desc: DESC, feature: FEATURE, published: "2026-12-20", modified: NM.newestPriceDate, crumb: "Radiant Cut Diamond Price Calculator",
  about: ["Radiant cut diamond price", "Radiant cut diamond price per carat", "Radiant cut diamond ratio", "Square radiant cut diamond", "Radiant vs princess cut price"],
  tool: { name: "Radiant Cut Diamond Price Calculator", alternateName: ["Radiant Diamond Price Calculator", "Radiant Cut Diamond Price Per Carat Calculator", "Radiant Cut Diamond Value Calculator"],
    description: `Free calculator that prices natural and lab-grown radiant cut diamonds from ${K.ALL_N.toLocaleString("en-US")} real listings, with ratio, depth and fluorescence.`,
    featureList: ["Radiant cut price per carat", "Square vs long radiant prices", "Radiant vs princess, emerald and oval", "Depth and fluorescence effects", "Real radiants near your pick"] },
  dataset: { name: "Radiant Cut Diamond Retail Price Snapshot", description: `${K.NAT_N.toLocaleString("en-US")} natural and ${K.LAB_N.toLocaleString("en-US")} lab-grown radiant listings; ${K.ranges.n.toLocaleString("en-US")} natural radiants with ratio, depth, table and fluorescence.`,
    variables: ["carat weight", "color", "clarity", "length-to-width ratio", "depth %", "table %", "fluorescence", "price (USD)"] },
  faqs: FAQS, howTo: { name: "How to Price a Radiant Cut Diamond", steps: STEPS },
});

const SIZES: { ct: number; slug: string; tip: string }[] = [
  { ct: 1, slug: "/1-carat-radiant-cut-diamond-ring", tip: "About 6.3 x 5 mm at a 1.25 ratio." },
  { ct: 1.5, slug: "/1-5-carat-radiant-cut-diamond-ring", tip: "A long 1.5 carat reads bigger on the hand than a square one." },
  { ct: 2, slug: "/2-carat-radiant-cut-diamond-ring", tip: "About 8 x 6.4 mm. A favorite size for a solitaire." },
  { ct: 2.5, slug: "/2-5-carat-radiant-cut-diamond-ring", tip: "Check the corners are even and the center bright." },
  { ct: 3, slug: "/3-carat-radiant-cut-diamond-ring", tip: "A bold rectangle. Compare several, since prices spread wide." },
];

export default function RadiantCutDiamondPriceCalculatorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Hero crumb="Radiant Cut Diamond Price Calculator" kicker={`${K.ALL_N.toLocaleString("en-US")} real radiant listings · Updated ${UPDATED}`} h1="Radiant Cut Diamond Price Calculator" sub="Square or long, priced from real radiant cuts">
        With a radiant, the shape of the rectangle moves the price as much as a grade does. Set carat, color and clarity, then enter the ratio from the report.
      </Hero>
      <div style={{ background: "#f6f4ef" }}><DiamondCalculator fixedShape="radiant" /></div>

      <div style={{ background: "#fff", padding: "1rem 0 5rem" }}>
        <div style={prose}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/radiant-cut-diamond-price-calculator.jpg" alt="Radiant cut diamond price calculator: a loose radiant cut diamond" width={1500} height={1000} loading="lazy" style={{ width: "100%", height: "auto", display: "block", marginBottom: "2.5rem" }} />

          <AnswerBox title="Radiant prices right now">
            <li>Natural 1 carat G-VS1 radiants sell near <P v={n1.typical} href={natUrl(1)} />, {vsWord(n1.typical, sh1("round").typical)} a round.</li>
            <li>A long radiant (1.40) costs {vsWord(lg.typical, sq.typical)} a square one (1.02) with the same grades.</li>
            <li>VS2 clarity saves {pctLess(vs2.typical, n1.typical)}% and looks the same in most radiants.</li>
            <li>Lab-grown costs about <P v={l1.typical} href={labUrl(1)} /> at 1 carat.</li>
          <li>At 1.5 carats, a square radiant costs about <P v={sq.typical} href={natUrl(1.5, "G", "VS1", "radiant", undefined, { ratio: 1.02 })} />; a long one about <P v={lg.typical} href={natUrl(1.5, "G", "VS1", "radiant", undefined, { ratio: 1.4 })} />.</li>
          <li>Lab-grown: about <P v={lab(2).typical} href={labUrl(2)} /> at 2 carats and <P v={l3.typical} href={labUrl(3)} /> at 3 carats.</li>
          </AnswerBox>

          <H2>Radiant Cut Diamond Price Per Carat</H2>
          <Para>Natural radiants in G color and VS1 clarity, any ratio. Our <Go href="/radiant-cut-diamond">radiant cut diamond guide</Go> explains the shape and how it&apos;s faceted.</Para>
          <Table head={["Carat", "Price", "Per carat", "Most sell for", "Lab-grown"]}
            rows={[0.5, 0.7, 0.9, 1, 1.5, 2, 2.5, 3, 4, 5].map((ct) => { const n = nat(ct); return [`${ct} ct`, <P key="p" v={n.typical} href={natUrl(ct)} />, <P key="pc" v={n.typical / ct} href={natUrl(ct)} />, <span key="rg"><P v={n.low} href={natUrl(ct)} />–<P v={n.high} href={natUrl(ct)} /></span>, hasLab(ct) ? <P key="l" v={lab(ct).typical} href={labUrl(ct)} /> : "—"]; })} />
          <Verdict>The range at each size is wide because radiants come in many outlines. The ratio section below explains most of that spread.</Verdict>

          <H2>Good Ratio for a Radiant Diamond: Square vs Long Price</H2>
          <Para><strong>Our pick:</strong> 1.00 to 1.05 for a square, or 1.25 to 1.40 for a rectangle.</Para>
          <Para>Ratio: length divided by width. A 1.00 radiant is a square with cropped corners. At 1.25 and up, it&apos;s a rectangle. Of the {K.ranges.n.toLocaleString("en-US")} radiants we checked in detail, {SQ_N.toLocaleString("en-US")} were near square and {LONG_N.toLocaleString("en-US")} were long.</Para>
          <Table head={["Ratio", "1.5 ct G-VS1", "vs typical", "Look"]}
            rows={RATIOS.map((v) => { const e = rat(v); return [v.toFixed(2), <P key="p" v={e.typical} href={natUrl(1.5, "G", "VS1", "radiant", undefined, { ratio: v })} />, signed(e.typical, n15.typical),
              v <= 1.05 ? "Square. The value pick." : v <= 1.2 ? "Soft rectangle." : v <= 1.35 ? "Classic radiant." : "Long and dramatic. Priced higher."]; })} />
          <Verdict>A long radiant at 1.40 costs {vsWord(lg.typical, sq.typical)} a 1.02 square. If you like square, you get a real saving. For the long look, see <Go href="/elongated-radiant-cut-diamond">elongated radiants</Go>; for square, see <Go href="/square-radiant-cut-diamond">square radiants</Go>.</Verdict>
          <Quote>I ask every radiant client one question first: square or long? The answer changes the budget more than the color grade.</Quote>

          <H2>How Much Is a Radiant Cut Diamond by Carat?</H2>
          {SIZES.map(({ ct, slug, tip }) => { const n = nat(ct); return (
            <div key={ct}>
              <H3>{ct} Carat Radiant Cut Diamond Price</H3>
              <Para>A G-VS1 radiant at {ct} carats sells near <P v={n.typical} href={natUrl(ct)} />. The usual range is <P v={n.low} href={natUrl(ct)} /> to <P v={n.high} href={natUrl(ct)} />, about <P v={n.typical / ct} href={natUrl(ct)} /> per carat.{[1, 1.5, 2, 3].includes(ct) ? <> At {(ct - 0.1).toFixed(2)} carats, it&apos;s about <P v={nat(ct - 0.1).typical} href={natUrl(ct - 0.1)} />.</> : null}{hasLab(ct) ? <> Lab-grown: about <P v={lab(ct).typical} href={labUrl(ct)} />.</> : null} {tip} <Go href={slug}>See {ct} carat radiant rings.</Go></Para>
            </div>); })}

          <H2>Radiant Cut Diamond Worth: Real Listings</H2>
          <Para>As of {UPDATED}, a natural 1 carat G-VS1 radiant sells for about <P v={n1.typical} href={natUrl(1)} />. A 2 carat runs about <P v={n2.typical} href={natUrl(2)} />. Resale offers tend to come in at 30% to 50% of retail.</Para>
          <Table head={["Size", "Natural radiant", "Lab-grown radiant"]}
            rows={["1", "1.5", "2", "3"].map((s) => [`${s} ct`, <Stone key="n" s={K.example("natural", s)} />, <Stone key="l" s={K.example("lab", s)} />])} />
          <Verdict>Verify the report at <Ext href="https://www.gia.edu/report-check-landing">GIA Report Check</Ext>, or <Ext href="https://www.igi.org/">IGI</Ext> for lab-grown. Buying loose? See <Go href="/loose-radiant-cut-diamond">loose radiant cut diamonds</Go>.</Verdict>

          <H2>Lab-Grown vs Natural Radiant Cut: What You Save</H2>
          <Para>Every size and grade: <Go href="/diamond-prices/lab-grown/radiant">lab grown radiant cut diamond prices</Go>.</Para>
          <Table head={["Carat", "Lab-grown", "Natural", "Lab costs"]}
            rows={[1, 1.5, 2, 3].filter(hasLab).map((ct) => [`${ct} ct`, <P key="l" v={lab(ct).typical} href={labUrl(ct)} />, <P key="n" v={nat(ct).typical} href={natUrl(ct)} />, `${Math.round((lab(ct).typical / nat(ct).typical) * 1000) / 10}% of natural`])} />
          <Verdict>In lab-grown, a 3 carat radiant runs about <P v={l3.typical} href={labUrl(3)} />. The lab data is from {LAB_UPDATED}. Read our <Go href="/lab-grown-radiant-cut-diamond">lab grown radiant guide</Go>.</Verdict>

          <H2>Radiant Cut Diamond Price vs Princess, Emerald and Round</H2>
          <Para>A radiant sits between the step-cut emerald and the brilliant round. Here are all four at G-VS1.</Para>
          <Table head={["Carat", "Radiant", "Princess", "Emerald", "Round"]}
            rows={[1, 2, 3].map((ct) => [`${ct} ct`, ...["radiant", "princess", "emerald", "round"].map((sh) => <P key={sh} v={sh1(sh, ct).typical} href={natUrl(ct, "G", "VS1", sh)} />)])} />
          <Verdict>At 1 carat, a radiant costs {vsWord(n1.typical, sh1("princess").typical)} a princess. It costs {vsWord(n1.typical, sh1("emerald").typical)} an emerald cut. Compare looks in <Go href="/princess-cut-vs-radiant-cut-diamond">princess vs radiant</Go>, <Go href="/radiant-cut-vs-emerald-cut-diamond">radiant vs emerald</Go> and <Go href="/cushion-cut-vs-radiant-cut-diamond">cushion vs radiant</Go>.</Verdict>

          <H2>Radiant Cut Diamond Depth and Price</H2>
          <Para>Most radiants sit at {K.ranges.depth?.[0]}–{K.ranges.depth?.[2]}% depth. Deeper stones hide weight below the girdle.</Para>
          <Table head={["Depth", "1.5 ct G-VS1", "vs typical", "What this means"]}
            rows={DEPTHS.map((v) => { const e = dep(v); return [`${v}%`, <P key="p" v={e.typical} href={natUrl(1.5, "G", "VS1", "radiant", undefined, { depth: v })} />, signed(e.typical, n15.typical),
              v < 64 ? "Shallow. Faces up big." : v <= 69 ? "Our range. Bright and lively." : v <= 71 ? "A bit deep." : "Deep. Smaller face-up for its weight."]; })} />
          <Verdict>Depth moves the price a few percent either way. Table size barely moves it in our data. Aim for 61% to 69% depth; our <Go href="/radiant-cut-diamond-ideal-proportions">radiant proportions guide</Go> shows why.</Verdict>

          <H2>Best Radiant Cut Diamond Clarity and Color</H2>
          <Para><strong>Our pick:</strong> VS2 clarity and G or H color.</Para>
          <Para>Radiants have brilliant facets, so small marks hide well. Corners can hold a little color.</Para>
          <Table head={["Grade", "1 ct price", "vs G-VS1", "What this means"]}
            rows={([["G-VVS2", vvs2], ["G-VS1", n1], ["G-VS2", vs2], ["H-VS1", h1], ["H-VS2", hvs2], ["G-SI1", si1]] as const).map(([g, e]) => [g, <P key="p" v={e.typical} href={natUrl(1, g.split("-")[0], g.split("-")[1])} />, g === "G-VS1" ? "—" : signed(e.typical, n1.typical),
              g === "G-VVS2" ? "Clean even up close." : g === "G-VS1" ? "Our benchmark." : g === "G-VS2" ? "Clean to the eye in most radiants." : g === "H-VS1" ? "White once set." : g === "H-VS2" ? "Our value pick." : "A big saving. Check the video first."])} />
          <Verdict>H-VS2 costs <P v={hvs2.typical} href={natUrl(1, "H", "VS2")} /> at 1 carat. In a <Go href="/radiant-cut-engagement-rings-yellow-gold">yellow gold radiant ring</Go>, I or J color looks warm and saves more.</Verdict>

          <H2>Radiant Cut Diamond Fluorescence by Color</H2>
          <Table head={["Color", "None", "Faint", "Medium", "Strong"]}
            rows={["D", "G", "J"].map((c) => [c, ...["None", "Faint", "Medium", "Strong"].map((f) => <P key={f} v={flu(c, f).typical} href={natUrl(1.5, c, "VS1", "radiant", undefined, { fluor: f })} />)])} />
          <Verdict>Strong fluorescence takes {pctLess(flu("D", "Strong").typical, flu("D", "None").typical)}% off a D radiant and {pctLess(flu("J", "Strong").typical, flu("J", "None").typical)}% off a J. In near-colorless grades it&apos;s a fair way to save.</Verdict>

          <H2>Radiant Cut Diamond Cheapest Price: Buy Below the Steps</H2>
          <Table head={["Instead of", "Buy", "You save"]}
            rows={JUMPS.map((j) => [<span key="b">{j.b} ct (<P v={j.pb} href={natUrl(j.b)} />)</span>, <>{j.a.toFixed(2)} ct at <P key="a" v={j.pa} href={natUrl(j.a)} /></>, j.thin ? `about ${pctLess(j.pa, j.pb)}% (few listings)` : `${pctLess(j.pa, j.pb)}%`])} />
          <Verdict>$5,000 buys about {ctTxt(B5)} natural; $10,000 about {ctTxt(B10)}. Lab-grown, $5,000 reaches {ctTxt(B5L)}.</Verdict>

          <H2>How Accurate Is the Radiant Cut Diamond Price Calculator?</H2>
          <Para>Behind these prices: {K.NAT_N.toLocaleString("en-US")} natural and {K.LAB_N.toLocaleString("en-US")} lab-grown radiants, checked in {UPDATED}, most graded by <Ext href="https://www.gia.edu/">GIA</Ext>. For {K.ranges.n.toLocaleString("en-US")} we also have ratio, depth and fluorescence. A test on {K.ACC.tested.toLocaleString("en-US")} unseen radiants gave a typical miss of {(K.ACC.medianError * 100).toFixed(1)}%.</Para>
          <Para>Want step-cut calm instead of sparkle? Try the <Go href="/emerald-cut-diamond-price-calculator">emerald diamond price calculator</Go>. For a crisp square, use the <Go href="/princess-cut-diamond-price-calculator">princess cut diamond price calculator</Go>.</Para>

          <H2>Frequently Asked Questions</H2>
          <FaqList faqs={FAQS} />

          <H2>Expert Summary</H2>
          <Para><Go href="/about-farzana">Farzana Hasan, diamond expert</Go>, recommends an H-VS2 radiant at 61–69% depth. Pick square or long first, since ratio drives the price. A 1.5 carat G-VS1 radiant sells near <P v={n15.typical} href={natUrl(1.5)} />.</Para>

          <H2>See Also</H2>
          <ul style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, paddingLeft: "1.25rem" }}>
            <li><Go href="/radiant-cut-diamond">Radiant cut diamond guide</Go></li>
            <li><Go href="/radiant-cut-engagement-rings">Radiant cut engagement rings</Go></li>
            <li><Go href="/radiant-cut-vs-brilliant-cut-diamond">Radiant vs brilliant cut</Go></li>
            <li><Go href="/radiant-vs-oval-cut-diamond">Radiant vs oval</Go></li>
            <li><Go href="/asscher-cut-vs-radiant-cut-diamond">Asscher vs radiant</Go></li>
            <li><Go href="/radiant-cut-solitaire-engagement-ring">Radiant solitaire rings</Go></li>
            <li><Go href="/diamond-price-calculator">Diamond price calculator</Go></li>
            <li><Go href="/calculators">All diamond and gemstone calculators</Go></li>
          </ul>
        </div>
      </div>
    </>
  );
}
