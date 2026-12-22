// Builds the ring-setting data for the Engagement Ring Cost Calculator from a raw settings export
// (diamondcritics-data/bluenile-engagement-ring-settings-<date>-raw.json).
//   node scripts/build-ring-settings.mjs <raw.json>
// Writes:
//   data-private/ring-settings.json — every design with its metals, prices, photos and links (packed for the browser by pack-data.mjs)
//   data-private/ring-facts.json    — summary numbers and a few example rings for the page text (server only)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = process.argv[2];
if (!src) throw new Error("usage: node scripts/build-ring-settings.mjs <raw.json>");
const raw = JSON.parse(fs.readFileSync(src, "utf8"));
const date = (src.match(/(\d{4}-\d{2}-\d{2})/) ?? [])[1];
if (!date) throw new Error("file name needs the collection date (YYYY-MM-DD)");

export const METALS = ["14K White Gold", "14K Yellow Gold", "14K Rose Gold", "Platinum", "18K White Gold", "18K Yellow Gold"];
export const STYLES = ["Solitaire", "Pavé", "Side Stone", "Halo", "Three Stone", "Vintage", "Designer", "Men's"];
const STYLE_OF = { "Solitaire DYO ER": 0, "Pave DYO ER": 1, "Sidestones DYO ER": 2, "Halo DYO ER": 3, "Three Stone DYO ER": 4, "Vintage DYO ER": 5, "Designer DYO ER": 6, "Men’s DYO ER": 7, "Custom": 6 };
// center shapes, same keys as the price models
export const SHAPES = ["round", "oval", "cushion", "emerald", "pear", "princess", "radiant", "asscher", "marquise", "heart"];
const SHAPE_OF = { Round: "round", Oval: "oval", Cushion: "cushion", "Cushion Modified": "cushion", Emerald: "emerald", Pear: "pear", Princess: "princess", Radiant: "radiant", "Square Radiant": "radiant", Asscher: "asscher", Marquise: "marquise", Heart: "heart" };
const IMG_PREFIX = "sets/Jewelry/Photoshoot/Bluenile/";

// retailer and designer names stay out of our copy
const designName = (t) => t.replace(/^blue nile studio\s+/i, "Studio ").replace(/\s+by\s+(james allen|zac zac posen|zac posen)\b/ig, "").replace(/\s+in\s+(14k|18k)\s+(white|yellow|rose)\s+gold/i, "").replace(/\s+in\s+platinum/i, "").replace(/\s+/g, " ").trim();
const short = (p) => (p.startsWith(IMG_PREFIX) ? "~" + p.slice(IMG_PREFIX.length) : p);

