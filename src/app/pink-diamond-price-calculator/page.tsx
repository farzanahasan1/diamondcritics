import type { Metadata } from "next";
import Link from "next/link";
import ColoredDiamondCalculator from "@/components/ColoredDiamondCalculator";
import cModel from "@/data/colored-model.json";
import { fullFacts } from "@/lib/coloredFacts";
import dModel from "@/data/price-model.json";
import { coloredBand, coloredSearchUrl, coloredStoneUrl, COLOR_LABEL, type ColoredModel, type ColoredStone, type ColorKey } from "@/lib/coloredModel";
import { estimatePrice, blueNileSearchUrl, type PriceModel } from "@/lib/priceModel";
import { prose, h2Style, h3Style, pStyle, gold, aff, Ext, Quote, Table, chunks, Linked, Hero, Summary, AUTHOR, PUBLISHER } from "@/components/CalcPageParts";

const M = cModel as unknown as ColoredModel;
const D = dModel as unknown as PriceModel;
const NAT = fullFacts(M, "pink", "Natural"), LAB = fullFacts(M, "pink", "Lab");
const URL = "https://diamondcritics.com/pink-diamond-price-calculator";
const HUB = "/colored-diamond-price-calculator";
const FEATURE = "https://diamondcritics.com/images/pink-diamond-price-calculator.jpg";
const OG = "https://diamondcritics.com/images/og/pink-diamond-price-calculator.jpg";
const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const fmtK = (n: number) => (n >= 1000 ? "$" + Math.round(n / 1000) + "K" : "$" + Math.round(n));
const monthYear = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
const UPDATED = monthYear(M.newestPriceDate);
const N_NAT = NAT.n, N_LAB = LAB.n, N_ALL = (N_NAT + N_LAB).toLocaleString("en-US");

// ── Facts from the data (they update when the model is rebuilt) ──
// Reference grades: the most common ones in our data. Natural = Fancy Pink, SI1, cushion. Lab = Fancy Vivid Pink, VS1, cushion.
type Opt = { intensity?: string; clarity?: string; shape?: string; modifier?: string };
const nat = (ct: number, o: Opt = {}) => coloredBand(M, { color: "pink", kind: "natural", intensity: "Fancy", carat: ct, clarity: "SI1", shape: "Cushion", modifier: "", ...o });
const lab = (ct: number, o: Opt = {}) => coloredBand(M, { color: "pink", kind: "lab", intensity: "Fancy Vivid", carat: ct, clarity: "VS1", shape: "Cushion", modifier: "", ...o });
const n1 = nat(1), l1 = lab(1);
const nI1 = nat(1, { intensity: "Fancy Intense" }).p50, nV1 = nat(1, { intensity: "Fancy Vivid" }).p50;
const multI = nI1 / n1.p50, multV = nV1 / n1.p50;
const mod = (w: string) => nat(0.5, { modifier: w }).p50 / nat(0.5).p50 - 1;
const brownish = mod("Brownish"), purplish = mod("Purplish"), orangy = mod("Orangy");
const labShare = (ct: number) => lab(ct).p50 / nat(ct).p50;
const white1 = estimatePrice(D, { origin: "natural", shape: "cushion", carat: 1, color: "G", clarity: "VS1" }).typical;
const pinkVsWhite = Math.round(n1.p50 / white1);
const pct = (r: number) => Math.round(Math.abs(r) * 100);
const accNat = M.natural.accuracy.byColor.pink, accLab = M.lab.accuracy.byColor.pink;
const ex = (k: "Natural" | "Lab", key: string): ColoredStone | undefined => (k === "Natural" ? NAT : LAB).examples?.[key];
// Cheapest color per carat (natural), for the shared FAQ
const perCarat = (Object.keys(M.facts) as ColorKey[]).filter((c) => (M.facts[c].Natural.n ?? 0) >= 20).map((c) => [c, M.facts[c].Natural.medianPerCarat ?? 0] as const).sort((a, b) => a[1] - b[1]);

const natUrl = coloredSearchUrl("pink", "natural");
const labUrl = coloredSearchUrl("pink", "lab");
const S = (s?: ColoredStone, label = true) => s
  ? <a href={coloredStoneUrl(s[10])} {...aff}>{label ? `${s[2].toFixed(2)} ct ${s[3]} ${s[4]} ${s[6]}, ${s[5] === "CO" ? "color-only report" : s[5]} — ` : ""}{fmt(s[8])}</a>
  : <span style={{ color: "#999" }}>None for sale at this size</span>;
const EN = ({ v, b }: { v: number; b?: { p10: number; p90: number } }) => <a href={coloredSearchUrl("pink", "natural", b)} {...aff}>{fmt(v)}</a>;
const EL = ({ v, b }: { v: number; b?: { p10: number; p90: number } }) => <a href={coloredSearchUrl("pink", "lab", b)} {...aff}>{fmt(v)}</a>;

