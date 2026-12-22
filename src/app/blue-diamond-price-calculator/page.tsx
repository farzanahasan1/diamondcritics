import type { Metadata } from "next";
import Link from "next/link";
import lModel from "@/data/lab-model.json";
import cModel from "@/data/colored-model.json";
import blueRows from "../../../data-private/colored-stones-blue.json";
import { labBand, labSearchUrl, type LabModel } from "@/lib/labModel";
import sModel from "@/data/sapphire-model.json";
import { sapphireBand, type SapphireModel } from "@/lib/sapphireModel";
import { coloredStoneUrl, coloredSearchUrl, type ColoredRow } from "@/lib/coloredModel";
import { kit, fmt, pct, metaFor, ColoredPageShell, h2Style, h3Style, pStyle, gold, aff, Quote, Table, Ext, Summary, type FAQ } from "@/components/ColoredKit";

const K = kit("blue");
const LM = lModel as unknown as LabModel;
const CM_PINK = (cModel as unknown as { natural: { counts: Record<string, number> } }).natural.counts.pink ?? 0;
const SLUG = "blue-diamond-price-calculator";
const { lab, S, EL, ex, LAB, NAT } = K;
const l1 = lab(1), l2 = lab(2), l3 = lab(3), l5 = lab(5);
const NATURAL = (blueRows as unknown as ColoredRow[]).filter((r) => r[1] === 0).sort((a, b) => a[8] - b[8]);
const natMinPerCt = Math.min(...NATURAL.map((r) => r[8] / r[2])), natMaxPerCt = Math.max(...NATURAL.map((r) => r[8] / r[2]));
const white1 = labBand(LM, { shape: "cushion", carat: 1, color: "G", clarity: "VS1", lab: "IGI" }).p50;
const SM = sModel as unknown as SapphireModel;
const sapph = (ct: number) => sapphireBand(SM, { color: "blue", shape: "cushion", carat: ct });
const greenish = lab(1, { modifier: "Greenish" }).p50 / lab(1, { modifier: "" }).p50 - 1;
const roundPrem = lab(1, { shape: "Round" }).p50 / l1.p50 - 1;
const REC = { ct: 9.75, price: 32645000, perCt: 3348205, ct2: 3.47, price2: 6700000, perCt2: 1.92 };
const SRC = {
  giaBlue: "https://www.gia.edu/gems-gemology/summer-2018-natural-color-blue-gray-violet-diamonds-allure-of-the-deep",
  giaDeep: "https://www.gia.edu/blue-diamonds-have-surprise-origin-and-link-to-ocean",
  giaRec: "https://www.gia.edu/gems-gemology/winter-2014-gemnews-record-prices-at-gem-auctions",
  jck: "https://www.jckonline.com/editorial-article/blue-diamond-new-record-sothebys/",
};
const natStone = (r: ColoredRow) => <a href={coloredStoneUrl(r[10])} {...aff}>{fmt(r[8])}</a>;

const TITLE = `Blue Diamond Price Calculator: $3.3M/ct Natural vs ${fmt(l1.p50)} Lab`;
const HOOK = TITLE.split(": ").slice(1).join(": ");
const DESC = `Free blue diamond price calculator. See lab blue diamond prices by size and shape, plus real natural blue prices and auction records per carat.`;
export const metadata: Metadata = metaFor(SLUG, TITLE, DESC, "Blue");

