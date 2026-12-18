import type { Metadata } from "next";
import Link from "next/link";
import { kit, fmt, pct, CM, metaFor, ColoredPageShell, h2Style, h3Style, pStyle, gold, Quote, Table, Ext, Summary, type FAQ } from "@/components/ColoredKit";

const K = kit("green");
const SLUG = "green-diamond-price-calculator";
const YEL1 = kit("yellow").nat(1, { intensity: "Fancy" }).p50;
const { nat, lab, S, EN, EL, ex, NAT, LAB, count } = K;
const n1 = nat(1), l1 = lab(1), n2 = nat(2);
const pure1 = nat(1, { modifier: "" }), yellowish1 = nat(1, { modifier: "Yellowish" });
const pureX = pure1.p50 / n1.p50;
const iI = nat(1, { intensity: "Fancy Intense" }), iV = nat(1, { intensity: "Fancy Vivid" });
const nPure = count("natural", "hues", ""), nYG = count("natural", "hues", "Yellow");
const SRC = {
  gg: "https://www.gia.edu/gems-gemology/spring-2018-natural-color-green-diamonds-beautiful-conundrum",
  giaGreen: "https://4cs.gia.edu/en-us/blog/green-diamond/",
};

const TITLE = `Green Diamond Price Calculator: Pure Green Costs ${pureX.toFixed(1)}× More`;
const HOOK = TITLE.split(": ").slice(1).join(": ");
const DESC = `Free green diamond price calculator. See natural and lab green diamond prices per carat by hue, intensity and size from ${(NAT.n! + LAB.n!).toLocaleString("en-US")} real listings.`;
export const metadata: Metadata = metaFor(SLUG, TITLE, DESC, "Green");

