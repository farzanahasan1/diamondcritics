"use client";
import { useStickyIfFits, StickyPriceBar, CALC_CSS } from "@/components/CalcUi";
import { useEffect, useMemo, useState } from "react";
import pModel from "@/data/pearl-model.json";
import {
  pearlBand, pearlSizeRange, pearlConfidence, pearlCount, pearlMatches, pearlNearby, pearlCurve, pearlSearchUrl, pearlTips,
  PEARL_TYPES, PEARL_STYLES, PEARL_METALS, PEARL_TIERS, STRAND_LENGTHS, BRACELET_LENGTHS,
  type PearlModel, type PearlType, type PearlStyle, type PearlMetal, type PearlTier, type PearlPiece, type PearlInput,
} from "@/lib/pearlModel";
import { loadData } from "@/lib/packedData";

const M = pModel as unknown as PearlModel;
const INK = "#8a6d3b";
const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const fmt2 = (n: number) => (n < 20 ? "$" + n.toFixed(2) : fmt(n));
const fmtK = (n: number) => (n >= 10000 ? "$" + Math.round(n / 1000) + "k" : n >= 1000 ? "$" + (n / 1000).toFixed(1).replace(/\.0$/, "") + "k" : "$" + Math.round(n));
const monthYear = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
const isType = (v: string | null): v is PearlType => !!v && PEARL_TYPES.some((t) => t.key === v);
const isStyle = (v: string | null): v is PearlStyle => !!v && PEARL_STYLES.some((s) => s.key === v);
const isMetal = (v: string | null): v is PearlMetal => !!v && PEARL_METALS.some((s) => s.key === v);
const stylesFor = (t: PearlType) => PEARL_STYLES.filter((s) => pearlSizeRange(M, t, s.key));

