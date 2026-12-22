// Server only (pages, at build time). The colored model keeps only counts in its facts (the calculator uses them for
// its menus); the stone lists — cheapest, priciest and per-size examples — live in data-private/colored-facts.json,
// written by scripts/build-colored-model.mjs, so they never ship in the calculators' code.
// Imported, not read from disk: the Cloudflare worker has no data-private folder at request time.
import coloredLists from "../../data-private/colored-facts.json";
import type { ColoredModel, ColorKey, KindFacts } from "@/lib/coloredModel";

type Lists = Record<string, Partial<Record<"Natural" | "Lab", Pick<KindFacts, "cheapest" | "priciest" | "examples">>>>;
const lists = coloredLists as unknown as Lists;

/** A color's facts with its stone lists added back (a missing lists file fails the build). */
export function fullFacts(m: ColoredModel, color: ColorKey, kind: "Natural" | "Lab"): KindFacts {
  return { ...m.facts[color][kind], ...(lists[color]?.[kind] ?? {}) };
}
