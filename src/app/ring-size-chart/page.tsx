import type { Metadata } from "next";
import RingSizeFinder from "@/components/RingSizeFinder";
import { ToolHero, SettingCards, type SettingPick } from "@/components/ToolPageUi";
import { AnswerBox, FaqList, Go, H2, Para, Quote, Table, Verdict, pageSchema, prose, type Faq } from "@/components/ShapePageUi";
import { US_SIZES, diameterMM, circumferenceMM, euSize, ukSize, usFromCircumference, sizeLabel, inches } from "@/lib/ringSize";
import { stoneMM, fingerMM } from "@/lib/ringCost";
import { AFFILIATE } from "@/lib/priceModel";
// settings summary (built by scripts/build-ring-settings.mjs), imported so the worker never reads data-private
import factsJson from "../../../data-private/ring-facts.json";

// Ring Size Chart & Finder: owns "ring size chart", "ring size finder", "how to measure ring size", "printable ring
// sizer", "ring size conversion", "average ring size". Men's sizing has its own guide (mens-diamond-ring-sizing-guide).
export const dynamic = "force-static";
const F = factsJson as unknown as { date: string; topReviewed: SettingPick[] };

const URL = "https://diamondcritics.com/ring-size-chart";
const FEATURE = "https://diamondcritics.com/images/ring-size-chart.jpg";
const OG = "https://diamondcritics.com/images/og/ring-size-chart.jpg";
const TITLE = "Ring Size Chart (Actual Size) & On-Screen Ring Size Finder";
const DESC = "Ring size chart with US, UK, EU and mm sizes, plus a ring size finder that measures on your screen. Print a free ring sizer too.";
const PUBLISHED = "2026-12-23";
const GALLERY = `https://www.bluenile.com/engagement-rings?${AFFILIATE}`;
const d = (s: number) => diameterMM(s).toFixed(1), c = (s: number) => circumferenceMM(s).toFixed(1);
const fromCm = (cm: number) => sizeLabel(usFromCircumference(cm * 10));
const band = (s: number) => (s < 5 ? "Petite. Common for teens and slim fingers." : s <= 7 ? "The most common range for women." : s < 9 ? "Larger women's or smaller men's sizes." : s <= 10.5 ? "The most common range for men." : "Large sizes. Many settings still come this big.");
const r1 = stoneMM("natural", "round", 1)[1];

