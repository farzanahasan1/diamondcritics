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

// Every number on this page comes from the natural and lab models (round stones), so it updates on each rebuild.
// Sentences that compare two prices are worded from the numbers too, so they stay true after a rebuild.
// Rounds are the one shape GIA gives a cut grade (Excellent, Very Good, Good...). The calculator asks for it (natural only):
// in our data a Very Good round sells for about 11% less than an Excellent one at the same color, clarity and size
// (effects.shapeCut.round; Good is priced like Very Good because few Good rounds are listed).
const URL = "https://diamondcritics.com/round-diamond-price-calculator";
const FEATURE = "https://diamondcritics.com/images/round-diamond-price-calculator.jpg";
const OG = "https://diamondcritics.com/images/og/round-diamond-price-calculator.jpg";
const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const NAT_N = NM.counts.round, LAB_N = LM.counts.round, ALL_N = NAT_N + LAB_N;
const UPDATED = monthYear(NM.newestPriceDate);
const ACC = (NM.accuracy as unknown as { byShape: Record<string, { tested: number; medianError: number; within20: number; coverageP10P90: number }> }).byShape.round;

// ── prices ──
type Cut = "Good" | "Very Good" | "Excellent";
const nat = (ct: number, color = "G", clarity = "VS1", shape = "round", cut?: Cut) => priceAny({ origin: "natural", shape, carat: ct, color, clarity, ...(cut ? { cut } : {}) });
const lab = (ct: number, color = "G", clarity = "VS1") => priceAny({ origin: "lab", shape: "round", carat: ct, color, clarity });
const [LAB_LO, LAB_HI] = labCaratRange(LM, "round");
const [, NAT_HI] = labCaratRange(NM, "round");
const hasLab = (ct: number) => ct >= LAB_LO && ct <= LAB_HI;
// Same link logic as the calculator's main button: a price window when enough real stones fit it, and never an empty page.
const natUrl = (ct: number, color = "G", clarity = "VS1", shape = "round", cut?: Cut) => {
  const i = { origin: "natural" as const, shape, carat: ct, color, clarity, ...(cut ? { cut } : {}) };
  if (!freshNat(i)) return blueNileSearchUrl(i);
  const e = priceAny(i);
  return blueNileSearchUrl(i, linkPlan(NM, rowsFor("natural", shape), i, e.low, e.high, 0.85, "GIA"));
};
const labUrl = (ct: number, color = "G", clarity = "VS1") => {
  const i = { origin: "lab" as const, shape: "round", carat: ct, color, clarity };
  if (!freshLab(i)) return blueNileSearchUrl(i);
  const e = priceAny(i);
  return blueNileSearchUrl(i, linkPlan(LM, rowsFor("lab", "round"), i, e.low, e.high, 0.6));
};
const pctLess = (a: number, b: number) => Math.round((1 - a / b) * 100);
const pctMore = (a: number, b: number) => Math.round((a / b - 1) * 100);
// "about the same as" / "12% less than" / "8% more than", from two prices
const vsWord = (a: number, b: number) => {
  const d = a / b - 1;
  return Math.abs(d) < 0.05 ? "about the same as" : d < 0 ? `${Math.round(-d * 100)}% less than` : `${Math.round(d * 100)}% more than`;
};

const n05 = nat(0.5), n07 = nat(0.7), n09 = nat(0.9), n1 = nat(1), n15 = nat(1.5), n2 = nat(2), n3 = nat(3), n4 = nat(4), n5 = nat(5);
const l1 = lab(1), l15 = lab(1.5), l2 = lab(2), l3 = lab(3);
const SAVE_09 = pctLess(n09.typical, n1.typical);
// round against other shapes, worded from the data at 1, 2 and 3 carats (d < 0: round costs less)
const side = (d: number) => (Math.abs(d) < 0.05 ? 0 : Math.sign(d));
// lead3: the opening answer must hold at 1, 2 and 3 carats, or it says "it depends on the size"
const lead3 = (c: { d1: number; d2: number; d3: number }, less: string, same: string, more: string) => side(c.d1) !== side(c.d2) || side(c.d1) !== side(c.d3) ? "It depends on the size, in the inventory we checked." : side(c.d1) < 0 ? less : side(c.d1) === 0 ? same : more;
const cmp = (sh: string) => {
  const a1 = nat(1, "G", "VS1", sh), a2 = nat(2, "G", "VS1", sh), a3 = nat(3, "G", "VS1", sh);
  return { one: a1, two: a2, three: a3, d1: n1.typical / a1.typical - 1, d2: n2.typical / a2.typical - 1, d3: n3.typical / a3.typical - 1 };
};
const OV = cmp("oval"), PR = cmp("princess"), CU = cmp("cushion"), EM = cmp("emerald");
const vs2 = nat(1, "G", "VS2"), si1 = nat(1, "G", "SI1"), h1 = nat(1, "H", "VS1"), hvs2 = nat(1, "H", "VS2"), d1 = nat(1, "D", "VS1"), dfl1 = nat(1, "D", "FL"), hsi1 = nat(1, "H", "SI1");
const labShare1 = Math.round((l1.typical / n1.typical) * 1000) / 10;

// cut grades (natural only): how many rounds carry each grade on the listing
const CUT_NAMES = NM.cuts as string[];
const cutCount = (c: string) => rowsFor("natural", "round").filter((r) => CUT_NAMES[r[4] as number] === c).length;
const EXC_N = cutCount("Excellent"), VG_N = cutCount("Very Good"), GOOD_N = cutCount("Good");
const cutG1 = nat(1, "G", "VS1", "round", "Good"), cutV1 = nat(1, "G", "VS1", "round", "Very Good"), cutE1 = nat(1, "G", "VS1", "round", "Excellent");
const EXC_SHARE = Math.round((EXC_N / NAT_N) * 100);

// biggest G-VS1 round a budget buys
function biggest(budget: number, origin: "natural" | "lab"): { ct: number; capped: boolean } {
  const hi = origin === "lab" ? Math.min(LAB_HI, 10) : Math.min(NAT_HI, 5);
  let best = 0;
  for (let c = 0.3; c <= hi + 1e-9; c = Math.round((c + 0.01) * 100) / 100) {
    const p = (origin === "lab" ? lab(c) : nat(c)).typical;
    if (p <= budget) best = c;
  }
  return { ct: best, capped: best >= hi - 0.01 };
}
const BUDGETS = [2000, 3000, 5000, 10000, 15000, 20000, 50000].map((b) => ({ b, n: biggest(b, "natural"), l: biggest(b, "lab") }));
const B5 = BUDGETS.find((x) => x.b === 5000)!, B10 = BUDGETS.find((x) => x.b === 10000)!, B20 = BUDGETS.find((x) => x.b === 20000)!;
const ctTxt = (x: { ct: number; capped: boolean }) => (x.ct === 0 ? "under 0.3 ct" : x.capped ? `${x.ct.toFixed(1)}+ ct` : `${x.ct.toFixed(2)} ct`);
const LAB2_UNDER_5K = l2.typical <= 5000;