const FAQS: FAQ[] = [
  { q: "How much is a blue diamond worth?", a: `A natural blue is worth tens of thousands to millions of dollars. The ${NATURAL.length} natural blues we found ranged from ${fmt(NATURAL[0][8])} to ${fmt(NATURAL[NATURAL.length - 1][8])}. A 1 carat lab-grown blue costs about ${fmt(l1.p50)}.`, link: "nat" },
  { q: "How much is a 1 carat blue diamond worth?", a: `A 1 carat lab-grown blue costs about ${fmt(l1.p50)}. Most sell between ${fmt(l1.p10)} and ${fmt(l1.p90)}. A 1 carat natural blue costs hundreds of thousands of dollars or more.`, link: "lab" },
  { q: "How much is a 1 carat natural blue diamond worth?", a: `In our scan, natural blues cost ${fmt(natMinPerCt)} to ${fmt(natMaxPerCt)} per carat. Only ${NATURAL.length} were for sale, so a fair price depends on the exact stone. Strong blues cost the most.`, link: "nat" },
  { q: "What is the price of a natural blue diamond?", a: `The cheapest natural blue we found was a ${NATURAL[0][2]} carat stone at ${fmt(NATURAL[0][8])}. The priciest was a ${NATURAL[NATURAL.length - 1][2]} carat at ${fmt(NATURAL[NATURAL.length - 1][8])}.`, link: "nat" },
  { q: "How much does a real blue diamond cost?", a: `Both natural and lab blues are real diamonds. A real lab blue costs about ${fmt(l1.p50)} at 1 carat. A real natural blue starts around ${fmt(NATURAL[0][8])} for under half a carat.`, link: "lab" },
  { q: "What is the blue diamond price per carat?", a: `Lab blues cost about ${fmt(l1.p50)} per carat at 1 carat. The middle lab blue in our data costs ${fmt(LAB.medianPerCarat!)} per carat. The auction record for a natural blue is about $3.35 million per carat.`, link: "lab" },
  { q: "How much is a 2 carat blue diamond?", a: `About ${fmt(l2.p50)} for a lab-grown Fancy Vivid Blue cushion. A 2 carat natural blue can cost over a million dollars.`, link: "lab" },
  { q: "How much is a Fancy Vivid blue diamond?", a: `In lab-grown, about ${fmt(l1.p50)} at 1 carat, since almost every lab blue is Fancy Vivid. In natural, a 9.75 carat Fancy Vivid Blue sold for $32,645,000 at auction.`, link: "lab" },
  { q: "Is a light blue or dark blue diamond more expensive?", a: `In natural blues, stronger color costs far more. In lab blues, intensity barely changes the price. Pick the shade you like in the video.` },
  { q: "Are blue diamonds expensive?", a: `Natural blues are among the most expensive gems on Earth. Lab blues are cheap. A 1 carat lab blue costs about ${fmt(l1.p50)}.`, link: "lab" },
  { q: "Is blue diamond cheap?", a: `Lab blue is cheap. It costs about ${fmt(l1.p50)} at 1 carat, close to a white lab diamond. Natural blue is never cheap.`, link: "lab" },
  { q: "How rare are blue diamonds?", a: `Very rare. GIA says boron-bearing natural diamonds are about 0.02% of natural gem diamonds. Boron is what turns most natural blues blue.` },
  { q: "Which is rarer, pink or blue diamonds?", a: `In our retail scan, blue was rarer. We found ${NATURAL.length} natural blues and ${CM_PINK} natural pinks for sale. Red is rarer than both.` },
  { q: "Are blue diamonds natural?", a: `Some are. Natural blues form deep in the earth with a trace of boron. Lab blues and treated blues exist too, so check the report.` },
  { q: "Are blue diamonds real or fake?", a: `Natural and lab blues are both real diamonds. Blue topaz, sapphire and glass are different stones. A GIA or IGI report settles it.` },
  { q: "What is a blue diamond called?", a: `GIA calls it a Fancy Blue, with grades like Fancy Intense Blue or Fancy Vivid Blue. Gemologists call boron blues "type IIb" diamonds.` },
  { q: "What is the most expensive blue diamond per carat?", a: `A 9.75 carat Fancy Vivid Blue sold for $32,645,000 in 2014. That's about $3.35 million per carat, then a record for any diamond.` },
  { q: "Where can I buy a blue diamond?", a: `Natural blues sell through fancy-color dealers and auction houses. Lab blues sell online with IGI reports. Our calculator links to real stones of both types.` },
  { q: "Are blue diamonds worth money?", a: `Natural blues hold real value and sell at auction. Lab blues are worth little on resale, often losing up to 90% of the price.` },
  { q: "Can blue diamond be lab grown?", a: `Yes. We found ${LAB.n} lab-grown blue diamonds for sale, all with IGI reports. Lab blues are often grown with boron, the same element in natural blues.` },
  { q: "How much does a lab grown blue diamond cost?", a: `About ${fmt(l1.p50)} at 1 carat, ${fmt(l2.p50)} at 2 carats and ${fmt(l3.p50)} at 3 carats. Those are middle prices for a Fancy Vivid cushion in VS1.`, link: "lab" },
  { q: "Are lab grown blue diamonds valuable?", a: `Not as an investment. They cost little and resell for less. Their value is the color you get to wear.` },
  { q: "What is the cheapest lab-grown diamond?", a: `The cheapest lab blue we found was ${fmt(LAB.minPrice!)} for a small stone. A 1 carat white lab cushion in G VS1 costs about ${fmt(white1)}.`, link: "lab" },
];

