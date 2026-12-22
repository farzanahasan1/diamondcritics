// Feature + OG images (1500x1000 JPG) for /diamond-prices and its 20 shape price pages.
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

const only = process.argv[2];
if (!only || only === "hub") await hub();
if (!only || only === "shapes") for (const o of ["natural", "lab-grown"]) for (const sh of Object.keys(FILE)) await shapePage(o, sh);