export default function PearlCalculator() {
  const [type, setType] = useState<PearlType>("freshwater");
  const [style, setStyle] = useState<PearlStyle>("strand");
  const [mm, setMm] = useState(7.5);
  const [len, setLen] = useState(18);
  const [metal, setMetal] = useState<PearlMetal>("gold14");
  const [diamonds, setDiamonds] = useState(false);
  const [tier, setTier] = useState<PearlTier>("p50");
  const [pieces, setPieces] = useState<PearlPiece[] | null>(null);
  const [copied, setCopied] = useState(false);
  const [quote, setQuote] = useState("");

  // Read a shared link once (?type=akoya&item=strand&mm=7.5&len=18&metal=gold18&dia=0&tier=p50).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const t = q.get("type"), s = q.get("item"), mt = q.get("metal"), tr = q.get("tier") as PearlTier | null;
    if (isType(t)) setType(t);
    if (isStyle(s)) setStyle(s);
    const m = parseFloat(q.get("mm") || ""); if (m > 0) setMm(m);
    const l = parseFloat(q.get("len") || ""); if (l > 0) setLen(l);
    if (isMetal(mt)) setMetal(mt);
    if (q.get("dia") === "1") setDiamonds(true);
    if (tr && PEARL_TIERS.some((x) => x.key === tr)) setTier(tr);
    loadData("pearl-pieces").then(setPieces).catch(() => setPieces([]));
  }, []);

  // Keep the item valid for the pearl type, and the size inside our data.
  const avail = stylesFor(type);
  const st: PearlStyle = avail.some((s) => s.key === style) ? style : avail[0].key;
  const range = pearlSizeRange(M, type, st)!;
  const size = Math.min(range[1], Math.max(range[0], mm));
  const lens = st === "strand" ? STRAND_LENGTHS : st === "bracelet" ? BRACELET_LENGTHS : [];
  const L = lens.length ? (lens.includes(len) ? len : st === "strand" ? 18 : 7) : undefined;
  const input: PearlInput = { type, style: st, mm: size, len: L, metal, diamonds };

  useEffect(() => {
    const q = new URLSearchParams({ type, item: st, mm: String(size), metal, dia: diamonds ? "1" : "0", tier });
    if (L) q.set("len", String(L));
    window.history.replaceState(null, "", `${window.location.pathname}?${q.toString()}#calculator`);
  }, [type, st, size, L, metal, diamonds, tier]);

  const band = useMemo(() => pearlBand(M, input), [type, st, size, L, metal, diamonds]); // eslint-disable-line react-hooks/exhaustive-deps
  const price = band[tier];
  const near = useMemo(() => (pieces ? pearlNearby(pieces, M, input) : []), [pieces, type, st, size]); // eslint-disable-line react-hooks/exhaustive-deps
  // Thin pearl types (Tahitian, South Sea) are always "Limited", however many pieces sit near this size.
  const conf = pearlConfidence(M.counts[type].n < 30 ? Math.min(near.length, 2) : Math.min(near.length, range[2]));
  const matches = useMemo(() => (pieces ? pearlMatches(pieces, M, input, price) : []), [pieces, type, st, size, L, metal, diamonds, price]); // eslint-disable-line react-hooks/exhaustive-deps
  const curve = useMemo(() => pearlCurve(M, input, range[0], range[1]), [type, st, L, metal, diamonds]); // eslint-disable-line react-hooks/exhaustive-deps
  const tips = pearlTips(input, tier);
  const T = PEARL_TYPES.find((t) => t.key === type)!;
  const S = PEARL_STYLES.find((s) => s.key === st)!;
  const count = L ? pearlCount(L, size) : 0;
  const others = PEARL_TYPES.filter((t) => t.key !== type).map((t) => {
    const r = pearlSizeRange(M, t.key, st);
    const ok = !!r && size >= r[0] - 0.5 && size <= r[1] + 0.5;
    return { t, ok, price: pearlBand(M, { ...input, type: t.key })[tier] };
  });

  const q = parseFloat(quote.replace(/[^0-9.]/g, ""));
  const verdict = !(q > 0) ? null
    : q < band.p10 ? { tag: "Unusually low", color: "#a05a00", text: `Below ${fmt(band.p10)}, the low end for this piece. Check the pearl type, the size and the metal before you buy.` }
    : q < band.p25 ? { tag: "Good deal", color: "#2e7d32", text: `Below most similar pieces. If the luster looks good, this is a strong price.` }
    : q <= band.p75 ? { tag: "Fair price", color: "#2e7d32", text: `Right in the middle of the market for this piece (${fmt(band.p25)}–${fmt(band.p75)}).` }
    : q <= band.p90 ? { tag: "On the high side", color: "#a05a00", text: `Only fine pieces sell this high. Ask about luster and matching, or look for a sale.` }
    : { tag: "Above our range", color: "#b3261e", text: `Higher than ${fmt(band.p90)}, the top of the range for this piece. Ask why, or compare the real pieces below.` };

  async function share() {
    try { await navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* ignore */ }
  }

  const label: React.CSSProperties = { display: "block", fontFamily: "var(--body)", fontSize: "0.68rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.14em", color: "#888", marginBottom: "0.85rem" };
  const btn: React.CSSProperties = { cursor: "pointer", fontFamily: "var(--body)", fontSize: "0.8rem", fontWeight: 500, padding: "9px 14px", transition: "all 0.15s", border: "1px solid #e0e0e0", background: "#fff", color: "#444" };
  const on: React.CSSProperties = { background: "#141414", color: "#fff", border: "1px solid #141414" };
  const card: React.CSSProperties = { background: "#fff", border: "1px solid #ebe7df", padding: "1.5rem" };
  const smallCap: React.CSSProperties = { fontSize: "0.66rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#999", marginBottom: "0.6rem" };

  // market strip (log scale)
  const lo = Math.min(band.p10, ...near) * 0.9;
  const hi = Math.max(band.p90, ...near) * 1.1;
  const x = (v: number) => ((Math.log(v) - Math.log(lo)) / (Math.log(hi) - Math.log(lo))) * 100;

  // size chart
  const W = 640, H = 230, pad = { l: 52, r: 14, t: 14, b: 30 };
  const cMin = curve[0][0], cMax = curve[curve.length - 1][0];
  const span = Math.max(cMax - cMin, 0.5);
  const yMax = Math.max(...curve.map((p) => p[3]), price) * 1.08;
  const cx = (v: number) => pad.l + ((v - cMin) / span) * (W - pad.l - pad.r);
  const cy = (v: number) => H - pad.b - (v / yMax) * (H - pad.t - pad.b);
  const path = (k: number) => curve.map((p, i) => `${i ? "L" : "M"}${cx(p[0]).toFixed(1)},${cy(p[k]).toFixed(1)}`).join(" ");
  const areaPath = `${curve.map((p, i) => `${i ? "L" : "M"}${cx(p[0]).toFixed(1)},${cy(p[3]).toFixed(1)}`).join(" ")} ${[...curve].reverse().map((p) => `L${cx(p[0]).toFixed(1)},${cy(p[1]).toFixed(1)}`).join(" ")} Z`;
  const yTicks = [0.25, 0.5, 0.75, 1].map((f) => yMax * f);
  const xTicks = Array.from({ length: Math.floor(cMax) - Math.ceil(cMin) + 1 }, (_, i) => Math.ceil(cMin) + i);

  const stickyPanel = useStickyIfFits("pl-price-panel"); // the price and its button stay in view while you change the inputs
  return (
    <div id="calculator" style={{ maxWidth: "1180px", margin: "0 auto", padding: "3rem 1.25rem 4rem", fontFamily: "var(--body)" }}>
      <div className="gem-grid" style={{ display: "grid", gap: "2rem", alignItems: "stretch" }}>

        {/* ───────── Inputs ───────── */}
        <div style={{ ...card, padding: "1.75rem" }}>
          <span style={label}>1. Pearl type</span>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px" }}>
            {PEARL_TYPES.map((t) => (
              <button key={t.key} type="button" aria-pressed={type === t.key} onClick={() => { setType(t.key); setMetal(t.key === "freshwater" ? "gold14" : "gold18"); }}
                style={{ cursor: "pointer", textAlign: "left", padding: "10px", border: type === t.key ? `2px solid ${INK}` : "1px solid #e6e6e6", background: type === t.key ? "#fafaf8" : "#fff", display: "flex", gap: "9px", alignItems: "center" }}>
                <span aria-hidden style={{ width: "22px", height: "22px", borderRadius: "50%", background: t.swatch, flexShrink: 0, boxShadow: "0 1px 2px rgba(0,0,0,0.15)" }} />
                <span>
                  <span style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, color: "#222" }}>{t.label}</span>
                  <span style={{ display: "block", fontSize: "0.66rem", color: "#999" }}>{M.counts[t.key].n} pieces</span>
                </span>
              </button>
            ))}
          </div>
          <p style={{ fontSize: "0.7rem", color: "#999", lineHeight: 1.5, marginTop: "0.5rem", marginBottom: 0 }}>{T.desc}</p>

          <span style={{ ...label, marginTop: "1.6rem" }}>2. Jewelry</span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {PEARL_STYLES.map((s) => {
              const ok = avail.some((a) => a.key === s.key);
              const n = M.counts[type].styleN[s.key];
              return (
                <button key={s.key} type="button" disabled={!ok} aria-pressed={st === s.key} onClick={() => setStyle(s.key)}
                  title={ok ? `${n} ${T.short} ${s.label.toLowerCase()} pieces` : `No ${T.short} ${s.label.toLowerCase()} in our data`}
                  style={{ ...btn, ...(st === s.key ? on : {}), ...(ok ? {} : { opacity: 0.35, cursor: "not-allowed" }) }}>
                  {s.label} <span style={{ fontSize: "0.65rem", opacity: 0.6 }}>{n}</span>
                </button>
              );
            })}
          </div>

          <span style={{ ...label, marginTop: "1.6rem" }}>3. Pearl size</span>
          <div style={{ background: "#fafaf8", border: "1px solid #eee", padding: "1rem 1.25rem" }}>
            <p style={{ textAlign: "center", fontFamily: "var(--heading)", fontSize: "2.4rem", fontWeight: 300, color: "#111", margin: 0 }}>{size.toFixed(1)} mm</p>
            <input type="range" min={range[0]} max={range[1]} step="0.5" value={size} aria-label="Pearl size in millimeters"
              onChange={(e) => setMm(parseFloat(e.target.value))} style={{ width: "100%", accentColor: INK, cursor: "pointer", marginTop: "0.5rem" }} disabled={range[0] === range[1]} />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.68rem", color: "#999" }}>
              <span>{range[0]} mm</span><span>{range[1]} mm</span>
            </div>
            <p style={{ fontSize: "0.7rem", color: "#999", marginTop: "0.4rem", marginBottom: 0 }}>
              Listed as a range like 7.0–7.5 mm? Use the middle. Slider covers the sizes we have for {T.short.toLowerCase()} {S.label.toLowerCase()}.
            </p>
          </div>

          {lens.length > 0 && (
            <>
              <span style={{ ...label, marginTop: "1.6rem" }}>4. Length</span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                {lens.map((l) => (
                  <button key={l} type="button" aria-pressed={L === l} onClick={() => setLen(l)} style={{ ...btn, ...(L === l ? on : {}) }}>{l}&Prime;</button>
                ))}
              </div>
            </>
          )}

          <span style={{ ...label, marginTop: "1.6rem" }}>{lens.length ? "5" : "4"}. Metal and diamonds</span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {PEARL_METALS.map((m) => (
              <button key={m.key} type="button" aria-pressed={metal === m.key} onClick={() => setMetal(m.key)} style={{ ...btn, ...(metal === m.key ? on : {}) }}>{m.label}</button>
            ))}
          </div>
          <label style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "0.75rem", fontSize: "0.82rem", color: "#333", cursor: "pointer" }}>
            <input type="checkbox" checked={diamonds} onChange={(e) => setDiamonds(e.target.checked)} style={{ accentColor: INK, width: "16px", height: "16px" }} />
            Has diamond accents
          </label>

          <span style={{ ...label, marginTop: "1.6rem" }}>{lens.length ? "6" : "5"}. Luster and quality</span>
          <div style={{ display: "grid", gap: "6px" }}>
            {PEARL_TIERS.map((t) => (
              <button key={t.key} type="button" aria-pressed={tier === t.key} onClick={() => setTier(t.key)}
                style={{ cursor: "pointer", textAlign: "left", padding: "10px 12px", border: tier === t.key ? `2px solid ${INK}` : "1px solid #e6e6e6", background: tier === t.key ? "#fafaf8" : "#fff", display: "flex", justifyContent: "space-between", gap: "10px", alignItems: "center" }}>
                <span>
                  <span style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#222" }}>{t.label}</span>
                  <span style={{ display: "block", fontSize: "0.72rem", color: "#888", marginTop: "2px" }}>{t.desc}</span>
                </span>
                <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "#222", whiteSpace: "nowrap" }}>{fmt(band[t.key])}</span>
              </button>
            ))}
          </div>
          <p style={{ fontSize: "0.7rem", color: "#999", lineHeight: 1.5, marginTop: "0.6rem", marginBottom: 0 }}>
            Not sure? Pick &ldquo;Good luster.&rdquo; That&apos;s the middle of the market.
          </p>
        </div>

        {/* ───────── Result ───────── */}
        <div>
          <div id="pl-price-panel" aria-live="polite" style={{ ...stickyPanel }}>
          <div style={{ background: "#141414", color: "#fff", padding: "2rem 1.75rem" }}>
            <p style={{ fontSize: "0.68rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "0.5rem" }}>
              {T.short} · {S.label}{L ? ` · ${L}″` : ""} · {size.toFixed(1)} mm · {PEARL_METALS.find((m) => m.key === metal)!.label}{diamonds ? " · Diamonds" : ""}
            </p>
            <p style={{ fontFamily: "var(--heading)", fontSize: "clamp(2.8rem, 7vw, 4.4rem)", fontWeight: 300, lineHeight: 1, margin: "0.25rem 0 0.75rem" }}>{fmt(price)}</p>
            <p style={{ fontSize: "0.92rem", color: "rgba(255,255,255,0.7)", marginBottom: "0.5rem" }}>
              Most pieces like this sell for {fmt(band.p10)}–{fmt(band.p90)}.
              {count > 0 && <> That&apos;s about {count} pearls, or {fmt2(price / count)} per pearl.</>}
              {st === "studs" && <> That&apos;s about {fmt(price / 2)} per earring.</>}
            </p>
            <p style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.5)", marginBottom: "1rem" }}>
              Full list price before sales: about {fmt(price / M.medianSaleToList)}. Most pieces sell well below it.
            </p>
            <a href={pearlSearchUrl({ type, style: st })} target="_blank" rel="sponsored noopener noreferrer"
              style={{ display: "block", textAlign: "center", marginTop: "0.25rem", padding: "16px", background: "#fff", color: "#141414", fontSize: "0.78rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", textDecoration: "none" }}>
              See {T.short} {S.bn === "Earring" ? "Earrings" : S.bn === "Necklace" ? "Necklaces" : S.bn + "s"} →
            </a>
            <p style={{ fontSize: "0.74rem", color: "rgba(255,255,255,0.55)", textAlign: "center", marginTop: "8px", marginBottom: 0 }}>
              <a href={pearlSearchUrl()} target="_blank" rel="sponsored noopener noreferrer" style={{ color: "rgba(255,255,255,0.8)" }}>See all pearl jewelry</a>
            </p>
            <p style={{ fontSize: "0.68rem", color: "rgba(255,255,255,0.4)", textAlign: "center", marginTop: "6px", marginBottom: "1.25rem" }}>Affiliate link. No extra cost to you.</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", fontSize: "0.72rem" }}>
              <span style={{ border: "1px solid #444", padding: "4px 10px" }}>Confidence: <strong>{conf.label}</strong></span>
              <span style={{ border: "1px solid #444", padding: "4px 10px" }}>{near.length} similar pieces</span>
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
            <p style={smallCap}>Real pearl pieces near your pick</p>
            {pieces === null && <p style={{ fontSize: "0.85rem", color: "#999" }}>Loading real pieces…</p>}
            <div style={{ display: "grid", gap: "8px" }}>
              {matches.map((m) => (
                <a key={m.id} href={m.url} target="_blank" rel="sponsored noopener noreferrer"
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", padding: "10px 12px", border: "1px solid #eee", textDecoration: "none", color: "#222" }}>
                  <span style={{ fontSize: "0.84rem", lineHeight: 1.4 }}>{m.name}{!m.sameType && <span style={{ color: "#999", fontSize: "0.72rem" }}> · other type</span>}</span>
                  <span style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                    <span style={{ display: "block", fontSize: "0.9rem", fontWeight: 700 }}>{fmt(m.price)} →</span>
                    {m.was && <span style={{ display: "block", fontSize: "0.7rem", color: "#aaa", textDecoration: "line-through" }}>{fmt(m.was)}</span>}
                  </span>
                </a>
              ))}
            </div>
            <p style={{ fontSize: "0.7rem", color: "#aaa", marginTop: "0.6rem", marginBottom: 0 }}>Sale prices checked {monthYear(M.newestPriceDate)}. Prices and sales change, so check the live page.</p>
          </div>


          <div style={card}>
            <p style={smallCap}>Got a price quote? Check it</p>
            <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.85rem", color: "#333" }}>
              <span>Price you were quoted</span>
              <span style={{ display: "flex", alignItems: "center", border: "1px solid #ddd", padding: "6px 10px", flex: 1, maxWidth: "200px" }}>
                <span style={{ color: "#999" }}>$</span>
                <input inputMode="decimal" value={quote} onChange={(e) => setQuote(e.target.value)} placeholder="e.g. 450" aria-label="Price you were quoted, in dollars"
                  style={{ border: "none", outline: "none", width: "100%", fontSize: "0.95rem", marginLeft: "4px", background: "transparent" }} />
              </span>
            </label>
            {verdict && (
              <p style={{ fontSize: "0.88rem", color: "#333", lineHeight: 1.6, marginTop: "0.75rem", marginBottom: 0 }}>
                <strong style={{ color: verdict.color }}>{verdict.tag}.</strong> {verdict.text}
              </p>
            )}
            <p style={{ fontSize: "0.7rem", color: "#999", lineHeight: 1.5, marginTop: "0.6rem", marginBottom: 0 }}>
              Set the pearl type, item, size, metal and diamonds above to match the piece first. Compare against the sale price, not the crossed-out list price.
            </p>
          </div>

          {near.length > 0 && (
            <div style={card}>
              <p style={smallCap}>Where this price sits among real pieces</p>
              <div style={{ position: "relative", height: "62px", margin: "1.5rem 0 0.5rem" }}>
                <div style={{ position: "absolute", top: "26px", left: 0, right: 0, height: "10px", background: "#f1efe9" }} />
                <div style={{ position: "absolute", top: "26px", left: `${x(band.p10)}%`, width: `${x(band.p90) - x(band.p10)}%`, height: "10px", background: `${INK}33` }} />
                <div style={{ position: "absolute", top: "26px", left: `${x(band.p25)}%`, width: `${x(band.p75) - x(band.p25)}%`, height: "10px", background: `${INK}66` }} />
                {near.map((p, i) => (
                  <span key={i} title={fmt(p)} style={{ position: "absolute", top: `${8 + (i % 3) * 5}px`, left: `calc(${x(p)}% - 3px)`, width: "6px", height: "6px", borderRadius: "50%", background: "#141414", opacity: 0.35 }} />
                ))}
                <div style={{ position: "absolute", top: "18px", left: `calc(${x(price)}% - 1px)`, width: "2px", height: "26px", background: INK }} />
                <span style={{ position: "absolute", top: "46px", left: `${x(price)}%`, transform: "translateX(-50%)", fontSize: "0.7rem", fontWeight: 700, color: INK, whiteSpace: "nowrap" }}>Your pick {fmtK(price)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.68rem", color: "#999", marginTop: "0.75rem" }}>
                <span>{fmtK(lo)}</span><span>{fmtK(hi)}</span>
              </div>
              <p style={{ fontSize: "0.74rem", color: "#777", lineHeight: 1.55, marginTop: "0.6rem", marginBottom: 0 }}>
                Each dot is a real {T.short.toLowerCase()} {S.label.toLowerCase()} within 1.5 mm of your size, any metal or length. The shaded band is the range for your exact pick.
              </p>
            </div>
          )}

          <div style={card}>
            <p style={smallCap}>How price climbs with pearl size · {T.short} {S.label}</p>
            <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto" }} role="img" aria-label={`Price by pearl size for ${T.short} ${S.label.toLowerCase()} from ${cMin} to ${cMax} mm`}>
              {yTicks.map((v) => (
                <g key={v}>
                  <line x1={pad.l} x2={W - pad.r} y1={cy(v)} y2={cy(v)} stroke="#eee" />
                  <text x={pad.l - 6} y={cy(v) + 4} textAnchor="end" fontSize="11" fill="#999">{fmtK(v)}</text>
                </g>
              ))}
              {xTicks.map((v) => <text key={v} x={cx(v)} y={H - 10} textAnchor="middle" fontSize="11" fill="#999">{v} mm</text>)}
              <path d={areaPath} fill={`${INK}1f`} />
              <path d={path(2)} fill="none" stroke={INK} strokeWidth="2.5" />
              <line x1={cx(size)} x2={cx(size)} y1={pad.t} y2={H - pad.b} stroke="#141414" strokeOpacity="0.3" />
              <circle cx={cx(size)} cy={cy(price)} r="5" fill="#141414" />
            </svg>
            <p style={{ fontSize: "0.74rem", color: "#777", marginTop: "0.25rem", marginBottom: 0 }}>Solid line: good luster. Shaded area: soft to high luster. Black dot: your pick.</p>
          </div>

          <div style={card}>
            <p style={smallCap}>Same piece in other pearl types</p>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
              <tbody>
                <tr style={{ borderBottom: "1px solid #f0f0f0", fontWeight: 700 }}><td style={{ padding: "7px 0" }}>Your {T.short}</td><td style={{ padding: "7px 0", textAlign: "right" }}>{fmt(price)}</td><td /></tr>
                {others.map((o) => (
                  <tr key={o.t.key} style={{ borderBottom: "1px solid #f0f0f0" }}>
                    <td style={{ padding: "7px 0" }}>{o.t.short}</td>
                    <td style={{ padding: "7px 0", textAlign: "right" }}>{o.ok ? fmt(o.price) : <span style={{ color: "#bbb", fontSize: "0.75rem" }}>not sold at this size</span>}</td>
                    <td style={{ padding: "7px 0 7px 10px", textAlign: "right", fontSize: "0.75rem", color: "#999", whiteSpace: "nowrap" }}>{o.ok ? `${(o.price / price).toFixed(1)}×` : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p style={{ fontSize: "0.7rem", color: "#999", lineHeight: 1.5, marginTop: "0.5rem", marginBottom: 0 }}>
              Same item, size, metal and quality tier. Only shown where we have real pieces near this size.
            </p>
          </div>

          <div style={card}>
            <p style={smallCap}>Farzana&apos;s notes for this piece</p>
            <ul style={{ fontSize: "0.88rem", color: "#333", lineHeight: 1.65, paddingLeft: "1.1rem", margin: 0 }}>
              {tips.map((t) => <li key={t} style={{ marginBottom: "0.35rem" }}>{t}</li>)}
            </ul>
          </div>

          <p style={{ fontSize: "0.72rem", color: "#999", lineHeight: 1.6, margin: 0 }}>
            Estimates come from {M.total} real pearl jewelry listings checked through {monthYear(M.newestPriceDate)}, at their sale prices. In testing on pieces the model never saw, {Math.round(M.coverageP10P90 * 100)}% fell inside the range shown. Listings don&apos;t grade luster or surface, so you choose the quality tier. This is a retail price guide, not an appraisal.
          </p>
      </div>

      <StickyPriceBar watchId="pl-price-panel" price={price} sub={"typical price"} href={pearlSearchUrl({ type, style: st })} label="See matches" />
      <style>{CALC_CSS}</style>
      <style>{`
        .gem-grid { grid-template-columns: 1fr; }
        @media (min-width: 960px) {
          .gem-grid { grid-template-columns: minmax(330px, 400px) 1fr; }
        }
      `}</style>
    </div>
  );
}
