import type { Metadata } from "next";
import Link from "next/link";
import dModel from "@/data/price-model.json";
import lModel from "@/data/lab-model.json";
import { estimatePrice, blueNileSearchUrl, type PriceModel } from "@/lib/priceModel";
import { labBand, type LabModel } from "@/lib/labModel";
import { kit, fmt, pct, metaFor, ColoredPageShell, h2Style, h3Style, pStyle, gold, aff, Quote, Table, Ext, Summary, type FAQ } from "@/components/ColoredKit";

const K = kit("yellow");
const D = dModel as unknown as PriceModel;
const LM = lModel as unknown as LabModel;
const SLUG = "yellow-diamond-price-calculator";
const { nat, lab, S, EN, EL, ex, NAT, LAB, count } = K;
const n1 = nat(1), l1 = lab(1);
const iF = nat(1, { intensity: "Fancy" }).p50, iI = n1.p50, iV = nat(1, { intensity: "Fancy Vivid" }).p50;
const multV = iV / iF, multI = iI / iF;
const per = (ct: number) => nat(ct).p50 / ct;
const white = (ct: number) => estimatePrice(D, { origin: "natural", shape: "cushion", carat: ct, color: "G", clarity: "VS1" }).typical;
const yVS1 = (ct: number, it = "Fancy") => nat(ct, { intensity: it, clarity: "VS1" }).p50;
const whiteLab1 = labBand(LM, { shape: "radiant", carat: 1, color: "G", clarity: "VS1", lab: "IGI" }).p50;
const cheaperAt = [1, 2, 3].filter((ct) => yVS1(ct) < white(ct));
const SRC = {
  giaYellow: "https://4cs.gia.edu/en-us/blog/yearning-yellow-diamonds/",
  giaN: "https://www.gia.edu/gems-gemology/summer-2020-naturally-colored-yellow-orange-diamonds",
};

const TITLE = `Yellow Diamond Price Calculator: Vivid Costs ${multV.toFixed(1)}× Fancy`;
const HOOK = TITLE.split(": ").slice(1).join(": ");
const DESC = `Free yellow diamond price calculator. See canary yellow diamond prices per carat by intensity, size and clarity from ${(NAT.n! + LAB.n!).toLocaleString("en-US")} real listings.`;
export const metadata: Metadata = metaFor(SLUG, TITLE, DESC, "Yellow");

