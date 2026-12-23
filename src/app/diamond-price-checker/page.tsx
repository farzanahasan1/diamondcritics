import type { Metadata } from "next";
import DiamondPriceChecker from "@/components/DiamondPriceChecker";
import { ToolHero } from "@/components/ToolPageUi";
import { AnswerBox, Ext, FaqList, Go, H2, P, Para, Quote, Table, Verdict, pageSchema, prose, type Faq } from "@/components/ShapePageUi";
import { NM, LM } from "@/lib/diamondPrice";
import { shapeKit, fmt, UPDATED, LAB_UPDATED } from "@/lib/shapePageKit";

// Diamond Price Checker: owns "diamond price checker", "is this a good price for a diamond", "diamond price check",
// "diamond deal checker", "is my diamond overpriced", "diamond fair price", "how much should I pay for a diamond".
// "diamond price calculator" belongs to the main calculator; "diamond prices today/chart" to /diamond-prices.
export const dynamic = "force-static";
const URL = "https://diamondcritics.com/diamond-price-checker";
const FEATURE = "https://diamondcritics.com/images/diamond-price-checker.jpg";
const OG = "https://diamondcritics.com/images/og/diamond-price-checker.jpg";
const TITLE = "Diamond Price Checker: Is This a Good Price for a Diamond?";
const DESC = "Diamond price checker: enter a diamond's specs and the price you were quoted. Get a verdict, a fair price, what to ask for and cheaper real stones.";
const PUBLISHED = "2026-12-23";

const R = shapeKit("round");
const n = (ct: number, c = "G", q = "VS2") => R.nat(ct, c, q), nU = (ct: number, c = "G", q = "VS2") => R.natUrl(ct, c, q);
const l = (ct: number, c = "G", q = "VS2") => R.lab(ct, c, q), lU = (ct: number, c = "G", q = "VS2") => R.labUrl(ct, c, q);
const eff = (m: typeof NM, k: string) => (m.effects.lab as Record<string, number>)[k] ?? 0;
const IGI_NAT = Math.round((1 - Math.exp(eff(NM, "IGI") - eff(NM, "GIA"))) * 100);
const GIA_LAB = Math.round((Math.exp(eff(LM, "GIA") - eff(LM, "IGI")) - 1) * 100);
const GCAL_LAB = Math.round((Math.exp(eff(LM, "GCAL") - eff(LM, "IGI")) - 1) * 100);
const n1 = n(1), l1 = l(1);
const JUMP = Math.round((n(1).typical / n(0.99).typical - 1) * 100);
const ACC_N = (NM.accuracy as unknown as { medianError: number; tested: number }), ACC_L = (LM.accuracy as unknown as { medianError: number; tested: number });
const CARATS = [0.5, 0.75, 1, 1.5, 2, 2.5, 3];
const GRADES: [string, string, string][] = [["D", "VVS1", "Top grade. You pay for a difference you can't see."], ["F", "VS1", "Colorless and clean. A premium choice."], ["G", "VS2", "White and eye-clean in most rounds. Our benchmark."], ["H", "VS2", "Our value pick. White in any metal."], ["H", "SI1", "Check the photo: often eye-clean, sometimes not."], ["J", "SI1", "Warm tint. Pretty in yellow gold."]];

