import type { Metadata } from "next";
import JewelryCalculator from "@/components/JewelryCalculator";
import { ToolHero } from "@/components/ToolPageUi";
import { EP, PieceCards, fmt } from "@/components/JewelryPageUi";
import { AnswerBox, FaqList, Go, H2, Para, Quote, Table, Verdict, pageSchema, prose, type Faq } from "@/components/ShapePageUi";
import { JF, monthYear } from "@/lib/jewelryFacts";

// Wedding Band Price Calculator: owns "wedding band price/cost (calculator)", "how much does a wedding band cost",
// "average wedding band cost", "men's wedding band price", "eternity band price", "platinum/gold wedding band price".
// Brand band reviews (women's / men's) and shape-specific band headings belong to their posts.
export const dynamic = "force-static";
const URL = "https://diamondcritics.com/wedding-band-price-calculator";
const FEATURE = "https://diamondcritics.com/images/wedding-band-price-calculator.jpg";
const OG = "https://diamondcritics.com/images/og/wedding-band-price-calculator.jpg";
const TITLE = "Wedding Band Price Calculator: Women's & Men's Band Cost";
const DESC = "Wedding band price calculator: see what women's and men's bands cost by style, metal, width and carat weight, from real wedding ring listings.";
const PUBLISHED = "2026-12-24";
const B = JF.bands, UPD = monthYear(JF.date);
const plainAt = (w: number) => B.plain.find((x) => x.w === w)!;
const style = (s: string) => B.styleMedian.find((x) => x.s === s)!;
const W6 = plainAt(6), W2 = plainAt(2), W4 = plainAt(4);
const p = (e: typeof W6.m14w) => (e ? e.p50 : 0);
const more = (a: number, b: number) => Math.round((a / b - 1) * 100);
const et1 = B.eternity.find((x) => x.ct === 1)!, et2 = B.eternity.find((x) => x.ct === 2)!;
const GALLERY = "https://www.bluenile.com/wedding-rings?a_aid=69d7c31a91b8d&a_cid=55e51e63&chan=Calculator";

