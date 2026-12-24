"use client";
// One calculator for three jewelry types, priced from real listings (see lib/jewelryModel.ts):
//  studs  — diamond stud earrings by total carat weight, natural or lab, shape, setting, metal, grade
//  tennis — tennis necklaces by total carat weight, natural or lab, metal
//  bands  — wedding bands for women or men by style, metal, and width (plain) or carat weight (diamond styles)
// Shows the typical price and range, the closest real pieces, and one comparison only this data can make.
import { useEffect, useMemo, useState } from "react";
import { Gem } from "@/components/RingTrueSize";
import { loadData } from "@/lib/packedData";
import { AFFILIATE } from "@/lib/priceModel";
import { priceAny } from "@/lib/diamondPrice";
import { stoneMM } from "@/lib/ringCost";
import { monoEstimate, round10, STUD_SHAPES, METALS, type Row, type Filter } from "@/lib/jewelryModel";
const METAL_NAME = METALS.map((m) => m.replace("Gold", "gold").replace("Silver", "silver"));

export type Kind = "studs" | "tennis" | "bands";
const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const IMG = "https://ion.bluenile.com/sets/Jewelry/";
const img = (p: string) => (p ? (p.startsWith("~") ? IMG + p.slice(1) : "https://ion.bluenile.com/" + p) : "");
const link = (path: string) => `https://www.bluenile.com/${path}?${AFFILIATE}`;
const METAL_GROUPS: { label: string; idx: number[] }[] = [
  { label: "White gold", idx: [0, 4] }, { label: "Yellow gold", idx: [1, 5] }, { label: "Rose gold", idx: [2, 6] }, { label: "Platinum", idx: [3] },
];
const BAND_METALS: { label: string; idx: number[] }[] = [
  { label: "14K gold", idx: [0, 1, 2] }, { label: "18K gold", idx: [4, 5, 6] }, { label: "Platinum", idx: [3] }, { label: "Tungsten / tantalum", idx: [8, 9, 10, 11] },
];
const grid = (lo: number, hi: number, step: number) => { const g: number[] = []; for (let x = lo; x <= hi + 1e-9; x = Math.round((x + step) * 100) / 100) g.push(x); return g; };
const SG = grid(0.1, 5, 0.05), TG = grid(0.5, 30, 0.25), WG = grid(1, 10, 0.5), CG = grid(0.1, 10, 0.1);
const F = (name: string, ok: (r: Row) => boolean): Filter => ({ name, ok });
const CONF: Record<Kind, { lo: number; hi: number; step: number; quick: number[]; unit: string }> = {
  studs: { lo: 0.1, hi: 5, step: 0.05, quick: [0.25, 0.5, 0.75, 1, 1.5, 2, 3], unit: "ct tw" },
  tennis: { lo: 1, hi: 30, step: 0.5, quick: [2, 3, 5, 7, 10, 15, 20], unit: "ct tw" },
  bands: { lo: 1.5, hi: 8, step: 0.5, quick: [2, 3, 4, 5, 6, 8], unit: "mm" },
};

