import type { Metadata } from "next";
import Link from "next/link";
import { kit, fmt, fmtK, pct, CM, metaFor, ColoredPageShell, h2Style, h3Style, pStyle, gold, Quote, Table, Ext, Summary, type FAQ } from "@/components/ColoredKit";

const K = kit("purple");
const P = kit("pink");
const SLUG = "purple-diamond-price-calculator";
const { nat, lab, S, EN, EL, ex, NAT, LAB, count } = K;
const n1 = nat(1), l1 = lab(1), n05 = nat(0.5);
const iI = nat(1, { intensity: "Fancy Intense" });
const pinkish1 = nat(1, { modifier: "Pinkish" });
const pink1 = P.nat(1, { modifier: "", clarity: "SI2" }).p50;
const nPP = count("natural", "hues", "Pink"), nPish = count("natural", "hues", "Pinkish");
const SRC = { gg: "https://www.gia.edu/gems-gemology/winter-2018-natural-color-pink-purple-red-brown-diamonds" };

const TITLE = `Purple Diamond Price Calculator: ${fmt(l1.p50)} Lab vs ${fmtK(n1.p50)} Natural`;
const HOOK = TITLE.split(": ").slice(1).join(": ");
const DESC = `Free purple diamond price calculator. See natural and lab purple diamond prices per carat by hue, intensity and size from ${NAT.n! + LAB.n!} real listings.`;
export const metadata: Metadata = metaFor(SLUG, TITLE, DESC, "Purple");