const FAQS: FAQ[] = [
  { q: "How much does a yellow diamond cost?", a: `A 1 carat natural Fancy Intense Yellow costs about ${fmt(n1.p50)}. Most sell between ${fmt(n1.p10)} and ${fmt(n1.p90)}. The cheapest natural yellow we found was ${fmt(NAT.minPrice!)}.`, link: "nat" },
  { q: "How much is my yellow diamond worth?", a: `Start with its GIA report: carat, intensity, clarity and shape. Enter those in the calculator above for a retail estimate. Resale offers are usually well below retail.` },
  { q: "What is the price of a 1 carat yellow diamond?", a: `About ${fmt(iF)} for Fancy Yellow, ${fmt(iI)} for Fancy Intense and ${fmt(iV)} for Fancy Vivid. Those are middle prices for a natural cushion in SI1. A 1 carat lab yellow costs about ${fmt(l1.p50)}.`, link: "nat" },
  { q: "How much is a 2 carat yellow diamond worth?", a: `About ${fmt(nat(2).p50)} for a natural Fancy Intense Yellow cushion. Fancy Vivid at 2 carats costs about ${fmt(nat(2, { intensity: "Fancy Vivid" }).p50)}. A 2 carat lab yellow costs about ${fmt(lab(2).p50)}.`, link: "nat" },
  { q: "How much is a 3 carat yellow diamond?", a: `About ${fmt(nat(3).p50)} for a natural Fancy Intense Yellow. Most sell between ${fmt(nat(3).p10)} and ${fmt(nat(3).p90)}. Lab yellow at 3 carats costs about ${fmt(lab(3).p50)}.`, link: "nat" },
  { q: "How much is a 5 carat yellow diamond worth?", a: `About ${fmt(nat(5).p50)} for a natural Fancy Intense Yellow cushion. Big yellows cost more per carat, so 5 carats costs far more than five 1 carat stones.`, link: "nat" },
  { q: "What is the yellow diamond price per carat?", a: `It rises with size. A natural Fancy Intense Yellow runs about ${fmt(per(1))} per carat at 1 carat. At 3 carats it runs about ${fmt(per(3))} per carat. Lab yellow runs about ${fmt(l1.p50)} per carat at 1 carat.`, link: "nat" },
  { q: "What are yellow diamonds called?", a: `GIA grades them Fancy Light, Fancy, Fancy Intense, Fancy Vivid and so on. Stores often call strong yellows "canary" diamonds. Canary is a trade name, not a grade.` },
  { q: "How much is a canary yellow diamond?", a: `Canary usually means Fancy Intense or Fancy Vivid Yellow. At 1 carat those cost about ${fmt(iI)} and ${fmt(iV)}. Ask for the GIA grade, since "canary" has no fixed meaning.`, link: "nat" },
  { q: "How much is a Fancy Vivid yellow diamond?", a: `About ${fmt(iV)} at 1 carat and ${fmt(nat(2, { intensity: "Fancy Vivid" }).p50)} at 2 carats. That's about ${multV.toFixed(1)} times a Fancy Yellow of the same size.`, link: "nat" },
  { q: "Is yellow diamond expensive?", a: `Less than most fancy colors. A natural Fancy Intense Yellow costs about ${fmt(n1.p50)} at 1 carat. Pink, blue and green cost many times more.`, link: "nat" },
  { q: "Are yellow diamonds cheap?", a: `They're the most affordable strong fancy color. A soft Fancy Yellow costs about ${fmt(iF)} at 1 carat. Lab yellows cost about ${fmt(l1.p50)}.`, link: "nat" },
  { q: "Which is more expensive, yellow or white diamonds?", a: `It depends on size and intensity. A 1 carat white G VS1 cushion costs about ${fmt(white(1))}. A 1 carat Fancy Yellow in VS1 costs about ${fmt(yVS1(1))}. At 3 carats, the white costs about ${fmt(white(3))} and the Fancy Yellow about ${fmt(yVS1(3))}.`, link: "nat" },
  { q: "Are yellow diamonds rare?", a: `Yellow is the most common fancy color. GIA puts yellows at around 60% of fancy-color diamonds. Strong Fancy Vivid yellows are still uncommon.` },
  { q: "Can yellow diamonds be natural?", a: `Yes. Most natural yellows get their color from nitrogen inside the crystal. The nitrogen absorbs blue light, so the stone looks yellow.` },
  { q: "Is yellow diamond a real diamond?", a: `Yes. A yellow diamond is pure carbon, like a white one, with a trace of nitrogen. Lab-grown yellows are real diamonds too.` },
  { q: "Are yellow diamonds real or fake?", a: `Natural and lab yellows are both real diamonds. Fakes like yellow cubic zirconia or citrine are different materials. A GIA or IGI report settles it.` },
  { q: "What color yellow diamond is most expensive?", a: `Fancy Vivid Yellow. It's the strongest, purest yellow grade. At 1 carat it costs about ${fmt(iV)} in our data.`, link: "nat" },
  { q: "Are yellow diamonds losing value?", a: `We don't have long-term data on that. What we can say is retail prices today hold a clear ladder by intensity and size. Lab yellows, like all lab diamonds, lose most of their value.` },
  { q: "Are yellow diamonds worth buying?", a: `Yes, if you love the color. You get a natural fancy color for far less than pink or blue. Buy the strongest yellow you can afford.` },
  { q: "Are yellow diamonds good quality?", a: `Quality depends on the stone, not the color. Check intensity, clarity and cut on the report. Most natural yellows are SI1 to VS2.` },
  { q: "Are yellow diamonds still popular?", a: `Yes. Yellow was the biggest group in our scan, with ${NAT.n!.toLocaleString("en-US")} natural yellows for sale. Cushion and radiant shapes were the most common.` },
  { q: "Do old diamonds turn yellow?", a: `No. A diamond's color doesn't change with age. Dirt and skin oil can make any diamond look dull, so clean it often.` },
  { q: "Can a yellow diamond be lab grown?", a: `Yes. Our scan found ${LAB.n} lab-grown yellows, each graded by IGI. Most are Fancy Vivid.` },
  { q: "How much is a lab grown yellow diamond?", a: `About ${fmt(l1.p50)} at 1 carat, ${fmt(lab(2).p50)} at 2 carats and ${fmt(lab(3).p50)} at 3 carats. Those are middle prices for a Fancy Vivid radiant in VS1.`, link: "lab" },
  { q: "Are yellow lab diamonds more expensive?", a: `Yes. A 1 carat lab yellow costs about ${fmt(l1.p50)}. A 1 carat white lab radiant in G VS1 costs about ${fmt(whiteLab1)}. So yellow costs about ${(l1.p50 / whiteLab1).toFixed(1)} times as much.`, link: "lab" },
  { q: "Can a lab grown diamond turn yellow?", a: `No. Lab diamond color is stable, just like mined diamond color. If a stone looks yellower over time, it likely needs cleaning.` },
  { q: "What is the cheapest lab diamond?", a: `The cheapest lab yellow we found was ${fmt(LAB.minPrice!)}. Small white lab diamonds can cost under $100.`, link: "lab" },
  { q: "Do lab diamonds lose value?", a: `Yes. Lab diamonds often lose up to 90% of what you paid. Buy one to wear, not to sell.` },
  { q: "Do lab diamonds break easily?", a: `No more than mined diamonds. Diamond is very hard, but a sharp knock can chip it. A protective setting helps.` },
  { q: "What color of diamond is most expensive?", a: `Natural red, then blue and pink. Yellow is among the most affordable fancy colors.` },
];

