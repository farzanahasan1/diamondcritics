// Feature + OG images (1500x1000 JPG) for /diamond-prices, its 20 shape price pages and the engagement ring cost calculator.
// Minimal: warm white, IvyPresto Headline Light headline, thin gold rule, the real shape photo. Run locally, commit output.
//   node scripts/make-price-images.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const IVY = `${process.env.HOME}/Library/Fonts/ivy-presto-headline-light.otf`; // upright Light (the "display-light" file is italic)
if (!fs.existsSync(IVY)) throw new Error(`IvyPresto Headline Light not found at ${IVY}`);
const W = 1500, H = 1000, BG = "#f6f4ef", INK = "#141414", GOLD = "#a8842c";
const FILE = { round: "round-cut", oval: "oval-cut", cushion: "cushion-cut", emerald: "emerald-cut", pear: "pear-shaped", princess: "princess-cut", radiant: "radiant-cut", asscher: "asscher-cut", marquise: "marquise-cut", heart: "heart-shaped" };
const NAME = { round: "Round", oval: "Oval", cushion: "Cushion Cut", emerald: "Emerald Cut", pear: "Pear", princess: "Princess Cut", radiant: "Radiant Cut", asscher: "Asscher Cut", marquise: "Marquise", heart: "Heart Shaped" };
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const MONTH = new Date().toLocaleString("en-US", { month: "long", year: "numeric" }).toUpperCase();

const ivy = (t, size, width) => sharp({ text: { text: `<span foreground="${INK}">${esc(t)}</span>`, font: `IvyPresto Headline Light ${size}`, fontfile: IVY, width, rgba: true, dpi: 72, spacing: -Math.round(size * 0.18) } }).png().toBuffer();
const sans = (t, size, color, spacing = 0, weight = "Medium") => sharp({ text: { text: `<span foreground="${color}" letter_spacing="${spacing}">${esc(t)}</span>`, font: `Helvetica Neue ${weight} ${size}`, rgba: true, dpi: 72 } }).png().toBuffer();
const photo = (shape, size) => sharp(path.join(ROOT, "public/images/shapes", `${FILE[shape]}-diamond.jpg`)).resize(size, size).toBuffer();
const rule = (w) => sharp({ create: { width: w, height: 3, channels: 4, background: GOLD } }).png().toBuffer();

async function save(name, layers) {
  const out = path.join(ROOT, "public/images", `${name}.jpg`), og = path.join(ROOT, "public/images/og", `${name}.jpg`);
  await sharp({ create: { width: W, height: H, channels: 3, background: BG } }).composite(layers).jpeg({ quality: 84, mozjpeg: true }).toFile(out);
  fs.copyFileSync(out, og);
  console.log(name, Math.round(fs.statSync(out).size / 1024) + "KB");
}

/** text column on the left, photo block on the right */
async function card(name, { kicker, title, sub, foot, images }) {
  const L = 110, TW = 720;
  const k = await sans(kicker, 24, GOLD, 4000);
  const t = await ivy(title, 104, TW);
  const tMeta = await sharp(t).metadata();
  const r = await rule(120);
  const s = await sans(sub, 34, "#444", 0, "Light");
  const f = await sans(foot, 24, "#888", 2500);
  const top = Math.round((H - (tMeta.height + 300)) / 2);
  await save(name, [
    { input: k, left: L, top },
    { input: t, left: L, top: top + 60 },
    { input: r, left: L, top: top + 60 + tMeta.height + 40 },
    { input: s, left: L, top: top + 60 + tMeta.height + 80 },
    { input: f, left: L, top: H - 110 },
    ...images,
  ]);
}

async function hub() {
  const S = 170, G = 16, order = ["round", "oval", "cushion", "emerald", "pear", "princess"];
  const x0 = W - 110 - (2 * S + G), y0 = (H - (3 * S + 2 * G)) / 2;
  const tiles = await Promise.all(order.map((sh) => photo(sh, S)));
  await card("diamond-prices", { kicker: `DIAMOND PRICES · ${MONTH}`, title: "Diamond Prices Today", sub: "Fair prices for 10 shapes, natural and lab-grown", foot: "DIAMONDCRITICS.COM",
    images: tiles.map((input, i) => ({ input, left: Math.round(x0 + (i % 2) * (S + G)), top: Math.round(y0 + Math.floor(i / 2) * (S + G)) })) });
}

async function shapePage(origin, shape) {
  const S = 520, ol = origin === "natural" ? "Natural" : "Lab Grown";
  await card(`diamond-prices-${origin}-${shape}`, { kicker: `${ol.toUpperCase()} · ${MONTH}`, title: `${ol} ${NAME[shape]} Diamond Prices`, sub: "Fair price, best deals and every carat", foot: "DIAMONDCRITICS.COM",
    images: [{ input: await photo(shape, S), left: W - 110 - S, top: (H - S) / 2 }] });
}

/** the engagement ring cost calculator: a diamond photo and three drawn gems (sapphire, ruby, emerald) */
async function ringCost() {
  const S = 380, g = 150, gap = 40;
  const gemSvg = (light, dark) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${g}" height="${g}" viewBox="-50 -50 100 100">
    <defs><radialGradient id="a" cx="0.36" cy="0.3" r="0.85"><stop offset="0" stop-color="#fff" stop-opacity="0.95"/><stop offset="0.3" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></radialGradient></defs>
    <ellipse cx="0" cy="0" rx="34" ry="44" fill="url(#a)" stroke="${dark}" stroke-width="1"/>
    <ellipse cx="0" cy="0" rx="18" ry="23" fill="none" stroke="#fff" stroke-opacity="0.55" stroke-width="0.8"/>
    ${[0, 45, 90, 135].map((d) => { const r = (d * Math.PI) / 180; return `<line x1="${-Math.cos(r) * 33}" y1="${-Math.sin(r) * 43}" x2="${Math.cos(r) * 33}" y2="${Math.sin(r) * 43}" stroke="#fff" stroke-opacity="0.35" stroke-width="0.6"/>`; }).join("")}
  </svg>`);
  const gems = await Promise.all([["#5f8ff0", "#122e86"], ["#ff6b7f", "#8a0a20"], ["#5fd39b", "#0a5c37"]].map(([l, d]) => sharp(gemSvg(l, d)).png().toBuffer()));
  const x = W - 110 - S, y = (H - (S + gap + g)) / 2;
  const gx = x + (S - (3 * g + 2 * 20)) / 2;
  await card("engagement-ring-cost-calculator", { kicker: `ENGAGEMENT RING COST · ${MONTH}`, title: "Engagement Ring Cost Calculator", sub: "Real settings and any center stone, priced live", foot: "DIAMONDCRITICS.COM",
    images: [{ input: await photo("round", S), left: x, top: Math.round(y) }, ...gems.map((input, i) => ({ input, left: Math.round(gx + i * (g + 20)), top: Math.round(y + S + gap) }))] });
}

const only = process.argv[2];
if (only === "ring") await ringCost();
if (!only || only === "hub") await hub();
if (!only) await ringCost();
if (!only || only === "shapes") for (const o of ["natural", "lab-grown"]) for (const sh of Object.keys(FILE)) await shapePage(o, sh);
