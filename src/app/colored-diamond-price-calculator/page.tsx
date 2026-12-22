import type { Metadata } from "next";
import Link from "next/link";
import ColoredDiamondCalculator from "@/components/ColoredDiamondCalculator";
import { kit, CM, fmt, UPDATED, metaFor, h2Style, h3Style, pStyle, gold, Quote, Table, Ext, Summary, type FAQ } from "@/components/ColoredKit";
import { prose, chunks, Hero, AUTHOR, PUBLISHER } from "@/components/CalcPageParts";
import { coloredSearchUrl, coloredStoneUrl, COLORED_PAGES, type ColorKey, type ColoredRow } from "@/lib/coloredModel";
import grayRows from "../../../data-private/colored-stones-gray.json";

const SLUG = "colored-diamond-price-calculator";
const URL = `https://diamondcritics.com/${SLUG}`;
const FEATURE = `https://diamondcritics.com/images/${SLUG}.jpg`;
const ALL: ColorKey[] = ["red", "blue", "pink", "purple", "green", "orange", "gray", "yellow", "brown"];
const KITS = Object.fromEntries(ALL.map((c) => [c, kit(c)])) as Record<ColorKey, ReturnType<typeof kit>>;
const TOTAL = CM.total.toLocaleString("en-US");
const nNat = CM.natural.n.toLocaleString("en-US"), nLab = CM.lab.n.toLocaleString("en-US");
const priced = ALL.filter((c) => KITS[c].hasNat).map((c) => ({ c, p: KITS[c].nat(1).p50 })).sort((a, b) => b.p - a.p);
const labPriced = ALL.filter((c) => KITS[c].hasLab).map((c) => ({ c, p: KITS[c].lab(1).p50 })).sort((a, b) => b.p - a.p);
const cheapNat = priced[priced.length - 1], topNat = priced[0];
// Natural median price per carat, priciest first (retail colors with enough stones)
const PPC = ALL.filter((c) => KITS[c].hasNat).map((c) => ({ c, v: KITS[c].NAT.medianPerCarat ?? 0 })).sort((a, b) => b.v - a.v);
const labLo = labPriced[labPriced.length - 1], labHi = labPriced[0];
const G = KITS.gray;
// Gray: too few natural stones for an honest estimate, so we show the real ones.
const GRAYS = (grayRows as unknown as ColoredRow[]).filter((r) => r[1] === 0).sort((a, b) => a[2] - b[2]);
const grayPpc = GRAYS.map((r) => r[8] / r[2]).sort((a, b) => a - b);
const grayMedPpc = grayPpc[Math.floor(grayPpc.length / 2)];
const grayStone = (r: ColoredRow) => <a href={coloredStoneUrl(r[10])} target="_blank" rel="sponsored noopener noreferrer" style={gold}>{fmt(r[8])}</a>;
const name = (c: ColorKey) => KITS[c].L;
const pageLink = (c: ColorKey, text?: string) => COLORED_PAGES[c] ? <Link href={COLORED_PAGES[c]!} style={gold}>{text ?? `${name(c)}`}</Link> : <>{text ?? name(c)}</>;
const NL = ({ c, v }: { c: ColorKey; v: number }) => <a href={coloredSearchUrl(c, "natural")} target="_blank" rel="sponsored noopener noreferrer" style={gold}>{fmt(v)}</a>;
const LL = ({ c, v }: { c: ColorKey; v: number }) => <a href={coloredSearchUrl(c, "lab")} target="_blank" rel="sponsored noopener noreferrer" style={gold}>{fmt(v)}</a>;
const SRC = {
  giaFactors: "https://www.gia.edu/fancy-color-diamond-quality-factor",
  giaRed: "https://www.gia.edu/gems-gemology/spring-2025-winston-red-diamond",
  giaYellow: "https://4cs.gia.edu/en-us/blog/yearning-yellow-diamonds/",
  giaBlue: "https://www.gia.edu/gems-gemology/summer-2018-natural-color-blue-gray-violet-diamonds-allure-of-the-deep",
};

const TITLE = `Colored Diamond Price Calculator: ${ALL.length} Colors, Cheapest to Rarest`;
const HOOK = TITLE.split(": ").slice(1).join(": ");
const DESC = `Free colored diamond price calculator. Compare natural and lab colored diamond prices for 9 colors by intensity and size, from ${TOTAL} real listings.`;
export const metadata: Metadata = metaFor(SLUG, TITLE, DESC, "Colored");

