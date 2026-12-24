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

/** the three ring tools: ring size, diamond size on hand, price checker */
async function ringTools() {
  const svg = (w, h, body) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)).png().toBuffer();
  // ring size: concentric true-ratio circles (US 4 to 10) with labels
  const sizes = [3, 6, 9, 12], dia = (s) => 11.63 + 0.8128 * s, K = 20;
  // labels fan out around the top-right so they never touch
  const rings = await svg(520, 520, sizes.map((s, i) => { const r = (dia(s) * K) / 2, t = (-80 + i * 22) * Math.PI / 180; return `<circle cx="260" cy="260" r="${r}" fill="none" stroke="${i % 2 ? GOLD : INK}" stroke-width="3"/><text x="${260 + Math.cos(t) * (r + 18)}" y="${268 + Math.sin(t) * (r + 18)}" text-anchor="middle" font-family="Helvetica Neue" font-size="24" fill="${i % 2 ? GOLD : INK}">${s}</text>`; }).join(""));
  await card("ring-size-chart", { kicker: `RING SIZE FINDER · ${MONTH}`, title: "Ring Size Chart & Finder", sub: "True size on your screen. US, UK, EU and mm", foot: "DIAMONDCRITICS.COM",
    images: [{ input: rings, left: W - 110 - 520, top: (H - 520) / 2 }] });
  // size on hand: the same round photo at 0.5, 1, 2 and 3 carats, sized by the cube root of weight
  // 2 × 2 grid on the right, each stone sized by the cube root of its weight
  const cts = [0.5, 1, 2, 3], base = 165, cell = Math.round(base * Math.cbrt(3)) + 30, gx = W - 110 - 2 * cell, gy = (H - 2 * (cell + 40)) / 2;
  const layers = [];
  for (let i = 0; i < cts.length; i++) {
    const sz = Math.round(base * Math.cbrt(cts[i])), cx = gx + (i % 2) * cell + cell / 2, by = gy + Math.floor(i / 2) * (cell + 40) + cell;
    layers.push({ input: await photo("round", sz), left: Math.round(cx - sz / 2), top: Math.round(by - sz) });
    layers.push({ input: await sans(`${cts[i]} ct`, 26, INK, 0, "Medium"), left: Math.round(cx - 30), top: Math.round(by + 8) });
  }
  await card("diamond-size-on-hand", { kicker: `CARAT SIZE ON HAND · ${MONTH}`, title: "Diamond Size on Hand", sub: "Any carat, true to scale on your finger", foot: "DIAMONDCRITICS.COM", images: layers });
  // price checker: a diamond photo above a verdict gauge
  const gauge = await svg(520, 120, `<defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#1f7a4d"/><stop offset="0.45" stop-color="#e6d7b4"/><stop offset="0.8" stop-color="#c25b1f"/><stop offset="1" stop-color="#b3261e"/></linearGradient></defs>
    <rect x="10" y="50" width="500" height="18" rx="9" fill="url(#g)"/><circle cx="190" cy="59" r="20" fill="#1f7a4d" stroke="#fff" stroke-width="6"/>
    <text x="10" y="110" font-family="Helvetica Neue" font-size="22" fill="#1f7a4d">GREAT DEAL</text><text x="510" y="110" text-anchor="end" font-family="Helvetica Neue" font-size="22" fill="#b3261e">OVERPRICED</text>`);
  await card("diamond-price-checker", { kicker: `IS THIS A GOOD PRICE? · ${MONTH}`, title: "Diamond Price Checker", sub: "Enter the quote. Get a verdict in seconds", foot: "DIAMONDCRITICS.COM",
    images: [{ input: await photo("round", 340), left: W - 110 - 430, top: 200 }, { input: gauge, left: W - 110 - 520, top: 590 }] });
}