const TITLE = `Pink Diamond Price Calculator: ${fmtK(l1.p50)} Lab vs ${fmtK(n1.p50)} Natural`;
const HOOK = TITLE.split(": ").slice(1).join(": ");
const DESC = `Free pink diamond price calculator. See natural and lab pink diamond prices per carat by intensity, size and clarity from ${N_ALL} real listings.`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESC, url: URL, type: "website", siteName: "Diamond Critics", images: [{ url: OG, width: 1500, height: 1000, alt: "Pink diamond price calculator with natural and lab pink diamond prices" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

const SRC = {
  giaPink: "https://4cs.gia.edu/en-us/blog/reasons-for-pink-diamond-engagement-ring/",
  giaGG: "https://www.gia.edu/gems-gemology/winter-2018-natural-color-pink-purple-red-brown-diamonds",
  giaRed: "https://www.gia.edu/gems-gemology/spring-2025-winston-red-diamond",
  giaCheck: "https://www.gia.edu/report-check-landing",
  argyle: "https://mining.com/rio-tinto-closes-argyle-diamond-mine-after-37-years",
  argyle500: "https://business.inquirer.net/311020/not-forever-worlds-biggest-pink-diamond-mine-closes",
  ftc: "https://www.ftc.gov/business-guidance/resources/loupe-advertising-diamond-gemstones-pearls",
  igi: "https://www.igi.org/verify-your-report/",
};

// ── FAQs: shared by the visible section and the FAQPage schema. "nat"/"lab" = where $ amounts link. ──
const FAQS: { q: string; a: string; link?: "nat" | "lab" }[] = [
  { q: "How much does a real pink diamond cost?", a: `Natural pink diamonds in our data sell from ${fmt(NAT.minPrice!)} to ${fmt(NAT.maxPrice!)}. The middle price is ${fmt(NAT.medianPrice!)}, for a typical size of ${NAT.medianCarat} carat. Lab-grown pink diamonds cost far less, with a middle price of ${fmt(LAB.medianPrice!)}.`, link: "nat" },
  { q: "How much is a pink diamond worth?", a: `It depends most on the strength of the pink. A 1 carat natural Fancy Pink sells for about ${fmt(n1.p50)}. Fancy Intense costs about ${multI.toFixed(1)} times that, and Fancy Vivid about ${multV.toFixed(1)} times. A 1 carat lab pink costs about ${fmt(l1.p50)}.`, link: "nat" },
  { q: "How much is a 1 carat pink diamond worth?", a: `About ${fmt(n1.p50)} for a natural Fancy Pink cushion in SI1 clarity. Most sell between ${fmt(n1.p10)} and ${fmt(n1.p90)}. A 1 carat lab-grown Fancy Vivid Pink costs about ${fmt(l1.p50)}.`, link: "nat" },
  { q: "How much is a 2 carat pink diamond worth?", a: `Natural pinks this big are rare. Fewer than 2% of the natural pinks we found were over 1.75 carats, so we don't estimate them. A 2 carat lab-grown pink costs about ${fmt(lab(2).p50)}.`, link: "lab" },
  { q: "What is the pink diamond price per carat?", a: `The middle natural pink in our data costs ${fmt(NAT.medianPerCarat!)} per carat. The middle lab-grown pink costs ${fmt(LAB.medianPerCarat!)} per carat. Natural prices per carat rise fast with size and intensity.`, link: "nat" },
  { q: "Why are pink diamonds so expensive?", a: `Natural pinks are rare. GIA says the richest pinks, Fancy Intense and Fancy Vivid, are the rarest and most valuable. The Argyle mine in Australia supplied about 90% of the world's pinks, and it closed in November 2020.`, link: "nat" },
  { q: "Are pink diamonds less expensive than white diamonds?", a: `No. A 1 carat natural Fancy Pink costs about ${fmt(n1.p50)}. A 1 carat white diamond in G color and VS1 clarity costs about ${fmt(white1)}. That makes the pink about ${pinkVsWhite} times the price.`, link: "nat" },
  { q: "Are pink diamonds rare?", a: `Yes. GIA ranks natural pink to red among the rarest diamond colors. Even at Argyle, the main source, only a tiny share of the diamonds mined were pink.` },
  { q: "Which is rare, pink or blue diamond?", a: `Both are very rare, but blue was harder to find in our scan. We found ${N_NAT} natural pink diamonds for sale and only ${M.natural.counts.blue ?? 0} natural blue ones. Red is rarer than both.` },
  { q: "Why is pink diamond not red?", a: `Pink and red come from the same color cause, linked to strain inside the crystal. Red is the deepest end of that color, and it's far rarer. GIA found red is only about 0.07% of the natural fancy-color diamonds it has graded.` },
  { q: "Does pink diamond still exist?", a: `Yes. Pink diamonds are still sold, but the supply is small. We found ${N_NAT} natural pink diamonds for sale in our latest check, most under half a carat.`, link: "nat" },
  { q: "How many pink diamonds are left?", a: `No one publishes a count. What we know is that Argyle, the source of most pinks, closed in November 2020. In our latest check, ${N_NAT} natural pink diamonds were for sale.` },
  { q: "Can a pink diamond be natural?", a: `Yes. Natural pinks get their color deep in the earth. Lab-grown and treated pinks exist too, so the GIA report must say the color is natural. Check the report number on the GIA website before you pay.` },
  { q: "Are pink diamonds real?", a: `Yes, both natural and lab-grown pink diamonds are real diamonds. The US Federal Trade Commission treats lab-grown diamonds as diamonds. The difference is origin and price, not what the stone is made of.` },
  { q: "Do pink diamonds increase in value?", a: `They have in the past. Rio Tinto said pink diamond values rose about 500% over two decades before Argyle closed. Past gains don't promise future ones, and you sell below retail.` },
  { q: "Is pink diamond a good investment?", a: `Treat it as a stone to wear, not a sure investment. Natural pinks have held value well, but dealers buy below retail and there's no published resale rate. Lab pinks lose most of their value.` },
  { q: "Is pink diamond worth it?", a: `If you love the color, yes. A natural pink is a rare stone that costs many times a white diamond. If you want the look for less, a lab pink costs a few hundred dollars at 1 carat.`, link: "lab" },
  { q: "Why is pink diamond so special?", a: `It's one of the rarest natural colors. Its color comes from strain in the crystal, not from a trace element. Most pinks are also small, so a strong pink over 1 carat is unusual.` },
  { q: "How can I sell my pink diamond?", a: `Start with a GIA report that confirms natural color. Then get offers from fancy-color dealers, auction houses and consignment services. Compare at least three offers, because prices for pinks vary a lot.` },
  { q: "Where can I buy natural pink diamonds?", a: `Buy from a seller that shows a GIA report, HD video and a return policy. Our calculator links to real natural pinks from ${fmt(NAT.minPrice!)}, each with its report details.`, link: "nat" },
  { q: "How much does a pink lab diamond cost?", a: `A 1 carat lab-grown Fancy Vivid Pink costs about ${fmt(l1.p50)}. A 3 carat one costs about ${fmt(lab(3).p50)}. The cheapest lab pink we found was ${fmt(LAB.minPrice!)}.`, link: "lab" },
  { q: "How much is a 4 carat VVS2 lab grown pink diamond?", a: `About ${fmt(lab(4, { clarity: "VVS2" }).p50)} for a cushion in Fancy Vivid Pink. Most sell between ${fmt(lab(4, { clarity: "VVS2" }).p10)} and ${fmt(lab(4, { clarity: "VVS2" }).p90)}. VVS2 costs little more than VS1 in lab pinks.`, link: "lab" },
  { q: "Are lab grown pink diamonds worth it?", a: `For the look, yes. You get a strong pink for about ${(labShare(1) * 100).toFixed(1)}% of the natural price at 1 carat. Expect very little back if you ever sell it.`, link: "lab" },
  { q: "Is it possible to lab grow pink diamonds?", a: `Yes. We found ${N_LAB} lab-grown pink diamonds for sale. Many get their color from treatment after growth, so read the report for how the color was made.` },
  { q: "What is the cheapest lab diamond?", a: `The cheapest lab pink in our data was a ${LAB.cheapest![2]} carat stone at ${fmt(LAB.cheapest![8])}. Small lab diamonds in any color can cost under $100.`, link: "lab" },
  { q: "Are lab diamonds considered fake diamonds?", a: `No. A lab diamond is real diamond, grown in a factory instead of the earth. The FTC says it must be described as lab-grown, but it is still a diamond.` },
  { q: "Do lab diamonds lose their sparkle?", a: `No. Lab diamonds are the same material as mined diamonds, so they keep their sparkle. Clean them often, because oil and dirt dull any diamond.` },
  { q: "Do lab diamonds break easily?", a: `No more than natural ones. Diamond is the hardest natural material, but a hard knock can chip it. That's true for lab and mined diamonds alike.` },
  { q: "What color diamond is the cheapest?", a: `Among natural fancy colors in our data, ${COLOR_LABEL[perCarat[0][0]].toLowerCase()} costs the least per carat, at a middle of ${fmt(perCarat[0][1])}. ${COLOR_LABEL[perCarat[perCarat.length - 1][0]]} and ${COLOR_LABEL[perCarat[perCarat.length - 2][0]].toLowerCase()} cost the most per carat among the natural colors we could price.` },
  { q: "What does Fancy Vivid mean on a pink diamond?", a: `It's the strongest color grade GIA gives a pink. The scale runs from Faint to Fancy Deep, and Fancy Vivid and Fancy Intense are the most valuable. Only ${NAT.intensities!.find(([i]) => i === "Fancy Vivid")?.[1] ?? 0} of the ${N_NAT} natural pinks we found were Fancy Vivid.` },
  { q: "Does clarity matter in a pink diamond?", a: `Less than in a white diamond. Color drives the price, and most natural pinks are SI1 or SI2. In our data, going from SI1 to VS1 adds about ${pct(nat(0.5, { clarity: "VS1" }).p50 / nat(0.5).p50 - 1)}% to a natural pink.`, link: "nat" },
];

const STEPS = [
  { name: "Natural or lab first", text: "Natural pinks cost hundreds of times more than lab pinks of the same size." },
  { name: "Pick the intensity", text: "Use the color grade on the report: Fancy, Fancy Intense or Fancy Vivid." },
  { name: "Pick the hue", text: "Pure pink, or pink with a second color like orangy, brownish or purplish." },
  { name: "Set shape, carat and clarity", text: "Match the stone's report. Clarity moves pink prices far less than color." },
  { name: "Check your quote", text: "Paste the seller's price into the quote checker. Then open the real pinks it suggests." },
];

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    PUBLISHER, AUTHOR,
    { "@type": "WebPage", "@id": `${URL}#page`, url: URL, name: TITLE, description: DESC, isPartOf: { "@type": "WebSite", name: "Diamond Critics", url: "https://diamondcritics.com" },
      primaryImageOfPage: { "@type": "ImageObject", url: FEATURE, width: 1500, height: 1000 }, author: { "@id": AUTHOR["@id"] }, publisher: { "@id": PUBLISHER["@id"] },
      datePublished: "2026-12-15", dateModified: M.newestPriceDate, inLanguage: "en-US", mainEntity: { "@id": `${URL}#tool` } },
    { "@type": "Article", "@id": `${URL}#article`, headline: TITLE, description: DESC, image: FEATURE, author: { "@id": AUTHOR["@id"] }, publisher: { "@id": PUBLISHER["@id"] },
      datePublished: "2026-12-15", dateModified: M.newestPriceDate, mainEntityOfPage: { "@id": `${URL}#page` },
      about: ["Pink diamond", "Pink diamond price", "Pink diamond price per carat", "Lab-grown pink diamond", "Fancy color diamond"] },
    { "@type": "WebApplication", "@id": `${URL}#tool`, name: "Pink Diamond Price Calculator", alternateName: ["Pink Diamond Value Calculator", "Pink Diamond Price Chart"], url: URL,
      description: `Free calculator that prices natural and lab-grown pink diamonds from ${N_ALL} real retail listings.`,
      applicationCategory: "FinanceApplication", operatingSystem: "Web Browser", browserRequirements: "Requires JavaScript", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      featureList: ["Pink diamond price by intensity, hue, shape, carat and clarity", "Natural and lab-grown", "Price per carat", "Intensity price ladder", "Other colors side by side", "Price quote checker", "Real pink diamonds near your pick", "Pink diamond price chart"],
      author: { "@id": AUTHOR["@id"] }, publisher: { "@id": PUBLISHER["@id"] }, image: FEATURE, datePublished: "2026-12-15", dateModified: M.newestPriceDate },
    { "@type": "Dataset", "@id": `${URL}#data`, name: "Pink Diamond Retail Price Snapshot",
      description: `${N_ALL} natural and lab-grown pink diamond retail listings with carat, intensity, hue, clarity, shape, grading lab and price, checked on ${UPDATED}.`,
      creator: { "@id": PUBLISHER["@id"] }, url: URL, temporalCoverage: M.newestPriceDate, isAccessibleForFree: true, license: "https://creativecommons.org/licenses/by/4.0/",
      variableMeasured: ["carat weight", "color intensity", "hue", "clarity", "shape", "grading lab", "price (USD)"] },
    { "@type": "FAQPage", "@id": `${URL}#faq`, mainEntity: FAQS.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    { "@type": "HowTo", "@id": `${URL}#howto`, name: "How to Check a Pink Diamond's Price", totalTime: "PT1M", step: STEPS.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.name, text: s.text, url: `${URL}#calculator` })) },
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://diamondcritics.com" },
      { "@type": "ListItem", position: 2, name: "Calculators", item: "https://diamondcritics.com/calculators" },
      { "@type": "ListItem", position: 3, name: "Colored Diamond Price Calculator", item: `https://diamondcritics.com${HUB}` },
      { "@type": "ListItem", position: 4, name: "Pink Diamond Price Calculator", item: URL },
    ] },
  ],
};

