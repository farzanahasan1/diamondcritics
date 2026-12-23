import type { Metadata } from "next";
import DiamondSizeOnHand from "@/components/DiamondSizeOnHand";
import { ToolHero } from "@/components/ToolPageUi";
import { AnswerBox, Ext, FaqList, Go, H2, P, Para, Quote, Table, Verdict, pageSchema, prose, type Faq } from "@/components/ShapePageUi";
import { NM } from "@/lib/diamondPrice";
import { shapeKit, UPDATED } from "@/lib/shapePageKit";
import { SHAPES, SHAPE_LABEL, stoneMM, fingerMM, faceArea } from "@/lib/ringCost";

// Diamond Size on Hand: owns "diamond size on hand", "carat size on hand", "diamond size comparison", "carat size
// comparison", "diamond size visualizer / simulator", "how big is a 1 / 2 carat diamond". The "diamond size chart"
// keywords belong to the diamond-size-chart post and the shape size-chart posts; shape-specific "on hand" headings
// belong to the shape posts.
export const dynamic = "force-static";
const URL = "https://diamondcritics.com/diamond-size-on-hand";
const FEATURE = "https://diamondcritics.com/images/diamond-size-on-hand.jpg";
const OG = "https://diamondcritics.com/images/og/diamond-size-on-hand.jpg";
const TITLE = "Diamond Size on Hand: Carat Size Comparison Visualizer";
const DESC = "Diamond size on hand, true to scale: see any carat and shape on your ring size and skin tone, compare two diamonds, and see what each costs.";
const PUBLISHED = "2026-12-23";

const G = "G", Q = "VS2";
const mm = (sh: string, ct: number) => stoneMM("natural", sh, ct);
const dims = (sh: string, ct: number) => { const [l, w] = mm(sh, ct); return Math.abs(l - w) < 0.05 ? `${w.toFixed(1)} mm` : `${l.toFixed(1)} × ${w.toFixed(1)} mm`; };
const K: Record<string, ReturnType<typeof shapeKit>> = Object.fromEntries(SHAPES.map((s) => [s, shapeKit(s)]));
const nat = (sh: string, ct: number) => K[sh].nat(ct, G, Q).typical, natU = (sh: string, ct: number) => K[sh].natUrl(ct, G, Q);
const lab = (sh: string, ct: number) => K[sh].lab(ct, G, Q).typical, labU = (sh: string, ct: number) => K[sh].labUrl(ct, G, Q);
const F6 = fingerMM(6);
const cover = (sh: string, ct: number, size = 6) => Math.round((mm(sh, ct)[1] / fingerMM(size)) * 100);
const CARATS = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4, 5];
const R1 = mm("round", 1)[1], R2 = mm("round", 2)[1];
const A1 = faceArea("round", 1), A2 = faceArea("round", 2), A09 = faceArea("round", 0.9);
const BIG2 = Math.round((A2 / A1 - 1) * 100), COST2 = Math.round((nat("round", 2) / nat("round", 1) - 1) * 100);
const BYSHAPE = SHAPES.map((sh) => ({ sh, area: faceArea(sh, 1), n: nat(sh, 1), l: lab(sh, 1) })).map((x) => ({ ...x, vs: Math.round((x.area / A1 - 1) * 100), per: (x.area / x.n) * 1000, perL: (x.area / x.l) * 1000 }));
const BEST = [...BYSHAPE].sort((a, b) => b.per - a.per), BIGGEST = [...BYSHAPE].sort((a, b) => b.area - a.area);
const sizeWord = (v: number) => (v > 0 ? `${v}% bigger than` : v < 0 ? `${-v}% smaller than` : "the same as");
const SIZES = [4, 5, 6, 7, 8, 9, 10];

