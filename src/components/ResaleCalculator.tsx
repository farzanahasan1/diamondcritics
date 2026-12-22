"use client";
// Diamond resale value calculator. Same design as the other diamond calculators: inputs on the left, the dark result
// panel on the right (it stays in view while you change the inputs, when it fits), details full width below.
// Today's replacement price comes from the same price models as the Diamond Price Calculator.
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { blueNileSearchUrl, type Origin } from "@/lib/priceModel";
import { linkPlan, type LabRow, type LinkPlan } from "@/lib/labModel";
import { NATURAL, LAB, SOURCES } from "@/lib/resale";
import { LM, NM, COLORS, CLARITIES, monthYear, freshNat, freshLab, priceAny } from "@/lib/diamondPrice";
import { CALC_CSS, COLOR_HELP, CLARITY_HELP, StickyPriceBar, useStickyIfFits } from "@/components/CalcUi";
import { loadData } from "@/lib/packedData";

const SHAPES: { key: string; label: string }[] = [
  { key: "round", label: "Round" }, { key: "oval", label: "Oval" }, { key: "cushion", label: "Cushion" },
  { key: "princess", label: "Princess" }, { key: "emerald", label: "Emerald" }, { key: "pear", label: "Pear" },
  { key: "radiant", label: "Radiant" }, { key: "asscher", label: "Asscher" }, { key: "marquise", label: "Marquise" },
  { key: "heart", label: "Heart" },
];
const MIN_CT = 0.3, MAX_CT = 10;
const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const pct = (x: number) => Math.round(x * 100) + "%";
const rowsCache: Record<string, LabRow[]> = {};
async function loadRows(kind: "natural" | "lab", shape: string): Promise<LabRow[]> {
  const k = `${kind}-${shape}`;
  if (rowsCache[k]) return rowsCache[k];
  try { rowsCache[k] = await loadData(`${kind}-stones-${shape}`); } catch { rowsCache[k] = []; }
  return rowsCache[k];
}

