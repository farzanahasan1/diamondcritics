// Jewelry price estimates (stud earrings, tennis necklaces, wedding bands) from real listings: a weighted middle
// price of the pieces closest to the choice. Filters relax in order (least important first) until enough real pieces
// are close; a bigger size never shows a lower price. Shared by the build script (page tables) and the calculators.
// Kept free of TS-only runtime syntax so `tsx` scripts can import it.

export const METALS = ["14K White Gold", "14K Yellow Gold", "14K Rose Gold", "Platinum", "18K White Gold", "18K Yellow Gold", "18K Rose Gold", "Sterling Silver", "Tantalum", "Tungsten Carbide", "Cobalt", "Titanium", "Other"];
export const STUD_SHAPES = ["Round", "Oval", "Princess", "Cushion", "Emerald", "Pear", "Marquise", "Asscher", "Other"];
export const STUD_SETTINGS = ["Prong", "Bezel", "Other"];
export const BAND_STYLES = ["Plain", "Diamond band", "Eternity", "Anniversary", "Curved"];

/** studs:  [price, ctw, lab(0/1), metal, shape, setting, highGrade(0/1), rating, reviews, name, path, img]
 *  tennis: [price, ctw, lab(0/1), metal, lengthIn, stones, rating, reviews, name, path, img]
 *  bands:  [price, men(0/1), style, metal, widthMm, ctw, lab(0/1), rating, reviews, name, path, img] */
export type Row = (number | string)[];
export type Filter = { name: string; ok: (r: Row) => boolean };
export type Estimate = { p25: number; p50: number; p75: number; n: number; relaxed: string[]; near: Row[] };

const wq = (vals: [number, number][], q: number) => {
  const s = [...vals].sort((a, b) => a[0] - b[0]), tot = s.reduce((a, x) => a + x[1], 0);
  let acc = 0; for (const [v, w] of s) { acc += w; if (acc >= q * tot) return v; } return s[s.length - 1]?.[0] ?? 0;
};

/** Weighted quantiles of price among rows near `target` on column `col` (log distance, or linear in mm). */
// opts.hard: filters that are never relaxed (lab vs natural, a band's metal); `filters` relax from the last one
export type Opts = { log?: boolean; scale?: number; minN?: number; hard?: Filter[] };
export function estimate(all: Row[], col: number, target: number, filters: Filter[], opts: Opts = {}): Estimate | null {
  const log = opts.log ?? true, scale = opts.scale ?? (log ? 0.12 : 0.6), minN = opts.minN ?? 5;
  const rows = opts.hard ? all.filter((r) => opts.hard!.every((f) => f.ok(r))) : all;
  for (let k = filters.length; k >= 0; k--) {
    const active = filters.slice(0, k);
    const cand = rows.filter((r) => active.every((f) => f.ok(r)));
    const vals: [number, number][] = [], near: [Row, number][] = [];
    for (const r of cand) {
      const x = Number(r[col]); if (!(x > 0)) continue;
      const d = log ? Math.abs(Math.log(x / target)) : Math.abs(x - target);
      const w = Math.exp(-((d / scale) ** 2));
      if (w > 0.05) { vals.push([Number(r[0]), w]); near.push([r, d]); }
    }
    const n = vals.reduce((a, x) => a + x[1], 0);
    if (n >= minN || (k === 0 && vals.length)) {
      near.sort((a, b) => a[1] - b[1]);
      return { p25: wq(vals, 0.25), p50: wq(vals, 0.5), p75: wq(vals, 0.75), n: vals.length, relaxed: filters.slice(k).map((f) => f.name), near: near.map((x) => x[0]) };
    }
  }
  return null;
}

/** Same, but never lower than the estimate at any smaller size on `grid` (bigger never cheaper). */
export function monoEstimate(rows: Row[], col: number, target: number, filters: Filter[], grid: number[], opts: Opts = {}): Estimate | null {
  const e = estimate(rows, col, target, filters, opts); if (!e) return null;
  let floor = 0;
  for (const g of grid) { if (g >= target - 1e-9) break; const x = estimate(rows, col, g, filters, opts); if (x) floor = Math.max(floor, x.p50); }
  if (e.p50 >= floor) return e;
  const k = floor / e.p50;
  return { ...e, p25: e.p25 * k, p50: floor, p75: e.p75 * k };
}
export const round10 = (v: number) => (v >= 10000 ? Math.round(v / 100) * 100 : Math.round(v / 10) * 10);
