"use client";
// Diamond Size on Hand: a diamond drawn at true size on a hand of the chosen ring size and skin tone, in any of 10
// shapes from 0.25 to 5 carats. Compare two stones side by side (bigger carat, or another shape), see how much
// bigger one looks and what it costs, and scan every carat weight at true scale.
import { useEffect, useMemo, useState } from "react";
import RingTrueSize, { Gem, SKIN, METAL_TINT } from "@/components/RingTrueSize";
import { SHAPES, SHAPE_LABEL, RING_SIZES, stoneMM, fingerMM, faceArea } from "@/lib/ringCost";
import { priceAny } from "@/lib/diamondPrice";
import { blueNileSearchUrl } from "@/lib/priceModel";

const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const QUICK = [0.5, 0.75, 1, 1.5, 2, 3, 4, 5];
const LADDER = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4, 5];
const STYLES: [number, string][] = [[0, "Solitaire"], [3, "Halo"], [4, "Three stone"], [1, "Pavé band"]];
const METALS = ["White gold", "Yellow gold", "Rose gold", "Platinum"];
const r2 = (v: number) => Math.round(v * 100) / 100;
type Stone = { sh: string; ct: number };

function Picker({ v, set, label }: { v: Stone; set: (s: Stone) => void; label?: string }) {
  return (
    <div className="dh-picker">
      {label && <p className="dh-tag">{label}</p>}
      <div className="dh-shapes">
        {SHAPES.map((sh) => (
          <button key={sh} className={v.sh === sh ? "on" : ""} aria-pressed={v.sh === sh} onClick={() => set({ ...v, sh })} title={SHAPE_LABEL[sh]}>
            <svg width="26" height="26" viewBox="-10 -10 20 20" aria-hidden="true"><Gem shape={sh} w={stoneMM("natural", sh, 1)[1] * 2.2} h={stoneMM("natural", sh, 1)[0] * 2.2} light="#fff" dark="#9aa7b6" diamond uid={`ic-${label ?? "a"}-${sh}`} /></svg>
            <span>{SHAPE_LABEL[sh]}</span>
          </button>
        ))}
      </div>
      <div className="dh-carat">
        <span>Carat</span><output>{v.ct.toFixed(2)} ct</output>
      </div>
      <input type="range" min={0.25} max={5} step={0.01} value={v.ct} onChange={(e) => set({ ...v, ct: r2(Number(e.target.value)) })} aria-label={`${label ?? ""} carat weight`} />
      <div className="dh-chips">{QUICK.map((c) => <button key={c} className={Math.abs(v.ct - c) < 0.001 ? "on" : ""} onClick={() => set({ ...v, ct: c })}>{c}</button>)}</div>
    </div>
  );
}

type Info = { l: number; w: number; area: number; cover: number; nat: number; lab: number; natUrl: string; labUrl: string };
type Look = { style: number; metal: number; size: number; skin: number };
function Card({ s, I, uid, tag, look }: { s: Stone; I: Info; uid: string; tag: string; look: Look }) {
  return (
    <figure className="dh-card">
      <div className="dh-stage"><RingTrueSize family="natural" shape={s.sh} carat={s.ct} color="G" intensity="" style={look.style} metal={look.metal} size={look.size} skin={look.skin} uid={uid} /></div>
      <figcaption>
        <p className="dh-name"><span>{tag}</span>{s.ct.toFixed(2)} ct {SHAPE_LABEL[s.sh].toLowerCase()}</p>
        <p className="dh-mm">{I.l.toFixed(1)} × {I.w.toFixed(1)} mm · {Math.round(I.area)} mm² face-up · covers {I.cover}% of the finger</p>
        <p className="dh-price">Natural <a href={I.natUrl} target="_blank" rel="sponsored noopener noreferrer">{fmt(I.nat)}</a> · Lab-grown <a href={I.labUrl} target="_blank" rel="sponsored noopener noreferrer">{fmt(I.lab)}</a> <small>G VS2</small></p>
      </figcaption>
    </figure>
  );
}

