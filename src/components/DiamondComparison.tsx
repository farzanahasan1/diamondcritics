"use client";
// Diamond Comparison Tool: 2 to 4 diamonds side by side. For each: fair price for its exact specs and grading lab,
// the asking price against it, price per carat, true size, face-up area, size per dollar, and how white and clean it
// will look. Badges name the best value, the biggest look and the best deal. The comparison is shareable by link.
import { useEffect, useMemo, useState } from "react";
import { Gem, stoneTint } from "@/components/RingTrueSize";
import { SHAPES, SHAPE_LABEL, stoneMM, faceArea } from "@/lib/ringCost";
import { COLORS, CLARITIES } from "@/lib/diamondPrice";
import { blueNileSearchUrl } from "@/lib/priceModel";
import { fairPrice, cleanLook, colorLook, LABS, type Origin, type Spec } from "@/lib/diamondFair";

const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const CUTS = ["Any", "Good", "Very Good", "Ideal", "Excellent"];
type Row = Spec & { price: string };
const DEFAULTS: Row[] = [
  { origin: "natural", shape: "round", carat: 1, color: "G", clarity: "VS2", cut: "Any", lab: "GIA", price: "" },
  { origin: "natural", shape: "oval", carat: 1.2, color: "H", clarity: "VS2", cut: "Any", lab: "GIA", price: "" },
];
const NEW: Row = { origin: "lab", shape: "round", carat: 1.5, color: "F", clarity: "VS1", cut: "Any", lab: "IGI", price: "" };
const LETTER = "ABCD";
const TONE = { good: "#1f7a4d", ok: "#a8864a", warn: "#b3261e" };
const num = (s: string) => Number(s.replace(/[^0-9.]/g, "")) || 0;

/** rows ⇄ address, so a comparison can be shared: ?d=natural_round_1.5_G_VS2_GIA_5200~… (carats have dots, so "_" splits fields) */
const enc = (rows: Row[]) => rows.map((r) => [r.origin, r.shape, r.carat, r.color, r.clarity, r.lab, num(r.price) || "", !r.cut || r.cut === "Any" ? "" : r.cut.replace(" ", "+")].join("_")).join("~");
function dec(s: string): Row[] | null {
  const out: Row[] = [];
  for (const part of s.split("~").slice(0, 4)) {
    const [o, sh, ct, c, q, lab, price, cutRaw] = part.split("_"), cut = (cutRaw ?? "").replace("+", " ");
    if ((o !== "natural" && o !== "lab") || !(SHAPES as readonly string[]).includes(sh) || !COLORS.includes(c) || !CLARITIES.includes(q)) return null;
    const carat = Number(ct); if (!(carat >= 0.2 && carat <= 10)) return null;
    out.push({ origin: o, shape: sh, carat, color: c, clarity: q, lab: LABS[o as Origin].includes(lab) ? lab : LABS[o as Origin][0], price: price ?? "", cut: CUTS.includes(cut) ? cut : "Any" });
  }
  return out.length >= 2 ? out : null;
}