const STEPS = [
  { name: "Set your blue budget", text: "Natural blues cost tens of thousands and up. Lab blues cost hundreds." },
  { name: "Pick the hue", text: "Pure blue, or greenish blue. Greenish blues cost a little less." },
  { name: "Set shape and carat", text: "Cushion, radiant and oval are the most common blue shapes." },
  { name: "Choose clarity", text: "VS1 or VS2 looks clean. Spend the saving on size." },
  { name: "Check your quote", text: "Check a lab blue quote in the calculator. For natural blues, compare with the 5 real stones." },
];

const NATURAL_NOTE = (
  <>
    <p style={{ margin: "0 0 0.6rem" }}>The natural blues for sale, cheapest first:</p>
    <ul style={{ margin: 0, paddingLeft: "1.1rem" }}>
      {NATURAL.map((r) => <li key={r[0]}>{r[2].toFixed(2)} ct {["Fancy", "Fancy Intense", "Fancy Vivid"][r[3]]} {r[4]}: <a href={coloredStoneUrl(r[10])} target="_blank" rel="sponsored noopener noreferrer" style={{ color: "#fff" }}>{fmt(r[8])}</a></li>)}
    </ul>
    <p style={{ margin: "0.6rem 0 0" }}>The auction record is about $3.35M per carat, for a 9.75 ct Fancy Vivid Blue (2014).</p>
  </>
);

