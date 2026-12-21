import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import DiamondCalculator from "@/components/DiamondCalculator";
import { NM, LM, priceAny, monthYear, freshNat, freshLab } from "@/lib/diamondPrice";
import { labCaratRange, labStoneUrl, linkPlan, type LabStone, type LabRow } from "@/lib/labModel";
import { blueNileSearchUrl } from "@/lib/priceModel";

// Built once at deploy time: the price links below are checked against our real stones (read from public/data).
export const dynamic = "force-static";
const rowsCache: Record<string, LabRow[]> = {};
const rowsFor = (kind: "natural" | "lab", shape: string): LabRow[] => {
  const f = `${kind}-stones-${shape}.json`;
  if (!rowsCache[f]) {
    try { rowsCache[f] = JSON.parse(fs.readFileSync(path.join(/*turbopackIgnore: true*/ process.cwd(), "public/data", f), "utf8")); } catch { rowsCache[f] = []; }
  }
  return rowsCache[f];
};

// Every number on this page comes from the natural and lab models (asscher stones), so it updates on each rebuild.
// Sentences that compare two prices are worded from the numbers too, so they stay true after a rebuild.
// Asscher is a step cut, so the calculator keeps its cut grade choice (natural only): in our data the listing's cut grade
// moves asscher prices more than most shapes (see effects.shapeCut.asscher). GIA itself gives asschers no cut grade.
const URL = "https://diamondcritics.com/asscher-cut-diamond-price-calculator";
const FEATURE = "https://diamondcritics.com/images/asscher-cut-diamond-price-calculator.jpg";
const OG = "https://diamondcritics.com/images/og/asscher-cut-diamond-price-calculator.jpg";
const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const NAT_N = NM.counts.asscher, LAB_N = LM.counts.asscher, ALL_N = NAT_N + LAB_N;
const UPDATED = monthYear(NM.newestPriceDate);
const ACC = (NM.accuracy as unknown as { byShape: Record<string, { tested: number; medianError: number; within20: number; coverageP10P90: number }> }).byShape.asscher;

// ── prices ──
type Cut = "Good" | "Very Good" | "Ideal";
const nat = (ct: number, color = "G", clarity = "VS1", shape = "asscher", cut?: Cut) => priceAny({ origin: "natural", shape, carat: ct, color, clarity, ...(cut ? { cut } : {}) });
const lab = (ct: number, color = "G", clarity = "VS1") => priceAny({ origin: "lab", shape: "asscher", carat: ct, color, clarity });
const [LAB_LO, LAB_HI] = labCaratRange(LM, "asscher");
const [, NAT_HI] = labCaratRange(NM, "asscher");
const hasLab = (ct: number) => ct >= Math.max(0.7, LAB_LO) && ct <= LAB_HI;
// Same link logic as the calculator's main button: a price window when enough real stones fit it, and never an empty page.
const natUrl = (ct: number, color = "G", clarity = "VS1", shape = "asscher", cut?: Cut) => {
  const i = { origin: "natural" as const, shape, carat: ct, color, clarity, ...(cut ? { cut } : {}) };
  if (!freshNat(i)) return blueNileSearchUrl(i);
  const e = priceAny(i);
  return blueNileSearchUrl(i, linkPlan(NM, rowsFor("natural", shape), i, e.low, e.high, 0.85, "GIA"));
};
const labUrl = (ct: number, color = "G", clarity = "VS1") => {
  const i = { origin: "lab" as const, shape: "asscher", carat: ct, color, clarity };
  if (!freshLab(i)) return blueNileSearchUrl(i);
  const e = priceAny(i);
  return blueNileSearchUrl(i, linkPlan(LM, rowsFor("lab", "asscher"), i, e.low, e.high, 0.6));
};
const pctLess = (a: number, b: number) => Math.round((1 - a / b) * 100);
const pctMore = (a: number, b: number) => Math.round((a / b - 1) * 100);
// "about the same as" / "12% less than" / "8% more than", from two prices
const vsWord = (a: number, b: number) => {
  const d = a / b - 1;
  return Math.abs(d) < 0.05 ? "about the same as" : d < 0 ? `${Math.round(-d * 100)}% less than` : `${Math.round(d * 100)}% more than`;
};

const n05 = nat(0.5), n09 = nat(0.9), n1 = nat(1), n15 = nat(1.5), n2 = nat(2), n3 = nat(3), n4 = nat(4), n5 = nat(5);
const l05 = lab(0.5), l1 = lab(1), l15 = lab(1.5), l2 = lab(2), l3 = lab(3);
const SAVE_09 = pctLess(n09.typical, n1.typical);
// asscher against other shapes, worded from the data at both sizes each FAQ answer names
const side = (d: number) => (Math.abs(d) < 0.05 ? 0 : Math.sign(d));
// lead3: the opening answer must hold at 1, 2 and 3 carats, or it says "it depends on the size"
const lead3 = (c: { d1: number; d2: number; d3: number }, yes: string, same: string, no: string) => side(c.d1) !== side(c.d2) || side(c.d1) !== side(c.d3) ? "It depends on the size, in the inventory we checked." : side(c.d1) < 0 ? yes : side(c.d1) === 0 ? same : no;
const cmp = (sh: string) => {
  const a1 = nat(1, "G", "VS1", sh), a2 = nat(2, "G", "VS1", sh), a3 = nat(3, "G", "VS1", sh);
  return { one: a1, two: a2, three: a3, d1: n1.typical / a1.typical - 1, d2: n2.typical / a2.typical - 1, d3: n3.typical / a3.typical - 1 };
};
const RD = cmp("round"), EM = cmp("emerald"), PR = cmp("princess"), CU = cmp("cushion"), RA = cmp("radiant");
const vs2 = nat(1, "G", "VS2"), si1 = nat(1, "G", "SI1"), h1 = nat(1, "H", "VS1"), d1 = nat(1, "D", "VS1"), dfl1 = nat(1, "D", "FL");
const labShare1 = Math.round((l1.typical / n1.typical) * 1000) / 10;
// "Is $600 a fair price for a 1 carat lab asscher?" (a question people ask about lab diamonds), answered from the lab range
const FAIR = 600;
const FAIR_LEAD = FAIR > l1.high ? `It's on the high side for a G-VS1 asscher.` : FAIR < l1.low ? `It's a low price for a G-VS1 asscher, so check the grading report.` : `Yes, for a G-VS1 asscher.`;

// cut grades (natural only): how many asschers carry each grade on the listing
const CUT_NAMES = NM.cuts as string[];
const cutCount = (c: Cut) => rowsFor("natural", "asscher").filter((r) => CUT_NAMES[r[4] as number] === c).length;
const IDEAL_N = cutCount("Ideal");
const cutG1 = nat(1, "G", "VS1", "asscher", "Good"), cutV1 = nat(1, "G", "VS1", "asscher", "Very Good"), cutI1 = nat(1, "G", "VS1", "asscher", "Ideal");

// how common asschers are among the natural diamonds we checked
const ALL_NAT = Object.values(NM.counts as Record<string, number>).reduce((a, b) => a + b, 0);
const ONE_IN = Math.round(ALL_NAT / NAT_N);

