import type { Metadata } from "next";
import JewelryCalculator from "@/components/JewelryCalculator";
import { ToolHero } from "@/components/ToolPageUi";
import { EP, ER, PieceCards, fmt } from "@/components/JewelryPageUi";
import { AnswerBox, Ext, FaqList, Go, H2, P, Para, Quote, Table, Verdict, pageSchema, prose, type Faq } from "@/components/ShapePageUi";
import { JF, monthYear, pieceUrl } from "@/lib/jewelryFacts";
import { shapeKit } from "@/lib/shapePageKit";
import { stoneMM } from "@/lib/ringCost";

// Diamond Stud Earrings Price Calculator: owns "diamond stud earrings price/cost (calculator)", "how much do diamond
// stud earrings cost", "1/2 carat diamond stud earrings price", "lab grown diamond stud earrings price", "diamond stud
// earrings size chart". Shape-specific stud headings belong to the shape earring posts.
export const dynamic = "force-static";
const URL = "https://diamondcritics.com/diamond-stud-earrings-price-calculator";
const FEATURE = "https://diamondcritics.com/images/diamond-stud-earrings-price-calculator.jpg";
const OG = "https://diamondcritics.com/images/og/diamond-stud-earrings-price-calculator.jpg";
const TITLE = "Diamond Stud Earrings Price Calculator: Cost by Carat";
const DESC = "Diamond stud earrings price calculator: see what natural and lab-grown studs cost by total carat weight, shape, setting and metal, from real listings.";
const PUBLISHED = "2026-12-24";
const S = JF.studs, UPD = monthYear(JF.date);
const at = (list: typeof S.natural, ct: number) => list.find((x) => x.ct === ct)?.e ?? null;
const n1 = at(S.natural, 1), l1 = at(S.lab, 1), n2 = at(S.natural, 2), l2 = at(S.lab, 2), nH = at(S.natural, 0.5);
const R = shapeKit("round");
const loose1 = 2 * R.nat(0.5, "H", "SI1").typical, looseL1 = 2 * R.lab(0.5, "H", "SI1").typical;
const mm = (ct: number) => stoneMM("natural", "round", ct / 2)[0];
const save = (a: number, b: number) => Math.round((1 - a / b) * 100);
const GALLERY = "https://www.bluenile.com/jewelry/earrings/stud-earrings?a_aid=69d7c31a91b8d&a_cid=55e51e63&chan=Calculator";
const p = (e: typeof n1) => (e ? e.p50 : 0);

