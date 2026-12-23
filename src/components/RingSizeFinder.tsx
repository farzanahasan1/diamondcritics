"use client";
// Ring Size Finder: set the screen's scale once with a credit card, then match a ring you own, measure your finger
// with string or paper, or compare actual-size circles. Prints a paper sizer and a circle chart at true size.
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { US_SIZES, diameterMM, circumferenceMM, euSize, ukSize, usFromDiameter, usFromCircumference, sizeLabel, inches, inRange } from "@/lib/ringSize";

const CARD_W = 85.6, CARD_H = 53.98; // ISO/IEC 7810 ID-1 (credit card), mm
const DEFAULT_PXMM = 96 / 25.4; // a "standard" screen; most screens differ, so we ask for a card check
const KEY = "dc-px-per-mm";
type Tab = "ring" | "finger" | "chart";
const r2 = (v: number) => Math.round(v * 100) / 100;
/** opens the sizer sheet on its own and prints it (true size: the sheet is drawn in mm) */
function printSizer() {
  const sheet = document.querySelector(".rs-print");
  const w = window.open("", "_blank", "width=900,height=1100");
  if (!sheet || !w) { window.print(); return; }
  w.document.write(`<!doctype html><html><head><title>Ring Sizer · DiamondCritics</title><style>
    @page{size:auto;margin:10mm} body{font-family:Helvetica,Arial,sans-serif;color:#000;margin:0}
    p{font-size:9pt;margin:0 0 2mm} .t1{font-size:16pt;font-weight:700;margin:0 0 4mm} .t2{font-size:12pt;font-weight:700;margin:6mm 0 2mm}
  </style></head><body>${sheet.innerHTML}<p style="margin-top:6mm">diamondcritics.com/ring-size-chart</p></body></html>`);
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 300);
}