const FAQS: FAQ[] = [
  { q: "How much does a green diamond cost?", a: `A 1 carat natural Fancy Yellow Green costs about ${fmt(n1.p50)}. A pure Fancy Green costs about ${fmt(pure1.p50)}. A 1 carat lab green costs about ${fmt(l1.p50)}.`, link: "nat" },
  { q: "How much is 1 carat of green diamond?", a: `About ${fmt(n1.p50)} for a natural Fancy Yellow Green cushion in SI1. Most sell between ${fmt(n1.p10)} and ${fmt(n1.p90)}. Stronger and purer greens cost much more.`, link: "nat" },
  { q: "How much would a 2 carat green diamond cost?", a: `About ${fmt(n2.p50)} for a natural Fancy Yellow Green. A pure green at 2 carats costs about ${fmt(nat(2, { modifier: "" }).p50)}. A 2 carat lab green costs about ${fmt(lab(2).p50)}.`, link: "nat" },
  { q: "What is the green diamond price per carat?", a: `The middle natural green in our data costs ${fmt(NAT.medianPerCarat!)} per carat. The middle lab green costs ${fmt(LAB.medianPerCarat!)} per carat. Natural prices climb fast with size and color strength.`, link: "nat" },
  { q: "What is the value of a green diamond?", a: `It depends on how pure and strong the green is. In our data, a pure green costs about ${pureX.toFixed(1)} times a yellow green. Fancy Vivid costs about ${(iV.p50 / n1.p50).toFixed(1)} times Fancy.`, link: "nat" },
  { q: "Are green diamonds expensive?", a: `Natural greens are. Even a soft yellow green costs about ${fmt(n1.p50)} at 1 carat. Lab greens are cheap at about ${fmt(l1.p50)}.`, link: "nat" },
  { q: "Do green diamonds cost more?", a: `More than yellow or brown, less than red or blue in most cases. Pure greens cost the most, and most natural greens have yellow in them.` },
  { q: "How rare are green diamonds?", a: `Very rare, especially pure green. In our scan, only ${nPure} of ${NAT.n} natural greens were pure green. Most were yellow green.` },
  { q: "Is green diamond natural?", a: `It can be. Natural greens get their color from radiation in the earth over millions of years. Lab and treated greens exist too, so check the report.` },
  { q: "Is green diamond real?", a: `Yes. Natural and lab greens are both real diamonds. Green glass, tsavorite and emerald are different stones.` },
  { q: "Is a green diamond an emerald?", a: `No. An emerald is beryl, a softer gem. A green diamond is carbon and much harder. Price emeralds in our emerald value calculator.` },
  { q: "How is a green diamond made?", a: `In nature, radiation knocks carbon atoms out of place and creates green color. GIA says this is the most common cause of natural green. In labs, greens are grown and often treated after growth.` },
  { q: "What do green diamonds look like?", a: `Most look minty or yellow green, not emerald green. Pure, strong greens are rare. Some show green only near the surface.` },
  { q: "What are green diamonds called?", a: `GIA calls them Fancy Green, with grades like Fancy Intense Green. Many have a second color in the name, like Fancy Yellow Green.` },
  { q: "Are green diamonds worth anything?", a: `Natural greens hold real value. Lab greens resell for little, often losing up to 90% of the price.` },
  { q: "What is the most expensive diamond color?", a: `Natural red, then blue and pink. Pure natural green sits close behind and is one of the rarest colors.` },
  { q: "Can green diamonds be lab grown?", a: `Yes. Labs grow plenty: ${LAB.n} lab green diamonds were for sale, every one IGI-graded. Most are Fancy Vivid Green.` },
  { q: "How much is a lab grown green diamond?", a: `About ${fmt(l1.p50)} at 1 carat, ${fmt(lab(2).p50)} at 2 carats and ${fmt(lab(3).p50)} at 3 carats. Those are middle prices for a Fancy Vivid cushion in VS1.`, link: "lab" },
  { q: "Are lab green diamonds expensive?", a: `No. A 1 carat lab green costs about ${fmt(l1.p50)}. That's close to a white lab diamond of the same size.`, link: "lab" },
  { q: "What is a green lab diamond?", a: `A real diamond grown in a factory, with a green color. Its report says lab-grown and often notes a color treatment.` },
  { q: "Can you have green diamonds in an engagement ring?", a: `Yes. Diamond is hard enough for daily wear in any color. A lab green gives you a vivid color at a ring budget.` },
  { q: "What is the price of a real green diamond?", a: `The cheapest natural green we found was ${fmt(NAT.minPrice!)}. The priciest was ${fmt(NAT.maxPrice!)}. A real lab green starts at ${fmt(LAB.minPrice!)}.`, link: "nat" },
  { q: "How much is a natural green diamond worth?", a: `Natural greens in our data sold from ${fmt(NAT.minPrice!)} to ${fmt(NAT.maxPrice!)}. The middle price was ${fmt(NAT.medianPrice!)}, for a typical size of ${NAT.medianCarat} carat. Pure, strong greens sit at the top of that range.`, link: "nat" },
  { q: "Is green diamond more expensive than yellow?", a: `Yes. A 1 carat natural Fancy Yellow Green costs about ${fmt(n1.p50)}. A 1 carat natural Fancy Yellow costs about ${fmt(YEL1)}. Pure green costs more again.`, link: "nat" },
  { q: "Are green diamonds rare?", a: `Yes. Green is one of the rarest natural diamond colors. In our scan, we found ${NAT.n} natural greens against ${CM.natural.counts.yellow?.toLocaleString("en-US")} natural yellows.` },
  { q: "What is the green diamond price per gram?", a: `Multiply the per-carat price by five, since 1 gram is 5 carats. A natural yellow green at 1 carat works out to about ${fmt(n1.p50 * 5)} per gram. A lab green works out to about ${fmt(l1.p50 * 5)} per gram.`, link: "nat" },
  { q: "How much is a 7 carat green diamond?", a: `A 7 carat lab green costs about ${fmt(lab(7).p50)}. Natural greens this big almost never come up for sale.`, link: "lab" },
  { q: "Why is 1 carat green so much more than half a carat?", a: `Big natural greens are much rarer. In our data, a 1 carat yellow green costs about ${(n1.p50 / nat(0.5).p50).toFixed(1)} times a half carat. Lab greens don't jump like that.`, link: "nat" },
];

const STEPS = [
  { name: "Choose mined or lab green", text: "Natural greens cost thousands. Lab greens cost hundreds." },
  { name: "Pick the hue", text: "Yellow green, yellowish green or pure green. Pure green costs the most." },
  { name: "Pick the intensity", text: "Fancy, Fancy Intense or Fancy Vivid, from the GIA report." },
  { name: "Set shape, carat and clarity", text: "Match the report. Color matters far more than clarity in greens." },
  { name: "Check your quote", text: "Enter the price you were quoted. If it's high, look at the real greens listed below it." },
];