const STEPS = [
  { name: "Pick natural or lab yellow", text: "Natural yellows cost thousands. Lab yellows cost hundreds to a few thousand dollars." },
  { name: "Pick the intensity", text: "Fancy, Fancy Intense or Fancy Vivid, from the GIA report. Each step costs much more." },
  { name: "Set shape and carat", text: "Cushion and radiant show yellow best and are the most common shapes." },
  { name: "Choose clarity", text: "SI1 or VS2 is fine in most yellows. Spend the saving on intensity." },
  { name: "Check your quote", text: "Test the seller's price in the quote box, then compare it with real canary stones." },
];

export default function YellowDiamondPriceCalculatorPage() {
  return (
    <ColoredPageShell
      color="yellow" slug={SLUG} title={TITLE} desc={DESC} hook={HOOK}
      intro={<>Our yellow diamond price calculator shows the fair yellow diamond price for any size, intensity and clarity. It prices natural and lab-grown canary yellows from {(NAT.n! + LAB.n!).toLocaleString("en-US")} real stones.</>}
      about={["Yellow diamond", "Yellow diamond price", "Canary diamond", "Yellow diamond price per carat", "Lab-grown yellow diamond"]}
      faqs={FAQS} steps={STEPS}
      stepsQuote={<>When I compare yellows, I set them on a white card. A Fancy Intense that looks strong alone can look pale next to a Vivid.</>}
    >
      <Summary
        items={[
          <><strong>Yellow is the value fancy color.</strong> A 1 ct natural Fancy Intense Yellow costs about <EN v={n1.p50} b={n1} />.</>,
          <><strong>Intensity sets the price.</strong> Fancy Intense costs {multI.toFixed(1)}× Fancy. Fancy Vivid costs {multV.toFixed(1)}×.</>,
          <><strong>Big yellows cost more per carat.</strong> About <EN v={per(1)} b={n1} /> per carat at 1 ct, and <EN v={per(3)} b={nat(3)} /> at 3 ct.</>,
          <><strong>Lab yellow is the budget route.</strong> A 1 ct lab Fancy Vivid Yellow costs about <EL v={l1.p50} b={l1} />.</>,
          <>→ Best value natural pick: {S(ex("natural", "Fancy Intense:1"))}. Best lab pick: {S(ex("lab", "Fancy Vivid:2"))}.</>,
        ]}
        priority={<>Priority: pick the intensity first. Then choose the size, and keep clarity at SI1 or VS2.</>}
      />

      <Table
        head={["Quick pick", "Real yellow diamond", "What this means"]}
        rows={[
          ["Entry natural", S(ex("natural", "Fancy:1")), "A soft natural yellow at a white-diamond budget."],
          ["Best value natural", S(ex("natural", "Fancy Intense:1")), "Clearly yellow in any light. The most common grade."],
          ["Canary statement", S(ex("natural", "Fancy Vivid:1")), "The richest yellow. Costs a lot more."],
          ["Best value lab", S(ex("lab", "Fancy Vivid:2")), `A big, vivid yellow for about ${fmt(ex("lab", "Fancy Vivid:2")?.[8] ?? lab(2).p50)}.`],
        ]}
      />
      <p style={pStyle}><strong>Verdict:</strong> Fancy Intense is the sweet spot for most people. It reads as canary yellow without the Vivid price.</p>
      <p style={pStyle}>
        Comparing colors? Our <Link href="/colored-diamond-price-calculator" style={gold}>colored diamond price calculator</Link> puts yellow next to every other color. See the <Link href="/orange-diamond-price-calculator" style={gold}>orange diamond price calculator</Link> for yellow&apos;s warmer cousin.
      </p>

      <h2 style={h2Style}>Yellow Diamond Price Per Carat</h2>
      <p style={pStyle}>
        Short answer: a natural yellow costs a few thousand dollars per carat at 1 carat. The per-carat price climbs as stones get bigger. These are middle prices for a Fancy Intense Yellow cushion in SI1, the most common grade.
      </p>
      <Table
        head={["Carat", "Natural Fancy Intense", "Per carat", "Lab Fancy Vivid", "Real natural example", "What this means"]}
        rows={[0.5, 1, 1.5, 2, 3, 5].map((ct) => {
          const b = nat(ct), lb = lab(Math.max(1, ct));
          return [`${ct} ct`, <EN key="a" v={b.p50} b={b} />, <EN key="b" v={b.p50 / ct} b={b} />, ct >= 1 ? <EL key="c" v={lb.p50} b={lb} /> : <span key="c" style={{ color: "#999" }}>Not sold this small</span>, S(ex("natural", `Fancy Intense:${ct}`), false),
            ct <= 0.5 ? "A yellow accent or side stone." : ct <= 1 ? "The most popular size. Good value." : ct <= 2 ? "Per-carat price starts to climb." : "Big yellows are a luxury purchase."];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> Natural yellow gets pricier per carat with size, like white diamonds do. Lab yellow stays near {fmt(l1.p50)} per carat at every size.</p>
      <Quote>I&apos;ve set a lot of 1 carat Fancy Intense yellows. It&apos;s the size where the color reads clearly across a room, without a big jump in price.</Quote>
      <p style={pStyle}>→ Pick: {S(ex("natural", "Fancy Intense:1.5"))}.</p>

      <h2 style={h2Style}>The Canary Ladder: Fancy vs Intense vs Vivid</h2>
      <p style={pStyle}>
        Intensity moves yellow prices more than anything else. The <Ext href={SRC.giaYellow}>GIA yellow diamond guide</Ext> notes that stores often call yellows &ldquo;canary&rdquo; diamonds. Canary is a sales word, so go by the GIA grade.
      </p>
      <p style={pStyle}>
        We call this the Canary Ladder. Each rung up costs much more for the same size. Here&apos;s what the ladder looks like at 1 carat in our data.
      </p>
      <Table
        head={["1 ct natural yellow, SI1", "Middle price", "vs Fancy", "Natural yellows we found", "What this means"]}
        rows={(["Fancy", "Fancy Intense", "Fancy Vivid"] as const).map((it) => {
          const b = nat(1, { intensity: it });
          return [it, <EN key="a" v={b.p50} b={b} />, `${(b.p50 / iF).toFixed(1)}×`, count("natural", "intensities", it).toLocaleString("en-US"),
            it === "Fancy" ? "A soft, buttery yellow. The cheapest way in." : it === "Fancy Intense" ? "The classic canary look most people want." : "Deep, saturated yellow. The top of the ladder."];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> Fancy Intense gives you most of the Vivid look for about {pct(1 - iI / iV)}% less. Buy Vivid only if the deepest yellow matters most to you.</p>
      <Quote>When I show a client Intense and Vivid side by side, most can see the gap. Then I show them the price gap, and most pick Intense.</Quote>
      <p style={pStyle}>→ Pick: {S(ex("natural", "Fancy Vivid:1.5"))}. Or save with {S(ex("natural", "Fancy Intense:2"))}.</p>

      <h2 style={h2Style}>Yellow Gold or White Gold? The Setting Trick</h2>
      <p style={pStyle}>
        The metal changes how yellow your diamond looks. Yellow gold prongs reflect warm light into the stone.
      </p>
      <p style={pStyle}>
        A Fancy Yellow can then read like a Fancy Intense. White gold or platinum can make a soft yellow look paler.
      </p>
      <p style={pStyle}>
        That&apos;s a real saving. A <EN v={iF} b={nat(1, { intensity: "Fancy" })} /> Fancy Yellow in yellow gold looks close to a <EN v={iI} b={n1} /> Fancy Intense. Many rings use a white band with yellow prongs to get both.
      </p>

      <h2 style={h2Style}>Yellow vs White Diamond Price</h2>
      <p style={pStyle}>
        A soft yellow can cost less than a white diamond. In our data, a Fancy Yellow in VS1 {cheaperAt.length ? `beats a white G VS1 at ${cheaperAt.join(" and ")} carat${cheaperAt.length > 1 ? "s" : ""}` : "costs close to a white G VS1"}. Fancy Intense and Vivid cost more.
      </p>
      <Table
        head={["Carat (cushion, VS1)", "White, G color", "Fancy Yellow", "Fancy Intense Yellow", "What this means"]}
        rows={[1, 2, 3].map((ct) => [`${ct} ct`, <a key="w" href={blueNileSearchUrl({ origin: "natural", shape: "cushion", carat: ct, color: "G", clarity: "VS1" })} {...aff}>{fmt(white(ct))}</a>,
          <EN key="f" v={yVS1(ct)} b={nat(ct)} />, <EN key="i" v={yVS1(ct, "Fancy Intense")} b={nat(ct)} />,
          yVS1(ct) < white(ct) ? "Soft yellow costs less than white here." : "White still costs less at this size."])}
      />
      <p style={pStyle}><strong>Verdict:</strong> If you like a warm look, a Fancy Yellow is one of the best values in diamonds. Price white stones in our <Link href="/diamond-price-calculator" style={gold}>diamond price calculator</Link>.</p>

      <h2 style={h2Style}>Why Yellow Is the Most Common Fancy Color</h2>
      <p style={pStyle}>
        Nitrogen makes diamonds yellow. <Ext href={SRC.giaN}>GIA research</Ext> explains that nitrogen atoms absorb blue light, so the stone looks yellow. Nitrogen is the most common trace element in diamond.
      </p>
      <p style={pStyle}>
        That&apos;s why yellow is easier to find than pink or blue. The GIA guide puts yellows at around 60% of fancy-color diamonds. In our scan, we found {NAT.n!.toLocaleString("en-US")} natural yellows, more than every other color combined.
      </p>

      <h2 style={h2Style}>Lab Grown Yellow Diamond Price</h2>
      <p style={pStyle}>
        Lab yellows are big and cheap. Half the lab yellows we found were over {LAB.medianCarat} carats. Here&apos;s what a Fancy Vivid radiant in VS1 costs.
      </p>
      <Table
        head={["Carat", "Lab price", "Most sell for", "Real lab example", "What this means"]}
        rows={[1, 2, 3, 4, 5].map((ct) => {
          const b = lab(ct);
          return [`${ct} ct`, <EL key="a" v={b.p50} b={b} />, `${fmt(b.p10)}–${fmt(b.p90)}`, S(ex("lab", `Fancy Vivid:${ct}`) ?? ex("lab", `Fancy Intense:${ct}`), false),
            ct <= 1 ? "Costs less than a natural Fancy Yellow half its size." : ct <= 3 ? "A bold canary center stone." : "A huge yellow for a few thousand dollars."];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> Lab yellow gives you size and a Vivid color on any budget. Expect little back if you sell. Compare white lab stones in our <Link href="/lab-diamond-price-calculator" style={gold}>lab diamond price calculator</Link>.</p>

      <h2 style={h2Style}>Does Shape or Clarity Change Yellow Prices?</h2>
      <p style={pStyle}>
        Shape matters more than you&apos;d think. Round yellows cost the most because round cutting weakens the color. Radiant and cushion cuts hold color better and cost less.
      </p>
      <Table
        head={["1 ct natural Fancy Intense, SI1", "Middle price", "What this means"]}
        rows={["Round", "Emerald", "Oval", "Pear", "Cushion", "Radiant", "Heart"].map((s) => {
          const b = nat(1, { shape: s });
          return [s, <EN key="a" v={b.p50} b={b} />, s === "Round" ? "The priciest yellow shape." : s === "Radiant" || s === "Cushion" ? "Holds color well. Best value." : "Priced between round and cushion."];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> Choose cushion or radiant for the most color per dollar. Clarity moves the price less: VS1 costs about {pct(nat(1, { clarity: "VS1" }).p50 / n1.p50 - 1)}% more than SI1.</p>

      <h2 style={h2Style}>Pros and Cons of Buying a Yellow Diamond</h2>
      <h3 style={h3Style}>Pros</h3>
      <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
        <li>The most affordable natural fancy color.</li>
        <li>Huge choice: {NAT.n!.toLocaleString("en-US")} natural yellows in our scan.</li>
        <li>Big natural yellows are realistic, up to 5 carats and more.</li>
        <li>Lab yellows give a Vivid color for about {fmt(lab(2).p50)} at 2 carats.</li>
      </ul>
      <h3 style={h3Style}>Cons</h3>
      <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
        <li>Fancy Vivid costs about {multV.toFixed(1)} times Fancy at the same size.</li>
        <li>&ldquo;Canary&rdquo; has no fixed meaning, so check the GIA grade.</li>
        <li>A soft yellow can look pale in white gold. Yellow gold helps.</li>
        <li>Lab yellows lose most of their value once bought.</li>
      </ul>

      <h2 style={h2Style}>Expert Summary</h2>
      <p style={pStyle}>
        <Link href="/about-farzana" style={gold}>Farzana Hasan, diamond expert</Link>, compared the yellow listings behind these tables before publishing. For most people, a 1 carat Fancy Intense Yellow cushion at about <EN v={n1.p50} b={n1} /> is the value point. Set it in yellow gold to deepen the color.
      </p>

      <h2 style={h2Style}>Best For</h2>
      <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
        <li><strong>Classic canary ring:</strong> a 1 carat Fancy Intense cushion, like {S(ex("natural", "Fancy Intense:1"), false)}.</li>
        <li><strong>Budget natural:</strong> a soft Fancy Yellow, like {S(ex("natural", "Fancy:1"), false)}.</li>
        <li><strong>Deepest color:</strong> a Fancy Vivid, like {S(ex("natural", "Fancy Vivid:1"), false)}.</li>
        <li><strong>Big look, small budget:</strong> a 2 to 3 carat lab yellow, like {S(ex("lab", "Fancy Vivid:3"), false)}.</li>
      </ul>
    </ColoredPageShell>
  );
}
