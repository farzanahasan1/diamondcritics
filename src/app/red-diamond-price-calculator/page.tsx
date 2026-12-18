import type { Metadata } from "next";
import Link from "next/link";
import lModel from "@/data/lab-model.json";
import cModel from "@/data/colored-model.json";
import { labBand, labSearchUrl, type LabModel } from "@/lib/labModel";
import { coloredBand } from "@/lib/coloredModel";
import { coloredSearchUrl, COLORED_PAGES } from "@/lib/coloredModel";
import { kit, fmt, pct, CM, metaFor, ColoredPageShell, h2Style, h3Style, pStyle, gold, Quote, Table, Ext, Summary, type FAQ } from "@/components/ColoredKit";

const K = kit("red");
const LM = lModel as unknown as LabModel;
const CM_LAB_TOTAL = (cModel as unknown as { lab: { n: number } }).lab.n; // lab colored diamonds in the scan
const SLUG = "red-diamond-price-calculator";
const { lab, S, EL, exAny, LAB } = K;
const l1 = lab(1), l2 = lab(2), l3 = lab(3), l5 = lab(5);
const white1 = labBand(LM, { shape: "round", carat: 1, color: "G", clarity: "VS1", lab: "IGI" }).p50;
const redVsWhite = l1.p50 / white1;
const LAB1 = (["red", "purple", "yellow", "pink", "orange", "blue", "brown", "green"] as const).map((c) => {
  const f = CM.facts[c].Lab, it = f.intensities?.[0]?.[0] ?? "Fancy", sh = f.shapes?.[0]?.[0] ?? "Round", cl = f.clarities?.find(([q]) => q !== "CO")?.[0] ?? "VS1";
  return coloredBand(CM, { color: c, kind: "lab", intensity: it, carat: 1, clarity: cl, shape: sh, modifier: "" }).p50;
});
const roundPrem = lab(1).p50 / lab(1, { shape: "Cushion" }).p50 - 1;
const purplish = lab(1, { modifier: "Purplish" }).p50 / lab(1, { modifier: "" }).p50 - 1;
const vs2 = lab(1, { clarity: "VS2" }).p50 / l1.p50 - 1;

// Verified outside references (see diamondcritics-data/colored-diamond-market-references.md)
const AUCTION = { ct: 2.09, price: 5095872, perCt: 2.44, ct2: 1.21, price2: 1755000 };
const SRC = {
  giaRed: "https://www.gia.edu/gems-gemology/spring-2025-winston-red-diamond",
  jck: "https://www.jckonline.com/editorial-article/5-million-red-diamond-sets-world-auction-record/",
  heritage: "https://artdaily.com/news/150487/-1-755-million-red-diamond-leads-Heritage-Auctions--Fall-Jewelry-Event-above--8-1-mllion",
};

const TITLE = `Red Diamond Price Calculator: $${AUCTION.perCt}M/ct Natural vs ${fmt(l1.p50).replace(/,\d{3}$/, "K")} Lab`;
const HOOK = TITLE.split(": ").slice(1).join(": ");
const DESC = `Free red diamond price calculator. Natural red sells for up to $${AUCTION.perCt}M per carat at auction. See real lab red diamond prices by size and shape.`;
export const metadata: Metadata = metaFor(SLUG, TITLE, DESC, "Red");