// shape comparison (G-VS1 natural)
const SHAPE_SIZES = [1, 1.5, 2, 3];
const SHAPE_NAME: Record<string, string> = { round: "Round", oval: "Oval", cushion: "Cushion", emerald: "Emerald", pear: "Pear", radiant: "Radiant", princess: "Princess", marquise: "Marquise", asscher: "Asscher", heart: "Heart" };
const perShape1 = Object.keys(SHAPE_NAME).map((sh) => [sh, nat(1, "G", "VS1", sh).typical] as [string, number]).sort((a, b) => a[1] - b[1]);
const cheapestShape1 = perShape1[0], priciestShape1 = perShape1[perShape1.length - 1];
const SHAPES_N = perShape1.length;
const roundRank1 = perShape1.findIndex(([sh]) => sh === "round") + 1; // 1 = cheapest
const FROM_TOP = SHAPES_N - roundRank1 + 1; // 1 = priciest
const ORD = ["", "", "second", "third", "fourth"];
const RANK_TXT = FROM_TOP === 1 ? "the priciest shape" : FROM_TOP <= 4 ? `the ${ORD[FROM_TOP]} priciest shape` : `number ${roundRank1} of ${SHAPES_N} from cheapest`;
const MORE_THAN_MOST = FROM_TOP <= 3;
const shapesAbove = perShape1.slice(roundRank1).map(([sh]) => SHAPE_NAME[sh].toLowerCase());

// round-number jumps; thin = few real stones just under the line, so that row is only a rough guide
const nearCount = (lo: number, hi: number) => rowsFor("natural", "round").filter((r) => r[1] >= lo && r[1] < hi).length;
const JUMPS = [[0.45, 0.5], [0.65, 0.7], [0.9, 1], [1.4, 1.5], [1.9, 2], [2.9, 3]].map(([a, b]) => ({ a, b, pa: nat(a).typical, pb: nat(b).typical, thin: nearCount(a * 0.97, b) < 20 || nearCount(b, b * 1.03) < 20 }));
const BIG_JUMP = [...JUMPS].filter((j) => !j.thin).sort((x, y) => (1 - x.pa / x.pb) - (1 - y.pa / y.pb)).pop()!;

// face-up size of a well-cut round (about 61.5% depth): diameter grows with the cube root of the weight
const mm = (ct: number) => (6.45 * Math.cbrt(ct)).toFixed(1);

// real listings (closest real stone to the model's middle price at each size), shown only when inside the calculator's range
const natEx = (NM.facts as unknown as { examples: Record<string, LabStone> }).examples;
const labEx = (LM.facts as unknown as { examples: Record<string, LabStone> }).examples;
const inRange = (s: LabStone | undefined, origin: "natural" | "lab") => {
  if (!s) return null;
  const e = priceAny({ origin, shape: "round", carat: s[2], color: s[3], clarity: s[4] });
  return s[6] >= e.low && s[6] <= e.high ? s : null;
};
const EX = ["0.5", "1", "1.5", "2", "3", "4", "5"].map((k) => ({ k, n: inRange(natEx[`round:${k}`], "natural"), l: inRange(labEx[`round:${k}`], "lab") })).filter((x) => x.n || x.l);

