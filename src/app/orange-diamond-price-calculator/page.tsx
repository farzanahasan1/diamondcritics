import type { Metadata } from "next";
import Link from "next/link";
import { kit, fmt, pct, metaFor, ColoredPageShell, h2Style, h3Style, pStyle, gold, Quote, Table, Ext, Summary, type FAQ } from "@/components/ColoredKit";

const K = kit("orange");
const SLUG = "orange-diamond-price-calculator";
const { nat, lab, S, EN, EL, ex, NAT, LAB, count } = K;
const n1 = nat(1), l1 = lab(1), n05 = nat(0.5);
const iI = nat(1, { intensity: "Fancy Intense" }), iV = nat(1, { intensity: "Fancy Vivid" });
const brown1 = nat(1, { modifier: "Brown" });
const pinkF1 = kit("pink").nat(1).p50, yellowF1 = kit("yellow").nat(1, { intensity: "Fancy" }).p50;
const pinkX = pinkF1 / n1.p50;
const SRC = {
  g480: "https://www.gia.edu/gems-gemology/fall-2025-diamonds-with-480-nm-band",
  gN: "https://www.gia.edu/gems-gemology/summer-2020-naturally-colored-yellow-orange-diamonds",
};

const TITLE = `Orange Diamond Price Calculator: ${Math.round(pinkX)}× Cheaper Than Pink`;
const HOOK = TITLE.split(": ").slice(1).join(": ");
const DESC = `Free orange diamond price calculator. See natural and lab orange diamond prices per carat by hue, intensity and size from ${NAT.n! + LAB.n!} real listings.`;
export const metadata: Metadata = metaFor(SLUG, TITLE, DESC, "Orange");