/** diamond comparison tool + engagement ring payment calculator */
async function buyTools() {
  const svg = (w, h, body) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)).png().toBuffer();
  // comparison: two diamonds side by side with A / B labels and a "best value" tag on B
  const a = await photo("round", 210), b = await photo("oval", 250);
  const tags = await svg(490, 80, `<text x="105" y="40" text-anchor="middle" font-family="Helvetica Neue" font-size="40" font-weight="bold" fill="${INK}">A</text><text x="365" y="40" text-anchor="middle" font-family="Helvetica Neue" font-size="40" font-weight="bold" fill="${INK}">B</text>`);
  const best = await svg(240, 50, `<rect width="240" height="50" rx="25" fill="#e9d3a6"/><text x="120" y="33" text-anchor="middle" font-family="Helvetica Neue" font-size="22" font-weight="bold" fill="#5a4410">BEST VALUE</text>`);
  await card("diamond-comparison-tool", { kicker: `COMPARE DIAMONDS · ${MONTH}`, title: "Diamond Comparison Tool", sub: "Side by side: fair price, real size, best value", foot: "DIAMONDCRITICS.COM",
    images: [{ input: tags, left: W - 110 - 490, top: 300 }, { input: a, left: W - 110 - 490, top: 380 }, { input: b, left: W - 110 - 250, top: 360 }, { input: best, left: W - 110 - 245, top: 640 }] });
  // payment: a monthly payment figure over a diamond photo
  const big = await sharp({ text: { text: `<span foreground="${INK}">$542</span>`, font: "IvyPresto Headline Light 150", fontfile: IVY, rgba: true, dpi: 72 } }).png().toBuffer();
  const mo = await sans("PER MONTH · 12 MONTHS · 0% APR", 22, GOLD, 3000);
  await card("engagement-ring-payment-calculator", { kicker: `RING FINANCING · ${MONTH}`, title: "Engagement Ring Payment Calculator", sub: "Monthly cost for any ring, rate and term", foot: "DIAMONDCRITICS.COM",
    images: [{ input: await photo("round", 280), left: W - 110 - 400, top: 210 }, { input: big, left: W - 110 - 430, top: 520 }, { input: mo, left: W - 110 - 430, top: 700 }] });
}

/** stud earrings, tennis necklace, wedding band calculators */
async function jewelryTools() {
  const svg = (w, h, body) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)).png().toBuffer();
  // studs: a matching pair
  const st = await photo("round", 230);
  await card("diamond-stud-earrings-price-calculator", { kicker: `DIAMOND STUDS · ${MONTH}`, title: "Diamond Stud Earrings Price Calculator", sub: "Natural and lab-grown studs by carat weight", foot: "DIAMONDCRITICS.COM",
    images: [{ input: st, left: W - 110 - 500, top: 380 }, { input: st, left: W - 110 - 230, top: 380 }] });
  // tennis: a gentle arc of small diamonds
  const small = await photo("round", 70), arc = [];
  for (let i = 0; i < 9; i++) { const t = (i / 8) * Math.PI; arc.push({ input: small, left: Math.round(W - 110 - 470 + 200 - Math.cos(t) * 200), top: Math.round(330 + Math.sin(t) * 210) }); }
  await card("tennis-necklace-price-calculator", { kicker: `TENNIS NECKLACES · ${MONTH}`, title: "Tennis Necklace Price Calculator", sub: "Natural and lab-grown, by carat weight", foot: "DIAMONDCRITICS.COM", images: arc });
  // wedding band: two drawn bands, gold and platinum
  const ring = (c1, c2, w) => `<ellipse cx="0" cy="0" rx="150" ry="150" fill="none" stroke="url(#${c1})" stroke-width="${w}"/>`;
  const bands = await svg(520, 420, `<defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#fff3c9"/><stop offset="0.5" stop-color="#e2b552"/><stop offset="1" stop-color="#9a6a12"/></linearGradient>
    <linearGradient id="p" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="0.5" stop-color="#cfd5db"/><stop offset="1" stop-color="#7f8892"/></linearGradient></defs>
    <g transform="translate(190 210)">${ring("g", "g", 30)}</g><g transform="translate(330 210)">${ring("p", "p", 22)}</g>`);
  await card("wedding-band-price-calculator", { kicker: `WEDDING BANDS · ${MONTH}`, title: "Wedding Band Price Calculator", sub: "Women's and men's bands by style and metal", foot: "DIAMONDCRITICS.COM",
    images: [{ input: bands, left: W - 110 - 520, top: (H - 420) / 2 }] });
}

const only = process.argv[2];
if (only === "jewelry") await jewelryTools();
if (only === "buy") await buyTools();
if (only === "tools") await ringTools();
if (only === "ring") await ringCost();
if (!only || only === "hub") await hub();
if (!only) await ringCost();
if (!only) await ringTools();
if (!only) await buyTools();
if (!only) await jewelryTools();
if (!only || only === "shapes") for (const o of ["natural", "lab-grown"]) for (const sh of Object.keys(FILE)) await shapePage(o, sh);
