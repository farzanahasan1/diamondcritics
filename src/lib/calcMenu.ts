// One list for the Calculators menu and the /calculators page, grouped by what you're trying to do.
// Plain module (no "use client") so server pages can read it too.
export type Tool = { label: string; href: string; sub: string };
/** heading = menu label; id/h2/door/intro = the /calculators page section */
export type Group = { heading: string; tag: string; id: string; h2: string; door: string; intro: string; tools: Tool[] };
export type ShapeKey = "round" | "oval" | "cushion" | "pear" | "princess" | "emerald" | "radiant" | "asscher" | "marquise" | "heart";

export const HERO = { label: "Diamond Price Calculator", href: "/diamond-price-calculator", sub: "Price any natural diamond by carat, color, clarity and cut in seconds." };
export const QUICK: Tool[] = [
  { label: "Diamond Price Checker", href: "/diamond-price-checker", sub: "Got a quote? See if it's fair" },
  { label: "Diamond Comparison Tool", href: "/diamond-comparison-tool", sub: "Compare diamonds side by side" },
];
export const CALC_GROUPS_MENU: Group[] = [
  { heading: "Buying an Engagement Ring", tag: "Rings", id: "engagement-ring-calculators", h2: "Engagement Ring Calculators", door: "Buying an engagement ring?",
    intro: "Price the whole ring, plan the payments, find the ring size and see the stone on a hand.", tools: [
    { label: "Engagement Ring Cost Calculator", href: "/engagement-ring-cost-calculator", sub: "Setting + center stone, priced together" },
    { label: "Engagement Ring Payment Calculator", href: "/engagement-ring-payment-calculator", sub: "Monthly cost and 0% APR traps" },
    { label: "Ring Size Chart & Finder", href: "/ring-size-chart", sub: "Find a ring size at home" },
    { label: "Diamond Size on Hand", href: "/diamond-size-on-hand", sub: "See each carat on a real finger" },
    { label: "Wedding Band Price Calculator", href: "/wedding-band-price-calculator", sub: "Women's and men's bands" },
  ] },
  { heading: "Pricing a Diamond", tag: "Diamonds", id: "diamond-calculators", h2: "Natural, Lab & Colored Diamond Calculators", door: "Pricing a diamond?",
    intro: "Price any natural, lab-grown or colored diamond, check a quote, compare stones or see what one resells for.", tools: [
    { label: "Lab Diamond Price Calculator", href: "/lab-diamond-price-calculator", sub: "Lab-grown prices by carat and grade" },
    { label: "Colored Diamond Price Calculator", href: "/colored-diamond-price-calculator", sub: "Pink, yellow, blue and more" },
    { label: "Diamond Resale Value Calculator", href: "/diamond-resale-value-calculator", sub: "What your diamond sells for" },
  ] },
  { heading: "Jewelry Prices", tag: "Jewelry", id: "jewelry-calculators", h2: "Jewelry Price Calculators", door: "Shopping for jewelry?",
    intro: "What diamond studs and tennis necklaces really cost, from real pieces for sale.", tools: [
    { label: "Diamond Stud Earrings Price Calculator", href: "/diamond-stud-earrings-price-calculator", sub: "Natural and lab studs by carat" },
    { label: "Tennis Necklace Price Calculator", href: "/tennis-necklace-price-calculator", sub: "Cost by total carat weight" },
  ] },
  { heading: "Gemstone & Pearl Value", tag: "Gemstones", id: "gemstone-calculators", h2: "Gemstone & Pearl Value Calculators", door: "Valuing a gemstone?",
    intro: "Price sapphires, rubies, emeralds and pearl jewelry from real listings.", tools: [
    { label: "Sapphire Value Calculator", href: "/sapphire-value-calculator", sub: "Blue, pink, padparadscha; heated or not" },
    { label: "Ruby Value Calculator", href: "/ruby-value-calculator", sub: "Burma vs Mozambique, heat treatment" },
    { label: "Emerald Value Calculator", href: "/emerald-value-calculator", sub: "Colombian vs Zambian, oil level" },
    { label: "Pearl Value Calculator", href: "/pearl-value-calculator", sub: "Akoya, South Sea, Tahitian, freshwater" },
  ] },
];
export const SHAPES: { k: ShapeKey; name: string; href: string }[] = [
  { k: "round", name: "Round", href: "/round-diamond-price-calculator" },
  { k: "oval", name: "Oval", href: "/oval-diamond-price-calculator" },
  { k: "cushion", name: "Cushion", href: "/cushion-cut-diamond-price-calculator" },
  { k: "pear", name: "Pear", href: "/pear-diamond-price-calculator" },
  { k: "princess", name: "Princess", href: "/princess-cut-diamond-price-calculator" },
  { k: "emerald", name: "Emerald", href: "/emerald-cut-diamond-price-calculator" },
  { k: "radiant", name: "Radiant", href: "/radiant-cut-diamond-price-calculator" },
  { k: "asscher", name: "Asscher", href: "/asscher-cut-diamond-price-calculator" },
  { k: "marquise", name: "Marquise", href: "/marquise-diamond-price-calculator" },
  { k: "heart", name: "Heart", href: "/heart-diamond-price-calculator" },
];