const FAQS: FAQ[] = [
  { q: "How much does a purple diamond cost?", a: `A 1 carat natural Fancy Pink Purple costs about ${fmt(n1.p50)}. Most sell between ${fmt(n1.p10)} and ${fmt(n1.p90)}. A 1 carat lab purple costs about ${fmt(l1.p50)}.`, link: "nat" },
  { q: "How much is a 1 carat purple diamond?", a: `About ${fmt(n1.p50)} for a natural Fancy Pink Purple cushion in SI2. A Fancy Intense one costs about ${fmt(iI.p50)}. A lab-grown 1 carat purple costs about ${fmt(l1.p50)}.`, link: "nat" },
  { q: "What is the purple diamond price per carat?", a: `The middle natural purple in our data costs ${fmt(NAT.medianPerCarat!)} per carat. Most are small, around ${NAT.medianCarat} carat. Lab purples cost about ${fmt(LAB.medianPerCarat!)} per carat.` },
  { q: "What is the purple diamond price per gram?", a: `One gram is 5 carats, so multiply the per-carat price by five. A lab purple at 1 carat works out to about ${fmt(l1.p50 * 5)} per gram. Natural purples are rarely sold by weight.`, link: "lab" },
  { q: "How much is the purple diamond worth?", a: `Natural purples we found sold from ${fmt(NAT.minPrice!)} to ${fmt(NAT.maxPrice!)}. The middle price was ${fmt(NAT.medianPrice!)}. Lab purples sold from ${fmt(LAB.minPrice!)} to ${fmt(LAB.maxPrice!)}.` },
  { q: "Is purple diamond expensive?", a: `Natural purple is. Even a half carat Pink Purple costs about ${fmt(n05.p50)}. Lab purple is affordable at about ${fmt(l1.p50)} for 1 carat.` },
  { q: "Are purple diamonds more expensive than pink?", a: `Often, yes. In our data, a 1 carat natural Fancy Pink Purple costs about ${fmt(n1.p50)}. A 1 carat natural Fancy Pink in the same clarity costs about ${fmt(pink1)}.`, link: "nat" },
  { q: "Are purple diamonds rare?", a: `Very. GIA says unmodified purple is the rarest of the purple range. We found only ${NAT.n} natural purples for sale, and none were pure purple.` },
  { q: "How rare is purple diamond?", a: `Rarer than pink or yellow. Our retail scan turned up ${NAT.n} natural purples against ${CM.natural.counts.pink} natural pinks. Most purples were pink purple.` },
  { q: "Which is rarer, pink or blue diamonds?", a: `Blue was rarer in our scan, with ${CM.natural.counts.blue} natural blues against ${CM.natural.counts.pink} pinks. Purple sat in between, at ${NAT.n}.` },
  { q: "Are purple diamonds real?", a: `Yes. Natural and lab purples are both real diamonds. Amethyst is a different, softer purple gem.` },
  { q: "Are purple diamonds natural?", a: `Some are. Natural purples get their color from strain in the crystal, like pinks. Treated and lab purples exist too, so check the report.` },
  { q: "What is a purple diamond called?", a: `GIA calls it a Fancy Purple, often with a second color, like Fancy Pink Purple. Bluish-gray stones may be graded violet, which GIA treats as a separate color.` },
  { q: "Can purple diamonds be lab grown?", a: `Yes, though fewer than other colors. We found ${LAB.n} lab purples, all graded by IGI. Most are Fancy Vivid Purple.` },
  { q: "Do lab grown purple diamonds exist?", a: `Yes, but they're less common than lab pinks or blues. We found ${LAB.n} lab purples, mostly round, from ${fmt(LAB.minPrice!)}.`, link: "lab" },
  { q: "How much is a lab grown purple diamond?", a: `About ${fmt(l1.p50)} at 1 carat, ${fmt(lab(2).p50)} at 2 carats and ${fmt(lab(3).p50)} at 3 carats. Those are middle prices for a Fancy Vivid round in VS1.`, link: "lab" },
  { q: "Are purple diamonds more expensive than other lab colors?", a: `Yes, a little. A 1 carat lab purple costs about ${fmt(l1.p50)}. Lab pink, blue and green cost a few hundred dollars at the same size.`, link: "lab" },
  { q: "Which color is best in lab grown diamonds?", a: `For white lab diamonds, D to F color looks icy white and costs little extra. For colored lab diamonds, pick the shade you love, since color strength barely changes the price.` },
  { q: "What grade lab diamond is best?", a: `For value, VS1 or VS2 clarity looks clean to the eye. Higher clarity costs more without a visible gain.` },
  { q: "What color is the cheapest diamond?", a: `Brown is the cheapest natural fancy color in our data. Among white diamonds, lower color grades like J and K cost the least.` },
  { q: "What is the most expensive purple diamond?", a: `The priciest purple we found for sale was ${fmt(NAT.maxPrice!)}, a ${NAT.priciest![2]} carat ${NAT.priciest![3]} ${NAT.priciest![4]}. Bigger, purer purples sell privately or at auction.` },
  { q: "How much is a half carat purple diamond?", a: `About ${fmt(n05.p50)} for a natural Fancy Pink Purple in SI2. Most sell between ${fmt(n05.p10)} and ${fmt(n05.p90)}. Lab purples start at about 1 carat.` },
  { q: "Is purple diamond cheaper than blue?", a: `Usually. Natural blues in our scan cost far more per carat than natural purples. Both are rare, but blue sits near the top of the market.` },
  { q: "What is the real purple diamond price?", a: `Real natural purples in our scan sold for ${fmt(NAT.minPrice!)} and up. Real lab purples sold for ${fmt(LAB.minPrice!)} and up. Both are real diamonds; natural ones are just far rarer.` },
  { q: "How much is a raw purple diamond?", a: `We don't have reliable prices for rough purple diamonds. Rough stones sell between miners and cutters, not in stores. Cut and polished prices are what you'll see at retail.` },
  { q: "Is a purple diamond a good investment?", a: `Treat it as a stone to wear. Natural purples are rare, but dealers buy below retail and there's no published resale rate. Lab purples lose most of their value.` },
];

const STEPS = [
  { name: "Natural purple or lab purple", text: "Natural purples cost tens of thousands per carat. Lab purples cost about a thousand." },
  { name: "Pick the hue", text: "Pink purple, pinkish purple or pure purple. Most natural purples are pink purple." },
  { name: "Pick the intensity", text: "Fancy or Fancy Intense, from the GIA report." },
  { name: "Set shape, carat and clarity", text: "Most natural purples are under half a carat and SI2." },
  { name: "Check your quote", text: "Put the quote into the checker. With so few purples for sale, compare against every real one." },
];

