import type { Metadata } from "next";
import Link from "next/link";
import dModel from "@/data/price-model.json";
import { estimatePrice, blueNileSearchUrl, type PriceModel } from "@/lib/priceModel";
import { kit, fmt, fmtK, pct, metaFor, ColoredPageShell, h2Style, h3Style, pStyle, gold, aff, Quote, Table, Ext, Summary, type FAQ } from "@/components/ColoredKit";

const K = kit("brown");
const D = dModel as unknown as PriceModel;
const SLUG = "brown-diamond-price-calculator";
const { nat, lab, S, EN, EL, ex, NAT, LAB, count } = K;
const n1 = nat(1), l1 = lab(1), n2 = nat(2), n3 = nat(3), n5 = nat(5);
const hue = (w: string) => nat(1, { modifier: w });
const pinkB = hue("Pink"), pureB = hue(""), orangeB = hue("Orange");
const white = (ct: number, clarity = "VS1") => estimatePrice(D, { origin: "natural", shape: "cushion", carat: ct, color: "G", clarity }).typical;
const bVS1 = (ct: number) => nat(ct, { clarity: "VS1" }).p50;
const SRC = {
  gg: "https://www.gia.edu/gems-gemology/winter-2018-natural-color-pink-purple-red-brown-diamonds",
  magic: "https://www.gia.edu/gia-news-research-worlds-fascination-fancy-colored-diamonds",
};

const TITLE = `Brown Diamond Price Calculator: 1ct Chocolate Diamond for ${fmtK(n1.p50)}`;
const HOOK = TITLE.split(": ").slice(1).join(": ");
const DESC = `Free brown diamond price calculator. See chocolate and champagne diamond prices per carat by hue and size from ${NAT.n! + LAB.n!} real listings.`;
export const metadata: Metadata = metaFor(SLUG, TITLE, DESC, "Brown");

