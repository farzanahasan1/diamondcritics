"use client";
import { useState } from "react";
import model from "@/data/price-model.json";
import { estimatePrice, blueNileSearchUrl, type PriceModel, type Origin, type Estimate } from "@/lib/priceModel";
import { NATURAL, LAB, SOURCES } from "@/lib/resale";

const M = model as unknown as PriceModel;

const SHAPES: { key: string; label: string }[] = [
  { key: "round", label: "Round" }, { key: "oval", label: "Oval" }, { key: "cushion", label: "Cushion" },
  { key: "princess", label: "Princess" }, { key: "emerald", label: "Emerald" }, { key: "pear", label: "Pear" },
  { key: "radiant", label: "Radiant" }, { key: "asscher", label: "Asscher" }, { key: "marquise", label: "Marquise" },
  { key: "heart", label: "Heart" },
];
const COLORS = ["D", "E", "F", "G", "H", "I", "J", "K"];
const CLARITIES = ["FL", "IF", "VVS1", "VVS2", "VS1", "VS2", "SI1", "SI2"];
const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const pct = (x: number) => Math.round(x * 100) + "%";
const monthYear = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

interface Result {
  origin: Origin;
  base: number;           // what the resale % is applied to
  paidGiven: boolean;
  today: Estimate;        // replacement price today (our price model)
  link: string;
  label: string;
}