export const metadata: Metadata = {
  title: { absolute: TITLE }, description: DESC, alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESC, url: URL, type: "website", siteName: "Diamond Critics", images: [{ url: OG, width: 1500, height: 1000, alt: "Diamond price checker: is this a good price for a diamond" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

const FAQS: Faq[] = [
  { q: "What is a good price for a diamond?", a: `At or below the fair middle for its exact specs. For a 1 carat G VS2 round natural, that's about ${fmt(n1.typical)}; lab-grown, about ${fmt(l1.typical)}.`, urls: [nU(1), lU(1)] },
  { q: "What is a good price for a 1 carat diamond?", a: `About ${fmt(n1.typical)} for a natural G VS2 round, with most between ${fmt(n1.low)} and ${fmt(n1.high)}. A lab-grown one is about ${fmt(l1.typical)}.`, urls: [nU(1), nU(1), nU(1), lU(1)] },
  { q: "How do I know if a diamond is a good deal?", a: "Compare the price with stones of the same shape, carat, color, clarity and grading lab. Our checker does that for you and shows how many real listings cost less." },
  { q: "Is my diamond overpriced?", a: "Enter its specs and price in the checker. Above the usual range for those specs means overpriced. Pay attention to the grading lab; it moves fair prices a lot." },
  { q: "How much should I pay for a diamond?", a: `Set a budget first, then choose grades you can't see past. A 1 carat H VS2 round costs about ${fmt(n(1, "H", "VS2").typical)} natural. It looks white and clean in any setting.`, urls: [nU(1, "H", "VS2")] },
  { q: "Are IGI natural diamonds cheaper than GIA?", a: `Yes. In our data, IGI-graded natural diamonds sell about ${IGI_NAT}% below GIA-graded ones with the same grades. A fair price must account for that.` },
  { q: "Do GIA lab-grown diamonds cost more?", a: `Yes. GIA-graded lab diamonds sell about ${GIA_LAB}% above IGI-graded ones, and GCAL about ${GCAL_LAB}% above.` },
  { q: "How much markup do jewelers add to diamonds?", a: "It varies widely. Stores with high rent often price well above online listings for the same specs. Compare your quote with real listings before you pay." },
  { q: "Can I negotiate the price of a diamond?", a: "Often, yes, especially in stores. Ask for the fair middle price and show real listings with the same specs. Walk away above the usual range." },
  { q: "Why is a 1 carat diamond so much more than 0.99?", a: `Demand jumps at round numbers. In our data a 1.00 carat round costs about ${JUMP}% more than a 0.99. You can't see the difference.` },
  { q: "Is a very low price a red flag?", a: "It can be. Far below every similar listing often means a weak report, poor cut, strong fluorescence or a treatment. Check the report number before you pay." },
  { q: "Are diamond prices falling?", a: "Lab-grown prices keep falling as more labs open. Natural prices move up and down month to month. Our diamond prices page tracks both." , more: { href: "/diamond-prices", text: "diamond prices today" } },
];
const STEPS = [
  { name: "Enter the diamond", text: "Pick natural or lab-grown, shape, carat, color, clarity and the grading lab." },
  { name: "Enter the quote", text: "Type the price. If it includes a setting, tick the box and enter the setting price." },
  { name: "Read the verdict", text: "See the fair price, where your quote falls, and how many real listings cost less." },
  { name: "Use the numbers", text: "Ask for the fair middle price, or pick a cheaper real stone from the list." },
];
const schema = pageSchema({
  url: URL, title: TITLE, desc: DESC, feature: FEATURE, published: PUBLISHED, modified: NM.newestPriceDate > PUBLISHED ? NM.newestPriceDate : PUBLISHED,
  about: ["Diamond price", "Diamond value", "Lab-grown diamond", "GIA", "IGI"],
  tool: { name: "Diamond Price Checker", alternateName: ["Diamond deal checker", "Diamond price check", "Is this a good price for a diamond", "Diamond quote checker"], description: "Check whether a diamond's price is fair for its exact specs and grading lab, with real listings and cheaper alternatives.",
    featureList: ["Verdict from great deal to overpriced", "Fair price adjusted for GIA, IGI or GCAL", "Share of real listings that cost less", "Negotiation target and walk-away price", "What the same money buys", "Cheaper real diamonds with the same grades"] },
  dataset: { name: "Natural and lab-grown diamond prices", description: `${NM.total.toLocaleString("en-US")} natural diamonds checked ${UPDATED} and ${LM.total.toLocaleString("en-US")} lab-grown diamonds checked ${LAB_UPDATED}.`, variables: ["shape", "carat", "color", "clarity", "grading lab", "price"] },
  faqs: FAQS, howTo: { name: "How to check a diamond's price", steps: STEPS }, crumb: "Diamond Price Checker",
});

export default function DiamondPriceCheckerPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <ToolHero crumb="Diamond Price Checker" kicker={`Is this a good price? · ${UPDATED}`} h1="Diamond Price Checker" sub="Is this a good price for a diamond? Enter the quote, get a verdict."
        stats={[[(NM.total + LM.total).toLocaleString("en-US"), "real listings"], [`${(ACC_N.medianError * 100).toFixed(0)}%`, "typical error"], ["6", "verdict levels"]]}>
        A fair price for a 1 carat G VS2 round natural diamond is about <P v={n1.typical} href={nU(1)} />{" "}today. Enter the diamond you were quoted for and see if it&apos;s a good deal, what to ask for, and cheaper real stones.
      </ToolHero>
      <div style={{ background: "#f3eee5", padding: "1.5rem 0 3rem" }}>
        <div style={{ maxWidth: 1240, margin: "0 auto", padding: "0 1.5rem" }}><DiamondPriceChecker /></div>
      </div>

      <div style={{ background: "#fff", padding: "2.5rem 0 5rem" }}>
        <div style={prose}>
          <AnswerBox title="Diamond prices, quick">
            <li>1 carat G VS2 round: about <P v={n1.typical} href={nU(1)} /> natural, <P v={l1.typical} href={lU(1)} /> lab-grown.</li>
            <li>IGI-graded natural diamonds sell about {IGI_NAT}% below GIA.</li>
            <li>GIA-graded lab diamonds sell about {GIA_LAB}% above IGI.</li>
            <li>A 1.00 carat costs about {JUMP}% more than a 0.99 carat.</li>
          </AnswerBox>

          <H2>Is This a Good Price for a Diamond?</H2>
          <Para>A price is good when it sits at or below the fair middle for that exact diamond. The checker prices the stone from real listings with the same shape, carat, color, clarity and lab. Then it places your quote on that range.</Para>
          <Table head={["Verdict", "Where the price sits", "What this means"]}
            rows={[
              ["Suspiciously low", "Far below the usual range", "Check the report number. A weak lab, poor cut or treatment can explain it."],
              ["Great deal", "Below the usual range", "Lower than almost every similar listing. Move fast once the report checks out."],
              ["Good price", "Up to the fair middle", "A fair buy for these specs."],
              ["Fair, but negotiable", "Between the middle and the top", "Normal, but there's room to ask for less."],
              ["High", "Up to 25% above the range", "Negotiate hard or compare other stones."],
              ["Overpriced", "More than 25% above", "Same money buys a better diamond elsewhere."],
            ]} />
          <Verdict>Aim for a Good price verdict or better. If it says Fair, ask for the middle price first.</Verdict>

          <H2>How to Tell if a Diamond Is Overpriced</H2>
          <Para>These five signs cover most overpriced quotes we see.</Para>
          <ol style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, paddingLeft: "1.25rem", marginBottom: "1rem" }}>
            <li><strong>It&apos;s above the usual range for its specs.</strong> Check it in the tool above.</li>
            <li><strong>An IGI natural priced like GIA.</strong> IGI natural stones sell about {IGI_NAT}% lower in our data.</li>
            <li><strong>A lab diamond priced near natural.</strong> A 1 carat lab round runs about <P v={l1.typical} href={lU(1)} />, not thousands.</li>
            <li><strong>Grades given as ranges.</strong> &ldquo;G-H, VS-SI&rdquo; usually means the lower grade. Price it at the lower one.</li>
            <li><strong>No grading report.</strong> Without a report you can&apos;t check the specs, so the price means little.</li>
          </ol>
          <Quote>When I review a client&apos;s quote, I look at the lab first. I&apos;ve seen IGI natural stones priced like GIA more often than any other overcharge.</Quote>

          <H2>Diamond Fair Price by Carat</H2>
          <Para>These are fair prices for G color, VS2 clarity rounds, with the usual range most sell in. Every price opens matching real stones. Other shapes and grades are in the checker above.</Para>
          <Table head={["Carat", "Natural fair price", "Most sell for", "Lab-grown", "What this means"]}
            rows={CARATS.map((ct) => { const a = n(ct), b = l(ct); return [`${ct} ct`, <P key="n" v={a.typical} href={nU(ct)} />, <span key="r"><P v={a.low} href={nU(ct)} />–<P v={a.high} href={nU(ct)} /></span>, <P key="l" v={b.typical} href={lU(ct)} />,
              ct < 1 ? "Small stones: the setting adds a lot to the total." : ct === 1 ? "The most-quoted size. Know this number." : ct <= 2 ? "Prices climb fast; small grade steps add thousands." : "Big stones vary a lot; compare several."]; })} />
          <Verdict>Below a round number pays off. A 0.95 carat costs <P v={n(0.95).typical} href={nU(0.95)} /> against <P v={n1.typical} href={nU(1)} /> at 1 carat, and looks the same. See today&apos;s market on our <Go href="/diamond-prices">diamond prices</Go> page.</Verdict>

          <H2>What Is a Good Price for a 1 Carat Diamond?</H2>
          <Para>About <P v={n1.typical} href={nU(1)} /> for a natural G VS2 round, and about <P v={l1.typical} href={lU(1)} /> lab-grown. Grades move the price a lot, as this table shows for natural 1 carat rounds.</Para>
          <Table head={["Grade", "Natural 1 ct round", "Lab 1 ct round", "What this means"]}
            rows={GRADES.map(([c, q, t]) => [`${c} ${q}`, <P key="n" v={n(1, c, q).typical} href={nU(1, c, q)} />, <P key="l" v={l(1, c, q).typical} href={lU(1, c, q)} />, t])} />
          <Verdict>H VS2 is the sweet spot: <P v={n(1, "H", "VS2").typical} href={nU(1, "H", "VS2")} /> natural, white in any metal and clean to the eye. Paying for D VVS1 buys a difference you can&apos;t see.</Verdict>

          <H2>How Much Should You Pay for a Diamond?</H2>
          <Para>Set a total budget first. Then pick grades you can&apos;t see past: G or H color, VS2 or SI1 clarity. Put the rest into size and cut. For a full ring, add the setting with our <Go href="/engagement-ring-cost-calculator">engagement ring cost calculator</Go>.</Para>
          <Para>Choose lab-grown if size matters most; choose natural if you care about origin and keeping value. To see how a size looks on the hand, use <Go href="/diamond-size-on-hand">diamond size on hand</Go>.</Para>

          <H2>How to Negotiate a Diamond Price</H2>
          <ol style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, paddingLeft: "1.25rem", marginBottom: "1rem" }}>
            <li><strong>Know the fair middle.</strong> Run the quote through the checker first.</li>
            <li><strong>Ask for that price.</strong> Show two or three real listings with the same specs.</li>
            <li><strong>Check the lab.</strong> If it&apos;s IGI natural, ask for about {IGI_NAT}% off the GIA price.</li>
            <li><strong>Walk away above the range.</strong> The checker shows the exact number.</li>
          </ol>
          <Quote>I&apos;ve watched a store cut a quote by over a thousand dollars. The client just showed three real listings. Numbers beat haggling.</Quote>

          <H2>Diamond Price Check: How Our Checker Works</H2>
          <Para>Natural prices come from {NM.total.toLocaleString("en-US")} diamonds checked in {UPDATED}. Lab prices come from {LM.total.toLocaleString("en-US")} diamonds checked in {LAB_UPDATED}. Tested on {ACC_N.tested.toLocaleString("en-US")} natural stones it never saw, the typical miss was {(ACC_N.medianError * 100).toFixed(1)}%. For lab stones it was {(ACC_L.medianError * 100).toFixed(1)}%.</Para>
          <Para>The fair price adjusts for the grading lab, as real prices do. Always check the report itself at <Ext href="https://www.gia.edu/report-check-landing">GIA Report Check</Ext> or <Ext href="https://www.igi.org/">IGI</Ext> before you pay. To price a stone from scratch, use the <Go href="/diamond-price-calculator">diamond price calculator</Go>.</Para>

          <H2>Frequently Asked Questions</H2>
          <FaqList faqs={FAQS} />

          <H2>Expert Summary</H2>
          <Para><Go href="/about-farzana">Farzana Hasan, diamond expert</Go>, says to check the grading lab first. Then compare the price with real listings of the same specs. A fair 1 carat G VS2 round costs about <P v={n1.typical} href={nU(1)} /> natural. Ask for the middle; walk away above the range.</Para>

          <H2>See Also</H2>
          <ul style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, paddingLeft: "1.25rem" }}>
            <li><Go href="/diamond-price-calculator">Diamond price calculator</Go></li>
            <li><Go href="/lab-diamond-price-calculator">Lab diamond price calculator</Go></li>
            <li><Go href="/diamond-prices">Diamond prices today</Go></li>
            <li><Go href="/engagement-ring-cost-calculator">Engagement ring cost calculator</Go></li>
            <li><Go href="/diamond-size-on-hand">Diamond size on hand</Go></li>
            <li><Go href="/ring-size-chart">Ring size chart and finder</Go></li>
            <li><Go href="/calculators">All calculators and tools</Go></li>
          </ul>
        </div>
      </div>
    </>
  );
}