const FAQS: FAQ[] = [
  { q: "How much is an orange diamond?", a: `A 1 carat natural Fancy Yellow Orange costs about ${fmt(n1.p50)}. Most sell between ${fmt(n1.p10)} and ${fmt(n1.p90)}. A 1 carat lab orange costs about ${fmt(l1.p50)}.`, link: "nat" },
  { q: "How much is a 1 carat orange diamond worth?", a: `About ${fmt(n1.p50)} in Fancy, ${fmt(iI.p50)} in Fancy Intense and ${fmt(iV.p50)} in Fancy Vivid. Those are natural yellow orange pears in SI1.`, link: "nat" },
  { q: "What is the value of an orange diamond?", a: `Its value depends on how pure and strong the orange is. Brown orange costs the least, and pure Fancy Vivid orange costs the most. Natural oranges in our data sold from ${fmt(NAT.minPrice!)} to ${fmt(NAT.maxPrice!)}.`, link: "nat" },
  { q: "What is the orange diamond price per carat?", a: `The middle natural orange in our data costs ${fmt(NAT.medianPerCarat!)} per carat. The middle lab orange costs ${fmt(LAB.medianPerCarat!)} per carat.` },
  { q: "Are orange diamonds valuable?", a: `Natural oranges are. Pure orange is one of the rarest colors, and GIA has seen fewer than 200 in a decade. Lab oranges resell for little.` },
  { q: "Are orange diamonds expensive?", a: `Less than you'd expect for a rare color. A 1 carat natural Fancy Yellow Orange costs about ${fmt(n1.p50)}. A natural Fancy Pink of the same size costs about ${fmt(pinkF1)}.`, link: "nat" },
  { q: "Are orange diamonds more expensive than yellow?", a: `Yes. A 1 carat natural Fancy Yellow Orange costs about ${fmt(n1.p50)}. A 1 carat natural Fancy Yellow costs about ${fmt(yellowF1)}.`, link: "nat" },
  { q: "Is orange diamond rare?", a: `Yes. GIA data put orange at about 2.4% of colored diamonds. Pure orange, with no second color, is rarer still.` },
  { q: "What is an orange diamond called?", a: `GIA calls it a Fancy Orange. Many have a second color, like Fancy Yellow Orange or Fancy Brown Orange. Some sellers call them pumpkin or fire diamonds, but those aren't grades.` },
  { q: "Are orange diamonds real?", a: `Yes. Natural and lab oranges are both real diamonds. Orange glass, citrine and spessartite garnet are different stones.` },
  { q: "What is the most expensive orange gem?", a: `A pure, strong natural orange diamond is among the costliest. Padparadscha sapphire is another prized orange gem.` },
  { q: "Can orange diamonds be lab grown?", a: `Yes. We counted ${LAB.n} lab-grown oranges for sale, all with IGI grading reports. Many lab oranges are brownish orange.` },
  { q: "How much is a lab grown orange diamond?", a: `About ${fmt(l1.p50)} at 1 carat, ${fmt(lab(2).p50)} at 2 carats and ${fmt(lab(3).p50)} at 3 carats. Those are middle prices for a Fancy Vivid oval in VS1.`, link: "lab" },
  { q: "What is a cheap but pretty diamond?", a: `A lab-grown colored diamond. A 1 carat lab orange costs about ${fmt(l1.p50)}. Among natural colors, brown and light yellow are the cheapest.`, link: "lab" },
  { q: "Which diamond is best and cheap?", a: `For white, a lab diamond in G to H color and VS2 clarity. For color, a lab fancy color or a natural brown. Both look great for little money.` },
  { q: "Is pink diamond costly?", a: `Very. A 1 carat natural Fancy Pink costs about ${fmt(pinkF1)} in our data. That's about ${Math.round(pinkX)} times a natural Fancy Yellow Orange.` },
  { q: "Is yellow diamond costly?", a: `Not compared with other fancy colors. A 1 carat natural Fancy Yellow costs about ${fmt(yellowF1)}. Yellow is the most common fancy color.` },
  { q: "What is the most expensive diamond color?", a: `Natural red, then blue and pink. Pure orange is rarer than most, but prices for the orange we found stayed far below pink.` },
  { q: "How much is a 3 carat orange diamond?", a: `About ${fmt(nat(3).p50)} for a natural Fancy Yellow Orange pear. A 3 carat lab orange costs about ${fmt(lab(3).p50)}.`, link: "nat" },
  { q: "How much is a half carat orange diamond?", a: `About ${fmt(n05.p50)} for a natural Fancy Yellow Orange pear in SI1. Most sell between ${fmt(n05.p10)} and ${fmt(n05.p90)}.`, link: "nat" },
  { q: "What is the natural orange diamond price?", a: `Natural oranges in our scan sold from ${fmt(NAT.minPrice!)} to ${fmt(NAT.maxPrice!)}. The middle price was ${fmt(NAT.medianPrice!)}, for a typical size of ${NAT.medianCarat} carat.` },
  { q: "Do orange diamonds change color?", a: `Some can, for a moment. GIA notes that heating stones with the 480 nm band can shift them toward orange. The color returns as they cool.` },
  { q: "What metal suits an orange diamond?", a: `Rose and yellow gold warm up orange and make it glow. White gold or platinum gives a cooler, high-contrast look.` },
  { q: "Are orange diamonds rarer than pink?", a: `In our retail scan, yes. We found ${NAT.n} natural oranges for sale against ${kit("pink").NAT.n} natural pinks. Orange still costs far less, because fewer people shop for it.` },
  { q: "How much is a 2 carat orange diamond?", a: `About ${fmt(nat(2).p50)} for a natural Fancy Yellow Orange pear. A 2 carat lab orange costs about ${fmt(lab(2).p50)}.`, link: "nat" },
  { q: "Is an orange diamond a good investment?", a: `Treat it as a stone to wear. Pure natural oranges are rare, but resale is below retail and no resale rate is published. Lab oranges lose most of their value.` },
  { q: "Why are some orange diamonds brown?", a: `Many oranges have brown mixed in. In our scan, ${count("natural", "hues", "Brown")} natural oranges were Brown Orange. Brown lowers the price by about ${pct(1 - brown1.p50 / n1.p50)}% compared with yellow orange.` },
];

const STEPS = [
  { name: "Pick your orange type", text: "Natural oranges cost thousands. Lab oranges cost hundreds." },
  { name: "Pick the hue", text: "Yellow orange, brown orange or pure orange. Pure orange is the rarest." },
  { name: "Pick the intensity", text: "Fancy, Fancy Intense or Fancy Vivid, from the GIA report." },
  { name: "Set shape, carat and clarity", text: "Pear is the most common natural orange shape. SI1 is the most common clarity." },
  { name: "Check your quote", text: "Check your quote in the calculator, then compare yellow orange and brown orange stones." },
];

