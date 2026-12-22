"use client";
import { useStickyIfFits, StickyPriceBar, CALC_CSS } from "@/components/CalcUi";
import { useEffect, useMemo, useState } from "react";
import { QuoteCheck, Ladder } from "@/components/CalcExtras";
import sModel from "@/data/sapphire-model.json";
import dModel from "@/data/price-model.json";
import {
  sapphireBand, sapphireCurve, sapphireMatches, nearbyPrices, sapphireSearchUrl, sapphireTips, confidenceOf,
  SAPPHIRE_COLORS, SAPPHIRE_SHAPES, TIERS,
  type SapphireModel, type SapphireColor, type Tier, type SapphireRow, type SapphireMatch,
} from "@/lib/sapphireModel";
import { estimatePrice, type PriceModel } from "@/lib/priceModel";
import { loadData } from "@/lib/packedData";

const M = sModel as unknown as SapphireModel;
const D = dModel as unknown as PriceModel;

const COLOR_UI: Record<SapphireColor, { label: string; swatch: string; ink: string }> = {
  blue: { label: "Blue", swatch: "linear-gradient(135deg,#1b3f9e,#0d2266 60%,#2b56c9)", ink: "#1b3f9e" },
  pink: { label: "Pink", swatch: "linear-gradient(135deg,#f08ab4,#d64a8a 60%,#f7a9c9)", ink: "#c2387a" },
  yellow: { label: "Yellow", swatch: "linear-gradient(135deg,#f6d54a,#e0b000 60%,#ffe680)", ink: "#a07c00" },
  green: { label: "Green", swatch: "linear-gradient(135deg,#3f9a6b,#1f6b45 60%,#5cbf8a)", ink: "#1f6b45" },
};
const SHAPE_LABEL: Record<string, string> = {
  oval: "Oval", cushion: "Cushion", round: "Round", emerald: "Emerald", pear: "Pear",
  heart: "Heart", marquise: "Marquise", radiant: "Radiant", princess: "Princess",
};
const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const fmtK = (n: number) => (n >= 10000 ? "$" + Math.round(n / 1000) + "k" : n >= 1000 ? "$" + (n / 1000).toFixed(1).replace(/\.0$/, "") + "k" : "$" + Math.round(n));
const monthYear = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