export default function DiamondSizeOnHand() {
  const [a, setA] = useState<Stone>({ sh: "round", ct: 1 });
  const [b, setB] = useState<Stone>({ sh: "round", ct: 1.5 });
  const [cmp, setCmp] = useState(true);
  const [size, setSize] = useState(6);
  const [skin, setSkin] = useState(1);
  const [metal, setMetal] = useState(0);
  const [style, setStyle] = useState(0);
  // a ring size passed from the ring size finder (?sz=6.5)
  useEffect(() => {
    const v = Number(new URLSearchParams(window.location.search).get("sz"));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is only readable after hydration
    if (v >= 3 && v <= 13) setSize(RING_SIZES.reduce((x, y) => (Math.abs(y - v) < Math.abs(x - v) ? y : x), 6));
  }, []);

  const info = (s: Stone): Info => {
    const [l, w] = stoneMM("natural", s.sh, s.ct);
    const n = priceAny({ origin: "natural", shape: s.sh, carat: s.ct, color: "G", clarity: "VS2" });
    const lb = priceAny({ origin: "lab", shape: s.sh, carat: s.ct, color: "G", clarity: "VS2" });
    return { l, w, area: faceArea(s.sh, s.ct), cover: Math.round((w / fingerMM(size)) * 100), nat: n.typical, lab: lb.typical,
      natUrl: blueNileSearchUrl({ origin: "natural", shape: s.sh, carat: s.ct, color: "G", clarity: "VS2" }),
      labUrl: blueNileSearchUrl({ origin: "lab", shape: s.sh, carat: s.ct, color: "G", clarity: "VS2" }) };
  };
  const A = useMemo(() => info(a), [a, size]); // eslint-disable-line react-hooks/exhaustive-deps
  const B = useMemo(() => info(b), [b, size]); // eslint-disable-line react-hooks/exhaustive-deps
  const look = { style, metal, size, skin };
  const bigger = Math.round((B.area / A.area - 1) * 100), dearer = Math.round((B.nat / A.nat - 1) * 100);

  // carat ladder: every weight of shape A at true relative scale (1 mm = 10 units)
  const K = 10, ladder: { ct: number; mm: [number, number]; cx: number }[] = [];
  for (const ct of LADDER) { const mm = stoneMM("natural", a.sh, ct), prev = ladder[ladder.length - 1]; ladder.push({ ct, mm, cx: (prev ? prev.cx + (prev.mm[1] * K) / 2 + 14 : 10) + (mm[1] * K) / 2 }); }
  const last = ladder[ladder.length - 1], LW = last.cx + (last.mm[1] * K) / 2 + 10, LH = Math.max(...ladder.map((s) => s.mm[0])) * K + 40;

  return (
    <div className="dh" id="calculator">
      <style>{CSS}</style>
      <div className="dh-top">
        <div className="dh-toggle" role="tablist" aria-label="View">
          <button role="tab" aria-selected={!cmp} className={!cmp ? "on" : ""} onClick={() => setCmp(false)}>One diamond</button>
          <button role="tab" aria-selected={cmp} className={cmp ? "on" : ""} onClick={() => setCmp(true)}>Compare two</button>
        </div>
        <div className="dh-opts">
          <label>Ring size <select value={size} onChange={(e) => setSize(Number(e.target.value))}>{RING_SIZES.map((z) => <option key={z} value={z}>{z}</option>)}</select></label>
          <div className="dh-skin" role="group" aria-label="Skin tone">{SKIN.map((k, i) => <button key={k.key} className={skin === i ? "on" : ""} aria-pressed={skin === i} aria-label={`${k.label} skin`} title={k.label} style={{ background: k.base }} onClick={() => setSkin(i)} />)}</div>
          <div className="dh-metal" role="group" aria-label="Metal">{METALS.map((m, i) => <button key={m} className={metal === i ? "on" : ""} aria-pressed={metal === i} title={m} aria-label={m} style={{ background: `linear-gradient(135deg, ${METAL_TINT[i].hi}, ${METAL_TINT[i].lo})` }} onClick={() => setMetal(i)} />)}</div>
          <div className="dh-chips">{STYLES.map(([k, l]) => <button key={k} className={style === k ? "on" : ""} onClick={() => setStyle(k)}>{l}</button>)}</div>
        </div>
      </div>

      <div className={`dh-hands${cmp ? " two" : ""}`}>
        <div>
          <Picker v={a} set={setA} label={cmp ? "A" : undefined} />
          <Card s={a} I={A} uid="dha" tag={cmp ? "A" : ""} look={look} />
        </div>
        {cmp && (
          <div>
            <Picker v={b} set={setB} label="B" />
            <Card s={b} I={B} uid="dhb" tag="B" look={look} />
          </div>
        )}
      </div>
      {cmp && (
        <p className="dh-verdict" aria-live="polite">
          {Math.abs(bigger) < 2 ? <>B looks about the same size as A face-up</> : <>B looks <b>{Math.abs(bigger)}% {bigger > 0 ? "bigger" : "smaller"}</b> than A face-up</>}
          {" "}and costs <b>{Math.abs(dearer)}% {dearer >= 0 ? "more" : "less"}</b> natural.
          {bigger > 0 && dearer > bigger * 1.5 ? " You pay far more than the extra size you see." : bigger > 0 && dearer < bigger ? " Good value: the size grows faster than the price." : ""}
        </p>
      )}

      <div className="dh-ladder">
        <p className="dh-tag">Every carat weight, true scale · {SHAPE_LABEL[a.sh]}</p>
        <div style={{ overflowX: "auto" }}>
          <svg width={LW} height={LH} viewBox={`0 0 ${LW} ${LH}`} role="img" aria-label={`${SHAPE_LABEL[a.sh]} diamonds from 0.5 to 5 carats at true relative size`}>
            {ladder.map(({ ct, mm, cx }) => { const h = mm[0] * K; return (
              <g key={ct} transform={`translate(${cx} ${LH - 30 - h / 2})`}>
                <g transform={`scale(${K})`}><Gem shape={a.sh} w={mm[1]} h={mm[0]} light="#fff" dark="#9aa7b6" diamond uid={`ld-${ct}`} /></g>
                <text y={h / 2 + 14} textAnchor="middle" fontSize="11" fontWeight="700" fill="#141414">{ct} ct</text>
                <text y={h / 2 + 26} textAnchor="middle" fontSize="9" fill="#6b6660">{mm[0].toFixed(1)}{a.sh === "round" || a.sh === "princess" || a.sh === "asscher" ? "" : `×${mm[1].toFixed(1)}`} mm</text>
              </g>); })}
          </svg>
        </div>
      </div>
      <p className="dh-foot">Drawn to scale in millimeters from typical well-cut proportions. Prices: G color, VS2 clarity, from our latest real listings.</p>
    </div>
  );
}

