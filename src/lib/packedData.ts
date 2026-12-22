// Loads the calculators' stone data. The raw files live in data-private/ and are never served; scripts/pack-data.mjs
// packs each one (compressed + scrambled, random file name per build) into public/d/, and lists it in data-pack.json.
// The worker only serves /d/* to requests from our own pages.
import PACK from "@/data/data-pack.json";

const FILES = (PACK as unknown as { f: Record<string, [string, number]> }).f;

/** XOR with a xorshift32 key stream, 4 bytes per step. Same function as scripts/pack-data.mjs (it undoes itself). */
export function scramble(bytes: Uint8Array, key: number): Uint8Array {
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

/** Undo pack(): unscramble, then inflate (deflate-raw) and parse. */
export async function unpack<T>(bin: Uint8Array, key: number): Promise<T> {
  if (typeof DecompressionStream === "undefined") throw new Error("this browser can't unpack data");
  const plain = scramble(bin, key);
  const stream = new Blob([plain as BlobPart]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return JSON.parse(await new Response(stream).text()) as T;
}

const cache = new Map<string, Promise<unknown>>();

/** A packed data file by its original name without ".json", e.g. "natural-stones-round". Cached; a failed load can retry.
 *  Typed like fetch().json() (any) so each calculator keeps its own row types. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function loadData<T = any>(name: string): Promise<T> {
  let p = cache.get(name) as Promise<T> | undefined;
  if (!p) {
    const entry = FILES[name];
    p = !entry
      ? Promise.reject(new Error(`no packed data "${name}"`))
      : fetch(`/d/${entry[0]}`, { credentials: "same-origin" })
          .then((r) => { if (!r.ok) throw new Error(`data ${r.status}`); return r.arrayBuffer(); })
          .then((buf) => unpack<T>(new Uint8Array(buf), entry[1]));
    cache.set(name, p);
    p.catch(() => cache.delete(name));
  }
  return p;
}