const FAQS: FAQ[] = [
  { q: "How much is a brown diamond worth?", a: `A 1 carat natural Fancy Yellow Brown costs about ${fmt(n1.p50)}. Most sell between ${fmt(n1.p10)} and ${fmt(n1.p90)}. A 1 carat lab brown costs about ${fmt(l1.p50)}.`, link: "nat" },
  { q: "How much is a 1 carat chocolate diamond?", a: `About ${fmt(n1.p50)} for a natural brown cushion in SI1. A pinkish or pink brown costs more. A lab-grown 1 carat brown costs about ${fmt(l1.p50)}.`, link: "nat" },
  { q: "What is the brown diamond price per carat?", a: `The middle natural brown in our data costs ${fmt(NAT.medianPerCarat!)} per carat. The middle lab brown costs ${fmt(LAB.medianPerCarat!)} per carat. Bigger natural browns cost more per carat.` },
  { q: "What is the chocolate diamond price per carat?", a: `About ${fmt(n1.p50)} per carat at 1 carat, and about ${fmt(n3.p50 / 3)} per carat at 3 carats. Those are natural brown cushions in SI1.`, link: "nat" },
  { q: "How much is a 2 carat brown diamond?", a: `About ${fmt(n2.p50)} for a natural brown cushion in SI1. A 2 carat lab brown costs about ${fmt(lab(2).p50)}.`, link: "nat" },
  { q: "How much is a 3 carat brown diamond?", a: `About ${fmt(n3.p50)} for a natural brown. Most sell between ${fmt(n3.p10)} and ${fmt(n3.p90)}. A 3 carat lab brown costs about ${fmt(lab(3).p50)}.`, link: "nat" },
  { q: "How much is a 5 carat brown diamond?", a: `About ${fmt(n5.p50)} for a natural brown cushion. A 5 carat lab brown costs about ${fmt(lab(5).p50)}.`, link: "nat" },
  { q: "Is a brown diamond expensive?", a: `No. Brown is the cheapest natural fancy color in our data. A 1 carat natural brown costs about ${fmt(n1.p50)}.`, link: "nat" },
  { q: "Are brown diamonds worth money?", a: `Yes, but less than most colors. Natural browns hold some value, though resale is below retail. Lab browns resell for very little.` },
  { q: "Is a brown diamond worth anything?", a: `Yes. Natural browns sold from ${fmt(NAT.minPrice!)} to ${fmt(NAT.maxPrice!)} in our scan. Strong, warm browns with pink or orange sell for the most.`, link: "nat" },
  { q: "Are brown diamonds real?", a: `Yes. Brown diamonds are real diamonds, natural or lab-grown. Smoky quartz and brown glass are different stones.` },
  { q: "What is a brown diamond called?", a: `GIA calls it a Fancy Brown, often with a second color, like Fancy Yellow Brown. Sellers use names like champagne, cognac and chocolate.` },
  { q: "What is a chocolate diamond?", a: `A brown diamond, usually a deep brown. "Chocolate Diamonds" is a trademark of the jeweler Le Vian. Other sellers sell similar stones as brown or cognac diamonds.` },
  { q: "Are chocolate diamonds actually brown diamonds?", a: `Yes. A chocolate diamond is a brown diamond with a brand name. The GIA report will say Fancy Brown, not chocolate.` },
  { q: "Who makes the chocolate diamonds?", a: `The name "Chocolate Diamonds" belongs to the jeweler Le Vian. The stones themselves are natural brown diamonds.` },
  { q: "Is a chocolate diamond rare?", a: `No. Brown is one of the most common fancy colors. That's why brown diamonds cost less than other colors.` },
  { q: "Why are chocolate diamonds so expensive?", a: `Branded jewelry prices include design, metal and brand. A loose 1 carat natural brown costs about ${fmt(n1.p50)}. Compare loose-stone prices before you pay a brand premium.`, link: "nat" },
  { q: "Are chocolate diamonds worth it?", a: `If you love the warm color, yes. You get a natural diamond for less than a white one of the same size. Don't buy one expecting to resell at a profit.` },
  { q: "How much does a chocolate diamond ring cost?", a: `The stone is only part of it. A loose 1 carat natural brown costs about ${fmt(n1.p50)}. The setting adds the cost of the metal and work.`, link: "nat" },
  { q: "Can chocolate diamonds be lab grown?", a: `Yes. ${LAB.n} lab-grown browns were for sale in our scan, all IGI-graded. A 1 carat lab brown costs about ${fmt(l1.p50)}.`, link: "lab" },
  { q: "What is a light brown diamond?", a: `A brown diamond with a soft, pale color. Sellers often call it champagne. It usually costs less than a deep brown with a pink or orange tint.` },
  { q: "How much is a reddish or pink brown diamond?", a: `More than plain brown. In our data, a 1 carat natural Pink Brown costs about ${fmt(pinkB.p50)}. An Orange Brown costs about ${fmt(orangeB.p50)}.`, link: "nat" },
  { q: "How much is a golden brown diamond?", a: `Golden browns are usually yellow brown. A 1 carat natural Fancy Yellow Brown costs about ${fmt(n1.p50)} in our data.`, link: "nat" },
  { q: "Where are brown diamonds found?", a: `Many mines produce them. Australia's Argyle mine, now closed, was famous for browns as well as pinks.` },
  { q: "Is a brown diamond cheaper than a white diamond?", a: `Often. A 1 carat natural brown in VS1 costs about ${fmt(bVS1(1))}. A 1 carat white G VS1 cushion costs about ${fmt(white(1))}.`, link: "nat" },
  { q: "Do brown diamonds look good in engagement rings?", a: `Yes, especially in rose or yellow gold. A warm brown looks unique and hides everyday dirt better than white.` },
  { q: "Are lab brown diamonds cheaper than natural?", a: `Yes. A 1 carat lab brown costs about ${fmt(l1.p50)}. A 1 carat natural brown costs about ${fmt(n1.p50)}.`, link: "lab" },
  { q: "What is a champagne diamond worth?", a: `A champagne diamond is a light brown. Our data doesn't list light browns separately. A 1 carat natural Fancy Yellow Brown costs about ${fmt(n1.p50)}. Paler browns usually cost less than stronger ones, so expect a champagne to cost a little less.`, link: "nat" },
  { q: "Which color diamond is the cheapest?", a: `Brown. In our data it had the lowest price per carat of any natural fancy color.` },
];

const STEPS = [
  { name: "Natural brown or lab brown", text: "Natural browns cost a few thousand per carat. Lab browns cost a few hundred." },
  { name: "Pick the hue", text: "Yellow brown, orange brown, pink brown or pure brown. Pink brown costs the most." },
  { name: "Set shape and carat", text: "Cushion, pear and round are the most common natural brown shapes." },
  { name: "Choose clarity", text: "SI1 or SI2 is common. Color hides small flaws in browns." },
  { name: "Check your quote", text: "Enter the jeweler's price. Compare it with loose browns, not branded chocolate pieces." },
];

