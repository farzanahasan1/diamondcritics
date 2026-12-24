// Fair price for one diamond, adjusted for its grading lab (the model's own lab effect), plus plain-language looks.
// Shared by the Diamond Comparison Tool (and usable by any page that judges a specific stone).
import { NM, LM, priceAny } from "@/lib/diamondPrice";
import type { LabModel } from "@/lib/labModel";

export type Origin = "natural" | "lab";
export type Spec = { origin: Origin; shape: string; carat: number; color: string; clarity: string; cut?: string; lab: string };

const labEffect = (m: LabModel, lab: string) => (m.effects.lab as Record<string, number>)[lab] ?? 0;
/** price factor of a grading lab against the model's base lab (natural: GIA, lab-grown: IGI) */
export const labFactor = (origin: Origin, lab: string) => origin === "lab" ? Math.exp(labEffect(LM, lab) - labEffect(LM, "IGI")) : Math.exp(labEffect(NM, lab) - labEffect(NM, "GIA"));
export const LABS: Record<Origin, string[]> = { natural: ["GIA", "IGI"], lab: ["IGI", "GIA", "GCAL"] };
const r10 = (x: number) => (x >= 10000 ? Math.round(x / 100) * 100 : Math.round(x / 10) * 10);

export function fairPrice(s: Spec) {
  const e = priceAny({ origin: s.origin, shape: s.shape, carat: s.carat, color: s.color, clarity: s.clarity, ...(s.origin === "natural" && s.cut && s.cut !== "Any" ? { cut: s.cut } : {}) });
  const f = labFactor(s.origin, LABS[s.origin].includes(s.lab) ? s.lab : LABS[s.origin][0]);
  return { low: r10(e.low * f), mid: r10(e.typical * f), high: r10(e.high * f), limited: e.confidence === "low" };
}

const STEP = ["emerald", "asscher"];
/** how clean it will look face-up (rule of thumb: step cuts show inclusions more) */
export function cleanLook(shape: string, clarity: string): { label: string; tone: "good" | "ok" | "warn" } {
  const order = ["FL", "IF", "VVS1", "VVS2", "VS1", "VS2", "SI1", "SI2"], i = order.indexOf(clarity), step = STEP.includes(shape);
  if (i <= (step ? 4 : 5)) return { label: "Clean to the eye", tone: "good" };
  if (i === (step ? 5 : 6)) return { label: "Check the photo", tone: "ok" };
  return { label: "Flaws often visible", tone: "warn" };
}
/** how white it will look in a ring */
export function colorLook(color: string): { label: string; tone: "good" | "ok" | "warn" } {
  if ("DEF".includes(color)) return { label: "Icy, colorless", tone: "good" };
  if ("GH".includes(color)) return { label: "White in any metal", tone: "good" };
  if ("IJ".includes(color)) return { label: "Faint warmth", tone: "ok" };
  return { label: "Warm tint", tone: "warn" };
}