export const metadata: Metadata = {
  title: { absolute: TITLE }, description: DESC, alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESC, url: URL, type: "website", siteName: "Diamond Critics", images: [{ url: OG, width: 1500, height: 1000, alt: "Diamond size on hand visualizer, true to scale" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

const FAQS: Faq[] = [
  { q: "How big is 1 carat size?", a: `A 1 carat round diamond is about ${R1.toFixed(1)} mm across, a little over a quarter inch. On a size 6 finger it covers about ${cover("round", 1)}% of the width.` },
  { q: "How big is a 1 carat diamond in mm?", a: `About ${R1.toFixed(1)} mm for a round. A 1 carat oval is about ${dims("oval", 1)}. An emerald cut is about ${dims("emerald", 1)}.` },
  { q: "How big is a 2 carat diamond?", a: `A 2 carat round is about ${R2.toFixed(1)} mm across. It looks ${BIG2}% bigger than 1 carat from above, but costs about ${COST2}% more natural.` },
  { q: "Does 1 carat look big?", a: `On most hands, yes. A 1 carat round covers about ${cover("round", 1)}% of a size 6 finger. On a size 4 finger it covers ${cover("round", 1, 4)}%.` },
  { q: "Is 1 carat too big for small hands?", a: `No. On a size 4 finger a 1 carat round covers about ${cover("round", 1, 4)}% of the width. It looks bold but balanced.` },
  { q: "Which carat size is best?", a: `It depends on budget. A 0.90 carat looks almost the same as 1 carat but costs about ${Math.round((1 - nat("round", 0.9) / nat("round", 1)) * 100)}% less. Most people choose 1 to 1.5 carats.` },
  { q: "Which diamond shape looks biggest?", a: `At the same carat weight, the ${SHAPE_LABEL[BIGGEST[0].sh].toLowerCase()} shows the most surface, ${sizeWord(BIGGEST[0].vs)} a round. Marquise, oval and pear also look long on the finger.` },
  { q: "Is a 2 carat ring too flashy?", a: `Not usually. A 2 carat round is ${R2.toFixed(1)} mm across, about ${cover("round", 2)}% of a size 6 finger. It reads as a statement, not costume.` },
  { q: "Is a 4 carat ring too big?", a: `It's large. A 4 carat round is about ${mm("round", 4)[1].toFixed(1)} mm across, ${cover("round", 4)}% of a size 6 finger. It suits long fingers best.` },
  { q: "Is 3 carats too big for daily wear?", a: `A 3 carat round sits higher and catches more, but many wear one daily. A low setting or bezel helps. It's about ${mm("round", 3)[1].toFixed(1)} mm across.` },
  { q: "How accurate is a diamond size on hand simulator?", a: "Ours draws everything in millimeters, from typical well-cut proportions. Real stones of the same weight can differ by about 3% in diameter, depending on cut depth." },
  { q: "Do lab diamonds look the same size as natural?", a: "Yes. Both are diamond, with the same density, so the same carat weight looks the same size." },
];
const STEPS = [
  { name: "Pick a shape and carat", text: "Choose one of 10 shapes and slide from 0.25 to 5 carats." },
  { name: "Set your ring size and skin tone", text: "Pick your ring size so the finger is drawn at your real width." },
  { name: "Compare two diamonds", text: "Switch to Compare two to see a second size or shape on a second hand." },
  { name: "Read size and price", text: "See millimeters, face-up area, finger coverage, and natural and lab-grown prices." },
];
const schema = pageSchema({
  url: URL, title: TITLE, desc: DESC, feature: FEATURE, published: PUBLISHED, modified: NM.newestPriceDate > PUBLISHED ? NM.newestPriceDate : PUBLISHED,
  about: ["Diamond size", "Carat", "Diamond shape", "Engagement ring"],
  tool: { name: "Diamond Size on Hand Visualizer", alternateName: ["Carat size on hand", "Diamond size comparison", "Diamond size visualizer", "Diamond size on hand simulator"], description: "See any diamond carat and shape at true size on a hand of your ring size and skin tone, and compare two diamonds.",
    featureList: ["True-scale drawing in millimeters", "10 shapes, 0.25 to 5 carats", "Ring size and 4 skin tones", "Compare two diamonds side by side", "Solitaire, halo, three stone and pavé settings", "Natural and lab-grown prices"] },
  dataset: { name: "Diamond face-up size by carat and shape", description: `Face-up size in mm for 10 shapes from 0.5 to 5 carats, with prices from ${NM.total.toLocaleString("en-US")} natural diamonds checked ${UPDATED}.`, variables: ["shape", "carat", "length mm", "width mm", "face-up area", "price"] },
  faqs: FAQS, howTo: { name: "How to see a diamond's size on your hand", steps: STEPS }, crumb: "Diamond Size on Hand",
});

export default function DiamondSizeOnHandPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <ToolHero crumb="Diamond Size on Hand" kicker={`Carat size on hand · true to scale · ${UPDATED}`} h1="Diamond Size on Hand" sub="See any carat on your own ring size. Compare two diamonds side by side."
        stats={[["10", "shapes"], ["0.25–5", "carats"], ["1 mm", "true scale"]]}>
        A 1 carat round diamond is {R1.toFixed(1)} mm across and covers about {cover("round", 1)}% of a size 6 finger. A 2 carat looks {BIG2}% bigger but costs about {COST2}% more. See any size on your hand below.
      </ToolHero>
      <div style={{ background: "#f3eee5", padding: "1.5rem 0 3rem" }}>
        <div style={{ maxWidth: 1240, margin: "0 auto", padding: "0 1.5rem" }}><DiamondSizeOnHand /></div>
      </div>

      <div style={{ background: "#fff", padding: "2.5rem 0 5rem" }}>
        <div style={prose}>
          <AnswerBox title="Diamond size, quick">
            <li>1 carat round: {R1.toFixed(1)} mm, about <P v={nat("round", 1)} href={natU("round", 1)} /> natural or <P v={lab("round", 1)} href={labU("round", 1)} /> lab-grown.</li>
            <li>2 carat looks {BIG2}% bigger than 1 carat, not twice as big.</li>
            <li>The {SHAPE_LABEL[BIGGEST[0].sh].toLowerCase()} shows the most surface per carat.</li>
            <li>A 0.90 carat looks nearly the same as 1 carat for <P v={nat("round", 0.9)} href={natU("round", 0.9)} />.</li>
          </AnswerBox>

          <H2>Carat Size on Hand: 0.5 to 5 Carats</H2>
          <Para>Size grows slower than weight. A stone twice as heavy is only about 26% wider, because weight fills depth too. This table shows each carat on a size 6 finger ({F6.toFixed(1)} mm wide), G color, VS2 clarity.</Para>
          <Table head={["Carat", "Round", "Oval", "Size 6 finger", "Natural round", "Lab round", "What this means"]}
            rows={CARATS.map((ct) => [`${ct} ct`, dims("round", ct), dims("oval", ct), `${cover("round", ct)}%`, <P key="n" v={nat("round", ct)} href={natU("round", ct)} />, <P key="l" v={lab("round", ct)} href={labU("round", ct)} />,
              ct < 0.75 ? "Delicate. Great with a halo or pavé." : ct <= 1 ? "The classic look most people picture." : ct <= 1.5 ? "Clearly bigger, at a big price step for natural." : ct <= 2.5 ? "A statement on any hand." : "Very large. Best in a low setting."])} />
          <Verdict>Natural prices climb far faster than visible size. Lab-grown prices stay low, so going bigger costs little there. Weigh what you&apos;ll see against what you&apos;ll pay.</Verdict>

          <H2>Diamond Size Comparison by Shape</H2>
          <Para>At the same weight, shapes face up very differently. Long and shallow shapes show more surface; deep square shapes show less. Here is each shape at 1 carat, measured against a round.</Para>
          <Table head={["Shape (1 ct)", "Size", "Face-up vs round", "Natural", "What this means"]}
            rows={BIGGEST.map((x) => [SHAPE_LABEL[x.sh], dims(x.sh, 1), x.sh === "round" ? "—" : `${x.vs > 0 ? "+" : ""}${x.vs}%`, <P key="n" v={x.n} href={natU(x.sh, 1)} />,
              x.vs >= 8 ? "Looks noticeably bigger than a round." : x.vs >= 0 ? "Looks about as big as a round." : x.vs > -10 ? "A little smaller face-up." : "Looks smaller; pays back in sparkle or style."])} />
          <Verdict>The {SHAPE_LABEL[BIGGEST[0].sh].toLowerCase()} shows {BIGGEST[0].vs}% more surface than a round at 1 carat. Each shape has its own guide in our <Go href="/diamond-size-chart">diamond size chart</Go>.</Verdict>
          <Quote>I&apos;ve put a 1 carat oval next to a 1 carat round for clients many times. Almost everyone guesses the oval is heavier. It isn&apos;t; it&apos;s just longer.</Quote>

          <H2>How Big Is a 1 Carat Diamond?</H2>
          <Para>A 1 carat round diamond is about {R1.toFixed(1)} mm across, a little over a quarter inch. A 1 carat oval is about {dims("oval", 1)}, and a 1 carat princess about {dims("princess", 1)}. On a size 6 finger, the round covers {cover("round", 1)}% of the width.</Para>
          <Para>A 0.90 carat is only about 0.2 mm smaller across, which nobody sees once it&apos;s set. It shows {Math.round((A09 / A1) * 100)}% of the surface for <P v={nat("round", 0.9)} href={natU("round", 0.9)} />, against <P v={nat("round", 1)} href={natU("round", 1)} /> at 1 carat.</Para>
          <Verdict>If budget matters, a 0.90 to 0.95 carat gives the 1 carat look for less. Price yours in the <Go href="/round-diamond-price-calculator">round diamond price calculator</Go>.</Verdict>

          <H2>How Big Is a 2 Carat Diamond?</H2>
          <Para>A 2 carat round diamond is about {R2.toFixed(1)} mm across. From above it looks {BIG2}% bigger than 1 carat, not twice as big. Natural, it costs about <P v={nat("round", 2)} href={natU("round", 2)} />, {COST2}% more than 1 carat.</Para>
          <Para>Lab-grown changes the math. A 2 carat lab round costs about <P v={lab("round", 2)} href={labU("round", 2)} />, so the bigger look costs little. Compare both in the <Go href="/lab-diamond-price-calculator">lab diamond price calculator</Go>.</Para>
          <Quote>When a client asks for &ldquo;twice as big,&rdquo; I show them a 2 carat. They&apos;re always surprised it doesn&apos;t look double. Then we talk about shape instead.</Quote>

          <H2>Which Diamond Shape Looks Biggest for the Money?</H2>
          <Para>Size per dollar decides real value. We divided each shape&apos;s face-up area at 1 carat by its natural price. The {SHAPE_LABEL[BEST[0].sh].toLowerCase()} gives the most size for the money.</Para>
          <Table head={["Shape", "mm² per $1,000 (natural)", "mm² per $1,000 (lab)", "1 ct natural", "What this means"]}
            rows={BEST.map((x, i) => [SHAPE_LABEL[x.sh], x.per.toFixed(1), x.perL.toFixed(0), <P key="n" v={x.n} href={natU(x.sh, 1)} />, i < 3 ? "Among the most size for your money." : i > 6 ? "You pay for this shape's look, not its size." : "Middle of the pack."])} />
          <Verdict>For the biggest look on a natural budget, choose the {SHAPE_LABEL[BEST[0].sh].toLowerCase()} or {SHAPE_LABEL[BEST[1].sh].toLowerCase()}. With lab-grown, every shape gives many times more size per dollar.</Verdict>

          <H2>Does 1 Carat Look Big on a Small Hand?</H2>
          <Para>Yes. The same stone covers more of a slim finger, so it looks bigger. A 1 carat round covers {cover("round", 1, 4)}% of a size 4 finger and {cover("round", 1, 9)}% of a size 9.</Para>
          <Table head={["Ring size", "Finger width", "1 ct round covers", "2 ct round covers", "What this means"]}
            rows={SIZES.map((z) => [String(z), `${fingerMM(z).toFixed(1)} mm`, `${cover("round", 1, z)}%`, `${cover("round", 2, z)}%`, z <= 5 ? "Small stones look big here." : z <= 7 ? "The typical look." : "Larger stones balance a wider finger."])} />
          <Verdict>On slim fingers, 1 carat already looks generous. On larger hands, 1.5 carats gives the same look. Find your size with our <Go href="/ring-size-chart">ring size chart and finder</Go>.</Verdict>

          <H2>Diamond Size on Hand Simulator: How It Works</H2>
          <Para>Everything is drawn in millimeters. The finger width comes from your ring size. Each stone&apos;s size comes from typical well-cut proportions for its shape and weight. Prices come from {NM.total.toLocaleString("en-US")} natural diamonds we checked in {UPDATED}.</Para>
          <Para>Real stones of one weight can differ by about 3% across, depending on cut depth. Check a stone&apos;s measurements on its grading report at <Ext href="https://www.gia.edu/report-check-landing">GIA Report Check</Ext> or <Ext href="https://www.igi.org/">IGI</Ext>.</Para>

          <H2>Frequently Asked Questions</H2>
          <FaqList faqs={FAQS} />

          <H2>Expert Summary</H2>
          <Para><Go href="/about-farzana">Farzana Hasan, diamond expert</Go>, says size grows slower than carat weight. A 2 carat looks {BIG2}% bigger than 1 carat, not double. For the most size per dollar, pick a long shape or go lab-grown. A natural 1 carat round costs about <P v={nat("round", 1)} href={natU("round", 1)} />.</Para>

          <H2>See Also</H2>
          <ul style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, paddingLeft: "1.25rem" }}>
            <li><Go href="/diamond-size-chart">Diamond size chart</Go></li>
            <li><Go href="/ring-size-chart">Ring size chart and finder</Go></li>
            <li><Go href="/engagement-ring-cost-calculator">Engagement ring cost calculator</Go></li>
            <li><Go href="/diamond-price-checker">Diamond price checker</Go></li>
            <li><Go href="/oval-diamond-size-chart">Oval diamond size chart</Go></li>
            <li><Go href="/round-diamond-size-chart">Round diamond size chart</Go></li>
            <li><Go href="/calculators">All calculators and tools</Go></li>
          </ul>
        </div>
      </div>
    </>
  );
}