export default function BrownDiamondPriceCalculatorPage() {
  return (
    <ColoredPageShell
      color="brown" slug={SLUG} title={TITLE} desc={DESC} hook={HOOK} start={{ lab: { modifier: "" } }}
      intro={<>Our brown diamond price calculator shows the fair brown diamond price for any hue, size and clarity. It prices natural and lab-grown chocolate, cognac and champagne diamonds from {NAT.n! + LAB.n!} real stones.</>}
      about={["Brown diamond", "Brown diamond price", "Chocolate diamond", "Champagne diamond", "Brown diamond price per carat"]}
      faqs={FAQS} steps={STEPS}
      stepsQuote={<>When I pick a brown for a client, I look for warmth. A brown with a hint of pink or orange glows. A flat brown can look muddy.</>}
    >
      <Summary
        items={[
          <><strong>Brown is the value fancy color.</strong> A 1 ct natural brown costs about <EN v={n1.p50} b={n1} />.</>,
          <><strong>Chocolate is a brand name.</strong> The GIA grade is Fancy Brown. Shop by the grade, not the label.</>,
          <><strong>Pink tones cost more.</strong> A 1 ct Pink Brown costs about <EN v={pinkB.p50} b={pinkB} />.</>,
          <><strong>Lab brown costs even less.</strong> A 1 ct lab brown costs about <EL v={l1.p50} b={l1} />.</>,
          <>→ Best value natural pick: {S(ex("natural", "Fancy:1"))}. Bigger pick: {S(ex("natural", "Fancy:2"))}.</>,
        ]}
        priority={<>Priority: choose the warmth you like first. Then buy size, since brown keeps big stones affordable.</>}
      />

      <Table
        head={["Quick pick", "Real brown diamond", "What this means"]}
        rows={[
          ["Entry natural", S(ex("natural", "Fancy:0.5")), "A natural fancy color for a few thousand dollars."],
          ["Best value natural", S(ex("natural", "Fancy:1")), "A full carat of natural color at a modest price."],
          ["Big natural", S(ex("natural", "Fancy:3")), "A big natural stone on a modest budget."],
          ["Best value lab", S(ex("lab", "Fancy:2")), "A 2 carat brown for a few hundred dollars."],
        ]}
      />
      <p style={pStyle}><strong>Verdict:</strong> Brown is where natural diamonds get big and affordable. A 1 to 2 carat natural brown is the value sweet spot.</p>
      <p style={pStyle}>
        Our <Link href="/colored-diamond-price-calculator" style={gold}>colored diamond price calculator</Link> puts brown at the budget end of nine colors. The <Link href="/orange-diamond-price-calculator" style={gold}>orange diamond price calculator</Link> covers brown&apos;s warmer neighbor.
      </p>

      <h2 style={h2Style}>Brown Diamond Price Per Carat</h2>
      <p style={pStyle}>
        Short answer: a natural brown costs about {fmt(n1.p50)} per carat at 1 carat. Bigger stones cost more per carat. These are middle prices for a Fancy Yellow Brown cushion in SI1, the most common grade.
      </p>
      <Table
        head={["Carat", "Natural brown", "Per carat", "Lab brown", "Real natural example", "What this means"]}
        rows={[0.5, 1, 2, 3, 4, 5].map((ct) => {
          const b = nat(ct), lb = lab(Math.max(1, ct));
          return [`${ct} ct`, <EN key="a" v={b.p50} b={b} />, <EN key="b" v={b.p50 / ct} b={b} />, ct >= 1 ? <EL key="c" v={lb.p50} b={lb} /> : <span key="c" style={{ color: "#999" }}>Not sold this small</span>, S(ex("natural", `Fancy:${ct}`), false),
            ct <= 0.5 ? "An easy entry into natural color." : ct <= 1 ? "The most popular size." : ct <= 2 ? "Big look, modest price." : "A large natural stone few colors can match on price."];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> Natural brown climbs per carat with size, but slowly next to other colors. A 3 carat natural brown costs about <EN v={n3.p50} b={n3} />.</p>
      <Quote>I&apos;ve set 3 carat natural browns for clients who wanted size on a budget. A white diamond that big would cost several times more.</Quote>
      <p style={pStyle}>→ Pick: {S(ex("natural", "Fancy:1.5"))}.</p>

      <h2 style={h2Style}>The Chocolate Label: Trade Names vs GIA Grades</h2>
      <p style={pStyle}>
        Brown diamonds go by many names. Sellers call them champagne, cognac or chocolate. &ldquo;Chocolate Diamonds&rdquo; is a trademark of the jeweler Le Vian.
      </p>
      <p style={pStyle}>
        We call this the Chocolate Label. The name can add a lot to the price. On the GIA report, the stone is simply a Fancy Brown.
      </p>
      <p style={pStyle}>
        So compare stones by grade, size and hue. Two browns that look the same can carry very different price tags because of the name alone.
      </p>
      <Table
        head={["Trade name", "What it usually means", "What this means"]}
        rows={[
          ["Champagne", "A light, soft brown", "Pale and subtle. Often the cheapest."],
          ["Cognac", "A rich, orangy brown", "Warm and glowing. Priced near orange brown."],
          ["Chocolate", "A deep, dark brown", "A brand name. Check the GIA grade and price."],
        ]}
      />
      <p style={pStyle}><strong>Verdict:</strong> Ignore the label and ask for the GIA grade. A loose 1 carat natural brown costs about <EN v={n1.p50} b={n1} />, branded or not.</p>

      <h2 style={h2Style}>The Pink-Brown Premium: How Hue Changes the Price</h2>
      <p style={pStyle}>
        Most natural browns have a second color. In our scan, {count("natural", "hues", "Yellow")} were Yellow Brown and {count("natural", "hues", "Pink")} were Pink Brown.
      </p>
      <p style={pStyle}>
        We call this the Pink-Brown Premium. A pink tint raises the price most, because pink is so valued. A Pink Brown costs about {(pinkB.p50 / n1.p50).toFixed(1)} times a Yellow Brown of the same size.
      </p>
      <Table
        head={["1 ct natural Fancy, SI1", "Middle price", "Natural browns we found", "What this means"]}
        rows={[["Yellow brown", "Yellow"], ["Orange brown", "Orange"], ["Pinkish brown", "Pinkish"], ["Pink brown", "Pink"]].map(([name, w]) => {
          const b = nat(1, { modifier: w });
          return [name, <EN key="a" v={b.p50} b={b} />, String(count("natural", "hues", w)),
            w === "Yellow" ? "Golden and warm. The best value." : w === "Orange" ? "Cognac-like glow. A small step up." : w === "Pinkish" ? "A rosy hint. Costs more." : "Rosy brown. The priciest brown."];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> Yellow brown gives the most size for the money. Pick pink brown if you want a rosy glow. Only {count("natural", "hues", "")} pure browns were for sale, so we don&apos;t lean on that estimate.</p>

      <h2 style={h2Style}>Brown vs White Diamond Price</h2>
      <p style={pStyle}>
        Brown often costs less than white at the same size and clarity. Here&apos;s the comparison in VS1, using a natural brown and a white diamond in G color.
      </p>
      <Table
        head={["Carat (cushion, VS1)", "Natural brown", "White, G color", "What this means"]}
        rows={[1, 2, 3].map((ct) => [`${ct} ct`, <EN key="b" v={bVS1(ct)} b={nat(ct)} />, <a key="w" href={blueNileSearchUrl({ origin: "natural", shape: "cushion", carat: ct, color: "G", clarity: "VS1" })} {...aff}>{fmt(white(ct))}</a>,
          bVS1(ct) < white(ct) ? `Brown saves you about ${pct(1 - bVS1(ct) / white(ct))}%.` : "White costs less at this size."])}
      />
      <p style={pStyle}><strong>Verdict:</strong> Brown is the cheapest way to get a big natural diamond. Price white stones in our <Link href="/diamond-price-calculator" style={gold}>diamond price calculator</Link>.</p>

      <h2 style={h2Style}>Brown vs Other Colors: 1 Carat Prices</h2>
      <p style={pStyle}>
        Brown is the cheapest natural fancy color we found. Here&apos;s how a 1 carat natural brown compares with other colors at their most common grade.
      </p>
      <Table
        head={["1 ct natural, most common grade", "Middle price", "What this means"]}
        rows={(["pink", "purple", "green", "orange", "yellow", "brown"] as const).map((c) => {
          const k = kit(c), b = k.nat(1);
          return [c === "brown" ? "Brown (this page)" : <Link key="n" href={`/${c}-diamond-price-calculator`} style={gold}>{k.L}</Link>, <a key="p" href={k.natUrl} target="_blank" rel="sponsored noopener noreferrer" style={gold}>{fmt(b.p50)}</a>,
            c === "brown" ? "The most affordable natural color." : `About ${(b.p50 / n1.p50).toFixed(1)}× the price of brown.`];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> Brown gives you a natural fancy color for the least money. Yellow is the next step up in price, and pink sits far above both.</p>
      <Quote>When a client wants a natural colored diamond on a small budget, I start with brown. Then I show them how a warm hue lights up in rose gold.</Quote>

      <h2 style={h2Style}>How to Pick a Brown That Doesn&apos;t Look Muddy</h2>
      <p style={pStyle}>
        Not every brown is pretty. The best ones look warm and bright, like cognac or honey. The worst look flat and gray.
      </p>
      <p style={pStyle}>
        Look for a warm second color, like orange, pink or yellow. Avoid stones with a gray tint. Watch the video in daylight, since store lights flatter every brown.
      </p>
      <p style={pStyle}>
        Cut matters too. A well-cut brown sends light back and glows, while a poor one looks dark in the center.
      </p>
      <p style={pStyle}>
        Brilliant cuts like round and cushion hide brown best. Step cuts like emerald show the color more plainly.
      </p>

      <h2 style={h2Style}>Why Brown Is So Common</h2>
      <p style={pStyle}>
        Brown comes from strain inside the crystal. <Ext href={SRC.gg}>GIA research</Ext> links most brown color to tiny clusters of missing atoms. They form as the diamond is squeezed deep in the earth.
      </p>
      <p style={pStyle}>
        That strain is common, so brown is common. <Ext href={SRC.magic}>GIA</Ext> names brown and yellow as the most common fancy colors. That&apos;s good news for your budget.
      </p>

      <h2 style={h2Style}>Lab Grown Brown Diamond Price</h2>
      <p style={pStyle}>
        Lab browns are cheap and often very clean. Most are VVS2, and many are emerald cut. Here&apos;s what a VVS2 emerald costs.
      </p>
      <Table
        head={["Carat", "Lab price", "Most sell for", "Real lab example", "What this means"]}
        rows={[1, 2, 3, 5].map((ct) => {
          const b = lab(ct);
          return [`${ct} ct`, <EL key="a" v={b.p50} b={b} />, `${fmt(b.p10)}–${fmt(b.p90)}`, S(ex("lab", `Fancy:${ct}`), false),
            ct <= 1 ? "Costs less than a half carat natural brown." : b.p50 < 1000 ? "A big brown for a few hundred dollars." : `A big brown for about ${fmt(b.p50)}.`];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> Lab brown saves money, but natural brown is already affordable. Many people pick natural for the small extra cost.</p>

      <h2 style={h2Style}>Pros and Cons of Buying a Brown Diamond</h2>
      <h3 style={h3Style}>Pros</h3>
      <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
        <li>The cheapest natural fancy color in our data.</li>
        <li>Big natural stones stay affordable.</li>
        <li>Warm tones look great in rose and yellow gold.</li>
        <li>Plenty of choice: {NAT.n} natural and {LAB.n} lab browns.</li>
      </ul>
      <h3 style={h3Style}>Cons</h3>
      <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
        <li>Some browns look flat or muddy. Check the video.</li>
        <li>Brand names like chocolate can add a big markup.</li>
        <li>Brown is common, so resale value is modest.</li>
        <li>Lab browns lose most of their value once bought.</li>
      </ul>

      <h2 style={h2Style}>Expert Summary</h2>
      <p style={pStyle}>
        <Link href="/about-farzana" style={gold}>Farzana Hasan, diamond expert</Link>, checked the brown and chocolate diamond prices used here. Brown is the smart way to get a big natural diamond. A 2 carat natural brown at about <EN v={n2.p50} b={n2} /> is the value point.
      </p>

      <h2 style={h2Style}>Best For</h2>
      <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
        <li><strong>Big natural on a budget:</strong> a 2 to 3 carat natural brown, like {S(ex("natural", "Fancy:2"), false)}.</li>
        <li><strong>Rosy warmth:</strong> a pink brown. Use the calculator&apos;s hue buttons to price one.</li>
        <li><strong>Lowest cost:</strong> a lab brown, like {S(ex("lab", "Fancy:2"), false)}.</li>
        <li><strong>Brighter warm color:</strong> see our <Link href="/yellow-diamond-price-calculator" style={gold}>yellow diamond price calculator</Link>.</li>
      </ul>
    </ColoredPageShell>
  );
}