export default function SapphireCalculator() {
  const [color, setColor] = useState<SapphireColor>("blue");
  const [shape, setShape] = useState("oval");
  const [carat, setCarat] = useState(2);
  const [tier, setTier] = useState<Tier>("p50");
  const [rows, setRows] = useState<SapphireRow[] | null>(null);
  const [copied, setCopied] = useState(false);

  // Read a shared link (?color=pink&shape=cushion&ct=3&tier=p75) once on load.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const c = q.get("color") as SapphireColor | null;
    if (c && SAPPHIRE_COLORS.includes(c)) setColor(c);
    const s = q.get("shape");
    if (s && SAPPHIRE_SHAPES.includes(s)) setShape(s);
    const ct = parseFloat(q.get("ct") || "");
    if (ct > 0) setCarat(Math.round(ct * 100) / 100);
    const t = q.get("tier") as Tier | null;
    if (t && TIERS.some((x) => x.key === t)) setTier(t);
    loadData("sapphire-stones").then(setRows).catch(() => setRows([]));
  }, []);

  const cm = M.colors[color];
  const ct = Math.min(cm.maxCt, Math.max(cm.minCt, carat));

  // Keep the link in the address bar in step, so it can be shared.
  useEffect(() => {
    const q = new URLSearchParams({ color, shape, ct: ct.toFixed(2), tier });
    window.history.replaceState(null, "", `${window.location.pathname}?${q.toString()}#calculator`);
  }, [color, shape, ct, tier]);

  const input = useMemo(() => ({ color, shape, carat: ct }), [color, shape, ct]);
  const band = useMemo(() => sapphireBand(M, input), [input]);
  const price = band[tier];
  const conf = confidenceOf(band.neff);
  const curve = useMemo(() => sapphireCurve(M, color, shape), [color, shape]);
  // real listings near this size; if none within 12%, the closest size we hold in this color (and the card says so)
  const { matches, nearestOnly } = useMemo(() => {
    if (!rows) return { matches: [] as SapphireMatch[], nearestOnly: false };
    const m = sapphireMatches(rows, input, price);
    const ci = SAPPHIRE_COLORS.indexOf(color), same = rows.filter((r) => r[1] === ci);
    if (m.length || !same.length) return { matches: m, nearestOnly: false };
    const closest = same.reduce((b, r) => (Math.abs(Math.log(r[3] / ct)) < Math.abs(Math.log(b / ct)) ? r[3] : b), same[0][3]);
    const f = sapphireMatches(rows, { ...input, carat: closest }, price);
    return { matches: f, nearestOnly: f.length > 0 };
  }, [rows, input, price, color, ct]);
  const near = useMemo(() => (rows ? nearbyPrices(rows, color, ct) : []), [rows, color, ct]);
  const tips = sapphireTips(input, tier);
  const otherColors = SAPPHIRE_COLORS.map((c) => {
    const m = M.colors[c];
    const inRange = ct >= m.minCt && ct <= m.maxCt;
    return { c, inRange, price: inRange ? sapphireBand(M, { color: c, shape, carat: ct })[tier] : 0 };
  });
  const diamondShape = D.shapes.includes(shape) ? shape : "oval";
  const natural = estimatePrice(D, { origin: "natural", shape: diamondShape, carat: ct, color: "G", clarity: "VS2" });
  const lab = estimatePrice(D, { origin: "lab", shape: diamondShape, carat: ct, color: "G", clarity: "VS2" });

  function setColorKeepCarat(c: SapphireColor) {
    setColor(c);
    const m = M.colors[c];
    setCarat((v) => Math.min(m.maxCt, Math.max(m.minCt, v)));
  }
  async function share() {
    try { await navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* ignore */ }
  }

  // ── styles ──
  const label: React.CSSProperties = { display: "block", fontFamily: "var(--body)", fontSize: "0.68rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.14em", color: "#888", marginBottom: "0.85rem" };
  const btn: React.CSSProperties = { cursor: "pointer", fontFamily: "var(--body)", fontSize: "0.8rem", fontWeight: 500, padding: "9px 14px", transition: "all 0.15s", border: "1px solid #e0e0e0", background: "#fff", color: "#444" };
  const on: React.CSSProperties = { background: "#141414", color: "#fff", border: "1px solid #141414" };
  const card: React.CSSProperties = { background: "#fff", border: "1px solid #ebe7df", padding: "1.5rem" };
  const smallCap: React.CSSProperties = { fontSize: "0.66rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#999", marginBottom: "0.6rem" };

  // ── market strip (log scale) ──
  const lo = Math.min(band.p10, ...near.map((p) => p)) * 0.9;
  const hi = Math.max(band.p90, ...near.map((p) => p)) * 1.1;
  const x = (v: number) => ((Math.log(v) - Math.log(lo)) / (Math.log(hi) - Math.log(lo))) * 100;

  // ── curve chart ──
  const W = 640, H = 230, pad = { l: 52, r: 14, t: 14, b: 30 };
  const cMin = curve[0][0], cMax = curve[curve.length - 1][0];
  const yMax = Math.max(...curve.map((p) => p[3])) * 1.05;
  const cx = (v: number) => pad.l + ((v - cMin) / (cMax - cMin)) * (W - pad.l - pad.r);
  const cy = (v: number) => H - pad.b - (v / yMax) * (H - pad.t - pad.b);
  const path = (k: number) => curve.map((p, i) => `${i ? "L" : "M"}${cx(p[0]).toFixed(1)},${cy(p[k]).toFixed(1)}`).join(" ");
  const areaPath = `${curve.map((p, i) => `${i ? "L" : "M"}${cx(p[0]).toFixed(1)},${cy(p[3]).toFixed(1)}`).join(" ")} ${[...curve].reverse().map((p) => `L${cx(p[0]).toFixed(1)},${cy(p[1]).toFixed(1)}`).join(" ")} Z`;
  const yTicks = [0.25, 0.5, 0.75, 1].map((f) => yMax * f);
  const xTicks = Array.from({ length: Math.floor(cMax) - Math.ceil(cMin) + 1 }, (_, i) => Math.ceil(cMin) + i);
  const ink = COLOR_UI[color].ink;

  const stickyPanel = useStickyIfFits("sp-price-panel"); // the price and its button stay in view while you change the inputs
  return (
    <div id="calculator" style={{ maxWidth: "1180px", margin: "0 auto", padding: "3rem 1.25rem 4rem", fontFamily: "var(--body)" }}>
      <div className="sapph-grid" style={{ display: "grid", gap: "2rem", alignItems: "stretch" }}>

        {/* ───────── Inputs ───────── */}
        <div style={{ ...card, padding: "1.75rem" }}>
          <span style={label}>1. Color</span>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "8px" }}>
            {SAPPHIRE_COLORS.map((c) => (
              <button key={c} type="button" aria-pressed={color === c} onClick={() => setColorKeepCarat(c)}
                style={{ cursor: "pointer", border: color === c ? "2px solid #141414" : "1px solid #e0e0e0", background: "#fff", padding: "10px 4px 8px", display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
                <span aria-hidden style={{ width: "28px", height: "28px", borderRadius: "50%", background: COLOR_UI[c].swatch, boxShadow: "inset 0 0 0 2px rgba(255,255,255,0.35)" }} />
                <span style={{ fontSize: "0.78rem", fontWeight: 600, color: "#222" }}>{COLOR_UI[c].label}</span>
                <span style={{ fontSize: "0.64rem", color: "#999" }}>{M.colors[c].n} listings</span>
              </button>
            ))}
          </div>

          <span style={{ ...label, marginTop: "1.75rem" }}>2. Shape</span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {SAPPHIRE_SHAPES.map((s) => {
              const n = cm.shapeN[s] || 0;
              return (
                <button key={s} type="button" aria-pressed={shape === s} onClick={() => setShape(s)} title={`${n} ${COLOR_UI[color].label.toLowerCase()} ${SHAPE_LABEL[s].toLowerCase()} listings`}
                  style={{ ...btn, ...(shape === s ? on : {}), opacity: n === 0 && shape !== s ? 0.55 : 1 }}>
                  {SHAPE_LABEL[s]} <span style={{ fontSize: "0.65rem", opacity: 0.6 }}>{n}</span>
                </button>
              );
            })}
          </div>

          <span style={{ ...label, marginTop: "1.75rem" }}>3. Carat weight</span>
          <div style={{ background: "#fafaf8", border: "1px solid #eee", padding: "1rem 1.25rem" }}>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: "6px" }}>
              <input type="number" min={cm.minCt} max={cm.maxCt} step="0.01" value={carat} aria-label="Carat weight (type a value)"
                onChange={(e) => { const v = parseFloat(e.target.value); if (!isNaN(v)) setCarat(v); }}
                onBlur={() => setCarat(ct)}
                style={{ width: "5ch", fontFamily: "var(--heading)", fontSize: "2.4rem", fontWeight: 300, color: "#111", border: "none", borderBottom: "1px solid #ddd", background: "transparent", textAlign: "right" }} />
              <span style={{ fontFamily: "var(--heading)", fontSize: "2.4rem", fontWeight: 300, color: "#111" }}>ct</span>
            </div>
            <input type="range" min={cm.minCt} max={cm.maxCt} step="0.01" value={ct} aria-label="Carat weight"
              onChange={(e) => setCarat(parseFloat(e.target.value))} style={{ width: "100%", accentColor: ink, cursor: "pointer", marginTop: "0.5rem" }} />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.68rem", color: "#999" }}>
              <span>{cm.minCt.toFixed(2)} ct</span><span>{cm.maxCt.toFixed(2)} ct</span>
            </div>
            {band.clamped && carat !== ct && (
              <p style={{ fontSize: "0.72rem", color: "#a05a00", marginTop: "0.5rem", marginBottom: 0 }}>
                We only have enough {COLOR_UI[color].label.toLowerCase()} listings from {cm.minCt.toFixed(2)} to {cm.maxCt.toFixed(2)} ct, so we used {ct.toFixed(2)} ct.
              </p>
            )}
          </div>

          <span style={{ ...label, marginTop: "1.75rem" }}>4. Color quality</span>
          <div style={{ display: "grid", gap: "6px" }}>
            {TIERS.map((t) => (
              <button key={t.key} type="button" aria-pressed={tier === t.key} onClick={() => setTier(t.key)}
                style={{ cursor: "pointer", textAlign: "left", padding: "10px 12px", border: tier === t.key ? `2px solid ${ink}` : "1px solid #e6e6e6", background: tier === t.key ? "#fafaf8" : "#fff", display: "flex", justifyContent: "space-between", gap: "10px", alignItems: "center" }}>
                <span>
                  <span style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#222" }}>{t.label}</span>
                  <span style={{ display: "block", fontSize: "0.72rem", color: "#888", marginTop: "2px" }}>{t.desc}</span>
                </span>
                <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "#222", whiteSpace: "nowrap" }}>{fmt(band[t.key])}</span>
              </button>
            ))}
          </div>
          <p style={{ fontSize: "0.7rem", color: "#999", lineHeight: 1.5, marginTop: "0.6rem", marginBottom: 0 }}>
            Not sure? Pick &ldquo;Medium, even color.&rdquo; That&apos;s the middle of the market for this size.
          </p>
        </div>

        {/* ───────── Result ───────── */}
        <div>
          <div id="sp-price-panel" aria-live="polite" style={{ ...stickyPanel }}>
          <div style={{ background: "#141414", color: "#fff", padding: "2rem 1.75rem" }}>
            <p style={{ fontSize: "0.68rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "0.5rem" }}>
              {ct.toFixed(2)} ct {SHAPE_LABEL[shape]} · Natural {COLOR_UI[color].label} Sapphire · {TIERS.find((t) => t.key === tier)?.short}
            </p>
            <p style={{ fontFamily: "var(--heading)", fontSize: "clamp(2.8rem, 7vw, 4.4rem)", fontWeight: 300, lineHeight: 1, margin: "0.25rem 0 0.75rem" }}>{fmt(price)}</p>
            <p style={{ fontSize: "0.92rem", color: "rgba(255,255,255,0.7)", marginBottom: "1rem" }}>
              About {fmt(price / ct)} per carat. Most listings this size run {fmt(band.p10)}–{fmt(band.p90)}.
            </p>
            <a href={sapphireSearchUrl(color, { shape, carat: ct, priceLow: band.p10 * 0.8, priceHigh: band.p90 * 1.2 })} target="_blank" rel="sponsored noopener noreferrer"
              style={{ display: "block", textAlign: "center", marginTop: "0.25rem", padding: "16px", background: "#fff", color: "#141414", fontSize: "0.78rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", textDecoration: "none" }}>
              See Matching {COLOR_UI[color].label} Sapphires →
            </a>
            <p style={{ fontSize: "0.74rem", color: "rgba(255,255,255,0.55)", textAlign: "center", marginTop: "8px", marginBottom: 0 }}>
              Opens {SHAPE_LABEL[shape].toLowerCase()} {COLOR_UI[color].label.toLowerCase()} sapphires from {(Math.floor(ct * 0.9 * 100) / 100).toFixed(2)} to {(Math.ceil(ct * 1.1 * 100) / 100).toFixed(2)} ct.{" "}
              <a href={sapphireSearchUrl(color)} target="_blank" rel="sponsored noopener noreferrer" style={{ color: "rgba(255,255,255,0.8)" }}>See all {COLOR_UI[color].label.toLowerCase()} sapphires</a>
            </p>
            <p style={{ fontSize: "0.68rem", color: "rgba(255,255,255,0.4)", textAlign: "center", marginTop: "6px", marginBottom: "1.25rem" }}>Affiliate link. No extra cost to you.</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", fontSize: "0.72rem" }}>
              <span style={{ border: "1px solid #444", padding: "4px 10px" }}>Confidence: <strong>{conf.label}</strong></span>
              <span style={{ border: "1px solid #444", padding: "4px 10px" }}>{band.neff} listings near this size</span>
              <button type="button" onClick={share} style={{ border: "1px solid #444", padding: "4px 10px", background: "transparent", color: "#fff", cursor: "pointer", fontSize: "0.72rem" }}>
                {copied ? "Link copied ✓" : "Copy link to this result"}
              </button>
            </div>
            <p style={{ fontSize: "0.72rem", color: "rgba(255,255,255,0.45)", marginTop: "0.75rem", marginBottom: 0 }}>{conf.note}</p>
          </div>
            
          </div>
        </div>
      </div>

      {/* ───────── Details: full width under the calculator ───────── */}
      <div style={{ display: "grid", gap: "1.25rem", marginTop: "2rem" }}>
          <div style={card}>
            <p style={smallCap}>Real {COLOR_UI[color].label.toLowerCase()} sapphires near your pick</p>
            {rows === null && <p style={{ fontSize: "0.85rem", color: "#999" }}>Loading real listings…</p>}
            {rows !== null && matches.length === 0 && <p style={{ fontSize: "0.85rem", color: "#999" }}>No listings within 12% of this size. Try a nearby carat weight.</p>}
            {nearestOnly && <p style={{ fontSize: "0.8rem", color: "#777", margin: "0 0 0.6rem" }}>We have none this size in our data, so these are the closest sizes we found.</p>}
            <div style={{ display: "grid", gap: "8px" }}>
              {matches.map((m) => (
                <a key={m.id} href={m.url} target="_blank" rel="sponsored noopener noreferrer"
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", padding: "10px 12px", border: "1px solid #eee", textDecoration: "none", color: "#222" }}>
                  <span style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <span aria-hidden style={{ width: "14px", height: "14px", borderRadius: "50%", background: COLOR_UI[m.color].swatch }} />
                    <span style={{ fontSize: "0.86rem" }}>{m.carat.toFixed(2)} ct {SHAPE_LABEL[m.shape]} {COLOR_UI[m.color].label} Sapphire</span>
                  </span>
                  <span style={{ fontSize: "0.9rem", fontWeight: 700, whiteSpace: "nowrap" }}>{fmt(m.price)} →</span>
                </a>
              ))}
            </div>
            <p style={{ fontSize: "0.7rem", color: "#aaa", marginTop: "0.6rem", marginBottom: 0 }}>Prices checked {monthYear(M.newestPriceDate)}. Listings sell and prices change, so check the live page.</p>
          </div>


          {/* Market strip */}
          <div style={card}>
            <p style={smallCap}>Where this price sits among real listings</p>
            <div style={{ position: "relative", height: "62px", margin: "1.5rem 0 0.5rem" }}>
              <div style={{ position: "absolute", top: "26px", left: 0, right: 0, height: "10px", background: "#f1efe9" }} />
              <div style={{ position: "absolute", top: "26px", left: `${x(band.p10)}%`, width: `${x(band.p90) - x(band.p10)}%`, height: "10px", background: `${ink}33` }} />
              <div style={{ position: "absolute", top: "26px", left: `${x(band.p25)}%`, width: `${x(band.p75) - x(band.p25)}%`, height: "10px", background: `${ink}66` }} />
              {near.map((p, i) => (
                <span key={i} title={fmt(p)} style={{ position: "absolute", top: `${8 + (i % 3) * 5}px`, left: `calc(${x(p)}% - 3px)`, width: "6px", height: "6px", borderRadius: "50%", background: "#141414", opacity: 0.35 }} />
              ))}
              <div style={{ position: "absolute", top: "18px", left: `calc(${x(price)}% - 1px)`, width: "2px", height: "26px", background: ink }} />
              <span style={{ position: "absolute", top: "46px", left: `${x(price)}%`, transform: "translateX(-50%)", fontSize: "0.7rem", fontWeight: 700, color: ink, whiteSpace: "nowrap" }}>Your pick {fmtK(price)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.68rem", color: "#999", marginTop: "0.75rem" }}>
              <span>{fmtK(lo)}</span><span>{fmtK(hi)}</span>
            </div>
            <p style={{ fontSize: "0.74rem", color: "#777", lineHeight: 1.55, marginTop: "0.6rem", marginBottom: 0 }}>
              Each dot is a real {COLOR_UI[color].label.toLowerCase()} sapphire listing within about 10% of {ct.toFixed(2)} ct ({near.length} found, all shapes). The dark band holds the middle half of prices.
            </p>
          </div>

          {/* Curve */}
          <div style={card}>
            <p style={smallCap}>How price climbs with size · {COLOR_UI[color].label} {SHAPE_LABEL[shape]}</p>
            <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto" }} role="img" aria-label={`Price curve for ${COLOR_UI[color].label.toLowerCase()} ${SHAPE_LABEL[shape].toLowerCase()} sapphires from ${cMin.toFixed(1)} to ${cMax.toFixed(1)} carats`}>
              {yTicks.map((v) => (
                <g key={v}>
                  <line x1={pad.l} x2={W - pad.r} y1={cy(v)} y2={cy(v)} stroke="#eee" />
                  <text x={pad.l - 6} y={cy(v) + 4} textAnchor="end" fontSize="11" fill="#999">{fmtK(v)}</text>
                </g>
              ))}
              {xTicks.map((v) => (
                <text key={v} x={cx(v)} y={H - 10} textAnchor="middle" fontSize="11" fill="#999">{v} ct</text>
              ))}
              <path d={areaPath} fill={`${ink}1f`} />
              <path d={path(1)} fill="none" stroke={ink} strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="4 4" />
              <path d={path(3)} fill="none" stroke={ink} strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="4 4" />
              <path d={path(2)} fill="none" stroke={ink} strokeWidth="2.5" />
              <line x1={cx(ct)} x2={cx(ct)} y1={pad.t} y2={H - pad.b} stroke="#141414" strokeOpacity="0.3" />
              <circle cx={cx(ct)} cy={cy(Math.min(price, yMax))} r="5" fill="#141414" />
            </svg>
            <p style={{ fontSize: "0.74rem", color: "#777", marginTop: "0.25rem", marginBottom: 0 }}>Solid line: medium color. Shaded area: light to rich color. Black dot: your pick.</p>
          </div>

          {/* Compare colors + diamonds */}
          <div className="sapph-two" style={{ display: "grid", gap: "1.25rem" }}>
            <div style={card}>
              <p style={smallCap}>Same size, other colors</p>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
                <tbody>
                  {otherColors.map((o) => (
                    <tr key={o.c} style={{ borderBottom: "1px solid #f0f0f0", fontWeight: o.c === color ? 700 : 400 }}>
                      <td style={{ padding: "7px 0" }}>
                        <span aria-hidden style={{ display: "inline-block", width: "10px", height: "10px", borderRadius: "50%", background: COLOR_UI[o.c].swatch, marginRight: "8px" }} />
                        {COLOR_UI[o.c].label}
                      </td>
                      <td style={{ padding: "7px 0", textAlign: "right" }}>{o.inRange ? fmt(o.price) : <span style={{ color: "#bbb", fontSize: "0.75rem" }}>not enough data</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={card}>
              <p style={smallCap}>Same size in diamond (G color, VS2)</p>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
                <tbody>
                  <tr style={{ borderBottom: "1px solid #f0f0f0" }}><td style={{ padding: "7px 0" }}>Natural diamond</td><td style={{ padding: "7px 0", textAlign: "right" }}>{fmt(natural.typical)}</td></tr>
                  <tr style={{ borderBottom: "1px solid #f0f0f0" }}><td style={{ padding: "7px 0" }}>Lab-grown diamond</td><td style={{ padding: "7px 0", textAlign: "right" }}>{fmt(lab.typical)}</td></tr>
                  <tr><td style={{ padding: "7px 0", fontWeight: 700 }}>Your sapphire</td><td style={{ padding: "7px 0", textAlign: "right", fontWeight: 700 }}>{fmt(price)}</td></tr>
                </tbody>
              </table>
              <p style={{ fontSize: "0.7rem", color: "#999", lineHeight: 1.5, marginTop: "0.5rem", marginBottom: 0 }}>
                From our <a href="/diamond-price-calculator" style={{ color: "#777" }}>diamond price model</a>. Sapphire is denser, so a {ct.toFixed(2)} ct sapphire looks about 4% smaller across than a diamond of the same weight.
              </p>
            </div>
          </div>

          <QuoteCheck low={band.p10} mid={price} high={band.p90} what="sapphires like this" hint="Set the shape, carat and quality above to match the stone first." />

          <Ladder title="Same quality at other sizes" current={String([1, 2, 3, 4, 5].find((s) => Math.abs(s - ct) < 0.05) ?? "")} perUnit="/ct"
            rows={[1, 2, 3, 4, 5].filter((s) => s >= cm.minCt && s <= cm.maxCt).map((s) => { const p = sapphireBand(M, { color, shape, carat: s })[tier]; return { key: String(s), label: `${s} ct`, price: p, per: p / s }; })}
            note="Same shape and quality tier at each size. Shows what extra carats really cost for sapphires." />

          {/* Tips + CTA */}
          <div style={card}>
            <p style={smallCap}>Farzana&apos;s notes for this sapphire</p>
            <ul style={{ fontSize: "0.88rem", color: "#333", lineHeight: 1.65, paddingLeft: "1.1rem", margin: 0 }}>
              {tips.map((t) => <li key={t} style={{ marginBottom: "0.35rem" }}>{t}</li>)}
            </ul>
          </div>

          <p style={{ fontSize: "0.72rem", color: "#999", lineHeight: 1.6, margin: 0 }}>
            Estimates come from {M.total.toLocaleString("en-US")} natural sapphire listings we checked through {monthYear(M.newestPriceDate)}. In testing, {Math.round(M.coverageP10P90 * 100)}% of real listings fell inside the range shown for their size. Listings don&apos;t state color grade, origin or treatment, so you choose the quality tier. This is a retail price guide, not an appraisal.
          </p>
      </div>

      <StickyPriceBar watchId="sp-price-panel" price={price} sub={"typical price"} href={sapphireSearchUrl(color, { shape, carat: ct, priceLow: band.p10 * 0.8, priceHigh: band.p90 * 1.2 })} label="See matches" />
      <style>{CALC_CSS}</style>
      <style>{`
        .sapph-grid { grid-template-columns: 1fr; }
        .sapph-two { grid-template-columns: 1fr; }
        @media (min-width: 960px) {
          .sapph-grid { grid-template-columns: minmax(330px, 400px) 1fr; }
          .sapph-two { grid-template-columns: 1fr 1fr; }
        }
      `}</style>
    </div>
  );
}