export default function PurpleDiamondPriceCalculatorPage() {
  return (
    <ColoredPageShell
      color="purple" slug={SLUG} title={TITLE} desc={DESC} hook={HOOK} start={{ lab: { modifier: "" } }}
      intro={<>Our purple diamond price calculator shows the fair purple diamond price for any hue, intensity and size. It prices natural and lab-grown purples from {NAT.n! + LAB.n!} real stones.</>}
      about={["Purple diamond", "Purple diamond price", "Purple diamond price per carat", "Natural purple diamond", "Lab-grown purple diamond"]}
      faqs={FAQS} steps={STEPS}
      stepsQuote={<>When I check a purple, I turn it slowly under the light. The color can shift from strong to soft as it moves.</>}
    >
      <Summary
        items={[
          <><strong>Natural purple is rare and pricey.</strong> A 1 ct Fancy Pink Purple costs about <EN v={n1.p50} b={n1} />.</>,
          <><strong>Most are small.</strong> Half the natural purples we found were {NAT.medianCarat} ct or less. A half carat costs about <EN v={n05.p50} b={n05} />.</>,
          <><strong>Most are pink purple.</strong> {nPP} of {NAT.n} natural purples had pink in the name.</>,
          <><strong>Lab purple brings it within reach.</strong> A 1 ct lab Fancy Vivid Purple costs about <EL v={l1.p50} b={l1} />.</>,
          <>→ Best value natural pick: {S(ex("natural", "Fancy:0.3"))}. Best lab pick: {S(ex("lab", "Fancy Vivid:1.5"))}.</>,
        ]}
        priority={<>Priority: for natural, think small and strong. For size and a vivid purple, buy lab.</>}
      />

      <Table
        head={["Quick pick", "Real purple diamond", "What this means"]}
        rows={[
          ["Entry natural", S(ex("natural", "Fancy:0.3")), "The size most natural purples come in."],
          ["Bigger natural", S(ex("natural", "Fancy:0.5")), "Half a carat of natural purple is a rare find."],
          ["Stronger color", S(ex("natural", "Fancy Intense:0.3") ?? ex("natural", "Fancy Intense:0.5")), "A deeper purple. Costs more per carat."],
          ["Best value lab", S(ex("lab", "Fancy Vivid:1.5")), `A vivid purple center stone for about ${fmt(ex("lab", "Fancy Vivid:1.5")?.[8] ?? lab(1.5).p50)}.`],
        ]}
      />
      <p style={pStyle}><strong>Verdict:</strong> Natural purple is a small-stone market. If you want a purple over 1 carat, lab-grown is the practical choice.</p>
      <p style={pStyle}>
        To see purple beside every other color, try our <Link href="/colored-diamond-price-calculator" style={gold}>colored diamond price calculator</Link>. The <Link href="/pink-diamond-price-calculator" style={gold}>pink diamond price calculator</Link> covers purple&apos;s closest relative.
      </p>

      <h2 style={h2Style}>Purple Diamond Price Per Carat</h2>
      <p style={pStyle}>
        Short answer: natural purple costs tens of thousands per carat, and the price climbs fast with size. These are middle prices for a Fancy Pink Purple cushion in SI2, the most common grade.
      </p>
      <Table
        head={["Carat", "Natural pink purple", "Per carat", "Lab Fancy Vivid purple", "Real natural example", "What this means"]}
        rows={[0.3, 0.5, 1, 1.5, 2].map((ct) => {
          const b = nat(ct), lb = lab(Math.max(1, ct));
          return [`${ct} ct`, <EN key="a" v={b.p50} b={b} />, <EN key="b" v={b.p50 / ct} b={b} />, ct >= 1 ? <EL key="c" v={lb.p50} b={lb} /> : <span key="c" style={{ color: "#999" }}>Not sold this small</span>, S(ex("natural", `Fancy:${ct}`), false),
            ct <= 0.3 ? "Most natural purples are this size." : ct <= 0.5 ? "A rare, visible natural purple." : ct <= 1 ? "Very few natural purples reach 1 carat." : "Collector territory. Expect a long search."];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> Natural purple gets much pricier per carat as it grows. Lab purple stays near {fmt(l1.p50)} per carat. Only {NAT.n} natural purples were for sale, so treat natural estimates as a guide.</p>
      <h3 style={h3Style}>Purple Diamond Price Chart by Size and Intensity</h3>
      <p style={pStyle}>
        This chart shows both levers at once. Read across for a stronger color, and down for a bigger stone. All are natural pink purple cushions in SI2.
      </p>
      <Table
        head={["Carat", "Fancy", "Fancy Intense", "What this means"]}
        rows={[0.3, 0.5, 1].map((ct) => {
          const f = nat(ct), i = nat(ct, { intensity: "Fancy Intense" });
          return [`${ct} ct`, <EN key="a" v={f.p50} b={f} />, <EN key="b" v={i.p50} b={i} />, ct <= 0.3 ? "A strong color costs little extra at this size." : ct <= 0.5 ? "The gap between grades widens." : "Intensity adds tens of thousands here."];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> At a third of a carat, Fancy Intense is an easy upgrade. At 1 carat, the same upgrade costs as much as a car.</p>
      <Quote>I&apos;ve set small natural purples as side stones next to a white diamond. Even at a third of a carat, the color stands out.</Quote>

      <h2 style={h2Style}>Purple vs Pink vs Other Colors: 1 Carat Prices</h2>
      <p style={pStyle}>
        Natural purple is one of the priciest colors per carat. It sits close to pink and well above yellow or brown. Here&apos;s how 1 carat natural stones compare in our data.
      </p>
      <Table
        head={["1 ct natural, most common grade", "Middle price", "What this means"]}
        rows={(["purple", "pink", "green", "orange", "yellow", "brown"] as const).map((c) => {
          const k = kit(c), b = k.nat(1);
          return [c === "purple" ? "Purple (this page)" : <Link key="n" href={`/${c}-diamond-price-calculator`} style={gold}>{k.L}</Link>, <a key="p" href={k.natUrl} target="_blank" rel="sponsored noopener noreferrer" style={gold}>{fmt(b.p50)}</a>,
            c === "purple" ? "Rare and small. Priced near pink." : b.p50 > n1.p50 ? "Costs more than purple at 1 carat." : "Costs less than purple at 1 carat."];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> If you want a rare natural color for less than purple, look at green or orange. If purple is the color you love, go small or go lab.</p>
      <Quote>When clients can&apos;t decide between pink and purple, I show them both under daylight. Purple reads cooler and richer. Pink reads softer.</Quote>
      <p style={pStyle}>→ Pick: {S(ex("natural", "Fancy:0.5"))}.</p>

      <h2 style={h2Style}>The Pink-Purple Overlap: Why Most Purples Are Part Pink</h2>
      <p style={pStyle}>
        Purple and pink come from the same cause, so they often mix. In our scan, {nPP} of {NAT.n} natural purples were Pink Purple. Another {nPish} were Pinkish Purple, and none were pure purple.
      </p>
      <p style={pStyle}>
        We call this the Pink-Purple Overlap. The more purple dominates, the rarer the stone. In our data, a Pinkish Purple costs about {pct(pinkish1.p50 / n1.p50 - 1)}% {pinkish1.p50 < n1.p50 ? "less" : "more"} than a Pink Purple.
      </p>
      <Table
        head={["1 ct natural Fancy, SI2", "Middle price", "Natural purples we found", "What this means"]}
        rows={[["Pink purple", "Pink"], ["Pinkish purple", "Pinkish"]].map(([name, w]) => {
          const b = nat(1, { modifier: w });
          return [name, <EN key="a" v={b.p50} b={b} />, String(count("natural", "hues", w)), w === "Pink" ? "Pink and purple in balance. The most common." : "Mostly purple, with a pink hint."];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> Pick by the color you see in the video, not the name. Both look purple-pink in a ring.</p>

      <h2 style={h2Style}>The Lamellae Effect: Why Purple Color Shifts</h2>
      <p style={pStyle}>
        Purple color sits in thin layers inside the crystal. <Ext href={SRC.gg}>GIA research</Ext> found the color can look different depending on the viewing angle. Gemologists call these layers lamellae.
      </p>
      <p style={pStyle}>
        We call this the Lamellae Effect. It&apos;s why two purples with the same grade can look different face-up. Always check a video before you buy.
      </p>
      <p style={pStyle}>
        GIA also says unmodified purple is the rarest of the purple range. That fits our data: no pure purples were for sale.
      </p>

      <h2 style={h2Style}>Purple Diamond Price by Intensity</h2>
      <p style={pStyle}>
        A stronger purple costs more. Fancy Intense costs about {(iI.p50 / n1.p50).toFixed(1)} times Fancy at 1 carat in our data.
      </p>
      <Table
        head={["1 ct natural pink purple, SI2", "Middle price", "Natural purples we found", "What this means"]}
        rows={(["Fancy", "Fancy Intense"] as const).map((it) => {
          const b = nat(1, { intensity: it });
          return [it, <EN key="a" v={b.p50} b={b} />, String(count("natural", "intensities", it)), it === "Fancy" ? "A soft purple-pink. The most common." : "A deeper purple. Fewer for sale."];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> Fancy gives you a natural purple for less. Fancy Intense is the step up if color depth matters most.</p>

      <h2 style={h2Style}>Lab Grown Purple Diamond Price</h2>
      <p style={pStyle}>
        Lab purples cost more than other lab colors, but far less than natural. Most are rounds of 1 carat or more. Here&apos;s what a Fancy Vivid round in VS1 costs.
      </p>
      <Table
        head={["Carat", "Lab price", "Most sell for", "Real lab example", "What this means"]}
        rows={[1, 1.5, 2, 3].map((ct) => {
          const b = lab(ct);
          return [`${ct} ct`, <EL key="a" v={b.p50} b={b} />, `${fmt(b.p10)}–${fmt(b.p90)}`, S(ex("lab", `Fancy Vivid:${ct}`), false),
            ct <= 1 ? "A purple ring stone at about a thousand dollars." : ct <= 2 ? "A bold purple. The sweet spot." : "A big purple that few natural stones can match."];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> Lab purple is the realistic way to wear a purple over 1 carat. Choice is limited, so check the live list often.</p>
      <p style={pStyle}>→ Pick: {S(ex("lab", "Fancy Vivid:2"))}.</p>

      <h2 style={h2Style}>Does Shape or Clarity Change Purple Prices?</h2>
      <p style={pStyle}>
        A little. Most natural purples are cushions, pears or ovals, and their prices sit close together. Clarity matters less than color, and most natural purples are SI2.
      </p>
      <Table
        head={["1 ct natural pink purple", "Middle price", "What this means"]}
        rows={[["Cushion, SI2", { shape: "Cushion" }], ["Oval, SI2", { shape: "Oval" }], ["Pear, SI2", { shape: "Pear" }], ["Cushion, SI1", { clarity: "SI1" }], ["Cushion, VS2", { clarity: "VS2" }]].map(([name, o]) => {
          const b = nat(1, o as { shape?: string; clarity?: string });
          return [name as string, <EN key="a" v={b.p50} b={b} />, (name as string).includes("SI2") ? "The most common grade for natural purple." : "A cleaner stone for a modest step up."];
        })}
      />
      <p style={pStyle}><strong>Verdict:</strong> Stay at SI2 or SI1 and put your budget into color and size. In lab purples, round is the most common shape and VS1 the usual clarity.</p>

      <h2 style={h2Style}>Purple Diamond vs Amethyst</h2>
      <p style={pStyle}>
        Amethyst is the everyday purple gem, and it costs very little. It&apos;s quartz, so it&apos;s softer and scratches more easily. A purple diamond is far harder and sparkles more.
      </p>
      <p style={pStyle}>
        If you want purple on a tight budget, amethyst works. If you want a ring to wear daily for decades, a lab purple diamond is the tougher choice.
      </p>

      <h2 style={h2Style}>Pros and Cons of Buying a Purple Diamond</h2>
      <h3 style={h3Style}>Pros</h3>
      <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
        <li>Natural purple is scarcer than pink in stores.</li>
        <li>Small natural purples make striking side stones.</li>
        <li>Lab purples give a vivid color at about {fmt(l1.p50)} per carat.</li>
        <li>Much harder than amethyst for daily wear.</li>
      </ul>
      <h3 style={h3Style}>Cons</h3>
      <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
        <li>Only {NAT.n} natural and {LAB.n} lab purples were for sale.</li>
        <li>Most natural purples are under half a carat.</li>
        <li>Color can shift with the viewing angle.</li>
        <li>Lab purples lose most of their value once bought.</li>
      </ul>

      <h2 style={h2Style}>Expert Summary</h2>
      <p style={pStyle}>
        <Link href="/about-farzana" style={gold}>Farzana Hasan, diamond expert</Link>, looked at each natural purple in our scan to shape this advice. For natural, a third of a carat in Fancy Pink Purple is the realistic start. For a vivid purple center stone, a 1.5 carat lab purple at about <EL v={lab(1.5).p50} b={lab(1.5)} /> is the value pick.
      </p>

      <h2 style={h2Style}>Best For</h2>
      <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
        <li><strong>Natural on a budget:</strong> a small Fancy Pink Purple, like {S(ex("natural", "Fancy:0.3"), false)}.</li>
        <li><strong>Rare natural color:</strong> a Fancy Intense purple, like {S(ex("natural", "Fancy Intense:0.5") ?? ex("natural", "Fancy Intense:0.3"), false)}.</li>
        <li><strong>Purple engagement ring:</strong> a 1.5 to 2 carat lab purple, like {S(ex("lab", "Fancy Vivid:2"), false)}.</li>
        <li><strong>Pink, not purple:</strong> see our <Link href="/pink-diamond-price-calculator" style={gold}>pink diamond price calculator</Link>.</li>
      </ul>
    </ColoredPageShell>
  );
}
