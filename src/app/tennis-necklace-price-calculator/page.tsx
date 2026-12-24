import type { Metadata } from "next";
import JewelryCalculator from "@/components/JewelryCalculator";
import { ToolHero } from "@/components/ToolPageUi";
import { EP, ER, PieceCards, fmt } from "@/components/JewelryPageUi";
import { AnswerBox, Ext, FaqList, Go, H2, Para, Quote, Table, Verdict, pageSchema, prose, type Faq } from "@/components/ShapePageUi";
import { JF, monthYear, pieceUrl } from "@/lib/jewelryFacts";

// Tennis Necklace Price Calculator: owns "tennis necklace price (guide/list/range)", "how much is a tennis necklace",
// "diamond tennis necklace price", "lab grown tennis necklace price (vs natural)", "tennis necklace carat weight".
// Shape-specific tennis necklace headings belong to the shape necklace posts.
export const dynamic = "force-static";
const URL = "https://diamondcritics.com/tennis-necklace-price-calculator";
const FEATURE = "https://diamondcritics.com/images/tennis-necklace-price-calculator.jpg";
const OG = "https://diamondcritics.com/images/og/tennis-necklace-price-calculator.jpg";
const TITLE = "Tennis Necklace Price Calculator: Cost by Carat Weight";
const DESC = "Tennis necklace price calculator: see what natural and lab-grown diamond tennis necklaces cost by carat weight and metal, from real listings.";
const PUBLISHED = "2026-12-24";
const T = JF.tennis, UPD = monthYear(JF.date);
const at = (list: typeof T.natural, ct: number) => list.find((x) => x.ct === ct)?.e ?? null;
const n5 = at(T.natural, 5), l5 = at(T.lab, 5), n10 = at(T.natural, 10), l10 = at(T.lab, 10), n3 = at(T.natural, 3), l15 = at(T.lab, 15);
const p = (e: typeof n5) => (e ? e.p50 : 0);
const save = (a: number, b: number) => Math.round((1 - a / b) * 100);
const u = (e: typeof n5) => (e?.top ? pieceUrl(e.top.path) : GALLERY);
const GALLERY = "https://www.bluenile.com/jewelry/necklaces?a_aid=69d7c31a91b8d&a_cid=55e51e63&chan=Calculator";
const perStone = (ct: number) => ct / (T.medianStones || 100);

