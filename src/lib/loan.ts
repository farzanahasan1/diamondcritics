// Fixed-rate loan math for the Engagement Ring Payment Calculator (the page tables and the tool share it).
/** monthly payment on a fixed-rate loan */
export function monthly(principal: number, aprPct: number, months: number) {
  if (principal <= 0 || months <= 0) return 0;
  const r = aprPct / 100 / 12;
  return r === 0 ? principal / months : (principal * r) / (1 - Math.pow(1 + r, -months));
}
/** the loan a monthly budget covers */
export const principalFor = (pay: number, aprPct: number, months: number) => { const r = aprPct / 100 / 12; return r === 0 ? pay * months : (pay * (1 - Math.pow(1 + r, -months))) / r; };
