"use client";
import { useStickyIfFits, StickyPriceBar, CALC_CSS } from "@/components/CalcUi";
import { useEffect, useMemo, useState } from "react";
import cModel from "@/data/colored-model.json";
import {
  coloredBand, coloredCurve, coloredConfidence, coloredMatches, coloredNearby, coloredBargains, coloredSearchUrl, coloredStoneUrl,
  caratRange, shapesFor, claritiesFor, modifiersFor, intensitiesFor, hasEstimate, COLORED_PAGES,
  COLOR_LABEL, INTENSITIES, type ColoredModel, type ColorKey, type Kind, type ColoredRow, type ColoredInput, type ColoredMatch,
} from "@/lib/coloredModel";
import { QuoteCheck } from "@/components/CalcExtras";
import { loadData } from "@/lib/packedData";

const M = cModel as unknown as ColoredModel;
const ALL: ColorKey[] = ["pink", "yellow", "red", "blue", "green", "purple", "orange", "brown", "gray"];
const SWATCH: Record<ColorKey, string> = { pink: "#e48aa8", yellow: "#e8c33a", red: "#b3261e", blue: "#3a6fd1", green: "#3f9a5a", purple: "#8a4fb3", orange: "#e8873a", brown: "#8a5a3a", gray: "#8f8f8f" };
const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const fmtK = (n: number) => (n >= 1e6 ? "$" + (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, "") + "M" : n >= 10000 ? "$" + Math.round(n / 1000) + "k" : n >= 1000 ? "$" + (n / 1000).toFixed(1).replace(/\.0$/, "") + "k" : "$" + Math.round(n));
const monthYear = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
const shortI = (i: string) => (i === "Fancy" ? "Fancy" : i.replace("Fancy ", ""));