export default function RingSizeFinder() {
  const [pxmm, setPxmm] = useState(DEFAULT_PXMM);
  const [calibrated, setCalibrated] = useState(false);
  const [showCal, setShowCal] = useState(false);
  const [tab, setTab] = useState<Tab>("ring");
  const [dia, setDia] = useState(16.5); // ring inside diameter, mm
  const [len, setLen] = useState(""); // finger circumference typed
  const [unit, setUnit] = useState<"mm" | "cm" | "in">("mm");
  const [pick, setPick] = useState<number | null>(null); // chosen on the chart

  // the saved screen scale, after hydration
  useEffect(() => {
    const v = Number(localStorage.getItem(KEY));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- storage is only readable in the browser
    if (v > 1 && v < 20) { setPxmm(v); setCalibrated(true); } else setShowCal(true);
  }, []);
  const saveCal = () => { localStorage.setItem(KEY, String(pxmm)); setCalibrated(true); setShowCal(false); };

  const lenMM = (() => { const v = Number(len.replace(",", ".")); if (!(v > 0)) return 0; return unit === "mm" ? v : unit === "cm" ? v * 10 : v * 25.4; })();
  const size = useMemo(() => {
    if (tab === "ring") return usFromDiameter(dia);
    if (tab === "finger") return lenMM ? usFromCircumference(lenMM) : null;
    return pick;
  }, [tab, dia, lenMM, pick]);
  const ok = size !== null && inRange(size);
  const half = size !== null ? Math.round(size * 2) / 2 : 6;

  return (
    <div className="rs" id="calculator">
      <style>{CSS}</style>
      {/* step 1: screen scale */}
      <div className={`rs-cal${calibrated && !showCal ? " done" : ""}`}>
        {calibrated && !showCal ? (
          <p className="rs-calok"><span>✓</span> Your screen is set to true size. <button onClick={() => setShowCal(true)}>Check again</button></p>
        ) : (
          <>
            <div className="rs-calhead">
              <h3><span>01</span> Set your screen to true size</h3>
              <p>Hold any bank or ID card against the screen. Slide until the outline matches its edges exactly. This makes every circle below real size.</p>
            </div>
            <div className="rs-cardwrap">
              <div className="rs-card" style={{ width: CARD_W * pxmm, height: CARD_H * pxmm }}><span>Card outline</span></div>
            </div>
            <div className="rs-calrow">
              <button aria-label="Smaller" onClick={() => setPxmm((p) => r2(Math.max(2, p - 0.02)))}>−</button>
              <input type="range" min={2.4} max={8} step={0.005} value={pxmm} onChange={(e) => setPxmm(Number(e.target.value))} aria-label="Screen scale" />
              <button aria-label="Larger" onClick={() => setPxmm((p) => r2(Math.min(10, p + 0.02)))}>+</button>
              <button className="rs-primary" onClick={saveCal}>It matches</button>
            </div>
          </>
        )}
      </div>

      <div className="rs-grid">
        <div className="rs-main">
          <div className="rs-tabs" role="tablist">
            {([["ring", "Match a ring you own"], ["finger", "Measure your finger"], ["chart", "Actual-size chart"]] as [Tab, string][]).map(([k, l]) => (
              <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}</button>
            ))}
          </div>

          {tab === "ring" && (
            <div className="rs-pane">
              <p className="rs-help">Lay a ring that fits flat on the screen. Resize the circle until it sits just inside the ring&apos;s inner edge.</p>
              <div className="rs-stage">
                <div className="rs-ring" style={{ width: dia * pxmm, height: dia * pxmm }} />
              </div>
              <div className="rs-calrow">
                <button aria-label="Smaller circle" onClick={() => setDia((d) => r2(Math.max(12, d - 0.1)))}>−</button>
                <input type="range" min={12} max={24} step={0.05} value={dia} onChange={(e) => setDia(Number(e.target.value))} aria-label="Circle size" />
                <button aria-label="Larger circle" onClick={() => setDia((d) => r2(Math.min(24, d + 0.1)))}>+</button>
              </div>
              <p className="rs-small">Inside diameter: <b>{dia.toFixed(1)} mm</b>{!calibrated && " · set your screen above first for a true reading"}</p>
            </div>
          )}

          {tab === "finger" && (
            <div className="rs-pane">
              <ol className="rs-steps">
                <li>Wrap a strip of paper or string around the base of your finger.</li>
                <li>Mark where it meets. Check it slides over your knuckle.</li>
                <li>Lay it flat on a ruler and type the length.</li>
              </ol>
              <div className="rs-input">
                <input inputMode="decimal" placeholder="e.g. 54" value={len} onChange={(e) => setLen(e.target.value)} aria-label="Finger circumference" />
                <div className="rs-units">{(["mm", "cm", "in"] as const).map((u) => <button key={u} className={unit === u ? "on" : ""} onClick={() => setUnit(u)}>{u}</button>)}</div>
              </div>
              {lenMM > 0 && !inRange(usFromCircumference(lenMM)) && <p className="rs-small">That&apos;s outside US sizes 3 to 13. Check the length, or your unit.</p>}
            </div>
          )}

          {tab === "chart" && (
            <div className="rs-pane">
              <p className="rs-help">Place a ring that fits on these circles. Its inner edge should match one exactly. Tap that size.</p>
              <div className="rs-circles">
                {US_SIZES.map((s) => (
                  <button key={s} className={pick === s ? "on" : ""} onClick={() => setPick(s)} aria-label={`US size ${s}`}>
                    <span className="c" style={{ width: diameterMM(s) * pxmm, height: diameterMM(s) * pxmm }} />
                    <span className="l">{sizeLabel(s)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* result */}
        <aside className="rs-result" aria-live="polite">
          <p className="rs-kicker">Your ring size</p>
          <p className="rs-big">{ok ? `US ${sizeLabel(size!)}` : "—"}</p>
          {ok ? (
            <>
              <dl className="rs-dl">
                <div><dt>UK / Australia</dt><dd>{ukSize(size!)}</dd></div>
                <div><dt>EU / ISO</dt><dd>{euSize(size!)}</dd></div>
                <div><dt>Inside diameter</dt><dd>{diameterMM(size!).toFixed(1)} mm</dd></div>
                <div><dt>Circumference</dt><dd>{circumferenceMM(size!).toFixed(1)} mm · {inches(circumferenceMM(size!)).toFixed(2)} in</dd></div>
              </dl>
              {!Number.isInteger(size! * 2) && <p className="rs-note">Between sizes? Pick the larger half size, {sizeLabel(Math.ceil(size! * 2) / 2)}, so it passes your knuckle.</p>}
              <Link className="rs-btn dark" href={`/diamond-size-on-hand?sz=${half}`}>See a diamond on a size {sizeLabel(half)} hand</Link>
              <Link className="rs-btn" href={`/engagement-ring-cost-calculator?sz=${half}`}>Build a ring in size {sizeLabel(half)}</Link>
            </>
          ) : <p className="rs-note">{tab === "finger" ? "Type your finger's measurement to see your size." : tab === "chart" ? "Tap the circle that matches your ring." : "Resize the circle to read your size."}</p>}
          <button className="rs-print-btn" onClick={printSizer}>Print a ring sizer</button>
          <p className="rs-tiny">Print at 100% scale. The 5 cm line on the sheet checks it.</p>
        </aside>
      </div>

      {/* printed sheet only */}
      <div className="rs-print" aria-hidden="true">
        <p className="t1">DiamondCritics Ring Sizer</p>
        <p>Print at 100% (no &quot;fit to page&quot;). This line must measure 5 cm:</p>
        <svg width="60mm" height="8mm" viewBox="0 0 60 8"><line x1="0" y1="4" x2="50" y2="4" stroke="#000" strokeWidth="0.4" /><line x1="0" y1="1" x2="0" y2="7" stroke="#000" strokeWidth="0.4" /><line x1="50" y1="1" x2="50" y2="7" stroke="#000" strokeWidth="0.4" /><text x="52" y="5.5" fontSize="3">5 cm</text></svg>
        <p className="t2">1. Paper strip</p>
        <p>Cut out the strip. Wrap it around your finger, number side out. Read the size where the end meets.</p>
        <svg width="190mm" height="16mm" viewBox="0 0 190 16">
          <rect x="0.2" y="0.2" width="189.6" height="15.6" fill="none" stroke="#000" strokeWidth="0.3" strokeDasharray="1 1" />
          {US_SIZES.map((s) => { const x = circumferenceMM(s) + 4; return <g key={s}><line x1={x} y1="0.2" x2={x} y2={Number.isInteger(s) ? 8 : 5} stroke="#000" strokeWidth="0.25" />{Number.isInteger(s) && <text x={x} y="12.5" fontSize="3" textAnchor="middle">{s}</text>}</g>; })}
          <line x1="4" y1="0.2" x2="4" y2="15.8" stroke="#000" strokeWidth="0.4" /><text x="5" y="12.5" fontSize="2.4">start</text>
        </svg>
        <p className="t2">2. Circles</p>
        <p>Lay a ring that fits on the circles. The circle that matches its inner edge is your size.</p>
        <svg width="190mm" height="70mm" viewBox="0 0 190 70">
          {US_SIZES.filter((s) => Number.isInteger(s * 2)).map((s, i) => { const col = i % 7, row = Math.floor(i / 7), cx = 14 + col * 27, cy = 12 + row * 23, d = diameterMM(s); return <g key={s}><circle cx={cx} cy={cy} r={d / 2} fill="none" stroke="#000" strokeWidth="0.25" /><text x={cx} y={cy + 1} fontSize="3" textAnchor="middle">{sizeLabel(s)}</text></g>; })}
        </svg>
      </div>
    </div>
  );
}

const CSS = `
.rs{--ink:#141414;--muted:#6b6660;--line:#e7e1d6;--ivory:#f7f4ee;--gold:#c9a96e;font-family:var(--body);color:var(--ink)}
.rs *{box-sizing:border-box}.rs button{font-family:inherit;cursor:pointer}
.rs-cal{background:#fff;border:1px solid var(--line);border-radius:20px;padding:20px;margin-bottom:16px;box-shadow:0 12px 32px -18px rgba(20,20,20,.18)}
.rs-cal.done{padding:12px 18px}
.rs-calok{margin:0;font-size:.86rem;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.rs-calok span{display:inline-flex;width:22px;height:22px;border-radius:50%;background:#1f7a4d;color:#fff;align-items:center;justify-content:center;font-size:.75rem}
.rs-calok button{border:0;background:none;text-decoration:underline;color:var(--muted);font-size:.8rem}
.rs-calhead h3,.rs-main h3{font-family:var(--heading);font-weight:300;font-size:1.45rem;margin:0 0 6px;display:flex;gap:10px;align-items:baseline}
.rs-calhead h3 span{font-family:var(--body);font-size:.7rem;font-weight:700;letter-spacing:.1em;color:var(--gold)}
.rs-calhead p{font-size:.88rem;color:var(--muted);margin:0 0 14px;line-height:1.55}
.rs-cardwrap{overflow:auto;padding:6px 0 10px}
.rs-card{border:2px dashed var(--ink);border-radius:3.2mm;background:repeating-linear-gradient(135deg,#faf7f1,#faf7f1 8px,#f3eee5 8px,#f3eee5 16px);display:flex;align-items:flex-end;padding:8px;font-size:.72rem;color:var(--muted);max-width:none}
.rs-calrow{display:flex;align-items:center;gap:8px;margin-top:8px}
.rs-calrow input{flex:1;accent-color:#141414}
.rs-calrow button{width:36px;height:36px;border-radius:50%;border:1px solid var(--line);background:#fff;font-size:1.1rem;font-weight:700;color:var(--ink)}
.rs-calrow .rs-primary{width:auto;border-radius:999px;padding:0 16px;background:var(--ink);color:#fff;font-size:.82rem;border-color:var(--ink)}
.rs-grid{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:16px;align-items:start}
.rs-main,.rs-result{background:#fff;border:1px solid var(--line);border-radius:20px;padding:20px;box-shadow:0 12px 32px -18px rgba(20,20,20,.18)}
.rs-tabs{display:flex;gap:4px;background:var(--ivory);border-radius:999px;padding:4px;margin-bottom:16px;flex-wrap:wrap}
.rs-tabs button{flex:1;border:0;background:transparent;border-radius:999px;padding:9px 10px;font-size:.8rem;font-weight:600;color:var(--muted);white-space:nowrap}
.rs-tabs button.on{background:#fff;color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.12)}
.rs-help{font-size:.88rem;color:var(--muted);line-height:1.55;margin:0 0 12px}
.rs-stage{height:260px;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,#fff,#f3efe7);border-radius:14px}
.rs-ring{border-radius:50%;border:2px solid #b9893a;box-shadow:0 0 0 1px rgba(255,255,255,.8),inset 0 0 0 1px rgba(0,0,0,.05);background:rgba(201,169,110,.08)}
.rs-small{font-size:.8rem;color:var(--muted);margin:10px 0 0}
.rs-steps{margin:0 0 14px;padding-left:1.2rem;font-size:.9rem;line-height:1.7}
.rs-input{display:flex;gap:8px;align-items:center}
.rs-input input{flex:1;border:1px solid var(--line);border-radius:12px;padding:12px;font-family:var(--heading);font-size:1.4rem;background:var(--ivory);outline:none;min-width:0}
.rs-units{display:flex;gap:4px;background:var(--ivory);border-radius:999px;padding:3px}
.rs-units button{border:0;background:transparent;border-radius:999px;padding:7px 11px;font-size:.78rem;font-weight:700;color:var(--muted)}
.rs-units button.on{background:var(--ink);color:#fff}
.rs-circles{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end}
.rs-circles button{border:1px solid var(--line);background:#fff;border-radius:12px;padding:8px;display:flex;flex-direction:column;align-items:center;gap:4px;min-width:64px}
.rs-circles .c{display:block;border-radius:50%;border:1.5px solid #8a7550}
.rs-circles .l{font-size:.72rem;font-weight:700}
.rs-circles button.on{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink);background:var(--ivory)}
.rs-result{position:sticky;top:84px}
.rs-kicker{font-size:.68rem;letter-spacing:.14em;text-transform:uppercase;color:var(--gold);font-weight:700;margin:0 0 4px}
.rs-big{font-family:var(--heading);font-weight:300;font-size:3rem;line-height:1;margin:0 0 12px}
.rs-dl{margin:0 0 12px}.rs-dl div{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-top:1px solid #f0ebe2;font-size:.86rem}
.rs-dl dt{color:var(--muted)}.rs-dl dd{margin:0;font-weight:700;text-align:right}
.rs-note{font-size:.82rem;line-height:1.55;background:var(--ivory);border-radius:12px;padding:10px 12px;margin:0 0 12px}
.rs-btn{display:block;text-align:center;border:1px solid var(--ink);border-radius:999px;padding:11px 10px;font-size:.84rem;font-weight:700;color:var(--ink);text-decoration:none;margin-top:8px}
.rs-btn.dark{background:var(--ink);color:#fff}
.rs-print-btn{width:100%;margin-top:14px;border:1px dashed var(--line);background:var(--ivory);border-radius:12px;padding:10px;font-size:.82rem;font-weight:700;color:var(--ink)}
.rs-tiny{font-size:.72rem;color:var(--muted);margin:6px 0 0;text-align:center}
.rs-print{display:none}
@media (max-width:860px){.rs-grid{grid-template-columns:1fr}.rs-result{position:static}.rs-stage{height:220px}}
`;
