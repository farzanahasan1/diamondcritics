import type { Metadata } from "next";
import DiamondComparison from "@/components/DiamondComparison";
import { ToolHero } from "@/components/ToolPageUi";
import { AnswerBox, Ext, FaqList, Go, H2, P, Para, Quote, Table, Verdict, pageSchema, prose, type Faq } from "@/components/ShapePageUi";
import { NM, LM } from "@/lib/diamondPrice";
import { blueNileSearchUrl } from "@/lib/priceModel";
import { UPDATED } from "@/lib/shapePageKit";
import { faceArea } from "@/lib/ringCost";
import { fairPrice, labFactor, type Spec } from "@/lib/diamondFair";

// Diamond Comparison Tool: owns "diamond comparison tool", "compare diamonds (side by side / online)", "compare two
// diamonds", "diamond value comparison", "diamond carat comparison", "compare diamond price by report".
// Grade-vs-grade keywords (VS1 vs VS2, G vs H, GIA vs IGI, lab vs natural price) belong to posts: FAQs only here.
export const dynamic = "force-static";
const URL = "https://diamondcritics.com/diamond-comparison-tool";
const FEATURE = "https://diamondcritics.com/images/diamond-comparison-tool.jpg";
const OG = "https://diamondcritics.com/images/og/diamond-comparison-tool.jpg";
const TITLE = "Diamond Comparison Tool: Compare Diamonds Side by Side";
const DESC = "Diamond comparison tool: compare 2 to 4 diamonds side by side by fair price, real size, size per dollar and look. See which one is the best value.";
const PUBLISHED = "2026-12-24";

const S = (o: Partial<Spec>): Spec => ({ origin: "natural", shape: "round", carat: 1, color: "G", clarity: "VS2", lab: "GIA", ...o });
const F = (s: Spec) => fairPrice(s);
const U = (s: Spec) => blueNileSearchUrl({ origin: s.origin, shape: s.shape, carat: s.carat, color: s.color, clarity: s.clarity });
const perK = (s: Spec) => (faceArea(s.shape, s.carat) / F(s).mid) * 1000;
const base = S({});
const A0 = faceArea("round", 1), P0 = F(base).mid;
const pct = (a: number, b: number) => Math.round((a / b - 1) * 100);
const VALUE: [string, Spec][] = [
  ["1.00 ct round, G VS2", base],
  ["0.90 ct round, G VS2", S({ carat: 0.9 })],
  ["1.00 ct round, H SI1", S({ color: "H", clarity: "SI1" })],
  ["1.00 ct oval, H VS2", S({ shape: "oval", color: "H" })],
  ["1.50 ct round, G VS2 lab-grown", S({ origin: "lab", carat: 1.5, lab: "IGI" })],
];
const CARATS = [0.9, 1, 1.2, 1.5, 2];
const REPORTS: [string, Spec][] = [
  ["Natural, GIA", base], ["Natural, IGI", S({ lab: "IGI" })], ["Lab-grown, IGI", S({ origin: "lab", lab: "IGI" })], ["Lab-grown, GIA", S({ origin: "lab", lab: "GIA" })], ["Lab-grown, GCAL", S({ origin: "lab", lab: "GCAL" })],
];
const IGI_NAT = Math.round((1 - labFactor("natural", "IGI")) * 100), GIA_LAB = Math.round((labFactor("lab", "GIA") - 1) * 100);
const BEST_VALUE = [...VALUE].sort((a, b) => perK(b[1]) - perK(a[1]))[0];

