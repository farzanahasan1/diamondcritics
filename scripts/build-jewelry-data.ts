// Builds the data for the stud earrings, tennis necklace and wedding band price calculators from raw jewelry exports
// (diamondcritics-data/bluenile-{earrings,necklaces,wedding-womens,wedding-mens}-<date>-raw.json).
//   npx tsx scripts/build-jewelry-data.ts <dataDir> <date>
// Writes data-private/jewelry-{studs,tennis,bands}.json (packed for the browser) and data-private/jewelry-facts.json
// (summary tables and example pieces for the pages, server only).
import fs from "node:fs";
import path from "node:path";
import { METALS, STUD_SHAPES, STUD_SETTINGS, BAND_STYLES, estimate, monoEstimate, round10, type Row, type Filter } from "../src/lib/jewelryModel";

const [dir, date] = process.argv.slice(2);
if (!dir || !date) throw new Error("usage: npx tsx scripts/build-jewelry-data.ts <dataDir> <date>");
const ROOT = path.resolve(__dirname, "..");
type P = { itemID: number; title: string; usdPrice: number; usdSalePrice?: number | null; url: string; media?: { thumb?: string }; jewel: Record<string, any> }; // eslint-disable-line @typescript-eslint/no-explicit-any
const load = (n: string): P[] => JSON.parse(fs.readFileSync(path.join(dir, `bluenile-${n}-${date}-raw.json`), "utf8"));
const IMG = "sets/Jewelry/";
const short = (t?: string) => (t ? (t.startsWith(IMG) ? "~" + t.slice(IMG.length) : t) : "");
const metalIdx = (m?: string) => { const x = (m ?? "").toLowerCase(); const i = METALS.findIndex((v) => v.toLowerCase() === x); return i >= 0 ? i : METALS.length - 1; };
// retailer and designer names stay out of our copy; the metal is shown separately
const clean = (t: string) => t.replace(/^blue nile studio\s+/i, "Studio ").replace(/\s+by\s+(james allen|zac zac posen|zac posen)\b/ig, "").replace(/\s+in\s*(14k|18k)\s+(white|yellow|rose)\s+gold/i, "").replace(/\s+in\s+platinum/i, "").replace(/\s+in\s+sterling silver/i, "").replace(/\s+/g, " ").trim();
const stones = (p: P) => (p.jewel.stones ?? []) as { quantity?: number; totalCarat?: number; shape?: string; settingTypeName?: string; color?: string; clarity?: string; stoneTypeName?: string }[];
const ctwOf = (p: P) => {
  const m = p.title.match(/\(([\d/ .]+)\s*ct\.?\s*tw/i);
  if (m) { const v = m[1].trim().split(/\s+/).reduce((a, x) => a + (x.includes("/") ? Number(x.split("/")[0]) / Number(x.split("/")[1]) : Number(x)), 0); if (v > 0) return Math.round(v * 100) / 100; }
  return Math.round(stones(p).reduce((a, s) => a + (s.totalCarat ?? 0), 0) * 100) / 100;
};
const isLab = (p: P) => (p.jewel.categoryName ?? "").startsWith("LC ") || stones(p).some((s) => /lab/i.test(s.stoneTypeName ?? ""));
const isDiamond = (p: P) => /^(EC|LC) /.test(p.jewel.categoryName ?? "") || stones(p).some((s) => /diamond/i.test(s.stoneTypeName ?? "") && !/black|yellow/i.test(s.stoneTypeName ?? ""));
const common = (p: P) => [p.jewel.ratingAvg ?? 0, p.jewel.ratingCount ?? 0, clean(p.title), p.url.replace(/^\//, ""), short(p.media?.thumb)];
const price = (p: P) => p.usdSalePrice ?? p.usdPrice;

// ── studs: two-stone diamond studs only (clusters and halos price differently) ──
const studs: Row[] = load("earrings")
  .filter((p) => p.usdPrice && /\bstuds?\b/i.test(p.title) && isDiamond(p) && stones(p).reduce((a, s) => a + (s.quantity ?? 0), 0) === 2 && ctwOf(p) > 0)
  .map((p) => {
    const s = stones(p)[0] ?? {}, sh = STUD_SHAPES.indexOf(s.shape ?? ""), set = STUD_SETTINGS.indexOf(s.settingTypeName ?? "");
    const hi = /^(D|E|F)/.test(s.color ?? "") && /VS|VVS|IF/.test(s.clarity ?? "") ? 1 : 0;
    return [price(p), ctwOf(p), isLab(p) ? 1 : 0, metalIdx(p.jewel.metal?.type), sh >= 0 ? sh : STUD_SHAPES.length - 1, set >= 0 ? set : 2, hi, ...common(p)];
  });

// ── tennis necklaces ──
const tennis: Row[] = load("necklaces")
  .filter((p) => p.usdPrice && /tennis|riviera|line necklace|graduated diamond necklace/i.test(p.title) && !/pendant|circle|\bbar\b|drop|station|heart/i.test(p.title) && isDiamond(p) && ctwOf(p) > 0)
  .map((p) => { const len = Number((p.title.match(/(\d{2})\s*(?:"|”|in\b|inch)/) ?? [])[1] ?? (p.jewel.length ?? "").replace(/[^\d.]/g, "")) || 0;
    return [price(p), ctwOf(p), isLab(p) ? 1 : 0, metalIdx(p.jewel.metal?.type), len, stones(p).reduce((a, s) => a + (s.quantity ?? 0), 0), ...common(p)]; });

// ── wedding bands: women's and men's ──
const styleOf = (t: string, hasStones: boolean) => /eternity/i.test(t) ? 2 : /anniversary/i.test(t) ? 3 : /curved|contour|chevron|v-shape|nested/i.test(t) ? 4 : hasStones ? 1 : 0;
const seen = new Set<number>();
const bands: Row[] = [...load("wedding-womens").map((p) => [p, 0] as const), ...load("wedding-mens").map((p) => [p, 1] as const)]
  .filter(([p]) => p.usdPrice && !seen.has(p.itemID) && (seen.add(p.itemID), true))
  .map(([p, men]) => { const w = Number((p.jewel.width ?? "").replace(/[^\d.]/g, "")) || 0, st = stones(p).filter((s) => !/sapphire|ruby|emerald/i.test(s.stoneTypeName ?? ""));
    return [price(p), (p.jewel.categoryName ?? "").startsWith("Men") ? 1 : men, styleOf(p.title, st.length > 0), metalIdx(p.jewel.metal?.type), w, st.length ? ctwOf(p) : 0, isLab(p) ? 1 : 0, ...common(p)]; });

const out = (n: string, rows: Row[]) => { fs.writeFileSync(path.join(ROOT, "data-private", `jewelry-${n}.json`), JSON.stringify({ date, rows })); return rows.length; };
console.log(`studs ${out("studs", studs)}, tennis ${out("tennis", tennis)}, bands ${out("bands", bands)}`);

// ── page tables (same estimator as the calculators) ──
const F = (name: string, ok: (r: Row) => boolean): Filter => ({ name, ok });
const grid = (lo: number, hi: number, step: number) => { const g: number[] = []; for (let x = lo; x <= hi + 1e-9; x = Math.round((x + step) * 100) / 100) g.push(x); return g; };
const SG = grid(0.1, 5, 0.05), TG = grid(0.5, 30, 0.25), WG = grid(1, 10, 0.5);
const studAt = (ct: number, lab: number, extra: Filter[] = []) => monoEstimate(studs, 1, ct, extra, SG, { hard: [F("type", (r) => r[2] === lab)] });
const tenAt = (ct: number, lab: number) => monoEstimate(tennis, 1, ct, [], TG, { scale: 0.3, minN: 2, hard: [F("type", (r) => r[2] === lab)] });
const plainAt = (w: number, metal: number, men?: number) => monoEstimate(bands, 4, w, men === undefined ? [] : [F("men", (r) => r[1] === men)], WG, { log: false, scale: 0.6, minN: 3, hard: [F("style", (r) => r[2] === 0), F("metal", (r) => r[3] === metal)] });
const eternAt = (ct: number, metal: number, lab = 0) => monoEstimate(bands, 5, ct, [], grid(0.25, 10, 0.25), { scale: 0.25, minN: 2, hard: [F("style", (r) => r[2] === 2), F("metal", (r) => r[3] === metal), F("lab", (r) => r[6] === lab)] });
const pick = (e: ReturnType<typeof estimate>) => (e ? { p25: round10(e.p25), p50: round10(e.p50), p75: round10(e.p75), n: e.n, relaxed: e.relaxed, top: e.near.slice(0, 1).map((r) => ({ price: r[0], name: r[r.length - 3], path: r[r.length - 2], img: r[r.length - 1] }))[0] ?? null } : null);
const med = (a: number[]) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
// most-reviewed pieces with a photo, one per design (the same design comes in several metals)
const best = (rows: Row[], ok: (r: Row) => boolean, n = 4) => {
  const seenName = new Set<string>();
  return rows.filter((r) => ok(r) && Number(r[r.length - 4]) >= 5 && r[r.length - 1]).sort((a, b) => Number(b[b.length - 4]) - Number(a[a.length - 4]) || Number(a[0]) - Number(b[0]))
    .filter((r) => { const k = String(r[r.length - 3]).replace(/\s*\(.*\)$/, ""); if (seenName.has(k)) return false; seenName.add(k); return true; }).slice(0, n)
    .map((r) => ({ price: r[0], name: r[r.length - 3], path: r[r.length - 2], img: r[r.length - 1], rating: r[r.length - 5], reviews: r[r.length - 4] }));
};

const facts = {
  date,
  counts: { studs: studs.length, studsLab: studs.filter((r) => r[2] === 1).length, tennis: tennis.length, tennisLab: tennis.filter((r) => r[2] === 1).length, bands: bands.length, bandsMen: bands.filter((r) => r[1] === 1).length },
  studs: { natural: [0.25, 0.5, 0.75, 1, 1.5, 2, 3].map((ct) => ({ ct, e: pick(studAt(ct, 0)) })), lab: [0.5, 1, 1.5, 2, 3, 4].map((ct) => ({ ct, e: pick(studAt(ct, 1)) })),
    bezel: pick(studAt(1, 0, [F("setting", (r) => r[5] === 1)])), prong: pick(studAt(1, 0, [F("setting", (r) => r[5] === 0)])),
    platinum: pick(studAt(1, 0, [F("metal", (r) => r[3] === 3)])), gold: pick(studAt(1, 0, [F("metal", (r) => r[3] === 0 || r[3] === 1)])),
    best: best(studs, () => true) },
  tennis: { natural: [2, 3, 5, 7, 10, 15].map((ct) => ({ ct, e: pick(tenAt(ct, 0)) })), lab: [2, 3, 5, 7, 10, 15, 20].map((ct) => ({ ct, e: pick(tenAt(ct, 1)) })),
    medianStones: med(tennis.map((r) => Number(r[5])).filter((x) => x > 0)), best: best(tennis, () => true) },
  bands: { plain: [2, 3, 4, 5, 6, 8].map((w) => ({ w, m14w: pick(plainAt(w, 0)), m14y: pick(plainAt(w, 1)), m18y: pick(plainAt(w, 5)), plat: pick(plainAt(w, 3)) })),
    eternity: [0.5, 1, 1.5, 2, 3].map((ct) => ({ ct, w14: pick(eternAt(ct, 0)), plat: pick(eternAt(ct, 3)), lab14: pick(eternAt(ct, 0, 1)) })),
    menPlain: pick(plainAt(6, 0, 1)), womenPlain: pick(plainAt(2, 0, 0)),
    tungsten: med(bands.filter((r) => r[3] === 9).map((r) => Number(r[0]))), tantalum: med(bands.filter((r) => r[3] === 8).map((r) => Number(r[0]))),
    styleMedian: BAND_STYLES.map((s, i) => ({ s, n: bands.filter((r) => r[2] === i).length, median: med(bands.filter((r) => r[2] === i).map((r) => Number(r[0]))) })),
    best: best(bands, () => true), bestMen: best(bands, (r) => r[1] === 1) },
};
fs.writeFileSync(path.join(ROOT, "data-private", "jewelry-facts.json"), JSON.stringify(facts, null, 1));
console.log("facts written", JSON.stringify(facts.studs.natural.map((x) => [x.ct, x.e?.p50])), JSON.stringify(facts.tennis.lab.map((x) => [x.ct, x.e?.p50])), JSON.stringify(facts.bands.plain.map((x) => [x.w, x.m14w?.p50, x.plat?.p50])));