const CSS = `
.dh{--ink:#141414;--muted:#6b6660;--line:#e7e1d6;--ivory:#f7f4ee;--gold:#c9a96e;font-family:var(--body);color:var(--ink)}
.dh *{box-sizing:border-box}.dh button{font-family:inherit;cursor:pointer}
.dh-top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;background:#fff;border:1px solid var(--line);border-radius:20px;padding:14px 16px;margin-bottom:14px}
.dh-toggle{display:inline-flex;gap:4px;background:var(--ivory);border-radius:999px;padding:4px}
.dh-toggle button{border:0;background:transparent;border-radius:999px;padding:8px 14px;font-size:.82rem;font-weight:600;color:var(--muted)}
.dh-toggle button.on{background:#fff;color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.12)}
.dh-opts{display:flex;align-items:center;gap:14px;flex-wrap:wrap;font-size:.8rem}
.dh-opts select{margin-left:6px;border:1px solid var(--line);border-radius:8px;padding:4px 6px;font-family:inherit}
.dh-skin,.dh-metal{display:flex;gap:6px}
.dh-skin button,.dh-metal button{width:20px;height:20px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px var(--line);padding:0}
.dh-skin button.on,.dh-metal button.on{box-shadow:0 0 0 2px var(--ink)}
.dh-chips{display:flex;flex-wrap:wrap;gap:6px}
.dh-chips button{border:1px solid var(--line);background:#fff;border-radius:999px;padding:6px 11px;font-size:.76rem;font-weight:600;color:var(--ink)}
.dh-chips button.on{background:var(--ink);border-color:var(--ink);color:#fff}
.dh-hands{display:grid;grid-template-columns:minmax(0,560px);justify-content:center;gap:16px}
.dh-hands.two{grid-template-columns:1fr 1fr}
.dh-hands>div{display:flex;flex-direction:column;gap:12px}
.dh-picker{background:#fff;border:1px solid var(--line);border-radius:20px;padding:14px 16px}
.dh-tag{font-size:.68rem;letter-spacing:.14em;text-transform:uppercase;color:var(--gold);font-weight:700;margin:0 0 8px}
.dh-shapes{display:grid;grid-template-columns:repeat(5,1fr);gap:5px}
.dh-shapes button{border:1px solid var(--line);background:#fff;border-radius:10px;padding:5px 2px 4px;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:.64rem;font-weight:600;color:var(--ink)}
.dh-shapes button.on{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink);background:var(--ivory)}
.dh-carat{display:flex;justify-content:space-between;align-items:baseline;margin:12px 0 2px;font-size:.78rem;font-weight:700}
.dh-carat output{font-family:var(--heading);font-weight:300;font-size:1.4rem}
.dh input[type=range]{width:100%;accent-color:#141414;margin:0 0 8px}
.dh-card{margin:0;background:#fff;border:1px solid var(--line);border-radius:20px;padding:12px;box-shadow:0 12px 32px -18px rgba(20,20,20,.18)}
.dh-stage{aspect-ratio:1/1;border-radius:14px;overflow:hidden;background:linear-gradient(180deg,#f5efe6,#efe6da)}
.dh-card figcaption{padding:10px 4px 2px}
.dh-name{font-family:var(--heading);font-weight:300;font-size:1.35rem;margin:0 0 4px;display:flex;gap:8px;align-items:center}
.dh-name span:not(:empty){font-family:var(--body);font-size:.68rem;font-weight:700;background:var(--ink);color:#fff;border-radius:999px;width:20px;height:20px;display:inline-flex;align-items:center;justify-content:center}
.dh-mm{font-size:.78rem;color:var(--muted);margin:0 0 6px}
.dh-price{font-size:.84rem;margin:0}.dh-price a{color:var(--gold);font-weight:700}.dh-price small{color:var(--muted);margin-left:4px}
.dh-verdict{background:var(--ink);color:#fff;border-radius:16px;padding:14px 18px;font-size:.95rem;line-height:1.55;margin:14px 0 0;text-align:center}
.dh-verdict b{color:#e9d3a6}
.dh-ladder{background:#fff;border:1px solid var(--line);border-radius:20px;padding:16px;margin-top:14px}
.dh-foot{font-size:.72rem;color:var(--muted);text-align:center;margin:12px 0 0}
@media (max-width:760px){.dh-hands.two{grid-template-columns:1fr}.dh-top{justify-content:center}}
`;