export default function JewelryCalculator({ kind }: { kind: Kind }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [lab, setLab] = useState(0);
  const [size, setSize] = useState(kind === "studs" ? 1 : kind === "tennis" ? 5 : 4);
  const [metal, setMetal] = useState(-1);
  const [shape, setShape] = useState(-1);
  const [setting, setSetting] = useState(-1);
  const [men, setMen] = useState(0);
  const [style, setStyle] = useState(0);
  const [ct, setCt] = useState(1); // carat weight for diamond bands
  useEffect(() => { loadData<{ rows: Row[] }>(`jewelry-${kind}`).then((d) => setRows(d.rows)).catch(() => setRows([])); }, [kind]);

  const plain = kind === "bands" && style === 0;
  const res = useMemo(() => {
    if (!rows || !rows.length) return null;
    if (kind === "studs") {
      const hard = [F("type", (r) => r[2] === lab)];
      const soft = [metal >= 0 && F("metal", (r) => METAL_GROUPS[metal].idx.includes(Number(r[3]))), setting >= 0 && F("setting", (r) => r[5] === setting), shape >= 0 && F("shape", (r) => r[4] === shape)].filter(Boolean) as Filter[];
      return monoEstimate(rows, 1, size, soft, SG, { hard });
    }
    if (kind === "tennis") {
      const soft = [metal >= 0 && F("metal", (r) => METAL_GROUPS[metal].idx.includes(Number(r[3])))].filter(Boolean) as Filter[];
      return monoEstimate(rows, 1, size, soft, TG, { scale: 0.3, minN: 2, hard: [F("type", (r) => r[2] === lab)] });
    }
    const m = BAND_METALS[metal < 0 ? 0 : metal];
    const hard = [F("style", (r) => r[2] === style), F("metal", (r) => m.idx.includes(Number(r[3]))), ...(style === 0 ? [] : [F("lab", (r) => r[6] === lab)])];
    return plain ? monoEstimate(rows, 4, size, [F("men", (r) => r[1] === men)], WG, { log: false, scale: 0.6, minN: 3, hard })
      : monoEstimate(rows, 5, ct, [F("men", (r) => r[1] === men)], CG, { scale: 0.25, minN: 2, hard });
  }, [rows, kind, lab, size, metal, shape, setting, men, style, ct, plain]);

  // what only this data can show
  const extra = useMemo(() => {
    if (!res || !rows) return null;
    if (kind === "studs") {
      // two matching loose diamonds of the same total weight, priced from our diamond data
      const each = size / 2, sh = shape >= 0 && shape < 8 ? STUD_SHAPES[shape].toLowerCase() : "round";
      const loose = 2 * priceAny({ origin: lab ? "lab" : "natural", shape: sh, carat: Math.max(0.1, each), color: "H", clarity: "SI1" }).typical;
      return { k: "studs" as const, loose, each, sh, mm: stoneMM(lab ? "lab" : "natural", sh, each) };
    }
    if (kind === "tennis") {
      const other = monoEstimate(rows, 1, size, [], TG, { scale: 0.3, minN: 2, hard: [F("type", (r) => r[2] === (lab ? 0 : 1))] });
      return { k: "tennis" as const, other: other ? round10(other.p50) : 0, perCt: res.p50 / size, stones: Number(res.near[0]?.[5] ?? 0) };
    }
    // the same band in every metal
    return { k: "bands" as const, metals: BAND_METALS.map((m, i) => { const e = plain ? monoEstimate(rows, 4, size, [F("men", (r) => r[1] === men)], WG, { log: false, scale: 0.6, minN: 3, hard: [F("style", (r) => r[2] === 0), F("metal", (r) => m.idx.includes(Number(r[3])))] })
      : monoEstimate(rows, 5, ct, [F("men", (r) => r[1] === men)], CG, { scale: 0.25, minN: 2, hard: [F("style", (r) => r[2] === style), F("metal", (r) => m.idx.includes(Number(r[3]))), F("lab", (r) => r[6] === lab)] }); return { i, label: m.label, p: e ? round10(e.p50) : 0, few: !!e && e.n < 5 }; }) };
  }, [res, rows, kind, size, shape, lab, men, plain, style, ct]);

  const c = CONF[kind];
  const label = kind === "studs" ? "Total carat weight (both earrings)" : kind === "tennis" ? "Total carat weight" : plain ? "Band width" : "Diamond carat weight";
  const near = res ? res.near.slice(0, 4) : [];
  const relaxed = res?.relaxed.length ? `Few listings match every choice, so this widens: ${res.relaxed.join(", ")}.` : "";

  return (
    <div className="jc" id="calculator">
      <style>{CSS}</style>
      <div className="jc-grid">
        <div className="jc-card">
          {kind !== "bands" ? (
            <div className="jc-toggle">{["Natural", "Lab-grown"].map((l, i) => <button key={l} className={lab === i ? "on" : ""} aria-pressed={lab === i} onClick={() => setLab(i)}>{l} diamonds</button>)}</div>
          ) : (
            <>
              <div className="jc-toggle">{["Women's", "Men's"].map((l, i) => <button key={l} className={men === i ? "on" : ""} aria-pressed={men === i} onClick={() => setMen(i)}>{l}</button>)}</div>
              <p className="jc-label">Style</p>
              <div className="jc-chips">{["Plain", "Diamond band", "Eternity", "Anniversary", "Curved"].map((s, i) => (men && (i === 2 || i === 3 || i === 4)) ? null : <button key={s} className={style === i ? "on" : ""} aria-pressed={style === i} onClick={() => setStyle(i)}>{s}</button>)}</div>
              {style !== 0 && <><p className="jc-label">Diamonds</p><div className="jc-toggle">{["Natural", "Lab-grown"].map((l, i) => <button key={l} className={lab === i ? "on" : ""} aria-pressed={lab === i} onClick={() => setLab(i)}>{l}</button>)}</div></>}
            </>
          )}
          <div className="jc-size">
            <label htmlFor="jc-size">{label}</label>
            <output>{plain || kind !== "bands" ? `${size} ${c.unit}` : `${ct} ct tw`}</output>
          </div>
          {plain || kind !== "bands" ? (
            <>
              <input id="jc-size" type="range" min={c.lo} max={c.hi} step={c.step} value={size} onChange={(e) => setSize(Number(e.target.value))} />
              <div className="jc-chips small">{c.quick.map((q) => <button key={q} className={size === q ? "on" : ""} onClick={() => setSize(q)}>{q} {c.unit === "mm" ? "mm" : "ct"}</button>)}</div>
            </>
          ) : (
            <>
              <input id="jc-size" type="range" min={0.1} max={5} step={0.1} value={ct} onChange={(e) => setCt(Number(e.target.value))} />
              <div className="jc-chips small">{[0.25, 0.5, 1, 1.5, 2, 3].map((q) => <button key={q} className={ct === q ? "on" : ""} onClick={() => setCt(q)}>{q} ct</button>)}</div>
            </>
          )}
          <p className="jc-label">Metal</p>
          <div className="jc-chips">
            {kind !== "bands" && <button className={metal === -1 ? "on" : ""} onClick={() => setMetal(-1)}>Any</button>}
            {(kind === "bands" ? BAND_METALS : METAL_GROUPS).map((m, i) => <button key={m.label} className={(kind === "bands" ? Math.max(0, metal) : metal) === i ? "on" : ""} aria-pressed={metal === i} onClick={() => setMetal(i)}>{m.label}</button>)}
          </div>
          {kind === "studs" && (
            <>
              <p className="jc-label">Shape</p>
              <div className="jc-chips small">
                <button className={shape === -1 ? "on" : ""} onClick={() => setShape(-1)}>Any</button>
                {STUD_SHAPES.slice(0, 8).map((s, i) => <button key={s} className={shape === i ? "on" : ""} onClick={() => setShape(i)}>{s}</button>)}
              </div>
              <p className="jc-label">Setting</p>
              <div className="jc-chips small">{[["Any", -1], ["Prong", 0], ["Bezel", 1]].map(([l, v]) => <button key={l} className={setting === v ? "on" : ""} onClick={() => setSetting(Number(v))}>{l}</button>)}</div>
            </>
          )}
        </div>

        <div className="jc-card jc-result" aria-live="polite">
          <p className="jc-kicker">Typical price</p>
          <p className="jc-big">{res ? fmt(round10(res.p50)) : rows ? "—" : "…"}</p>
          {res ? (
            <>
              <p className="jc-range">Most cost {fmt(round10(res.p25))} to {fmt(round10(res.p75))} · from {res.n} real piece{res.n === 1 ? "" : "s"} near this {kind === "bands" && plain ? "width" : "weight"}</p>
              {near[0] && <a className="jc-btn" href={link(String(near[0][near[0].length - 2]))} target="_blank" rel="sponsored noopener noreferrer">See the closest real {kind === "studs" ? "pair" : kind === "tennis" ? "necklace" : "band"} · {fmt(Number(near[0][0]))}</a>}
              {relaxed && <p className="jc-note">{relaxed}</p>}
              {extra?.k === "studs" && (
                <div className="jc-insight">
                  <div className="jc-pair" aria-hidden="true">
                    {[0, 1].map((k) => <svg key={k} viewBox="-4.6 -4.6 9.2 9.2" width="64" height="64"><Gem shape={extra.sh} w={extra.mm[1]} h={extra.mm[0]} light="#fff" dark="#9aa7b6" diamond uid={`jcg${k}`} /></svg>)}
                  </div>
                  <p>Each earring holds about <b>{extra.each.toFixed(2)} ct</b>, {extra.mm[0].toFixed(1)}{Math.abs(extra.mm[0] - extra.mm[1]) > 0.05 ? ` × ${extra.mm[1].toFixed(1)}` : ""} mm. Two matching loose {lab ? "lab-grown" : "natural"} diamonds this size (H SI1) cost about <b>{fmt(extra.loose)}</b>, so the setting and matching add about {fmt(Math.max(0, round10(res.p50) - extra.loose))}.</p>
                </div>
              )}
              {extra?.k === "tennis" && (
                <div className="jc-insight"><p>That&apos;s about <b>{fmt(extra.perCt)}</b> per carat{extra.stones ? `, with around ${extra.stones} diamonds` : ""}. The same weight {lab ? "natural" : "lab-grown"} costs about <b>{extra.other ? fmt(extra.other) : "—"}</b>.</p></div>
              )}
              {extra?.k === "bands" && (
                <div className="jc-insight"><p className="jc-kicker">The same band in each metal</p>
                  <div className="jc-metals">{extra.metals.filter((m) => m.p).map((m) => <button key={m.label} className={Math.max(0, metal) === m.i ? "on" : ""} onClick={() => setMetal(m.i)}><span>{m.label}{m.few && <small> · few listings</small>}</span><b>{fmt(m.p)}</b></button>)}</div>
                </div>
              )}
            </>
          ) : rows && <p className="jc-note">No real pieces close to this choice. Try another size or metal.</p>}
        </div>
      </div>

      {near.length > 0 && (
        <div className="jc-card jc-near">
          <p className="jc-kicker">Real pieces closest to your choice</p>
          <div className="jc-items">
            {near.map((r) => (
              <a key={String(r[r.length - 2])} href={link(String(r[r.length - 2]))} target="_blank" rel="sponsored noopener noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img(String(r[r.length - 1]))} alt={String(r[r.length - 3])} width={160} height={160} loading="lazy" />
                <span className="n">{String(r[r.length - 3]).replace(/\s*\(.*\)$/, "")}</span>
                <span className="m">{kind === "bands" ? [Number(r[4]) ? `${r[4]} mm` : "", Number(r[5]) ? `${r[5]} ct tw` : ""].filter(Boolean).join(" · ") : `${r[1]} ct tw`} · {METAL_NAME[Number(r[3])] ?? ""}{Number(r[r.length - 4]) ? ` · ★ ${Number(r[r.length - 5]).toFixed(1)}` : ""}</span>
                <span className="p">{fmt(Number(r[0]))}</span>
              </a>
            ))}
          </div>
        </div>
      )}
      <p className="jc-foot">Prices are current asking prices of real pieces (sale prices where offered), checked December 2026.</p>
    </div>
  );
}