// biggest G-VS1 asscher a budget buys
function biggest(budget: number, origin: "natural" | "lab"): { ct: number; capped: boolean } {
  const hi = origin === "lab" ? Math.min(LAB_HI, 10) : Math.min(NAT_HI, 5);
  let best = 0;
  for (let c = 0.5; c <= hi + 1e-9; c = Math.round((c + 0.01) * 100) / 100) {
    const p = (origin === "lab" ? lab(c) : nat(c)).typical;
    if (p <= budget) best = c;
  }
  return { ct: best, capped: best >= hi - 0.01 };
}
const BUDGETS = [3000, 5000, 10000, 15000, 20000, 50000].map((b) => ({ b, n: biggest(b, "natural"), l: biggest(b, "lab") }));
const B5 = BUDGETS.find((x) => x.b === 5000)!, B10 = BUDGETS.find((x) => x.b === 10000)!, B20 = BUDGETS.find((x) => x.b === 20000)!;
const ctTxt = (x: { ct: number; capped: boolean }) => (x.ct === 0 ? "under 0.5 ct" : x.capped ? `${x.ct.toFixed(1)}+ ct` : `${x.ct.toFixed(2)} ct`);
const LAB2_UNDER_5K = l2.typical <= 5000;

// shape comparison (G-VS1 natural)
const SHAPE_SIZES = [1, 1.5, 2, 3];
const SHAPE_NAME: Record<string, string> = { round: "Round", oval: "Oval", cushion: "Cushion", emerald: "Emerald", pear: "Pear", radiant: "Radiant", princess: "Princess", marquise: "Marquise", asscher: "Asscher", heart: "Heart" };
const perShape1 = Object.keys(SHAPE_NAME).map((sh) => [sh, nat(1, "G", "VS1", sh).typical] as [string, number]).sort((a, b) => a[1] - b[1]);
const cheapestShape1 = perShape1[0], priciestShape1 = perShape1[perShape1.length - 1];
const asscherRank1 = perShape1.findIndex(([sh]) => sh === "asscher") + 1;
const SHAPES_N = perShape1.length;

// round-number jumps; thin = few real stones just under the line, so that row is only a rough guide
const nearCount = (lo: number, hi: number) => rowsFor("natural", "asscher").filter((r) => r[1] >= lo && r[1] < hi).length;
const JUMPS = [[0.9, 1], [1.4, 1.5], [1.9, 2], [2.9, 3]].map(([a, b]) => ({ a, b, pa: nat(a).typical, pb: nat(b).typical, thin: nearCount(a * 0.97, b) < 20 || nearCount(b, b * 1.03) < 20 }));
const BIG_JUMP = [...JUMPS].filter((j) => !j.thin).sort((x, y) => (1 - x.pa / x.pb) - (1 - y.pa / y.pb)).pop()!;

// real listings (closest real stone to the model's middle price at each size)
const natEx = (NM.facts as unknown as { examples: Record<string, LabStone> }).examples;
const labEx = (LM.facts as unknown as { examples: Record<string, LabStone> }).examples;
// a listing is shown only when its price sits inside the calculator's range for its own grades ("close to the typical price")
const inRange = (s: LabStone | undefined, origin: "natural" | "lab") => {
  if (!s) return null;
  const e = priceAny({ origin, shape: "asscher", carat: s[2], color: s[3], clarity: s[4] });
  return s[6] >= e.low && s[6] <= e.high ? s : null;
};
const EX = ["0.5", "1", "1.5", "2", "3", "4", "5"].map((k) => ({ k, n: inRange(natEx[`asscher:${k}`], "natural"), l: inRange(labEx[`asscher:${k}`], "lab") })).filter((x) => x.n || x.l);