export const metadata: Metadata = {
  title: { absolute: TITLE }, description: DESC, alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESC, url: URL, type: "website", siteName: "Diamond Critics", images: [{ url: OG, width: 1500, height: 1000, alt: "Ring size chart and on-screen ring size finder" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

const FAQS: Faq[] = [
  { q: "How do I calculate my ring size?", a: `Measure around your finger in millimeters, then divide by 3.14 for the diameter. A US size is (diameter minus 11.63) divided by 0.81. A 54 mm finger is about size ${fromCm(5.4)}.` },
  { q: "Can my phone measure my ring size?", a: "Yes. Set the screen to true size with a bank card. Then lay a ring that fits on the circle, and the finder reads its size." },
  { q: "Can I measure my ring size online?", a: "Yes, with the finder on this page. Match a ring you own on screen, or measure your finger with string and type the length." },
  { q: "How big is a size 7 ring?", a: `A US size 7 is ${d(7)} mm across the inside and ${c(7)} mm around. That's UK ${ukSize(7)} and EU ${euSize(7)}.` },
  { q: "Is ring size 7 too small?", a: "No. Size 7 sits in the most common range for women, 5 to 7. It's on the larger side of average." },
  { q: "Is ring size 9 big for a woman?", a: `It's larger than average for women, but common. A size 9 is ${d(9)} mm across. Most settings come in size 9.` },
  { q: "How big is a size 10 ring?", a: `A US size 10 is ${d(10)} mm across and ${c(10)} mm around. It's a common men's size and a larger women's size.` },
  { q: "What is my ring size if my finger is 6 cm around?", a: `A 60 mm circumference is about US size ${fromCm(6)}. A 6.5 cm finger is about size ${fromCm(6.5)}.` },
  { q: "What is my ring size if my finger is 7 cm around?", a: `About US size ${fromCm(7)}. That's at the top of the standard US chart, so check the measurement again.` },
  { q: "What is the average ring size for women?", a: "About a US size 6. Most women wear between 5 and 7." },
  { q: "What is the average ring size for men?", a: "About a US size 9. Most men wear between 8 and 10." },
  { q: "How do I convert a UK ring size to US?", a: `Use the chart above. A UK L½ is a US 6, N½ is a US 7, and P½ is a US 8. EU sizes are the circumference in mm.` },
  { q: "Should a ring be tight or loose?", a: "Snug at the base, but it should slide over your knuckle with a little push. If it spins freely, go down a quarter or half size." },
  { q: "Can a ring be resized?", a: "Most plain gold and platinum bands can go up or down one or two sizes. Eternity bands and some halos can't. Ask before you buy." },
];
const STEPS = [
  { name: "Set your screen to true size", text: "Hold a bank or ID card to the screen and slide until the outline matches it." },
  { name: "Match a ring or measure your finger", text: "Lay a ring that fits on the circle, or wrap string around your finger and type the length." },
  { name: "Read your size", text: "See your US, UK and EU size, inside diameter and circumference." },
  { name: "Check at the end of the day", text: "Fingers swell later in the day and in warm weather, so measure then." },
];
const schema = pageSchema({
  url: URL, title: TITLE, desc: DESC, feature: FEATURE, published: PUBLISHED, modified: PUBLISHED,
  about: ["Ring size", "Ring size chart", "Ring sizer", "Engagement ring"],
  tool: { name: "Ring Size Finder", alternateName: ["Ring size chart actual size", "Ring sizer", "Ring size calculator", "Online ring size finder"], description: "Find your ring size on screen at true size, from your finger measurement, or with a printable sizer.",
    featureList: ["Screen calibration with a bank card", "Match a ring you own on screen", "Finger measurement in mm, cm or inches", "Actual-size circle chart", "Printable ring sizer", "US, UK, EU and mm conversions"] },
  dataset: { name: "Ring size conversion chart", description: "US ring sizes 3 to 13 with UK, EU (ISO) sizes, inside diameter and circumference in mm.", variables: ["US size", "UK size", "EU size", "inside diameter mm", "circumference mm"] },
  faqs: FAQS, howTo: { name: "How to find your ring size", steps: STEPS }, crumb: "Ring Size Chart",
});

export default function RingSizeChartPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <ToolHero crumb="Ring Size Chart" kicker="Ring size finder · true size on your screen" h1="Ring Size Chart & Finder" sub="Find your ring size on screen, with string, or on paper."
        stats={[["3–13", "US sizes"], ["4", "size systems"], ["0.1 mm", "precision"]]}>
        A US size 6 ring measures {d(6)} mm across the inside and {c(6)} mm around. Set your screen to true size once, then find your size in seconds.
      </ToolHero>
      <div style={{ background: "#f3eee5", padding: "1.5rem 0 3rem" }}>
        <div style={{ maxWidth: 1240, margin: "0 auto", padding: "0 1.5rem" }}><RingSizeFinder /></div>
      </div>

      <div style={{ background: "#fff", padding: "2.5rem 0 5rem" }}>
        <div style={prose}>
          <AnswerBox title="Ring size, quick">
            <li>Size 6 is {d(6)} mm across; each half size adds 0.4 mm.</li>
            <li>Most women wear 5 to 7, most men 8 to 10.</li>
            <li>Measure at the end of the day, when fingers are largest.</li>
            <li>Between sizes? Go up a half size so it clears your knuckle.</li>
          </AnswerBox>

          <H2>Ring Size Chart (US, UK, EU and mm)</H2>
          <Para>Find your US size, then read across. The inside diameter is the number jewelers use. EU sizes equal the inside circumference in millimeters.</Para>
          <Table head={["US", "UK / AU", "EU", "Diameter", "Circumference", "What this means"]}
            rows={US_SIZES.map((s) => [sizeLabel(s), ukSize(s), String(euSize(s)), `${d(s)} mm`, `${c(s)} mm (${inches(circumferenceMM(s)).toFixed(2)} in)`, band(s)])} />
          <Verdict>Each full US size adds 0.81 mm across and 2.55 mm around. That&apos;s why a half size feels noticeable on the hand.</Verdict>
          <Para>Most engagement rings come in US sizes 3 to 13. These best-reviewed settings do too:</Para>
          <SettingCards picks={F.topReviewed.slice(0, 4)} />

          <H2>Ring Size Chart Actual Size on Screen</H2>
          <Para>Screens vary, so a chart is only true size once your screen is set. Our finder does that with a bank card, which is always 85.6 mm wide. After that, every circle shows at its real size.</Para>
          <Para>Lay a ring that fits on the circles in the actual-size chart. The circle that matches the ring&apos;s inner edge is your size.</Para>
          <Quote>I check sizes against a real ring every time. Your own ring, matched on a true-size screen, beats any guess from a printed chart.</Quote>

          <H2>How to Measure Ring Size at Home</H2>
          <Para>There are three easy ways. Use the one that fits what you have.</Para>
          <ol style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, paddingLeft: "1.25rem", marginBottom: "1rem" }}>
            <li><strong>Match a ring you own.</strong> Set your screen, lay the ring on the circle, and resize until it fits inside.</li>
            <li><strong>Use string or paper.</strong> Wrap it around the base of your finger, mark the overlap, and measure it flat.</li>
            <li><strong>Print a ring sizer.</strong> Cut out the strip, wrap it around your finger, and read the number.</li>
          </ol>
          <Verdict>A ring you already wear is the most accurate. String can stretch, so pull it snug but not tight.</Verdict>

          <H2>Printable Ring Sizer</H2>
          <Para>Press &ldquo;Print a ring sizer&rdquo; in the finder. Print at 100% scale, not &ldquo;fit to page&rdquo;. The sheet has a 5 cm line. Measure it with a ruler before you use the sizer.</Para>
          <Para>You get a paper strip with US sizes 3 to 13 and a set of true-size circles. The strip suits fingers; the circles suit a ring you own.</Para>

          <H2>Ring Size Conversion: US, UK and EU</H2>
          <Para>The US and Canada use numbers, the UK and Australia use letters, and most of Europe uses millimeters. A US 6 is a UK L½ and an EU {euSize(6)}. A US 9 is a UK R½ and an EU {euSize(9)}.</Para>
          <Para>International sizes don&apos;t line up exactly, so jewelers round to the nearest half. If you&apos;re between two, choose the larger one.</Para>

          <H2>Average Ring Size for Women and Men</H2>
          <Para>The average woman wears about a US size 6, and the average man about a 9. Most women fall between 5 and 7, and most men between 8 and 10. Your writing hand is often a quarter size bigger.</Para>
          <Verdict>Not sure of her size? A size 6 setting is the safest guess. Most rings can be resized one size later; see <a href={GALLERY} target="_blank" rel="sponsored noopener noreferrer" style={{ color: "var(--gold)" }}>engagement rings</a> that come in every size.</Verdict>

          <H2>How to Find Her Ring Size Secretly</H2>
          <Para>Borrow a ring she wears on her ring finger for a few minutes. Match it on the finder above, then put it back. You can also trace its inside edge on paper and measure the circle.</Para>
          <Para>Ask a close friend or family member if she ever mentioned her size. If you have to guess, go a half size bigger. A ring that&apos;s too big is easier to fix.</Para>
          <Quote>I&apos;ve helped plenty of nervous partners do this. A borrowed ring traced on paper has never let one of them down.</Quote>

          <H2>How Should a Ring Fit? Knuckles, Wide Bands and Weather</H2>
          <Para>A ring should feel snug at the base of your finger. It should slide over the knuckle with a small push, without spinning or leaving a deep mark.</Para>
          <ul style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, paddingLeft: "1.25rem", marginBottom: "1rem" }}>
            <li><strong>Big knuckles:</strong> size for the knuckle, or ask for sizing beads inside the band.</li>
            <li><strong>Wide bands (6 mm and up):</strong> go up a quarter to half size; they feel tighter.</li>
            <li><strong>Cold or warm:</strong> fingers shrink in the cold and swell in heat. Measure at room temperature.</li>
            <li><strong>The stone matters too.</strong> A 1 ct round is {r1.toFixed(1)} mm across, about {Math.round((r1 / fingerMM(6)) * 100)}% of a size 6 finger. See it on your size with our <Go href="/diamond-size-on-hand">diamond size on hand</Go> tool.</li>
          </ul>
          <Para>Our <Go href="/mens-diamond-ring-sizing-guide">men&apos;s ring sizing guide</Go> covers wide men&apos;s bands. To price a ring in your size, use the <Go href="/engagement-ring-cost-calculator">engagement ring cost calculator</Go>.</Para>
          <Quote>When I size a client, I measure twice: once in the morning and once at night. The bigger reading wins.</Quote>

          <H2>Frequently Asked Questions</H2>
          <FaqList faqs={FAQS} />

          <H2>Expert Summary</H2>
          <Para><Go href="/about-farzana">Farzana Hasan, diamond expert</Go>, says to use a ring you already wear. Match it on a true-size screen. A US size 6 is {d(6)} mm across. Between sizes, choose the larger one. EU sizes follow the ISO 8653 standard: the inside circumference in millimeters.</Para>

          <H2>See Also</H2>
          <ul style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, paddingLeft: "1.25rem" }}>
            <li><Go href="/diamond-size-on-hand">Diamond size on hand</Go></li>
            <li><Go href="/engagement-ring-cost-calculator">Engagement ring cost calculator</Go></li>
            <li><Go href="/diamond-price-checker">Diamond price checker</Go></li>
            <li><Go href="/diamond-size-chart">Diamond size chart</Go></li>
            <li><Go href="/mens-diamond-ring-sizing-guide">Men&apos;s ring sizing guide</Go></li>
            <li><Go href="/calculators">All calculators and tools</Go></li>
          </ul>
        </div>
      </div>
    </>
  );
}