const FAQS: FAQ[] = [
  { q: "How much is a colored diamond worth?", a: `It depends most on the color. At 1 carat, natural ${name(cheapNat.c).toLowerCase()} costs about ${fmt(cheapNat.p)} and natural ${name(topNat.c).toLowerCase()} about ${fmt(topNat.p)}. Lab colored diamonds cost ${fmt(labLo.p)} to ${fmt(labHi.p)} at 1 carat.` },
  { q: "Are colored diamonds more expensive?", a: `Natural colored diamonds in strong colors usually cost more than white ones. Brown and soft yellow can cost less. In lab-grown, pink, blue, green, orange and brown cost about the same as white. Red, yellow and purple cost more.` },
  { q: "Is colored diamond more expensive than white?", a: `Often, but not always. A 1 carat natural brown costs about ${fmt(KITS.brown.nat(1).p50)}. A 1 carat natural pink costs about ${fmt(KITS.pink.nat(1).p50)}. A white 1 carat diamond sits between them.` },
  { q: "Which color diamond is costly?", a: `Natural red is the costliest, then blue. Both sell mostly at auction, for over a million dollars per carat. In stores, ${PPC.slice(0, 2).map((x) => name(x.c).toLowerCase()).join(" and ")} cost the most per carat.` },
  { q: "What is the cheapest color diamond?", a: `Brown. It had the lowest price per carat of any natural color in our data. Lab colored diamonds of every color are cheaper still.` },
  { q: "What is the rarest color of diamond?", a: `Red. GIA found pure Fancy Red is about 0.04% of the natural fancy-color diamonds it has graded. We found no natural reds for sale.` },
  { q: "What are the top 10 most expensive diamond colors?", a: `By price per carat, natural red tops the list, then blue. In our retail data, ${PPC.map((x) => name(x.c).toLowerCase()).join(", ")} follow in that order. Black and white fancy colors are usually cheaper.` },
  { q: "What are fancy color diamonds?", a: `Diamonds with strong natural color, like pink, blue or yellow. GIA calls them fancy color when the color goes beyond the normal white scale.` },
  { q: "What does fancy color diamond mean?", a: `It means the diamond's color is strong enough to grade on GIA's fancy scale. That scale uses grades like Fancy, Fancy Intense and Fancy Vivid.` },
  { q: "What is fancy color?", a: `It's GIA's term for diamonds with real color. Fancy color stones are graded by hue, tone and saturation, not on the D to Z scale.` },
  { q: "Which color grade diamond is the most expensive?", a: `In fancy colors, Fancy Vivid usually costs the most. In white diamonds, D color costs the most.` },
  { q: "Are fancy colored diamonds more expensive?", a: `Natural ones usually are, at the same size. A stronger color adds a lot. In our data, Fancy Vivid yellow costs about ${(KITS.yellow.nat(1, { intensity: "Fancy Vivid" }).p50 / KITS.yellow.nat(1, { intensity: "Fancy" }).p50).toFixed(1)} times Fancy yellow.` },
  { q: "Are colored diamonds real?", a: `Yes. Natural and lab colored diamonds are both real diamonds. Some colored stones are treated, so the report must say how the color formed.` },
  { q: "What are colored diamonds called?", a: `Fancy color diamonds. Sellers also use names like canary for yellow, chocolate or champagne for brown.` },
  { q: "Where can I buy natural colored diamonds?", a: `From sellers that show a GIA report and HD video. Our calculator links to ${nNat} natural colored diamonds we found for sale.` },
  { q: "Are colored lab grown diamonds more expensive?", a: `It depends on the color. A 1 carat lab colored diamond costs ${fmt(labLo.p)} to ${fmt(labHi.p)} in our data. Pink, blue and green cost about the same as white lab diamonds. Red and purple cost about three times as much.` },
  { q: "How much is a 1 carat colored diamond?", a: `Natural: about ${fmt(cheapNat.p)} for brown up to about ${fmt(topNat.p)} for ${name(topNat.c).toLowerCase()}, at the most common grade. Lab: ${fmt(labLo.p)} to ${fmt(labHi.p)}.` },
  { q: "Is VS1 or VS2 more expensive?", a: `VS1 costs a little more, since it's one step cleaner. In colored diamonds, the gap is small, and color matters far more.` },
  { q: "Are grey diamonds more expensive?", a: `Usually not. The middle natural gray we found cost about ${fmt(grayMedPpc)} per carat. That's far less than pink or purple.` },
  { q: "How much does a gray diamond cost?", a: `The ${GRAYS.length} natural grays we found sold from ${fmt(Math.min(...GRAYS.map((r) => r[8])))} to ${fmt(Math.max(...GRAYS.map((r) => r[8])))}. Bluish and violet grays cost the most.` },
  { q: "How rare is a gray diamond?", a: `Fairly rare at retail. We found only ${G.NAT.n} natural grays for sale. Some grays get their color from the same element as blue diamonds.` },
  { q: "What is a grey diamond called?", a: `GIA calls it a Fancy Gray. Some sellers call them salt and pepper, though that usually means a stone full of dark inclusions.` },
  { q: "Are black diamonds real?", a: `Yes. Natural black diamonds exist, and many sold today are treated. They are opaque, so they look very different from other fancy colors.` },
  { q: "How do you spot a fake colored diamond?", a: `Ask for a GIA or IGI report and check the number on the lab's website. A natural colored diamond's report should say natural color.` },
  { q: "What is the colored diamond price per carat?", a: `It runs from about ${fmt(KITS.brown.nat(1).p50)} per carat for natural brown at 1 carat to millions for natural red. Lab colors cost about ${fmt(labLo.p)} to ${fmt(labHi.p)} per carat at 1 carat.` },
  { q: "Is a colored diamond a good investment?", a: `Treat it as jewelry first. Rare natural colors have held value well, but you sell below retail and no resale rate is published. Lab colored diamonds lose most of their value.` },
  { q: "Do colored diamonds fade?", a: `No. Natural and lab diamond colors are stable for life. A few treated stones can change with high heat, like during a repair. Tell your jeweler before any work.` },
  { q: "What is the 2 rarest diamond color?", a: `After red, blue is often called the next rarest. In our retail scan, we found only ${CM.natural.counts.blue} natural blues for sale.` },
];