const TITLE = "Asscher Cut Diamond Price Calculator & Price Chart by Carat";
const DESC = `Free asscher cut diamond price calculator and price chart by carat. Price natural or lab asscher diamonds from ${ALL_N.toLocaleString("en-US")} real listings.`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: URL },
  openGraph: {
    title: TITLE, description: DESC, url: URL, type: "website", siteName: "Diamond Critics",
    images: [{ url: OG, width: 1500, height: 1000, alt: "Asscher cut diamond price calculator and price chart with real natural and lab-grown asscher cut prices" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

// ── FAQs (Bing first, then Google, then Brave: autocomplete, related searches and People Also Ask), shared by the page and the FAQPage schema ──
// urls: one link per dollar amount in the answer, in order (null = plain text, e.g. a budget)
const FAQS: { q: string; a: string; urls?: (string | null)[]; more?: { href: string; text: string } }[] = [
  { q: "How much is a 1 carat asscher cut diamond?", a: `A natural 1 carat asscher cut in G color and VS1 clarity costs about ${fmt(n1.typical)}. Most sell between ${fmt(n1.low)} and ${fmt(n1.high)}. A lab-grown one with the same grades costs about ${fmt(l1.typical)}.`, urls: [natUrl(1), natUrl(1), natUrl(1), labUrl(1)], more: { href: "/1-carat-asscher-cut-diamond-ring", text: "1 carat asscher cut guide" } },
  { q: "How much is a half carat asscher cut diamond?", a: `About ${fmt(n05.typical)} for a natural G-VS1 at 0.5 carat. Most sell between ${fmt(n05.low)} and ${fmt(n05.high)}. ${hasLab(0.5) ? `Lab-grown costs about ${fmt(l05.typical)}.` : "Lab-grown asschers this small are rare, so we don't price them."}`, urls: [natUrl(0.5), natUrl(0.5), natUrl(0.5), ...(hasLab(0.5) ? [labUrl(0.5)] : [])] },
  { q: "How much is a 1.5 carat asscher cut diamond?", a: `About ${fmt(n15.typical)} for a natural G-VS1. Most sell between ${fmt(n15.low)} and ${fmt(n15.high)}. Lab-grown costs about ${fmt(l15.typical)}.`, urls: [natUrl(1.5), natUrl(1.5), natUrl(1.5), labUrl(1.5)], more: { href: "/1-5-carat-asscher-cut-diamond-ring", text: "1.5 carat asscher cut guide" } },
  { q: "How much is a 2 carat asscher cut diamond?", a: `About ${fmt(n2.typical)} for a natural G-VS1. Most sell between ${fmt(n2.low)} and ${fmt(n2.high)}. Lab-grown costs about ${fmt(l2.typical)}.`, urls: [natUrl(2), natUrl(2), natUrl(2), labUrl(2)], more: { href: "/2-carat-asscher-cut-diamond-ring", text: "2 carat asscher cut guide" } },
  { q: "How much is a 3 carat asscher cut diamond?", a: `About ${fmt(n3.typical)} for a natural G-VS1. Most sell between ${fmt(n3.low)} and ${fmt(n3.high)}. Lab-grown costs about ${fmt(l3.typical)}.`, urls: [natUrl(3), natUrl(3), natUrl(3), labUrl(3)], more: { href: "/3-carat-asscher-cut-diamond-ring", text: "3 carat asscher cut guide" } },
  { q: "How much is a 4 carat asscher cut diamond?", a: `About ${fmt(n4.typical)} for a natural G-VS1. Most sell between ${fmt(n4.low)} and ${fmt(n4.high)}.`, urls: [natUrl(4), natUrl(4), natUrl(4)] },
  { q: "How much is a 5 carat asscher cut diamond?", a: `About ${fmt(n5.typical)} for a natural G-VS1. Most sell between ${fmt(n5.low)} and ${fmt(n5.high)}. Few natural asschers this big are for sale, so prices vary a lot.`, urls: [natUrl(5), natUrl(5), natUrl(5)] },
  { q: "What is the asscher cut diamond price per carat?", a: `It climbs with size. A 1 carat G-VS1 asscher costs about ${fmt(n1.typical)} per carat. At 2 carats it's about ${fmt(n2.typical / 2)} per carat, and at 3 carats about ${fmt(n3.typical / 3)}.`, urls: [natUrl(1), natUrl(2), natUrl(3)] },
  { q: "How much is a lab grown asscher cut diamond?", a: `A 1 carat G-VS1 lab asscher costs about ${fmt(l1.typical)}. That's about ${labShare1}% of the natural price. A 2 carat costs about ${fmt(l2.typical)}, and a 3 carat about ${fmt(l3.typical)}.`, urls: [labUrl(1), labUrl(2), labUrl(3)], more: { href: "/lab-grown-asscher-cut-diamond", text: "lab grown asscher cut guide" } },
  { q: "Is $600 a fair price for a 1 carat lab grown asscher cut diamond?", a: `${FAIR_LEAD} Most 1 carat G-VS1 lab asschers sell between ${fmt(l1.low)} and ${fmt(l1.high)}. Higher grades cost more, so check the color and clarity first.`, urls: [labUrl(1), labUrl(1)] },
  { q: "Are asscher cut diamonds more expensive?", a: `${asscherRank1 <= 3 ? "No. In the inventory we checked, asschers are one of the cheapest shapes." : asscherRank1 <= 5 ? "No. In the inventory we checked, asschers cost less than most shapes." : asscherRank1 <= 7 ? "Not really. In the inventory we checked, asschers are mid-priced." : "Yes. In the inventory we checked, asschers cost more than most shapes."} A 1 carat G-VS1 asscher costs about ${fmt(n1.typical)}. That's ${vsWord(n1.typical, RD.one.typical)} a round at ${fmt(RD.one.typical)}. It ranks ${asscherRank1} of ${SHAPES_N} shapes from cheapest.`, urls: [natUrl(1), natUrl(1, "G", "VS1", "round")] },
  { q: "Why are asscher cut diamonds so expensive?", a: `Most aren't. A 1 carat G-VS1 asscher costs about ${fmt(n1.typical)}. Top asschers cost more for three reasons. The open step facets show flaws, so you need higher clarity. Ideal-cut asschers are rare and cost about ${pctMore(cutI1.typical, cutV1.typical)}% more than Very Good. And big asschers are scarce.`, urls: [natUrl(1)] },
  { q: "Are asscher cut diamonds cheaper than round?", a: `${lead3(RD, "Yes.", "Not really, in the inventory we checked.", "No. In the inventory we checked, asschers cost more.")} A 1 carat G-VS1 asscher costs about ${fmt(n1.typical)}, ${vsWord(n1.typical, RD.one.typical)} a round at ${fmt(RD.one.typical)}. At 2 carats the asscher runs ${vsWord(n2.typical, RD.two.typical)} the round. At 3 carats it runs ${vsWord(n3.typical, RD.three.typical)} the round.`, urls: [natUrl(1), natUrl(1, "G", "VS1", "round")], more: { href: "/round-diamond-vs-asscher-cut", text: "round vs asscher guide" } },
  { q: "Is asscher cut cheaper than emerald cut?", a: `${lead3(EM, "Yes, in the inventory we checked.", "They cost about the same.", "No. Asschers cost more in the inventory we checked.")} A 1 carat G-VS1 asscher costs about ${fmt(n1.typical)}, ${vsWord(n1.typical, EM.one.typical)} an emerald cut at ${fmt(EM.one.typical)}. At 2 carats the asscher runs ${vsWord(n2.typical, EM.two.typical)} the emerald. At 3 carats it runs ${vsWord(n3.typical, EM.three.typical)} the emerald.`, urls: [natUrl(1), natUrl(1, "G", "VS1", "emerald")], more: { href: "/asscher-vs-emerald-cut-diamond", text: "asscher vs emerald cut guide" } },
  { q: "Asscher vs princess cut: which costs more?", a: `${lead3(PR, "The asscher costs less.", "They cost about the same.", "The asscher costs more.")} A 1 carat G-VS1 asscher costs about ${fmt(n1.typical)}, ${vsWord(n1.typical, PR.one.typical)} a princess at ${fmt(PR.one.typical)}. At 2 carats the asscher runs ${vsWord(n2.typical, PR.two.typical)} the princess. At 3 carats it runs ${vsWord(n3.typical, PR.three.typical)} the princess.`, urls: [natUrl(1), natUrl(1, "G", "VS1", "princess")], more: { href: "/princess-cut-vs-asscher-cut-diamond", text: "princess vs asscher guide" } },
  { q: "Asscher vs cushion cut: which costs more?", a: `${lead3(CU, "The asscher costs less.", "They cost about the same.", "The asscher costs more.")} A 1 carat G-VS1 asscher costs about ${fmt(n1.typical)}, ${vsWord(n1.typical, CU.one.typical)} a cushion at ${fmt(CU.one.typical)}. At 2 carats the asscher runs ${vsWord(n2.typical, CU.two.typical)} the cushion. At 3 carats it runs ${vsWord(n3.typical, CU.three.typical)} the cushion.`, urls: [natUrl(1), natUrl(1, "G", "VS1", "cushion")], more: { href: "/asscher-cut-vs-cushion-cut-diamond", text: "asscher vs cushion guide" } },
  { q: "Asscher vs radiant cut: which costs more?", a: `${lead3(RA, "The asscher costs less.", "They cost about the same.", "The asscher costs more.")} A 1 carat G-VS1 asscher costs about ${fmt(n1.typical)}, ${vsWord(n1.typical, RA.one.typical)} a radiant at ${fmt(RA.one.typical)}. At 2 carats the asscher runs ${vsWord(n2.typical, RA.two.typical)} the radiant. At 3 carats it runs ${vsWord(n3.typical, RA.three.typical)} the radiant.`, urls: [natUrl(1), natUrl(1, "G", "VS1", "radiant")], more: { href: "/asscher-cut-vs-radiant-cut-diamond", text: "asscher vs radiant guide" } },
  { q: "Is an asscher cut diamond rare?", a: `Fairly rare. Asschers were about 1 in ${ONE_IN} of the natural diamonds we checked. Big ones are rarer still, so prices above 3 carats vary a lot.` },
  { q: "Does cut grade change the price of an asscher cut diamond?", a: `Yes, more than most shapes. A 1 carat G-VS1 asscher with a Very Good cut costs about ${fmt(cutV1.typical)}. A Good cut costs about ${fmt(cutG1.typical)}, and an Ideal cut about ${fmt(cutI1.typical)}. Only ${IDEAL_N} of the ${NAT_N.toLocaleString("en-US")} natural asschers we checked had an Ideal cut grade.`, urls: [natUrl(1, "G", "VS1", "asscher", "Very Good"), natUrl(1, "G", "VS1", "asscher", "Good"), natUrl(1, "G", "VS1", "asscher", "Ideal")], more: { href: "/asscher-cut-diamond-ideal-proportions", text: "asscher ideal proportions guide" } },
  { q: "What is the difference between an asscher and a Royal Asscher?", a: "A Royal Asscher is a trademarked version of the cut, with 74 facets instead of the usual 58. It's sold by the Asscher family's company and costs more. Our prices cover standard asschers.", more: { href: "/royal-asscher-cut-diamond", text: "Royal Asscher guide" } },
  { q: "What is the difference between an asscher and a square emerald cut?", a: "Both are square step cuts. An asscher has larger cut corners, so it looks more octagonal. It shows a pattern of nested squares, often called the hall of mirrors." },
  { q: "How big is a 1 carat asscher cut diamond?", a: "About 5.5 x 5.5 mm. A 1 carat round is about 6.5 mm across. So the asscher faces up about 9% smaller.", more: { href: "/asscher-cut-diamond-size-chart", text: "asscher cut size chart" } },
  { q: "How big is a 2 carat asscher cut diamond?", a: "About 6.6 x 6.6 mm. A 3 carat is about 7.7 x 7.7 mm. At these sizes an asscher faces up about 15% to 17% smaller than a round." },
  { q: "How big is a $5,000 asscher cut diamond?", a: `About ${ctTxt(B5.n)} natural, in G color and VS1 clarity. Choose lab-grown and $5,000 buys ${ctTxt(B5.l)}. Dropping to H color gets you a little more size.`, urls: [null] },
  { q: "How many carats is a $10,000 asscher cut diamond?", a: `About ${ctTxt(B10.n)} natural, in G color and VS1 clarity. Lab-grown, $10,000 buys ${ctTxt(B10.l)}.`, urls: [null] },
  { q: "How big an asscher cut diamond will $20,000 buy?", a: `About ${ctTxt(B20.n)} natural, in G color and VS1 clarity. Lab-grown, $20,000 buys ${ctTxt(B20.l)}. Most people spend far less on a lab stone and put the rest into the setting.`, urls: [null] },
  { q: "Can you get a 2 carat asscher cut diamond for $5,000?", a: LAB2_UNDER_5K ? `Yes, if it's lab-grown. A 2 carat G-VS1 lab asscher costs about ${fmt(l2.typical)}. A natural one costs about ${fmt(n2.typical)}, so $5,000 buys about ${ctTxt(B5.n)} natural.` : `Not in G-VS1. A 2 carat lab asscher costs about ${fmt(l2.typical)} and a natural one about ${fmt(n2.typical)}.`, urls: [labUrl(2), natUrl(2), null] },
  { q: "What color and clarity are best for an asscher cut diamond?", a: `G color and VS1 clarity are the safe pick. A 1 carat G-VS1 costs about ${fmt(n1.typical)}. VS2 saves about ${pctLess(vs2.typical, n1.typical)}%, but buy it only if the video looks clean. Step cuts show flaws and color more than brilliant cuts.`, urls: [natUrl(1)], more: { href: "/asscher-cut-diamond-clarity", text: "asscher clarity guide" } },
  { q: "How accurate is this asscher cut diamond price calculator?", a: `We tested it on ${ACC.tested.toLocaleString("en-US")} natural asschers it never saw. The typical miss was ${(ACC.medianError * 100).toFixed(1)}%, and ${Math.round(ACC.within20 * 100)}% landed within 20% of the real price. Asscher prices vary more than most shapes, so use the range.` },
  { q: "What is the cheapest diamond shape?", a: `In our natural data, ${SHAPE_NAME[cheapestShape1[0]].toLowerCase()} is the cheapest at 1 carat G-VS1, at about ${fmt(cheapestShape1[1])}. The priciest is ${SHAPE_NAME[priciestShape1[0]].toLowerCase()}, at about ${fmt(priciestShape1[1])}. Asscher ranks ${asscherRank1} of ${SHAPES_N}.`, urls: [natUrl(1, "G", "VS1", cheapestShape1[0]), natUrl(1, "G", "VS1", priciestShape1[0])] },
  { q: "Does the price include the ring setting?", a: "No. Every price here is for the loose diamond only. Add the cost of the setting on top." },
];

const STEPS = [
  { name: "Choose natural or lab-grown", text: "This is the biggest price driver. Lab-grown asschers cost a small fraction of natural ones." },
  { name: "Set the carat weight", text: "Use the slider or type the weight from the grading report. Just under a round number saves the most." },
  { name: "Pick the color", text: "G or H looks white in most settings. Step cuts show color more than brilliant cuts." },
  { name: "Pick the clarity", text: "Asschers show flaws easily. VS1 is the safe pick." },
  { name: "Pick the cut grade", text: "Natural only. Leave it on Any, or match the cut grade on the listing you're checking." },
  { name: "Check the result", text: "See the typical price and the usual range. Real stones near your pick and a link to every match show too." },
];

const author = { "@type": "Person", "@id": "https://diamondcritics.com/about-farzana#person", name: "Farzana Hasan", url: "https://diamondcritics.com/about-farzana", jobTitle: "Diamond Expert" };
const publisher = { "@type": "Organization", "@id": "https://diamondcritics.com#org", name: "Diamond Critics", url: "https://diamondcritics.com", logo: { "@type": "ImageObject", url: "https://diamondcritics.com/favicon.ico" } };
const schema = {
  "@context": "https://schema.org",
  "@graph": [
    publisher, author,
    {
      "@type": "WebPage", "@id": `${URL}#page`, url: URL, name: TITLE, description: DESC,
      isPartOf: { "@type": "WebSite", name: "Diamond Critics", url: "https://diamondcritics.com" },
      primaryImageOfPage: { "@type": "ImageObject", url: FEATURE, width: 1500, height: 1000 }, author: { "@id": author["@id"] }, publisher: { "@id": publisher["@id"] },
      datePublished: "2026-12-20", dateModified: NM.newestPriceDate, inLanguage: "en-US", mainEntity: { "@id": `${URL}#tool` },
    },
    {
      "@type": "Article", "@id": `${URL}#article`, headline: TITLE, description: DESC, image: FEATURE,
      author: { "@id": author["@id"] }, publisher: { "@id": publisher["@id"] },
      datePublished: "2026-12-20", dateModified: NM.newestPriceDate, mainEntityOfPage: { "@id": `${URL}#page` },
      about: ["Asscher cut diamond price", "Asscher cut diamond price chart", "Asscher diamond price per carat", "Asscher cut diamond", "Lab grown asscher cut diamond price", "Diamond price calculator"],
    },
    {
      "@type": "WebApplication", "@id": `${URL}#tool`, name: "Asscher Cut Diamond Price Calculator",
      alternateName: ["Asscher Diamond Price Calculator", "Asscher Cut Diamond Cost Calculator", "Asscher Cut Diamond Value Calculator", "Asscher Cut Diamond Price Chart"], url: URL,
      description: `Free calculator that prices natural and lab-grown asscher cut diamonds from ${ALL_N.toLocaleString("en-US")} real retail listings.`,
      applicationCategory: "FinanceApplication", operatingSystem: "Web Browser", browserRequirements: "Requires JavaScript",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      featureList: ["Asscher cut diamond price by carat, color, clarity and cut", "Natural and lab-grown asscher cut prices", "Asscher cut diamond price per carat", "Asscher cut diamond price chart by carat", "Price quote checker", "Real asscher cut diamonds near your pick"],
      author: { "@id": author["@id"] }, publisher: { "@id": publisher["@id"] }, image: FEATURE,
      datePublished: "2026-12-20", dateModified: NM.newestPriceDate,
    },
    {
      "@type": "Dataset", "@id": `${URL}#data`, name: "Asscher Cut Diamond Retail Price Snapshot",
      description: `${NAT_N.toLocaleString("en-US")} natural and ${LAB_N.toLocaleString("en-US")} lab-grown asscher cut diamond retail listings with carat, color, clarity, cut, grading lab and price.`,
      creator: { "@id": publisher["@id"] }, url: URL, temporalCoverage: NM.newestPriceDate, isAccessibleForFree: true, license: "https://creativecommons.org/licenses/by/4.0/",
      variableMeasured: ["carat weight", "color", "clarity", "cut", "grading lab", "price (USD)"],
    },
    { "@type": "FAQPage", "@id": `${URL}#faq`, mainEntity: FAQS.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    { "@type": "HowTo", "@id": `${URL}#howto`, name: "How to Check an Asscher Cut Diamond Price", totalTime: "PT1M", step: STEPS.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.name, text: s.text, url: `${URL}#calculator` })) },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://diamondcritics.com" },
        { "@type": "ListItem", position: 2, name: "Calculators", item: "https://diamondcritics.com/calculators" },
        { "@type": "ListItem", position: 3, name: "Asscher Cut Diamond Price Calculator", item: URL },
      ],
    },
  ],
};

