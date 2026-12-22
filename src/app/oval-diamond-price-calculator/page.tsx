import type { Metadata } from "next";
import DiamondCalculator from "@/components/DiamondCalculator";
import { NM } from "@/lib/diamondPrice";
import { shapeKit, shapesAt, fmt, pctLess, pctMore, vsWord, signed, ctTxt, SHAPE_NAME, UPDATED, LAB_UPDATED } from "@/lib/shapePageKit";
import { AnswerBox, Ext, FaqList, Go, H2, H3, Hero, P, Para, Quote, Stone, Table, Verdict, pageSchema, prose, type Faq } from "@/components/ShapePageUi";

// Oval page. Its own story, from the oval data: ovals no longer cost less than rounds, cut grade and depth move the
// price, ratio barely does. Every number comes from the models and updates on each rebuild; sentences that compare
// two prices are worded from the numbers, so they stay true.
export const dynamic = "force-static";
const K = shapeKit("oval");
const { nat, lab, natUrl, labUrl, hasLab } = K;
const URL = "https://diamondcritics.com/oval-diamond-price-calculator";
const FEATURE = "https://diamondcritics.com/images/oval-diamond-price-calculator.jpg";
const OG = "https://diamondcritics.com/images/og/oval-diamond-price-calculator.jpg";
const ROUNDED = `${(Math.floor(K.ALL_N / 1000) * 1000).toLocaleString("en-US")}+`;

