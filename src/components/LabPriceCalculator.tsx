"use client";
import { useEffect, useMemo, useState } from "react";
import lModel from "@/data/lab-model.json";
import {
  labBand, labCurve, labCaratRange, labConfidence, labMatches, labNearby, labSearchUrl, labTips, linkPlan,
  LAB_SHAPE_LABEL, LAB_COLORS, LAB_CLARITIES, LAB_LABS, THIN_GRADE,
  type LabModel, type LabInput, type LabRow, type LabMatch,
} from "@/lib/labModel";
import { blueNileSearchUrl } from "@/lib/priceModel";
import { priceAny, freshNat, NM } from "@/lib/diamondPrice";
import { LAB } from "@/lib/resale";
import { CALC_CSS, COLOR_HELP, CLARITY_HELP, PriceMeter, StickyPriceBar, useStickyIfFits } from "@/components/CalcUi";

const M = lModel as unknown as LabModel;
const INK = "#2f6f8f";
const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const fmtK = (n: number) => (n >= 10000 ? "$" + Math.round(n / 1000) + "k" : n >= 1000 ? "$" + (n / 1000).toFixed(1).replace(/\.0$/, "") + "k" : "$" + Math.round(n));
const monthYear = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

export default function LabPriceCalculator() {
  const [shape, setShape] = useState("round");
  const [carat, setCarat] = useState(1.5);
  const [color, setColor] = useState("F");
  const [clarity, setClarity] = useState("VS1");
  const [lab, setLab] = useState("IGI");
  const [rows, setRows] = useState<LabRow[] | null>(null);
  const [copied, setCopied] = useState(false);
  const [quote, setQuote] = useState("");

  // Read a shared link once (?shape=oval&ct=2&color=G&clarity=VS1&lab=IGI).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const s = q.get("shape"); if (s && M.curves[s]) setShape(s);
    const c = parseFloat(q.get("ct") || ""); if (c > 0) setCarat(Math.round(c * 100) / 100);
    const co = q.get("color"); if (co && LAB_COLORS.includes(co)) setColor(co);
    const cl = q.get("clarity"); if (cl && LAB_CLARITIES.includes(cl)) setClarity(cl);
    const lb = q.get("lab"); if (lb && LAB_LABS.includes(lb)) setLab(lb);
  }, []);

  useEffect(() => {
    let live = true; // ignore a slower answer for a shape the visitor already left
    setRows(null);
    fetch(`/data/lab-stones-${shape}.json`).then((r) => r.json()).then((d) => live && setRows(d)).catch(() => live && setRows([]));
    return () => { live = false; };
  }, [shape]);

  const [minCt, maxCt] = labCaratRange(M, shape);
  const ct = Math.min(maxCt, Math.max(minCt, carat));
  const input: LabInput = { shape, carat: ct, color, clarity, lab };

  useEffect(() => {
    const q = new URLSearchParams({ shape, ct: ct.toFixed(2), color, clarity, lab });
    window.history.replaceState(null, "", `${window.location.pathname}?${q.toString()}#calculator`);
  }, [shape, ct, color, clarity, lab]);

  const band = useMemo(() => labBand(M, input), [shape, ct, color, clarity, lab]); // eslint-disable-line react-hooks/exhaustive-deps
  const price = band.p50;
  const conf = labConfidence(M, input, band.neff);
  const curve = useMemo(() => labCurve(M, { shape, color, clarity, lab }), [shape, color, clarity, lab]);
  // real stones near this size; if none within 10%, the closest size we hold (and the card says so)
  const { matches, nearestOnly } = useMemo(() => {
    if (!rows) return { matches: [] as LabMatch[], nearestOnly: false };
    const m = labMatches(M, rows, input, price);
    if (m.length || !rows.length) return { matches: m, nearestOnly: false };
    const closest = rows.reduce((b, r) => (Math.abs(Math.log(r[1] / ct)) < Math.abs(Math.log(b / ct)) ? r[1] : b), rows[0][1]);
    const f = labMatches(M, rows, { ...input, carat: closest }, price);
    return { matches: f, nearestOnly: f.length > 0 };
  }, [rows, shape, ct, color, clarity, lab, price]); // eslint-disable-line react-hooks/exhaustive-deps
  const near = useMemo(() => (rows ? labNearby(M, rows, input) : []), [rows, shape, ct, color, clarity]); // eslint-disable-line react-hooks/exhaustive-deps
  // same specs, natural: the same natural model as the Diamond Price Calculator, and a link to those stones
  const natural = useMemo(() => priceAny({ origin: "natural", shape, carat: ct, color, clarity }), [shape, ct, color, clarity]);
  const [natRows, setNatRows] = useState<LabRow[] | null>(null);
  useEffect(() => {
    let live = true;
    setNatRows(null);
    fetch(`/data/natural-stones-${shape}.json`).then((r) => r.json()).then((d) => live && setNatRows(d)).catch(() => live && setNatRows([]));
    return () => { live = false; };
  }, [shape]);
  const natIn = { origin: "natural" as const, shape, carat: ct, color, clarity };
  const naturalLink = natRows && natRows.length && freshNat(natIn)
    ? blueNileSearchUrl(natIn, linkPlan(NM, natRows, natIn, natural.low, natural.high, 0.85, "GIA"))
    : blueNileSearchUrl(natIn);
  const share = price / natural.typical;
  const resale = price * LAB.roughShare;
  const ladder = LAB_COLORS.map((c) => ({ c, p: labBand(M, { ...input, color: c }).p50 }));
  const tips = labTips(input);
  // Result link checked against our real stones: price window when ≥5 fit, never an empty page.
  const plan = rows ? linkPlan(M, rows, input, band.p10, band.p90, 0.6) : null;
  const resultLink = labSearchUrl(input, plan ?? undefined);

  const q = parseFloat(quote.replace(/[^0-9.]/g, ""));
  const verdict = !(q > 0) ? null
    : q < band.p10 * 0.9 ? { tag: "Unusually low", color: "#a05a00", text: `Below most lab diamonds like this. Check the certificate number and the exact specs before you pay.` }
    : q <= band.p50 ? { tag: "Good price", color: "#2e7d32", text: `At or below the middle price for these specs (${fmt(band.p50)}).` }
    : q <= band.p90 * 1.1 ? { tag: "Fair, but you can do better", color: "#a05a00", text: `Above the middle of ${fmt(band.p50)}. Similar stones sell for ${fmt(band.p10)}–${fmt(band.p90)}.` }
    : q <= band.p90 * 2 ? { tag: "High", color: "#b3261e", text: `Well above the ${fmt(band.p10)}–${fmt(band.p90)} range for these specs. Ask what justifies it, or compare the stones below.` }
    : { tag: "Very high", color: "#b3261e", text: `More than twice what similar lab diamonds sell for online. Check whether the quote includes a setting.` };

  async function share_() {
    try { await navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* ignore */ }
  }

  const label: React.CSSProperties = { display: "block", fontFamily: "var(--body)", fontSize: "0.68rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.14em", color: "#888", marginBottom: "0.85rem" };
  const card: React.CSSProperties = { background: "#fff", border: "1px solid #ebe7df", padding: "1.5rem" };
  const smallCap: React.CSSProperties = { fontSize: "0.66rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#999", marginBottom: "0.6rem" };
  const thin = (n: number) => n < THIN_GRADE;
  const stickyPanel = useStickyIfFits("lab-price-panel"); // the price stays in view while you change the inputs

  // market strip
  const lo = Math.min(band.p10, ...near) * 0.92, hi = Math.max(band.p90, ...near) * 1.08;
  const x = (v: number) => ((Math.log(v) - Math.log(lo)) / (Math.log(hi) - Math.log(lo))) * 100;
  // chart
  const W = 640, H = 230, pad = { l: 52, r: 14, t: 14, b: 30 };
  const cMin = curve[0][0], cMax = curve[curve.length - 1][0];
  const yMax = Math.max(...curve.map((p) => p[3])) * 1.05;
  const cx = (v: number) => pad.l + ((v - cMin) / (cMax - cMin)) * (W - pad.l - pad.r);
  const cy = (v: number) => H - pad.b - (v / yMax) * (H - pad.t - pad.b);
  const path = (k: number) => curve.map((p, i) => `${i ? "L" : "M"}${cx(p[0]).toFixed(1)},${cy(p[k]).toFixed(1)}`).join(" ");
  const area = `${curve.map((p, i) => `${i ? "L" : "M"}${cx(p[0]).toFixed(1)},${cy(p[3]).toFixed(1)}`).join(" ")} ${[...curve].reverse().map((p) => `L${cx(p[0]).toFixed(1)},${cy(p[1]).toFixed(1)}`).join(" ")} Z`;
  const yTicks = [0.25, 0.5, 0.75, 1].map((f) => yMax * f);
  const step = cMax - cMin > 6 ? 2 : 1;
  const xTicks = Array.from({ length: Math.floor((cMax - Math.ceil(cMin)) / step) + 1 }, (_, i) => Math.ceil(cMin) + i * step);

  return (
    <div id="calculator" className="dcu" style={{ maxWidth: "1180px", margin: "0 auto", padding: "3rem 1.25rem 4rem", fontFamily: "var(--body)" }}>
      <div className="gem-grid" style={{ display: "grid", gap: "2rem", alignItems: "stretch" }}>

        {/* ───────── Inputs ───────── */}
        <div id="lab-inputs" style={{ ...card, padding: "1.75rem" }}>
          <span style={label}>1. Shape</span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {M.shapes.filter((s) => M.curves[s]).map((s) => (
              <button key={s} type="button" aria-pressed={shape === s} onClick={() => setShape(s)} title={`${M.counts[s].toLocaleString("en-US")} lab ${s} diamonds`}
                className="dcu-btn">
                {LAB_SHAPE_LABEL[s]}
              </button>
            ))}
          </div>

          <span style={{ ...label, marginTop: "1.35rem" }}>2. Carat weight</span>
          <div style={{ background: "#fafaf8", border: "1px solid #eee", padding: "1rem 1.25rem" }}>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: "6px" }}>
              <input type="number" min={minCt} max={maxCt} step="0.01" value={carat} aria-label="Carat weight (type a value)"
                onChange={(e) => { const v = parseFloat(e.target.value); if (!isNaN(v)) setCarat(v); }} onBlur={() => setCarat(ct)}
                style={{ width: "5ch", fontFamily: "var(--heading)", fontSize: "2.4rem", fontWeight: 300, color: "#111", border: "none", borderBottom: "1px solid #ddd", background: "transparent", textAlign: "right" }} />
              <span style={{ fontFamily: "var(--heading)", fontSize: "2.4rem", fontWeight: 300, color: "#111" }}>ct</span>
            </div>
            <input type="range" min={minCt} max={maxCt} step="0.01" value={ct} aria-label="Carat weight" onChange={(e) => setCarat(parseFloat(e.target.value))}
              style={{ width: "100%", accentColor: "#141414", cursor: "pointer", marginTop: "0.5rem", height: "28px" }} />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.68rem", color: "#999" }}><span>{minCt.toFixed(2)} ct</span><span>{maxCt.toFixed(2)} ct</span></div>
            <div className="dcu-presets" role="group" aria-label="Popular sizes">
              {[1, 1.5, 2, 3, 5].filter((v) => v >= minCt && v <= maxCt).map((v) => <button key={v} type="button" aria-pressed={ct === v} onClick={() => setCarat(v)}>{v} ct</button>)}
            </div>
            {carat !== ct && <p style={{ fontSize: "0.72rem", color: "#a05a00", marginTop: "0.5rem", marginBottom: 0 }}>We have enough {shape} lab diamonds from {minCt.toFixed(2)} to {maxCt.toFixed(2)} ct, so we used {ct.toFixed(2)} ct.</p>}
          </div>

          <span style={{ ...label, marginTop: "1.35rem" }}>3. Color</span>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0,1fr))", gap: "6px" }}>
            {LAB_COLORS.map((c) => (
              <button key={c} type="button" aria-pressed={color === c} onClick={() => setColor(c)} title={`${M.gradeCounts.color[c]} lab diamonds in ${c} color`}
                className="dcu-btn" style={{ padding: "10px 0" }}>{c}{thin(M.gradeCounts.color[c]) ? "*" : ""}</button>
            ))}
          </div>
          <p className="dcu-help">{color}: {COLOR_HELP[color]}</p>

          <span style={{ ...label, marginTop: "1.35rem" }}>4. Clarity</span>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0,1fr))", gap: "6px" }}>
            {LAB_CLARITIES.map((c) => (
              <button key={c} type="button" aria-pressed={clarity === c} onClick={() => setClarity(c)} title={`${M.gradeCounts.clarity[c]} lab diamonds in ${c}`}
                className="dcu-btn" style={{ padding: "10px 0" }}>{c}{thin(M.gradeCounts.clarity[c]) ? "*" : ""}</button>
            ))}
          </div>
          <p className="dcu-help">{clarity}: {CLARITY_HELP[clarity]}</p>

          <span style={{ ...label, marginTop: "1.35rem" }}>5. Grading lab</span>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: "6px" }}>
            {LAB_LABS.map((c) => (
              <button key={c} type="button" aria-pressed={lab === c} onClick={() => setLab(c)} className="dcu-btn" style={{ padding: "10px 0" }}>{c}</button>
            ))}
          </div>
          <p style={{ fontSize: "0.7rem", color: "#999", lineHeight: 1.5, marginTop: "0.75rem", marginBottom: 0 }}>
            * Few lab diamonds sell in this grade. Not sure? Most lab diamonds are IGI-graded, D–F color and VS1 or better.
          </p>
        </div>

        {/* ───────── Result ───────── */}
        <div>
          <div id="lab-price-panel" style={{ background: "#141414", color: "#fff", padding: "2rem 1.75rem", ...stickyPanel }}>
            <p style={{ fontSize: "0.68rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "0.5rem" }}>
              {ct.toFixed(2)} ct {LAB_SHAPE_LABEL[shape]} · {color}-{clarity} · {lab} · Lab-grown
            </p>
            <p aria-live="polite" aria-atomic="true" style={{ fontFamily: "var(--heading)", fontSize: "clamp(2.8rem, 7vw, 4.4rem)", fontWeight: 300, lineHeight: 1, margin: "0.25rem 0 0.75rem" }}>{fmt(price)}</p>
            <p style={{ fontSize: "0.92rem", color: "rgba(255,255,255,0.7)", marginBottom: "0.5rem" }}>
              About {fmt(price / ct)} per carat. {fmt(band.p10) === fmt(band.p90) ? <>Most lab diamonds like this sell for about {fmt(band.p50)}.</> : <>Most lab diamonds like this sell for {fmt(band.p10)}–{fmt(band.p90)}.</>}
            </p>
            <p style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.5)", marginBottom: 0 }}>
              List price before sales: about {fmt(band.list)}. Loose stone only, no setting.
            </p>
            <PriceMeter low={band.p10} mid={band.p50} high={band.p90} quote={q > 0 ? q : undefined} />
            <a href={resultLink} target="_blank" rel="sponsored noopener noreferrer" className="dcu-cta">
              See Matching Lab Diamonds →
            </a>
            <p style={{ fontSize: "0.74rem", color: "rgba(255,255,255,0.55)", textAlign: "center", marginTop: "8px", marginBottom: "1.25rem" }}>
              Opens {shape} lab diamonds from {plan ? plan.caratFrom : (ct * 0.95).toFixed(2)} to {plan ? plan.caratTo : (ct * 1.05).toFixed(2)} ct, {plan ? plan.color : color} or better, {plan ? plan.clarity : clarity} or better{plan?.win ? `, ${fmt(plan.win.from)}–${fmt(plan.win.to)}` : ""}. Affiliate link. No extra cost to you.{" "}
              <a href={labSearchUrl()} target="_blank" rel="sponsored noopener noreferrer" style={{ color: "rgba(255,255,255,0.75)" }}>See all lab diamonds</a>
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", fontSize: "0.72rem" }}>
              <span style={{ border: "1px solid #444", padding: "4px 10px" }}>Confidence: <strong>{conf.label}</strong></span>
              <span style={{ border: "1px solid #444", padding: "4px 10px" }}>{band.neff} {shape} lab diamonds near this size</span>
              <button type="button" onClick={share_} style={{ border: "1px solid #444", padding: "4px 10px", background: "transparent", color: "#fff", cursor: "pointer", fontSize: "0.72rem" }}>
                {copied ? "Link copied ✓" : "Copy link to this result"}
              </button>
            </div>
            <p style={{ fontSize: "0.72rem", color: "rgba(255,255,255,0.45)", marginTop: "0.75rem", marginBottom: 0 }}>{conf.note}</p>
          </div>
        </div>
      </div>

      {/* ───────── Details: full width under the calculator ───────── */}
      <div style={{ display: "grid", gap: "1.25rem", marginTop: "2rem" }}>
          <div style={card}>
            <p style={smallCap}>Real lab diamonds near your pick</p>
            {rows === null && <p style={{ fontSize: "0.85rem", color: "#999" }}>Loading real lab diamonds…</p>}
            {rows !== null && matches.length === 0 && <p style={{ fontSize: "0.85rem", color: "#999" }}>No stones within 10% of this size. Try a nearby carat weight.</p>}
            {nearestOnly && <p style={{ fontSize: "0.8rem", color: "#777", margin: "0 0 0.6rem" }}>We have none this size in our data, so these are the closest sizes we found.</p>}
            <div style={{ display: "grid", gap: "8px" }}>
              {matches.map((m) => (
                <a key={m.id} href={m.url} target="_blank" rel="sponsored noopener noreferrer"
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", padding: "10px 12px", border: "1px solid #eee", textDecoration: "none", color: "#222" }}>
                  <span style={{ fontSize: "0.86rem" }}>{m.ct.toFixed(2)} ct {LAB_SHAPE_LABEL[shape]} · {m.color}-{m.clarity} · {m.lab}</span>
                  <span style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                    <span style={{ display: "block", fontSize: "0.9rem", fontWeight: 700 }}>{fmt(m.price)} →</span>
                    {m.list > 0 && <span style={{ display: "block", fontSize: "0.7rem", color: "#aaa", textDecoration: "line-through" }}>{fmt(m.list)}</span>}
                  </span>
                </a>
              ))}
            </div>
            <p style={{ fontSize: "0.7rem", color: "#aaa", marginTop: "0.6rem", marginBottom: 0 }}>Sale prices checked {monthYear(M.newestPriceDate)}. Lab prices change often, so check the live page.</p>
          </div>

          <div className="gem-two" style={{ display: "grid", gap: "1.25rem" }}>
            <div style={card}>
              <p style={smallCap}>Same specs, natural diamond</p>
              <p style={{ fontFamily: "var(--heading)", fontSize: "2rem", fontWeight: 300, margin: "0 0 0.25rem" }}><a href={naturalLink} target="_blank" rel="sponsored noopener noreferrer" style={{ color: "#111", textDecoration: "none" }}>{fmt(natural.typical)}</a></p>
              <p style={{ fontSize: "0.85rem", color: "#444", margin: 0 }}>
                Your lab diamond costs <strong>{(share * 100).toFixed(share < 0.1 ? 1 : 0)}%</strong> of that, so you save about {fmt(natural.typical - price)}.
              </p>
              <a href={naturalLink} target="_blank" rel="sponsored noopener noreferrer" style={{ display: "inline-block", marginTop: "0.75rem", fontSize: "0.85rem", fontWeight: 700, color: "#141414" }}>See natural {LAB_SHAPE_LABEL[shape].toLowerCase()} diamonds →</a>
              <p style={{ fontSize: "0.7rem", color: "#999", lineHeight: 1.5, marginTop: "0.5rem", marginBottom: 0 }}>From our <a href="/diamond-price-calculator" style={{ color: "#777" }}>natural diamond price model</a>.</p>
            </div>
            <div style={card}>
              <p style={smallCap}>If you sell it later</p>
              <p style={{ fontFamily: "var(--heading)", fontSize: "2rem", fontWeight: 300, margin: "0 0 0.25rem", color: "#111" }}>~{fmt(resale)} or less</p>
              <p style={{ fontSize: "0.85rem", color: "#444", margin: 0 }}>Lab diamonds often lose up to 90% of what you paid, and many shops won&apos;t take them.</p>
              <p style={{ fontSize: "0.7rem", color: "#999", lineHeight: 1.5, marginTop: "0.5rem", marginBottom: 0 }}>Sources in our <a href="/diamond-resale-value-calculator" style={{ color: "#777" }}>resale calculator</a>.</p>
            </div>
          </div>

          <div style={card}>
            <p style={smallCap}>Got a price quote? Check it</p>
            <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.85rem", color: "#333", flexWrap: "wrap" }}>
              <span>Price you were quoted (loose stone)</span>
              <span style={{ display: "flex", alignItems: "center", border: "1px solid #ddd", padding: "6px 10px", flex: 1, maxWidth: "200px" }}>
                <span style={{ color: "#999" }}>$</span>
                <input inputMode="decimal" value={quote} onChange={(e) => setQuote(e.target.value)} placeholder="e.g. 1500" aria-label="Price you were quoted, in dollars"
                  style={{ border: "none", outline: "none", width: "100%", fontSize: "0.95rem", marginLeft: "4px", background: "transparent" }} />
              </span>
            </label>
            {verdict && <p style={{ fontSize: "0.88rem", color: "#333", lineHeight: 1.6, marginTop: "0.75rem", marginBottom: 0 }}><strong style={{ color: verdict.color }}>{verdict.tag}.</strong> {verdict.text}</p>}
            <p style={{ fontSize: "0.7rem", color: "#999", lineHeight: 1.5, marginTop: "0.6rem", marginBottom: 0 }}>Set the shape, carat, color, clarity and lab above to match the stone first.</p>
          </div>

          {near.length > 0 && (
            <div style={card}>
              <p style={smallCap}>Where this price sits among real lab diamonds</p>
              <div style={{ position: "relative", height: "62px", margin: "1.5rem 0 0.5rem" }}>
                <div style={{ position: "absolute", top: "26px", left: 0, right: 0, height: "10px", background: "#f1efe9" }} />
                <div style={{ position: "absolute", top: "26px", left: `${x(band.p10)}%`, width: `${x(band.p90) - x(band.p10)}%`, height: "10px", background: `${INK}33` }} />
                <div style={{ position: "absolute", top: "26px", left: `${x(band.p25)}%`, width: `${Math.max(1, x(band.p75) - x(band.p25))}%`, height: "10px", background: `${INK}66` }} />
                {near.slice(0, 120).map((p, i) => <span key={i} title={fmt(p)} style={{ position: "absolute", top: `${8 + (i % 3) * 5}px`, left: `calc(${x(p)}% - 3px)`, width: "6px", height: "6px", borderRadius: "50%", background: "#141414", opacity: 0.3 }} />)}
                <div style={{ position: "absolute", top: "18px", left: `calc(${x(price)}% - 1px)`, width: "2px", height: "26px", background: INK }} />
                <span style={{ position: "absolute", top: "46px", left: `${x(price)}%`, transform: "translateX(-50%)", fontSize: "0.7rem", fontWeight: 700, color: INK, whiteSpace: "nowrap" }}>Your pick {fmtK(price)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.68rem", color: "#999", marginTop: "0.75rem" }}><span>{fmtK(lo)}</span><span>{fmtK(hi)}</span></div>
              <p style={{ fontSize: "0.74rem", color: "#777", lineHeight: 1.55, marginTop: "0.6rem", marginBottom: 0 }}>
                Each dot is a real {shape} lab diamond within 5% of {ct.toFixed(2)} ct and one grade of your color and clarity ({near.length} found).
              </p>
            </div>
          )}

          <div style={card}>
            <p style={smallCap}>Lab diamond price chart · {LAB_SHAPE_LABEL[shape]} {color}-{clarity}</p>
            <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto" }} role="img" aria-label={`Lab diamond price by carat for ${shape} ${color}-${clarity}`}>
              {yTicks.map((v) => (<g key={v}><line x1={pad.l} x2={W - pad.r} y1={cy(v)} y2={cy(v)} stroke="#eee" /><text x={pad.l - 6} y={cy(v) + 4} textAnchor="end" fontSize="11" fill="#999">{fmtK(v)}</text></g>))}
              {xTicks.map((v) => <text key={v} x={cx(v)} y={H - 10} textAnchor="middle" fontSize="11" fill="#999">{v} ct</text>)}
              <path d={area} fill={`${INK}1f`} />
              <path d={path(2)} fill="none" stroke={INK} strokeWidth="2.5" />
              <line x1={cx(ct)} x2={cx(ct)} y1={pad.t} y2={H - pad.b} stroke="#141414" strokeOpacity="0.3" />
              <circle cx={cx(ct)} cy={cy(Math.min(price, yMax))} r="5" fill="#141414" />
            </svg>
            <p style={{ fontSize: "0.74rem", color: "#777", marginTop: "0.25rem", marginBottom: 0 }}>Solid line: middle price. Shaded: the middle half of real prices. Black dot: your pick.</p>
          </div>

          <div style={card}>
            <p style={smallCap}>Same size and clarity, every color</p>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
              <tbody>
                {ladder.map((r) => (
                  <tr key={r.c} style={{ borderBottom: "1px solid #f0f0f0", fontWeight: r.c === color ? 700 : 400 }}>
                    <td style={{ padding: "7px 0" }}>{r.c} color{r.c === color ? " (yours)" : ""}</td>
                    <td style={{ padding: "7px 0", textAlign: "right" }}>{fmt(r.p)}</td>
                    <td style={{ padding: "7px 0 7px 10px", textAlign: "right", color: "#999", fontSize: "0.75rem" }}>{r.c === color ? "" : Math.round(r.p) === Math.round(price) ? "same" : `${r.p > price ? "+" : "−"}${fmt(Math.abs(r.p - price))}`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={card}>
            <p style={smallCap}>Farzana&apos;s notes for this diamond</p>
            <ul style={{ fontSize: "0.88rem", color: "#333", lineHeight: 1.65, paddingLeft: "1.1rem", margin: 0 }}>
              {tips.map((t) => <li key={t} style={{ marginBottom: "0.35rem" }}>{t}</li>)}
            </ul>
          </div>

          <p style={{ fontSize: "0.72rem", color: "#999", lineHeight: 1.6, margin: 0 }}>
            Estimates come from {M.total.toLocaleString("en-US")} lab-grown diamonds we checked on {monthYear(M.newestPriceDate)}, at their sale prices. On {M.accuracy.tested.toLocaleString("en-US")} stones held out of the model, the typical miss was {(M.accuracy.medianError * 100).toFixed(1)}% and {Math.round(M.accuracy.coverageP10P90 * 100)}% landed inside the range shown. Cut is left out because it barely moved lab prices in our data. This is a retail price guide, not an appraisal.
          </p>
      </div>

      <StickyPriceBar watchId="lab-price-panel" price={price} sub={`${ct.toFixed(2)} ct ${color}-${clarity} lab, typical price`} href={resultLink} label="See diamonds" />
      <style>{CALC_CSS}</style>
      <style>{`
        .gem-grid { grid-template-columns: 1fr; }
        .gem-two { grid-template-columns: 1fr; }
        @media (min-width: 960px) {
          .gem-grid { grid-template-columns: minmax(330px, 400px) 1fr; }
          .gem-two { grid-template-columns: 1fr 1fr; }
        }
      `}</style>
    </div>
  );
}