// ── Style tokens (match the other calculator pages) ──
const prose = { maxWidth: "860px", margin: "0 auto", padding: "0 2rem" };
const h2Style: React.CSSProperties = { fontFamily: "var(--body)", fontSize: "clamp(1.35rem, 2.5vw, 1.65rem)", fontWeight: 700, color: "#111", letterSpacing: "-0.02em", marginBottom: "1rem", marginTop: "3rem" };
const h3Style: React.CSSProperties = { fontFamily: "var(--body)", fontSize: "1.1rem", fontWeight: 700, color: "#111", marginBottom: "0.6rem", marginTop: "1.75rem" };
const pStyle: React.CSSProperties = { fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, marginBottom: "1rem" };
const quoteStyle: React.CSSProperties = { borderLeft: "3px solid var(--gold)", padding: "1rem 1.5rem", margin: "2rem 0", background: "#fafaf8" };
const th: React.CSSProperties = { padding: "10px 12px", textAlign: "left", fontWeight: 600, whiteSpace: "nowrap" };
const td: React.CSSProperties = { padding: "10px 12px", color: "#444", verticalAlign: "top" };
const gold = { color: "var(--gold)" };
const aff = { target: "_blank", rel: "sponsored noopener noreferrer", style: gold } as const;

const P = ({ v, href }: { v: number; href: string }) => <a href={href} {...aff}>{fmt(v)}</a>;
// Links each dollar amount in a FAQ answer to its own search (urls[k] for the k-th amount).
function Linked({ text, urls }: { text: string; urls?: (string | null)[] }) {
  if (!urls) return <>{text}</>;
  let k = 0;
  return <>{text.split(/(\$\d{1,3}(?:,\d{3})*)/).map((part, i) => { if (!/^\$\d{1,3}(?:,\d{3})*$/.test(part)) return part; const u = urls[k++]; return u ? <a key={i} href={u} {...aff}>{part}</a> : part; })}</>;
}
function Stone({ s }: { s?: LabStone | null }) {
  if (!s) return <>—</>;
  const [id, , ct, color, clarity, lb, price] = s;
  return <a href={labStoneUrl(id)} {...aff}>{ct.toFixed(2)} ct {color}-{clarity} ({lb}) — {fmt(price)}</a>;
}
function Quote({ children }: { children: React.ReactNode }) {
  return (
    <blockquote style={quoteStyle}>
      <p style={{ fontFamily: "var(--body)", fontSize: "0.95rem", color: "#333", lineHeight: 1.7, marginBottom: "0.5rem" }}>&ldquo;{children}&rdquo;</p>
      <p style={{ fontFamily: "var(--body)", fontSize: "0.78rem", color: "var(--gold)", fontWeight: 600, margin: 0 }}>Farzana Hasan, Diamond Expert</p>
    </blockquote>
  );
}
function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div style={{ overflowX: "auto", marginBottom: "1rem" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "var(--body)", fontSize: "0.88rem" }}>
        <thead><tr style={{ background: "#111", color: "#fff" }}>{head.map((h, k) => <th key={k} style={th}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} style={{ background: i % 2 === 0 ? "#fafaf8" : "#fff", borderBottom: "1px solid #eee" }}>
              {r.map((cell, j) => <td key={j} style={{ ...td, ...(j === 0 ? { fontWeight: 600, color: "#111", whiteSpace: "nowrap" } : {}) }}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const CHART_SIZES = [0.5, 0.7, 0.9, 1, 1.2, 1.5, 2, 2.5, 3, 4, 5];
const chartNote = (ct: number) => ({
  0.5: "Small and affordable. Popular for earrings.",
  0.7: "A sweet spot for a delicate ring on a budget.",
  0.9: `Looks almost like 1 carat and costs about ${SAVE_09}% less.`,
  1: "The most searched size. Prices jump right here.",
  1.2: "A little more presence than 1 carat for a modest step up.",
  1.5: "A clear step up. Asschers face up small, so many people size up.",
  2: "Statement size. The step pattern shows off best from here.",
  2.5: "Fewer stones to choose from. Compare a few before you buy.",
  3: "Rare and pricey. Lab-grown saves the most here.",
  4: "Collector size. Each stone is priced almost one by one.",
  5: "Very rare. Expect a wide range between stones.",
} as Record<number, string>)[ct];

const COLOR_ROWS = ["D", "E", "F", "G", "H", "I", "J"];
const COLOR_NOTE: Record<string, string> = {
  D: "Top color. You pay for a grade you can't see once it's set.", E: "Still colorless. Hard to tell from D.", F: "Last colorless grade. Good in platinum.",
  G: "Our pick. Looks white in white gold or platinum.", H: "Great value. Check it in white gold, since step cuts show color.", I: "A faint warmth can show. Fine in yellow or rose gold.",
  J: "Warm tint shows. Best in yellow or rose gold.",
};
const CLARITY_ROWS = ["FL", "IF", "VVS1", "VVS2", "VS1", "VS2", "SI1", "SI2"];
const CLARITY_NOTE: Record<string, string> = {
  FL: "Flawless. A rare luxury, not a must.", IF: "Same look as FL to the eye.", VVS1: "Spotless to the eye. A safe pick for big asschers.",
  VVS2: "Clean to the eye, even up close.", VS1: "Our pick. Clean to the eye in nearly every asscher.",
  VS2: "Often clean. Check the video, since step facets show flaws.", SI1: "Flaws often show through the open facets.", SI2: "Flaws usually show. We'd skip it in an asscher.",
};
// a grade that costs the same as the grade above it gets that fact added to its note
const tieNote = (v: number, prevV: number | null, prevName: string) => (prevV !== null && Math.round(v) >= Math.round(prevV) ? ` Same price as ${prevName} in our data right now.` : "");
const CUT_ROWS: Cut[] = ["Good", "Very Good", "Ideal"];
const CUT_NOTE: Record<Cut, string> = {
  Good: "Cheapest. The step pattern can look less crisp, so check the video.",
  "Very Good": "The most common grade. A solid pick with a crisp video.",
  Ideal: `Rare: only ${IDEAL_N} of our ${NAT_N.toLocaleString("en-US")} asschers. The crispest step pattern.`,
};
const LAB_SIZES = [1, 1.5, 2, 2.5, 3, 4, 5];

export default function AsscherCutDiamondPriceCalculatorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <div style={{ background: "#141414", padding: "4rem 0 3.25rem" }}>
        <div style={{ maxWidth: "1180px", margin: "0 auto", padding: "0 2rem" }}>
          <nav aria-label="Breadcrumb" style={{ fontFamily: "var(--body)", fontSize: "0.7rem", color: "rgba(255,255,255,0.4)", marginBottom: "1.25rem" }}>
            <Link href="/" style={{ color: "rgba(255,255,255,0.4)" }}>Home</Link> / <Link href="/calculators" style={{ color: "rgba(255,255,255,0.4)" }}>Calculators</Link> / Asscher Cut Diamond Price Calculator
          </nav>
          <p style={{ fontFamily: "var(--body)", fontSize: "0.68rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "1rem" }}>
            {ALL_N.toLocaleString("en-US")} real asscher cut listings · Updated {UPDATED}
          </p>
          <h1 style={{ fontFamily: "var(--heading)", fontWeight: 300, color: "#fff", fontSize: "clamp(2.2rem, 5vw, 4rem)", lineHeight: 1.05, letterSpacing: "-0.025em", maxWidth: "760px", marginBottom: "1.25rem" }}>
            Asscher Cut Diamond Price Calculator
            <span style={{ display: "block", fontSize: "0.42em", lineHeight: 1.3, color: "rgba(255,255,255,0.75)", marginTop: "0.6rem", letterSpacing: "0" }}>Asscher cut diamond price chart by carat, natural and lab-grown</span>
          </h1>
          <p style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "rgba(255,255,255,0.6)", lineHeight: 1.75, maxWidth: "620px", marginBottom: "2rem" }}>
            Our asscher cut diamond price calculator shows what an asscher should cost. Pick natural or lab-grown, then carat, color and clarity. You get the fair price range from {NAT_N.toLocaleString("en-US")} natural and {LAB_N.toLocaleString("en-US")} lab-grown asschers.
          </p>
          <div style={{ borderTop: "1px solid #333", paddingTop: "1.5rem", display: "flex", alignItems: "center", gap: "16px" }}>
            <div style={{ width: "36px", height: "36px", background: "var(--gold)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--body)", fontSize: "0.8rem", fontWeight: 600, color: "#fff", flexShrink: 0 }}>F</div>
            <div>
              <p style={{ fontFamily: "var(--heading)", fontSize: "0.9rem", fontWeight: 300, color: "#fff", margin: 0 }}><Link href="/about-farzana" style={{ color: "#fff" }}>Farzana Hasan</Link></p>
              <p style={{ fontFamily: "var(--body)", fontSize: "0.68rem", color: "rgba(255,255,255,0.4)", margin: 0 }}>Diamond Expert · DiamondCritics.com</p>
            </div>
          </div>
        </div>
      </div>

      <div style={{ background: "#f6f4ef" }}>
        <DiamondCalculator fixedShape="asscher" />
      </div>

      <div style={{ background: "#fff", padding: "1rem 0 5rem" }}>
        <div style={prose}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/asscher-cut-diamond-price-calculator.jpg" alt="Asscher cut diamond price calculator: a loose asscher cut diamond on a light background" width={1500} height={1000} loading="lazy" style={{ width: "100%", height: "auto", display: "block", marginBottom: "2.5rem" }} />

          <div style={{ background: "#fafaf8", border: "1px solid #e8e4dc", borderTop: "3px solid var(--gold)", padding: "1.5rem 1.75rem", marginBottom: "2.5rem" }}>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "0.5rem" }}>Quick answer</p>
            <ul style={{ fontFamily: "var(--body)", fontSize: "0.95rem", color: "#333", lineHeight: 1.75, paddingLeft: "1.25rem", margin: 0 }}>
              <li>A natural 1 carat G-VS1 asscher cut costs about <P v={n1.typical} href={natUrl(1)} />. Lab-grown costs about <P v={l1.typical} href={labUrl(1)} />.</li>
              <li>A 2 carat costs about <P v={n2.typical} href={natUrl(2)} /> natural or <P v={l2.typical} href={labUrl(2)} /> lab-grown.</li>
              <li>In the inventory we checked, a 1 carat asscher costs {vsWord(n1.typical, RD.one.typical)} a round. It costs {vsWord(n1.typical, EM.one.typical)} an emerald cut.</li>
              <li>A 0.90 carat costs about <P v={n09.typical} href={natUrl(0.9)} />, {SAVE_09}% less than 1 carat. It looks almost the same size.</li>
              <li>G or H color and VS1 clarity give the best value. A Very Good cut is the value pick.</li>
            </ul>
          </div>

          <h2 style={h2Style}>Asscher Cut Diamond Price Chart by Carat</h2>
          <p style={pStyle}>
            Here is the asscher cut diamond price at every popular size. Prices are for G color and VS1 clarity, any cut grade. The range shows where most real stones sell. New to the shape? Start with our <Link href="/asscher-cut-diamond" style={gold}>asscher cut diamond guide</Link>.
          </p>
          <Table
            head={["Carat", "Natural (typical)", "Natural range", "Per carat", "Lab-grown", "What this means"]}
            rows={CHART_SIZES.map((ct) => {
              const n = nat(ct);
              return [
                `${ct} ct`, <P key="n" v={n.typical} href={natUrl(ct)} />, `${fmt(n.low)}–${fmt(n.high)}`, fmt(n.typical / ct),
                hasLab(ct) ? <P key="l" v={lab(ct).typical} href={labUrl(ct)} /> : "—", chartNote(ct),
              ];
            })}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> The price per carat climbs fast with size. A 2 carat asscher costs about {Math.round(n2.typical / n1.typical)} times a 1 carat, not 2 times. If size matters most, lab-grown gives you the most stone for the money.
          </p>
          <Quote>When I price an asscher, I watch the video before I read the grades. A crisp hall of mirrors matters more to me than one color step.</Quote>

          <h2 style={h2Style}>Lab Grown Asscher Cut Diamond Price</h2>
          <p style={pStyle}>
            Lab-grown asschers cost a small fraction of natural ones. The gap grows with size. Same grades below: G color, VS1 clarity. Read our <Link href="/lab-grown-asscher-cut-diamond" style={gold}>lab grown asscher cut guide</Link> before you pick one.
          </p>
          <Table
            head={["Carat", "Lab-grown", "Natural", "Lab costs", "What this means"]}
            rows={LAB_SIZES.filter((ct) => hasLab(ct) && ct <= NAT_HI).map((ct) => {
              const l = lab(ct).typical, n = nat(ct).typical;
              return [`${ct} ct`, <P key="l" v={l} href={labUrl(ct)} />, <P key="n" v={n} href={natUrl(ct)} />, `${Math.round((l / n) * 1000) / 10}% of natural`,
                ct <= 1.5 ? "Lab-grown leaves room in the budget for a better setting." : ct <= 2.5 ? "A big lab asscher costs less than a 1 carat natural one." : "Natural at this size is rare. Lab-grown is the practical route."];
            })}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> A 2 carat lab asscher costs about <P v={l2.typical} href={labUrl(2)} />, while a natural one costs about <P v={n2.typical} href={natUrl(2)} />. Lab prices fall fast, so check the live listing. Our lab prices date from {monthYear(LM.newestPriceDate)}.
          </p>

          <h2 style={h2Style}>How Cut Changes the Asscher Cut Diamond Price</h2>
          <p style={pStyle}>
            A well-cut asscher shows nested squares, often called the hall of mirrors. A better cut makes that pattern crisper. GIA gives asschers no cut grade, so these are the cut grades on the listings. Our <Link href="/asscher-cut-diamond-ideal-proportions" style={gold}>asscher ideal proportions guide</Link> shows what to look for.
          </p>
          <Table
            head={["Cut", "1 ct", "1.5 ct", "2 ct", "What this means"]}
            rows={CUT_ROWS.map((c) => [c, <P key="a" v={nat(1, "G", "VS1", "asscher", c).typical} href={natUrl(1, "G", "VS1", "asscher", c)} />, <P key="b" v={nat(1.5, "G", "VS1", "asscher", c).typical} href={natUrl(1.5, "G", "VS1", "asscher", c)} />, <P key="c" v={nat(2, "G", "VS1", "asscher", c).typical} href={natUrl(2, "G", "VS1", "asscher", c)} />, CUT_NOTE[c]])}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> A Very Good cut costs {vsWord(cutV1.typical, cutG1.typical)} Good at 1 carat. An Ideal cut costs about {pctMore(cutI1.typical, cutV1.typical)}% more than Very Good, but few asschers carry it. A Very Good stone with a crisp video is the value pick at <P v={cutV1.typical} href={natUrl(1, "G", "VS1", "asscher", "Very Good")} />.
          </p>

          <h2 style={h2Style}>How Color Changes the Asscher Cut Diamond Price</h2>
          <p style={pStyle}>
            Step cuts show color more than brilliant cuts. Here is a 1 carat VS1 natural asscher at each color grade.
          </p>
          <Table
            head={["Color", "1 ct price", "vs G", "What this means"]}
            rows={COLOR_ROWS.map((c, k) => { const v = nat(1, c).typical; const d = Math.round((v / n1.typical - 1) * 100); const prev = k > 0 ? nat(1, COLOR_ROWS[k - 1]).typical : null;
              return [c, <P key="p" v={v} href={natUrl(1, c)} />, c === "G" ? "—" : `${d > 0 ? "+" : ""}${d}%`, COLOR_NOTE[c] + tieNote(v, prev, k > 0 ? COLOR_ROWS[k - 1] : "")]; })}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> G is the best value. D costs about {pctMore(d1.typical, n1.typical)}% more, and you can&apos;t see that difference once it&apos;s set. H saves another {pctLess(h1.typical, n1.typical)}%, so check it next to white gold first.
          </p>

          <h2 style={h2Style}>How Clarity Changes the Asscher Cut Diamond Price</h2>
          <p style={pStyle}>
            Asschers have large, open step facets. They work like windows, so flaws show more than in a round. Here is a 1 carat G natural asscher at each clarity grade. Our <Link href="/asscher-cut-diamond-clarity" style={gold}>asscher clarity guide</Link> goes deeper.
          </p>
          <Table
            head={["Clarity", "1 ct price", "vs VS1", "What this means"]}
            rows={CLARITY_ROWS.map((q, k) => { const v = nat(1, "G", q).typical; const d = Math.round((v / n1.typical - 1) * 100); const prev = k > 0 ? nat(1, "G", CLARITY_ROWS[k - 1]).typical : null;
              return [q, <P key="p" v={v} href={natUrl(1, "G", q)} />, q === "VS1" ? "—" : `${d > 0 ? "+" : ""}${d}%`, CLARITY_NOTE[q] + tieNote(v, prev, k > 0 ? CLARITY_ROWS[k - 1] : "")]; })}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> VS1 is the safe pick for an asscher. VS2 saves {pctLess(vs2.typical, n1.typical)}% and works when the video looks clean. SI1 saves {pctLess(si1.typical, n1.typical)}%, but flaws often show.
          </p>
          <Quote>I&apos;d stay at VS1 in an asscher. The open step facets act like windows, so a flaw a round would hide can show.</Quote>

          <h2 style={h2Style}>Asscher vs Round vs Emerald: Price Side by Side</h2>
          <p style={pStyle}>
            Same grades below: G color, VS1 clarity, natural. See our <Link href="/asscher-vs-emerald-cut-diamond" style={gold}>asscher vs emerald cut guide</Link> and <Link href="/round-diamond-vs-asscher-cut" style={gold}>round vs asscher guide</Link> for looks.
          </p>
          <Table
            head={["Carat", "Asscher", "Round", "Emerald", "Princess", "Cushion", "What this means"]}
            rows={SHAPE_SIZES.map((ct) => {
              const p = nat(ct).typical, r = nat(ct, "G", "VS1", "round").typical, e = nat(ct, "G", "VS1", "emerald").typical, pr = nat(ct, "G", "VS1", "princess").typical, c = nat(ct, "G", "VS1", "cushion").typical;
              return [`${ct} ct`, <P key="p" v={p} href={natUrl(ct)} />, <P key="r" v={r} href={natUrl(ct, "G", "VS1", "round")} />, <P key="e" v={e} href={natUrl(ct, "G", "VS1", "emerald")} />, <P key="pr" v={pr} href={natUrl(ct, "G", "VS1", "princess")} />, <P key="c" v={c} href={natUrl(ct, "G", "VS1", "cushion")} />,
                `Asscher costs ${vsWord(p, r)} round and ${vsWord(p, e)} emerald here.`];
            })}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> At 1 carat, an asscher costs {vsWord(n1.typical, RD.one.typical)} a round. It costs {vsWord(n1.typical, EM.one.typical)} an emerald cut. At 3 carats it costs {vsWord(n3.typical, EM.three.typical)} an emerald.
          </p>

          <h2 style={h2Style}>What Your Budget Buys in an Asscher Cut Diamond</h2>
          <p style={pStyle}>
            Here is the biggest G-VS1 asscher each budget buys. Natural and lab-grown are side by side.
          </p>
          <Table
            head={["Budget", "Natural", "Lab-grown", "What this means"]}
            rows={BUDGETS.map(({ b, n, l }) => [
              fmt(b), n.ct ? <a key="n" href={natUrl(n.ct)} {...aff}>{ctTxt(n)}</a> : ctTxt(n), l.ct ? <a key="l" href={labUrl(l.ct)} {...aff}>{ctTxt(l)}</a> : ctTxt(l),
              n.ct < 0.95 ? "Natural stays just under 1 carat. Lab-grown goes much bigger." : n.ct < 1.2 ? "Natural stays near 1 carat. Lab-grown goes much bigger." : `Natural reaches about ${n.ct.toFixed(1)} carats. Asschers face up small, so compare the mm size.`,
            ])}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> Under $10,000, lab-grown gives you a much bigger asscher. Want natural? Stay just under 1, 1.5 or 2 carats to stretch your budget.
          </p>

          <h2 style={h2Style}>The Round-Number Trap</h2>
          <p style={pStyle}>
            Prices jump at round sizes. Many people shop for &ldquo;1 carat&rdquo; or &ldquo;2 carats.&rdquo; A stone just under the line looks the same on your hand.
          </p>
          <Table
            head={["Just under", "Price", "At the line", "Price", "What this means"]}
            rows={JUMPS.map(({ a, b, pa, pb, thin }) => [`${a} ct`, <P key="a" v={pa} href={natUrl(a)} />, `${b} ct`, <P key="b" v={pb} href={natUrl(b)} />, thin ? `About ${pctLess(pa, pb)}% less, but we have few listings just under ${b} carats. Treat it as a rough guide.` : `You save ${fmt(pb - pa)} (${pctLess(pa, pb)}%).`])}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> The biggest jump is at {BIG_JUMP.b} carat{BIG_JUMP.b === 1 ? "" : "s"}. A {BIG_JUMP.a.toFixed(2)} carat saves about {pctLess(BIG_JUMP.pa, BIG_JUMP.pb)}% for a stone only about {(100 * (1 - Math.cbrt(BIG_JUMP.a / BIG_JUMP.b))).toFixed(1)}% smaller across.
          </p>

          <h2 style={h2Style}>Real Asscher Cut Diamonds We Checked</h2>
          <p style={pStyle}>
            These are real listings from our price checks. Each one sits close to the typical price for its size and grade. Prices change daily, so check the live listing.
          </p>
          <Table
            head={["Size", "Natural listing", "Lab-grown listing"]}
            rows={EX.map(({ k, n, l }) => [`${k} ct`, <Stone key="n" s={n} />, <Stone key="l" s={l} />])}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> Real prices track the calculator closely. Use it to spot a stone priced too high before you buy. Then verify the grading report at <a href="https://www.gia.edu/report-check-landing" target="_blank" rel="noopener noreferrer" style={gold}>GIA Report Check</a> or <a href="https://www.igi.org/" target="_blank" rel="noopener noreferrer" style={gold}>IGI</a>.
          </p>
          <Quote>For a natural asscher, I&apos;d buy GIA-graded. For lab-grown, an IGI report is fine. Then I&apos;d size up a little, because asschers face up small.</Quote>

          <h2 style={h2Style}>How to Use the Asscher Cut Diamond Price Calculator</h2>
          <ol style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            {STEPS.map((s) => <li key={s.name} style={{ marginBottom: "0.4rem" }}><strong>{s.name}.</strong> {s.text}</li>)}
          </ol>

          <h2 style={h2Style}>How We Built It</h2>
          <p style={pStyle}>
            We checked {NAT_N.toLocaleString("en-US")} natural asschers and {LAB_N.toLocaleString("en-US")} lab-grown ones{UPDATED === monthYear(LM.newestPriceDate) ? ` in ${UPDATED}` : ""}. All are certified, most by <a href="https://www.gia.edu/" target="_blank" rel="noopener noreferrer" style={gold}>GIA</a> or <a href="https://www.igi.org/" target="_blank" rel="noopener noreferrer" style={gold}>IGI</a>. The model learns what each color and clarity grade adds. Then it reads the price for your size from real stones near that size.
          </p>
          <p style={pStyle}>
            We tested it on {ACC.tested.toLocaleString("en-US")} natural asschers it never saw. The typical miss was {(ACC.medianError * 100).toFixed(1)}%. About {Math.round(ACC.coverageP10P90 * 100)}% of real prices landed inside the range the calculator shows.
          </p>
          <p style={pStyle}>
            We collected every natural asscher above $2,000 and a sample of cheaper ones. Asscher prices vary more than most shapes, so trust the range more than the single number. The cut grade moves asscher prices more than most shapes, so the calculator asks for it. Top grades cost far more: a 1 carat D-FL runs about <P v={dfl1.typical} href={natUrl(1, "D", "FL")} />.
          </p>
          <p style={pStyle}>
            Pricing another shape? Use the <Link href="/diamond-price-calculator" style={gold}>diamond price calculator</Link>. For a round brilliant, use the <Link href="/round-diamond-price-calculator" style={gold}>round diamond price calculator</Link>. We also have an <Link href="/emerald-cut-diamond-price-calculator" style={gold}>emerald cut diamond price calculator</Link> and a <Link href="/princess-cut-diamond-price-calculator" style={gold}>princess cut diamond price calculator</Link>. Pricing a radiant? Try the <Link href="/radiant-cut-diamond-price-calculator" style={gold}>radiant cut diamond price calculator</Link>. <Link href="/cushion-cut-diamond-price-calculator" style={gold}>Cushion</Link>, <Link href="/oval-diamond-price-calculator" style={gold}>oval</Link>, <Link href="/pear-diamond-price-calculator" style={gold}>pear</Link> and <Link href="/heart-diamond-price-calculator" style={gold}>heart</Link> diamonds have their own calculators too. For a long, pointed shape, use the <Link href="/marquise-diamond-price-calculator" style={gold}>marquise diamond price calculator</Link>.
          </p>

          <h2 style={h2Style}>Frequently Asked Questions</h2>
          {FAQS.map(({ q, a, urls, more }) => (
            <div key={q}>
              <h3 style={h3Style}>{q}</h3>
              <p style={pStyle}><Linked text={a} urls={urls} />{more && <> <Link href={more.href} style={gold}>Read our {more.text}.</Link></>}</p>
            </div>
          ))}

          <h2 style={h2Style}>Expert Summary</h2>
          <p style={pStyle}>
            <Link href="/about-farzana" style={gold}>Farzana Hasan, diamond expert</Link>, recommends a G or H color VS1 asscher with a Very Good cut. Pick one with a crisp video. A natural 1.5 carat G-VS1 costs about <P v={n15.typical} href={natUrl(1.5)} />. Asschers face up small, so compare the mm size, not just the carats. If size matters more than origin, lab-grown gives you far more stone per dollar.
          </p>

          <h2 style={h2Style}>See Also</h2>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            <li><Link href="/asscher-cut-diamond" style={gold}>Asscher cut diamond guide</Link></li>
            <li><Link href="/asscher-cut-diamond-size-chart" style={gold}>Asscher cut diamond size chart</Link></li>
            <li><Link href="/asscher-cut-diamond-ideal-proportions" style={gold}>Asscher cut ideal proportions</Link></li>
            <li><Link href="/asscher-cut-diamond-clarity" style={gold}>Asscher cut diamond clarity</Link></li>
            <li><Link href="/asscher-cut-diamond-color-guide" style={gold}>Asscher cut diamond color guide</Link></li>
            <li><Link href="/royal-asscher-cut-diamond" style={gold}>Royal Asscher cut diamond</Link></li>
            <li><Link href="/lab-grown-asscher-cut-diamond" style={gold}>Lab grown asscher cut diamond</Link></li>
            <li><Link href="/loose-asscher-cut-diamond" style={gold}>Loose asscher cut diamond</Link></li>
            <li><Link href="/1-carat-asscher-cut-diamond-ring" style={gold}>1 carat asscher cut diamond ring</Link></li>
            <li><Link href="/2-carat-asscher-cut-diamond-ring" style={gold}>2 carat asscher cut diamond ring</Link></li>
            <li><Link href="/asscher-vs-emerald-cut-diamond" style={gold}>Asscher vs emerald cut diamond</Link></li>
            <li><Link href="/round-diamond-vs-asscher-cut" style={gold}>Round diamond vs asscher cut</Link></li>
            <li><Link href="/calculators" style={gold}>All diamond and gemstone calculators</Link></li>
          </ul>
        </div>
      </div>
    </>
  );
}
