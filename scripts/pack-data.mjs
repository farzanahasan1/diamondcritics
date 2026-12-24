// Packs the calculators' stone data for the browser (runs before every build: "prebuild" / "predev").
//
// The raw files live in data-private/ (never served). For each file the calculators load, this writes
//   public/d/<random>.bin   — the JSON, compressed (deflate-raw) and scrambled with a per-file key
//   src/data/data-pack.json — which .bin holds which file, and its key (bundled into the calculators' code)
// File names are random on every build, so old links stop working after each deploy. The worker (worker.ts)
// refuses /d/* requests that don't come from our own pages. Unpacking: src/lib/packedData.ts.
//   node scripts/pack-data.mjs
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import zlib from "node:zlib";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "data-private");
const OUT = path.join(ROOT, "public/d");
const MANIFEST = path.join(ROOT, "src/data/data-pack.json");
// only what the browser calculators load (rapi-prices.json and anything else stays private)
const BROWSER = /^((natural-stones|lab-stones|natural-details|colored-stones)-[a-z-]+|natural-detail-model|calc-stones|sapphire-stones|ruby-stones|emerald-stones|pearl-pieces|ring-settings|jewelry-studs|jewelry-tennis|jewelry-bands)\.json$/;

/** XOR with a xorshift32 key stream, 4 bytes per step. Same function as src/lib/packedData.ts (it undoes itself). */
export function scramble(bytes, key) {
  let s = key >>> 0 || 0x9e3779b9;
  for (let i = 0; i < bytes.length; i += 4) {
    s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    bytes[i] ^= s & 255;
    if (i + 1 < bytes.length) bytes[i + 1] ^= (s >>> 8) & 255;
    if (i + 2 < bytes.length) bytes[i + 2] ^= (s >>> 16) & 255;
    if (i + 3 < bytes.length) bytes[i + 3] ^= s >>> 24;
  }
  return bytes;
}

export function pack(json, key) {
  return scramble(new Uint8Array(zlib.deflateRawSync(Buffer.from(json, "utf8"), { level: 9 })), key);
}

function main() {
  if (!fs.existsSync(SRC)) throw new Error(`missing ${SRC}`);
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  const salt = crypto.randomBytes(16).toString("hex");
  const files = {};
  let raw = 0, packed = 0;
  for (const f of fs.readdirSync(SRC).sort()) {
    if (!BROWSER.test(f)) continue;
    const json = JSON.stringify(JSON.parse(fs.readFileSync(path.join(SRC, f), "utf8"))); // also proves it parses
    const key = crypto.randomBytes(4).readUInt32LE(0) || 1;
    const name = crypto.createHash("sha256").update(salt + f).digest("hex").slice(0, 24) + ".bin";
    const bin = pack(json, key);
    fs.writeFileSync(path.join(OUT, name), bin);
    files[f.replace(/\.json$/, "")] = [name, key];
    raw += json.length; packed += bin.length;
  }
  if (!Object.keys(files).length) throw new Error("no data files packed");
  fs.writeFileSync(MANIFEST, JSON.stringify({ v: 1, f: files }));
  console.log(`pack-data: ${Object.keys(files).length} files, ${(raw / 1048576).toFixed(1)} MB → ${(packed / 1048576).toFixed(1)} MB in public/d`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