export const metadata: Metadata = {
  title: { absolute: TITLE }, description: DESC, alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESC, url: URL, type: "website", siteName: "Diamond Critics", images: [{ url: OG, width: 1500, height: 1000, alt: "Tennis necklace price calculator" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

const FAQS: Faq[] = [
  { q: "How much is a tennis necklace?", a: `About ${fmt(p(n5))} for a natural diamond tennis necklace of 5 carats total, and about ${fmt(p(l5))} lab-grown. Small ones start around ${fmt(p(at(T.lab, 2)))}.`, urls: [u(n5), u(l5), u(at(T.lab, 2))] },
  { q: "How expensive are tennis necklaces?", a: `They range widely with carat weight. Natural necklaces run about ${fmt(p(n3))} at 3 carats and ${fmt(p(n10))} at 10. Lab-grown costs far less at every size.`, urls: [u(n3), u(n10)] },
  { q: "How much is a 10 carat tennis necklace?", a: `About ${fmt(p(n10))} natural, or ${fmt(p(l10))} lab-grown, in our check of real listings.`, urls: [u(n10), u(l10)] },
  { q: "Are lab-grown tennis necklaces worth it?", a: `For the look, yes. A 10 carat lab necklace costs about ${save(p(l10), p(n10))}% less than natural. Hundreds of matched lab diamonds give the same sparkle; resale value is low.` },
  { q: "Is a tennis necklace worth it?", a: "As a piece you'll wear for decades, yes. It pairs with everything. Check that the clasp has a safety latch and the stones are well matched." },
  { q: "How many diamonds are in a tennis necklace?", a: `Most have about 70 to 170, depending on length and stone size. The middle necklace in our check has about ${T.medianStones} diamonds.` },
  { q: "What carat weight should a tennis necklace be?", a: "Three to five carats gives a delicate line. Seven to ten carats reads as a clear statement. Fifteen and up is bold and red-carpet." },
  { q: "Can I wear a tennis necklace daily?", a: "Yes, if it has a secure box clasp with a safety catch. Have the clasp and prongs checked once a year." },
  { q: "What's the difference between a tennis necklace and a riviera necklace?", a: "Both are a line of diamonds. A riviera usually has graduated stones, bigger at the center; a tennis necklace uses same-size stones." },
  { q: "How much is a 5 carat tennis necklace?", a: `About ${fmt(p(n5))} with natural diamonds, or ${fmt(p(l5))} lab-grown, in our check of real listings.`, urls: [u(n5), u(l5)] },
  { q: "Do tennis necklaces hold their value?", a: "Natural ones hold some value, though resale is well below retail. Lab-grown tennis necklaces resell for very little, so buy them to wear." },
  { q: "Does the metal change a tennis necklace's price?", a: "Somewhat. White and yellow gold cost about the same per carat. Platinum natural necklaces run about 9% more per carat in our data." },
];
const STEPS = [
  { name: "Pick natural or lab-grown", text: "Lab-grown tennis necklaces cost far less for the same carat weight." },
  { name: "Set the total carat weight", text: "Slide from 1 to 30 carats total." },
  { name: "Choose the metal", text: "White gold, yellow gold, rose gold or platinum." },
  { name: "Read the price and real pieces", text: "See the typical price, price per carat, the other diamond type, and the closest real necklaces." },
];
const schema = pageSchema({
  url: URL, title: TITLE, desc: DESC, feature: FEATURE, published: PUBLISHED, modified: JF.date,
  about: ["Tennis necklace", "Diamond necklace", "Lab-grown diamond", "Carat total weight"],
  tool: { name: "Tennis Necklace Price Calculator", alternateName: ["Tennis necklace price guide", "Diamond tennis necklace price", "Lab grown tennis necklace price"], description: "Estimate what a diamond tennis necklace costs by carat weight, natural or lab-grown, and metal, from real listings.",
    featureList: ["Natural and lab-grown tennis necklaces", "1 to 30 carats total weight", "Metal filter", "Price per carat", "Natural vs lab-grown at the same weight", "Closest real necklaces with photos"] },
  dataset: { name: "Tennis necklace prices", description: `${JF.counts.tennis} diamond tennis and riviera necklaces (${JF.counts.tennisLab} lab-grown) checked ${UPD}.`, variables: ["carat total weight", "origin", "metal", "price"] },
  faqs: FAQS, howTo: { name: "How to price a tennis necklace", steps: STEPS }, crumb: "Tennis Necklace Price Calculator",
});

export default function TennisNecklacePriceCalculatorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <ToolHero crumb="Tennis Necklace Price Calculator" kicker={`Real listings · ${UPD}`} h1="Tennis Necklace Price Calculator" sub="What a diamond tennis necklace costs by carat weight."
        stats={[[String(JF.counts.tennis), "real necklaces"], ["1–30", "carats total"], ["2", "diamond types"]]}>
        A natural diamond tennis necklace of 5 carats costs about <EP e={n5} gallery={GALLERY} />; lab-grown, about <EP e={l5} gallery={GALLERY} />. Price any size below.
      </ToolHero>
      <div style={{ background: "#f3eee5", padding: "1.5rem 0 3rem" }}>
        <div style={{ maxWidth: 1240, margin: "0 auto", padding: "0 1.5rem" }}><JewelryCalculator kind="tennis" /></div>
      </div>
      <div style={{ background: "#fff", padding: "2.5rem 0 5rem" }}>
        <div style={prose}>
          <AnswerBox title="Tennis necklaces, quick">
            <li>5 carats total: about <EP e={n5} gallery={GALLERY} /> natural, <EP e={l5} gallery={GALLERY} /> lab-grown.</li>
            <li>10 carats: about <EP e={n10} gallery={GALLERY} /> natural, <EP e={l10} gallery={GALLERY} /> lab-grown.</li>
            <li>The middle necklace has about {T.medianStones} diamonds.</li>
            <li>Prices are current asking prices of real necklaces, sale prices included.</li>
          </AnswerBox>

          <H2>How Much Is a Tennis Necklace?</H2>
          <Para>A natural diamond tennis necklace costs about <EP e={n3} gallery={GALLERY} /> at 3 carats, <EP e={n5} gallery={GALLERY} /> at 5 and <EP e={n10} gallery={GALLERY} /> at 10. Lab-grown costs a fraction: about <EP e={l5} gallery={GALLERY} /> at 5 carats.</Para>
          <Table head={["Total weight", "Natural", "Lab-grown", "What this means"]}
            rows={[2, 3, 5, 7, 10, 15].map((ct) => [`${ct} ct tw`, <EP key="n" e={at(T.natural, ct)} gallery={GALLERY} />, <EP key="l" e={at(T.lab, ct)} gallery={GALLERY} />,
              ct <= 3 ? "A fine, delicate line." : ct <= 7 ? "The classic everyday statement." : "Bold and glamorous."])} />
          <Verdict>Natural prices rise steeply with weight; lab-grown climbs slowly. For 7 carats and up, lab-grown saves thousands.</Verdict>

          <H2>Tennis Necklace Price by Carat Weight</H2>
          <Para>Here are lab-grown necklaces with the usual price range and price per carat. Each price opens a real necklace near that weight.</Para>
          <Table head={["Total weight", "Typical", "Most sell for", "Per carat", "What this means"]}
            rows={T.lab.filter((x) => x.e).map((x) => [`${x.ct} ct tw`, <EP key="t" e={x.e} gallery={GALLERY} />, <ER key="r" e={x.e} />, fmt(x.e!.p50 / x.ct),
              x.ct <= 3 ? "Highest price per carat." : x.ct <= 10 ? "Per-carat price drops as size grows." : "The best price per carat."])} />
          <Verdict>Unlike a single diamond, a lab-grown tennis necklace gets cheaper per carat as it grows. Natural necklaces hold a steadier price per carat.</Verdict>
          <Quote>I&apos;ve priced lab tennis necklaces for clients who expected the per-carat price to climb. It falls instead, because the stones stay small.</Quote>

          <H2>Lab Grown Tennis Necklace Price vs Natural</H2>
          <Para>At the same carat weight, a lab-grown tennis necklace costs far less. At 10 carats it&apos;s about <EP e={l10} gallery={GALLERY} /> against <EP e={n10} gallery={GALLERY} /> natural.</Para>
          <Table head={["Total weight", "Lab-grown", "Natural", "You save", "What this means"]}
            rows={[3, 5, 7, 10, 15].map((ct) => { const a = at(T.lab, ct), b = at(T.natural, ct); return [`${ct} ct tw`, <EP key="l" e={a} gallery={GALLERY} />, <EP key="n" e={b} gallery={GALLERY} />, a && b ? `${save(a.p50, b.p50)}%` : "—", "Same sparkle; natural holds more value."]; })} />
          <Verdict>Lab-grown is the clear value pick for a big necklace. Natural makes sense if heirloom value matters most.</Verdict>

          <H2>Tennis Necklace Carat Weight: How Many Carats Should You Get?</H2>
          <Para>Three to five carats gives a fine line. Seven to ten is the classic statement, and fifteen and up is bold. With about {T.medianStones} stones, each diamond in a 5 carat necklace weighs about {perStone(5).toFixed(2)} carats.</Para>
          <Table head={["Total weight", "Each diamond (about)", "Look", "What this means"]}
            rows={[3, 5, 7, 10, 15, 20].map((ct) => [`${ct} ct tw`, `${perStone(ct).toFixed(2)} ct`, ct <= 3 ? "Delicate" : ct <= 7 ? "Classic" : ct <= 10 ? "Statement" : "Red carpet", ct <= 5 ? "Easy to wear every day." : "Best for occasions, or a bold daily style."])} />
          <Verdict>For daily wear, 3 to 7 carats suits most. Lab-grown at <EP e={l15} gallery={GALLERY} /> makes 15 carats possible on a modest budget.</Verdict>

          <H2>Is a Tennis Necklace Worth It?</H2>
          <Para>Yes, if you&apos;ll wear it. A tennis necklace goes with everything, and a lab-grown one gives a big look for little money. Check three things: a box clasp with a safety catch, even stone sizes, and secure prongs.</Para>
          <Quote>When I check a tennis necklace, I run it through my fingers. Any stone that catches or sits higher than its neighbors gets sent back.</Quote>

          <H2>Most-Loved Tennis Necklaces</H2>
          <Para>These are the most-reviewed tennis necklaces in our check.</Para>
          <PieceCards items={T.best} />

          <H2>Frequently Asked Questions</H2>
          <FaqList faqs={FAQS} />

          <H2>Expert Summary</H2>
          <Para><Go href="/about-farzana">Farzana Hasan, diamond expert</Go>, says to choose carat weight by how often you&apos;ll wear it. Then check the clasp. A 5 carat natural necklace costs about <EP e={n5} gallery={GALLERY} />; lab-grown, about <EP e={l5} gallery={GALLERY} />. Verify grading at <Ext href="https://www.gia.edu/report-check-landing">GIA</Ext> or <Ext href="https://www.igi.org/">IGI</Ext>.</Para>

          <H2>See Also</H2>
          <ul style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, paddingLeft: "1.25rem" }}>
            <li><Go href="/diamond-stud-earrings-price-calculator">Diamond stud earrings price calculator</Go></li>
            <li><Go href="/wedding-band-price-calculator">Wedding band price calculator</Go></li>
            <li><Go href="/blue-nile-necklaces-review">Necklaces review</Go></li>
            <li><Go href="/blue-nile-tennis-bracelet-review">Tennis bracelet review</Go></li>
            <li><Go href="/calculators">All calculators and tools</Go></li>
          </ul>
        </div>
      </div>
    </>
  );
}
