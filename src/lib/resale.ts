// Resale figures used by the Diamond Resale Value Calculator.
// Every number here is quoted from a published source below. Do not add figures without a source.
// Last verified: 2026-12-13 (pages read in full, quotes checked verbatim).

export interface ResaleSource {
  name: string;
  url: string;
  date: string;
  quote: string;
}

export const SOURCES = {
  diamondPro: {
    name: "The Diamond Pro — Diamond Resale Value (Mike Fried)",
    url: "https://www.diamonds.pro/guides/diamond-resale-value",
    date: "updated March 2026",
    quote: "a resale value of between 20 and 60% of the amount it cost when it was new",
  },
  goBankingRates: {
    name: "GoBankingRates — Diamond Resale Value (Daria Uhlig)",
    url: "https://www.gobankingrates.com/investing/strategy/diamond-resale-value/",
    date: "July 2025",
    quote: "Most diamonds resell for 30% to 50% of their original retail value, depending on certification and condition.",
  },
  jck: {
    name: "JCK — Is There a Resale Market for Lab-Grown Diamonds? (Rob Bates)",
    url: "https://www.jckonline.com/editorial-article/resale-lab-grown-diamonds/",
    date: "October 2019",
    quote: "There is a secondary market for lab diamonds, though it's still a small one.",
  },
} satisfies Record<string, ResaleSource>;

// Natural: full reported range (The Diamond Pro) and the most common band (GoBankingRates).
export const NATURAL = { fullLow: 0.2, fullHigh: 0.6, likelyLow: 0.3, likelyHigh: 0.5 };

// Lab-grown: GoBankingRates says lab-grown "often loses up to 90% of the purchase price",
// and JCK reports many resale buyers don't accept lab-grown stones at all.
export const LAB = { roughShare: 0.1 };

// Real offers The Diamond Pro received for one $4,500 ring (share of original price).
export const NATURAL_OFFER_EXAMPLES = [
  { buyer: "Abe Mor", share: 0.41 },
  { buyer: "Worthy (after commission)", share: 0.27 },
  { buyer: "White Pine", share: 0.22 },
];