const designs = new Map();
let skipped = 0;
for (const p of raw) {
  const j = p.jewel ?? {};
  const metal = METALS.indexOf(j.metal?.type);
  const style = STYLE_OF[j.categoryName];
  if (metal < 0 || style === undefined || !p.usdPrice || !p.url) { skipped++; continue; }
  const shapes = new Set(), ct = [];
  for (const r of j.stoneRange ?? []) { const s = SHAPE_OF[r.shape]; if (s) { shapes.add(s); ct.push(r.minCarat, r.maxCarat); } }
  if (!shapes.size) { skipped++; continue; }
  const media = (j.allMedia ?? [])[0]?.brio?.[0];
  const gallery = media ? Object.values(media).find((v) => v && typeof v === "object" && v.image)?.image?.gallery ?? [] : [];
  const imgs = (gallery.length ? gallery : [p.media?.thumb]).filter(Boolean).slice(0, 2).map(short);
  // the same ring with lab-grown accent diamonds, when offered
  const labQ = (j.groups?.quality ?? []).find((q) => /lab/i.test(q.stoneTypeQualityName ?? q.name ?? ""));
  const key = j.modelSku || p.sku;
  if (!designs.has(key)) {
    designs.set(key, { name: designName(p.title), style, shapes, min: Math.min(...ct), max: Math.max(...ct), rating: j.ratingAvg ?? 0, reviews: j.ratingCount ?? 0, side: (j.stones ?? []).filter((s) => !s.isCenterStone).reduce((a, s) => a + (s.totalCarat ?? 0), 0), v: [] });
  }
  const d = designs.get(key);
  for (const s of shapes) d.shapes.add(s);
  d.min = Math.min(d.min, ...ct); d.max = Math.max(d.max, ...ct);
  d.reviews = Math.max(d.reviews, j.ratingCount ?? 0); if (j.ratingAvg) d.rating = j.ratingAvg;
  if (d.v.some((x) => x[0] === metal)) continue; // one entry per metal
  d.v.push([metal, p.itemID, p.usdSalePrice ?? p.usdPrice, labQ?.price && labQ.price < p.usdPrice ? labQ.price : 0,
    p.url.replace(/^\/?engagement-rings\//, ""), ...imgs]);
}
const list = [...designs.values()].map((d) => {
  d.v.sort((a, b) => a[0] - b[0]);
  const mask = SHAPES.reduce((m, s, i) => (d.shapes.has(s) ? m | (1 << i) : m), 0);
  return [d.name, d.style, mask, +d.min.toFixed(2), +d.max.toFixed(2), d.rating, d.reviews, +d.side.toFixed(2), d.v];
}).sort((a, b) => b[6] - a[6]);

const items = list.reduce((a, d) => a + d[8].length, 0);
const out = { v: 1, date, items, metals: METALS, styles: STYLES, shapes: SHAPES, img: "https://ion.bluenile.com/sets/Jewelry/Photoshoot/Bluenile/", d: list };
fs.writeFileSync(path.join(ROOT, "data-private/ring-settings.json"), JSON.stringify(out));

// ── summary for the page text ──
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; };
const all = list.flatMap((d) => d[8].map((v) => ({ d, v, price: v[2] })));
const prices = all.map((x) => x.price);
const byStyle = STYLES.map((name, si) => {
  const rows = all.filter((x) => x.d[1] === si);
  return { name, designs: list.filter((d) => d[1] === si).length, items: rows.length, min: Math.min(...rows.map((x) => x.price)), median: med(rows.map((x) => x.price)), max: Math.max(...rows.map((x) => x.price)),
    byMetal: METALS.slice(0, 4).map((m, mi) => med(rows.filter((x) => x.v[0] === mi).map((x) => x.price))) };
});
const byMetal = METALS.map((name, mi) => { const r = all.filter((x) => x.v[0] === mi).map((x) => x.price); return { name, items: r.length, median: med(r) }; });
// same design, platinum vs 14K white
const plat = list.map((d) => { const w = d[8].find((v) => v[0] === 0), p = d[8].find((v) => v[0] === 3); return w && p ? p[2] / w[2] - 1 : null; }).filter((x) => x !== null);
const goldSame = list.filter((d) => { const g = d[8].filter((v) => v[0] < 3).map((v) => v[2]); return g.length === 3 && new Set(g).size === 1; }).length;
const goldAll3 = list.filter((d) => d[8].filter((v) => v[0] < 3).length === 3).length;
const labSave = all.filter((x) => x.v[3] > 0).map((x) => x.price - x.v[3]);
const labSavePct = all.filter((x) => x.v[3] > 0).map((x) => 1 - x.v[3] / x.price);
const fit = Object.fromEntries(SHAPES.map((s, i) => [s, list.filter((d) => d[2] & (1 << i)).length]));
const pick = (d, metal = 0) => { const v = d[8].find((x) => x[0] === metal) ?? d[8][0]; return { name: d[0], style: STYLES[d[1]], metal: METALS[v[0]], price: v[2], rating: d[5], reviews: d[6], url: v[4], img: v[5] ?? null }; };
const topReviewed = list.slice(0, 12).map((d) => pick(d));
const cheapestByStyle = STYLES.map((_, si) => { const r = all.filter((x) => x.d[1] === si).sort((a, b) => a.price - b.price)[0]; return r ? pick(r.d, r.v[0]) : null; });
const bestByStyle = STYLES.map((_, si) => { const d = list.filter((x) => x[1] === si && x[6] >= 20).sort((a, b) => b[5] - a[5] || b[6] - a[6])[0] ?? list.find((x) => x[1] === si); return d ? pick(d) : null; });
const facts = {
  date, designs: list.length, items, skipped,
  price: { min: Math.min(...prices), p10: q(prices, 0.1), p25: q(prices, 0.25), median: med(prices), p75: q(prices, 0.75), p90: q(prices, 0.9), max: Math.max(...prices) },
  byStyle, byMetal, fit,
  platinumPremium: { designs: plat.length, median: med(plat), min: Math.min(...plat), max: Math.max(...plat) },
  goldSamePrice: { same: goldSame, of: goldAll3 },
  labAccents: { items: labSave.length, medianSave: med(labSave), medianPct: med(labSavePct) },
  under1500: all.filter((x) => x.price < 1500).length, under1000: all.filter((x) => x.price <= 1000).length,
  topReviewed, cheapestByStyle, bestByStyle,
};
fs.writeFileSync(path.join(ROOT, "data-private/ring-facts.json"), JSON.stringify(facts, null, 1));
const kb = (f) => (fs.statSync(path.join(ROOT, "data-private", f)).size / 1024).toFixed(0) + " KB";
console.log(`ring settings: ${list.length} designs, ${items} rings (${skipped} skipped) → ring-settings.json ${kb("ring-settings.json")}, ring-facts.json ${kb("ring-facts.json")}`);