export default function OrangeDiamondPriceCalculatorPage() {
  return (
    <ColoredPageShell
      color="orange" slug={SLUG} title={TITLE} desc={DESC} hook={HOOK} start={{ lab: { modifier: "" } }}
      intro={<>Our orange diamond price calculator shows the fair orange diamond price for any hue, intensity and size. It prices natural and lab-grown oranges from {NAT.n! + LAB.n!} real stones.</>}
      about={["Orange diamond", "Orange diamond price", "Orange diamond price per carat", "Natural orange diamond", "Lab-grown orange diamond"]}
      faqs={FAQS} steps={STEPS}
      stepsQuote={<>When I look at an orange, I check it next to a yellow. A weak orange can look like a deep yellow, and it should cost less.</>}
    >
      <Summary
        items={[
          <><strong>Orange is a rare color at a fair price.</strong> A 1 ct natural Fancy Yellow Orange costs about <EN v={n1.p50} b={n1} />.</>,
          <><strong>That&apos;s {Math.round(pinkX)}× cheaper than pink.</strong> A natural Fancy Pink of the same size costs about {fmt(pinkF1)}.</>,
          <><strong>Vivid orange costs far more.</strong> Fancy Vivid costs {(iV.p50 / n1.p50).toFixed(1)}× Fancy at 1 ct.</>,
          <><strong>Lab orange is a few hundred dollars.</strong> A 1 ct lab Fancy Vivid Orange costs about <EL v={l1.p50} b={l1} />.</>,
          <>→ Best value natural pick: {S(ex("natural", "Fancy:0.5"))}. Best lab pick: {S(ex("lab", "Fancy Vivid:2"))}.</>,
        ]}
        priority={<>Priority: choose the hue first. A yellow orange looks brighter than a brown orange and costs a bit more.</>}
      />

      <Table
        head={["Quick pick", "Real orange diamond", "What this means"]}
        rows={[
          ["Entry natural", S(ex("natural", "Fancy:0.3")), "A real natural orange for a small budget."],
          ["Best value natural", S(ex("natural", "Fancy:0.5")), "Half a carat of natural orange."],
          ["Vivid color", S(ex("natural", "Fancy Vivid:0.5") ?? ex("natural", "Fancy Vivid:0.3")), "The brightest orange grade. Rare."],
          ["Best value lab", S(ex("lab", "Fancy Vivid:2")), "A big, bright orange for a few hundred dollars."],
        ]}
      />
      <p style={pStyle}><strong>Verdict:</strong> Natural orange gives you a rare color for far less than pink. For size, lab orange is the budget pick.</p>
      <p style={pStyle}>
        Curious where orange sits? Our <Link href="/colored-diamond-price-calculator" style={gold}>colored diamond price calculator</Link> compares all nine colors. The <Link href="/yellow-diamond-price-calculator" style={gold}>yellow diamond price calculator</Link> covers orange&apos;s closest relative.
      </p>

      <h2 style={h2Style}>Orange Diamond Price Per Carat</h2>
      <p style={pStyle}>
        Short answer: a natural orange costs a few thousand dollars per carat at 1 carat. Bigger stones cost more per carat. These are middle prices for a Fancy Yellow Orange pear in SI1, the most common grade.
      </p>
      <Table
        head={["Carat", "Natural yellow orange", "Per carat", "Lab Fancy Vivid orange", "Real natural example", "What this means"]}
        rows={[0.3, 0.5, 1, 1.5, 3].map((ct) => {
          const b = nat(ct), lb = lab(Math.max(0.5, ct));
          return [`${ct} ct`, <EN key="a" v={b.p50} b={b} />, <EN key="b" v={b.p50 / ct} b={b} />, <EL key="c" v={lb.p50} b={lb} />, S(ex("natural", `Fancy:${ct}`), false),
            ct <= 0.3 ? "A small, warm accent stone." : ct <= 0.5 ? "The typical natural orange size." : ct <= 1 ? "A full carat of a rare color." : "Big natural oranges are scarce."];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> Natural orange climbs steadily per carat. Only {NAT.n} natural oranges were for sale, so use the range, not just the middle.</p>
      <Quote>I&apos;ve set natural oranges in rose gold, and the warm metal makes the color glow. It&apos;s a look you rarely see.</Quote>
      <p style={pStyle}>→ Pick: {S(ex("natural", "Fancy:1"))}.</p>

      <h2 style={h2Style}>Orange vs Other Colors: 1 Carat Prices</h2>
      <p style={pStyle}>
        Orange sits in the middle of the colored diamond market. It costs more than yellow or brown, and far less than pink or purple. Here&apos;s how 1 carat natural stones compare in our data.
      </p>
      <Table
        head={["1 ct natural, most common grade", "Middle price", "What this means"]}
        rows={(["purple", "pink", "green", "orange", "yellow", "brown"] as const).map((c) => {
          const k = kit(c), b = k.nat(1);
          return [c === "orange" ? "Orange (this page)" : <Link key="n" href={`/${c}-diamond-price-calculator`} style={gold}>{k.L}</Link>, <a key="p" href={k.natUrl} target="_blank" rel="sponsored noopener noreferrer" style={gold}>{fmt(b.p50)}</a>,
            c === "orange" ? "A rare color at a middle price." : b.p50 > n1.p50 ? "Costs more than orange at 1 carat." : "Costs less than orange at 1 carat."];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> Orange is the best value among the truly rare colors. You get a stone few people own, at a fraction of the pink price.</p>
      <Quote>When a client wants something nobody else has, I show them orange. It&apos;s rarer than most colors and still fits a normal ring budget.</Quote>
      <p style={pStyle}>→ Pick: {S(ex("natural", "Fancy Intense:0.5") ?? ex("natural", "Fancy Intense:1"))}.</p>

      <h2 style={h2Style}>The Yellow-or-Brown Split: How Hue Sets the Price</h2>
      <p style={pStyle}>
        Most natural oranges have a second color. In our scan, {count("natural", "hues", "Yellow")} were Yellow Orange and {count("natural", "hues", "Brown")} were Brown Orange. Pure orange was almost absent.
      </p>
      <p style={pStyle}>
        We call this the Yellow-or-Brown Split. Yellow keeps the stone bright. Brown makes it warmer and cheaper, by about {pct(1 - brown1.p50 / n1.p50)}% at 1 carat.
      </p>
      <Table
        head={["1 ct natural Fancy, SI1", "Middle price", "Natural oranges we found", "What this means"]}
        rows={[["Yellow orange", "Yellow"], ["Yellowish orange", "Yellowish"], ["Brown orange", "Brown"]].map(([name, w]) => {
          const b = nat(1, { modifier: w });
          return [name, <EN key="a" v={b.p50} b={b} />, String(count("natural", "hues", w)), w === "Brown" ? "Earthy and warm. The cheapest orange." : w === "Yellowish" ? "Mostly orange, a touch of yellow." : "Bright, sunny orange. The most common."];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> Yellow orange is the bright, classic look. Brown orange saves money and suits warm gold settings.</p>

      <h2 style={h2Style}>Orange Diamond Price by Intensity</h2>
      <p style={pStyle}>
        Intensity matters a lot. In our data, Fancy Intense costs about {(iI.p50 / n1.p50).toFixed(1)} times Fancy, and Fancy Vivid about {(iV.p50 / n1.p50).toFixed(1)} times.
      </p>
      <Table
        head={["1 ct natural yellow orange, SI1", "Middle price", "Natural oranges we found", "What this means"]}
        rows={(["Fancy", "Fancy Intense", "Fancy Vivid"] as const).map((it) => {
          const b = nat(1, { intensity: it });
          return [it, <EN key="a" v={b.p50} b={b} />, String(count("natural", "intensities", it)), it === "Fancy" ? "A soft apricot orange." : it === "Fancy Intense" ? "Clearly orange in any light." : "Bright, fiery orange. The top grade."];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> Fancy Vivid is the orange people picture, and {count("natural", "intensities", "Fancy Vivid")} were for sale. It costs more, but still far less than a Vivid pink.</p>

      <h2 style={h2Style}>The 2.4% Color: Why Pure Orange Is So Rare</h2>
      <p style={pStyle}>
        <Ext href={SRC.g480}>GIA data</Ext> put orange at about 2.4% of colored diamonds. Pure orange, with no second color, is far rarer. GIA has seen fewer than 200 in the last decade.
      </p>
      <p style={pStyle}>
        We call this the 2.4% Color. Most orange comes from nitrogen-related defects, like yellow. <Ext href={SRC.gN}>GIA explains</Ext> that orange shows when those absorptions reach further into the spectrum.
      </p>
      <p style={pStyle}>
        So why is orange cheaper than pink? Demand. Pink has a famous source and a big following.
      </p>
      <p style={pStyle}>
        Orange is rare, but fewer people shop for it. That gap is your opportunity.
      </p>

      <h2 style={h2Style}>Lab Grown Orange Diamond Price</h2>
      <p style={pStyle}>
        Lab oranges are affordable and come in bright colors. Many are brownish orange. Here&apos;s what a Fancy Vivid oval in VS1 costs.
      </p>
      <Table
        head={["Carat", "Lab price", "Most sell for", "Real lab example", "What this means"]}
        rows={[1, 1.5, 2, 3, 5].map((ct) => {
          const b = lab(ct);
          return [`${ct} ct`, <EL key="a" v={b.p50} b={b} />, `${fmt(b.p10)}–${fmt(b.p90)}`, S(ex("lab", `Fancy Vivid:${ct}`) ?? ex("lab", `Fancy Intense:${ct}`), false),
            ct <= 1 ? "A bright orange for a few hundred dollars." : ct <= 2 ? "A bold center stone." : "A big orange most people never see."];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> Lab orange is the easy way to wear a big, bright orange. Expect little back if you sell. For white lab stones, use our <Link href="/lab-diamond-price-calculator" style={gold}>lab diamond price calculator</Link>.</p>

      <h2 style={h2Style}>Does Shape or Clarity Change Orange Prices?</h2>
      <p style={pStyle}>
        A little. Round and emerald cost the most, while radiant and heart cost the least. Clarity moves the price less than color does.
      </p>
      <Table
        head={["1 ct natural yellow orange, SI1", "Middle price", "What this means"]}
        rows={["Round", "Emerald", "Oval", "Pear", "Cushion", "Radiant", "Heart"].map((sh) => {
          const b = nat(1, { shape: sh });
          return [sh, <EN key="a" v={b.p50} b={b} />, sh === "Round" || sh === "Emerald" ? "Costs more for the same weight." : sh === "Radiant" || sh === "Heart" ? "Among the best value shapes." : "Close to pear prices."];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> Pear, cushion and radiant give the most orange for the money. VS1 costs about {pct(nat(1, { clarity: "VS1" }).p50 / n1.p50 - 1)}% more than SI1.</p>

      <h2 style={h2Style}>How to Tell a Natural Orange From a Treated or Lab One</h2>
      <p style={pStyle}>
        Your eyes won&apos;t settle it. Natural, treated and lab oranges can look the same. A gem lab sorts them with special instruments.
      </p>
      <p style={pStyle}>
        So read the report. A natural orange needs a GIA report that says natural color. A lab orange&apos;s report says lab-grown, and may note a treatment.
      </p>
      <p style={pStyle}>
        Price is a clue too. A 1 carat natural yellow orange costs about {fmt(n1.p50)}. If someone offers a &ldquo;natural&rdquo; 1 carat orange for a few hundred dollars, it&apos;s lab-grown or treated.
      </p>

      <h2 style={h2Style}>Setting an Orange Diamond</h2>
      <p style={pStyle}>
        Metal color changes how an orange looks. Rose gold makes it glow warm. Yellow gold deepens the orange, while white gold makes it pop by contrast.
      </p>
      <p style={pStyle}>
        Orange also pairs well with white side stones. A halo of small white diamonds makes the center look brighter. It suits small natural oranges, which can look stronger with a frame.
      </p>

      <h2 style={h2Style}>Pros and Cons of Buying an Orange Diamond</h2>
      <h3 style={h3Style}>Pros</h3>
      <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
        <li>A rare natural color for far less than pink or blue.</li>
        <li>Warm and unusual. Few people own one.</li>
        <li>Lab oranges give a bright color for a few hundred dollars.</li>
        <li>Looks striking in rose or yellow gold.</li>
      </ul>
      <h3 style={h3Style}>Cons</h3>
      <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
        <li>Only {NAT.n} natural oranges were for sale, so choice is small.</li>
        <li>Pure orange almost never appears. Most have yellow or brown.</li>
        <li>No published resale rate for colored diamonds.</li>
        <li>Lab oranges lose most of their value once bought.</li>
      </ul>

      <h2 style={h2Style}>Expert Summary</h2>
      <p style={pStyle}>
        <Link href="/about-farzana" style={gold}>Farzana Hasan, diamond expert</Link>, compared the yellow orange and brown orange stones behind this page. A half carat natural yellow orange at about <EN v={n05.p50} b={n05} /> is the value point. For size, a 2 carat lab orange at about <EL v={lab(2).p50} b={lab(2)} /> wins.
      </p>

      <h2 style={h2Style}>Best For</h2>
      <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
        <li><strong>Rare color, fair price:</strong> a natural yellow orange, like {S(ex("natural", "Fancy:0.5"), false)}.</li>
        <li><strong>The brightest orange:</strong> a Fancy Vivid, like {S(ex("natural", "Fancy Vivid:0.5") ?? ex("natural", "Fancy Vivid:0.3"), false)}.</li>
        <li><strong>Big look, small budget:</strong> a 2 to 3 carat lab orange, like {S(ex("lab", "Fancy Vivid:3"), false)}.</li>
        <li><strong>Earthy and warm:</strong> a brown diamond. See our <Link href="/brown-diamond-price-calculator" style={gold}>brown diamond price calculator</Link>.</li>
      </ul>
    </ColoredPageShell>
  );
}
