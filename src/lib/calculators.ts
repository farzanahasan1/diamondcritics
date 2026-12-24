// One list of every calculator, shared by the /calculators hub page and the homepage.
import sModel from "@/data/sapphire-model.json";
import rModel from "@/data/ruby-model.json";
import eModel from "@/data/emerald-model.json";
import pModel from "@/data/pearl-model.json";
import lModel from "@/data/lab-model.json";
import cModel from "@/data/colored-model.json";
import nModel from "@/data/natural-model.json";
// settings summary (server only, like the rest of this file's users: the hub page and the homepage)
import ringFacts from "../../data-private/ring-facts.json";
import jewelryFacts from "../../data-private/jewelry-facts.json";
const JC = (jewelryFacts as { counts: { studs: number; tennis: number; bands: number } }).counts;

const n = (m: unknown, key: string) => (m as { colors: Record<string, { n: number }> }).colors[key].n;
// The diamond price calculator now runs on the fresh natural + lab models (src/lib/diamondPrice.ts).
const natN = (nModel as { total: number }).total;
const sapphireN = ["blue", "pink", "yellow", "green"].reduce((a, c) => a + n(sModel, c), 0);
const rubyN = n(rModel, "red");
const emeraldN = n(eModel, "green");
const pearlN = (pModel as { total: number }).total;
const labN = (lModel as { total: number }).total;
const diamondN = natN + labN;
const coloredN = (cModel as { total: number }).total;
const emeraldCutN = (nModel as { counts: Record<string, number> }).counts.emerald + (lModel as { counts: Record<string, number> }).counts.emerald;
const ovalN = (nModel as { counts: Record<string, number> }).counts.oval + (lModel as { counts: Record<string, number> }).counts.oval;
const roundN = (nModel as { counts: Record<string, number> }).counts.round + (lModel as { counts: Record<string, number> }).counts.round;
const marquiseN = (nModel as { counts: Record<string, number> }).counts.marquise + (lModel as { counts: Record<string, number> }).counts.marquise;
const asscherN = (nModel as { counts: Record<string, number> }).counts.asscher + (lModel as { counts: Record<string, number> }).counts.asscher;
const radiantN = (nModel as { counts: Record<string, number> }).counts.radiant + (lModel as { counts: Record<string, number> }).counts.radiant;
const princessN = (nModel as { counts: Record<string, number> }).counts.princess + (lModel as { counts: Record<string, number> }).counts.princess;
const heartN = (nModel as { counts: Record<string, number> }).counts.heart + (lModel as { counts: Record<string, number> }).counts.heart;
const pearN = (nModel as { counts: Record<string, number> }).counts.pear + (lModel as { counts: Record<string, number> }).counts.pear;
const cushionN = ["cushion", "cushion-brilliant"].reduce((a, s) => a + ((nModel as { counts: Record<string, number> }).counts[s] ?? 0) + ((lModel as { counts: Record<string, number> }).counts[s] ?? 0), 0);

export interface CalcInfo {
  href: string;
  name: string;
  image: string;
  blurb: string;
  listings: number;
  kind: "Diamond" | "Gemstone";
}

