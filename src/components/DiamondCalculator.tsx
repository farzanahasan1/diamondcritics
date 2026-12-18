"use client";
import { useState } from "react";
import model from "@/data/price-model.json";
import { QuoteCheck, Ladder } from "@/components/CalcExtras";
import { NATURAL, LAB } from "@/lib/resale";
import lModel from "@/data/lab-model.json";
import { labBand, labCaratRange, labConfidence, labMatches, labStoneUrl, LAB_COLORS, LAB_CLARITIES, type LabModel, type LabRow } from "@/lib/labModel";
import {
  estimatePrice, blueNileSearchUrl, findMatches, buyingTips,
  type PriceModel, type Origin, type Estimate, type Match, type StoneRow,
} from "@/lib/priceModel";

const M = model as unknown as PriceModel;
const LM = lModel as unknown as LabModel;

// Lab-grown prices come from the fresh one-day lab snapshot (same as the Lab Diamond Price Calculator)
// whenever we have enough fresh stones for that grade, shape and size. Otherwise: the older blended model.
type In = { origin: Origin; shape: string; carat: number; color: string; clarity: string };
// Fresh lab data covers this shape and size (any grade).
function freshLabSize(i: In): boolean {
  if (i.origin !== "lab" || !LM.curves[i.shape]) return false;
  const [lo, hi] = labCaratRange(LM, i.shape);
  return i.carat >= lo && i.carat <= hi;
}
// …and this exact grade too (used for real-stone matches).
function freshLab(i: In): boolean {
  return freshLabSize(i) && LAB_COLORS.includes(i.color) && LAB_CLARITIES.includes(i.clarity);
}
const nearestIn = (list: string[], order: string[], g: string) =>
  list.reduce((best, x) => (Math.abs(order.indexOf(x) - order.indexOf(g)) < Math.abs(order.indexOf(best) - order.indexOf(g)) ? x : best), list[0]);
function priceAny(i: In): Estimate {
  if (!freshLabSize(i)) return estimatePrice(M, i);
  // Grades with too few fresh lab stones (I–K color, SI2): start from the nearest fresh grade and apply only the
  // older model's grade-to-grade price difference, so a lower grade can never cost more than a higher one.
  const color = LAB_COLORS.includes(i.color) ? i.color : nearestIn(LAB_COLORS, COLORS, i.color);
  const clarity = LAB_CLARITIES.includes(i.clarity) ? i.clarity : nearestIn(LAB_CLARITIES, CLARITIES, i.clarity);
  const shifted = color !== i.color || clarity !== i.clarity;
  const ratio = shifted ? Math.min(1, estimatePrice(M, i).typical / estimatePrice(M, { ...i, color, clarity }).typical) : 1;
  const li = { shape: i.shape, carat: i.carat, color, clarity, lab: "IGI" };
  const b = labBand(LM, li);
  const c = shifted ? "Limited" : labConfidence(LM, li, b.neff).label;
  const r10 = (v: number) => Math.round((v * ratio) / 10) * 10;
  const notes = [`Lab price from ${LM.total.toLocaleString("en-US")} lab diamonds priced on ${monthYear(LM.newestPriceDate)} (IGI-graded; GIA-graded costs about 20% more).`];
  if (shifted) notes.push(`Few lab diamonds sell in ${i.color}-${i.clarity}, so this starts from ${color}-${clarity} and adjusts for the lower grade.`);
  return { typical: r10(b.p50), low: r10(b.p10), high: r10(b.p90), confidence: c === "High" ? "high" : c === "Medium" ? "medium" : "low", notes };
}
const labRowsCache: Record<string, LabRow[]> = {};
async function loadLabRows(shape: string): Promise<LabRow[]> {
  if (labRowsCache[shape]) return labRowsCache[shape];
  try { labRowsCache[shape] = await (await fetch(`/data/lab-stones-${shape}.json`)).json(); } catch { labRowsCache[shape] = []; }
  return labRowsCache[shape];
}

