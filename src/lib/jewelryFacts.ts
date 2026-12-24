// Server only: the jewelry calculators' summary tables (built by scripts/build-jewelry-data.ts). Imported, not read
// from disk: the Cloudflare worker has no data-private folder at request time, and a missing file fails the build.
import facts from "../../data-private/jewelry-facts.json";
import { AFFILIATE } from "@/lib/priceModel";

export type Est = { p25: number; p50: number; p75: number; n: number; relaxed: string[]; top: { price: number; name: string; path: string; img: string } | null } | null;
export type Piece = { price: number; name: string; path: string; img: string; rating: number; reviews: number };
export type JewelryFacts = {
  date: string;
  counts: { studs: number; studsLab: number; tennis: number; tennisLab: number; bands: number; bandsMen: number };
  studs: { natural: { ct: number; e: Est }[]; lab: { ct: number; e: Est }[]; bezel: Est; prong: Est; platinum: Est; gold: Est; best: Piece[] };
  tennis: { natural: { ct: number; e: Est }[]; lab: { ct: number; e: Est }[]; medianStones: number; best: Piece[] };
  bands: { plain: { w: number; m14w: Est; m14y: Est; m18y: Est; plat: Est }[]; eternity: { ct: number; w14: Est; plat: Est; lab14: Est }[]; menPlain: Est; womenPlain: Est; tungsten: number; tantalum: number;
    styleMedian: { s: string; n: number; median: number }[]; best: Piece[]; bestMen: Piece[] };
};
export const JF = facts as unknown as JewelryFacts;
export const pieceUrl = (path: string) => `https://www.bluenile.com/${path}?${AFFILIATE}`;
const IMG = "https://ion.bluenile.com/sets/Jewelry/";
export const pieceImg = (p: string) => (p ? (p.startsWith("~") ? IMG + p.slice(1) : "https://ion.bluenile.com/" + p) : "");
export const monthYear = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