const STEPS = [
  { name: "Pick the color", text: "Red, blue, pink, purple, green, orange, gray, yellow or brown." },
  { name: "Then natural or lab", text: "Natural prices vary hugely by color. Lab prices stay low for every color." },
  { name: "Set intensity and hue", text: "Use the grade on the report, like Fancy Intense, and any second color." },
  { name: "Set shape, carat and clarity", text: "Match the report. Clarity matters less than color in fancy colors." },
  { name: "Check your quote", text: "Paste any quote into the checker and compare it with real stones of that color." },
];

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    PUBLISHER, AUTHOR,
    { "@type": "WebPage", "@id": `${URL}#page`, url: URL, name: TITLE, description: DESC, isPartOf: { "@type": "WebSite", name: "Diamond Critics", url: "https://diamondcritics.com" },
      primaryImageOfPage: { "@type": "ImageObject", url: FEATURE, width: 1500, height: 1000 }, author: { "@id": AUTHOR["@id"] }, publisher: { "@id": PUBLISHER["@id"] },
      datePublished: "2026-12-15", dateModified: CM.newestPriceDate, inLanguage: "en-US", mainEntity: { "@id": `${URL}#tool` },
      hasPart: Object.values(COLORED_PAGES).map((p) => ({ "@type": "WebPage", url: `https://diamondcritics.com${p}` })) },
    { "@type": "Article", "@id": `${URL}#article`, headline: TITLE, description: DESC, image: FEATURE, author: { "@id": AUTHOR["@id"] }, publisher: { "@id": PUBLISHER["@id"] },
      datePublished: "2026-12-15", dateModified: CM.newestPriceDate, mainEntityOfPage: { "@id": `${URL}#page` },
      about: ["Colored diamond", "Fancy color diamond", "Colored diamond price", "Colored diamond price chart", "Lab-grown colored diamond"] },
    { "@type": "WebApplication", "@id": `${URL}#tool`, name: "Colored Diamond Price Calculator", alternateName: ["Fancy Color Diamond Price Calculator", "Colored Diamond Price Chart"], url: URL,
      description: `Free calculator that prices natural and lab-grown colored diamonds in 9 colors from ${TOTAL} real retail listings.`,
      applicationCategory: "FinanceApplication", operatingSystem: "Web Browser", browserRequirements: "Requires JavaScript", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      featureList: ["9 colors, natural and lab-grown", "Price by intensity, hue, shape, carat and clarity", "Price per carat", "Every color side by side", "Price quote checker", "Real colored diamonds near your pick"],
      author: { "@id": AUTHOR["@id"] }, publisher: { "@id": PUBLISHER["@id"] }, image: FEATURE, datePublished: "2026-12-15", dateModified: CM.newestPriceDate },
    { "@type": "Dataset", "@id": `${URL}#data`, name: "Colored Diamond Retail Price Snapshot",
      description: `${TOTAL} natural and lab-grown colored diamond retail listings in 9 colors, with carat, intensity, hue, clarity, shape, grading lab and price, checked on ${UPDATED}.`,
      creator: { "@id": PUBLISHER["@id"] }, url: URL, temporalCoverage: CM.newestPriceDate, isAccessibleForFree: true, license: "https://creativecommons.org/licenses/by/4.0/",
      variableMeasured: ["color", "carat weight", "color intensity", "hue", "clarity", "shape", "grading lab", "price (USD)"] },
    { "@type": "FAQPage", "@id": `${URL}#faq`, mainEntity: FAQS.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    { "@type": "HowTo", "@id": `${URL}#howto`, name: "How to Check a Colored Diamond's Price", totalTime: "PT1M", step: STEPS.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.name, text: s.text, url: `${URL}#calculator` })) },
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://diamondcritics.com" },
      { "@type": "ListItem", position: 2, name: "Calculators", item: "https://diamondcritics.com/calculators" },
      { "@type": "ListItem", position: 3, name: "Colored Diamond Price Calculator", item: URL },
    ] },
  ],
};

export default function ColoredDiamondPriceCalculatorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Hero
        crumbs={[{ name: "Home", href: "/" }, { name: "Calculators", href: "/calculators" }, { name: "Colored Diamond Price Calculator" }]}
        kicker={`${TOTAL} real colored diamonds · Updated ${UPDATED}`} h1="Colored Diamond Price Calculator" hook={HOOK}
        intro={<>Our colored diamond price calculator prices natural and lab-grown fancy color diamonds in {ALL.length} colors. Pick a color, intensity and size, then compare real stones.</>}
      />
      <div style={{ background: "#f6f4ef" }}>
        <ColoredDiamondCalculator defaultKind="natural" />
      </div>
      <div style={{ background: "#fff", padding: "3.5rem 0 5rem" }}>
        <div style={prose}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/images/${SLUG}.jpg`} alt="Colored diamond price calculator comparing natural and lab colored diamond prices" width={1500} height={1000} loading="lazy" style={{ width: "100%", height: "auto", display: "block", marginBottom: "2.5rem" }} />

          <Summary
            items={[
              <><strong>Color sets the price.</strong> At 1 ct, natural {name(cheapNat.c).toLowerCase()} costs about <NL c={cheapNat.c} v={cheapNat.p} />. Natural {name(topNat.c).toLowerCase()} costs about <NL c={topNat.c} v={topNat.p} />.</>,
              <><strong>Red and blue are auction stones.</strong> We found no natural reds and only {CM.natural.counts.blue} natural blues for sale.</>,
              <><strong>Lab colors are cheap.</strong> Every lab color costs <LL c={labLo.c} v={labLo.p} /> to <LL c={labHi.c} v={labHi.p} /> at 1 ct.</>,
              <><strong>Intensity multiplies the price.</strong> In natural stones, Fancy Vivid can cost several times Fancy.</>,
              <>→ Best value natural: {KITS.yellow.S(KITS.yellow.ex("natural", "Fancy Intense:1"))}. Best value lab: {KITS.pink.S(KITS.pink.ex("lab", "Fancy Vivid:2"))}.</>,
            ]}
            priority={<>Priority: pick your color first, then natural or lab. Those two choices decide most of the price.</>}
          />

          <h2 style={h2Style}>Colored Diamond Price Chart: Every Color at 1 Carat</h2>
          <p style={pStyle}>
            Short answer: colored diamond prices range from about {fmt(PPC[PPC.length - 1].v)} to millions per carat, depending on color. This colored diamond price chart shows the middle price at 1 carat, at each color&apos;s most common grade.
          </p>
          <Table
            head={["Color", "Natural, 1 ct", "Lab-grown, 1 ct", "For sale (natural / lab)", "What this means"]}
            rows={ALL.map((c) => {
              const k = KITS[c];
              return [pageLink(c), k.hasNat ? <NL key="n" c={c} v={k.nat(1).p50} /> : (c === "red" ? "Auction only" : c === "blue" ? "See blue page" : "Real stones below"), k.hasLab ? <LL key="l" c={c} v={k.lab(1).p50} /> : "None for sale", `${k.NAT.n ?? 0} / ${k.LAB.n ?? 0}`,
                c === "red" ? "The rarest color. Natural reds sell for millions per carat." : c === "blue" ? "Natural blues start in the tens of thousands." : c === "pink" || c === "purple" ? "Natural is a luxury. Lab is affordable." : c === "brown" ? "The cheapest natural color." : c === "yellow" ? "The most common fancy color. Great value." : c === "gray" ? "A quiet, rare color. No lab grays found." : "A rare color at a middle price."];
            })}
          />
          <p style={pStyle}><strong>Verdict:</strong> For natural, yellow and brown give you the most for your money. For a rare color like pink, red or blue, lab-grown is the realistic choice.</p>
          <Quote>When clients come in wanting &ldquo;a colored diamond&rdquo;, I ask which color first. The answer changes the budget more than any other choice.</Quote>

          <h3 style={h3Style}>Colored Diamond Price Per Carat by Size</h3>
          <p style={pStyle}>
            Bigger natural colored diamonds cost more per carat, like white ones. This chart shows the natural price per carat at half a carat and at 1 carat.
          </p>
          <Table
            head={["Natural color", "0.5 ct, per carat", "1 ct, per carat", "What this means"]}
            rows={priced.map(({ c }) => {
              const k = KITS[c], h = k.nat(0.5).p50 / 0.5, o = k.nat(1).p50;
              return [pageLink(c), <NL key="a" c={c} v={h} />, <NL key="b" c={c} v={o} />, `1 ct costs about ${(o / h).toFixed(1)}× more per carat.`];
            })}
          />
          <p style={pStyle}><strong>Verdict:</strong> A half carat of a rare color costs far less per carat than a full carat. If you want a rare natural color, smaller stones are the smart buy.</p>

          <h2 style={h2Style}>The Rarity Ladder: Natural Colors From Priciest to Cheapest</h2>
          <p style={pStyle}>
            Natural colors line up by rarity. We call this the Rarity Ladder. The rarer the color, the higher the price per carat.
          </p>
          <Table
            head={["Rank", "Natural color", "1 ct price", "What this means"]}
            rows={[
              ["1", pageLink("red"), "Millions per carat", <span key="r">GIA says pure red is about 0.04% of fancy colors (<Ext href={SRC.giaRed}>GIA</Ext>).</span>],
              ["2", pageLink("blue"), "Hundreds of thousands per carat", <span key="b">Boron blues are about 0.02% of gem diamonds (<Ext href={SRC.giaBlue}>GIA</Ext>).</span>],
              ...priced.map((x, i) => [String(i + 3), pageLink(x.c), <NL key="p" c={x.c} v={x.p} />, x.c === "yellow" ? <span key="y">The most common fancy color (<Ext href={SRC.giaYellow}>GIA</Ext>).</span> : x.c === "brown" ? "Common and affordable." : `Rare. Only ${KITS[x.c].NAT.n} natural stones were for sale.`]),
            ]}
          />
          <p style={pStyle}><strong>Verdict:</strong> The ladder runs from millions down to a couple thousand dollars. Pick a color you love, then check where it sits.</p>
          <p style={pStyle}>→ Pick: {KITS.pink.S(KITS.pink.ex("natural", "Fancy:0.5"))}.</p>

          <h2 style={h2Style}>The Lab Flattening: Why Every Lab Color Costs About the Same</h2>
          <p style={pStyle}>
            Lab-grown colors don&apos;t follow the Rarity Ladder. A lab red and a lab green cost about the same. Labs can make any color on demand.
          </p>
          <p style={pStyle}>
            We call this the Lab Flattening. Rarity stops mattering once color can be made in a factory.
          </p>
          <Table
            head={["Lab color", "1 ct price", "2 ct price", "What this means"]}
            rows={labPriced.map(({ c, p }) => [pageLink(c), <LL key="a" c={c} v={p} />, <LL key="b" c={c} v={KITS[c].lab(2).p50} />, p > 900 ? "Fewer made, so a bit pricier." : "An everyday lab price."])}
          />
          <p style={pStyle}><strong>Verdict:</strong> In lab-grown, buy the color you love. The price gap between colors is under {fmt(labHi.p - labLo.p + 1)} at 1 carat. Compare white lab prices in our <Link href="/lab-diamond-price-calculator" style={gold}>lab diamond price calculator</Link>.</p>
          <Quote>I&apos;ve watched clients relax when they see lab prices. The color they thought was out of reach costs about the same as any other.</Quote>

          <h2 style={h2Style}>Fancy Color Diamond Chart: How GIA Grades Color</h2>
          <p style={pStyle}>
            GIA grades colored diamonds on three things: hue, tone and saturation. Hue is the color itself. Tone is how light or dark it is, and saturation is how strong it is.
          </p>
          <p style={pStyle}>
            Those combine into one grade. The <Ext href={SRC.giaFactors}>GIA fancy color scale</Ext> runs from Faint to Fancy Vivid. Fancy Deep and Fancy Dark cover darker stones.
          </p>
          <Table
            head={["GIA grade", "What it looks like", "What this means"]}
            rows={[
              ["Faint to Light", "A hint of color", "Graded on the white scale or as light color. The cheapest."],
              ["Fancy Light", "Soft, pale color", "A gentle color. Often good value."],
              ["Fancy", "Clear color", "The most common grade in our data."],
              ["Fancy Intense", "Strong color", "Costs much more than Fancy."],
              ["Fancy Vivid", "The strongest, purest color", "The top grade. Highest price."],
              ["Fancy Deep / Dark", "Rich but darker color", "Priced by color. Deep can be prized."],
            ]}
          />
          <p style={pStyle}><strong>Verdict:</strong> Read the grade, not the sales name. A &ldquo;canary&rdquo; or &ldquo;chocolate&rdquo; label tells you less than Fancy Intense Yellow or Fancy Brown. See our <Link href="/diamond-color-scale" style={gold}>diamond color scale guide</Link> for white diamonds.</p>

          <h2 style={h2Style}>Gray Diamond Price</h2>
          <p style={pStyle}>
            Gray is a quiet, steely color with a growing following. We found only {GRAYS.length} natural grays for sale and no lab grays. That&apos;s too few for a fair estimate, so here are the real stones.
          </p>
          <Table
            head={["Natural gray", "Clarity", "Price", "Per carat", "What this means"]}
            rows={GRAYS.map((r) => [`${r[2].toFixed(2)} ct Fancy ${r[4]} ${r[6]}`, r[5] === "CO" ? "Color only" : r[5], grayStone(r), fmt(r[8] / r[2]),
              /Blue|Violet/.test(r[4]) ? "A bluish or violet tint. Priced much higher." : /Yellow|Green/.test(r[4]) ? "A warm or green tint. Lower price." : r[8] / r[2] > grayMedPpc * 1.5 ? "A strong gray. Above the middle price." : "A classic steel gray."])}
          />
          <p style={pStyle}><strong>Verdict:</strong> Most natural grays cost a few thousand dollars per carat, with a middle of about {fmt(grayMedPpc)}. Bluish grays sit far higher, so check the color name on the report.</p>

          <h2 style={h2Style}>Natural vs Lab-Grown Colored Diamonds</h2>
          <p style={pStyle}>
            Both are real diamonds. The difference is origin, rarity and price.
          </p>
          <p style={pStyle}>
            A natural colored diamond is rare and holds some value. A lab one is cheap and loses most of its value. Here&apos;s how the three types compare.
          </p>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            <li><strong>Natural:</strong> rare, priced by color rarity, with a GIA report that says natural color.</li>
            <li><strong>Lab-grown:</strong> any color, any size, usually with an IGI report. Often color-treated after growth.</li>
            <li><strong>Treated natural:</strong> a mined diamond with added color. It costs far less than natural color.</li>
          </ul>

          <h2 style={h2Style}>Pros and Cons of Buying a Colored Diamond</h2>
          <h3 style={h3Style}>Pros</h3>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            <li>A unique look that stands out from white diamonds.</li>
            <li>Natural yellow and brown cost less than many white diamonds.</li>
            <li>Lab colors make rare looks affordable.</li>
            <li>Clarity matters less, so you can save on SI grades.</li>
          </ul>
          <h3 style={h3Style}>Cons</h3>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            <li>Rare natural colors cost tens of thousands to millions.</li>
            <li>Sales names like canary or chocolate can hide the real grade.</li>
            <li>No published resale rate for colored diamonds.</li>
            <li>Lab colored diamonds lose most of their value once bought.</li>
          </ul>

          <h2 style={h2Style}>How to Buy a Colored Diamond: {STEPS.length} Steps</h2>
          <ol style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            {STEPS.map((s) => <li key={s.name} style={{ marginBottom: "0.5rem" }}><strong>{s.name}.</strong> {s.text}</li>)}
          </ol>
          <p style={pStyle}>
            Always check the report. Look up a GIA number on <a href="https://www.gia.edu/report-check-landing" target="_blank" rel="noopener noreferrer" style={gold}>GIA Report Check</a> and an IGI number on the <a href="https://www.igi.org/verify-your-report/" target="_blank" rel="noopener noreferrer" style={gold}>IGI website</a>.
          </p>
          <Quote>When I check a colored diamond, I read the color origin line first. Natural color or treated? That one line can change the price tenfold.</Quote>

          <h2 style={h2Style}>Recent Update — {UPDATED}</h2>
          <p style={pStyle}>
            We checked {TOTAL} colored diamonds this month: {nNat} natural and {nLab} lab-grown, in {ALL.length} colors. We rebuilt the price model from that scan.
          </p>
          <p style={pStyle}>
            On stones the model never saw, the typical miss was {Math.round(CM.natural.accuracy.medianError * 100)}% for natural and {Math.round(CM.lab.accuracy.medianError * 100)}% for lab-grown. Natural stones vary more because every shade is different.
          </p>

          <h2 style={h2Style}>Frequently Asked Questions</h2>
          {FAQS.map((f) => (
            <div key={f.q}>
              <h3 style={h3Style}>{f.q}</h3>
              {chunks(f.a).map((c, i) => <p key={i} style={pStyle}>{c}</p>)}
            </div>
          ))}

          <h2 style={h2Style}>Expert Summary</h2>
          <p style={pStyle}>
            <Link href="/about-farzana" style={gold}>Farzana Hasan, diamond expert</Link>, compared all nine colors in our data to build this guide. Her advice: choose the color you love, then decide natural or lab.
          </p>
          <p style={pStyle}>
            For natural value, start with yellow or brown. For rare colors like pink, red or blue, start with lab.
          </p>

          <h2 style={h2Style}>Best For</h2>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            <li><strong>Natural on a budget:</strong> a {pageLink("brown", "brown")} or {pageLink("yellow", "yellow")} diamond.</li>
            <li><strong>A rare natural color:</strong> a small {pageLink("pink", "pink")}, {pageLink("purple", "purple")} or {pageLink("green", "green")} diamond.</li>
            <li><strong>A rare look for less:</strong> a lab {pageLink("red", "red")}, {pageLink("blue", "blue")} or pink diamond.</li>
            <li><strong>Something different:</strong> an {pageLink("orange", "orange")} or gray diamond.</li>
          </ul>

          <h2 style={h2Style}>See Also</h2>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            {(Object.keys(COLORED_PAGES) as ColorKey[]).map((c) => <li key={c}><Link href={COLORED_PAGES[c]!} style={gold}>{name(c)} Diamond Price Calculator</Link></li>)}
            <li><Link href="/lab-diamond-price-calculator" style={gold}>Lab Diamond Price Calculator</Link></li>
            <li><Link href="/diamond-price-calculator" style={gold}>Diamond Price Calculator</Link> — white diamonds</li>
            <li><Link href="/diamond-resale-value-calculator" style={gold}>Diamond Resale Value Calculator</Link></li>
            <li><Link href="/calculators" style={gold}>All Calculators</Link></li>
          </ul>
          <p style={{ ...pStyle, fontSize: "0.85rem", color: "#777" }}>
            Prices are retail asking prices for loose stones from certified inventory we checked on {UPDATED}. They are a guide, not an appraisal. Links to stones are affiliate links, at no extra cost to you.
          </p>
        </div>
      </div>
    </>
  );
}