export default function ResaleCalculator() {
  const [origin, setOrigin] = useState<Origin>("natural");
  const [shape, setShape] = useState("round");
  const [carat, setCarat] = useState(1);
  const [caratText, setCaratText] = useState("1.00");
  const [color, setColor] = useState("G");
  const [clarity, setClarity] = useState("VS1");
  const [paid, setPaid] = useState("");
  const setCt = (v: number) => { const c = Math.min(MAX_CT, Math.max(MIN_CT, Math.round(v * 100) / 100)); setCarat(c); setCaratText(c.toFixed(2)); };

  const input = useMemo(() => ({ origin, shape, carat, color, clarity }), [origin, shape, carat, color, clarity]);
  const i = useDeferredValue(input);
  const today = useMemo(() => priceAny(i), [i]); // replacement price today
  const paidNum = parseFloat(paid.replace(/[^0-9.]/g, ""));
  const paidGiven = paidNum > 0;
  const base = paidGiven ? paidNum : today.typical; // what the resale share is applied to

  // "Compare today's prices": the same checked link as the price calculators (never an empty page)
  const [link, setLink] = useState<{ key: typeof i; url: string } | null>(null);
  useEffect(() => {
    let on = true;
    (async () => {
      let url = blueNileSearchUrl(i), plan: LinkPlan | null = null;
      if (freshNat(i)) plan = linkPlan(NM, await loadRows("natural", i.shape), i, today.low, today.high, 0.85, "GIA");
      else if (freshLab(i)) plan = linkPlan(LM, await loadRows("lab", i.shape), i, today.low, today.high, 0.6);
      if (plan) url = blueNileSearchUrl(i, plan);
      if (on) setLink({ key: i, url });
    })();
    return () => { on = false; };
  }, [i, today]);
  const url = link && link.key === i ? link.url : blueNileSearchUrl(i);

  const offer = i.origin === "natural" ? `${fmt(base * NATURAL.likelyLow)}–${fmt(base * NATURAL.likelyHigh)}` : `$0–${fmt(base * LAB.roughShare)}`;
  const shapeLabel = SHAPES.find((s) => s.key === i.shape)?.label ?? i.shape;
  const stickyPanel = useStickyIfFits("rs-price-panel");

  const label: React.CSSProperties = { display: "block", fontFamily: "var(--body)", fontSize: "0.68rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.14em", color: "#888", marginBottom: "0.85rem" };
  const card: React.CSSProperties = { background: "#fff", border: "1px solid #ebe7df", padding: "1.5rem" };
  const smallCap: React.CSSProperties = { fontSize: "0.66rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#999", marginBottom: "0.6rem" };
  const srcLink = (s: { name: string; url: string }) => <a href={s.url} target="_blank" rel="noopener noreferrer" style={{ color: "#777" }}>{s.name.split(" — ")[0]}</a>;

  return (
    <div id="calculator" className="dcu" style={{ maxWidth: "1180px", margin: "0 auto", padding: "3rem 1.25rem 4rem", fontFamily: "var(--body)" }}>
      <div className="rs-grid" style={{ display: "grid", gap: "2rem", alignItems: "stretch" }}>

        {/* ───────── Inputs ───────── */}
        <div style={{ ...card, padding: "1.75rem" }}>
          <span style={label}>1. Origin</span>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gap: "6px" }}>
            {(["natural", "lab"] as const).map((o) => (
              <button key={o} type="button" aria-pressed={origin === o} onClick={() => setOrigin(o)} className="dcu-btn" style={{ padding: "10px 0" }}>{o === "natural" ? "Natural" : "Lab-grown"}</button>
            ))}
          </div>

          <span style={{ ...label, marginTop: "1.35rem" }}>2. Shape</span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {SHAPES.map((s) => <button key={s.key} type="button" aria-pressed={shape === s.key} onClick={() => setShape(s.key)} className="dcu-btn">{s.label}</button>)}
          </div>

          <span style={{ ...label, marginTop: "1.35rem" }}>3. Carat weight</span>
          <div style={{ background: "#fafaf8", border: "1px solid #eee", padding: "1rem 1.25rem" }}>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: "6px" }}>
              <input type="number" min={MIN_CT} max={MAX_CT} step="0.01" value={caratText} aria-label="Carat weight (type a value)"
                onChange={(e) => { setCaratText(e.target.value); const v = parseFloat(e.target.value); if (v > 0) setCarat(Math.min(MAX_CT, Math.max(MIN_CT, Math.round(v * 100) / 100))); }}
                onBlur={() => setCaratText(carat.toFixed(2))}
                style={{ width: "5ch", fontFamily: "var(--heading)", fontSize: "2.4rem", fontWeight: 300, color: "#111", border: "none", borderBottom: "1px solid #ddd", background: "transparent", textAlign: "right" }} />
              <span style={{ fontFamily: "var(--heading)", fontSize: "2.4rem", fontWeight: 300, color: "#111" }}>ct</span>
            </div>
            <input type="range" min={MIN_CT} max={MAX_CT} step="0.01" value={carat} aria-label="Carat weight" onChange={(e) => setCt(parseFloat(e.target.value))}
              style={{ width: "100%", accentColor: "#141414", cursor: "pointer", marginTop: "0.5rem", height: "28px" }} />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.68rem", color: "#999" }}><span>{MIN_CT.toFixed(2)} ct</span><span>{MAX_CT.toFixed(2)} ct</span></div>
            <div className="dcu-presets" role="group" aria-label="Popular sizes">
              {[0.5, 1, 1.5, 2, 3].map((v) => <button key={v} type="button" aria-pressed={carat === v} onClick={() => setCt(v)}>{v} ct</button>)}
            </div>
          </div>

          <span style={{ ...label, marginTop: "1.35rem" }}>4. Color</span>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(8, minmax(0,1fr))", gap: "4px" }}>
            {COLORS.map((c) => <button key={c} type="button" aria-pressed={color === c} onClick={() => setColor(c)} className="dcu-btn" style={{ padding: "10px 0" }}>{c}</button>)}
          </div>
          <p className="dcu-help">{color}: {COLOR_HELP[color]}</p>

          <span style={{ ...label, marginTop: "1.35rem" }}>5. Clarity</span>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0,1fr))", gap: "6px" }}>
            {CLARITIES.map((c) => <button key={c} type="button" aria-pressed={clarity === c} onClick={() => setClarity(c)} className="dcu-btn" style={{ padding: "10px 0" }}>{c}</button>)}
          </div>
          <p className="dcu-help">{clarity}: {CLARITY_HELP[clarity]}</p>

          <label htmlFor="rs-paid" style={{ ...label, marginTop: "1.35rem" }}>6. What did you pay? (optional)</label>
          <span style={{ display: "flex", alignItems: "center", border: "1px solid #ddd", padding: "8px 12px", background: "#fff" }}>
            <span style={{ color: "#999" }}>$</span>
            <input id="rs-paid" type="text" inputMode="decimal" placeholder="e.g. 6,500" value={paid} onChange={(e) => setPaid(e.target.value)}
              style={{ border: "none", outline: "none", width: "100%", fontSize: "1rem", marginLeft: "4px", background: "transparent" }} />
          </span>
          <p className="dcu-help">Leave blank to use today&apos;s typical retail price for these specs.</p>
        </div>

        {/* ───────── Result ───────── */}
        <div>
          <div id="rs-price-panel" style={{ background: "#141414", color: "#fff", padding: "2rem 1.75rem", ...stickyPanel }}>
            <p style={{ fontSize: "0.68rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "0.5rem" }}>
              {i.carat.toFixed(2)} ct {shapeLabel} · {i.color}-{i.clarity} · {i.origin === "lab" ? "Lab-grown" : "Natural"}
            </p>
            <p style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.6)", margin: "0 0 0.25rem" }}>Likely resale offer</p>
            <p aria-live="polite" aria-atomic="true" style={{ fontFamily: "var(--heading)", fontSize: "clamp(2.4rem, 6vw, 3.8rem)", fontWeight: 300, lineHeight: 1, margin: "0.25rem 0 0.75rem" }}>{offer}</p>
            {i.origin === "natural" ? (
              <p style={{ fontSize: "0.92rem", color: "rgba(255,255,255,0.7)", marginBottom: "0.5rem" }}>
                That&apos;s {pct(NATURAL.likelyLow)}–{pct(NATURAL.likelyHigh)} of the price, the most common band. Full reported range: {fmt(base * NATURAL.fullLow)}–{fmt(base * NATURAL.fullHigh)}.
              </p>
            ) : (
              <p style={{ fontSize: "0.92rem", color: "rgba(255,255,255,0.7)", marginBottom: "0.5rem" }}>
                Many resale buyers don&apos;t take lab-grown diamonds at all. When they do, lab stones often lose up to 90% of the price.
              </p>
            )}
            <p style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.5)", marginBottom: "1.25rem" }}>
              Based on {paidGiven ? `the ${fmt(base)} you paid` : `today's typical retail price of ${fmt(base)}`}.
            </p>
            <a href={url} target="_blank" rel="sponsored noopener noreferrer" className="dcu-cta">Compare Today&apos;s Prices →</a>
            <p style={{ fontSize: "0.74rem", color: "rgba(255,255,255,0.55)", textAlign: "center", marginTop: "8px", marginBottom: 0 }}>
              Opens {shapeLabel.toLowerCase()} {i.origin === "lab" ? "lab diamonds" : "diamonds"} like yours. Affiliate link. No extra cost to you.
            </p>
          </div>
        </div>
      </div>

      {/* ───────── Details: full width under the calculator ───────── */}
      <div className="rs-two" style={{ display: "grid", gap: "1.25rem", marginTop: "2rem" }}>
        <div style={card}>
          <p style={smallCap}>Replacement price today</p>
          <p style={{ fontFamily: "var(--heading)", fontSize: "2rem", fontWeight: 300, margin: "0 0 0.25rem", color: "#111" }}><a href={url} target="_blank" rel="sponsored noopener noreferrer" style={{ color: "#111", textDecoration: "none" }}>{fmt(today.typical)}</a></p>
          <p style={{ fontSize: "0.85rem", color: "#444", margin: 0, lineHeight: 1.6 }}>
            A similar stone usually sells for {fmt(today.low)}–{fmt(today.high)} today, from {(i.origin === "lab" ? LM : NM).total.toLocaleString("en-US")} real listings checked {monthYear((i.origin === "lab" ? LM : NM).newestPriceDate)}.
            {paidGiven && i.origin === "lab" && today.typical < base && <> That&apos;s {pct(1 - today.typical / base)} below what you paid, which shows how fast lab prices fall.</>}
          </p>
        </div>
        <div style={card}>
          <p style={smallCap}>How to get more when you sell</p>
          <ul style={{ fontSize: "0.88rem", color: "#333", lineHeight: 1.65, paddingLeft: "1.1rem", margin: 0 }}>
            <li>Keep the grading report and receipt. GoBankingRates says paperwork can lift offers by 10 to 20%.</li>
            <li>Get several offers. One ring tested by The Diamond Pro drew offers from 22% to 41% of its price.</li>
            <li>Protect the stone. Even a small chip can cut value by 10 to 20%, per GoBankingRates.</li>
            {i.origin === "lab" && <li>Ask the original retailer about upgrade or buyback programs. Some exist, but they usually require spending more.</li>}
          </ul>
        </div>
        <p style={{ fontSize: "0.72rem", color: "#999", lineHeight: 1.6, margin: 0, gridColumn: "1 / -1" }}>
          These are typical ranges from published sources, not a quote or a prediction. Sources: {srcLink(SOURCES.diamondPro)}, {srcLink(SOURCES.goBankingRates)}, {srcLink(SOURCES.jck)}.
        </p>
      </div>

      <StickyPriceBar watchId="rs-price-panel" price={offer} sub="likely resale offer" href={url} label="Compare prices" />
      <style>{CALC_CSS}</style>
      <style>{`
        .rs-grid { grid-template-columns: 1fr; }
        .rs-two { grid-template-columns: 1fr; }
        @media (min-width: 960px) {
          .rs-grid { grid-template-columns: minmax(330px, 400px) 1fr; }
          .rs-two { grid-template-columns: 1fr 1fr; }
        }
      `}</style>
    </div>
  );
}