export default function DiamondComparison() {
  const [rows, setRows] = useState<Row[]>(DEFAULTS);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const d = new URLSearchParams(window.location.search).get("d"), r = d ? dec(d) : null;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is only readable after hydration
    if (r) setRows(r);
  }, []);
  useEffect(() => {
    const t = setTimeout(() => window.history.replaceState(null, "", `?d=${enc(rows)}`), 400);
    return () => clearTimeout(t);
  }, [rows]);
  const set = (i: number, p: Partial<Row>) => setRows((rs) => rs.map((r, k) => (k === i ? { ...r, ...p, ...(p.origin ? { lab: LABS[p.origin][0], cut: "Any" } : {}) } : r)));

  const res = useMemo(() => rows.map((r) => {
    const f = fairPrice(r), ask = num(r.price), pay = ask || f.mid;
    const [l, w] = stoneMM(r.origin, r.shape, r.carat), area = faceArea(r.shape, r.carat);
    return { f, ask, pay, l, w, area, perCt: pay / r.carat, perK: (area / pay) * 1000, deal: ask ? ask / f.mid - 1 : null, clean: cleanLook(r.shape, r.clarity), col: colorLook(r.color),
      url: blueNileSearchUrl({ origin: r.origin, shape: r.shape, carat: r.carat, color: r.color, clarity: r.clarity }) };
  }), [rows]);

  // winners: best value = most face-up size per dollar among stones that look white and clean; biggest look; best deal
  const eligible = res.map((x, i) => ({ x, i })).filter(({ x }) => x.clean.tone !== "warn" && x.col.tone !== "warn");
  const bestValue = (eligible.length ? eligible : res.map((x, i) => ({ x, i }))).reduce((a, b) => (b.x.perK > a.x.perK ? b : a)).i;
  const biggest = res.reduce((a, x, i) => (x.area > res[a].area ? i : a), 0);
  const deals = res.map((x, i) => ({ d: x.deal, i })).filter((x) => x.d !== null) as { d: number; i: number }[];
  // the lowest asking price against fair; it only earns "Best deal" when it is at or near fair (within 5% over)
  const closest = deals.length >= 2 ? deals.reduce((a, b) => (b.d < a.d ? b : a)) : null;
  const bestDeal = closest && closest.d <= 0.05 ? closest.i : -1;
  const base = res[0];
  // lab-grown nearly always wins on size per dollar, so also name the best natural stone when both are in the mix
  const natIdx = rows.map((r, i) => ({ r, i })).filter(({ r, i }) => r.origin === "natural" && res[i].clean.tone !== "warn" && res[i].col.tone !== "warn").map(({ i }) => i);
  const bestNat = rows[bestValue].origin === "lab" && natIdx.length >= 1 ? natIdx.reduce((a, b) => (res[b].perK > res[a].perK ? b : a)) : -1;
  const maxL = Math.max(...res.map((x) => Math.max(x.l, x.w)));

  const share = async () => { try { await navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* the address bar has the link */ } };
  const badge = (i: number) => [i === bestValue && "Best value", i === biggest && rows.length > 1 && "Biggest look", i === bestDeal && "Best deal"].filter(Boolean) as string[];

  return (
    <div className="dc" id="calculator">
      <style>{CSS}</style>
      <div className="dc-cols" style={{ gridTemplateColumns: `repeat(${rows.length}, minmax(0, 1fr))` }}>
        {rows.map((r, i) => {
          const x = res[i];
          return (
            <section key={i} className={`dc-col${i === bestValue ? " win" : ""}`} aria-label={`Diamond ${LETTER[i]}`}>
              <div className="dc-head">
                <span className="dc-letter">{LETTER[i]}</span>
                <div className="dc-badges">{badge(i).map((b) => <span key={b}>{b}</span>)}</div>
                {rows.length > 2 && <button className="dc-x" aria-label={`Remove diamond ${LETTER[i]}`} onClick={() => setRows((rs) => rs.filter((_, k) => k !== i))}>×</button>}
              </div>
              <div className="dc-toggle">{(["natural", "lab"] as Origin[]).map((o) => <button key={o} className={r.origin === o ? "on" : ""} aria-pressed={r.origin === o} onClick={() => set(i, { origin: o })}>{o === "lab" ? "Lab-grown" : "Natural"}</button>)}</div>
              <div className="dc-f">
                <label>Shape<select value={r.shape} onChange={(e) => set(i, { shape: e.target.value })}>{SHAPES.map((s) => <option key={s} value={s}>{SHAPE_LABEL[s]}</option>)}</select></label>
                <label>Carat<input inputMode="decimal" value={r.carat} onChange={(e) => { const v = Number(e.target.value.replace(",", ".")); if (v >= 0 && v <= 10) set(i, { carat: v || 0.2 }); }} /></label>
                <label>Color<select value={r.color} onChange={(e) => set(i, { color: e.target.value })}>{COLORS.map((c) => <option key={c}>{c}</option>)}</select></label>
                <label>Clarity<select value={r.clarity} onChange={(e) => set(i, { clarity: e.target.value })}>{CLARITIES.map((c) => <option key={c}>{c}</option>)}</select></label>
                <label>Lab<select value={r.lab} onChange={(e) => set(i, { lab: e.target.value })}>{LABS[r.origin].map((l) => <option key={l}>{l}</option>)}</select></label>
                {r.origin === "natural" ? <label>Cut<select value={r.cut} onChange={(e) => set(i, { cut: e.target.value })}>{CUTS.map((c) => <option key={c}>{c}</option>)}</select></label> : <span />}
                <label className="wide">Asking price <small>(optional)</small><input inputMode="numeric" placeholder="e.g. 5,200" value={r.price} onChange={(e) => set(i, { price: e.target.value })} /></label>
              </div>
              <div className="dc-pic" aria-hidden="true">
                <svg viewBox={`${-maxL / 2 - 0.6} ${-maxL / 2 - 0.6} ${maxL + 1.2} ${maxL + 1.2}`} width="100%" height="120">
                  <Gem shape={r.shape} w={x.w} h={x.l} light={stoneTint(r.origin, r.color, "")[0]} dark={stoneTint(r.origin, r.color, "")[1]} diamond uid={`dcg${i}`} />
                </svg>
                <span>{x.l.toFixed(1)}{Math.abs(x.l - x.w) > 0.05 ? ` × ${x.w.toFixed(1)}` : ""} mm · true scale</span>
              </div>
              <dl className="dc-dl">
                <div><dt>Fair price</dt><dd><a href={x.url} target="_blank" rel="sponsored noopener noreferrer">{fmt(x.f.mid)}</a><small>{fmt(x.f.low)}–{fmt(x.f.high)}</small></dd></div>
                {x.ask > 0 && <div><dt>Asking price</dt><dd style={{ color: x.deal! <= 0 ? TONE.good : x.deal! < 0.15 ? TONE.ok : TONE.warn }}>{fmt(x.ask)}<small>{x.deal! <= 0 ? `${Math.round(-x.deal! * 100)}% under fair` : `${Math.round(x.deal! * 100)}% over fair`}</small></dd></div>}
                <div><dt>Price per carat</dt><dd>{fmt(x.perCt)}</dd></div>
                <div><dt>Face-up size</dt><dd>{Math.round(x.area)} mm²{i > 0 && <small>{x.area >= base.area ? "+" : ""}{Math.round((x.area / base.area - 1) * 100)}% vs A</small>}</dd></div>
                <div><dt>Size per $1,000</dt><dd>{x.perK.toFixed(1)} mm²</dd></div>
                <div><dt>Color look</dt><dd style={{ color: TONE[x.col.tone] }}>{x.col.label}</dd></div>
                <div><dt>Clarity look</dt><dd style={{ color: TONE[x.clean.tone] }}>{x.clean.label}</dd></div>
              </dl>
              <a className="dc-btn" href={x.url} target="_blank" rel="sponsored noopener noreferrer">See diamonds like {LETTER[i]}</a>
            </section>
          );
        })}
      </div>
      <div className="dc-bar">
        {rows.length < 4 && <button className="dc-add" onClick={() => setRows((rs) => [...rs, { ...NEW }])}>+ Add a diamond</button>}
        <button className="dc-share" onClick={share}>{copied ? "Link copied" : "Copy a link to this comparison"}</button>
      </div>
      <p className="dc-verdict" aria-live="polite">
        <b>Diamond {LETTER[bestValue]}</b> is the best value: {res[bestValue].perK.toFixed(1)} mm² of face-up size per $1,000{eligible.some((e) => e.i === bestValue) ? ", and it looks white and clean" : ""}.
        {biggest !== bestValue && <> Diamond {LETTER[biggest]} looks biggest, {Math.round((res[biggest].area / res[bestValue].area - 1) * 100)}% more than {LETTER[bestValue]}.</>}
        {bestNat >= 0 && <> Among natural diamonds, {LETTER[bestNat]} is the best value at {res[bestNat].perK.toFixed(1)} mm² per $1,000.</>}
        {bestDeal >= 0 && <> The best deal is {LETTER[bestDeal]}, at {Math.round(Math.abs(res[bestDeal].deal!) * 100)}% {res[bestDeal].deal! <= 0 ? "under" : "over"} its fair price.</>}
        {closest && bestDeal < 0 && <> None of the asking prices beats its fair price; {LETTER[closest.i]} comes closest at {Math.round(closest.d * 100)}% over. Ask for less.</>}
      </p>
      <p className="dc-foot">Fair prices from our latest real listings, adjusted for the grading lab. Sizes from typical well-cut proportions.</p>
    </div>
  );
}