export const CALCULATORS: CalcInfo[] = [
  { href: "/diamond-price-checker", name: "Diamond Price Checker", image: "/images/diamond-price-checker.jpg", kind: "Diamond", listings: diamondN,
    blurb: "Got a quote? See if it's a good price, what to ask for, and cheaper real diamonds with the same grades." },
  { href: "/diamond-comparison-tool", name: "Diamond Comparison Tool", image: "/images/diamond-comparison-tool.jpg", kind: "Diamond", listings: diamondN,
    blurb: "Compare 2 to 4 diamonds side by side by fair price, real size and size per dollar. See which is the best value." },
  { href: "/engagement-ring-payment-calculator", name: "Engagement Ring Payment Calculator", image: "/images/engagement-ring-payment-calculator.jpg", kind: "Diamond", listings: 0,
    blurb: "Monthly payment, interest and payoff date for any ring, rate and term, or the ring your monthly budget covers." },
  { href: "/diamond-size-on-hand", name: "Diamond Size on Hand", image: "/images/diamond-size-on-hand.jpg", kind: "Diamond", listings: natN,
    blurb: "See any carat and shape at true size on your ring size and skin tone, and compare two diamonds." },
  { href: "/ring-size-chart", name: "Ring Size Chart & Finder", image: "/images/ring-size-chart.jpg", kind: "Diamond", listings: 0,
    blurb: "Find your ring size on screen at true size, with string, or with a printable sizer. US, UK, EU and mm." },
  { href: "/diamond-price-calculator", name: "Diamond Price Calculator", image: "/images/diamond-price-calculator.jpg", kind: "Diamond", listings: diamondN,
    blurb: "Price a natural or lab-grown diamond by shape, carat, color and clarity." },
  { href: "/engagement-ring-cost-calculator", name: "Engagement Ring Cost Calculator", image: "/images/engagement-ring-cost-calculator.jpg", kind: "Diamond", listings: (ringFacts as { items: number }).items + diamondN + coloredN + sapphireN + rubyN + emeraldN,
    blurb: "Build a ring from a real setting and a diamond, sapphire, ruby or emerald, and see the full price and true size." },
  { href: "/diamond-stud-earrings-price-calculator", name: "Diamond Stud Earrings Price Calculator", image: "/images/diamond-stud-earrings-price-calculator.jpg", kind: "Diamond", listings: JC.studs,
    blurb: "What natural and lab-grown diamond studs cost by total carat weight, shape, setting and metal." },
  { href: "/tennis-necklace-price-calculator", name: "Tennis Necklace Price Calculator", image: "/images/tennis-necklace-price-calculator.jpg", kind: "Diamond", listings: JC.tennis,
    blurb: "What a natural or lab-grown diamond tennis necklace costs by carat weight and metal." },
  { href: "/wedding-band-price-calculator", name: "Wedding Band Price Calculator", image: "/images/wedding-band-price-calculator.jpg", kind: "Diamond", listings: JC.bands,
    blurb: "What women's and men's wedding bands cost by style, metal, width and carat weight." },
  { href: "/diamond-resale-value-calculator", name: "Diamond Resale Value Calculator", image: "/images/diamond-resale-value-calculator.jpg", kind: "Diamond", listings: diamondN,
    blurb: "See what a diamond would likely resell for, from published resale ranges." },
  { href: "/lab-diamond-price-calculator", name: "Lab Diamond Price Calculator", image: "/images/lab-diamond-price-calculator.jpg", kind: "Diamond", listings: labN,
    blurb: "Price a lab-grown diamond by shape, carat, color, clarity and grading lab, with resale and natural side by side." },
  { href: "/emerald-cut-diamond-price-calculator", name: "Emerald Cut Diamond Price Calculator", image: "/images/emerald-cut-diamond-price-calculator.jpg", kind: "Diamond", listings: emeraldCutN,
    blurb: "Price a natural or lab-grown emerald cut diamond by carat, color and clarity." },
  { href: "/round-diamond-price-calculator", name: "Round Diamond Price Calculator", image: "/images/round-diamond-price-calculator.jpg", kind: "Diamond", listings: roundN,
    blurb: "Price a natural or lab-grown round diamond by carat, color, clarity and cut, with a price chart by carat." },
  { href: "/oval-diamond-price-calculator", name: "Oval Diamond Price Calculator", image: "/images/oval-diamond-price-calculator.jpg", kind: "Diamond", listings: ovalN,
    blurb: "Price a natural or lab-grown oval diamond by carat, color, clarity and cut." },
  { href: "/cushion-cut-diamond-price-calculator", name: "Cushion Cut Diamond Price Calculator", image: "/images/cushion-cut-diamond-price-calculator.jpg", kind: "Diamond", listings: cushionN,
    blurb: "Price a natural or lab-grown cushion cut diamond, modified or brilliant, by carat, color and clarity." },
  { href: "/pear-diamond-price-calculator", name: "Pear Diamond Price Calculator", image: "/images/pear-diamond-price-calculator.jpg", kind: "Diamond", listings: pearN,
    blurb: "Price a natural or lab-grown pear shaped diamond by carat, color, clarity and cut." },
  { href: "/heart-diamond-price-calculator", name: "Heart Diamond Price Calculator", image: "/images/heart-diamond-price-calculator.jpg", kind: "Diamond", listings: heartN,
    blurb: "Price a natural or lab-grown heart shaped diamond by carat, color and clarity." },
  { href: "/princess-cut-diamond-price-calculator", name: "Princess Cut Diamond Price Calculator", image: "/images/princess-cut-diamond-price-calculator.jpg", kind: "Diamond", listings: princessN,
    blurb: "Price a natural or lab-grown princess cut diamond by carat, color and clarity, with a price chart by carat." },
  { href: "/radiant-cut-diamond-price-calculator", name: "Radiant Cut Diamond Price Calculator", image: "/images/radiant-cut-diamond-price-calculator.jpg", kind: "Diamond", listings: radiantN,
    blurb: "Price a natural or lab-grown radiant cut diamond by carat, color and clarity, with a price chart by carat." },
  { href: "/asscher-cut-diamond-price-calculator", name: "Asscher Cut Diamond Price Calculator", image: "/images/asscher-cut-diamond-price-calculator.jpg", kind: "Diamond", listings: asscherN,
    blurb: "Price a natural or lab-grown asscher cut diamond by carat, color, clarity and cut, with a price chart by carat." },
  { href: "/marquise-diamond-price-calculator", name: "Marquise Diamond Price Calculator", image: "/images/marquise-diamond-price-calculator.jpg", kind: "Diamond", listings: marquiseN,
    blurb: "Price a natural or lab-grown marquise diamond by carat, color, clarity and cut, with a price chart by carat." },
  { href: "/colored-diamond-price-calculator", name: "Colored Diamond Price Calculator", image: "/images/colored-diamond-price-calculator.jpg", kind: "Diamond", listings: coloredN,
    blurb: "Price a natural or lab-grown pink, red, blue, yellow, green, purple, orange, brown or gray diamond." },
  { href: "/sapphire-value-calculator", name: "Sapphire Value Calculator", image: "/images/sapphire-value-calculator.jpg", kind: "Gemstone", listings: sapphireN,
    blurb: "Price a blue, pink, yellow or green sapphire by shape, size and color quality." },
  { href: "/ruby-value-calculator", name: "Ruby Value Calculator", image: "/images/ruby-value-calculator.jpg", kind: "Gemstone", listings: rubyN,
    blurb: "Price a natural ruby by shape, size and how pure its red is." },
  { href: "/emerald-value-calculator", name: "Emerald Value Calculator", image: "/images/emerald-value-calculator.jpg", kind: "Gemstone", listings: emeraldN,
    blurb: "Price a natural emerald by shape, size and how rich its green is." },
  { href: "/pearl-value-calculator", name: "Pearl Value Calculator", image: "/images/pearl-value-calculator.jpg", kind: "Gemstone", listings: pearlN,
    blurb: "Price a pearl necklace, earrings, bracelet or ring by pearl type, size and luster." },
];