export const metadata: Metadata = {
  title: { absolute: TITLE }, description: DESC, alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESC, url: URL, type: "website", siteName: "Diamond Critics", images: [{ url: OG, width: 1500, height: 1000, alt: "Wedding band price calculator for women's and men's bands" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

const FAQS: Faq[] = [
  { q: "How much does a wedding band cost?", a: `A plain gold band runs about ${fmt(p(W2.m14w))} at 2 mm and ${fmt(p(W6.m14w))} at 6 mm. Diamond bands typically cost ${fmt(style("Diamond band").median)}, and eternity bands about ${fmt(style("Eternity").median)}.`, urls: [GALLERY, GALLERY, GALLERY, GALLERY] },
  { q: "What is the average wedding band cost for women?", a: `A slim 2 mm 14K gold band costs about ${fmt(p(B.womenPlain))}. Diamond bands typically cost ${fmt(style("Diamond band").median)}, and eternity bands ${fmt(style("Eternity").median)}.`, urls: [GALLERY, GALLERY, GALLERY] },
  { q: "How much should a guy spend on a wedding band?", a: `A 6 mm 14K gold men's band costs about ${fmt(p(B.menPlain))}. Platinum runs about ${fmt(p(W6.plat))}, and tungsten bands cost about ${fmt(B.tungsten)}.`, urls: [GALLERY, GALLERY, GALLERY] },
  { q: "Why is a wedding band so expensive?", a: `Metal weight and purity drive it. A 6 mm 18K gold band costs about ${more(p(W6.m18y), p(W6.m14w))}% more than 14K. Diamonds add the most: eternity bands cost several times a plain band.` },
  { q: "How much is a platinum wedding band?", a: `About ${fmt(p(W2.plat))} for a slim 2 mm platinum band and ${fmt(p(W6.plat))} at 6 mm. Platinum diamond bands cost more.`, urls: [GALLERY, GALLERY] },
  { q: "Is platinum or gold cheaper for a wedding band?", a: `14K gold is cheaper. A 6 mm platinum band costs about ${more(p(W6.plat), p(W6.m14w))}% more than 14K white gold in our data.` },
  { q: "How much is an eternity band?", a: `About ${fmt(p(et1.w14))} for 1 carat of natural diamonds in 14K gold, and ${fmt(p(et2.w14))} for 2 carats. Lab-grown costs about ${fmt(p(et1.lab14))} at 1 carat.`, urls: [GALLERY, GALLERY, GALLERY] },
  { q: "Is $5,000 a lot for a wedding ring?", a: "For a band, yes. Most plain and diamond bands cost far less. $5,000 buys a large eternity band or a wide platinum band with diamonds." },
  { q: "Is 10K gold OK for a wedding band?", a: "It's durable and affordable, but paler in color. Few fine jewelers sell it; 14K is the most common choice." },
  { q: "Should the wedding band match the engagement ring?", a: "It should match the metal so they wear evenly. A curved or contour band fits snugly against many engagement ring shapes." },
  { q: "Do wider bands cost more?", a: `Yes. More width means more metal. A 14K gold band costs about ${fmt(p(W2.m14w))} at 2 mm and ${fmt(p(W4.m14w))} at 4 mm. At 6 mm it's ${fmt(p(W6.m14w))}.`, urls: [GALLERY, GALLERY, GALLERY] },
  { q: "Who pays for the wedding bands?", a: "Traditions vary. Many couples buy each other's bands, or buy both together. Use the calculator to set a budget for each." },
];
const STEPS = [
  { name: "Pick women's or men's", text: "Men's bands are usually wider; women's often add diamonds." },
  { name: "Choose the style", text: "Plain, diamond band, eternity, anniversary or curved." },
  { name: "Set width or carat weight", text: "Plain bands by width in mm; diamond bands by total carat weight." },
  { name: "Choose the metal", text: "See the price, the same band in every metal, and the closest real bands." },
];
const schema = pageSchema({
  url: URL, title: TITLE, desc: DESC, feature: FEATURE, published: PUBLISHED, modified: JF.date,
  about: ["Wedding band", "Wedding ring", "Eternity band", "Men's wedding band"],
  tool: { name: "Wedding Band Price Calculator", alternateName: ["Wedding ring cost calculator", "Wedding band cost calculator", "Men's wedding band price", "Eternity band price"], description: "Estimate what a women's or men's wedding band costs by style, metal, width and carat weight, from real listings.",
    featureList: ["Women's and men's bands", "Plain, diamond, eternity, anniversary and curved styles", "Width or carat weight", "14K, 18K, platinum and alternative metals", "The same band in every metal", "Closest real bands with photos"] },
  dataset: { name: "Wedding band prices", description: `${JF.counts.bands.toLocaleString("en-US")} wedding bands (${JF.counts.bandsMen} men's) checked ${UPD}.`, variables: ["style", "metal", "width", "carat total weight", "price"] },
  faqs: FAQS, howTo: { name: "How to price a wedding band", steps: STEPS }, crumb: "Wedding Band Price Calculator",
});

export default function WeddingBandPriceCalculatorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <ToolHero crumb="Wedding Band Price Calculator" kicker={`Real listings · ${UPD}`} h1="Wedding Band Price Calculator" sub="What women's and men's wedding bands cost by style, metal and width."
        stats={[[JF.counts.bands.toLocaleString("en-US"), "real bands"], ["5", "styles"], ["4", "metal choices"]]}>
        A plain 14K gold wedding band costs about <EP e={W2.m14w} gallery={GALLERY} /> at 2 mm and <EP e={W6.m14w} gallery={GALLERY} /> at 6 mm. Eternity bands typically cost {fmt(style("Eternity").median)}. Price yours below.
      </ToolHero>
      <div style={{ background: "#f3eee5", padding: "1.5rem 0 3rem" }}>
        <div style={{ maxWidth: 1240, margin: "0 auto", padding: "0 1.5rem" }}><JewelryCalculator kind="bands" /></div>
      </div>
      <div style={{ background: "#fff", padding: "2.5rem 0 5rem" }}>
        <div style={prose}>
          <AnswerBox title="Wedding bands, quick">
            <li>Plain 14K gold: about <EP e={W2.m14w} gallery={GALLERY} /> at 2 mm, <EP e={W6.m14w} gallery={GALLERY} /> at 6 mm.</li>
            <li>Platinum costs about {more(p(W6.plat), p(W6.m14w))}% more than 14K white gold at 6 mm.</li>
            <li>Eternity band, 1 carat in 14K: about <EP e={et1.w14} gallery={GALLERY} /> natural, <EP e={et1.lab14} gallery={GALLERY} /> lab-grown.</li>
            <li>Prices are current asking prices of real bands, sale prices included.</li>
          </AnswerBox>

          <H2>How Much Does a Wedding Band Cost?</H2>
          <Para>It depends most on style. Plain bands are the least expensive; diamond styles cost more as the diamonds add up. Here is the typical price of each style in our check.</Para>
          <Table head={["Style", "Bands checked", "Typical price (natural and lab)", "What this means"]}
            rows={B.styleMedian.map((x) => [x.s, String(x.n), <a key="p" href={GALLERY} target="_blank" rel="sponsored noopener noreferrer" style={{ color: "var(--gold)" }}>{fmt(x.median)}</a>,
              x.s === "Plain" ? "Simple metal; price set by width and metal." : x.s === "Eternity" ? "Diamonds all the way around." : x.s === "Anniversary" ? "A row of larger diamonds across the top." : x.s === "Curved" ? "Shaped to sit against an engagement ring." : "Small diamonds on part of the band."])} />
          <Verdict>A plain gold band is the budget choice; an eternity band is the splurge. Most couples land between the two with a diamond band.</Verdict>

          <H2>Wedding Band Price by Metal and Width</H2>
          <Para>For plain bands, width and metal set the price. Each price opens a real band near that width.</Para>
          <Table head={["Width", "14K white", "14K yellow", "18K yellow", "Platinum", "What this means"]}
            rows={B.plain.map((x) => [`${x.w} mm`, <EP key="a" e={x.m14w} gallery={GALLERY} />, <EP key="b" e={x.m14y} gallery={GALLERY} />, <EP key="c" e={x.m18y} gallery={GALLERY} />, <EP key="d" e={x.plat} gallery={GALLERY} />,
              x.w <= 3 ? "Slim; a common women's width." : x.w <= 5 ? "In between; suits most hands." : "Wide; a common men's width."])} />
          <Verdict>White and yellow 14K gold cost the same. Going to 18K or platinum adds the most, especially in wider bands.</Verdict>
          <Quote>I tell couples to choose width first, by how it feels on the hand. Then pick the metal. That order keeps the budget honest.</Quote>

          <H2>Men&apos;s Wedding Band Price</H2>
          <Para>A 6 mm 14K gold men&apos;s band costs about <EP e={B.menPlain} gallery={GALLERY} />. The same width in platinum runs about <EP e={W6.plat} gallery={GALLERY} />. Alternative metals cost far less: tungsten bands about {fmt(B.tungsten)}, tantalum about {fmt(B.tantalum)}.</Para>
          <Para>Tungsten resists scratches but can&apos;t be resized, and it can crack if dropped hard. Gold and platinum can be resized and repaired for life.</Para>
          <PieceCards items={B.bestMen} />

          <H2>Eternity Band Price by Carat Weight</H2>
          <Para>Eternity bands carry diamonds all the way around, so carat weight drives the price. Lab-grown diamonds cut it sharply. Each price opens a real band near that weight.</Para>
          <Table head={["Total weight", "Natural, 14K white", "Natural, platinum", "Lab-grown, 14K white", "What this means"]}
            rows={B.eternity.map((x) => [`${x.ct} ct tw`, <EP key="a" e={x.w14} gallery={GALLERY} />, <EP key="b" e={x.plat} gallery={GALLERY} />, <EP key="c" e={x.lab14} gallery={GALLERY} />, x.ct <= 1 ? "Delicate; stacks well with an engagement ring." : x.ct <= 2 ? "A strong line of sparkle." : "Bold; often worn alone."])} />
          <Verdict>Eternity bands can&apos;t be resized easily, since diamonds run all the way around. Confirm the ring size first with our <Go href="/ring-size-chart">ring size chart and finder</Go>.</Verdict>
          <Quote>I&apos;ve seen more eternity bands returned for size than for anything else. Measure twice before you order one.</Quote>

          <H2>Why Are Wedding Bands So Expensive?</H2>
          <Para>Three things: metal weight, purity and diamonds. Wider bands use more metal, and 18K gold costs about {more(p(W6.m18y), p(W6.m14w))}% more than 14K at 6 mm. Diamonds add the most; an eternity band typically costs {fmt(style("Eternity").median)} against {fmt(style("Plain").median)} for a plain band.</Para>
          <Para>To save, choose 14K over 18K, or a slimmer width. A band with diamonds across the top only also costs less.</Para>

          <H2>Most-Loved Wedding Bands</H2>
          <Para>These are the most-reviewed bands in our check.</Para>
          <PieceCards items={B.best} />

          <H2>Frequently Asked Questions</H2>
          <FaqList faqs={FAQS} />

          <H2>Expert Summary</H2>
          <Para><Go href="/about-farzana">Farzana Hasan, diamond expert</Go>, says to match the band&apos;s metal to your engagement ring. Choose width by feel, and size eternity bands carefully. A plain 14K band costs about <EP e={W2.m14w} gallery={GALLERY} /> at 2 mm. Price the engagement ring too with our <Go href="/engagement-ring-cost-calculator">engagement ring cost calculator</Go>.</Para>

          <H2>See Also</H2>
          <ul style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, paddingLeft: "1.25rem" }}>
            <li><Go href="/engagement-ring-cost-calculator">Engagement ring cost calculator</Go></li>
            <li><Go href="/ring-size-chart">Ring size chart and finder</Go></li>
            <li><Go href="/blue-nile-womens-wedding-bands-review">Women&apos;s wedding bands review</Go></li>
            <li><Go href="/blue-nile-mens-wedding-band-review">Men&apos;s wedding band review</Go></li>
            <li><Go href="/diamond-stud-earrings-price-calculator">Diamond stud earrings price calculator</Go></li>
            <li><Go href="/calculators">All calculators and tools</Go></li>
          </ul>
        </div>
      </div>
    </>
  );
}