const FAQS: FAQ[] = [
  { q: "How much is a red diamond worth?", a: `A natural red diamond is worth hundreds of thousands to millions of dollars per carat. A 2.09 carat Fancy Red sold for $5,095,872 at auction in 2014. A 1 carat lab-grown red costs about ${fmt(l1.p50)}.`, link: "lab" },
  { q: "How much is a natural red diamond worth?", a: `The best guide is auction results, because almost none reach stores. A 2.09 carat Fancy Red sold for about $2.44 million per carat in 2014. A 1.21 carat Fancy Orangy Red sold for $1,755,000 in 2022.` },
  { q: "What is the price of an original red diamond?", a: `An original, natural red costs far more than a lab red. We found no natural reds for sale in our retail scan. Lab-grown reds start at ${fmt(LAB.minPrice!)}.`, link: "lab" },
  { q: "How much does 1 carat red diamond cost?", a: `A 1 carat lab-grown red diamond costs about ${fmt(l1.p50)}. Most sell between ${fmt(l1.p10)} and ${fmt(l1.p90)}. A 1 carat natural red is an auction stone worth well over $1 million.`, link: "lab" },
  { q: "What is the red diamond price per carat?", a: `Lab-grown reds cost about ${fmt(l1.p50)} per carat at 1 carat. The middle lab red in our data costs ${fmt(LAB.medianPerCarat!)} per carat. The auction record for a natural red is about $2.44 million per carat.`, link: "lab" },
  { q: "How much is a 5 carat red diamond?", a: `A 5 carat lab-grown red costs about ${fmt(l5.p50)}. Natural reds this big almost never appear. GIA says only 4% of Fancy Red diamonds are over 2 carats.`, link: "lab" },
  { q: "What is the red diamond price per gram?", a: `One gram equals 5 carats, so multiply the per-carat price by five. A lab red at 1 carat works out to about ${fmt(l1.p50 * 5)} per gram. Natural reds are never sold by the gram.`, link: "lab" },
  { q: "Is a round red diamond more expensive?", a: `Yes, a little. In our lab data, a round red costs about ${pct(roundPrem)}% more than a cushion of the same size. Round cutting wastes more of the rough crystal.`, link: "lab" },
  { q: "What is the record price for a red diamond?", a: `A 2.09 carat Fancy Red sold for $5,095,872 at Christie's Hong Kong in 2014. That's about $2.44 million per carat, a world auction record for a red diamond at the time.` },
  { q: "Is red diamond expensive?", a: `Natural red is the most expensive diamond color per carat. Lab-grown red is affordable. A 1 carat lab red costs about ${fmt(l1.p50)}.`, link: "lab" },
  { q: "Why are red diamonds so rare?", a: `Red comes from strain inside the crystal, the same cause as pink. Red is the deepest end of that color, and nature rarely makes it. GIA found pure Fancy Red is about 0.04% of the natural fancy-color diamonds it has graded.` },
  { q: "Are red diamonds really rare?", a: `Yes. Of more than a million natural fancy-color diamonds sent to GIA, mostly red stones were about 0.07%. In our retail scan, we found zero natural reds for sale.` },
  { q: "How many red diamonds are left?", a: `No one publishes a count. GIA's numbers show reds are a tiny share of fancy colors, and most are under 1 carat. That's why they rarely reach stores.` },
  { q: "How many red diamonds exist?", a: `Very few. GIA says mostly red diamonds are about 0.07% of the natural fancy-color diamonds it has graded. Only 4% of Fancy Red diamonds weigh more than 2 carats.` },
  { q: "Do natural red diamonds exist?", a: `Yes, but they're among the rarest gems on Earth. Most sell at auction or through private dealers. Our retail scan found none for sale.` },
  { q: "Does red diamond still exist?", a: `Yes. Natural reds still trade, but very rarely. Lab-grown reds are easy to find. We found ${LAB.n} lab red diamonds for sale.`, link: "lab" },
  { q: "Is a red diamond just a ruby?", a: `No. A diamond is pure carbon. A ruby is corundum, colored red by chromium. A red diamond is far rarer and harder than a ruby.` },
  { q: "What is a red diamond called?", a: `GIA calls it a Fancy Red diamond. Red gets only one grade, "Fancy", with no Intense or Vivid. Some have a second color, like Fancy Purplish Red.` },
  { q: "Where can I buy a red diamond?", a: `Natural reds sell through auction houses and fancy-color dealers. Lab-grown reds sell online with an IGI report. Our calculator links to real lab reds from ${fmt(LAB.minPrice!)}.`, link: "lab" },
  { q: "Can a red diamond be lab grown?", a: `Yes. We found ${LAB.n} lab-grown red diamonds for sale, all graded by IGI. Most lab colored diamonds get their color from treatment after growth, and the report says how.` },
  { q: "How much does a lab grown red diamond cost?", a: `About ${fmt(l1.p50)} at 1 carat, ${fmt(l2.p50)} at 2 carats and ${fmt(l3.p50)} at 3 carats. Those are middle prices for a round in VS1 clarity.`, link: "lab" },
  { q: "Are colored lab grown diamonds more expensive?", a: `Some are. A 1 carat lab red costs about ${fmt(l1.p50)}. A 1 carat white lab diamond in G VS1 costs about ${fmt(white1)}. That makes the red about ${redVsWhite.toFixed(1)} times the price.`, link: "lab" },
  { q: "Do colored lab grown diamonds exist?", a: `Yes. Lab diamonds come in red, pink, blue, yellow, green and more. In our scan, we found ${(CM_LAB_TOTAL).toLocaleString("en-US")} lab-grown colored diamonds for sale.` },
  { q: "Is VS1 or VS2 better lab grown?", a: `VS1 is one step cleaner, but you won't see the difference without magnification. In lab reds, VS2 costs about ${pct(vs2)}% less than VS1. Buy VS2 and spend the saving on size.`, link: "lab" },
  { q: "Why avoid lab grown diamonds?", a: `Mainly resale. Lab diamonds often lose up to 90% of what you paid. If you want a red to wear, that matters less. If you want to sell later, it matters a lot.` },
  { q: "Do lab diamonds lose value?", a: `Yes, most of it. Lab diamond prices keep falling as production grows. Treat a lab red as jewelry to enjoy, not as savings.` },
  { q: "Can lab diamonds break?", a: `They can chip from a hard knock, just like mined diamonds. Diamond is very hard but not unbreakable. A protective setting helps.` },
  { q: "What is the rarest color of diamond?", a: `Red. GIA found pure Fancy Red is about 0.04% of the natural fancy-color diamonds it has graded. Blue, green, purple and orange are also very rare.` },
  { q: "Is colored diamond more expensive?", a: `Natural colored diamonds in strong colors usually cost more than white ones. Brown and light yellow can cost less. Our colored diamond price calculator compares every color.` },
];