const CSS = `
.dc{--ink:#141414;--muted:#6b6660;--line:#e7e1d6;--ivory:#f7f4ee;--gold:#c9a96e;font-family:var(--body);color:var(--ink)}
.dc *{box-sizing:border-box}.dc button{font-family:inherit;cursor:pointer}
.dc-cols{display:grid;gap:12px}
.dc-col{background:#fff;border:1px solid var(--line);border-radius:20px;padding:16px;display:flex;flex-direction:column;gap:12px;box-shadow:0 12px 32px -18px rgba(20,20,20,.18)}
.dc-col.win{border-color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--ink),0 12px 32px -18px rgba(20,20,20,.25)}
.dc-head{display:flex;align-items:center;gap:8px;min-height:28px}
.dc-letter{width:28px;height:28px;border-radius:50%;background:var(--ink);color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:700;font-size:.85rem;flex-shrink:0}
.dc-badges{display:flex;flex-wrap:wrap;gap:4px;flex:1}
.dc-badges span{font-size:.64rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;background:#e9d3a6;color:#5a4410;border-radius:999px;padding:3px 8px}
.dc-x{border:0;background:var(--ivory);width:26px;height:26px;border-radius:50%;font-size:1rem;color:var(--muted)}
.dc-toggle{display:flex;gap:4px;background:var(--ivory);border-radius:999px;padding:3px}
.dc-toggle button{flex:1;border:0;background:transparent;border-radius:999px;padding:7px 8px;font-size:.78rem;font-weight:600;color:var(--muted)}
.dc-toggle button.on{background:var(--ink);color:#fff}
.dc-f{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.dc-f label{display:flex;flex-direction:column;gap:3px;font-size:.7rem;font-weight:700;color:var(--muted)}
.dc-f label.wide{grid-column:1/-1}.dc-f small{font-weight:400}
.dc-f select,.dc-f input{border:1px solid var(--line);border-radius:9px;padding:8px;font-family:inherit;font-size:.86rem;color:var(--ink);background:#fff;min-width:0}
.dc-pic{background:linear-gradient(180deg,#faf8f4,#f3eee5);border-radius:14px;padding:8px;text-align:center}
.dc-pic span{font-size:.7rem;color:var(--muted)}
.dc-dl{margin:0}.dc-dl div{display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:7px 0;border-top:1px solid #f0ebe2;font-size:.8rem}
.dc-dl dt{color:var(--muted)}.dc-dl dd{margin:0;font-weight:700;text-align:right;display:flex;flex-direction:column;align-items:flex-end}
.dc-dl dd a{color:var(--gold)}.dc-dl small{font-weight:400;color:var(--muted);font-size:.7rem}
.dc-btn{display:block;text-align:center;border:1px solid var(--ink);border-radius:999px;padding:10px;font-size:.8rem;font-weight:700;color:var(--ink);text-decoration:none;margin-top:auto}
.dc-col.win .dc-btn{background:var(--ink);color:#fff}
.dc-bar{display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin:14px 0 0}
.dc-add{border:1px dashed var(--ink);background:#fff;border-radius:999px;padding:10px 18px;font-size:.84rem;font-weight:700;color:var(--ink)}
.dc-share{border:0;background:none;color:var(--muted);font-size:.8rem;text-decoration:underline;text-underline-offset:3px}
.dc-verdict{background:var(--ink);color:#fff;border-radius:16px;padding:14px 18px;font-size:.95rem;line-height:1.6;margin:14px 0 0;text-align:center}
.dc-verdict b{color:#e9d3a6}
.dc-foot{font-size:.72rem;color:var(--muted);text-align:center;margin:10px 0 0}
@media (max-width:900px){.dc-cols{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
@media (max-width:560px){.dc-cols{grid-template-columns:1fr!important}}
`;