export default function GreenDiamondPriceCalculatorPage() {
  return (
    <ColoredPageShell
      color="green" slug={SLUG} title={TITLE} desc={DESC} hook={HOOK}
      intro={<>Our green diamond price calculator shows the fair green diamond price for any hue, intensity and size. It prices natural and lab-grown greens from {(NAT.n! + LAB.n!).toLocaleString("en-US")} real stones.</>}
      about={["Green diamond", "Green diamond price", "Green diamond price per carat", "Natural green diamond", "Lab-grown green diamond"]}
      faqs={FAQS} steps={STEPS} start={{ lab: { modifier: "" } }}
      stepsQuote={<>When I grade a green, I look at it from the side too. Some greens only have color near the surface, and that shows up from an angle.</>}
    >
      <Summary
        items={[
          <><strong>Most natural greens are yellow green.</strong> A 1 ct Fancy Yellow Green costs about <EN v={n1.p50} b={n1} />.</>,
          <><strong>Pure green costs far more.</strong> About <EN v={pure1.p50} b={pure1} /> at 1 ct, or {pureX.toFixed(1)}× yellow green.</>,
          <><strong>Stronger green, much higher price.</strong> Fancy Intense costs {(iI.p50 / n1.p50).toFixed(1)}× Fancy at 1 ct.</>,
          <><strong>Lab green gives the purest green for less.</strong> A 1 ct lab Fancy Vivid Green costs about <EL v={l1.p50} b={l1} />.</>,
          <>→ Best value natural pick: {S(ex("natural", "Fancy:1"))}. Best lab pick: {S(ex("lab", "Fancy Vivid:2"))}.</>,
        ]}
        priority={<>Priority: decide how pure a green you want. That choice moves the price more than size or clarity.</>}
      />

      <Table
        head={["Quick pick", "Real green diamond", "What this means"]}
        rows={[
          ["Entry natural", S(ex("natural", "Fancy:0.5")), "A real natural green at a modest budget."],
          ["Best value natural", S(ex("natural", "Fancy:1")), "A full carat of natural green."],
          ["Stronger color", S(ex("natural", "Fancy Intense:1")), "A clearly green stone. Costs much more."],
          ["Best value lab", S(ex("lab", "Fancy Vivid:2")), "A vivid green for a few hundred dollars."],
        ]}
      />
      <p style={pStyle}><strong>Verdict:</strong> A natural yellow green is the value entry into green. For a pure, vivid green on a ring budget, lab-grown is the realistic choice.</p>
      <p style={pStyle}>
        Our <Link href="/colored-diamond-price-calculator" style={gold}>colored diamond price calculator</Link> ranks green against all nine colors. The <Link href="/yellow-diamond-price-calculator" style={gold}>yellow diamond price calculator</Link> covers green&apos;s most common partner.
      </p>

      <h2 style={h2Style}>Green Diamond Price Per Carat</h2>
      <p style={pStyle}>
        Short answer: a natural yellow green costs thousands per carat and climbs fast with size. A lab green costs a few hundred per carat. These are middle prices for a Fancy Yellow Green cushion in SI1, the most common grade.
      </p>
      <Table
        head={["Carat", "Natural yellow green", "Per carat", "Lab Fancy Vivid green", "Real natural example", "What this means"]}
        rows={[0.5, 1, 1.5, 2, 3].map((ct) => {
          const b = nat(ct), lb = lab(Math.max(0.5, ct));
          return [`${ct} ct`, <EN key="a" v={b.p50} b={b} />, <EN key="b" v={b.p50 / ct} b={b} />, <EL key="c" v={lb.p50} b={lb} />, S(ex("natural", `Fancy:${ct}`), false),
            ct <= 0.5 ? "A natural green accent." : ct <= 1 ? "The most common natural green size." : ct <= 2 ? "Per-carat price climbs fast here." : "Very few natural greens this big."];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> The 1 carat green diamond price for a natural yellow green is about <EN v={n1.p50} b={n1} />.</p>
      <p style={pStyle}>Natural green costs about {((n2.p50 / 2) / (nat(0.5).p50 / 0.5)).toFixed(1)} times more per carat at 2 carats than at half a carat. Lab green stays near {fmt(l1.p50)} per carat.</p>
      <Quote>I&apos;ve shown clients a 1 carat natural yellow green next to a 2 carat lab green. They love the natural one&apos;s story and the lab one&apos;s color.</Quote>
      <p style={pStyle}>→ Pick: {S(ex("natural", "Fancy:1.5"))}.</p>

      <h2 style={h2Style}>The Yellow-Green Discount: Why Hue Matters Most</h2>
      <p style={pStyle}>
        Most natural greens have yellow in them. In our scan, {nYG} of {NAT.n} natural greens were Yellow Green, and only {nPure} were pure green.
      </p>
      <p style={pStyle}>
        We call this the Yellow-Green Discount. The yellow lowers the price a lot. A pure green costs about {pureX.toFixed(1)} times a yellow green of the same size and grade.
      </p>
      <Table
        head={["1 ct natural Fancy, SI1", "Middle price", "Natural greens we found", "What this means"]}
        rows={[["Pure green", ""], ["Yellowish green", "Yellowish"], ["Yellow green", "Yellow"]].map(([name, w]) => {
          const b = nat(1, { modifier: w });
          return [name, <EN key="a" v={b.p50} b={b} />, String(count("natural", "hues", w)),
            !w ? "The rarest look. Few for sale." : w === "Yellowish" ? "Mostly green with a warm hint." : "Minty, warm green. The best value."];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> Yellowish green sits in the middle at about <EN v={yellowish1.p50} b={yellowish1} />. Many people like it best, because it reads as green without the pure-green price.</p>

      <h2 style={h2Style}>Green Diamond Price by Intensity</h2>
      <p style={pStyle}>
        Intensity is the next big lever. GIA grades greens from Faint to Fancy Vivid. Each step up costs much more for the same size.
      </p>
      <Table
        head={["1 ct natural yellow green, SI1", "Middle price", "vs Fancy", "Natural greens we found", "What this means"]}
        rows={(["Fancy", "Fancy Intense", "Fancy Vivid"] as const).map((it) => {
          const b = nat(1, { intensity: it });
          return [it, <EN key="a" v={b.p50} b={b} />, `${(b.p50 / n1.p50).toFixed(1)}×`, String(count("natural", "intensities", it)),
            it === "Fancy" ? "Soft green. The most common grade." : it === "Fancy Intense" ? "Clearly green in any light." : "Rare. Our estimate is a rough guide."];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> Fancy Intense is a big jump in price and color. Only {count("natural", "intensities", "Fancy Vivid")} Fancy Vivid greens were for sale, so treat Vivid prices as rough.</p>

      <h2 style={h2Style}>The Radiation Skin: Why Natural Green Is So Rare</h2>
      <p style={pStyle}>
        Natural green comes from radiation. <Ext href={SRC.gg}>GIA research</Ext> says radiation damage is the most common cause, behind nearly half the natural greens it sees. The radiation usually comes from nearby rocks.
      </p>
      <p style={pStyle}>
        We call this the Radiation Skin. Often the green sits only near the surface of the rough crystal. Cutting can grind much of it away, so well-colored greens are scarce.
      </p>
      <p style={pStyle}>
        Treated greens exist too. GIA notes labs have colored diamonds with radiation since the late 1940s. It can&apos;t always prove a green&apos;s color is natural, so the report wording matters.
      </p>

      <h2 style={h2Style}>Lab Grown Green Diamond Price</h2>
      <p style={pStyle}>
        Lab greens are cheap and come in strong colors. Half the lab greens we found were over {LAB.medianCarat} carats. Here&apos;s what a Fancy Vivid Green cushion in VS1 costs.
      </p>
      <Table
        head={["Carat", "Lab price", "Most sell for", "Real lab example", "What this means"]}
        rows={[0.5, 1, 2, 3, 5].map((ct) => {
          const b = lab(ct);
          return [`${ct} ct`, <EL key="a" v={b.p50} b={b} />, `${fmt(b.p10)}–${fmt(b.p90)}`, S(ex("lab", `Fancy Vivid:${ct}`), false),
            ct <= 1 ? `Less than the cheapest natural green we found (${fmt(NAT.minPrice!)}).` : ct <= 3 ? "A bold green center stone." : "A huge green for about two thousand dollars."];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> Lab green gives you a vivid, pure green that natural stones rarely match at any budget. White lab stones are in our <Link href="/lab-diamond-price-calculator" style={gold}>lab diamond price calculator</Link>.</p>

      <h2 style={h2Style}>Green Diamond Price Per Gram, and 7 Carat Greens</h2>
      <p style={pStyle}>
        Diamonds are sold by the carat, not the gram. One carat weighs 0.2 grams, so 1 gram equals 5 carats. To get a price per gram, multiply the per-carat price by five.
      </p>
      <Table
        head={["Green diamond", "Per carat", "Per gram (5 ct)", "What this means"]}
        rows={[
          ["Natural yellow green, 1 ct", <EN key="a" v={n1.p50} b={n1} />, <EN key="b" v={n1.p50 * 5} b={n1} />, "A gram of 1 carat natural greens."],
          ["Lab Fancy Vivid, 1 ct", <EL key="c" v={l1.p50} b={l1} />, <EL key="d" v={l1.p50 * 5} b={l1} />, "A gram of 1 carat lab greens."],
          ["Lab Fancy Vivid, 5 ct", <EL key="e" v={lab(5).p50 / 5} b={lab(5)} />, <EL key="f" v={lab(5).p50} b={lab(5)} />, "One 5 carat lab green weighs a gram."],
        ]}
      />
      <p style={pStyle}><strong>Verdict:</strong> Per-gram prices only make sense for small stones bought in lots. For one stone, compare by carat and grade.</p>
      <p style={pStyle}>
        What about a 7 carat green? Natural greens that big almost never appear for sale. A 7 carat lab green costs about <EL v={lab(7).p50} b={lab(7)} />, with most between {fmt(lab(7).p10)} and {fmt(lab(7).p90)}.
      </p>
      <Quote>When I&apos;m asked about big natural greens, I&apos;m honest. Most people will never see one for sale. A big lab green gives you that look today.</Quote>

      <h2 style={h2Style}>Green Diamond vs Emerald</h2>
      <p style={pStyle}>
        An emerald is the classic green gem, but it&apos;s softer and often has visible inclusions. A green diamond is harder and sparkles more. Price emeralds in our <Link href="/emerald-value-calculator" style={gold}>emerald value calculator</Link>.
      </p>
      <p style={pStyle}>
        For daily wear, a lab green diamond is the tough, affordable pick. A natural emerald gives you a deep, velvety green that diamonds rarely show.
      </p>

      <h2 style={h2Style}>Does Shape or Clarity Change Green Prices?</h2>
      <p style={pStyle}>
        A little. Round greens cost the most, and radiant and heart cost the least. VS1 costs about {pct(nat(1, { clarity: "VS1" }).p50 / n1.p50 - 1)}% more than SI1 in natural greens.
      </p>
      <Table
        head={["1 ct natural yellow green, SI1", "Middle price", "What this means"]}
        rows={["Round", "Oval", "Cushion", "Pear", "Radiant", "Heart"].map((sh) => {
          const b = nat(1, { shape: sh });
          return [sh, <EN key="a" v={b.p50} b={b} />, sh === "Round" ? "The priciest green shape." : sh === "Radiant" || sh === "Heart" ? "Among the best value shapes." : "Close to cushion prices."];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> Pick a radiant or cushion for the most color per dollar. Keep clarity at SI1 or VS2.</p>

      <h2 style={h2Style}>Pros and Cons of Buying a Green Diamond</h2>
      <h3 style={h3Style}>Pros</h3>
      <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
        <li>A pure natural green is a true rarity. Only a handful sell each year.</li>
        <li>Yellow greens give you a natural green for far less than pure green.</li>
        <li>Lab greens give a vivid, pure green for a few hundred dollars.</li>
        <li>Much harder than an emerald, so it suits everyday rings.</li>
      </ul>
      <h3 style={h3Style}>Cons</h3>
      <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
        <li>Pure natural greens are scarce. Only {nPure} were for sale.</li>
        <li>GIA can&apos;t always prove a green&apos;s color is natural.</li>
        <li>Some greens have color only near the surface.</li>
        <li>Lab greens lose most of their value once bought.</li>
      </ul>

      <h2 style={h2Style}>Expert Summary</h2>
      <p style={pStyle}>
        <Link href="/about-farzana" style={gold}>Farzana Hasan, diamond expert</Link>, sorted the green listings by hue before we built these tables. For natural green, a 1 carat yellow green at about <EN v={n1.p50} b={n1} /> is the value point. For a pure, vivid green, a 2 carat lab green at about <EL v={lab(2).p50} b={lab(2)} /> wins.
      </p>

      <h2 style={h2Style}>Best For</h2>
      <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
        <li><strong>Natural on a budget:</strong> a Fancy Yellow Green, like {S(ex("natural", "Fancy:1"), false)}.</li>
        <li><strong>Stronger natural color:</strong> a Fancy Intense green, like {S(ex("natural", "Fancy Intense:1"), false)}.</li>
        <li><strong>Vivid pure green:</strong> a 2 to 3 carat lab green, like {S(ex("lab", "Fancy Vivid:3"), false)}.</li>
        <li><strong>Green, but not a diamond:</strong> an emerald, priced in our <Link href="/emerald-value-calculator" style={gold}>emerald value calculator</Link>.</li>
      </ul>
    </ColoredPageShell>
  );
}