const SHAPES: { key: string; label: string }[] = [
  { key: "round", label: "Round" }, { key: "oval", label: "Oval" }, { key: "cushion", label: "Cushion" },
  { key: "princess", label: "Princess" }, { key: "emerald", label: "Emerald" }, { key: "pear", label: "Pear" },
  { key: "radiant", label: "Radiant" }, { key: "asscher", label: "Asscher" }, { key: "marquise", label: "Marquise" },
  { key: "heart", label: "Heart" },
];
const COLORS = ["D", "E", "F", "G", "H", "I", "J", "K"];
const CLARITIES = ["FL", "IF", "VVS1", "VVS2", "VS1", "VS2", "SI1", "SI2"];
const fmt = (n: number) => "$" + n.toLocaleString("en-US");
const monthYear = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

function ShapeIcon({ shape, active }: { shape: string; active: boolean }) {
  const c = active ? "#111" : "#999";
  const w = "0.6";
  switch (shape) {
    case "round": return <svg viewBox="0 0 21 20" fill="none" width="32" height="32"><circle cx="10.5" cy="10" r="7.5" stroke={c} strokeWidth={w}/></svg>;
    case "princess": return <svg viewBox="0 0 21 20" fill="none" width="32" height="32"><rect x="3" y="2.5" width="15" height="15" stroke={c} strokeWidth={w}/></svg>;
    case "cushion": return <svg viewBox="0 0 21 20" fill="none" width="32" height="32"><rect x="3" y="2.5" width="15" height="15" rx="4" stroke={c} strokeWidth={w}/></svg>;
    case "oval": return <svg viewBox="0 0 21 20" fill="none" width="32" height="32"><ellipse cx="10.5" cy="10" rx="5.5" ry="8" stroke={c} strokeWidth={w}/></svg>;
    case "emerald": return <svg viewBox="0 0 21 20" fill="none" width="32" height="32"><path d="M6.5 2.5h8l2.5 2.5v10l-2.5 2.5h-8L4 15V5l2.5-2.5Z" stroke={c} strokeWidth={w}/></svg>;
    case "pear": return <svg viewBox="0 0 21 20" fill="none" width="32" height="32"><path d="M10.5 18c-3 0-5-2.5-5-5.5 0-2.5 1.5-5 3-7l2-3.5 2 3.5c1.5 2 3 4.5 3 7 0 3-2 5.5-5 5.5Z" stroke={c} strokeWidth={w}/></svg>;
    case "asscher": return <svg viewBox="0 0 21 20" fill="none" width="32" height="32"><path d="M7 2.5h7l3 3v9l-3 3H7l-3-3v-9l3-3Z" stroke={c} strokeWidth={w}/></svg>;
    case "heart": return <svg viewBox="0 0 21 20" fill="none" width="32" height="32"><path d="M10.5 16.5S3 11 3 6.5a4 4 0 0 1 7.5-1.9A4 4 0 0 1 18 6.5C18 11 10.5 16.5 10.5 16.5Z" stroke={c} strokeWidth={w}/></svg>;
    case "radiant": return <svg viewBox="0 0 21 20" fill="none" width="32" height="32"><path d="M7 2.5h7l2.5 2.5v10L14 17.5H7L4.5 15V5L7 2.5Z" stroke={c} strokeWidth={w}/></svg>;
    case "marquise": return <svg viewBox="0 0 21 20" fill="none" width="32" height="32"><path d="M10.5 2 C7 5 3 7.5 3 10 3 12.5 7 15 10.5 18 14 15 18 12.5 18 10 18 7.5 14 5 10.5 2Z" stroke={c} strokeWidth={w}/></svg>;
    default: return null;
  }
}

interface Result {
  est: Estimate;
  other: Estimate;
  link: string;
  tips: string[];
  matches: Match[] | null; // null while loading
  input: { origin: Origin; shape: string; carat: number; color: string; clarity: string };
}