const STEPS = [
  { name: "Know which red you can buy", text: "Natural reds are auction stones worth millions. Lab reds cost about a thousand dollars per carat." },
  { name: "Pick the hue", text: "Pure red, or red with a second color like purplish or orangy." },
  { name: "Pick shape and carat", text: "Round costs the most per carat. Cushion, emerald and pear cost less." },
  { name: "Choose clarity", text: "VS1 and VS2 are the most common in lab reds and look the same to the eye." },
  { name: "Check your quote", text: "Run any lab red quote through the checker. Compare it with real reds before you commit." },
];

const NATURAL_NOTE = (
  <>
    <p style={{ margin: "0 0 0.6rem" }}>Natural reds sell at auction. Two verified results:</p>
    <ul style={{ margin: 0, paddingLeft: "1.1rem" }}>
      <li>2.09 ct Fancy Red: $5,095,872, about $2.44M per carat (Christie&apos;s Hong Kong, 2014).</li>
      <li>1.21 ct Fancy Orangy Red: $1,755,000 (Heritage Auctions, 2022).</li>
    </ul>
    <p style={{ margin: "0.6rem 0 0" }}>GIA says only about 0.04% of natural fancy-color diamonds are pure Fancy Red.</p>
  </>
);

export default function RedDiamondPriceCalculatorPage() {
  return (
    <ColoredPageShell
      color="red" slug={SLUG} title={TITLE} desc={DESC} hook={HOOK} defaultKind="lab"
      intro={<>Our red diamond price calculator prices lab-grown reds by size, shape and clarity from {LAB.n} real stones. For natural reds, we show what they really sell for at auction.</>}
      about={["Red diamond", "Red diamond price", "Red diamond price per carat", "Natural red diamond", "Lab-grown red diamond"]}
      faqs={FAQS} steps={STEPS} start={{ lab: { modifier: "" } }} noEstimateNote={{ natural: NATURAL_NOTE }}
      stepsQuote={<>When I grade a lab red, I check the hue in daylight first. Some lean purple or brown under warm light, and that changes how they look in a ring.</>}
    >
      <Summary
        items={[
          <><strong>Natural red is the priciest diamond color.</strong> The auction record is about $2.44 million per carat. We found zero natural reds in retail stores.</>,
          <><strong>Lab red is affordable.</strong> A 1 ct lab red costs about <EL v={l1.p50} b={l1} />. A 3 ct costs about <EL v={l3.p50} b={l3} />.</>,
          <><strong>Red has one grade.</strong> GIA grades red only as &ldquo;Fancy&rdquo;, so hue and size set the price.</>,
          <><strong>Round costs more.</strong> A round lab red costs about {pct(roundPrem)}% more than a cushion.</>,
          <>→ Best value lab red: {S(exAny("lab", ["Fancy:1.5", "Fancy:1"]))}. Statement pick: {S(exAny("lab", ["Fancy:3", "Fancy:2"]))}.</>,
        ]}
        priority={<>Priority: if you want a natural red, you need an auction budget. If you want the red look, buy lab and pick the size you love.</>}
      />

      <Table
        head={["Quick pick", "Real red diamond", "What this means"]}
        rows={[
          ["Entry lab red", S(exAny("lab", ["Fancy:1"])), "A real red diamond for a ring, at about a thousand dollars."],
          ["Best value", S(exAny("lab", ["Fancy:1.5", "Fancy:2"])), "More size for a small step up in price."],
          ["Bold center stone", S(exAny("lab", ["Fancy:2", "Fancy:3"])), "Big red color most people never see in person."],
          ["Statement", S(exAny("lab", ["Fancy:5", "Fancy:3"])), "A huge red at a lab-grown price."],
        ]}
      />
      <p style={pStyle}><strong>Verdict:</strong> Lab-grown is the only practical way to wear a red diamond. Start near 1.5 carats for the best mix of size and price.</p>
      <p style={pStyle}>
        Comparing colors? Our <Link href="/colored-diamond-price-calculator" style={gold}>colored diamond price calculator</Link> puts red next to pink, blue and the rest. The <Link href="/pink-diamond-price-calculator" style={gold}>pink diamond price calculator</Link> covers red&apos;s closest relative.
      </p>

      <h2 style={h2Style}>Red Diamond Price Per Carat</h2>
      <p style={pStyle}>
        Short answer: a lab red costs about {fmt(l1.p50)} per carat at 1 carat. A natural red costs millions per carat. These are middle prices for a round lab red in VS1, the most common grade.
      </p>
      <Table
        head={["Carat", "Lab red price", "Per carat", "Most sell for", "Real example", "What this means"]}
        rows={[1, 1.5, 2, 3, 4, 5].map((ct) => {
          const b = lab(ct);
          return [`${ct} ct`, <EL key="a" v={b.p50} b={b} />, <EL key="b" v={b.p50 / ct} b={b} />, `${fmt(b.p10)}–${fmt(b.p90)}`, S(exAny("lab", [`Fancy:${ct}`]), false),
            ct <= 1 ? "The smallest lab reds we found start here." : ct <= 2 ? "The sweet spot for a red ring." : ct <= 3 ? "A bold red that turns heads." : "Huge reds still cost under $5,000."];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> Lab red prices rise gently with size. Going from 1 to 5 carats costs about {(l5.p50 / l1.p50).toFixed(1)} times as much for 5 times the weight.</p>
      <Quote>I&apos;ve held a 2 carat lab red next to a natural pink a tenth its size. The lab red cost less, and the color was far stronger.</Quote>

      <h2 style={h2Style}>The 0.04% Problem: Why Natural Red Costs Millions</h2>
      <p style={pStyle}>
        Natural red is the rarest diamond color. <Ext href={SRC.giaRed}>GIA studied</Ext> more than a million natural fancy-color diamonds. Mostly red stones were about 0.07%, and pure Fancy Red was about 0.04%.
      </p>
      <p style={pStyle}>
        We call this the 0.04% Problem. So few exist that there&apos;s no retail market to price them. Auctions set the price instead.
      </p>
      <Table
        head={["Natural red sale", "Price", "Per carat", "What this means"]}
        rows={[
          [`${AUCTION.ct} ct Fancy Red`, fmt(AUCTION.price), "$2.44M", <span key="a">A world auction record at the time (<Ext href={SRC.jck}>JCK</Ext>, 2014).</span>],
          [`${AUCTION.ct2} ct Fancy Orangy Red`, fmt(AUCTION.price2), "about $1.45M", <span key="b">Sold far above its $150,000 high estimate (<Ext href={SRC.heritage}>report</Ext>, 2022).</span>],
          ["1 ct lab-grown red", <EL key="c" v={l1.p50} b={l1} />, <EL key="d" v={l1.p50} b={l1} />, "Same red look, at a tiny share of the price."],
        ]}
      />
      <p style={pStyle}><strong>Verdict:</strong> Natural red is a collector&apos;s stone. Auction prices are the top of the market, so treat them as a ceiling, not a price tag.</p>

      <h2 style={h2Style}>The One-Grade Rule: Why Hue Matters More Than Intensity</h2>
      <p style={pStyle}>
        Most colored diamonds get grades like Fancy Intense or Fancy Vivid. Red doesn&apos;t. GIA gives red only one grade, &ldquo;Fancy&rdquo;.
      </p>
      <p style={pStyle}>
        We call this the One-Grade Rule. With no intensity ladder, the second color in the name does the work. In our lab data, a purplish red costs about {pct(purplish)}% {purplish >= 0 ? "more" : "less"} than a pure red.
      </p>
      <Table
        head={["1 ct lab red, round, VS1", "Middle price", "Lab reds we found", "What this means"]}
        rows={[["Pure red", ""], ["Purplish red", "Purplish"]].map(([name, w]) => {
          const b = lab(1, { modifier: w });
          return [name, <EL key="a" v={b.p50} b={b} />, String(K.count("lab", "hues", w)), w ? "A cooler, berry red. Few for sale." : "The classic red most people want."];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> Pick the shade you love in photos and video. The price gap between pure and purplish red is small in lab stones.</p>

      <h2 style={h2Style}>Red Diamond Price by Shape and Clarity</h2>
      <p style={pStyle}>
        Shape matters more than clarity here. A round lab red costs about {pct(roundPrem)}% more than a cushion. VS2 costs only about {pct(vs2)}% less than VS1.
      </p>
      <Table
        head={["1 ct lab red, VS1", "Middle price", "What this means"]}
        rows={["Round", "Oval", "Cushion", "Emerald", "Pear", "Radiant", "Marquise"].map((s) => {
          const b = lab(1, { shape: s });
          return [s, <EL key="a" v={b.p50} b={b} />, s === "Round" ? "The most popular red shape, and the priciest." : s === "Cushion" || s === "Emerald" ? "Among the best value shapes." : "Priced between round and cushion."];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> Want the most red for your money? Choose a cushion or emerald in VS2. Compare shapes in our <Link href="/diamond-shapes-guide" style={gold}>diamond shapes guide</Link>.</p>

      <h2 style={h2Style}>Lab Red vs White Lab Diamond Price</h2>
      <p style={pStyle}>
        Color costs a little extra in lab diamonds. A 1 carat lab red costs about {redVsWhite.toFixed(1)} times a white lab diamond in G VS1. Both are real diamonds.
      </p>
      <Table
        head={["1 ct lab diamond", "Middle price", "What this means"]}
        rows={[
          ["Red, round, VS1", <EL key="a" v={l1.p50} b={l1} />, "A rare color made affordable."],
          ["White, round, G VS1", <a key="b" href={labSearchUrl({ shape: "round", carat: 1, color: "G", clarity: "VS1" })} target="_blank" rel="sponsored noopener noreferrer" style={gold}>{fmt(white1)}</a>, "The everyday lab diamond price."],
        ]}
      />
      <p style={pStyle}><strong>Verdict:</strong> A lab red costs more than a white lab diamond. It still costs a tiny share of a natural red, pink or blue. See white lab prices in our <Link href="/lab-diamond-price-calculator" style={gold}>lab diamond price calculator</Link>.</p>

      <h2 style={h2Style}>Red vs Pink vs Other Lab Colors: 1 Carat Prices</h2>
      <p style={pStyle}>
        Red is one of the pricier lab colors. A 1 carat lab red costs more than lab pink, blue or green. Here&apos;s how the colors compare at the same size.
      </p>
      <Table
        head={["1 ct lab-grown diamond", "Middle price", "What this means"]}
        rows={(["red", "purple", "yellow", "pink", "orange", "blue", "brown", "green"] as const).map((c) => {
          const f = CM.facts[c].Lab, it = f.intensities?.[0]?.[0] ?? "Fancy", sh = f.shapes?.[0]?.[0] ?? "Round", cl = f.clarities?.find(([q]) => q !== "CO")?.[0] ?? "VS1";
          const b = coloredBand(CM, { color: c, kind: "lab", intensity: it, carat: 1, clarity: cl, shape: sh, modifier: "" });
          const name = c[0].toUpperCase() + c.slice(1);
          return [c === "red" ? "Red (this page)" : <Link key="n" href={COLORED_PAGES[c]!} style={gold}>{name}</Link>, <a key="p" href={coloredSearchUrl(c, "lab", b)} target="_blank" rel="sponsored noopener noreferrer" style={gold}>{fmt(b.p50)}</a>,
            c === "red" ? "Fewer lab reds are made, so they cost more." : b.p50 > l1.p50 ? "Costs more than lab red at 1 carat." : "Costs less than lab red at 1 carat."];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> Every lab color costs between about {fmt(Math.min(...LAB1))} and {fmt(Math.max(...LAB1))} at 1 carat. Pick by the color you love, not the price gap.</p>
      <p style={pStyle}>
        Want red, but not a diamond? A ruby is a different stone, colored by chromium. Price one in our <Link href="/ruby-value-calculator" style={gold}>ruby value calculator</Link>.
      </p>

      <h2 style={h2Style}>How to Tell a Natural Red From a Lab Red</h2>
      <p style={pStyle}>
        You can&apos;t tell by eye. Both are real diamonds with the same hardness and sparkle. A gem lab tells them apart with special instruments.
      </p>
      <p style={pStyle}>
        So the report is everything. A natural red should come with a GIA report that says natural color. A lab red&apos;s report says lab-grown, and often notes a color treatment.
      </p>
      <p style={pStyle}>
        Be wary of any &ldquo;natural red&rdquo; offered near lab prices. At {fmt(l1.p50)}, a 1 carat red is a lab stone. A natural one would cost well over a million dollars.
      </p>

      <h2 style={h2Style}>Pros and Cons of Buying a Red Diamond</h2>
      <h3 style={h3Style}>Pros</h3>
      <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
        <li>Natural red is the rarest diamond color there is.</li>
        <li>Lab reds give you a strong red for about a thousand dollars per carat.</li>
        <li>Lab reds come big, up to {LAB.priciest![2].toFixed(0)} carats in our data.</li>
        <li>Red is harder and rarer than a ruby. Compare in our <Link href="/ruby-value-calculator" style={gold}>ruby value calculator</Link>.</li>
      </ul>
      <h3 style={h3Style}>Cons</h3>
      <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
        <li>Natural reds almost never reach stores, so you can&apos;t shop around.</li>
        <li>Auction prices make natural red a collector&apos;s purchase.</li>
        <li>Lab reds lose most of their value once bought.</li>
        <li>Only {LAB.n} lab reds were for sale. That means fewer shapes to choose from than in pink or blue.</li>
      </ul>

      <h2 style={h2Style}>Expert Summary</h2>
      <p style={pStyle}>
        <Link href="/about-farzana" style={gold}>Farzana Hasan, diamond expert</Link>, went through the lab red data and the auction records behind this page. A natural red is a museum-level stone. For a ring, a lab red near 1.5 carats at about <EL v={lab(1.5).p50} b={lab(1.5)} /> is the smart pick.
      </p>
      <Quote>I tell clients who love red to buy the lab stone and enjoy it. A natural red is something you chase for years, not something you order.</Quote>

      <h2 style={h2Style}>Best For</h2>
      <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
        <li><strong>A red engagement ring:</strong> a 1 to 2 carat lab red, like {S(exAny("lab", ["Fancy:1.5", "Fancy:2"]), false)}.</li>
        <li><strong>Tight budget:</strong> a 1 carat cushion or emerald lab red, like {S(exAny("lab", ["Fancy:1"]), false)}.</li>
        <li><strong>Statement piece:</strong> a 3 to 5 carat lab red, like {S(exAny("lab", ["Fancy:5", "Fancy:3"]), false)}.</li>
        <li><strong>Collectors:</strong> a natural red through an auction house, with a GIA report.</li>
      </ul>
    </ColoredPageShell>
  );
}