export const metadata: Metadata = {
  title: { absolute: TITLE }, description: DESC, alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESC, url: URL, type: "website", siteName: "Diamond Critics", images: [{ url: OG, width: 1500, height: 1000, alt: "Diamond stud earrings price calculator" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

const FAQS: Faq[] = [
  { q: "How much should I pay for diamond stud earrings?", a: `About ${fmt(p(n1))} for natural 1 carat total weight, or ${fmt(p(l1))} for lab-grown. Most natural 1 carat pairs sell between ${fmt(n1?.p25 ?? 0)} and ${fmt(n1?.p75 ?? 0)}.`, urls: [n1?.top ? pieceUrl(n1.top.path) : GALLERY, l1?.top ? pieceUrl(l1.top.path) : GALLERY, GALLERY, GALLERY] },
  { q: "What is the average price of diamond stud earrings?", a: `It depends on size. Half a carat total weight averages about ${fmt(p(nH))} natural; 2 carats about ${fmt(p(n2))}. Lab-grown costs far less at every size.`, urls: [nH?.top ? pieceUrl(nH.top.path) : GALLERY, n2?.top ? pieceUrl(n2.top.path) : GALLERY] },
  { q: "How much are real 1 carat diamond earrings?", a: `About ${fmt(p(n1))} for a natural pair totaling 1 carat, so each earring holds half a carat. Lab-grown pairs run about ${fmt(p(l1))}.`, urls: [n1?.top ? pieceUrl(n1.top.path) : GALLERY, l1?.top ? pieceUrl(l1.top.path) : GALLERY] },
  { q: "How much is a 2 carat diamond stud earring?", a: `About ${fmt(p(n2))} for a natural pair totaling 2 carats. Lab-grown 2 carat studs cost about ${fmt(p(l2))}.`, urls: [n2?.top ? pieceUrl(n2.top.path) : GALLERY, l2?.top ? pieceUrl(l2.top.path) : GALLERY] },
  { q: "What does carat total weight mean on earrings?", a: "It's the weight of both diamonds together. A 1 carat total weight pair holds two diamonds of about half a carat each." },
  { q: "Are lab-grown diamond stud earrings worth it?", a: `For looks and size per dollar, yes. A 1 carat lab pair costs about ${save(p(l1), p(n1))}% less than natural. They resell for very little, so buy them to wear.` },
  { q: "Are diamond stud earrings worth it?", a: "Yes, as jewelry you'll wear for years. They go with everything. As an investment, no: resale is a fraction of retail, especially for lab-grown." },
  { q: "Can diamond earrings be worn every day?", a: "Yes. Diamond is the hardest gem, and studs sit close to the ear. Choose screw-backs or secure push-backs for daily wear." },
  { q: "What diamond cut looks best in earrings?", a: "Round brilliants sparkle most and are the classic choice. Ovals and pears look bigger for their weight. Princess cuts give a modern square look." },
  { q: "Do bezel settings cost more than prongs?", a: `Slightly, in our data. A natural 1 carat pair runs about ${fmt(p(S.bezel))} in bezel settings versus ${fmt(p(S.prong))} with prongs.` },
  { q: "Are diamond earrings worth anything when you sell them?", a: "Some, but far less than you paid. Natural diamonds hold more value than lab-grown, which have little resale market." },
  { q: "How can you tell if diamond studs are real?", a: "Ask for the grading report, then check its number at GIA or IGI. A jeweler can also test them with a diamond tester." },
];
const STEPS = [
  { name: "Pick natural or lab-grown", text: "Lab-grown diamond studs cost far less for the same size." },
  { name: "Set the total carat weight", text: "Slide to the combined weight of both earrings, from 0.1 to 5 carats." },
  { name: "Choose metal, shape and setting", text: "Narrow to white, yellow or rose gold or platinum, a shape, and prong or bezel." },
  { name: "Read the price and real pieces", text: "See the typical price and range, each earring's size, and the closest real pairs." },
];
const schema = pageSchema({
  url: URL, title: TITLE, desc: DESC, feature: FEATURE, published: PUBLISHED, modified: JF.date,
  about: ["Diamond stud earrings", "Earrings price", "Lab-grown diamond", "Carat total weight"],
  tool: { name: "Diamond Stud Earrings Price Calculator", alternateName: ["Diamond stud earrings cost calculator", "Diamond earrings price calculator", "Lab grown diamond stud earrings price"], description: "Estimate what diamond stud earrings cost by total carat weight, natural or lab-grown, shape, setting and metal, from real listings.",
    featureList: ["Natural and lab-grown studs", "0.1 to 5 carats total weight", "Shape, setting and metal filters", "Size of each earring in mm", "Loose diamonds vs set studs", "Closest real pairs with photos"] },
  dataset: { name: "Diamond stud earrings prices", description: `${JF.counts.studs} two-stone diamond stud earrings (${JF.counts.studsLab} lab-grown) checked ${UPD}.`, variables: ["carat total weight", "origin", "shape", "setting", "metal", "price"] },
  faqs: FAQS, howTo: { name: "How to price diamond stud earrings", steps: STEPS }, crumb: "Diamond Stud Earrings Price Calculator",
});

export default function DiamondStudEarringsPriceCalculatorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <ToolHero crumb="Diamond Stud Earrings Price Calculator" kicker={`Real listings · ${UPD}`} h1="Diamond Stud Earrings Price Calculator" sub="What diamond studs cost by carat weight, natural or lab-grown."
        stats={[[String(JF.counts.studs), "real pairs"], ["0.1–5", "carats total"], ["2", "diamond types"]]}>
        A pair of natural diamond studs totaling 1 carat costs about <EP e={n1} gallery={GALLERY} /> today. Lab-grown, the same size costs about <EP e={l1} gallery={GALLERY} />. Price yours below.
      </ToolHero>
      <div style={{ background: "#f3eee5", padding: "1.5rem 0 3rem" }}>
        <div style={{ maxWidth: 1240, margin: "0 auto", padding: "0 1.5rem" }}><JewelryCalculator kind="studs" /></div>
      </div>
      <div style={{ background: "#fff", padding: "2.5rem 0 5rem" }}>
        <div style={prose}>
          <AnswerBox title="Diamond studs, quick">
            <li>1 carat total weight: about <EP e={n1} gallery={GALLERY} /> natural, <EP e={l1} gallery={GALLERY} /> lab-grown.</li>
            <li>Each earring in a 1 carat pair holds about half a carat, {mm(1).toFixed(1)} mm across.</li>
            <li>Lab-grown studs cost about {save(p(l1), p(n1))}% less than natural at 1 carat.</li>
            <li>Prices are current asking prices of real pairs, sale prices included.</li>
          </AnswerBox>

          <H2>How Much Do Diamond Stud Earrings Cost?</H2>
          <Para>Natural diamond studs cost about <EP e={nH} gallery={GALLERY} /> at half a carat total weight. A 1 carat pair runs <EP e={n1} gallery={GALLERY} />, and 2 carats <EP e={n2} gallery={GALLERY} />. Lab-grown studs cost a fraction of that. The price is for both earrings.</Para>
          <Table head={["Total weight", "Natural", "Lab-grown", "Each earring", "What this means"]}
            rows={[0.5, 1, 1.5, 2, 3].map((ct) => [`${ct} ct tw`, <EP key="n" e={at(S.natural, ct)} gallery={GALLERY} />, <EP key="l" e={at(S.lab, ct)} gallery={GALLERY} />, `${(ct / 2).toFixed(2)} ct · ${mm(ct).toFixed(1)} mm`,
              ct <= 0.5 ? "Subtle and everyday." : ct === 1 ? "The classic gift size." : ct <= 1.5 ? "Noticeable across a room." : "A statement pair."])} />
          <Verdict>Natural prices climb fast with size; lab-grown prices barely move. If you want 2 carats or more, lab-grown saves thousands.</Verdict>

          <H2>Diamond Stud Earrings Price by Carat Weight</H2>
          <Para>Here are natural pairs with the usual range most sell in, and the price per carat. Every price opens a real pair close to that weight.</Para>
          <Table head={["Total weight", "Typical", "Most sell for", "Per carat", "What this means"]}
            rows={S.natural.filter((x) => x.e).map((x) => [`${x.ct} ct tw`, <EP key="t" e={x.e} gallery={GALLERY} />, <ER key="r" e={x.e} />, fmt(x.e!.p50 / x.ct),
              x.ct < 0.75 ? "Lowest price per carat." : x.ct <= 1 ? "A big step in per-carat price." : "Per-carat price keeps rising."])} />
          <Verdict>Per-carat price rises with size, as with loose diamonds. A 0.75 carat pair looks close to 1 carat for noticeably less.</Verdict>
          <Quote>When a client wants &ldquo;one carat studs,&rdquo; I show them a 0.75 pair next to a 1. From normal distance, most can&apos;t pick the bigger one.</Quote>

          <H2>Lab Grown Diamond Stud Earrings Price</H2>
          <Para>Lab-grown studs cost about <EP e={at(S.lab, 1)} gallery={GALLERY} /> at 1 carat total weight and <EP e={at(S.lab, 2)} gallery={GALLERY} /> at 2 carats. They are real diamonds, made above ground.</Para>
          <Table head={["Total weight", "Lab-grown", "Natural", "You save", "What this means"]}
            rows={[0.5, 1, 1.5, 2, 3].map((ct) => { const a = at(S.lab, ct), b = at(S.natural, ct); return [`${ct} ct tw`, <EP key="l" e={a} gallery={GALLERY} />, <EP key="n" e={b} gallery={GALLERY} />, a && b ? `${save(a.p50, b.p50)}%` : "—",
              ct >= 2 ? "The gap is widest at big sizes." : "Big savings even at small sizes."]; })} />
          <Verdict>Choose lab-grown for size per dollar. Choose natural if lasting value matters to you. Compare loose stones in the <Go href="/lab-diamond-price-calculator">lab diamond price calculator</Go>.</Verdict>

          <H2>Diamond Stud Earrings Size Chart: What Each Carat Looks Like</H2>
          <Para>Total weight splits across two earrings, so each stone is half the number. Here is each earring&apos;s diameter for round studs.</Para>
          <Table head={["Total weight", "Each earring", "Diameter", "What this means"]}
            rows={[0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4].map((ct) => [`${ct} ct tw`, `${(ct / 2).toFixed(2)} ct`, `${mm(ct).toFixed(1)} mm`, ct <= 0.5 ? "A small, bright dot." : ct <= 1.5 ? "Clearly a diamond from across a room." : "Large on most ears."])} />
          <Verdict>Size grows slower than weight: a 2 carat pair isn&apos;t twice the size of 1 carat. See any stone at true size with <Go href="/diamond-size-on-hand">diamond size on hand</Go>.</Verdict>

          <H2>Prong vs Bezel Studs: Does the Setting Change the Price?</H2>
          <Para>Only a little. A natural 1 carat pair costs about <EP e={S.prong} gallery={GALLERY} /> with prongs and <EP e={S.bezel} gallery={GALLERY} /> in a bezel. Platinum pairs run about <EP e={S.platinum} gallery={GALLERY} />, against <EP e={S.gold} gallery={GALLERY} /> in gold.</Para>
          <Para>Prongs show more of the diamond and look bigger. Bezels wrap the edge in metal, which protects it and suits an active life.</Para>

          <H2>Are Diamond Stud Earrings Worth It?</H2>
          <Para>As jewelry, yes: you&apos;ll wear them for years with everything. But compare the set price with the stones. Two matching loose natural half-carat diamonds (H SI1) cost about <P v={loose1} href={R.natUrl(0.5, "H", "SI1")} />. A set 1 carat pair costs about <EP e={n1} gallery={GALLERY} />.</Para>
          <Para>For lab-grown, two loose half-carat stones cost about <P v={looseL1} href={R.labUrl(0.5, "H", "SI1")} />. The rest of a set pair&apos;s price pays for matching, the setting and the metal.</Para>
          <Quote>I always tell clients to look at the matching. Two stones that face up the same size and color make studs look expensive, whatever they cost.</Quote>

          <H2>Most-Loved Diamond Stud Earrings</H2>
          <Para>These are the most-reviewed pairs in our check. Each opens the real listing.</Para>
          <PieceCards items={S.best} />

          <H2>Frequently Asked Questions</H2>
          <FaqList faqs={FAQS} />

          <H2>Expert Summary</H2>
          <Para><Go href="/about-farzana">Farzana Hasan, diamond expert</Go>, recommends checking total carat weight, matching and the backs before price. A natural 1 carat pair costs about <EP e={n1} gallery={GALLERY} />; lab-grown, about <EP e={l1} gallery={GALLERY} />. Verify grades at <Ext href="https://www.gia.edu/report-check-landing">GIA</Ext> or <Ext href="https://www.igi.org/">IGI</Ext>.</Para>
          <Quote>I&apos;d rather see a client buy well-matched 0.75 carat studs than a mismatched 1 carat pair. Nobody weighs your earrings; everyone sees a mismatch.</Quote>

          <H2>See Also</H2>
          <ul style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, paddingLeft: "1.25rem" }}>
            <li><Go href="/tennis-necklace-price-calculator">Tennis necklace price calculator</Go></li>
            <li><Go href="/wedding-band-price-calculator">Wedding band price calculator</Go></li>
            <li><Go href="/blue-nile-earrings-review">Earrings review</Go></li>
            <li><Go href="/diamond-price-calculator">Diamond price calculator</Go></li>
            <li><Go href="/calculators">All calculators and tools</Go></li>
          </ul>
        </div>
      </div>
    </>
  );
}