const CSS = `
.jc{--ink:#141414;--muted:#6b6660;--line:#e7e1d6;--ivory:#f7f4ee;--gold:#c9a96e;font-family:var(--body);color:var(--ink)}
.jc *{box-sizing:border-box}.jc button{font-family:inherit;cursor:pointer}
.jc-grid{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:16px;align-items:start}
.jc-card{background:#fff;border:1px solid var(--line);border-radius:20px;padding:20px;box-shadow:0 12px 32px -18px rgba(20,20,20,.18)}
.jc-toggle{display:flex;gap:4px;background:var(--ivory);border-radius:999px;padding:3px}
.jc-toggle button{flex:1;border:0;background:transparent;border-radius:999px;padding:9px 10px;font-size:.84rem;font-weight:600;color:var(--muted)}
.jc-toggle button.on{background:var(--ink);color:#fff}
.jc-label{font-size:.76rem;font-weight:700;margin:16px 0 8px}
.jc-chips{display:flex;flex-wrap:wrap;gap:6px}
.jc-chips button{border:1px solid var(--line);background:#fff;border-radius:999px;padding:7px 12px;font-size:.8rem;font-weight:600;color:var(--ink)}
.jc-chips.small button{padding:6px 10px;font-size:.76rem}
.jc-chips button.on{background:var(--ink);border-color:var(--ink);color:#fff}
.jc-size{display:flex;justify-content:space-between;align-items:baseline;margin:18px 0 4px}
.jc-size label{font-size:.78rem;font-weight:700}
.jc-size output{font-family:var(--heading);font-weight:300;font-size:1.5rem}
.jc input[type=range]{width:100%;accent-color:#141414;margin:2px 0 10px}
.jc-result{position:sticky;top:84px}
.jc-kicker{font-size:.68rem;letter-spacing:.14em;text-transform:uppercase;color:var(--gold);font-weight:700;margin:0 0 6px}
.jc-big{font-family:var(--heading);font-weight:300;font-size:3.2rem;line-height:1;margin:0}
.jc-range{font-size:.82rem;color:var(--muted);margin:8px 0 12px}
.jc-btn{display:block;text-align:center;background:var(--ink);color:#fff;border-radius:999px;padding:11px;font-size:.84rem;font-weight:700;text-decoration:none;margin:4px 0 8px}
.jc-note{font-size:.8rem;color:var(--muted);background:var(--ivory);border-radius:12px;padding:9px 12px;margin:8px 0 0;line-height:1.5}
.jc-insight{border-top:1px solid var(--line);padding-top:12px;margin-top:6px;font-size:.88rem;line-height:1.6}
.jc-insight p{margin:0}
.jc-pair{display:flex;gap:10px;margin-bottom:6px}
.jc-metals{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}
.jc-metals button{border:1px solid var(--line);background:#fff;border-radius:12px;padding:8px 10px;display:flex;justify-content:space-between;font-size:.8rem;color:var(--ink)}
.jc-metals small{color:var(--muted);font-weight:400}
.jc-metals button.on{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink);background:var(--ivory)}
.jc-near{margin-top:16px}
.jc-items{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
.jc-items a{border:1px solid var(--line);border-radius:14px;padding:8px;display:flex;flex-direction:column;gap:3px;color:var(--ink);text-decoration:none}
.jc-items img{width:100%;height:auto;aspect-ratio:1/1;object-fit:contain;background:#faf8f4;border-radius:10px;mix-blend-mode:multiply}
.jc-items .n{font-size:.74rem;font-weight:600;line-height:1.3;min-height:2.6em}.jc-items .m{font-size:.68rem;color:var(--muted)}.jc-items .p{font-size:.88rem;font-weight:700;color:var(--gold)}
.jc-foot{font-size:.72rem;color:var(--muted);text-align:center;margin:12px 0 0}
@media (max-width:860px){.jc-grid{grid-template-columns:1fr}.jc-result{position:static}.jc-items{grid-template-columns:repeat(2,1fr)}}
`;