export default function PinkDiamondPriceCalculatorPage() {
  const vivid03 = ex("Natural", "Fancy Vivid:0.3");
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <Hero
        crumbs={[{ name: "Home", href: "/" }, { name: "Calculators", href: "/calculators" }, { name: "Colored Diamond Price Calculator", href: HUB }, { name: "Pink Diamond Price Calculator" }]}
        kicker={`${N_ALL} real pink diamonds · Updated ${UPDATED}`}
        h1="Pink Diamond Price Calculator"
        hook={HOOK}
        intro={<>Our pink diamond price calculator shows the fair pink diamond price for any size, intensity and hue. It prices natural and lab-grown pinks, then shows real stones near your pick.</>}
      />

      <div style={{ background: "#f6f4ef" }}>
        <ColoredDiamondCalculator fixedColor="pink" defaultKind="natural" start={{ natural: { clarity: "SI1", modifier: "" }, lab: { modifier: "" } }} />
      </div>

      <div style={{ background: "#fff", padding: "3.5rem 0 5rem" }}>
        <div style={prose}>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/pink-diamond-price-calculator.jpg" alt="Pink diamond price calculator showing natural and lab pink diamond prices by carat" width={1500} height={1000} loading="lazy" style={{ width: "100%", height: "auto", display: "block", marginBottom: "2.5rem" }} />

          <Summary
            items={[
              <><strong>Natural pink is a luxury.</strong> A 1 ct Fancy Pink sells for about <EN v={n1.p50} b={n1} />. That&apos;s about {pinkVsWhite} times a white diamond.</>,
              <><strong>Intensity is the price.</strong> Fancy Intense costs {multI.toFixed(1)}× Fancy. Fancy Vivid costs {multV.toFixed(1)}×.</>,
              <><strong>A second color cuts the price.</strong> &ldquo;Brownish pink&rdquo; costs about {pct(brownish)}% less than pure pink.</>,
              <><strong>Lab pink costs pocket change by comparison.</strong> A 1 ct lab Fancy Vivid Pink costs about <EL v={l1.p50} b={l1} />, or {(labShare(1) * 100).toFixed(1)}% of natural.</>,
              <>→ Best value natural pick: {S(ex("Natural", "Fancy:0.5"))}. Best lab pick: {S(ex("Lab", "Fancy Vivid:2"))}.</>,
            ]}
            priority={<>Priority: decide natural or lab first. Then buy the strongest pink you can afford, before size or clarity.</>}
          />

          <Table
            head={["Quick pick", "Real pink diamond", "What this means"]}
            rows={[
              ["Entry natural", S(ex("Natural", "Fancy:0.3")), "A real natural pink for a ring accent or a small solitaire."],
              ["Best value natural", S(ex("Natural", "Fancy:0.5")), "Half a carat of natural pink, the size most pinks come in."],
              ["Rare color", S(vivid03 ?? ex("Natural", "Fancy Intense:0.5")), "The strongest pink grade. Few are ever for sale."],
              ["Best value lab", S(ex("Lab", "Fancy Vivid:2")), "A big, strong pink for a few hundred dollars."],
            ]}
          />
          <p style={pStyle}><strong>Verdict:</strong> Natural pinks are priced by color strength first. If you want size and a vivid pink on a normal budget, lab-grown is the only real option.</p>
          <p style={pStyle}>
            New to colored diamonds? Start with our <Link href={HUB} style={gold}>colored diamond price calculator</Link> to compare every color. For pink&apos;s deeper relatives, see the <Link href="/red-diamond-price-calculator" style={gold}>red</Link> and <Link href="/purple-diamond-price-calculator" style={gold}>purple</Link> diamond price calculators.
          </p>

          <h2 style={h2Style}>Pink Diamond Price Per Carat</h2>
          <p style={pStyle}>
            Short answer: a natural pink costs tens of thousands of dollars per carat. A lab pink costs a few hundred.
          </p>
          <p style={pStyle}>
            These are middle prices for a cushion, the most common pink shape. They come from our scan of {N_ALL} pink diamonds.
          </p>
          <Table
            head={["Carat", "Natural Fancy Pink", "Per carat", "Lab Fancy Vivid Pink", "Real natural example", "What this means"]}
            rows={[0.3, 0.5, 0.75, 1, 1.5].map((ct) => {
              const b = nat(ct), lb = lab(Math.max(ct, 0.4));
              return [`${ct} ct`, <EN key="a" v={b.p50} b={b} />, <EN key="b" v={b.p50 / ct} b={b} />, ct >= 0.4 ? <EL key="c" v={lb.p50} b={lb} /> : <span key="c" style={{ color: "#999" }}>Not sold this small</span>, S(ex("Natural", `Fancy:${ct}`), true),
                ct <= 0.3 ? "Most natural pinks are this small." : ct <= 0.5 ? "The sweet spot for a natural pink ring." : ct <= 0.75 ? "Per-carat price climbs fast here." : ct <= 1 ? "A 1 carat natural pink is a true rarity." : "Very few exist. Expect long searches."];
            })}
          />
          <p style={pStyle}><strong>Verdict:</strong> The 1 carat pink diamond price for a natural Fancy Pink is about <EN v={n1.p50} b={n1} />.</p>
          <p style={pStyle}>Natural pink gets pricier per carat as it grows. A 1 ct costs about <EN v={n1.p50 / 1} b={n1} /> per carat, while a 0.3 ct costs about <EN v={nat(0.3).p50 / 0.3} b={nat(0.3)} />. Lab pink stays cheap at every size.</p>
          <Quote>When I show clients a natural pink, I start with half a carat. That size gives a visible pink without the 1 carat price jump.</Quote>
          <p style={pStyle}>→ Pick: {S(ex("Natural", "Fancy Intense:0.5"))}.</p>

          <h2 style={h2Style}>The Intensity Multiplier: Why Vivid Costs {multV.toFixed(1)}× Fancy</h2>
          <p style={pStyle}>
            The strength of the pink sets the price more than anything else. GIA grades pink from Faint to Fancy Deep. The <Ext href={SRC.giaPink}>GIA pink guide</Ext> says Fancy Intense and Fancy Vivid are the rarest and most valuable.
          </p>
          <p style={pStyle}>
            We call this the Intensity Multiplier. Each step up multiplies the price, it doesn&apos;t just add to it. Our data shows it clearly at every size.
          </p>
          <Table
            head={["1 ct natural pink, SI1", "Middle price", "vs Fancy", "Natural pinks we found", "What this means"]}
            rows={(["Fancy", "Fancy Intense", "Fancy Vivid"] as const).map((it) => {
              const b = nat(1, { intensity: it });
              return [it, <EN key="a" v={b.p50} b={b} />, `${(b.p50 / n1.p50).toFixed(1)}×`, String(NAT.intensities!.find(([i]) => i === it)?.[1] ?? 0),
                it === "Fancy" ? "Soft pink. The most common grade and the best value." : it === "Fancy Intense" ? "Clearly pink in any light. A big step up in price." : "The richest pink. Very few for sale, so prices vary widely."];
            })}
          />
          <p style={pStyle}><strong>Verdict:</strong> If budget matters, Fancy Pink gives you a real natural pink for the least money. Fancy Vivid is rare. Only {NAT.intensities!.find(([i]) => i === "Fancy Vivid")?.[1] ?? 0} were for sale, so treat our Vivid estimate as a rough guide.</p>
          <p style={pStyle}>
            Lab pinks are different. Almost every lab pink is Fancy Vivid, and intensity barely moves the lab price. See how color grades work in our <Link href="/diamond-color-scale" style={gold}>diamond color scale guide</Link>.
          </p>

          <h2 style={h2Style}>The Brownish Discount: How a Second Color Changes the Price</h2>
          <p style={pStyle}>
            Many pinks have a second color in their name, like &ldquo;Brownish Pink&rdquo; or &ldquo;Purplish Pink&rdquo;. That second color changes the price a lot. Brown pulls it down most.
          </p>
          <p style={pStyle}>
            We call this the Brownish Discount. In our data, a brownish pink costs about {pct(brownish)}% less than a pure pink. That&apos;s at the same size and grade.
          </p>
          <Table
            head={["0.5 ct natural Fancy, SI1", "Middle price", "vs pure pink", "What this means"]}
            rows={[["Pure pink", ""], ["Purplish pink", "Purplish"], ["Orangy pink", "Orangy"], ["Brownish pink", "Brownish"]].map(([name, w]) => {
              const b = nat(0.5, { modifier: w });
              const d = w ? mod(w) : 0;
              return [name, <EN key="a" v={b.p50} b={b} />, w ? `${d >= 0 ? "+" : "−"}${pct(d)}%` : "Base",
                !w ? "The classic look most people picture." : w === "Purplish" ? "A cooler pink. Often priced at or above pure pink." : w === "Orangy" ? "A warmer, peachy pink. Priced close to pure pink." : "Warmer and duller. The biggest saving."];
            })}
          />
          <p style={pStyle}><strong>Verdict:</strong> A brownish pink is the cheapest way into natural pink. Compare photos side by side, since some look lovely set in rose gold. Purplish pinks ({purplish >= 0 ? "+" : "−"}{pct(purplish)}%) and orangy pinks ({orangy >= 0 ? "+" : "−"}{pct(orangy)}%) sit close to pure pink.</p>
          <p style={pStyle}>→ Pick: {S(ex("Natural", "Fancy:0.3"))}.</p>

          <h2 style={h2Style}>Natural Pink Diamond Price vs Lab-Grown</h2>
          <p style={pStyle}>
            A lab pink costs a tiny share of a natural one. At 1 carat, you pay about {(labShare(1) * 100).toFixed(1)}% of the natural price. Both are real diamonds, and the report tells you which one you have.
          </p>
          <Table
            head={["Carat", "Natural Fancy Pink", "Lab Fancy Vivid Pink", "Lab as % of natural", "What this means"]}
            rows={[0.5, 1, 1.5].map((ct) => [`${ct} ct`, <EN key="a" v={nat(ct).p50} b={nat(ct)} />, <EL key="b" v={lab(ct).p50} b={lab(ct)} />, `${(labShare(ct) * 100).toFixed(2)}%`,
              ct === 0.5 ? "Even small natural pinks cost thousands." : ct === 1 ? "The gap is huge at 1 carat." : "Natural pinks this size are very rare."])}
          />
          <p style={pStyle}><strong>Verdict:</strong> Buy natural if rarity and long-term value matter to you. Buy lab if you want a strong pink color at a normal ring budget. Our <Link href="/blue-nile-lab-grown-vs-natural-price" style={gold}>lab vs natural price guide</Link> covers the trade-off for white diamonds too.</p>
          <Quote>I&apos;ve put a natural 0.3 carat pink next to a 2 carat lab pink. Most people pick the lab stone for the color, then ask about resale. That&apos;s the honest trade-off.</Quote>

          <h2 style={h2Style}>Lab Grown Pink Diamond Price: 1 to 6 Carats</h2>
          <p style={pStyle}>
            Lab pinks come big. Half the lab pinks we found were over {LAB.medianCarat} carats. Here&apos;s what a Fancy Vivid Pink cushion in VS1 costs at each size.
          </p>
          <Table
            head={["Carat", "Lab price", "Most sell for", "Real lab example", "What this means"]}
            rows={[1, 2, 3, 4, 5, 6].map((ct) => {
              const b = lab(ct);
              return [`${ct} ct`, <EL key="a" v={b.p50} b={b} />, `${fmt(b.p10)}–${fmt(b.p90)}`, S(ex("Lab", `Fancy Vivid:${ct}`) ?? ex("Lab", `Fancy Intense:${ct}`)),
                ct <= 1 ? "A pink accent or a small solitaire." : ct <= 2 ? "The most popular size for a pink ring." : ct <= 3 ? "A bold pink center stone." : "A statement stone for the price of a small natural pink."];
            })}
          />
          <p style={pStyle}><strong>Verdict:</strong> Lab pink prices rise gently with size. A 4 carat VVS2 costs about <EL v={lab(4, { clarity: "VVS2" }).p50} b={lab(4, { clarity: "VVS2" })} />, barely more than VS1. Spend on size and shape, not clarity.</p>
          <p style={pStyle}>
            Want a white lab diamond instead? Our <Link href="/lab-diamond-price-calculator" style={gold}>lab diamond price calculator</Link> prices those by color and clarity.
          </p>

          <h2 style={h2Style}>Does Clarity or Shape Change a Pink Diamond&apos;s Price?</h2>
          <p style={pStyle}>
            A little, but far less than color. Most natural pinks are SI1 or SI2, and the pink color hides small flaws. Some pinks come with a &ldquo;color-only&rdquo; report that skips clarity and costs less.
          </p>
          <Table
            head={["0.5 ct natural Fancy Pink", "Middle price", "What this means"]}
            rows={[["VVS2", "VVS2"], ["VS1", "VS1"], ["SI1", "SI1"], ["SI2", "SI2"], ["Color-only report", "CO"]].map(([name, c]) => {
              const b = nat(0.5, { clarity: c });
              return [name, <EN key="a" v={b.p50} b={b} />, c === "VVS2" ? "Very clean. You pay extra for what you can't see." : c === "VS1" ? "Clean to the eye. A safe choice." : c === "SI1" ? "Our reference. The most common grade with SI2." : c === "SI2" ? "Check the photo for visible marks." : "No clarity grade. Ask for a video before you buy."];
            })}
          />
          <p style={pStyle}><strong>Verdict:</strong> Buy SI1 or VS2 in a natural pink and put the savings into color. Shape matters a little too. In our data, round pinks cost the most for their size, and heart and radiant cost the least.</p>
          <p style={pStyle}>Compare the shapes in our <Link href="/diamond-shapes-guide" style={gold}>diamond shapes guide</Link>.</p>

          <h2 style={h2Style}>Why Natural Pink Diamonds Are So Rare</h2>
          <p style={pStyle}>
            Pink color comes from strain inside the crystal, not from a trace element. <Ext href={SRC.giaGG}>GIA research</Ext> links it to the stone being squeezed deep in the earth. That&apos;s rare, so pinks are rare.
          </p>
          <p style={pStyle}>
            The main source is gone. The Argyle mine in Australia supplied about 90% of the world&apos;s pink diamonds. <Ext href={SRC.argyle}>Rio Tinto closed it</Ext> in November 2020 after 37 years.
          </p>
          <p style={pStyle}>
            Pinks are still sold, but supply is thin. In our latest check, {N_NAT} natural pinks were for sale, and half were under {NAT.medianCarat} carats.
          </p>

          <h2 style={h2Style}>Pros and Cons of Buying a Pink Diamond</h2>
          <h3 style={h3Style}>Pros</h3>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            <li>Natural pinks are among the rarest diamond colors.</li>
            <li>Rio Tinto said pink values rose about 500% over two decades (<Ext href={SRC.argyle500}>reported here</Ext>).</li>
            <li>Lab pinks give you a vivid color for a few hundred dollars.</li>
            <li>Clarity matters less, so you can save on SI grades.</li>
          </ul>
          <h3 style={h3Style}>Cons</h3>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            <li>Natural pinks cost many times a white diamond of the same size.</li>
            <li>Big natural pinks are hard to find. Most are under half a carat.</li>
            <li>There&apos;s no published resale rate for colored diamonds. Dealers buy below retail.</li>
            <li>Lab pinks lose most of their value once bought.</li>
          </ul>

          <h2 style={h2Style}>How to Buy a Pink Diamond: 5 Steps</h2>
          <ol style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            {STEPS.map((s) => <li key={s.name} style={{ marginBottom: "0.5rem" }}><strong>{s.name}.</strong> {s.text}</li>)}
          </ol>
          <p style={pStyle}>
            Always check the report. Look up a GIA number on <Ext href={SRC.giaCheck}>GIA Report Check</Ext> and an IGI number on the <Ext href={SRC.igi}>IGI website</Ext>. Make sure a natural pink&apos;s report says the color is natural.
          </p>
          <Quote>When I grade a pink, I look at it next to a white diamond first. A soft pink can vanish under store lights, so I always check it in daylight too.</Quote>

          <h2 style={h2Style}>Recent Update — {UPDATED}</h2>
          <p style={pStyle}>
            We checked {N_ALL} pink diamonds this month: {N_NAT} natural and {N_LAB} lab-grown. We rebuilt the price model from that scan. On pinks held out of the model, the typical miss was {accNat ? Math.round(accNat.medianError * 100) : "—"}% for natural and {accLab ? Math.round(accLab.medianError * 100) : "—"}% for lab-grown.
          </p>

          <h2 style={h2Style}>Frequently Asked Questions</h2>
          {FAQS.map((f) => (
            <div key={f.q}>
              <h3 style={h3Style}>{f.q}</h3>
              {chunks(f.a).map((c, i) => <p key={i} style={pStyle}>{f.link ? <Linked text={c} url={f.link === "lab" ? labUrl : natUrl} /> : c}</p>)}
            </div>
          ))}

          <h2 style={h2Style}>Expert Summary</h2>
          <p style={pStyle}>
            <Link href="/about-farzana" style={gold}>Farzana Hasan, diamond expert</Link>, checked every price on this page against the live listings. Her advice is simple. Pick natural or lab first, then buy the strongest pink you can afford.
          </p>
          <p style={pStyle}>
            For natural, a half-carat Fancy Pink at about <EN v={nat(0.5).p50} b={nat(0.5)} /> is the value point. For lab, a 2 carat Fancy Vivid Pink at about <EL v={lab(2).p50} b={lab(2)} /> gives the most color for the money.
          </p>

          <h2 style={h2Style}>Best For</h2>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            <li><strong>Rarity first:</strong> a natural Fancy Intense Pink near half a carat, like {S(ex("Natural", "Fancy Intense:0.5"), false)}.</li>
            <li><strong>Tight natural budget:</strong> a brownish or small Fancy Pink, like {S(ex("Natural", "Fancy:0.3"), false)}.</li>
            <li><strong>Big color, small budget:</strong> a 2 to 3 carat lab Fancy Vivid Pink, like {S(ex("Lab", "Fancy Vivid:3"), false)}.</li>
            <li><strong>Pink, but not a diamond:</strong> a pink sapphire. Price one in our <Link href="/sapphire-value-calculator" style={gold}>sapphire value calculator</Link>.</li>
          </ul>

          <h2 style={h2Style}>See Also</h2>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            <li><Link href={HUB} style={gold}>Colored Diamond Price Calculator</Link> — every color side by side</li>
            {(["red", "purple", "blue", "yellow", "green", "orange", "brown"] as const).map((c) => <li key={c}><Link href={`/${c}-diamond-price-calculator`} style={gold}>{COLOR_LABEL[c]} Diamond Price Calculator</Link></li>)}
            <li><Link href="/pink-cushion-cut-diamond" style={gold}>Pink Cushion Cut Diamond</Link> — the most common pink shape</li>
            <li><Link href="/pink-pear-diamond-ring" style={gold}>Pear Shaped Pink Diamond Ring</Link></li>
            <li><Link href="/lab-diamond-price-calculator" style={gold}>Lab Diamond Price Calculator</Link></li>
            <li><Link href="/diamond-price-calculator" style={gold}>Diamond Price Calculator</Link> — white natural and lab diamonds</li>
            <li><Link href="/diamond-resale-value-calculator" style={gold}>Diamond Resale Value Calculator</Link></li>
            <li><Link href="/sapphire-value-calculator" style={gold}>Sapphire Value Calculator</Link> — pink sapphires too</li>
            <li><Link href="/diamond-color-scale" style={gold}>Diamond Color Scale</Link></li>
            <li><Link href="/diamond-shapes-guide" style={gold}>Diamond Shapes Guide</Link></li>
            <li><Link href="/calculators" style={gold}>All Calculators</Link></li>
          </ul>
          <p style={{ ...pStyle, fontSize: "0.85rem", color: "#777" }}>
            Prices are retail asking prices for loose stones from certified inventory we checked on {UPDATED}. They are a guide, not an appraisal. Links to stones are affiliate links, at no extra cost to you.
          </p>
          <p style={{ ...pStyle, fontSize: "0.85rem", color: "#777" }}>
            Compare a white diamond: a 1 ct G-VS1 cushion costs about <a href={blueNileSearchUrl({ origin: "natural", shape: "cushion", carat: 1, color: "G", clarity: "VS1" })} {...aff}>{fmt(white1)}</a>.
          </p>
        </div>
      </div>
    </>
  );
}