let stonesCache: StoneRow[] | null = null;
async function loadStones(): Promise<StoneRow[]> {
  if (stonesCache) return stonesCache;
  try {
    const res = await fetch("/data/calc-stones.json");
    const data = await res.json();
    stonesCache = data.stones as StoneRow[];
  } catch {
    stonesCache = [];
  }
  return stonesCache;
}

const CONFIDENCE: Record<Estimate["confidence"], { label: string; color: string }> = {
  high: { label: "High confidence — plenty of real stones like this in our data", color: "#3f7a5a" },
  medium: { label: "Medium confidence — fewer real stones like this in our data", color: "#9a7b4f" },
  low: { label: "Rough estimate — limited data for this combination", color: "#b5523b" },
};

export default function DiamondCalculator() {
  const [origin, setOrigin] = useState<Origin>("natural");
  const [shape, setShape] = useState("round");
  const [carat, setCarat] = useState(1.0);
  const [color, setColor] = useState("G");
  const [clarity, setClarity] = useState("VS1");
  const [result, setResult] = useState<Result | null>(null);

  async function calculate() {
    const input = { origin, shape, carat, color, clarity };
    const est = priceAny(input);
    const other = priceAny({ ...input, origin: origin === "lab" ? "natural" : "lab" });
    setResult({ est, other, link: blueNileSearchUrl(input), tips: buyingTips(input), matches: null, input });
    setTimeout(() => document.getElementById("calc-result")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    const stones = await loadStones();
    let matches: Match[] = findMatches(M, stones, input);
    if (freshLab(input)) {
      const rows = await loadLabRows(input.shape);
      matches = labMatches(LM, rows, { shape: input.shape, carat: input.carat, color: input.color, clarity: input.clarity, lab: "IGI" }, est.typical, 3)
        .map((m) => ({ id: String(m.id), carat: m.ct, color: m.color, clarity: m.clarity, price: m.price, date: LM.newestPriceDate, url: labStoneUrl(m.id) }));
    }
    setResult((r) => (r && r.input === input ? { ...r, matches } : r));
  }

  const sLabel: React.CSSProperties = { display: "block", fontFamily: "var(--body)", fontSize: "0.68rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.14em", color: "#888", marginTop: "2.5rem", marginBottom: "1rem" };
  const btnOn: React.CSSProperties = { background: "#141414", color: "#fff", border: "1px solid #141414" };
  const btnOff: React.CSSProperties = { background: "#fff", color: "#444", border: "1px solid #e0e0e0" };
  const btn: React.CSSProperties = { cursor: "pointer", fontFamily: "var(--body)", fontSize: "0.82rem", fontWeight: 500, padding: "10px 22px", transition: "all 0.2s" };
  const m = M.models[origin];
  const r = result;
  const shapeLabel = (s: string) => SHAPES.find((x) => x.key === s)?.label ?? s;
  // Extras: what each grade costs, the "just under the round number" saving, and resale.
  const ROUND = [0.5, 0.75, 1, 1.5, 2, 3, 4, 5];
  const xtra = r && (() => {
    const i = r.input;
    const colorRows = COLORS.map((c) => ({ key: c, label: `${c} color`, price: priceAny({ ...i, color: c }).typical }));
    const clarityRows = CLARITIES.map((c) => ({ key: c, label: c, price: priceAny({ ...i, clarity: c }).typical }));
    const step = ROUND.find((t) => i.carat >= t && i.carat < t * 1.08);
    const under = step ? (() => {
      const alt = Math.round(step * 0.92 * 100) / 100;
      const p = priceAny({ ...i, carat: alt }).typical;
      return { alt, p, save: r.est.typical - p, smaller: Math.round((1 - Math.cbrt(alt / i.carat)) * 1000) / 10 };
    })() : null;
    const resale = i.origin === "natural"
      ? { lo: r.est.typical * NATURAL.likelyLow, hi: r.est.typical * NATURAL.likelyHigh, text: "Most diamonds resell for 30% to 50% of retail, per published resale data." }
      : { lo: 0, hi: r.est.typical * LAB.roughShare, text: "Lab-grown diamonds often lose up to 90% of the purchase price, and many buyers won't take them." };
    return { colorRows, clarityRows, under, resale };
  })();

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

      <span style={sLabel}>2. Shape: <span style={{ color: "#111" }}>{shapeLabel(shape)}</span></span>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: "clamp(4px, 2vw, 10px)", maxWidth: "520px", margin: "0 auto" }}>
        {SHAPES.map((s) => (
          <button key={s.key} type="button" aria-pressed={shape === s.key} onClick={() => setShape(s.key)} style={{
            border: shape === s.key ? "1.5px solid #141414" : "1px solid #e0e0e0",
            background: shape === s.key ? "#f8f8f8" : "#fff",
            padding: "12px 4px 8px", minWidth: 0, cursor: "pointer", transition: "all 0.2s",
            display: "flex", flexDirection: "column", alignItems: "center", gap: "6px",
          }}>
            <ShapeIcon shape={s.key} active={shape === s.key} />
            <span style={{ fontFamily: "var(--body)", fontSize: "0.6rem", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: shape === s.key ? "#111" : "#aaa" }}>{s.label}</span>
          </button>
        ))}
      </div>

      <span style={sLabel}>3. Carat Weight</span>
      <div style={{ maxWidth: "520px", margin: "0 auto", background: "#fafafa", padding: "2rem", border: "1px solid #ebebeb" }}>
        <input type="range" min="0.3" max="10" step="0.01" value={carat} aria-label="Carat weight"
          onChange={(e) => setCarat(parseFloat(e.target.value))}
          style={{ width: "100%", accentColor: "#141414", cursor: "pointer" }} />
        <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline", gap: "8px", marginTop: "1rem" }}>
          <input type="number" min="0.3" max="10" step="0.01" value={carat} aria-label="Carat weight (type a value)"
            onChange={(e) => { const v = parseFloat(e.target.value); if (!isNaN(v)) setCarat(Math.min(10, Math.max(0.3, v))); }}
            style={{ width: "5.5ch", fontFamily: "var(--heading)", fontSize: "2.5rem", fontWeight: 300, color: "#111", border: "none", borderBottom: "1px solid #ddd", background: "transparent", textAlign: "right" }} />
          <span style={{ fontFamily: "var(--heading)", fontSize: "2.5rem", fontWeight: 300, color: "#111" }}>ct</span>
        </div>
      </div>

      <span style={sLabel}>4. Color Grade</span>
      <div style={{ display: "flex", justifyContent: "center", gap: "8px", flexWrap: "wrap" }}>
        {COLORS.map((c) => (
          <button key={c} type="button" aria-pressed={color === c} onClick={() => setColor(c)} style={{ ...btn, padding: "10px 18px", fontWeight: 600, ...(color === c ? btnOn : btnOff) }}>{c}</button>
        ))}
      </div>

      <span style={sLabel}>5. Clarity Grade</span>
      <div style={{ display: "flex", justifyContent: "center", gap: "8px", flexWrap: "wrap" }}>
        {CLARITIES.map((c) => (
          <button key={c} type="button" aria-pressed={clarity === c} onClick={() => setClarity(c)} style={{ ...btn, padding: "10px 16px", fontWeight: 600, ...(clarity === c ? btnOn : btnOff) }}>{c}</button>
        ))}
      </div>

      <p style={{ fontSize: "0.75rem", color: "#999", marginTop: "2rem", lineHeight: 1.6 }}>
        Estimates assume an Ideal, Excellent or Very Good cut. Trained on {m.n.toLocaleString("en-US")} real {origin === "lab" ? "lab-grown" : "natural"} listings, prices checked through {monthYear(M.newestPriceDate)}.
      </p>

      <button type="button" onClick={calculate} style={{ display: "block", width: "100%", maxWidth: "400px", margin: "1.5rem auto 0", background: "#141414", color: "#fff", fontFamily: "var(--heading)", fontWeight: 300, fontSize: "1.2rem", letterSpacing: "0.05em", padding: "22px", border: "none", cursor: "pointer" }}>
        Estimate the Price
      </button>

      {r && (
        <div id="calc-result" aria-live="polite" style={{ marginTop: "4rem", padding: "3rem 2rem", border: "1px solid #141414", background: "#fff", textAlign: "center" }}>
          <p style={{ fontSize: "0.68rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "#888", marginBottom: "0.5rem" }}>
            {r.input.carat.toFixed(2)}ct {shapeLabel(r.input.shape)} · {r.input.color}-{r.input.clarity} · {r.input.origin === "lab" ? "Lab-Grown" : "Natural"}
          </p>
          <p style={{ fontSize: "0.72rem", color: "#888", marginBottom: "0.75rem" }}>Typical retail price</p>
          <p style={{ fontFamily: "var(--heading)", fontSize: "clamp(2.8rem, 8vw, 4.5rem)", fontWeight: 300, color: "#111", lineHeight: 1, marginBottom: "0.75rem" }}>
            {fmt(r.est.typical)}
          </p>
          <p style={{ fontSize: "0.95rem", color: "#444", marginBottom: "0.5rem" }}>
            Most stones like this list between <strong>{fmt(r.est.low)}</strong> and <strong>{fmt(r.est.high)}</strong>.
          </p>
          <p style={{ fontSize: "0.75rem", color: "#999", marginBottom: "1.25rem" }}>About 8 in 10 real listings fall inside this range in our tests.</p>
          <p style={{ display: "inline-block", fontSize: "0.72rem", fontWeight: 600, color: CONFIDENCE[r.est.confidence].color, border: `1px solid ${CONFIDENCE[r.est.confidence].color}`, padding: "6px 12px", marginBottom: "1rem" }}>
            {CONFIDENCE[r.est.confidence].label}
          </p>
          {r.est.notes.length > 0 && (
            <ul style={{ listStyle: "none", padding: 0, margin: "0 auto 1.25rem", maxWidth: "560px", fontSize: "0.78rem", color: "#777", lineHeight: 1.6 }}>
              {r.est.notes.map((n) => <li key={n}>{n}</li>)}
            </ul>
          )}
          <p style={{ fontSize: "0.85rem", color: "#555", marginBottom: "2rem" }}>
            Same specs {r.input.origin === "lab" ? "natural" : "lab-grown"}: about <strong>{fmt(r.other.typical)}</strong>
          </p>
          <p style={{ fontSize: "0.85rem", color: "#555", marginTop: "-1.25rem", marginBottom: "2rem" }}>
            That&apos;s about <strong>{fmt(Math.round(r.est.typical / r.input.carat))}</strong> per carat.
          </p>
          <div style={{ marginBottom: "2rem" }}>
            <QuoteCheck low={r.est.low} mid={r.est.typical} high={r.est.high} what="diamonds like this" hint="Set the origin, shape, carat, color and clarity above to match the stone, then press Estimate." />
          </div>

          <a href={r.link} target="_blank" rel="sponsored noopener noreferrer"
            style={{ display: "block", padding: "18px", background: "#141414", color: "#fff", fontSize: "0.82rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", textDecoration: "none" }}>
            See Matching Diamonds →
          </a>
          <p style={{ fontSize: "0.7rem", color: "#bbb", marginTop: "10px" }}>
            Opens {r.input.color} or better, {r.input.clarity} or better, {(r.input.carat * 0.95).toFixed(2)}–{(r.input.carat * 1.05).toFixed(2)}ct. Affiliate link — no extra cost to you.
          </p>

          <div style={{ marginTop: "2.5rem", textAlign: "left" }}>
            <p style={{ fontSize: "0.68rem", fontWeight: 600, letterSpacing: "0.14em", textTransform: "uppercase", color: "#888", marginBottom: "0.75rem" }}>Real stones from our price checks</p>
            {r.matches === null && <p style={{ fontSize: "0.85rem", color: "#999" }}>Loading…</p>}
            {r.matches !== null && r.matches.length === 0 && (
              <p style={{ fontSize: "0.85rem", color: "#777", lineHeight: 1.6 }}>No close match in our recent price checks. The button above shows every stone that fits.</p>
            )}
            {r.matches !== null && r.matches.length > 0 && (
              <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {r.matches.map((s) => (
                  <li key={s.id} style={{ borderTop: "1px solid #eee", padding: "12px 0", display: "flex", justifyContent: "space-between", gap: "12px", flexWrap: "wrap", alignItems: "baseline" }}>
                    <span style={{ fontSize: "0.9rem", color: "#222" }}>
                      {s.carat.toFixed(2)}ct {shapeLabel(r.input.shape)} {s.color}-{s.clarity}
                      <span style={{ fontSize: "0.72rem", color: "#999" }}> · {s.date ? `price checked ${monthYear(s.date)}` : "price from an earlier check"}</span>
                    </span>
                    <a href={s.url} target="_blank" rel="sponsored noopener noreferrer" style={{ fontSize: "0.9rem", fontWeight: 600, color: "#141414" }}>
                      {fmt(s.price)} — view stone →
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <p style={{ fontSize: "0.7rem", color: "#bbb", marginTop: "8px" }}>Prices change daily. Check the live listing before you buy.</p>
          </div>

          {xtra && (
            <div style={{ display: "grid", gap: "1rem", marginTop: "2.5rem" }}>
              {xtra.under && (
                <div style={{ background: "#fafaf8", border: "1px solid #ebe7df", padding: "1.25rem 1.5rem", textAlign: "left" }}>
                  <p style={{ fontSize: "0.66rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#999", marginBottom: "0.5rem" }}>Just under the round number</p>
                  <p style={{ fontSize: "0.9rem", color: "#333", lineHeight: 1.6, margin: 0 }}>
                    A <strong>{xtra.under.alt.toFixed(2)} ct</strong> with the same grades costs about <strong>{fmt(xtra.under.p)}</strong>. That&apos;s <strong>{fmt(xtra.under.save)}</strong> less, for a stone only about {xtra.under.smaller}% smaller across.
                  </p>
                </div>
              )}
              <Ladder title={`Same ${r.input.carat.toFixed(2)} ct, every color (${r.input.clarity})`} rows={xtra.colorRows} current={r.input.color} note="Colorless D–F costs the most. Near-colorless G–H usually looks white once set." />
              <Ladder title={`Same ${r.input.carat.toFixed(2)} ct, every clarity (${r.input.color})`} rows={xtra.clarityRows} current={r.input.clarity} note="Most people can't see the difference above VS2 without magnification." />
              <div style={{ background: "#fff", border: "1px solid #ebe7df", padding: "1.25rem 1.5rem", textAlign: "left" }}>
                <p style={{ fontSize: "0.66rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#999", marginBottom: "0.5rem" }}>If you sell it later</p>
                <p style={{ fontFamily: "var(--heading)", fontSize: "1.8rem", fontWeight: 300, color: "#111", margin: "0 0 0.25rem" }}>
                  {xtra.resale.lo > 0 ? `${fmt(xtra.resale.lo)}–${fmt(xtra.resale.hi)}` : `~${fmt(xtra.resale.hi)} or less`}
                </p>
                <p style={{ fontSize: "0.82rem", color: "#555", lineHeight: 1.6, margin: 0 }}>{xtra.resale.text} See our <a href="/diamond-resale-value-calculator" style={{ color: "#777" }}>resale calculator</a> for sources.</p>
              </div>
            </div>
          )}

          <div style={{ background: "#141414", padding: "1.75rem 2rem", textAlign: "left", marginTop: "2.5rem" }}>
            <p style={{ fontSize: "0.65rem", fontWeight: 600, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "0.75rem" }}>● Farzana&apos;s Insight</p>
            {r.tips.map((t) => (
              <p key={t} style={{ fontSize: "0.95rem", color: "rgba(255,255,255,0.85)", lineHeight: 1.7, margin: "0 0 0.6rem" }}>{t}</p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