export default function ResaleCalculator() {
  const [origin, setOrigin] = useState<Origin>("natural");
  const [shape, setShape] = useState("round");
  const [carat, setCarat] = useState(1.0);
  const [color, setColor] = useState("G");
  const [clarity, setClarity] = useState("VS1");
  const [paid, setPaid] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  function calculate() {
    const input = { origin, shape, carat, color, clarity };
    const today = estimatePrice(M, input);
    const paidNum = parseFloat(paid.replace(/[^0-9.]/g, ""));
    const paidGiven = paidNum > 0;
    const label = `${carat.toFixed(2)}ct ${SHAPES.find((s) => s.key === shape)?.label} · ${color}-${clarity} · ${origin === "lab" ? "Lab-Grown" : "Natural"}`;
    setResult({ origin, base: paidGiven ? paidNum : today.typical, paidGiven, today, link: blueNileSearchUrl(input), label });
    setTimeout(() => document.getElementById("resale-result")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  const sLabel: React.CSSProperties = { display: "block", fontFamily: "var(--body)", fontSize: "0.68rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.14em", color: "#888", marginTop: "2.5rem", marginBottom: "1rem" };
  const btnOn: React.CSSProperties = { background: "#141414", color: "#fff", border: "1px solid #141414" };
  const btnOff: React.CSSProperties = { background: "#fff", color: "#444", border: "1px solid #e0e0e0" };
  const btn: React.CSSProperties = { cursor: "pointer", fontFamily: "var(--body)", fontSize: "0.82rem", fontWeight: 500, padding: "10px 22px", transition: "all 0.2s" };
  const r = result;
  const srcLink = (s: { name: string; url: string }) => (
    <a href={s.url} target="_blank" rel="noopener noreferrer" style={{ color: "#777" }}>{s.name.split(" — ")[0]}</a>
  );

  return (
    <div style={{ maxWidth: "780px", margin: "0 auto", padding: "3rem 1.5rem 5rem", fontFamily: "var(--body)", textAlign: "center" }}>

      <span style={sLabel}>1. Diamond Origin</span>
      <div style={{ display: "flex", justifyContent: "center", gap: "10px", flexWrap: "wrap" }}>
        {(["natural", "lab"] as const).map((o) => (
          <button key={o} type="button" aria-pressed={origin === o} onClick={() => setOrigin(o)} style={{ ...btn, ...(origin === o ? btnOn : btnOff) }}>
            {o === "natural" ? "Natural Diamond" : "Lab-Grown Diamond"}
          </button>
        ))}
      </div>

      <span style={sLabel}>2. Shape</span>
      <div style={{ display: "flex", justifyContent: "center", gap: "8px", flexWrap: "wrap", maxWidth: "600px", margin: "0 auto" }}>
        {SHAPES.map((s) => (
          <button key={s.key} type="button" aria-pressed={shape === s.key} onClick={() => setShape(s.key)} style={{ ...btn, padding: "8px 14px", fontSize: "0.78rem", ...(shape === s.key ? btnOn : btnOff) }}>{s.label}</button>
        ))}
      </div>

      <span style={sLabel}>3. Carat Weight</span>
      <div style={{ maxWidth: "520px", margin: "0 auto", background: "#fafafa", padding: "1.5rem 2rem", border: "1px solid #ebebeb" }}>
        <input type="range" min="0.3" max="10" step="0.01" value={carat} aria-label="Carat weight"
          onChange={(e) => setCarat(parseFloat(e.target.value))} style={{ width: "100%", accentColor: "#141414", cursor: "pointer" }} />
        <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline", gap: "8px", marginTop: "0.75rem" }}>
          <input type="number" min="0.3" max="10" step="0.01" value={carat} aria-label="Carat weight (type a value)"
            onChange={(e) => { const v = parseFloat(e.target.value); if (!isNaN(v)) setCarat(Math.min(10, Math.max(0.3, v))); }}
            style={{ width: "5.5ch", fontFamily: "var(--heading)", fontSize: "2.2rem", fontWeight: 300, color: "#111", border: "none", borderBottom: "1px solid #ddd", background: "transparent", textAlign: "right" }} />
          <span style={{ fontFamily: "var(--heading)", fontSize: "2.2rem", fontWeight: 300, color: "#111" }}>ct</span>
        </div>
      </div>

      <span style={sLabel}>4. Color</span>
      <div style={{ display: "flex", justifyContent: "center", gap: "8px", flexWrap: "wrap" }}>
        {COLORS.map((c) => (
          <button key={c} type="button" aria-pressed={color === c} onClick={() => setColor(c)} style={{ ...btn, padding: "10px 16px", fontWeight: 600, ...(color === c ? btnOn : btnOff) }}>{c}</button>
        ))}
      </div>

      <span style={sLabel}>5. Clarity</span>
      <div style={{ display: "flex", justifyContent: "center", gap: "8px", flexWrap: "wrap" }}>
        {CLARITIES.map((c) => (
          <button key={c} type="button" aria-pressed={clarity === c} onClick={() => setClarity(c)} style={{ ...btn, padding: "10px 14px", fontWeight: 600, ...(clarity === c ? btnOn : btnOff) }}>{c}</button>
        ))}
      </div>

      <span style={sLabel}>6. What Did You Pay? (optional)</span>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <input type="text" inputMode="decimal" placeholder="e.g. 6,500" value={paid} aria-label="What you paid, in US dollars"
          onChange={(e) => setPaid(e.target.value)}
          style={{ width: "220px", padding: "12px 14px", fontSize: "1rem", border: "1px solid #ddd", textAlign: "center" }} />
      </div>
      <p style={{ fontSize: "0.75rem", color: "#999", marginTop: "0.5rem" }}>Leave blank to use today&apos;s typical retail price for these specs.</p>

      <button type="button" onClick={calculate} style={{ display: "block", width: "100%", maxWidth: "400px", margin: "2rem auto 0", background: "#141414", color: "#fff", fontFamily: "var(--heading)", fontWeight: 300, fontSize: "1.2rem", letterSpacing: "0.05em", padding: "22px", border: "none", cursor: "pointer" }}>
        Estimate Resale Value
      </button>

      {r && (
        <div id="resale-result" aria-live="polite" style={{ marginTop: "4rem", padding: "3rem 2rem", border: "1px solid #141414", background: "#fff" }}>
          <p style={{ fontSize: "0.68rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "#888", marginBottom: "0.5rem" }}>{r.label}</p>
          <p style={{ fontSize: "0.8rem", color: "#888", marginBottom: "1.5rem" }}>
            Based on {r.paidGiven ? `the ${fmt(r.base)} you paid` : `today's typical retail price of ${fmt(r.base)}`}
          </p>

          {r.origin === "natural" ? (
            <>
              <p style={{ fontSize: "0.72rem", color: "#888", marginBottom: "0.5rem" }}>Likely resale offer</p>
              <p style={{ fontFamily: "var(--heading)", fontSize: "clamp(2.4rem, 7vw, 4rem)", fontWeight: 300, color: "#111", lineHeight: 1, marginBottom: "0.75rem" }}>
                {fmt(r.base * NATURAL.likelyLow)}–{fmt(r.base * NATURAL.likelyHigh)}
              </p>
              <p style={{ fontSize: "0.95rem", color: "#444", marginBottom: "0.5rem" }}>
                That&apos;s {pct(NATURAL.likelyLow)}–{pct(NATURAL.likelyHigh)} of the price, the most common band.
              </p>
              <p style={{ fontSize: "0.85rem", color: "#666" }}>
                Full reported range: {fmt(r.base * NATURAL.fullLow)}–{fmt(r.base * NATURAL.fullHigh)} ({pct(NATURAL.fullLow)}–{pct(NATURAL.fullHigh)}).
              </p>
            </>
          ) : (
            <>
              <p style={{ fontSize: "0.72rem", color: "#888", marginBottom: "0.5rem" }}>Likely resale offer</p>
              <p style={{ fontFamily: "var(--heading)", fontSize: "clamp(2.4rem, 7vw, 4rem)", fontWeight: 300, color: "#111", lineHeight: 1, marginBottom: "0.75rem" }}>
                $0–{fmt(r.base * LAB.roughShare)}
              </p>
              <p style={{ fontSize: "0.95rem", color: "#444", lineHeight: 1.6, maxWidth: "560px", margin: "0 auto" }}>
                Many resale buyers don&apos;t accept lab-grown diamonds at all. When they do, lab-grown stones often lose up to 90% of the purchase price. Plan on getting little or nothing back.
              </p>
            </>
          )}

          <div style={{ marginTop: "2rem", padding: "1.25rem 1.5rem", background: "#fafafa", border: "1px solid #eee", textAlign: "left" }}>
            <p style={{ fontSize: "0.68rem", fontWeight: 600, letterSpacing: "0.14em", textTransform: "uppercase", color: "#888", marginBottom: "0.5rem" }}>Replacement price today</p>
            <p style={{ fontSize: "0.95rem", color: "#333", lineHeight: 1.6, margin: 0 }}>
              A similar stone lists for about <strong>{fmt(r.today.typical)}</strong> today (usually {fmt(r.today.low)}–{fmt(r.today.high)}), from our price model of {(M.models[r.origin].n).toLocaleString("en-US")} real listings checked through {monthYear(M.newestPriceDate)}.
              {r.paidGiven && r.origin === "lab" && r.today.typical < r.base && (
                <> That&apos;s {pct(1 - r.today.typical / r.base)} below what you paid, which shows how fast lab-grown prices fall.</>
              )}
            </p>
          </div>

          <div style={{ marginTop: "1.5rem", textAlign: "left" }}>
            <p style={{ fontSize: "0.68rem", fontWeight: 600, letterSpacing: "0.14em", textTransform: "uppercase", color: "#888", marginBottom: "0.5rem" }}>How to get more when you sell</p>
            <ul style={{ fontSize: "0.9rem", color: "#333", lineHeight: 1.7, paddingLeft: "1.1rem", margin: 0 }}>
              <li>Keep the grading report and receipt. GoBankingRates says paperwork can lift offers by 10 to 20%.</li>
              <li>Get several offers. One ring tested by The Diamond Pro drew offers from 22% to 41% of its price.</li>
              <li>Protect the stone. Even a small chip can cut value by 10 to 20%, per GoBankingRates.</li>
              {r.origin === "lab" && <li>Ask the original retailer about upgrade or buyback programs. Some exist, but they usually require spending more.</li>}
            </ul>
          </div>

          <a href={r.link} target="_blank" rel="sponsored noopener noreferrer"
            style={{ display: "block", marginTop: "2rem", padding: "16px", background: "#141414", color: "#fff", fontSize: "0.8rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", textDecoration: "none" }}>
            Compare Today&apos;s Prices on Blue Nile →
          </a>
          <p style={{ fontSize: "0.7rem", color: "#bbb", marginTop: "8px" }}>Affiliate link — no extra cost to you.</p>

          <p style={{ fontSize: "0.72rem", color: "#999", lineHeight: 1.6, marginTop: "1.5rem", textAlign: "left" }}>
            These are typical ranges from published sources, not a quote or a prediction. Sources: {srcLink(SOURCES.diamondPro)}, {srcLink(SOURCES.goBankingRates)}, {srcLink(SOURCES.jck)}.
          </p>
        </div>
      )}
    </div>
  );
}
