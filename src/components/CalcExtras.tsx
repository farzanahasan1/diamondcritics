"use client";
// Shared extras for the price calculators: a price-quote checker and a simple comparison ladder.
import { useState } from "react";

const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const card: React.CSSProperties = { background: "#fff", border: "1px solid #ebe7df", padding: "1.5rem", textAlign: "left" };
const smallCap: React.CSSProperties = { fontSize: "0.66rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#999", marginBottom: "0.6rem" };

/** "Got a price quote? Check it" — places a quoted price against the estimate range. */
export function QuoteCheck({ low, mid, high, what, hint }: { low: number; mid: number; high: number; what: string; hint?: string }) {
  const [quote, setQuote] = useState("");
  const q = parseFloat(quote.replace(/[^0-9.]/g, ""));
  const verdict = !(q > 0) ? null
    : q < low * 0.9 ? { tag: "Unusually low", color: "#a05a00", text: `Below most ${what}. Check the grading report and the exact specs before you pay.` }
    : q <= mid ? { tag: "Good price", color: "#2e7d32", text: `At or below the middle price of ${fmt(mid)} for these specs.` }
    : q <= high * 1.1 ? { tag: "Fair, but you can do better", color: "#a05a00", text: `Above the middle of ${fmt(mid)}. Most ${what} sell for ${fmt(low)}–${fmt(high)}.` }
    : q <= high * 2 ? { tag: "High", color: "#b3261e", text: `Well above the ${fmt(low)}–${fmt(high)} range for these specs. Ask what justifies the extra.` }
    : { tag: "Very high", color: "#b3261e", text: `More than twice what ${what} usually sell for. Check whether the quote includes a setting.` };
  return (
    <div style={card}>
      <p style={smallCap}>Got a price quote? Check it</p>
      <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.85rem", color: "#333", flexWrap: "wrap" }}>
        <span>Price you were quoted</span>
        <span style={{ display: "flex", alignItems: "center", border: "1px solid #ddd", padding: "6px 10px", flex: 1, maxWidth: "200px" }}>
          <span style={{ color: "#999" }}>$</span>
          <input inputMode="decimal" value={quote} onChange={(e) => setQuote(e.target.value)} placeholder="e.g. 2500" aria-label="Price you were quoted, in dollars"
            style={{ border: "none", outline: "none", width: "100%", fontSize: "0.95rem", marginLeft: "4px", background: "transparent" }} />
        </span>
      </label>
      {verdict && <p style={{ fontSize: "0.88rem", color: "#333", lineHeight: 1.6, marginTop: "0.75rem", marginBottom: 0 }}><strong style={{ color: verdict.color }}>{verdict.tag}.</strong> {verdict.text}</p>}
      <p style={{ fontSize: "0.7rem", color: "#999", lineHeight: 1.5, marginTop: "0.6rem", marginBottom: 0 }}>{hint ?? "Set the details above to match the stone first."}</p>
    </div>
  );
}

/** A small table comparing the same stone across one changing detail (size, color, clarity…). */
export function Ladder({ title, rows, current, note, perUnit }: {
  title: string;
  rows: { key: string; label: string; price: number; per?: number }[];
  current: string;
  note?: string;
  perUnit?: string;
}) {
  const cur = rows.find((r) => r.key === current)?.price;
  return (
    <div style={card}>
      <p style={smallCap}>{title}</p>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key} style={{ borderBottom: "1px solid #f0f0f0", fontWeight: r.key === current ? 700 : 400 }}>
              <td style={{ padding: "7px 0" }}>{r.label}{r.key === current ? " (yours)" : ""}</td>
              <td style={{ padding: "7px 0", textAlign: "right" }}>{fmt(r.price)}</td>
              {perUnit && <td style={{ padding: "7px 0 7px 10px", textAlign: "right", color: "#999", fontSize: "0.75rem", whiteSpace: "nowrap" }}>{r.per ? `${fmt(r.per)}${perUnit}` : ""}</td>}
              {!perUnit && cur !== undefined && <td style={{ padding: "7px 0 7px 10px", textAlign: "right", color: "#999", fontSize: "0.75rem", whiteSpace: "nowrap" }}>{r.key === current ? "" : Math.round(r.price) === Math.round(cur) ? "same" : `${r.price > cur ? "+" : "−"}${fmt(Math.abs(r.price - cur))}`}</td>}
            </tr>
          ))}
        </tbody>
      </table>
      {note && <p style={{ fontSize: "0.7rem", color: "#999", lineHeight: 1.5, marginTop: "0.5rem", marginBottom: 0 }}>{note}</p>}
    </div>
  );
}