export default function ColoredDiamondCalculator({ fixedColor, defaultKind = "natural", noEstimateNote, start }: {
  fixedColor?: ColorKey;
  defaultKind?: Kind;
  /** Shown when we have too few stones for an estimate (e.g. natural red). */
  noEstimateNote?: Partial<Record<string, React.ReactNode>>;
  /** Starting clarity per type, to match the page text (otherwise the most common grade). */
  start?: Partial<Record<Kind, { clarity?: string; modifier?: string }>>;
}) {
  const [color, setColor] = useState<ColorKey>(fixedColor ?? "pink");
  const [kind, setKind] = useState<Kind>(defaultKind);
  const [intensity, setIntensity] = useState(""); // "" = the most common for this color and type
  const [modifier, setModifier] = useState<string | null>(null); // null = most common hue
  const [shape, setShape] = useState("");
  const [carat, setCarat] = useState(1);
  const [clarity, setClarity] = useState("");
  const [rows, setRows] = useState<ColoredRow[] | null>(null);
  const [copied, setCopied] = useState(false);

  // Shared links: ?color=pink&type=lab&intensity=Fancy+Vivid&hue=Purplish&shape=Oval&ct=1.2&clarity=VS1
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const c = q.get("color") as ColorKey | null; if (!fixedColor && c && ALL.includes(c)) setColor(c);
    const t = q.get("type"); if (t === "lab" || t === "natural") setKind(t);
    const i = q.get("intensity"); if (i && (INTENSITIES as readonly string[]).includes(i)) setIntensity(i);
    const h = q.get("hue"); if (h !== null) setModifier(h === "pure" ? "" : h);
    const s = q.get("shape"); if (s) setShape(s);
    const ct = parseFloat(q.get("ct") || ""); if (ct > 0) setCarat(Math.round(ct * 100) / 100);
    const cl = q.get("clarity"); if (cl) setClarity(cl);
  }, [fixedColor]);

  useEffect(() => {
    setRows(null);
    loadData(`colored-stones-${color}`).then(setRows).catch(() => setRows([]));
  }, [color]);

  // Keep every choice valid for this color and type.
  const estimate = hasEstimate(M, color, kind);
  const shapes = shapesFor(M, color, kind), clarities = claritiesFor(M, kind), mods = modifiersFor(M, color, kind), ints = intensitiesFor(M, color, kind);
  const F = M.facts[color]?.[kind === "lab" ? "Lab" : "Natural"];
  const top = (list: [string, number][] | undefined, ok: string[]) => (list ?? []).map(([k]) => k).find((k) => ok.includes(k));
  const sh = shapes.includes(shape) ? shape : top(F?.shapes, shapes) ?? shapes[0];
  const cl = clarities.includes(clarity) ? clarity : start?.[kind]?.clarity && clarities.includes(start[kind]!.clarity!) ? start[kind]!.clarity! : top(F?.clarities?.filter(([c]) => c !== "CO"), clarities) ?? clarities[0];
  const md = modifier !== null && mods.includes(modifier) ? modifier : start?.[kind]?.modifier !== undefined && mods.includes(start[kind]!.modifier!) ? start[kind]!.modifier! : mods[0];
  const it = ints.includes(intensity) ? intensity : top(F?.intensities, ints) ?? ints[ints.length - 1];
  const [minCt, maxCt] = caratRange(M, color, kind);
  const ct = Math.min(maxCt, Math.max(minCt, carat));
  const input: ColoredInput = { color, kind, intensity: it, carat: ct, clarity: cl, shape: sh, modifier: md };

  useEffect(() => {
    const q = new URLSearchParams({ ...(fixedColor ? {} : { color }), type: kind, intensity: it, hue: md || "pure", shape: sh, ct: ct.toFixed(2), clarity: cl });
    window.history.replaceState(null, "", `${window.location.pathname}?${q.toString()}#calculator`);
  }, [fixedColor, color, kind, it, md, sh, ct, cl]);

  const band = useMemo(() => coloredBand(M, input), [color, kind, it, md, sh, ct, cl]); // eslint-disable-line react-hooks/exhaustive-deps
  const price = band.p50;
  const conf = coloredConfidence(M, color, kind, it);
  const otherKind: Kind = kind === "lab" ? "natural" : "lab";
  const other = hasEstimate(M, color, otherKind) ? coloredBand(M, { ...input, kind: otherKind, intensity: intensitiesFor(M, color, otherKind).includes(it) ? it : intensitiesFor(M, color, otherKind).slice(-1)[0], shape: shapesFor(M, color, otherKind).includes(sh) ? sh : shapesFor(M, color, otherKind)[0], clarity: claritiesFor(M, otherKind).includes(cl) ? cl : "VS2", modifier: "" }) : null;
  const ladder = ints.map((i) => ({ i, p: coloredBand(M, { ...input, intensity: i }).p50 }));
  const others = ALL.filter((c) => c !== color && hasEstimate(M, c, kind)).map((c) => {
    const s2 = shapesFor(M, c, kind).includes(sh) ? sh : shapesFor(M, c, kind)[0];
    const i2 = intensitiesFor(M, c, kind).includes(it) ? it : intensitiesFor(M, c, kind).slice(-1)[0];
    const [a, b] = caratRange(M, c, kind);
    return { c, inRange: ct >= a && ct <= b, i2, p: coloredBand(M, { ...input, color: c, shape: s2, intensity: i2, modifier: "" }).p50 };
  }).sort((a, b) => b.p - a.p);
  const curve = useMemo(() => (estimate ? coloredCurve(M, { color, kind, intensity: it, clarity: cl, shape: sh, modifier: md }) : []), [estimate, color, kind, it, cl, sh, md]);
  const matches: ColoredMatch[] = useMemo(() => (rows ? coloredMatches(M, rows, input) : []), [rows, color, kind, it, md, sh, ct, cl]); // eslint-disable-line react-hooks/exhaustive-deps
  const near = useMemo(() => (rows ? coloredNearby(rows, input) : []), [rows, color, kind, it, ct]); // eslint-disable-line react-hooks/exhaustive-deps
  const deals = useMemo(() => (rows ? coloredBargains(M, rows, color, kind, md) : []), [rows, color, kind, md]);
  const allOfKind = rows ? rows.filter((r) => r[1] === (kind === "lab" ? 1 : 0)) : [];
  const listed: ColoredMatch[] = estimate ? matches : [...allOfKind].sort((a, b) => b[8] - a[8]).slice(0, 6)
    .map((r) => ({ id: r[0], ct: r[2], intensity: INTENSITIES[r[3]] ?? "Fancy", hue: r[4], clarity: r[5], shape: r[6], price: r[8], was: r[9], url: coloredStoneUrl(r[10]), vsEstimate: 0 }));
  const L = COLOR_LABEL[color], l = L.toLowerCase(), kindWord = kind === "lab" ? "lab-grown" : "natural";

  async function share() {
    try { await navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* ignore */ }
  }

  const label: React.CSSProperties = { display: "block", fontFamily: "var(--body)", fontSize: "0.68rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.14em", color: "#888", marginBottom: "0.85rem" };
  const btn: React.CSSProperties = { cursor: "pointer", fontFamily: "var(--body)", fontSize: "0.8rem", fontWeight: 500, padding: "9px 12px", transition: "all 0.15s", border: "1px solid #e0e0e0", background: "#fff", color: "#444" };
  const on: React.CSSProperties = { background: "#141414", color: "#fff", border: "1px solid #141414" };
  const card: React.CSSProperties = { background: "#fff", border: "1px solid #ebe7df", padding: "1.5rem" };
  const smallCap: React.CSSProperties = { fontSize: "0.66rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#999", marginBottom: "0.6rem" };
  const INK = SWATCH[color];

  // market strip
  const lo = Math.min(band.p10, ...near) * 0.92, hi = Math.max(band.p90, ...near) * 1.08;
  const x = (v: number) => ((Math.log(v) - Math.log(lo)) / (Math.log(hi) - Math.log(lo))) * 100;
  // chart
  const W = 640, H = 230, pad = { l: 56, r: 14, t: 14, b: 30 };
  const cMin = curve[0]?.[0] ?? 0, cMax = curve[curve.length - 1]?.[0] ?? 1;
  const yMax = Math.max(1, ...curve.map((p) => p[3])) * 1.05;
  const cx = (v: number) => pad.l + ((v - cMin) / Math.max(0.01, cMax - cMin)) * (W - pad.l - pad.r);
  const cy = (v: number) => H - pad.b - (v / yMax) * (H - pad.t - pad.b);
  const path = (k: number) => curve.map((p, i) => `${i ? "L" : "M"}${cx(p[0]).toFixed(1)},${cy(p[k]).toFixed(1)}`).join(" ");
  const area = `${curve.map((p, i) => `${i ? "L" : "M"}${cx(p[0]).toFixed(1)},${cy(p[3]).toFixed(1)}`).join(" ")} ${[...curve].reverse().map((p) => `L${cx(p[0]).toFixed(1)},${cy(p[1]).toFixed(1)}`).join(" ")} Z`;
  const span = cMax - cMin, stepX = span > 6 ? 2 : span > 2.5 ? 1 : 0.25;
  const xTicks = Array.from({ length: Math.floor((cMax - Math.ceil(cMin / stepX) * stepX) / stepX) + 1 }, (_, i) => Math.round((Math.ceil(cMin / stepX) * stepX + i * stepX) * 100) / 100);

  const StoneRow = ({ m, badge }: { m: ColoredMatch; badge?: boolean }) => (
    <a href={m.url} target="_blank" rel="sponsored noopener noreferrer"
      style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", padding: "10px 12px", border: "1px solid #eee", textDecoration: "none", color: "#222" }}>
      <span style={{ fontSize: "0.84rem", lineHeight: 1.45 }}>
        {m.ct.toFixed(2)} ct {m.shape} · {m.intensity} {m.hue} · {m.clarity === "CO" ? "color-only report" : m.clarity}
        {(badge || m.vsEstimate <= -0.15) && estimate && <span style={{ display: "block", fontSize: "0.7rem", color: "#2e7d32", fontWeight: 600 }}>{Math.round(-m.vsEstimate * 100)}% below our estimate for its specs</span>}
      </span>
      <span style={{ textAlign: "right", whiteSpace: "nowrap" }}>
        <span style={{ display: "block", fontSize: "0.9rem", fontWeight: 700 }}>{fmt(m.price)} →</span>
        {m.was > m.price && <span style={{ display: "block", fontSize: "0.7rem", color: "#aaa", textDecoration: "line-through" }}>{fmt(m.was)}</span>}
      </span>
    </a>
  );

  const stickyPanel = useStickyIfFits("cd-price-panel"); // the price and its button stay in view while you change the inputs
  return (
    <div id="calculator" style={{ maxWidth: "1180px", margin: "0 auto", padding: "3rem 1.25rem 4rem", fontFamily: "var(--body)" }}>
      <div className="gem-grid" style={{ display: "grid", gap: "2rem", alignItems: "stretch" }}>

        {/* ───────── Inputs ───────── */}
        <div style={{ ...card, padding: "1.75rem" }}>
          {!fixedColor && (<>
            <span style={label}>Color</span>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: "6px", marginBottom: "1.6rem" }}>
              {ALL.map((c) => (
                <button key={c} type="button" aria-pressed={color === c} onClick={() => setColor(c)} style={{ ...btn, padding: "9px 6px", display: "flex", alignItems: "center", gap: "6px", justifyContent: "center", ...(color === c ? on : {}) }}>
                  <span aria-hidden style={{ width: "10px", height: "10px", borderRadius: "50%", background: SWATCH[c], flexShrink: 0 }} />{COLOR_LABEL[c]}
                </button>
              ))}
            </div>
          </>)}

          <span style={label}>{fixedColor ? "1." : "2."} Natural or lab-grown</span>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px" }}>
            {(["natural", "lab"] as Kind[]).map((k) => (
              <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} style={{ ...btn, padding: "11px 0", ...(kind === k ? on : {}) }}>
                {k === "natural" ? "Natural" : "Lab-grown"} <span style={{ opacity: 0.6, fontSize: "0.7rem" }}>({(k === "lab" ? M.lab : M.natural).counts[color] ?? 0})</span>
              </button>
            ))}
          </div>

          <span style={{ ...label, marginTop: "1.6rem" }}>{fixedColor ? "2." : "3."} Color intensity</span>
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${ints.length}, minmax(0,1fr))`, gap: "6px" }}>
            {ints.map((i) => <button key={i} type="button" aria-pressed={it === i} onClick={() => setIntensity(i)} style={{ ...btn, padding: "10px 0", ...(it === i ? on : {}) }}>{i}</button>)}
          </div>
          <p style={{ fontSize: "0.7rem", color: "#999", lineHeight: 1.5, marginTop: "0.5rem", marginBottom: 0 }}>The grade on the report. Vivid is the strongest color and costs the most.</p>

          {mods.length > 1 && (<>
            <span style={{ ...label, marginTop: "1.6rem" }}>{fixedColor ? "3." : "4."} Hue</span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {mods.map((w) => <button key={w || "pure"} type="button" aria-pressed={md === w} onClick={() => setModifier(w)} style={{ ...btn, ...(md === w ? on : {}) }}>{w ? `${w} ${l}` : `Pure ${l}`}</button>)}
            </div>
            <p style={{ fontSize: "0.7rem", color: "#999", lineHeight: 1.5, marginTop: "0.5rem", marginBottom: 0 }}>A second color in the name, like &ldquo;Brownish {L}&rdquo;, changes the price.</p>
          </>)}

          <span style={{ ...label, marginTop: "1.6rem" }}>Shape</span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {shapes.map((s) => <button key={s} type="button" aria-pressed={sh === s} onClick={() => setShape(s)} style={{ ...btn, ...(sh === s ? on : {}) }}>{s}</button>)}
          </div>

          <span style={{ ...label, marginTop: "1.6rem" }}>Carat weight</span>
          <div style={{ background: "#fafaf8", border: "1px solid #eee", padding: "1rem 1.25rem" }}>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: "6px" }}>
              <input type="number" min={minCt} max={maxCt} step="0.01" value={carat} aria-label="Carat weight (type a value)"
                onChange={(e) => { const v = parseFloat(e.target.value); if (!isNaN(v)) setCarat(v); }} onBlur={() => setCarat(ct)}
                style={{ width: "5ch", fontFamily: "var(--heading)", fontSize: "2.4rem", fontWeight: 300, color: "#111", border: "none", borderBottom: "1px solid #ddd", background: "transparent", textAlign: "right" }} />
              <span style={{ fontFamily: "var(--heading)", fontSize: "2.4rem", fontWeight: 300, color: "#111" }}>ct</span>
            </div>
            <input type="range" min={minCt} max={maxCt} step="0.01" value={ct} aria-label="Carat weight" onChange={(e) => setCarat(parseFloat(e.target.value))}
              style={{ width: "100%", accentColor: INK, cursor: "pointer", marginTop: "0.5rem", height: "28px" }} />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.68rem", color: "#999" }}><span>{minCt.toFixed(2)} ct</span><span>{maxCt.toFixed(2)} ct</span></div>
            {carat !== ct && <p style={{ fontSize: "0.72rem", color: "#a05a00", marginTop: "0.5rem", marginBottom: 0 }}>We have enough {kindWord} {l} diamonds from {minCt.toFixed(2)} to {maxCt.toFixed(2)} ct, so we used {ct.toFixed(2)} ct.</p>}
          </div>

          <span style={{ ...label, marginTop: "1.6rem" }}>Clarity</span>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0,1fr))", gap: "6px" }}>
            {clarities.map((c) => <button key={c} type="button" aria-pressed={cl === c} onClick={() => setClarity(c)} style={{ ...btn, padding: "10px 0", ...(cl === c ? on : {}) }}>{c}</button>)}
          </div>
          <p style={{ fontSize: "0.7rem", color: "#999", lineHeight: 1.5, marginTop: "0.5rem", marginBottom: 0 }}>
            {kind === "natural" ? "CO means the report grades color only, with no clarity grade. Clarity matters less in colored diamonds than in white ones." : "Most lab colored diamonds are VS1 or VVS2."}
          </p>
        </div>

        {/* ───────── Result ───────── */}
        <div>
          <div id="cd-price-panel" aria-live="polite" style={{ ...stickyPanel }}>
          {!estimate ? (
            <div style={{ background: "#141414", color: "#fff", padding: "2rem 1.75rem" }}>
              <p style={{ fontSize: "0.68rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "0.5rem" }}>{kindWord} {l} diamond</p>
              <p style={{ fontFamily: "var(--heading)", fontSize: "clamp(1.8rem, 4vw, 2.6rem)", fontWeight: 300, lineHeight: 1.15, margin: "0.25rem 0 0.75rem" }}>
                {allOfKind.length === 0 ? `No ${kindWord} ${l} diamonds for sale right now` : `Only ${allOfKind.length} ${kindWord} ${l} diamonds for sale`}
              </p>
              <p style={{ fontSize: "0.9rem", color: "rgba(255,255,255,0.7)", lineHeight: 1.6, marginBottom: 0 }}>
                That&apos;s too few for an honest estimate, so we don&apos;t make one up. {allOfKind.length > 0 ? "Here are the real stones and their prices." : ""}
              </p>
              {noEstimateNote?.[kind] && <div style={{ fontSize: "0.88rem", color: "rgba(255,255,255,0.8)", lineHeight: 1.65, marginTop: "1rem" }}>{noEstimateNote[kind]}</div>}
              {hasEstimate(M, color, otherKind) && (
                <button type="button" onClick={() => setKind(otherKind)} style={{ marginTop: "1.25rem", border: "1px solid var(--gold)", background: "transparent", color: "#fff", padding: "10px 14px", cursor: "pointer", fontSize: "0.78rem", letterSpacing: "0.06em" }}>
                  Price a {otherKind === "lab" ? "lab-grown" : "natural"} {l} diamond instead →
                </button>
              )}
            </div>
          ) : (
            <div style={{ background: "#141414", color: "#fff", padding: "2rem 1.75rem" }}>
              <p style={{ fontSize: "0.68rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "0.5rem" }}>
                {ct.toFixed(2)} ct {sh} · {it} {md ? `${md} ` : ""}{L} · {cl} · {kind === "lab" ? "Lab-grown" : "Natural"}
              </p>
              <p style={{ fontFamily: "var(--heading)", fontSize: "clamp(2.8rem, 7vw, 4.4rem)", fontWeight: 300, lineHeight: 1, margin: "0.25rem 0 0.75rem" }}>{fmt(price)}</p>
              <p style={{ fontSize: "0.92rem", color: "rgba(255,255,255,0.7)", marginBottom: "0.5rem" }}>
                About {fmt(price / ct)} per carat. Most {kindWord} {l} diamonds like this sell for {fmt(band.p10)}–{fmt(band.p90)}.
              </p>
              <p style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.5)", marginBottom: "1rem" }}>Loose stone only, no setting.</p>
              <a href={coloredSearchUrl(color, kind, estimate ? band : undefined)} target="_blank" rel="sponsored noopener noreferrer"
                style={{ display: "block", textAlign: "center", marginTop: "0.25rem", padding: "16px", background: "#fff", color: "#141414", fontSize: "0.78rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", textDecoration: "none" }}>
                See Matching {L} Diamonds →
              </a>
              <p style={{ fontSize: "0.74rem", color: "rgba(255,255,255,0.55)", textAlign: "center", marginTop: "8px", marginBottom: 0 }}>
                {estimate ? <>Opens {kindWord} {l} diamonds priced around your estimate. </> : <>Opens every {kindWord} {l} diamond for sale. </>}
                <a href={coloredSearchUrl(color, kind)} target="_blank" rel="sponsored noopener noreferrer" style={{ color: "rgba(255,255,255,0.8)" }}>See all {kindWord} {l} diamonds</a>
              </p>
              <p style={{ fontSize: "0.68rem", color: "rgba(255,255,255,0.4)", textAlign: "center", marginTop: "6px", marginBottom: "1.25rem" }}>Affiliate link. No extra cost to you.</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", fontSize: "0.72rem" }}>
                <span style={{ border: "1px solid #444", padding: "4px 10px" }}>Confidence: <strong>{conf.label}</strong></span>
                <span style={{ border: "1px solid #444", padding: "4px 10px" }}>{(kind === "lab" ? M.lab : M.natural).counts[color]} {kindWord} {l} diamonds in our data</span>
                <button type="button" onClick={share} style={{ border: "1px solid #444", padding: "4px 10px", background: "transparent", color: "#fff", cursor: "pointer", fontSize: "0.72rem" }}>
                  {copied ? "Link copied ✓" : "Copy link to this result"}
                </button>
              </div>
              <p style={{ fontSize: "0.72rem", color: "rgba(255,255,255,0.45)", marginTop: "0.75rem", marginBottom: 0 }}>{conf.note}</p>
            </div>
          )}
            {!estimate && (
            <div style={{ background: "#141414", padding: "0 1.75rem 1.75rem", marginTop: "-1px" }}>
              <a href={coloredSearchUrl(color, kind, estimate ? band : undefined)} target="_blank" rel="sponsored noopener noreferrer"
                style={{ display: "block", textAlign: "center", marginTop: "1.5rem", padding: "16px", background: "#fff", color: "#141414", fontSize: "0.78rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", textDecoration: "none" }}>
                See Matching {L} Diamonds →
              </a>
              <p style={{ fontSize: "0.74rem", color: "rgba(255,255,255,0.55)", textAlign: "center", marginTop: "8px", marginBottom: 0 }}>
                {estimate ? <>Opens {kindWord} {l} diamonds priced around your estimate. </> : <>Opens every {kindWord} {l} diamond for sale. </>}
                <a href={coloredSearchUrl(color, kind)} target="_blank" rel="sponsored noopener noreferrer" style={{ color: "rgba(255,255,255,0.8)" }}>See all {kindWord} {l} diamonds</a>
              </p>
              <p style={{ fontSize: "0.68rem", color: "rgba(255,255,255,0.4)", textAlign: "center", marginTop: "6px", marginBottom: 0 }}>Affiliate link. No extra cost to you.</p>
            </div>
            )}
          </div>
        </div>
      </div>

      {/* ───────── Details: full width under the calculator ───────── */}
      <div style={{ display: "grid", gap: "1.25rem", marginTop: "2rem" }}>
          <div style={card}>
            <p style={smallCap}>{estimate ? `Real ${l} diamonds near your pick` : `Real ${kindWord} ${l} diamonds for sale`}</p>
            {rows === null && <p style={{ fontSize: "0.85rem", color: "#999" }}>Loading real {l} diamonds…</p>}
            {rows !== null && listed.length === 0 && (
              <p style={{ fontSize: "0.85rem", color: "#999" }}>None listed in our latest check.</p>
            )}
            <div style={{ display: "grid", gap: "8px" }}>
              {listed.map((m) => <StoneRow key={m.id} m={m} />)}
            </div>
            <p style={{ fontSize: "0.7rem", color: "#aaa", marginTop: "0.6rem", marginBottom: 0 }}>Prices checked {monthYear(M.newestPriceDate)}. Check the live page, photos and report before you buy.</p>
          </div>

          {estimate && deals.length > 0 && (
            <div style={card}>
              <p style={smallCap}>Priced below our estimate ({kindWord} {md ? `${md.toLowerCase()} ` : "pure "}{l})</p>
              <div style={{ display: "grid", gap: "8px" }}>{deals.map((m) => <StoneRow key={m.id} m={m} badge />)}</div>
              <p style={{ fontSize: "0.7rem", color: "#999", lineHeight: 1.5, marginTop: "0.6rem", marginBottom: 0 }}>Cheaper than stones with the same specs usually sell for. A low price can mean a weaker shade, so check the photos and video.</p>
            </div>
          )}


          {estimate && (
            <div className="gem-two" style={{ display: "grid", gap: "1.25rem" }}>
              <div style={card}>
                <p style={smallCap}>Same specs, {otherKind === "lab" ? "lab-grown" : "natural"}</p>
                {other ? (<>
                  <p style={{ fontFamily: "var(--heading)", fontSize: "2rem", fontWeight: 300, margin: "0 0 0.25rem", color: "#111" }}>{fmt(other.p50)}</p>
                  <p style={{ fontSize: "0.85rem", color: "#444", margin: 0 }}>
                    {kind === "natural"
                      ? <>A lab-grown {l} diamond costs about <strong>{((other.p50 / price) * 100).toFixed(other.p50 / price < 0.01 ? 2 : 1)}%</strong> of this natural one.</>
                      : <>A natural one costs about <strong>{Math.round(other.p50 / price).toLocaleString("en-US")}×</strong> more.</>}
                  </p>
                </>) : (
                  <p style={{ fontSize: "0.85rem", color: "#444", margin: 0 }}>{otherKind === "natural" ? `Natural ${l} diamonds are too rare to price this way. Almost none were for sale.` : `No lab-grown ${l} diamonds were for sale.`}</p>
                )}
                <button type="button" onClick={() => setKind(otherKind)} style={{ marginTop: "0.6rem", border: "none", background: "none", padding: 0, color: "#777", textDecoration: "underline", cursor: "pointer", fontSize: "0.72rem" }}>Switch to {otherKind === "lab" ? "lab-grown" : "natural"}</button>
              </div>
              <div style={card}>
                <p style={smallCap}>If you sell it later</p>
                {kind === "lab" ? (<>
                  <p style={{ fontFamily: "var(--heading)", fontSize: "2rem", fontWeight: 300, margin: "0 0 0.25rem", color: "#111" }}>~{fmt(price * 0.1)} or less</p>
                  <p style={{ fontSize: "0.85rem", color: "#444", margin: 0 }}>Lab diamonds often lose up to 90% of what you paid, and many shops won&apos;t take them.</p>
                </>) : (<>
                  <p style={{ fontFamily: "var(--heading)", fontSize: "1.35rem", fontWeight: 300, margin: "0 0 0.4rem", color: "#111" }}>Well under this price</p>
                  <p style={{ fontSize: "0.85rem", color: "#444", margin: 0 }}>There&apos;s no reliable published resale rate for colored diamonds. Dealers buy below retail, and pure, strong colors hold value best.</p>
                </>)}
                <p style={{ fontSize: "0.7rem", color: "#999", lineHeight: 1.5, marginTop: "0.5rem", marginBottom: 0 }}>Sources in our <a href="/diamond-resale-value-calculator" style={{ color: "#777" }}>resale calculator</a>.</p>
              </div>
            </div>
          )}

          {estimate && <QuoteCheck low={band.p10} mid={price} high={band.p90} what={`${kindWord} ${l} diamonds like this`} hint="Set the type, intensity, hue, shape, carat and clarity above to match the report first." />}

          {estimate && near.length > 0 && (
            <div style={card}>
              <p style={smallCap}>Where this price sits among real {l} diamonds</p>
              <div style={{ position: "relative", height: "62px", margin: "1.5rem 0 0.5rem" }}>
                <div style={{ position: "absolute", top: "26px", left: 0, right: 0, height: "10px", background: "#f1efe9" }} />
                <div style={{ position: "absolute", top: "26px", left: `${x(band.p10)}%`, width: `${x(band.p90) - x(band.p10)}%`, height: "10px", background: `${INK}40` }} />
                <div style={{ position: "absolute", top: "26px", left: `${x(band.p25)}%`, width: `${Math.max(1, x(band.p75) - x(band.p25))}%`, height: "10px", background: `${INK}80` }} />
                {near.slice(0, 120).map((p, i) => <span key={i} title={fmt(p)} style={{ position: "absolute", top: `${8 + (i % 3) * 5}px`, left: `calc(${x(p)}% - 3px)`, width: "6px", height: "6px", borderRadius: "50%", background: "#141414", opacity: 0.3 }} />)}
                <div style={{ position: "absolute", top: "18px", left: `calc(${x(price)}% - 1px)`, width: "2px", height: "26px", background: "#141414" }} />
                <span style={{ position: "absolute", top: "46px", left: `${Math.min(88, Math.max(12, x(price)))}%`, transform: "translateX(-50%)", fontSize: "0.7rem", fontWeight: 700, color: "#141414", whiteSpace: "nowrap" }}>Your pick {fmtK(price)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.68rem", color: "#999", marginTop: "0.75rem" }}><span>{fmtK(lo)}</span><span>{fmtK(hi)}</span></div>
              <p style={{ fontSize: "0.74rem", color: "#777", lineHeight: 1.55, marginTop: "0.6rem", marginBottom: 0 }}>
                Each dot is a real {kindWord} {it} {l} diamond within 20% of {ct.toFixed(2)} ct, any shape or clarity ({near.length} found).
              </p>
            </div>
          )}

          {estimate && curve.length > 1 && (
            <div style={card}>
              <p style={smallCap}>{L} diamond price chart · {it} {sh} {cl}</p>
              <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto" }} role="img" aria-label={`${kindWord} ${l} diamond price by carat`}>
                {[0.25, 0.5, 0.75, 1].map((f) => yMax * f).map((v) => (<g key={v}><line x1={pad.l} x2={W - pad.r} y1={cy(v)} y2={cy(v)} stroke="#eee" /><text x={pad.l - 6} y={cy(v) + 4} textAnchor="end" fontSize="11" fill="#999">{fmtK(v)}</text></g>))}
                {xTicks.map((v) => <text key={v} x={cx(v)} y={H - 10} textAnchor="middle" fontSize="11" fill="#999">{v} ct</text>)}
                <path d={area} fill={`${INK}30`} />
                <path d={path(2)} fill="none" stroke={INK} strokeWidth="2.5" />
                <line x1={cx(ct)} x2={cx(ct)} y1={pad.t} y2={H - pad.b} stroke="#141414" strokeOpacity="0.3" />
                <circle cx={cx(ct)} cy={cy(Math.min(price, yMax))} r="5" fill="#141414" />
              </svg>
              <p style={{ fontSize: "0.74rem", color: "#777", marginTop: "0.25rem", marginBottom: 0 }}>Solid line: middle price. Shaded: the middle half of prices. Black dot: your pick.</p>
            </div>
          )}

          {estimate && ladder.length > 1 && (
            <div style={card}>
              <p style={smallCap}>Same stone, every intensity</p>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
                <tbody>
                  {ladder.map((r) => (
                    <tr key={r.i} style={{ borderBottom: "1px solid #f0f0f0", fontWeight: r.i === it ? 700 : 400 }}>
                      <td style={{ padding: "7px 0" }}>{r.i} {L}{r.i === it ? " (yours)" : ""}</td>
                      <td style={{ padding: "7px 0", textAlign: "right" }}>{fmt(r.p)}</td>
                      <td style={{ padding: "7px 0 7px 10px", textAlign: "right", color: "#999", fontSize: "0.75rem", whiteSpace: "nowrap" }}>{r.i === it ? "" : `${(r.p / price).toFixed(r.p / price < 10 ? 1 : 0)}×`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p style={{ fontSize: "0.7rem", color: "#999", lineHeight: 1.5, marginTop: "0.5rem", marginBottom: 0 }}>
                {kind === "lab" ? "Lab colors are made on purpose, so intensity barely changes the price." : "In natural colored diamonds, a stronger color is the biggest price jump of all."}
              </p>
            </div>
          )}

          {estimate && others.length > 0 && (
            <div style={card}>
              <p style={smallCap}>Same size and grade, other colors ({kindWord})</p>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
                <tbody>
                  {[{ c: color, inRange: true, i2: it, p: price }, ...others].sort((a, b) => b.p - a.p).map((r) => (
                    <tr key={r.c} style={{ borderBottom: "1px solid #f0f0f0", fontWeight: r.c === color ? 700 : 400 }}>
                      <td style={{ padding: "7px 0", display: "flex", alignItems: "center", gap: "8px" }}>
                        <span aria-hidden style={{ width: "10px", height: "10px", borderRadius: "50%", background: SWATCH[r.c] }} />
                        {r.c === color || !COLORED_PAGES[r.c] ? COLOR_LABEL[r.c] : <a href={COLORED_PAGES[r.c]} style={{ color: "#222" }}>{COLOR_LABEL[r.c]}</a>}
                        {r.c === color ? " (yours)" : ""}{r.i2 !== it ? <span style={{ color: "#aaa", fontWeight: 400, fontSize: "0.72rem" }}>({shortI(r.i2)})</span> : null}
                      </td>
                      <td style={{ padding: "7px 0", textAlign: "right" }}>{fmt(r.p)}{!r.inRange ? "*" : ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p style={{ fontSize: "0.7rem", color: "#999", lineHeight: 1.5, marginTop: "0.5rem", marginBottom: 0 }}>Same carat, shape and clarity where that color comes in it. * Outside the sizes we have for that color, so priced at its nearest size.</p>
            </div>
          )}

          <div style={card}>
            <p style={smallCap}>Farzana&apos;s notes for this diamond</p>
            <ul style={{ fontSize: "0.88rem", color: "#333", lineHeight: 1.65, paddingLeft: "1.1rem", margin: 0 }}>
              {kind === "natural" ? (<>
                <li style={{ marginBottom: "0.35rem" }}>Judge the color first. Intensity and hue move the price far more than clarity does.</li>
                {md && mods.includes("") && (() => { const pure = coloredBand(M, { ...input, modifier: "" }).p50; const d = price / pure - 1; return Math.abs(d) >= 0.05 ? <li style={{ marginBottom: "0.35rem" }}>A {md.toLowerCase()} {l} costs about {Math.round(Math.abs(d) * 100)}% {d < 0 ? "less" : "more"} than a pure {l} with the same grades. Compare photos, since the second color changes the look.</li> : null; })()}
                <li style={{ marginBottom: "0.35rem" }}>Ask for the GIA report and check the number on <a href="https://www.gia.edu/report-check-landing" target="_blank" rel="noopener noreferrer" style={{ color: "#777" }}>GIA Report Check</a> before you pay.</li>
                <li style={{ marginBottom: "0.35rem" }}>Make sure the report says natural color. Treated colors cost far less.</li>
              </>) : (<>
                <li style={{ marginBottom: "0.35rem" }}>Lab colored diamonds are grown with their color, or treated after growth. Ask which, and check the IGI report.</li>
                <li style={{ marginBottom: "0.35rem" }}>Intensity barely changes lab prices, so pick the shade you love.</li>
                <li style={{ marginBottom: "0.35rem" }}>Check the report number on the <a href="https://www.igi.org/verify-your-report/" target="_blank" rel="noopener noreferrer" style={{ color: "#777" }}>IGI website</a> before you pay.</li>
              </>)}
            </ul>
          </div>

          <p style={{ fontSize: "0.72rem", color: "#999", lineHeight: 1.6, margin: 0 }}>
            Estimates come from {M.total.toLocaleString("en-US")} colored diamonds we checked on {monthYear(M.newestPriceDate)}. On stones held out of the model, the typical miss was {(M.natural.accuracy.medianError * 100).toFixed(0)}% for natural and {(M.lab.accuracy.medianError * 100).toFixed(0)}% for lab-grown. Natural colored diamonds vary more because every shade is different. This is a retail price guide, not an appraisal.
          </p>
      </div>

      <StickyPriceBar watchId="cd-price-panel" price={estimate ? price : "See stones"} sub={estimate ? "typical price" : "not enough stones to estimate"} href={coloredSearchUrl(color, kind, estimate ? band : undefined)} label="See matches" />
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