const TITLE = "Round Diamond Price Calculator & Price Chart by Carat";
const DESC = `Free round diamond price calculator and price chart by carat. Price natural or lab round diamonds from ${ALL_N.toLocaleString("en-US")} real listings.`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: URL },
  openGraph: {
    title: TITLE, description: DESC, url: URL, type: "website", siteName: "Diamond Critics",
    images: [{ url: OG, width: 1500, height: 1000, alt: "Round diamond price calculator and price chart with real natural and lab-grown round diamond prices" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

// ── FAQs (Bing first, then Google, then Brave: autocomplete, related searches and People Also Ask), shared by the page and the FAQPage schema ──
// urls: one link per dollar amount in the answer, in order (null = plain text, e.g. a budget)
const FAQS: { q: string; a: string; urls?: (string | null)[]; more?: { href: string; text: string } }[] = [
  { q: "How much is a 1 carat round diamond?", a: `A natural 1 carat round in G color and VS1 clarity costs about ${fmt(n1.typical)}. Most sell between ${fmt(n1.low)} and ${fmt(n1.high)}. A lab-grown one with the same grades costs about ${fmt(l1.typical)}.`, urls: [natUrl(1), natUrl(1), natUrl(1), labUrl(1)], more: { href: "/1-carat-round-diamond-price", text: "1 carat round price guide" } },
  { q: "How much is a round diamond worth?", a: `It depends on carat, color, clarity and cut. A natural 1 carat G-VS1 round sells for about ${fmt(n1.typical)} in stores. If you sell one, expect far less, often 30% to 50% of that.`, urls: [natUrl(1)], more: { href: "/round-diamond-resale-value", text: "round diamond resale value guide" } },
  { q: "How much is a half carat round diamond?", a: `About ${fmt(n05.typical)} for a natural G-VS1 at 0.5 carat. Most sell between ${fmt(n05.low)} and ${fmt(n05.high)}. ${hasLab(0.5) ? `Lab-grown costs about ${fmt(lab(0.5).typical)}.` : "Lab-grown rounds this small are cheap enough that we don't price them."}`, urls: [natUrl(0.5), natUrl(0.5), natUrl(0.5), ...(hasLab(0.5) ? [labUrl(0.5)] : [])], more: { href: "/0-5-carat-round-diamond-price", text: "half carat round price guide" } },
  { q: "How much is a 1.5 carat round diamond?", a: `About ${fmt(n15.typical)} for a natural G-VS1. Most sell between ${fmt(n15.low)} and ${fmt(n15.high)}. Lab-grown costs about ${fmt(l15.typical)}.`, urls: [natUrl(1.5), natUrl(1.5), natUrl(1.5), labUrl(1.5)], more: { href: "/1-5-carat-round-diamond-price", text: "1.5 carat round price guide" } },
  { q: "How much is a 2 carat round diamond?", a: `About ${fmt(n2.typical)} for a natural G-VS1. Most sell between ${fmt(n2.low)} and ${fmt(n2.high)}. Lab-grown costs about ${fmt(l2.typical)}.`, urls: [natUrl(2), natUrl(2), natUrl(2), labUrl(2)], more: { href: "/2-carat-round-diamond-price", text: "2 carat round price guide" } },
  { q: "How much is a 3 carat round diamond?", a: `About ${fmt(n3.typical)} for a natural G-VS1. Most sell between ${fmt(n3.low)} and ${fmt(n3.high)}. Lab-grown costs about ${fmt(l3.typical)}.`, urls: [natUrl(3), natUrl(3), natUrl(3), labUrl(3)], more: { href: "/3-carat-round-diamond-price", text: "3 carat round price guide" } },
  { q: "How much is a 4 carat round diamond?", a: `About ${fmt(n4.typical)} for a natural G-VS1. Most sell between ${fmt(n4.low)} and ${fmt(n4.high)}.${hasLab(4) ? ` Lab-grown costs about ${fmt(lab(4).typical)}.` : ""}`, urls: [natUrl(4), natUrl(4), natUrl(4), ...(hasLab(4) ? [labUrl(4)] : [])], more: { href: "/4-carat-round-diamond-price", text: "4 carat round price guide" } },
  { q: "How much is a 5 carat round diamond?", a: `About ${fmt(n5.typical)} for a natural G-VS1. Most sell between ${fmt(n5.low)} and ${fmt(n5.high)}. Few natural rounds this big are for sale, so prices vary a lot.`, urls: [natUrl(5), natUrl(5), natUrl(5)], more: { href: "/5-carat-round-diamond-price", text: "5 carat round price guide" } },
  { q: "What is the round diamond price per carat?", a: `It climbs with size. A 1 carat G-VS1 round costs about ${fmt(n1.typical)} per carat. At 2 carats it's about ${fmt(n2.typical / 2)} per carat, and at 3 carats about ${fmt(n3.typical / 3)}.`, urls: [natUrl(1), natUrl(2), natUrl(3)], more: { href: "/round-diamond-price-per-carat-chart", text: "round diamond price per carat chart" } },
  { q: "How much is a lab grown round diamond?", a: `A 1 carat G-VS1 lab round costs about ${fmt(l1.typical)}. That's about ${labShare1}% of the natural price. A 2 carat costs about ${fmt(l2.typical)}, and a 3 carat about ${fmt(l3.typical)}.`, urls: [labUrl(1), labUrl(2), labUrl(3)], more: { href: "/lab-grown-round-diamond", text: "lab grown round diamond guide" } },
  { q: "Are round diamonds more expensive?", a: `${MORE_THAN_MOST ? "Yes, more than most shapes." : "Not more than most shapes, in the inventory we checked."} A 1 carat G-VS1 round costs about ${fmt(n1.typical)}. It is ${RANK_TXT} of ${SHAPES_N} at 1 carat.${shapesAbove.length ? ` Only ${shapesAbove.join(" and ")} cost${shapesAbove.length === 1 ? "s" : ""} more there.` : ""}`, urls: [natUrl(1)] },
  { q: "Why are round diamonds more expensive?", a: "Two reasons. Cutting a round wastes more of the rough crystal than most fancy shapes do. And rounds are the most requested shape, so demand stays high.", more: { href: "/what-is-round-brilliant-cut-diamond", text: "round brilliant cut guide" } },
  { q: "Are round diamonds more expensive than oval?", a: `${lead3(OV, "No. In the inventory we checked, rounds cost less.", "Not really. They cost about the same.", "Yes, in the inventory we checked.")} A 1 carat G-VS1 round costs about ${fmt(n1.typical)}, ${vsWord(n1.typical, OV.one.typical)} an oval at ${fmt(OV.one.typical)}. At 2 carats the round runs ${vsWord(n2.typical, OV.two.typical)} the oval. At 3 carats it runs ${vsWord(n3.typical, OV.three.typical)} the oval.`, urls: [natUrl(1), natUrl(1, "G", "VS1", "oval")], more: { href: "/round-diamond-vs-oval-diamond", text: "round vs oval guide" } },
  { q: "Are round diamonds more expensive than princess cut?", a: `${lead3(PR, "No. In the inventory we checked, rounds cost less.", "Not really. They cost about the same.", "Yes, in the inventory we checked.")} A 1 carat G-VS1 round costs about ${fmt(n1.typical)}, ${vsWord(n1.typical, PR.one.typical)} a princess at ${fmt(PR.one.typical)}. At 2 carats the round runs ${vsWord(n2.typical, PR.two.typical)} the princess.`, urls: [natUrl(1), natUrl(1, "G", "VS1", "princess")], more: { href: "/round-diamond-vs-princess-cut", text: "round vs princess guide" } },
  { q: "Round vs cushion cut: which costs more?", a: `${lead3(CU, "The round costs less.", "They cost about the same.", "The round costs more.")} A 1 carat G-VS1 round costs about ${fmt(n1.typical)}, ${vsWord(n1.typical, CU.one.typical)} a cushion at ${fmt(CU.one.typical)}. At 2 carats the round runs ${vsWord(n2.typical, CU.two.typical)} the cushion.`, urls: [natUrl(1), natUrl(1, "G", "VS1", "cushion")], more: { href: "/round-diamond-vs-cushion-cut", text: "round vs cushion guide" } },
  { q: "Round vs emerald cut: which costs more?", a: `${lead3(EM, "The round costs less.", "They cost about the same.", "The round costs more.")} A 1 carat G-VS1 round costs about ${fmt(n1.typical)}, ${vsWord(n1.typical, EM.one.typical)} an emerald cut at ${fmt(EM.one.typical)}. At 2 carats the round runs ${vsWord(n2.typical, EM.two.typical)} the emerald cut.`, urls: [natUrl(1), natUrl(1, "G", "VS1", "emerald")], more: { href: "/round-diamond-vs-emerald-cut", text: "round vs emerald cut guide" } },
  { q: "Does cut grade change the price of a round diamond?", a: `Yes, by about ${pctMore(cutE1.typical, cutV1.typical)}% between the top two grades. A 1 carat G-VS1 round with an Excellent cut costs about ${fmt(cutE1.typical)}. A Very Good costs about ${fmt(cutV1.typical)}. ${Math.round(cutG1.typical) === Math.round(cutV1.typical) ? "Good cuts are rare and priced like Very Good in our data." : `A Good costs about ${fmt(cutG1.typical)}.`}`, urls: [natUrl(1, "G", "VS1", "round", "Excellent"), natUrl(1, "G", "VS1", "round", "Very Good"), ...(Math.round(cutG1.typical) === Math.round(cutV1.typical) ? [] : [natUrl(1, "G", "VS1", "round", "Good")])], more: { href: "/round-diamond-ideal-proportions", text: "round diamond ideal proportions guide" } },
  { q: "What is the best cut grade for a round diamond?", a: `Excellent, the top grade on a GIA report. It gives the brightest sparkle. ${EXC_SHARE}% of the natural rounds we checked carry it, so you have plenty to choose from.`, more: { href: "/round-diamond-ideal-proportions", text: "round ideal proportions guide" } },
  { q: "How big is a 1 carat round diamond?", a: `About ${mm(1)} mm across when it's well cut. A 1.5 carat is about ${mm(1.5)} mm, and a 2 carat about ${mm(2)} mm. A deep cut makes a stone look smaller for its weight.`, more: { href: "/round-diamond-size-chart", text: "round diamond size chart" } },
  { q: "How big is a 2 carat round diamond?", a: `About ${mm(2)} mm across when it's well cut. A 3 carat is about ${mm(3)} mm, and a 5 carat about ${mm(5)} mm.`, more: { href: "/round-diamond-size-chart", text: "round diamond size chart" } },
  { q: "How big is a $5,000 round diamond?", a: `About ${ctTxt(B5.n)} natural, in G color and VS1 clarity. Choose lab-grown and $5,000 buys ${ctTxt(B5.l)}. Dropping to H color or VS2 clarity gets you a little more size.`, urls: [null], more: { href: "/round-diamond-under-5000", text: "round diamonds under $5,000" } },
  { q: "How many carats is a $10,000 round diamond?", a: `About ${ctTxt(B10.n)} natural, in G color and VS1 clarity. Lab-grown, $10,000 buys ${ctTxt(B10.l)}.`, urls: [null], more: { href: "/round-diamond-under-10000", text: "round diamonds under $10,000" } },
  { q: "How big a round diamond will $20,000 buy?", a: `About ${ctTxt(B20.n)} natural, in G color and VS1 clarity. Lab-grown, $20,000 buys ${ctTxt(B20.l)}. Most people spend far less on a lab stone and put the rest into the setting.`, urls: [null] },
  { q: "Can you get a 2 carat round diamond for $5,000?", a: LAB2_UNDER_5K ? `Yes, if it's lab-grown. A 2 carat G-VS1 lab round costs about ${fmt(l2.typical)}. A natural one costs about ${fmt(n2.typical)}, so $5,000 buys about ${ctTxt(B5.n)} natural.` : `Not in G-VS1. A 2 carat lab round costs about ${fmt(l2.typical)} and a natural one about ${fmt(n2.typical)}.`, urls: [labUrl(2), natUrl(2), null] },
  { q: "What color and clarity are best for a round diamond?", a: `G or H color and VS2 or a clean SI1 give the best value. A 1 carat H-VS2 costs about ${fmt(hvs2.typical)}. A round's sparkle hides small flaws better than any other shape.`, urls: [natUrl(1, "H", "VS2")], more: { href: "/round-diamond-eye-clean-guide", text: "round diamond eye-clean guide" } },
  { q: "Is a 0.9 carat round diamond cheaper than 1 carat?", a: `Yes, by about ${SAVE_09}%. A 0.9 carat G-VS1 round costs about ${fmt(n09.typical)}, against ${fmt(n1.typical)} at 1 carat. It is only about ${(Number(mm(1)) - Number(mm(0.9))).toFixed(1)} mm smaller across.`, urls: [natUrl(0.9), natUrl(1)], more: { href: "/round-diamond-0-9-carat-vs-1-carat", text: "0.9 vs 1 carat round guide" } },
  { q: "Is this the same as the Rapaport price list?", a: "No. The Rapaport list is a price sheet for the diamond trade. This calculator uses retail prices from real round diamonds for sale today.", more: { href: "/rapaport-diamond-price-index", text: "Rapaport diamond price index explainer" } },
  { q: "How accurate is this round diamond price calculator?", a: `We tested it on ${ACC.tested.toLocaleString("en-US")} natural rounds it never saw. The typical miss was ${(ACC.medianError * 100).toFixed(1)}%, and ${Math.round(ACC.within20 * 100)}% landed within 20% of the real price. Use the range, since each stone's proportions move its price.` },
  { q: "What is the cheapest diamond shape?", a: `In our natural data, ${SHAPE_NAME[cheapestShape1[0]].toLowerCase()} is the cheapest at 1 carat G-VS1, at about ${fmt(cheapestShape1[1])}. The priciest is ${SHAPE_NAME[priciestShape1[0]].toLowerCase()}, at about ${fmt(priciestShape1[1])}. Round ranks ${roundRank1} of ${SHAPES_N} from cheapest.`, urls: [natUrl(1, "G", "VS1", cheapestShape1[0]), natUrl(1, "G", "VS1", priciestShape1[0])] },
  { q: "Does the price include the ring setting?", a: "No. Every price here is for the loose diamond only. Add the cost of the setting on top." },
];

const STEPS = [
  { name: "Choose natural or lab-grown", text: "This is the biggest price driver. Lab-grown rounds cost a small fraction of natural ones." },
  { name: "Set the carat weight", text: "Use the slider or type the weight from the grading report. Just under a round number saves the most." },
  { name: "Pick the color", text: "G or H looks white in most settings. Rounds hide a little color well." },
  { name: "Pick the clarity", text: "Round sparkle hides small flaws. VS2 is a smart value pick." },
  { name: "Pick the cut grade", text: "Natural only. Leave it on Any, or match the cut grade on the grading report." },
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
      datePublished: "2026-12-21", dateModified: NM.newestPriceDate, inLanguage: "en-US", mainEntity: { "@id": `${URL}#tool` },
      breadcrumb: { "@id": `${URL}#breadcrumb` },
    },
    {
      "@type": "Article", "@id": `${URL}#article`, headline: TITLE, description: DESC, image: FEATURE,
      author: { "@id": author["@id"] }, publisher: { "@id": publisher["@id"] },
      datePublished: "2026-12-21", dateModified: NM.newestPriceDate, mainEntityOfPage: { "@id": `${URL}#page` },
      about: ["Round diamond price", "Round diamond price chart", "Round diamond price per carat", "Round brilliant cut diamond", "Lab grown round diamond price", "Diamond price calculator"],
    },
    {
      "@type": "WebApplication", "@id": `${URL}#tool`, name: "Round Diamond Price Calculator",
      alternateName: ["Round Cut Diamond Price Calculator", "Round Brilliant Diamond Price Calculator", "Round Diamond Cost Calculator", "Round Diamond Value Calculator", "Round Diamond Price Chart"], url: URL,
      description: `Free calculator that prices natural and lab-grown round diamonds from ${ALL_N.toLocaleString("en-US")} real retail listings.`,
      applicationCategory: "FinanceApplication", operatingSystem: "Web Browser", browserRequirements: "Requires JavaScript",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      featureList: ["Round diamond price by carat, color, clarity and cut", "Natural and lab-grown round diamond prices", "Round diamond price per carat", "Round diamond price chart by carat", "Price quote checker", "Real round diamonds near your pick"],
      author: { "@id": author["@id"] }, publisher: { "@id": publisher["@id"] }, image: FEATURE,
      datePublished: "2026-12-21", dateModified: NM.newestPriceDate,
    },
    {
      "@type": "Dataset", "@id": `${URL}#data`, name: "Round Diamond Retail Price Snapshot",
      description: `${NAT_N.toLocaleString("en-US")} natural and ${LAB_N.toLocaleString("en-US")} lab-grown round diamond retail listings with carat, color, clarity, cut, grading lab and price.`,
      creator: { "@id": publisher["@id"] }, url: URL, temporalCoverage: NM.newestPriceDate, isAccessibleForFree: true, license: "https://creativecommons.org/licenses/by/4.0/",
      variableMeasured: ["carat weight", "color", "clarity", "cut", "grading lab", "price (USD)"],
    },
    { "@type": "FAQPage", "@id": `${URL}#faq`, mainEntity: FAQS.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    { "@type": "HowTo", "@id": `${URL}#howto`, name: "How to Check a Round Diamond Price", totalTime: "PT1M", step: STEPS.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.name, text: s.text, url: `${URL}#calculator` })) },
    {
      "@type": "BreadcrumbList", "@id": `${URL}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://diamondcritics.com" },
        { "@type": "ListItem", position: 2, name: "Calculators", item: "https://diamondcritics.com/calculators" },
        { "@type": "ListItem", position: 3, name: "Round Diamond Price Calculator", item: URL },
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

const CHART_SIZES = [0.3, 0.5, 0.7, 0.9, 1, 1.2, 1.5, 2, 2.5, 3, 4, 5];
const chartNote = (ct: number) => ({
  0.3: "Earring and side-stone size. Very affordable.",
  0.5: "A classic first diamond. Prices step up right here.",
  0.7: "Looks bigger than its weight when it's well cut.",
  0.9: `Looks almost like 1 carat and costs about ${SAVE_09}% less.`,
  1: "The most searched size. Prices jump right here.",
  1.2: "A little more spread than 1 carat for a modest step up.",
  1.5: "Prices jump at 1.5 carats too. Look at stones just under it.",
  2: "Statement size. Insist on an Excellent cut.",
  2.5: "Fewer stones to choose from. Compare a few before you buy.",
  3: "Rare and pricey. Lab-grown saves the most here.",
  4: "Collector size. Each stone is priced almost one by one.",
  5: "Very rare. Expect a wide range between stones.",
} as Record<number, string>)[ct];

const COLOR_ROWS = ["D", "E", "F", "G", "H", "I", "J"];
const COLOR_NOTE: Record<string, string> = {
  D: "Top color. You pay for a grade you can't see once it's set.", E: "Still colorless. Hard to tell from D.", F: "Last colorless grade. Good in platinum.",
  G: "Our pick. Looks white in white gold or platinum.", H: "Great value. A round's sparkle masks a hint of color.", I: "A faint warmth can show in large stones. Fine in yellow gold.",
  J: "Warm tint shows in big stones. Best in yellow or rose gold.",
};
const CLARITY_ROWS = ["FL", "IF", "VVS1", "VVS2", "VS1", "VS2", "SI1", "SI2"];
const CLARITY_NOTE: Record<string, string> = {
  FL: "Flawless. A rare luxury, not a must.", IF: "Same look as FL to the eye.", VVS1: "Spotless to the eye. Pay for it only if you want the grade.",
  VVS2: "Clean to the eye, even up close.", VS1: "Clean to the eye in nearly every round.",
  VS2: "Our pick for rounds. The sparkle hides tiny flaws.", SI1: "Big saving. Many rounds look clean, so check the photo.", SI2: "Flaws often show. Check the video closely.",
};
// a grade that costs the same as the grade above it gets that fact added to its note
const tieNote = (v: number, prevV: number | null, prevName: string) => (prevV !== null && Math.round(v) >= Math.round(prevV) ? ` Same price as ${prevName} in our data right now.` : "");
const CUT_ROWS: Cut[] = ["Excellent", "Very Good", "Good"];
const CUT_NOTE: Record<Cut, string> = {
  Excellent: `Top GIA grade and the brightest sparkle. ${EXC_SHARE}% of our natural rounds carry it.`,
  "Very Good": `Cheaper, with a little less sparkle. ${VG_N.toLocaleString("en-US")} of our rounds carry it.`,
  Good: `Rare: only ${GOOD_N.toLocaleString("en-US")} of our rounds. Often looks dull, so we'd skip it.`,
};
const LAB_SIZES = [1, 1.5, 2, 2.5, 3, 4, 5];

export default function RoundDiamondPriceCalculatorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <div style={{ background: "#141414", padding: "4rem 0 3.25rem" }}>
        <div style={{ maxWidth: "1180px", margin: "0 auto", padding: "0 2rem" }}>
          <nav aria-label="Breadcrumb" style={{ fontFamily: "var(--body)", fontSize: "0.7rem", color: "rgba(255,255,255,0.4)", marginBottom: "1.25rem" }}>
            <Link href="/" style={{ color: "rgba(255,255,255,0.4)" }}>Home</Link> / <Link href="/calculators" style={{ color: "rgba(255,255,255,0.4)" }}>Calculators</Link> / Round Diamond Price Calculator
          </nav>
          <p style={{ fontFamily: "var(--body)", fontSize: "0.68rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "1rem" }}>
            {ALL_N.toLocaleString("en-US")} real round diamond listings · Updated {UPDATED}
          </p>
          <h1 style={{ fontFamily: "var(--heading)", fontWeight: 300, color: "#fff", fontSize: "clamp(2.2rem, 5vw, 4rem)", lineHeight: 1.05, letterSpacing: "-0.025em", maxWidth: "760px", marginBottom: "1.25rem" }}>
            Round Diamond Price Calculator
            <span style={{ display: "block", fontSize: "0.42em", lineHeight: 1.3, color: "rgba(255,255,255,0.75)", marginTop: "0.6rem", letterSpacing: "0" }}>Round diamond price chart by carat, natural and lab-grown</span>
          </h1>
          <p style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "rgba(255,255,255,0.6)", lineHeight: 1.75, maxWidth: "620px", marginBottom: "2rem" }}>
            {`Our round diamond price calculator shows what a round brilliant should cost. Pick natural or lab-grown, then carat, color, clarity and cut. You get the fair price range from ${NAT_N.toLocaleString("en-US")} natural and ${LAB_N.toLocaleString("en-US")} lab-grown rounds.`}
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
        <DiamondCalculator fixedShape="round" />
      </div>

      <div style={{ background: "#fff", padding: "1rem 0 5rem" }}>
        <div style={prose}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/round-diamond-price-calculator.jpg" alt="Round diamond price calculator: a loose round brilliant cut diamond on a light background" width={1500} height={1000} loading="lazy" style={{ width: "100%", height: "auto", display: "block", marginBottom: "2.5rem" }} />

          <div style={{ background: "#fafaf8", border: "1px solid #e8e4dc", borderTop: "3px solid var(--gold)", padding: "1.5rem 1.75rem", marginBottom: "2.5rem" }}>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "0.5rem" }}>Quick answer</p>
            <ul style={{ fontFamily: "var(--body)", fontSize: "0.95rem", color: "#333", lineHeight: 1.75, paddingLeft: "1.25rem", margin: 0 }}>
              <li>A natural 1 carat G-VS1 round costs about <P v={n1.typical} href={natUrl(1)} />. Lab-grown costs about <P v={l1.typical} href={labUrl(1)} />.</li>
              <li>A 2 carat costs about <P v={n2.typical} href={natUrl(2)} /> natural or <P v={l2.typical} href={labUrl(2)} /> lab-grown.</li>
              <li>{`Cut matters most on rounds. An Excellent cut costs about ${pctMore(cutE1.typical, cutV1.typical)}% more than Very Good, and it's worth it.`}</li>
              <li>{`The biggest price jump is at ${BIG_JUMP.b} carat${BIG_JUMP.b === 1 ? "" : "s"}. A ${BIG_JUMP.a.toFixed(2)} carat costs about ${pctLess(BIG_JUMP.pa, BIG_JUMP.pb)}% less.`}</li>
              <li>{`In the inventory we checked, the round is ${RANK_TXT} at 1 carat.`}</li>
            </ul>
          </div>

          <h2 style={h2Style}>Round Diamond Price Chart by Carat</h2>
          <p style={pStyle}>
            Here is the round diamond price at every popular size. Prices are for G color and VS1 clarity, any cut grade. The range shows where most real stones sell. New to the shape? Start with our <Link href="/round-cut-diamond" style={gold}>round cut diamond guide</Link>.
          </p>
          <Table
            head={["Carat", "Size", "Natural (typical)", "Natural range", "Per carat", "Lab-grown", "What this means"]}
            rows={CHART_SIZES.map((ct) => {
              const n = nat(ct);
              return [
                `${ct} ct`, `${mm(ct)} mm`, <P key="n" v={n.typical} href={natUrl(ct)} />, `${fmt(n.low)}–${fmt(n.high)}`, fmt(n.typical / ct),
                hasLab(ct) ? <P key="l" v={lab(ct).typical} href={labUrl(ct)} /> : "—", chartNote(ct),
              ];
            })}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> {`The price per carat climbs fast with size. A 2 carat round costs about ${Math.round(n2.typical / n1.typical)} times a 1 carat, not 2 times.`} Want the full per-carat view? See our <Link href="/round-diamond-price-per-carat-chart" style={gold}>round diamond price per carat chart</Link>.
          </p>
          <Quote>When I price a round, I check the cut grade first. An Excellent round can outshine a bigger Very Good stone.</Quote>

          <h2 style={h2Style}>How Cut Changes the Round Diamond Price</h2>
          <p style={pStyle}>
            Rounds are the one shape <a href="https://4cs.gia.edu/en-us/diamond-cut/" target="_blank" rel="noopener noreferrer" style={gold}>GIA</a> gives a cut grade. That grade decides how much the stone sparkles. Here is a 1, 1.5 and 2 carat G-VS1 natural round at each grade. Our <Link href="/round-diamond-ideal-proportions" style={gold}>round ideal proportions guide</Link> explains the angles behind it.
          </p>
          <Table
            head={["Cut", "1 ct", "1.5 ct", "2 ct", "What this means"]}
            rows={CUT_ROWS.map((c) => [c, <P key="a" v={nat(1, "G", "VS1", "round", c).typical} href={natUrl(1, "G", "VS1", "round", c)} />, <P key="b" v={nat(1.5, "G", "VS1", "round", c).typical} href={natUrl(1.5, "G", "VS1", "round", c)} />, <P key="c" v={nat(2, "G", "VS1", "round", c).typical} href={natUrl(2, "G", "VS1", "round", c)} />, CUT_NOTE[c]])}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> {`An Excellent cut costs about ${pctMore(cutE1.typical, cutV1.typical)}% more than Very Good at 1 carat.`} That buys the brightest stone, and it resells more easily. If the budget is tight, drop a color grade before you drop the cut. An Excellent G-VS1 runs about <P v={cutE1.typical} href={natUrl(1, "G", "VS1", "round", "Excellent")} />.
          </p>

          <h2 style={h2Style}>Lab Grown Round Diamond Price</h2>
          <p style={pStyle}>
            Lab-grown rounds cost a small fraction of natural ones. The gap grows with size. Same grades below: G color, VS1 clarity. Read our <Link href="/lab-grown-round-diamond" style={gold}>lab grown round diamond guide</Link> before you pick one.
          </p>
          <Table
            head={["Carat", "Lab-grown", "Natural", "Lab costs", "What this means"]}
            rows={LAB_SIZES.filter((ct) => hasLab(ct) && ct <= NAT_HI).map((ct) => {
              const l = lab(ct).typical, n = nat(ct).typical;
              return [`${ct} ct`, <P key="l" v={l} href={labUrl(ct)} />, <P key="n" v={n} href={natUrl(ct)} />, `${Math.round((l / n) * 1000) / 10}% of natural`,
                ct <= 1.5 ? "Lab-grown leaves room in the budget for a better setting." : ct <= 2.5 ? "A big lab round costs less than a 1 carat natural one." : "Natural at this size is rare. Lab-grown is the practical route."];
            })}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> A 2 carat lab round costs about <P v={l2.typical} href={labUrl(2)} />, while a natural one costs about <P v={n2.typical} href={natUrl(2)} />. {`Lab prices fall fast, so check the live listing. Our lab prices date from ${monthYear(LM.newestPriceDate)}.`}
          </p>

          <h2 style={h2Style}>How Color Changes the Round Diamond Price</h2>
          <p style={pStyle}>
            A round&apos;s sparkle hides a little color, so you can drop a grade or two. Here is a 1 carat VS1 natural round at each color grade. Our <Link href="/round-diamond-color-guide" style={gold}>round diamond color guide</Link> shows how each grade looks.
          </p>
          <Table
            head={["Color", "1 ct price", "vs G", "What this means"]}
            rows={COLOR_ROWS.map((c, k) => { const v = nat(1, c).typical; const d = Math.round((v / n1.typical - 1) * 100); const prev = k > 0 ? nat(1, COLOR_ROWS[k - 1]).typical : null;
              return [c, <P key="p" v={v} href={natUrl(1, c)} />, c === "G" ? "—" : `${d > 0 ? "+" : ""}${d}%`, COLOR_NOTE[c] + tieNote(v, prev, k > 0 ? COLOR_ROWS[k - 1] : "")]; })}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> {`G is the best value. D costs about ${pctMore(d1.typical, n1.typical)}% more, and you can't see that difference once it's set. H saves another ${pctLess(h1.typical, n1.typical)}% and still looks white in most settings.`}
          </p>

          <h2 style={h2Style}>How Clarity Changes the Round Diamond Price</h2>
          <p style={pStyle}>
            Rounds have the most facets of any shape, so small flaws hide well. Here is a 1 carat G natural round at each clarity grade. Our <Link href="/round-diamond-clarity-guide" style={gold}>round diamond clarity guide</Link> goes deeper.
          </p>
          <Table
            head={["Clarity", "1 ct price", "vs VS1", "What this means"]}
            rows={CLARITY_ROWS.map((q, k) => { const v = nat(1, "G", q).typical; const d = Math.round((v / n1.typical - 1) * 100); const prev = k > 0 ? nat(1, "G", CLARITY_ROWS[k - 1]).typical : null;
              return [q, <P key="p" v={v} href={natUrl(1, "G", q)} />, q === "VS1" ? "—" : `${d > 0 ? "+" : ""}${d}%`, CLARITY_NOTE[q] + tieNote(v, prev, k > 0 ? CLARITY_ROWS[k - 1] : "")]; })}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> {`VS2 saves ${pctLess(vs2.typical, n1.typical)}% over VS1 and looks the same in most rounds. SI1 saves ${pctLess(si1.typical, n1.typical)}%, but check the photo first.`} An H-VS2 at <P v={hvs2.typical} href={natUrl(1, "H", "VS2")} /> is the value sweet spot. A clean H-SI1 runs about <P v={hsi1.typical} href={natUrl(1, "H", "SI1")} />.
          </p>
          <Quote>I&apos;d buy an eye-clean SI1 round before a VVS one. I&apos;d spend the savings on an Excellent cut, because that&apos;s what you actually see.</Quote>

          <h2 style={h2Style}>Round vs Oval vs Princess vs Cushion: Price Side by Side</h2>
          <p style={pStyle}>
            Same grades below: G color, VS1 clarity, natural. See our <Link href="/round-diamond-vs-oval-diamond" style={gold}>round vs oval guide</Link> and <Link href="/round-diamond-vs-princess-cut" style={gold}>round vs princess guide</Link> for looks.
          </p>
          <Table
            head={["Carat", "Round", "Oval", "Princess", "Cushion", "What this means"]}
            rows={SHAPE_SIZES.map((ct) => {
              const p = nat(ct).typical, o = nat(ct, "G", "VS1", "oval").typical, pr = nat(ct, "G", "VS1", "princess").typical, c = nat(ct, "G", "VS1", "cushion").typical;
              return [`${ct} ct`, <P key="p" v={p} href={natUrl(ct)} />, <P key="o" v={o} href={natUrl(ct, "G", "VS1", "oval")} />, <P key="pr" v={pr} href={natUrl(ct, "G", "VS1", "princess")} />, <P key="c" v={c} href={natUrl(ct, "G", "VS1", "cushion")} />,
                `Round costs ${vsWord(p, o)} oval here.`];
            })}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> {`At 1 carat, a round costs ${vsWord(n1.typical, OV.one.typical)} an oval. It costs ${vsWord(n1.typical, PR.one.typical)} a princess and ${vsWord(n1.typical, CU.one.typical)} a cushion.`} You pay extra for the round&apos;s sparkle. Want the look for less? A well-cut oval is the closest match.
          </p>

          <h2 style={h2Style}>What Your Budget Buys in a Round Diamond</h2>
          <p style={pStyle}>
            Here is the biggest G-VS1 round each budget buys. Natural and lab-grown are side by side.
          </p>
          <Table
            head={["Budget", "Natural", "Lab-grown", "What this means"]}
            rows={BUDGETS.map(({ b, n, l }) => [
              fmt(b), n.ct ? <a key="n" href={natUrl(n.ct)} {...aff}>{ctTxt(n)}</a> : ctTxt(n), l.ct ? <a key="l" href={labUrl(l.ct)} {...aff}>{ctTxt(l)}</a> : ctTxt(l),
              n.ct < 0.95 ? "Natural stays under 1 carat. Lab-grown goes much bigger." : n.ct < 1.2 ? "Natural stays near 1 carat. Lab-grown goes much bigger." : `Natural reaches about ${n.ct.toFixed(1)} carats, about ${mm(n.ct)} mm across.`,
            ])}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> Under $10,000, lab-grown gives you a much bigger round. Want natural? Stay just under 1, 1.5 or 2 carats to stretch your budget. Our <Link href="/round-diamond-under-5000" style={gold}>round diamonds under $5,000</Link> guide lists picks.
          </p>

          <h2 style={h2Style}>The Round-Number Trap</h2>
          <p style={pStyle}>
            Prices jump at round sizes. Many people shop for &ldquo;1 carat&rdquo; or &ldquo;2 carats.&rdquo; A stone just under the line looks the same on your hand.
          </p>
          <Table
            head={["Just under", "Price", "At the line", "Price", "What this means"]}
            rows={JUMPS.map(({ a, b, pa, pb, thin }) => [`${a} ct`, <P key="a" v={pa} href={natUrl(a)} />, `${b} ct`, <P key="b" v={pb} href={natUrl(b)} />, thin ? `About ${pctLess(pa, pb)}% less, but we have few listings just under ${b} carats. Treat it as a rough guide.` : `You save ${fmt(pb - pa)} (${pctLess(pa, pb)}%). Only ${(Number(mm(b)) - Number(mm(a))).toFixed(1)} mm smaller.`])}
          />
          <p style={pStyle}>
            <strong>Verdict:</strong> {`The biggest jump is at ${BIG_JUMP.b} carat${BIG_JUMP.b === 1 ? "" : "s"}. A ${BIG_JUMP.a.toFixed(2)} carat saves about ${pctLess(BIG_JUMP.pa, BIG_JUMP.pb)}% for a stone only about ${(100 * (1 - Math.cbrt(BIG_JUMP.a / BIG_JUMP.b))).toFixed(1)}% narrower.`} See our <Link href="/round-diamond-0-9-carat-vs-1-carat" style={gold}>0.9 vs 1 carat round guide</Link>.
          </p>

          <h2 style={h2Style}>Real Round Diamonds We Checked</h2>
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
          <Quote>For a natural round, I&apos;d buy GIA-graded with an Excellent cut. For lab-grown, an IGI report is fine. Then I watch the video for dark spots before I buy.</Quote>

          <h2 style={h2Style}>How to Use the Round Diamond Price Calculator</h2>
          <ol style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            {STEPS.map((s) => <li key={s.name} style={{ marginBottom: "0.4rem" }}><strong>{s.name}.</strong> {s.text}</li>)}
          </ol>

          <h2 style={h2Style}>How We Built It</h2>
          <p style={pStyle}>
            {`We checked ${NAT_N.toLocaleString("en-US")} natural rounds and ${LAB_N.toLocaleString("en-US")} lab-grown ones.`} All are certified, most by <a href="https://www.gia.edu/" target="_blank" rel="noopener noreferrer" style={gold}>GIA</a> or <a href="https://www.igi.org/" target="_blank" rel="noopener noreferrer" style={gold}>IGI</a>. The model learns what each color, clarity and cut grade adds. Then it reads the price for your size from real stones near that size.
          </p>
          <p style={pStyle}>
            {`We tested it on ${ACC.tested.toLocaleString("en-US")} natural rounds it never saw. The typical miss was ${(ACC.medianError * 100).toFixed(1)}%. About ${Math.round(ACC.coverageP10P90 * 100)}% of real prices landed inside the range the calculator shows.`}
          </p>
          <p style={pStyle}>
            We collected natural rounds above $2,000 in full and a sample of cheaper ones. The listings don&apos;t show angles or proportions, so two Excellent rounds can still differ in price. Top grades cost far more: a 1 carat D-FL runs about <P v={dfl1.typical} href={natUrl(1, "D", "FL")} />.
          </p>
          <p style={pStyle}>
            Pricing another shape? Use the <Link href="/diamond-price-calculator" style={gold}>diamond price calculator</Link>. Torn between a round and an oval? Price it with the <Link href="/oval-diamond-price-calculator" style={gold}>oval diamond price calculator</Link>. Every other shape has its own calculator too: <Link href="/cushion-cut-diamond-price-calculator" style={gold}>cushion</Link>, <Link href="/princess-cut-diamond-price-calculator" style={gold}>princess</Link>, <Link href="/emerald-cut-diamond-price-calculator" style={gold}>emerald</Link>, <Link href="/pear-diamond-price-calculator" style={gold}>pear</Link>, <Link href="/radiant-cut-diamond-price-calculator" style={gold}>radiant</Link>, <Link href="/asscher-cut-diamond-price-calculator" style={gold}>asscher</Link>, <Link href="/marquise-diamond-price-calculator" style={gold}>marquise</Link> and <Link href="/heart-diamond-price-calculator" style={gold}>heart</Link>.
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
            <Link href="/about-farzana" style={gold}>Farzana Hasan, diamond expert</Link>, recommends an Excellent-cut round in G or H color and VS2 clarity. A natural 1 carat G-VS1 costs about <P v={n1.typical} href={natUrl(1)} />. Stones just under 1 or 1.5 carats cost far less. If size matters more than origin, lab-grown gives you far more stone per dollar.
          </p>

          <h2 style={h2Style}>See Also</h2>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            <li><Link href="/round-cut-diamond" style={gold}>Round cut diamond guide</Link></li>
            <li><Link href="/round-diamond-price-per-carat-chart" style={gold}>Round diamond price per carat chart</Link></li>
            <li><Link href="/round-diamond-size-chart" style={gold}>Round diamond size chart</Link></li>
            <li><Link href="/round-diamond-ideal-proportions" style={gold}>Round diamond ideal proportions</Link></li>
            <li><Link href="/how-to-buy-round-diamond" style={gold}>How to buy a round diamond</Link></li>
            <li><Link href="/lab-grown-round-diamond" style={gold}>Lab grown round diamond</Link></li>
            <li><Link href="/round-diamond-resale-value" style={gold}>Round diamond resale value</Link></li>
            <li><Link href="/1-carat-round-diamond-price" style={gold}>1 carat round diamond price</Link></li>
            <li><Link href="/2-carat-round-diamond-price" style={gold}>2 carat round diamond price</Link></li>
            <li><Link href="/3-carat-round-diamond-price" style={gold}>3 carat round diamond price</Link></li>
            <li><Link href="/round-diamond-vs-oval-diamond" style={gold}>Round vs oval diamond</Link></li>
            <li><Link href="/round-diamond-natural-vs-lab" style={gold}>Round diamond: natural vs lab</Link></li>
            <li><Link href="/calculators" style={gold}>All diamond and gemstone calculators</Link></li>
          </ul>
        </div>
      </div>
    </>
  );
}