/** Unique listings behind all calculators (the resale tool reuses the diamond data). */
export const TOTAL_LISTINGS = natN + labN + sapphireN + rubyN + emeraldN + pearlN + coloredN; // lab stones counted once

/** How the hub groups the tools, in this order. */
export const CALC_GROUPS: { id: string; name: string; intro: string; hrefs: string[] }[] = [
  { id: "ring-tools", name: "Engagement Ring and Buying Tools", intro: "Plan and pay for a ring, check a quote, compare diamonds, see the size on your hand, and find your ring size.",
    hrefs: ["/engagement-ring-cost-calculator", "/diamond-price-checker", "/diamond-comparison-tool", "/engagement-ring-payment-calculator", "/diamond-size-on-hand", "/ring-size-chart"] },
  { id: "jewelry-calculators", name: "Jewelry and Wedding Band Calculators", intro: "Price diamond stud earrings, tennis necklaces and wedding bands from real listings.",
    hrefs: ["/diamond-stud-earrings-price-calculator", "/tennis-necklace-price-calculator", "/wedding-band-price-calculator"] },
  { id: "diamond-calculators", name: "Natural, Lab and Colored Diamond Calculators", intro: "Price any natural, lab-grown or colored diamond, or check what one would resell for.",
    hrefs: ["/diamond-price-calculator", "/lab-diamond-price-calculator", "/colored-diamond-price-calculator", "/diamond-resale-value-calculator"] },
  { id: "shape-calculators", name: "Price a Diamond by Shape", intro: "One calculator per shape, each with its own price chart and buying advice.",
    hrefs: ["/round-diamond-price-calculator", "/oval-diamond-price-calculator", "/cushion-cut-diamond-price-calculator", "/emerald-cut-diamond-price-calculator", "/pear-diamond-price-calculator", "/princess-cut-diamond-price-calculator", "/radiant-cut-diamond-price-calculator", "/asscher-cut-diamond-price-calculator", "/marquise-diamond-price-calculator", "/heart-diamond-price-calculator"] },
  { id: "gemstone-calculators", name: "Gemstone and Pearl Value Calculators", intro: "Price sapphires, rubies, emeralds and pearl jewelry from real listings.",
    hrefs: ["/sapphire-value-calculator", "/ruby-value-calculator", "/emerald-value-calculator", "/pearl-value-calculator"] },
];
