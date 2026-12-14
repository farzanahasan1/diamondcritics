// One list of every calculator, shared by the /calculators hub page and the homepage.
import dModel from "@/data/price-model.json";
import sModel from "@/data/sapphire-model.json";
import rModel from "@/data/ruby-model.json";
import eModel from "@/data/emerald-model.json";

const n = (m: unknown, key: string) => (m as { colors: Record<string, { n: number }> }).colors[key].n;
const diamondN = (dModel as { models: { natural: { n: number }; lab: { n: number } } }).models.natural.n
  + (dModel as { models: { natural: { n: number }; lab: { n: number } } }).models.lab.n;
const sapphireN = ["blue", "pink", "yellow", "green"].reduce((a, c) => a + n(sModel, c), 0);
const rubyN = n(rModel, "red");
const emeraldN = n(eModel, "green");

export interface CalcInfo {
  href: string;
  name: string;
  image: string;
  blurb: string;
  listings: number;
  kind: "Diamond" | "Gemstone";
}

export const CALCULATORS: CalcInfo[] = [
  { href: "/diamond-price-calculator", name: "Diamond Price Calculator", image: "/images/diamond-price-calculator.jpg", kind: "Diamond", listings: diamondN,
    blurb: "Price a natural or lab-grown diamond by shape, carat, color and clarity." },
  { href: "/diamond-resale-value-calculator", name: "Diamond Resale Value Calculator", image: "/images/diamond-resale-value-calculator.jpg", kind: "Diamond", listings: diamondN,
    blurb: "See what a diamond would likely resell for, from published resale ranges." },
  { href: "/sapphire-value-calculator", name: "Sapphire Value Calculator", image: "/images/sapphire-value-calculator.jpg", kind: "Gemstone", listings: sapphireN,
    blurb: "Price a blue, pink, yellow or green sapphire by shape, size and color quality." },
  { href: "/ruby-value-calculator", name: "Ruby Value Calculator", image: "/images/ruby-value-calculator.jpg", kind: "Gemstone", listings: rubyN,
    blurb: "Price a natural ruby by shape, size and how pure its red is." },
  { href: "/emerald-value-calculator", name: "Emerald Value Calculator", image: "/images/emerald-value-calculator.jpg", kind: "Gemstone", listings: emeraldN,
    blurb: "Price a natural emerald by shape, size and how rich its green is." },
];

/** Unique listings behind all calculators (the resale tool reuses the diamond data). */
export const TOTAL_LISTINGS = diamondN + sapphireN + rubyN + emeraldN;