export default function BlueDiamondPriceCalculatorPage() {
  return (
    <ColoredPageShell
      color="blue" slug={SLUG} title={TITLE} desc={DESC} hook={HOOK} defaultKind="lab"
      intro={<>Our blue diamond price calculator prices lab-grown blues by size, shape and clarity from {LAB.n} real stones. For natural blues, we show every one we found for sale, plus auction records.</>}
      about={["Blue diamond", "Blue diamond price", "Blue diamond price per carat", "Natural blue diamond", "Lab-grown blue diamond"]}
      faqs={FAQS} steps={STEPS} start={{ lab: { modifier: "" } }} noEstimateNote={{ natural: NATURAL_NOTE }}
      stepsQuote={<>When I check a blue, I look for gray first. A grayish blue can look steely in a ring, and it should cost less.</>}
    >
      <Summary
        items={[
          <><strong>Natural blue is ultra rare.</strong> We found only {NATURAL.length} for sale, from {natStone(NATURAL[0])} to {natStone(NATURAL[NATURAL.length - 1])}.</>,
          <><strong>Lab blue is affordable.</strong> A 1 ct lab Fancy Vivid Blue costs about <EL v={l1.p50} b={l1} />.</>,
          <><strong>Boron makes it blue.</strong> GIA says boron diamonds are about 0.02% of natural gem diamonds.</>,
          <><strong>The record is $3.35M per carat.</strong> That was a 9.75 ct Fancy Vivid Blue in 2014.</>,
          <>→ Best value lab blue: {S(ex("lab", "Fancy Vivid:2"))}. Statement pick: {S(ex("lab", "Fancy Vivid:3"))}.</>,
        ]}
        priority={<>Priority: natural blue is a collector&apos;s stone. For a blue ring, buy lab and pick the size you love.</>}
      />

      <Table
        head={["Quick pick", "Real blue diamond", "What this means"]}
        rows={[
          ["Entry lab blue", S(ex("lab", "Fancy Vivid:1")), "A vivid blue diamond for a few hundred dollars."],
          ["Best value lab", S(ex("lab", "Fancy Vivid:2")), "A strong blue center stone, still under a thousand."],
          ["Statement lab", S(ex("lab", "Fancy Vivid:5")), "A huge blue most people only see in museums."],
          ["Natural entry", <span key="n">{NATURAL[0][2]} ct natural — {natStone(NATURAL[0])}</span>, "The cheapest natural blue we found."],
        ]}
      />
      <p style={pStyle}><strong>Verdict:</strong> Lab-grown is how most people wear a blue diamond. A 2 carat lab blue gives you a bold color for well under a thousand dollars.</p>
      <p style={pStyle}>
        Want to see blue against the rest? Our <Link href="/colored-diamond-price-calculator" style={gold}>colored diamond price calculator</Link> lines up every color. The <Link href="/green-diamond-price-calculator" style={gold}>green diamond price calculator</Link> covers greenish blues&apos; neighbor.
      </p>

      <h2 style={h2Style}>Blue Diamond Price Per Carat</h2>
      <p style={pStyle}>
        Short answer: a lab blue costs about {fmt(l1.p50)} per carat at 1 carat. A natural blue costs hundreds of thousands per carat. These are middle prices for a lab Fancy Vivid Blue cushion in VS1.
      </p>
      <Table
        head={["Carat", "Lab blue price", "Per carat", "Most sell for", "Real lab example", "What this means"]}
        rows={[0.5, 1, 2, 3, 5].map((ct) => {
          const b = lab(ct);
          return [`${ct} ct`, <EL key="a" v={b.p50} b={b} />, <EL key="b" v={b.p50 / ct} b={b} />, `${fmt(b.p10)}–${fmt(b.p90)}`, S(ex("lab", `Fancy Vivid:${ct}`), false),
            ct <= 0.5 ? "An accent or a small solitaire." : ct <= 1 ? "A classic blue ring size." : ct <= 2 ? "The sweet spot for size and price." : `A big blue for about ${fmt(b.p50)}.`];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> Lab blue prices barely climb per carat. A 5 carat costs about {(l5.p50 / l1.p50).toFixed(1)} times a 1 carat, for 5 times the weight.</p>
      <h2 style={h2Style}>Light Blue vs Dark Blue Diamond Price</h2>
      <p style={pStyle}>
        In lab blues, the shade barely changes the price. Almost every lab blue we found was Fancy Vivid. The few Fancy Intense stones cost about the same.
      </p>
      <p style={pStyle}>
        Natural blues are different. There, a stronger blue costs much more, just like in pink or yellow.
      </p>
      <Table
        head={["Lab blue, cushion, VS1", "1 ct", "2 ct", "Lab blues we found", "What this means"]}
        rows={(["Fancy Intense", "Fancy Vivid"] as const).map((it) => [it, <EL key="a" v={lab(1, { intensity: it }).p50} b={lab(1, { intensity: it })} />, <EL key="b" v={lab(2, { intensity: it }).p50} b={lab(2, { intensity: it })} />, String(K.count("lab", "intensities", it)),
          it === "Fancy Vivid" ? "Deep, electric blue. The usual lab grade." : "A lighter sky blue. Few for sale."])}
      />
      <p style={pStyle}><strong>Verdict:</strong> Choose your lab blue by the shade you like in the video. You won&apos;t pay extra for a deeper blue. That leaves more budget for size or a better setting.</p>

      <Quote>I&apos;ve compared a 3 carat lab blue with a natural blue under half a carat. The lab stone cost a few percent as much and showed far more color.</Quote>

      <h2 style={h2Style}>Blue Diamond vs Blue Sapphire Price</h2>
      <p style={pStyle}>
        A blue sapphire is the classic blue gem, and it costs more than a lab blue diamond. A natural blue diamond costs far more than both. Here&apos;s how they compare at the same size.
      </p>
      <Table
        head={["Cushion, same size", "Lab blue diamond", "Natural blue sapphire", "What this means"]}
        rows={[1, 2, 3].map((ct) => [`${ct} ct`, <EL key="a" v={lab(ct).p50} b={lab(ct)} />, <Link key="b" href="/sapphire-value-calculator" style={gold}>{fmt(sapph(ct).p50)}</Link>,
          lab(ct).p50 < sapph(ct).p50 ? "The lab diamond costs less, and it's harder." : "The sapphire costs less at this size."])}
      />
      <p style={pStyle}><strong>Verdict:</strong> On a budget, a lab blue diamond beats a sapphire on price and hardness. A sapphire is natural, though, and holds value better.</p>
      <Quote>When clients want a blue center stone, I lay a lab blue diamond next to a sapphire. The diamond sparkles more. The sapphire has a deeper, velvet blue.</Quote>
      <p style={pStyle}>→ Pick: {S(ex("lab", "Fancy Vivid:3"))}.</p>

      <h2 style={h2Style}>The 5-Stone Market: Every Natural Blue We Found</h2>
      <p style={pStyle}>
        Natural blues almost never reach stores. Our full retail scan turned up just {NATURAL.length}. That&apos;s too few for a fair estimate, so we show each real stone instead.
      </p>
      <p style={pStyle}>
        We call this the 5-Stone Market. When so few exist, each stone sets its own price. Compare them by price per carat.
      </p>
      <Table
        head={["Natural blue", "Clarity", "Price", "Per carat", "What this means"]}
        rows={NATURAL.map((r) => [`${r[2].toFixed(2)} ct ${["Fancy", "Fancy Intense", "Fancy Vivid"][r[3]]} ${r[4]} ${r[6]}`, r[5], natStone(r), fmt(r[8] / r[2]),
          r[4] === "Blue" ? (r[3] > 0 ? "A pure, strong blue. The most valuable kind." : "A pure blue. Size drives this price.") : `The ${r[4].split(" ")[0].toLowerCase()} tint lowers the price per carat.`])}
      />
      <p style={pStyle}><strong>Verdict:</strong> Natural blue prices range from about {fmt(natMinPerCt)} to {fmt(natMaxPerCt)} per carat here. Pure, strong blues sit at the top.</p>

      <h2 style={h2Style}>The Boron Rule: Why Natural Blue Is So Rare</h2>
      <p style={pStyle}>
        Most natural blues get their color from boron. <Ext href={SRC.giaBlue}>GIA explains</Ext> that boron must be present while nitrogen is almost absent. That mix is very rare in nature.
      </p>
      <p style={pStyle}>
        We call this the Boron Rule. GIA puts boron diamonds at about 0.02% of natural gem diamonds. <Ext href={SRC.giaDeep}>GIA also reports</Ext> that they form far deeper in the earth than most diamonds.
      </p>
      <Table
        head={["Natural blue sale", "Price", "Per carat", "What this means"]}
        rows={[
          [`${REC.ct} ct Fancy Vivid Blue`, fmt(REC.price), fmt(REC.perCt), <span key="a">Then a per-carat record for any diamond (<Ext href={SRC.giaRec}>GIA</Ext>, 2014).</span>],
          [`${REC.ct2} ct Fancy Intense Blue`, fmt(REC.price2), `about $${REC.perCt2}M`, <span key="b">A record for Fancy Intense blue (<Ext href={SRC.jck}>JCK</Ext>, 2018).</span>],
          ["1 ct lab-grown blue", <EL key="c" v={l1.p50} b={l1} />, <EL key="d" v={l1.p50} b={l1} />, "The same blue look at a tiny share of the price."],
        ]}
      />
      <p style={pStyle}><strong>Verdict:</strong> Auction records are the top of the market, not a price tag. Use them to see why natural blue is a collector&apos;s stone.</p>

      <h2 style={h2Style}>Lab Blue Price by Shape and Hue</h2>
      <p style={pStyle}>
        Shape matters a little. A round lab blue costs about {pct(roundPrem)}% more than a cushion. A greenish blue costs about {pct(greenish)}% {greenish < 0 ? "less" : "more"} than a pure blue.
      </p>
      <Table
        head={["1 ct lab blue, Fancy Vivid, VS1", "Middle price", "What this means"]}
        rows={["Round", "Oval", "Cushion", "Emerald", "Pear", "Radiant", "Heart"].map((sh) => {
          const b = lab(1, { shape: sh });
          return [sh, <EL key="a" v={b.p50} b={b} />, sh === "Round" ? "The priciest everyday shape." : sh === "Cushion" || sh === "Emerald" ? "Among the best value shapes." : "Close to cushion prices."];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> Shape barely moves lab blue prices, so pick the shape you love. Compare them in our <Link href="/diamond-shapes-guide" style={gold}>diamond shapes guide</Link>.</p>
      <p style={pStyle}>→ Pick: {S(ex("lab", "Fancy Vivid:1.5"))}.</p>

      <h2 style={h2Style}>Lab Blue vs White Lab Diamond Price</h2>
      <p style={pStyle}>
        Blue costs about the same as white in lab diamonds. A 1 carat lab blue costs about {fmt(l1.p50)}. A 1 carat white lab cushion in G VS1 costs about {fmt(white1)}.
      </p>
      <Table
        head={["1 ct lab diamond, cushion", "Middle price", "What this means"]}
        rows={[
          ["Fancy Vivid Blue, VS1", <EL key="a" v={l1.p50} b={l1} />, "A rare color at an everyday price."],
          ["White, G VS1", <a key="b" href={labSearchUrl({ shape: "cushion", carat: 1, color: "G", clarity: "VS1" })} {...aff}>{fmt(white1)}</a>, "The standard lab diamond."],
        ]}
      />
      <p style={pStyle}><strong>Verdict:</strong> If you want color, lab blue costs you almost nothing extra. See white lab prices in our <Link href="/lab-diamond-price-calculator" style={gold}>lab diamond price calculator</Link>.</p>

      <h2 style={h2Style}>How to Spot a Treated or Lab Blue</h2>
      <p style={pStyle}>
        Looking won&apos;t tell you. Natural, lab and treated blues all look blue. Only a gem lab can sort them, so the report decides.
      </p>
      <p style={pStyle}>
        A natural blue should have a GIA report that says natural color. A lab blue&apos;s report says lab-grown. Treated blues, often colored by radiation, cost far less than natural ones.
      </p>
      <p style={pStyle}>
        Watch for &ldquo;natural blue&rdquo; at a low price. The cheapest natural blue we found was {fmt(NATURAL[0][8])} for {NATURAL[0][2]} carat. A 1 carat blue near {fmt(l1.p50)} is a lab stone.
      </p>

      <h2 style={h2Style}>Pros and Cons of Buying a Blue Diamond</h2>
      <h3 style={h3Style}>Pros</h3>
      <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
        <li>Natural blue is one of the rarest diamond colors.</li>
        <li>Lab blues give you a Vivid blue for a few hundred dollars.</li>
        <li>Big lab blues are easy to find, up to {LAB.priciest![2].toFixed(0)} carats in our data.</li>
        <li>Harder than a blue sapphire. Compare in our <Link href="/sapphire-value-calculator" style={gold}>sapphire value calculator</Link>.</li>
      </ul>
      <h3 style={h3Style}>Cons</h3>
      <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
        <li>Only {NATURAL.length} natural blues were for sale, so you can&apos;t shop around.</li>
        <li>Natural blue prices run from tens of thousands to millions.</li>
        <li>Treated blues exist, so the report must state the color origin.</li>
        <li>Lab blues lose most of their value once bought.</li>
      </ul>

      <h2 style={h2Style}>Expert Summary</h2>
      <p style={pStyle}>
        <Link href="/about-farzana" style={gold}>Farzana Hasan, diamond expert</Link>, reviewed every natural blue listed here, one by one. A natural blue is a rare find for collectors. For a ring, a 2 carat lab blue at about <EL v={l2.p50} b={l2} /> gives the most color for the money.
      </p>

      <h2 style={h2Style}>Best For</h2>
      <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
        <li><strong>Blue engagement ring:</strong> a 1.5 to 2 carat lab blue, like {S(ex("lab", "Fancy Vivid:2"), false)}.</li>
        <li><strong>Tight budget:</strong> a 1 carat lab blue, like {S(ex("lab", "Fancy Vivid:1"), false)}.</li>
        <li><strong>Statement piece:</strong> a 3 to 5 carat lab blue, like {S(ex("lab", "Fancy Vivid:5"), false)}.</li>
        <li><strong>Collectors:</strong> a natural blue with a GIA report, like {natStone(NATURAL[Math.floor(NATURAL.length / 2)])}.</li>
      </ul>
      <p style={{ ...pStyle, fontSize: "0.85rem", color: "#777" }}>All natural blues for sale: <a href={coloredSearchUrl("blue", "natural")} {...aff}>see the live list</a>. Natural blues in our scan: {NAT.n}.</p>
    </ColoredPageShell>
  );
}