export const metadata: Metadata = {
  title: { absolute: TITLE }, description: DESC, alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESC, url: URL, type: "website", siteName: "Diamond Critics", images: [{ url: OG, width: 1500, height: 1000, alt: "Diamond comparison tool: compare diamonds side by side" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

const FAQS: Faq[] = [
  { q: "How do I compare two diamonds?", a: "Enter both in the tool above: shape, carat, color, clarity and grading lab, plus any asking prices. It shows each one's fair price, real size, size per dollar and look, and names the best value." },
  { q: "Where can I compare diamonds online?", a: "Right here. Our tool prices each stone from real listings and adjusts for the grading lab. That lets you compare stones from different stores fairly." },
  { q: "Is a VS1 or VS2 better?", a: `VS1 is one grade cleaner, but both look clean to the eye in most shapes. A 1 carat G VS1 round costs about ${Math.abs(pct(F(S({ clarity: "VS1" })).mid, P0))}% more than VS2 for a difference you won't see.`, more: { href: "/round-diamond-vs1-vs-vs2", text: "VS1 vs VS2 guide" } },
  { q: "Which is better, VS1 or SI1?", a: "VS1 is cleaner. SI1 can still look clean in round and oval shapes, so check the photo. In emerald and asscher cuts, choose VS1 or better." },
  { q: "Is E-VVS2 a good diamond?", a: `Yes, it's a high grade: colorless and very clean. You pay for it, though. A 1 carat E VVS2 round costs about ${Math.abs(pct(F(S({ color: "E", clarity: "VVS2" })).mid, P0))}% more than G VS2. It looks almost the same in a ring.` },
  { q: "Which diamond size is best?", a: "The size you can afford in grades that look white and clean. A 0.90 carat looks nearly the same as 1 carat and costs noticeably less." },
  { q: "Is a bigger diamond or a better grade worth more?", a: "Size shows; small grade steps don't. Once a stone looks white and clean, put the rest of the budget into carat weight or cut." },
  { q: "Are lab-grown diamonds a better value?", a: `For size per dollar, yes, by far. A 1 carat lab-grown round costs about ${Math.round((F(S({ origin: "lab", lab: "IGI" })).mid / P0) * 100)}% of natural. Natural holds more value if you resell.`, more: { href: "/lab-grown-vs-natural-diamond-price", text: "lab vs natural price guide" } },
  { q: "Do GIA and IGI diamonds compare fairly?", a: `Not at the same grades. In our data, IGI natural diamonds sell about ${IGI_NAT}% below GIA. GIA lab diamonds sell about ${GIA_LAB}% above IGI, and the tool adjusts for both.` },
  { q: "What matters most when comparing diamonds?", a: "Cut quality and face-up size first, then color and clarity you can see. Grading report and price come next. The tool covers all but cut, which you judge from the report and video." },
  { q: "Does shape change a diamond's value?", a: "Yes. At the same weight, long shapes like oval and marquise look bigger. Most shapes also cost less than a round." },
  { q: "How accurate is the comparison?", a: `Fair prices come from ${NM.total.toLocaleString("en-US")} natural and ${LM.total.toLocaleString("en-US")} lab diamonds checked in ${UPDATED}. Sizes use typical well-cut proportions; real stones vary a few percent.` },
];
const STEPS = [
  { name: "Enter diamond A and B", text: "Pick natural or lab-grown, shape, carat, color, clarity and grading lab for each." },
  { name: "Add asking prices", text: "Type each store's price to see how far it sits from the fair price." },
  { name: "Add up to four diamonds", text: "Compare two to four stones side by side." },
  { name: "Read the winner", text: "See the best value, the biggest look and the best deal, then open matching real stones." },
];
const schema = pageSchema({
  url: URL, title: TITLE, desc: DESC, feature: FEATURE, published: PUBLISHED, modified: PUBLISHED,
  about: ["Diamond comparison", "Diamond value", "Diamond price", "Diamond size"],
  tool: { name: "Diamond Comparison Tool", alternateName: ["Compare diamonds side by side", "Diamond compare tool", "Compare two diamonds", "Diamond value comparison"], description: "Compare two to four diamonds side by side by fair price, asking price, real size, size per dollar, color and clarity look.",
    featureList: ["Compare 2 to 4 diamonds", "Fair price adjusted for GIA, IGI or GCAL", "Asking price vs fair price", "True-scale size and face-up area", "Size per $1,000", "Best value, biggest look and best deal badges", "Shareable comparison link"] },
  dataset: { name: "Diamond prices for comparison", description: `${NM.total.toLocaleString("en-US")} natural and ${LM.total.toLocaleString("en-US")} lab-grown diamond listings checked ${UPDATED}.`, variables: ["shape", "carat", "color", "clarity", "grading lab", "price", "face-up area"] },
  faqs: FAQS, howTo: { name: "How to compare diamonds", steps: STEPS }, crumb: "Diamond Comparison Tool",
});

export default function DiamondComparisonToolPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <ToolHero crumb="Diamond Comparison Tool" kicker={`Compare diamonds side by side · ${UPDATED}`} h1="Diamond Comparison Tool" sub="Compare up to four diamonds by price, real size and value."
        stats={[["2–4", "diamonds"], [(NM.total + LM.total).toLocaleString("en-US"), "real prices"], ["3", "winner badges"]]}>
        Two diamonds can cost the same and look very different. Enter yours below to see each fair price, real size and size per dollar, and which one is the best value.
      </ToolHero>
      <div style={{ background: "#f3eee5", padding: "1.5rem 0 3rem" }}>
        <div style={{ maxWidth: 1240, margin: "0 auto", padding: "0 1.5rem" }}><DiamondComparison /></div>
      </div>

      <div style={{ background: "#fff", padding: "2.5rem 0 5rem" }}>
        <div style={prose}>
          <AnswerBox title="Comparing diamonds, quick">
            <li>A 1 carat G VS2 round costs about <P v={P0} href={U(base)} /> natural; lab-grown, about <P v={F(S({ origin: "lab", lab: "IGI" })).mid} href={U(S({ origin: "lab", lab: "IGI" }))} />.</li>
            <li>Compare face-up size, not just carat: an oval looks bigger than a round of the same weight.</li>
            <li>IGI natural stones sell about {IGI_NAT}% below GIA at the same grades.</li>
            <li>Best value = the most size per dollar in a stone that looks white and clean.</li>
          </AnswerBox>

          <H2>Compare Diamonds: What the Tool Checks</H2>
          <Para>The tool prices each diamond from real listings with the same shape, carat, color, clarity and grading lab. Then it adds what the price alone hides: real size, face-up area, and size per $1,000.</Para>
          <Table head={["Row", "What it shows", "What this means"]}
            rows={[
              ["Fair price", "The middle price for these exact specs", "Your yardstick. Quotes far above it are overpriced."],
              ["Asking price", "A store's price against the fair price", "Shows a deal or a markup at a glance."],
              ["Price per carat", "Price divided by weight", "Fair only between stones of similar size."],
              ["Face-up size", "Surface you see from above, in mm²", "What people notice on the hand."],
              ["Size per $1,000", "Face-up area for each $1,000", "The cleanest measure of value."],
              ["Color and clarity look", "How white and clean it will look", "Separates grades you see from grades you pay for."],
            ]} />
          <Verdict>Size per $1,000 is the number most people miss. It turns two stones of different shapes and grades into one fair comparison.</Verdict>

          <H2>Which Diamond Is Better? How We Pick the Best Value</H2>
          <Para>The best value is the stone with the most face-up size per dollar. It must also look white and clean. A stone with visible flaws or a warm tint can&apos;t win, however cheap it is.</Para>
          <Para>We also name the biggest look, and, when you enter asking prices, the best deal against fair price. One diamond can win all three.</Para>
          <Quote>When clients bring me two stones, I ask one question first. Which one looks bigger and cleaner for the money? The answer usually isn&apos;t the one with the better paperwork.</Quote>

          <H2>Diamond Value Comparison: Grade vs Size vs Price</H2>
          <Para>Here are five diamonds near the same budget. Each price opens matching real stones.</Para>
          <Table head={["Diamond", "Fair price", "Face-up size", "Size per $1,000", "What this means"]}
            rows={VALUE.map(([n, s]) => [n, <P key="p" v={F(s).mid} href={U(s)} />, `${Math.round(faceArea(s.shape, s.carat))} mm²`, `${perK(s).toFixed(1)} mm²`,
              s.origin === "lab" ? "Biggest look per dollar; little resale value." : s.shape === "oval" ? "Looks bigger than a round of the same weight." : s.carat < 1 ? "Looks like 1 carat for less." : s.clarity === "SI1" ? "Check the photo for visible flaws." : "The classic benchmark."])} />
          <Verdict>The {BEST_VALUE[0]} gives the most size per dollar here. Among natural stones, a 0.90 carat or an oval stretches a budget furthest.</Verdict>

          <H2>Diamond Carat Comparison: Bigger or Better?</H2>
          <Para>Price climbs much faster than visible size. This table compares G VS2 rounds against a 1 carat.</Para>
          <Table head={["Carat", "Fair price", "Looks vs 1 ct", "Costs vs 1 ct", "What this means"]}
            rows={CARATS.map((ct) => { const s = S({ carat: ct }), a = faceArea("round", ct); return [`${ct} ct`, <P key="p" v={F(s).mid} href={U(s)} />, ct === 1 ? "—" : `${pct(a, A0) > 0 ? "+" : ""}${pct(a, A0)}%`, ct === 1 ? "—" : `${pct(F(s).mid, P0) > 0 ? "+" : ""}${pct(F(s).mid, P0)}%`,
              ct < 1 ? "Almost the same look, real savings." : ct === 1 ? "The benchmark." : ct <= 1.2 ? "A small step up in size." : "Clearly bigger, at a steep price."]; })} />
          <Verdict>Going from 1 to 1.5 carats adds about {pct(faceArea("round", 1.5), A0)}% in face-up size but about {pct(F(S({ carat: 1.5 })).mid, P0)}% in price. Compare sizes on a real hand with <Go href="/diamond-size-on-hand">diamond size on hand</Go>.</Verdict>

          <H2>Compare Diamond Prices by Report and Origin</H2>
          <Para>The grading lab changes the fair price, even at the same grades. Here is a 1 carat G VS2 round by report and origin.</Para>
          <Table head={["Origin and report", "Fair price", "What this means"]}
            rows={REPORTS.map(([n, s]) => [n, <P key="p" v={F(s).mid} href={U(s)} />, n === "Natural, GIA" ? "The benchmark for natural stones." : n === "Natural, IGI" ? `About ${IGI_NAT}% less than GIA at the same grades.` : n === "Lab-grown, IGI" ? "The most common lab report." : n === "Lab-grown, GIA" ? `About ${GIA_LAB}% more than IGI.` : "Priced highest among lab reports."])} />
          <Verdict>Never compare an IGI natural stone with a GIA one at face value. Verify any report at <Ext href="https://www.gia.edu/report-check-landing">GIA Report Check</Ext> or <Ext href="https://www.igi.org/">IGI</Ext>.</Verdict>
          <Quote>I&apos;ve seen clients pay GIA prices for IGI natural stones more than once. Matching the lab is the first thing I check in any comparison.</Quote>

          <H2>Frequently Asked Questions</H2>
          <FaqList faqs={FAQS} />

          <H2>Expert Summary</H2>
          <Para><Go href="/about-farzana">Farzana Hasan, diamond expert</Go>, says to compare face-up size per dollar, not carat or grade alone. Pick the stone that looks white and clean, then stretch for size. A 1 carat G VS2 round costs about <P v={P0} href={U(base)} /> natural. Already have a quote? Run it through the <Go href="/diamond-price-checker">diamond price checker</Go>.</Para>
          <Quote>I&apos;d pick a clean 0.90 carat in a great setting over a cloudy 1 carat. Nobody sees the extra tenth; everyone sees the cloud.</Quote>

          <H2>See Also</H2>
          <ul style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, paddingLeft: "1.25rem" }}>
            <li><Go href="/diamond-price-checker">Diamond price checker</Go></li>
            <li><Go href="/diamond-price-calculator">Diamond price calculator</Go></li>
            <li><Go href="/diamond-size-on-hand">Diamond size on hand</Go></li>
            <li><Go href="/engagement-ring-cost-calculator">Engagement ring cost calculator</Go></li>
            <li><Go href="/round-diamond-how-to-compare-online">How to compare round diamonds online</Go></li>
            <li><Go href="/calculators">All calculators and tools</Go></li>
          </ul>
        </div>
      </div>
    </>
  );
}