// ── the numbers this page is built on ──
const n1 = nat(1), n15 = nat(1.5), n2 = nat(2), n25 = nat(2.5), n3 = nat(3);
const l1 = lab(1), l2 = lab(2), l3 = lab(3);
const r1 = nat(1, "G", "VS1", "round"), r2 = nat(2, "G", "VS1", "round"), r3 = nat(3, "G", "VS1", "round");
const OVR = [n1.typical / r1.typical, n2.typical / r2.typical, n3.typical / r3.typical].map((x) => x - 1);
const OVAL_CHEAPER = OVR.every((d) => d < -0.1), NEAR_ROUND = OVR.every((d) => Math.abs(d) < 0.1);
const RANK1 = shapesAt(1).findIndex(([s]) => s === "oval") + 1;
const cheap1 = shapesAt(1)[0];
const ORD = ["", "", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th"]; // index 1 = priciest, worded below

// cut
const cutG = nat(1.5, "G", "VS1", "oval", "Good"), cutV = nat(1.5, "G", "VS1", "oval", "Very Good"), cutI = nat(1.5, "G", "VS1", "oval", "Ideal");
const IDEAL_N = K.cutCount("Ideal"), VG_N = K.cutCount("Very Good"), GOOD_N = K.cutCount("Good");
// depth and ratio, priced exactly as the calculator's "More details" does (1.5 ct G-VS1)
const R = K.ranges;
const DEPTHS = [58, 60, 62, 63.5, 65, 66.5, 68];
const dep = (v: number) => nat(1.5, "G", "VS1", "oval", undefined, { depth: v });
const deep = dep(66.5), mid = dep(62);
const RATIOS = [1.3, 1.35, 1.4, 1.45, 1.5, 1.55, 1.6];
const rat = (v: number) => nat(1.5, "G", "VS1", "oval", undefined, { ratio: v });
const ratioSpread = Math.max(...RATIOS.map((v) => rat(v).typical)) / Math.min(...RATIOS.map((v) => rat(v).typical)) - 1;
// fluorescence at 1.5 ct, three colors
const flu = (c: string, f: string) => nat(1.5, c, "VS1", "oval", undefined, { fluor: f });
const strongG = flu("G", "Strong"), noneG = flu("G", "None");
// grades
const vs2 = nat(1, "G", "VS2"), si1 = nat(1, "G", "SI1"), h1 = nat(1, "H", "VS1"), hvs2 = nat(1, "H", "VS2"), vvs2 = nat(1, "G", "VVS2"), d1 = nat(1, "D", "VS1");
// round-size jumps
const JUMPS = [K.jump(0.9, 1), K.jump(1.4, 1.5), K.jump(1.9, 2)];
const BEST_JUMP = [...JUMPS].filter((j) => !j.thin).sort((a, b) => a.pa / a.pb - b.pa / b.pb)[0];
const B5 = K.biggest(5000, "natural"), B10 = K.biggest(10000, "natural"), B5L = K.biggest(5000, "lab");

// title kept as it was: it ranks first on Bing for "oval diamond price calculator"
const TITLE = `Oval Diamond Price Calculator: ${ROUNDED} Real Oval Cut Prices`;
const DESC = `Oval diamond price calculator using ${K.ALL_N.toLocaleString("en-US")} real ovals. Price per carat, 1 to 3 carat prices, and what cut, depth and ratio do.`;
export const metadata: Metadata = {
  title: { absolute: TITLE }, description: DESC, alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESC, url: URL, type: "website", siteName: "Diamond Critics", images: [{ url: OG, width: 1500, height: 1000, alt: "Oval diamond price calculator with real natural and lab-grown oval prices" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

// ── FAQs: oval questions people type into Bing (related searches and autocomplete, December 2026) ──
// a size question from Bing, answered from the model (every price links to matching stones)
const sizeFaq = (q: string, ct: number, tip: string, more?: { href: string; text: string }): Faq => {
  const n = nat(ct), l = lab(ct);
  return { q, a: `Expect about ${fmt(n.typical)} for a natural G-VS1 oval. Most land between ${fmt(n.low)} and ${fmt(n.high)}.${hasLab(ct) ? ` Lab-grown: about ${fmt(l.typical)}.` : ""} ${tip}`,
    urls: [natUrl(ct), natUrl(ct), natUrl(ct), ...(hasLab(ct) ? [labUrl(ct)] : [])], ...(more ? { more } : {}) };
};
const FAQS: Faq[] = [
  { q: "What is the oval diamond price per carat?", a: `About ${fmt(n1.typical)} per carat at 1 carat, for a natural G-VS1. It rises to ${fmt(n2.typical / 2)} per carat at 2 carats and ${fmt(n3.typical / 3)} at 3 carats. Bigger ovals are rarer, so each carat costs more.`, urls: [natUrl(1), natUrl(2), natUrl(3)] },
  sizeFaq("How much is a 2 carat oval diamond?", 2, "Ask for a video, since the bow-tie grows with size.", { href: "/2-carat-oval-diamond-price", text: "2 carat oval diamond price guide" }),
  sizeFaq("How much does a 3 carat oval diamond cost?", 3, "Natural ovals this big are rare, so compare several.", { href: "/3-carat-oval-diamond-price", text: "3 carat oval diamond price guide" }),
  { q: "How much is a natural oval diamond?", a: `A natural 1 carat G-VS1 oval costs about ${fmt(n1.typical)}. Most sell between ${fmt(n1.low)} and ${fmt(n1.high)}. The same oval lab-grown costs about ${fmt(l1.typical)}.`, urls: [natUrl(1), natUrl(1), natUrl(1), labUrl(1)] },
  { q: "How much is a 2.5 carat oval diamond?", a: `About ${fmt(n25.typical)} natural, in G color and VS1 clarity. Most sell between ${fmt(n25.low)} and ${fmt(n25.high)}.`, urls: [natUrl(2.5), natUrl(2.5), natUrl(2.5)], more: { href: "/2-5-carat-oval-diamond-price", text: "2.5 carat oval diamond price guide" } },
  { q: "Are oval diamonds cheaper than round diamonds?", a: OVAL_CHEAPER ? `Yes. A 1 carat G-VS1 oval costs about ${fmt(n1.typical)}, ${vsWord(n1.typical, r1.typical)} a round at ${fmt(r1.typical)}.` : `Not by much anymore. A 1 carat G-VS1 oval costs about ${fmt(n1.typical)}, ${vsWord(n1.typical, r1.typical)} a round at ${fmt(r1.typical)}. Ovals are popular now, and prices caught up.`, urls: [natUrl(1), natUrl(1, "G", "VS1", "round")], more: { href: "/round-diamond-vs-oval-diamond", text: "round vs oval diamond guide" } },
  { q: "Why are oval diamonds so expensive?", a: `Demand. Ovals became one of the most wanted shapes, and prices rose to meet rounds. A 1 carat G-VS1 oval now costs about ${fmt(n1.typical)}, ${vsWord(n1.typical, r1.typical)} a round.`, urls: [natUrl(1)] },
  { q: "Why does my oval diamond look yellow at the ends?", a: "The tips are the thinnest part of an oval. Light travels farther there, so body color gathers at the ends. In I color and lower, you can see it. G or H keeps the tips white." },
  { q: "What is the best color for an oval diamond?", a: `G or H in white gold or platinum. H costs about ${fmt(h1.typical)} at 1 carat, ${pctLess(h1.typical, n1.typical)}% less than G. In yellow or rose gold, I or J looks fine and saves more.`, urls: [natUrl(1, "H", "VS1")] },
  { q: "Why are oval diamonds so popular?", a: "An oval looks bigger than a round of the same weight. Its long shape makes fingers look slimmer. It also hides small flaws well, so a lower clarity still looks clean." },
  { q: "What ratio is best for an oval diamond?", a: `Most ovals sell between ${R.ratio?.[0]} and ${R.ratio?.[2]}. We like 1.35 to 1.50 for a classic look. Ratio barely moves the price, so pick the outline you love.`, more: { href: "/oval-diamond-ideal-proportions", text: "oval ideal proportions guide" } },
  { q: "What is the best depth for an oval diamond?", a: `We'd stay under 64%. A 1.5 carat oval at 66.5% depth costs about ${fmt(deep.typical)}, ${vsWord(deep.typical, mid.typical)} one at 62%. Deep ovals hold weight underneath, so they look smaller from the top.`, urls: [natUrl(1.5, "G", "VS1", "oval", undefined, { depth: 66.5 }), natUrl(1.5, "G", "VS1", "oval", undefined, { depth: 62 })] },
  { q: "Does fluorescence lower the price of an oval diamond?", a: `Yes. A 1.5 carat G-VS1 oval with strong fluorescence costs about ${fmt(strongG.typical)}. With none, it costs about ${fmt(noneG.typical)}. Most strong-glow stones look fine in daylight, but check the video.`, urls: [natUrl(1.5, "G", "VS1", "oval", undefined, { fluor: "Strong" }), natUrl(1.5, "G", "VS1", "oval", undefined, { fluor: "None" })] },
  { q: "How much is a 3 carat oval lab grown diamond?", a: `About ${fmt(l3.typical)} in G color and VS1 clarity. A natural 3 carat oval costs about ${fmt(n3.typical)}. Lab prices keep falling, so check the live listing.`, urls: [labUrl(3), natUrl(3)] },
  { q: "How big is a $5,000 oval diamond?", a: `About ${ctTxt(B5)} natural, in G color and VS1 clarity. Lab-grown, $5,000 buys about ${ctTxt(B5L)}.`, urls: [null], more: { href: "/oval-diamond-under-5000", text: "oval diamonds under $5,000" } },
  { q: "Is VS2 clarity good for an oval diamond?", a: `Yes, it's our pick. VS2 costs about ${fmt(vs2.typical)} at 1 carat, ${pctLess(vs2.typical, n1.typical)}% less than VS1. Most VS2 ovals look clean without a loupe.`, urls: [natUrl(1, "G", "VS2")], more: { href: "/vs2-oval-diamond", text: "VS2 oval diamond guide" } },
  { q: "How accurate is this oval diamond price calculator?", a: `We tested it on ${K.ACC.tested.toLocaleString("en-US")} natural ovals it never saw. The typical miss was ${(K.ACC.medianError * 100).toFixed(1)}%. Add depth, ratio and fluorescence under "More details" and the range gets tighter.` },
  { q: "Does the oval diamond price include the setting?", a: "No. Every price here is for the loose oval only. Add the ring setting on top." },
];

const STEPS = [
  { name: "Choose natural or lab-grown", text: "Lab-grown ovals cost a small fraction of natural ones." },
  { name: "Enter the carat weight", text: "Type the weight from the grading report, or use the slider." },
  { name: "Set color and clarity", text: "G or H color and VS2 clarity give the best value in an oval." },
  { name: "Pick the cut grade", text: "Ideal costs more and usually shows a softer bow-tie. Any prices the usual mix." },
  { name: "Add the report details", text: "Open More details. Enter depth, ratio and fluorescence for a tighter range." },
  { name: "Compare with real ovals", text: "Check the price and range, then open real ovals that match your pick." },
];
const schema = pageSchema({
  url: URL, title: TITLE, desc: DESC, feature: FEATURE, published: "2026-12-19", modified: NM.newestPriceDate, crumb: "Oval Diamond Price Calculator",
  about: ["Oval diamond price", "Oval diamond price per carat", "Natural oval diamond price", "Oval diamond price chart", "Diamond price per carat"],
  tool: { name: "Oval Diamond Price Calculator", alternateName: ["Oval Cut Diamond Price Calculator", "Oval Diamond Price Per Carat Calculator", "Oval Diamond Value Calculator"],
    description: `Free calculator that prices natural and lab-grown oval diamonds from ${K.ALL_N.toLocaleString("en-US")} real retail listings, including depth, ratio and fluorescence.`,
    featureList: ["Oval diamond price per carat", "1 to 5 carat oval prices", "Cut grade, depth, ratio and fluorescence effects", "Natural vs lab-grown oval prices", "Real ovals near your pick"] },
  dataset: { name: "Oval Diamond Retail Price Snapshot", description: `${K.NAT_N.toLocaleString("en-US")} natural and ${K.LAB_N.toLocaleString("en-US")} lab-grown oval diamond listings with carat, color, clarity, cut, grading lab and price; ${K.ranges.n.toLocaleString("en-US")} natural ovals with depth, table, ratio and fluorescence.`,
    variables: ["carat weight", "color", "clarity", "cut", "depth %", "table %", "length-to-width ratio", "fluorescence", "price (USD)"] },
  faqs: FAQS, howTo: { name: "How to Price an Oval Diamond", steps: STEPS },
});

const SIZES: { ct: number; slug: string; note: string }[] = [
  { ct: 1, slug: "/1-carat-oval-diamond-price", note: `A 1 carat oval measures about 7.7 x 5.7 mm. From the top, that matches a 1.1 carat round.` },
  { ct: 1.5, slug: "/1-5-carat-oval-diamond-price", note: `Ovals are priced in steps. A 1.40 carat costs about ${fmt(nat(1.4).typical)}, so the step to 1.5 adds ${pctMore(n15.typical, nat(1.4).typical)}%.` },
  { ct: 2, slug: "/2-carat-oval-diamond-price", note: "At 2 carats the bow-tie gets bigger too. Ask for a video before you pay this much." },
  { ct: 2.5, slug: "/2-5-carat-oval-diamond-price", note: "Few people shop this size, so the spread between stones is wide. Compare at least five." },
  { ct: 3, slug: "/3-carat-oval-diamond-price", note: `Natural 3 carat ovals are rare. Lab-grown costs about ${fmt(l3.typical)} for the same look.` },
];

export default function OvalDiamondPriceCalculatorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Hero crumb="Oval Diamond Price Calculator" kicker={`${K.ALL_N.toLocaleString("en-US")} real oval listings · Updated ${UPDATED}`} h1="Oval Diamond Price Calculator" sub="Oval diamond price per carat, natural and lab-grown">
        Price any oval diamond in seconds. Set the carat, color, clarity and cut. Add depth, ratio and fluorescence from the report for a tighter range. Built on {ROUNDED} real ovals.
      </Hero>
      <div style={{ background: "#f6f4ef" }}><DiamondCalculator fixedShape="oval" /></div>

      <div style={{ background: "#fff", padding: "1rem 0 5rem" }}>
        <div style={prose}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/oval-diamond-price-calculator.jpg" alt="Oval diamond price calculator: a loose oval cut diamond on textured paper" width={1500} height={1000} loading="lazy" style={{ width: "100%", height: "auto", display: "block", marginBottom: "2.5rem" }} />

          <AnswerBox title="Oval diamond prices right now">
            <li>Natural ovals start near <P v={n1.typical} href={natUrl(1)} /> at 1 carat and reach about <P v={n2.typical} href={natUrl(2)} /> at 2 carats.</li>
            <li>{NEAR_ROUND ? "Ovals now cost about the same as rounds." : OVAL_CHEAPER ? "Ovals still cost less than rounds." : "Oval and round prices sit close together."} At 1 carat, an oval costs {vsWord(n1.typical, r1.typical)} a round.</li>
            <li>An Ideal cut costs about {pctMore(cutI.typical, cutG.typical)}% more than Good. Depth matters too: a deep oval costs less and looks smaller.</li>
            <li>Lab-grown costs about <P v={l1.typical} href={labUrl(1)} /> at 1 carat, {Math.round((l1.typical / n1.typical) * 100)}% of the natural price.</li>
          </AnswerBox>

          <H2>Oval Diamond Price Per Carat</H2>
          <Para>
            Diamond price per carat is the price divided by the weight. It climbs as ovals get bigger, because big ovals are rarer. Prices below are natural ovals in G color and VS1 clarity. New to the shape? Read our <Go href="/oval-cut-diamond">oval cut diamond guide</Go> first.
          </Para>
          <Table head={["Carat", "Oval price", "Price per carat", "Most sell for", "What this means"]}
            rows={[0.5, 0.7, 0.9, 1, 1.25, 1.5, 2, 2.5, 3, 4, 5].map((ct) => { const n = nat(ct); return [
              `${ct} ct`, <P key="p" v={n.typical} href={natUrl(ct)} />, <P key="pc" v={n.typical / ct} href={natUrl(ct)} />, <span key="rg"><P v={n.low} href={natUrl(ct)} />–<P v={n.high} href={natUrl(ct)} /></span>,
              ct < 1 ? "Under 1 carat, each carat costs far less." : ct === 1 ? "The first big price step." : ct <= 2 ? `Each carat costs ${(n.typical / ct / n1.typical).toFixed(1)}× the 1 carat rate.` : "Rare sizes. Each stone is priced almost on its own."]; })} />
          <Verdict>A 2 carat oval costs about {(n2.typical / n1.typical).toFixed(1)} times a 1 carat, not twice. The price per carat is the fairest way to compare two ovals of different sizes.</Verdict>

          <H2>Oval Diamond Prices by Size</H2>
          <Para>These are the sizes people search for most. Each one links to stones at that size and to our full guide. Going bigger? See the <Go href="/4-carat-oval-diamond-price">4 carat</Go> and <Go href="/5-carat-oval-diamond-price">5 carat oval</Go> guides.</Para>
          {SIZES.map(({ ct, slug, note }) => { const n = nat(ct), l = lab(ct); return (
            <div key={ct}>
              <H3>{ct} Carat Oval Diamond Price</H3>
              <Para>
                Expect about <P v={n.typical} href={natUrl(ct)} /> for a natural G-VS1 oval at {ct} carats. Most land between <P v={n.low} href={natUrl(ct)} /> and <P v={n.high} href={natUrl(ct)} />, or about <P v={n.typical / ct} href={natUrl(ct)} /> per carat.{[1, 1.5, 2, 3].includes(ct) ? <> Drop to {(ct - 0.1).toFixed(2)} carats and it costs about <P v={nat(ct - 0.1).typical} href={natUrl(ct - 0.1)} />.</> : null}{hasLab(ct) ? <> Lab-grown: about <P v={l.typical} href={labUrl(ct)} />.</> : null} {note} <Go href={slug}>See the {ct} carat oval guide.</Go>
              </Para>
            </div>); })}
          <Quote>When a client asks me for a 2 carat oval, I show them a 1.90 first. I&apos;ve rarely seen anyone spot the difference on the hand.</Quote>

          <H2>How Much Is an Oval Diamond Worth Today?</H2>
          <Para>Right now, a natural 1 carat G-VS1 oval retails for about <P v={n1.typical} href={natUrl(1)} /> at retail. The 2 carat retails near <P v={n2.typical} href={natUrl(2)} />. Sell it later and expect 30% to 50% of that. These real listings sit inside the calculator&apos;s range for their grades.</Para>
          <Para>These are real listings from our last price check. Each one sits inside the calculator&apos;s range for its grades.</Para>
          <Table head={["Size", "Natural oval", "Lab-grown oval"]}
            rows={["1", "1.5", "2", "3"].map((s) => [`${s} ct`, <Stone key="n" s={K.example("natural", s)} />, <Stone key="l" s={K.example("lab", s)} />])} />
          <Verdict>Check the grading report number before you buy. Use <Ext href="https://www.gia.edu/report-check-landing">GIA Report Check</Ext> for natural ovals or <Ext href="https://www.igi.org/">IGI</Ext> for lab-grown.</Verdict>

          <H2>Oval Diamond Cost: Buy Just Under 1, 1.5 or 2 Carats</H2>
          <Para>Oval prices jump at 1, 1.5 and 2 carats. A stone a little under the line looks the same on your hand.</Para>
          <Table head={["Instead of", "Buy", "You save", "What this means"]}
            rows={JUMPS.map((j) => [<span key="b">{j.b} ct (<P v={j.pb} href={natUrl(j.b)} />)</span>, <>{j.a.toFixed(2)} ct at <P key="a" v={j.pa} href={natUrl(j.a)} /></>, `${pctLess(j.pa, j.pb)}%`, j.thin ? "Few listings here. Treat it as a rough guide." : `About ${(100 * (1 - Math.cbrt(j.a / j.b))).toFixed(1)}% smaller across.`])} />
          <Verdict>The {BEST_JUMP.a.toFixed(2)} carat saves the most: {pctLess(BEST_JUMP.pa, BEST_JUMP.pb)}% off the {BEST_JUMP.b} carat price. With $5,000 you get about {ctTxt(B5)} natural. With $10,000, about {ctTxt(B10)}. See real picks in our <Go href="/oval-diamond-under-5000">oval diamonds under $5,000</Go> guide.</Verdict>

          <H2>Oval Diamond Price: Natural vs Lab-Grown</H2>
          <Para>Every size and grade: <Go href="/diamond-prices/natural/oval">natural oval diamond prices</Go>.</Para>
          <Para>Natural ovals hold far more value. Lab-grown ovals cost a small fraction and keep getting cheaper. Same grades below: G color, VS1 clarity.</Para>
          <Table head={["Carat", "Natural", "Lab-grown", "Lab costs", "What this means"]}
            rows={[1, 1.5, 2, 3, 4].filter(hasLab).map((ct) => { const n = nat(ct).typical, l = lab(ct).typical; return [`${ct} ct`, <P key="n" v={n} href={natUrl(ct)} />, <P key="l" v={l} href={labUrl(ct)} />, `${Math.round((l / n) * 1000) / 10}% of natural`,
              ct <= 1.5 ? "The lab savings could pay for the whole setting." : "A big lab oval costs less than a small natural one."]; })} />
          <Verdict>Choose natural if you care about rarity and value later. Choose lab-grown for size per dollar, or if you want a big stone in a <Go href="/oval-diamond-solitaire-engagement-ring">solitaire</Go>. Our lab prices date from {LAB_UPDATED} and fall fast. See our <Go href="/lab-grown-oval-diamond">lab grown oval diamond guide</Go>.</Verdict>

          <H2>Oval Diamond Price vs Round: Still Cheaper?</H2>
          <Para>
            Many guides still say ovals cost far less than rounds. {NEAR_ROUND ? "That's no longer true in the inventory we checked." : OVAL_CHEAPER ? "That still holds in the inventory we checked." : "The gap is smaller now."} At 1 carat, oval is the {RANK1 === 10 ? "" : `${ORD[11 - RANK1]} `}priciest of 10 shapes. The cheapest is {SHAPE_NAME[cheap1[0]].toLowerCase()}, at about {fmt(cheap1[1])}.
          </Para>
          <Table head={["Carat", "Oval", "Round", "Gap", "What this means"]}
            rows={[1, 2, 3].map((ct, k) => [`${ct} ct`, <P key="o" v={nat(ct).typical} href={natUrl(ct)} />, <P key="r" v={nat(ct, "G", "VS1", "round").typical} href={natUrl(ct, "G", "VS1", "round")} />, signed(nat(ct).typical, nat(ct, "G", "VS1", "round").typical),
              Math.abs(OVR[k]) < 0.05 ? "Same money. Pick the shape you like." : OVR[k] < 0 ? "The oval saves money and looks bigger." : "The oval costs more here."])} />
          <Verdict>Don&apos;t pick an oval to save money. Pick it because it looks bigger. A 1 carat oval shows about 7% more top area than a round. Compare both in our <Go href="/round-diamond-vs-oval-diamond">round vs oval guide</Go>. Torn between two fancy shapes? Read <Go href="/oval-vs-pear-diamond">oval vs pear</Go>, <Go href="/oval-vs-marquise-diamond">oval vs marquise</Go> or <Go href="/radiant-vs-oval-cut-diamond">radiant vs oval</Go>.</Verdict>

          <H2>Best Oval Diamond Cut: What the Bow-Tie Costs</H2>
          <Para><strong>Our pick:</strong> Very Good or Ideal, with a faint bow-tie on video.</Para>
          <Para>
            Most ovals show a dark band across the middle. Gemologists call it the bow-tie. A better cut keeps it faint, and you pay for that. Most ovals are <Go href="/oval-brilliant-cut-diamond">brilliant cuts</Go>, with many small facets. We checked {IDEAL_N.toLocaleString("en-US")} Ideal, {VG_N.toLocaleString("en-US")} Very Good and {GOOD_N.toLocaleString("en-US")} Good ovals.
          </Para>
          <Table head={["Cut grade", "1.5 ct G-VS1", "vs Good", "What this means"]}
            rows={([["Good", cutG], ["Very Good", cutV], ["Ideal", cutI]] as const).map(([c, e]) => [c, <P key="p" v={e.typical} href={natUrl(1.5, "G", "VS1", "oval", c)} />, c === "Good" ? "—" : signed(e.typical, cutG.typical),
              c === "Good" ? "Cheapest. More strong bow-ties. Judge the video, not the grade." : c === "Very Good" ? "The most common grade. Fine with a clean video." : "Best light return. The bow-tie is usually soft."])} />
          <Verdict>An Ideal oval costs {pctMore(cutI.typical, cutG.typical)}% more than a Good one at 1.5 carats. We&apos;d pay it. A Very Good with a faint bow-tie is the value pick. See our <Go href="/oval-diamond-bow-tie">oval bow-tie guide</Go>.</Verdict>

          <H2>Oval Diamond Depth: Deep Ovals Cost Less, Look Smaller</H2>
          <Para>
            Depth is the stone&apos;s height divided by its width. Most ovals sit between {R.depth?.[0]}% and {R.depth?.[2]}%. A deep oval hides weight in its belly, so it faces up smaller for its carat.
          </Para>
          <Table head={["Depth", "1.5 ct G-VS1", "vs typical", "What this means"]}
            rows={DEPTHS.map((v) => { const e = dep(v); return [`${v}%`, <P key="p" v={e.typical} href={natUrl(1.5, "G", "VS1", "oval", undefined, { depth: v })} />, signed(e.typical, n15.typical),
              v < 60 ? "Shallow. Big spread, but check for a see-through center." : v <= 63.5 ? "Our range. Good spread and bright." : v <= 65 ? "Getting deep. Fine if the price reflects it." : "Deep. Looks smaller than its weight."]; })} />
          <Verdict>A 66.5% oval costs {vsWord(deep.typical, mid.typical)} a 62% oval at 1.5 carats. That discount isn&apos;t a bargain. You&apos;re paying for weight you can&apos;t see. Stay under 64%. Our <Go href="/oval-diamond-size-chart">oval diamond size chart</Go> shows face-up sizes in millimeters.</Verdict>
          <Quote>The first number I read on an oval report is depth. Over 65%, I ask the seller for the face-up size in millimeters.</Quote>

          <H2>Oval Cut Diamond Ratio and Price</H2>
          <Para><strong>Our pick:</strong> 1.35 to 1.50 for a classic oval. Ratio barely changes the price.</Para>
          <Para>
            Ratio compares length to width. A 1.30 oval looks plump. A 1.60 oval looks long and slim. Most ovals we checked sit between {R.ratio?.[0]} and {R.ratio?.[2]}.
          </Para>
          <Table head={["Ratio", "1.5 ct G-VS1", "vs typical", "Look"]}
            rows={RATIOS.map((v) => { const e = rat(v); return [v.toFixed(2), <P key="p" v={e.typical} href={natUrl(1.5, "G", "VS1", "oval", undefined, { ratio: v })} />, signed(e.typical, n15.typical),
              v < 1.35 ? "Wide and soft. Close to a round." : v <= 1.45 ? "Classic oval. The most common look." : v <= 1.5 ? "Slim and elegant." : "Long. Makes fingers look longer."]; })} />
          <Verdict>From {RATIOS[0]} to {RATIOS[RATIOS.length - 1]}, the price moves only about {Math.round(ratioSpread * 100)}%. So ratio is a style choice, not a money choice. Pick the outline you love. Want a slim look? See our <Go href="/elongated-oval-diamond-ring">elongated oval ring</Go> ideas. Or set it sideways in an <Go href="/east-west-oval-diamond-ring">east-west setting</Go>.</Verdict>

          <H2>Oval Diamond Fluorescence: A Hidden Discount</H2>
          <Para>Fluorescence is a glow under UV light. Most people never see it in daylight. Strong blue glow lowers the price, most of all in the top colors.</Para>
          <Table head={["Color", "None", "Faint", "Medium", "Strong"]}
            rows={["D", "G", "J"].map((c) => [c, ...["None", "Faint", "Medium", "Strong"].map((f) => <P key={f} v={flu(c, f).typical} href={natUrl(1.5, c, "VS1", "oval", undefined, { fluor: f })} />)])} />
          <Verdict>Strong fluorescence takes about {pctLess(strongG.typical, noneG.typical)}% off a 1.5 carat G oval. In G to J color, that&apos;s a smart saving. Just watch the video for a hazy look.</Verdict>

          <H2>Best Oval Diamond Color and Clarity for the Money</H2>
          <Para><strong>Our pick:</strong> H-VS2. It looks the same as G-VS1 once set and costs much less.</Para>
          <Para>Ovals sparkle, and sparkle hides small flaws. So clarity is the easiest place to save. Here is a natural 1 carat oval at the grades most people compare. Our <Go href="/vs1-oval-diamond">VS1 oval</Go> and <Go href="/vvs2-oval-diamond">VVS2 oval</Go> guides show real photos.</Para>
          <Table head={["Grade", "1 ct price", "vs G-VS1", "What this means"]}
            rows={([["D-VS1", d1], ["G-VVS2", vvs2], ["G-VS1", n1], ["G-VS2", vs2], ["H-VS1", h1], ["H-VS2", hvs2], ["G-SI1", si1]] as const).map(([g, e]) => [g, <P key="p" v={e.typical} href={natUrl(1, g.split("-")[0], g.split("-")[1])} />, g === "G-VS1" ? "—" : signed(e.typical, n1.typical),
              g === "D-VS1" ? "Top color. You can't see the gain once set." : g === "G-VVS2" ? (Math.abs(vvs2.typical / n1.typical - 1) < 0.02 ? "Costs the same as VS1 right now. A free upgrade." : "A small step up in clarity.") : g === "G-VS1" ? "Our benchmark." : g === "G-VS2" ? "Our pick. Looks the same as VS1." : g === "H-VS1" ? "Looks white in white gold." : g === "H-VS2" ? "The value sweet spot." : "A big drop. Many look clean, so check the video."])} />
          <Verdict>H-VS2 costs about <P v={hvs2.typical} href={natUrl(1, "H", "VS2")} />, {pctLess(hvs2.typical, n1.typical)}% less than G-VS1. It looks the same once set. SI1 saves {pctLess(si1.typical, n1.typical)}%, but only buy one you&apos;ve seen on video. Choosing I or J? It looks warm but lovely in a <Go href="/yellow-gold-oval-diamond-engagement-ring">yellow gold oval ring</Go>.</Verdict>

          <H2>Oval Cut Diamond Worth Calculator: How It Works</H2>
          <Para>
            Our oval data: {K.NAT_N.toLocaleString("en-US")} natural and {K.LAB_N.toLocaleString("en-US")} lab-grown stones, checked in {UPDATED}. Most natural ovals carry a <Ext href="https://www.gia.edu/">GIA</Ext> report. The model learns what each grade adds, then reads your size from real stones near it.
          </Para>
          <Para>
            For {K.ranges.n.toLocaleString("en-US")} of those ovals we also have depth, table, ratio and fluorescence. That&apos;s how the More details panel prices them. Tested on {K.ACC.tested.toLocaleString("en-US")} ovals it never saw, it missed by {(K.ACC.medianError * 100).toFixed(1)}% on a typical stone.
          </Para>
          <Para>
            Comparing shapes? Use the <Go href="/marquise-diamond-price-calculator">marquise diamond price calculator</Go> for a pointed stone. For a teardrop, try the <Go href="/pear-diamond-price-calculator">pear diamond price calculator</Go>. For any shape, use the <Go href="/diamond-price-calculator">diamond price calculator</Go>.
          </Para>

          <H2>Frequently Asked Questions</H2>
          <FaqList faqs={FAQS} />

          <H2>Expert Summary</H2>
          <Para>
            <Go href="/about-farzana">Farzana Hasan, diamond expert</Go>, recommends an H-VS2 oval with a Very Good or Ideal cut. Keep depth under 64% and pick any ratio you love. Her benchmark: a natural 1.5 carat G-VS1 at about <P v={n15.typical} href={natUrl(1.5)} />.
          </Para>

          <H2>See Also</H2>
          <ul style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, paddingLeft: "1.25rem" }}>
            <li><Go href="/oval-cut-diamond">Oval cut diamond guide</Go></li>
            <li><Go href="/oval-diamond-bow-tie">Oval diamond bow-tie guide</Go></li>
            <li><Go href="/oval-diamond-ideal-proportions">Oval diamond ideal proportions</Go></li>
            <li><Go href="/oval-diamond-size-chart">Oval diamond size chart</Go></li>
            <li><Go href="/lab-grown-oval-diamond">Lab grown oval diamond</Go></li>
            <li><Go href="/round-diamond-vs-oval-diamond">Round vs oval diamond</Go></li>
            <li><Go href="/round-diamond-price-calculator">Round diamond price calculator</Go></li>
            <li><Go href="/calculators">All diamond and gemstone calculators</Go></li>
          </ul>
        </div>
      </div>
    </>
  );
}
