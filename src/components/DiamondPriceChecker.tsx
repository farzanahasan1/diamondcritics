"use client";
// Diamond Price Checker: enter a diamond's specs and the price you were quoted. We compare it with our fair range
// for that exact stone (adjusted for the grading lab), with real listings of the same specs, and show a verdict,
// what to ask for, what the same money buys, and cheaper real stones.
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { NM, LM, COLORS, CLARITIES, priceAny } from "@/lib/diamondPrice";
import { labStoneUrl, type LabRow, type LabModel } from "@/lib/labModel";
import { blueNileSearchUrl } from "@/lib/priceModel";
import { loadData } from "@/lib/packedData";
import { SHAPES, SHAPE_LABEL } from "@/lib/ringCost";

const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const round50 = (v: number) => Math.round(v / 50) * 50;
const CUTS = ["Any", "Good", "Very Good", "Ideal", "Excellent"];
type Origin = "natural" | "lab";
type Verdict = { key: string; label: string; tone: string; text: string };

/** price factor for the grading lab, from the model's own lab effect */
const labFactor = (m: LabModel, lab: string, base: string) => Math.exp(((m.effects.lab as Record<string, number>)[lab] ?? 0) - ((m.effects.lab as Record<string, number>)[base] ?? 0));
const rowsCache: Record<string, Promise<LabRow[]>> = {};
const rowsFor = (o: Origin, sh: string) => (rowsCache[o + sh] ??= loadData<LabRow[]>(`${o === "lab" ? "lab" : "natural"}-stones-${sh}`).catch(() => []));

function verdictOf(p: number, low: number, mid: number, high: number): Verdict {
  if (p < low * 0.85) return { key: "low", label: "Suspiciously low", tone: "#8a5a00", text: "Far below what real listings ask. Check the grading report number before you pay." };
  if (p < low) return { key: "great", label: "Great deal", tone: "#1f7a4d", text: "Below almost every similar listing we found. Confirm the report, then move fast." };
  if (p <= mid) return { key: "good", label: "Good price", tone: "#2e8a5a", text: "At or under the fair middle for these exact specs." };
  if (p <= high) return { key: "fair", label: "Fair, but negotiable", tone: "#a8864a", text: "Inside the normal range, above the middle. Ask for a lower price." };
  if (p <= high * 1.25) return { key: "high", label: "High", tone: "#c25b1f", text: "Above what most similar listings ask. Negotiate hard or compare other stones." };
  return { key: "over", label: "Overpriced", tone: "#b3261e", text: "Well above the range for these specs. Same money buys a better stone elsewhere." };
}

export default function DiamondPriceChecker() {
  const [o, setO] = useState<Origin>("natural");
  const [sh, setSh] = useState("round");
  const [ct, setCt] = useState("1.00");
  const [c, setC] = useState("G");
  const [q, setQ] = useState("VS2");
  const [cut, setCut] = useState("Any");
  const [lab, setLab] = useState("GIA");
  const [quote, setQuote] = useState("");
  const [withSet, setWithSet] = useState(false);
  const [setPrice, setSetPrice] = useState("");
  const [real, setReal] = useState<{ key: string; n: number; cheaper: number; alts: LabRow[] } | null>(null);

  const M = o === "lab" ? LM : NM;
  const labs = o === "lab" ? ["IGI", "GIA", "GCAL"] : ["GIA", "IGI"];
  const curLab = labs.includes(lab) ? lab : labs[0];
  const carat = Math.min(10, Math.max(0.2, Number(ct.replace(",", ".")) || 0));
  const num = (s: string) => Number(s.replace(/[^0-9.]/g, "")) || 0;
  const stonePrice = Math.max(0, num(quote) - (withSet ? num(setPrice) : 0));

  const fair = useMemo(() => {
    if (!(carat >= 0.2)) return null;
    const e = priceAny({ origin: o, shape: sh, carat, color: c, clarity: q, ...(o === "natural" && cut !== "Any" ? { cut } : {}) });
    const f = labFactor(M, curLab, o === "lab" ? "IGI" : "GIA");
    const r10 = (x: number) => (x >= 10000 ? Math.round(x / 100) * 100 : Math.round(x / 10) * 10);
    return { low: r10(e.low * f), mid: r10(e.typical * f), high: r10(e.high * f), limited: e.confidence === "low" };
  }, [o, sh, carat, c, q, cut, curLab, M]);
  const v = fair && stonePrice > 0 ? verdictOf(stonePrice, fair.low, fair.mid, fair.high) : null;

  // same money: the biggest stone of these grades, and the best grade at this size
  const sameMoney = useMemo(() => {
    if (!fair || !stonePrice) return null;
    const f = fair.mid / priceAny({ origin: o, shape: sh, carat, color: c, clarity: q }).typical; // lab + cut factor
    let big = 0;
    for (let x = 0.3; x <= 6; x = Math.round((x + 0.01) * 100) / 100) if (priceAny({ origin: o, shape: sh, carat: x, color: c, clarity: q }).typical * f <= stonePrice) big = x;
    let best: { c: string; q: string } | null = null, score = -1;
    // only grades at least as good on both color and clarity; the biggest total step up wins (color first on ties)
    const c0 = COLORS.indexOf(c), q0 = CLARITIES.indexOf(q);
    COLORS.forEach((cc, ci) => CLARITIES.forEach((qq, qi) => {
      if (ci > c0 || qi > q0 || (ci === c0 && qi === q0)) return;
      if (priceAny({ origin: o, shape: sh, carat, color: cc, clarity: qq }).typical * f <= stonePrice) { const sc = (c0 - ci) + (q0 - qi) + (c0 - ci) * 0.01; if (sc > score) { score = sc; best = { c: cc, q: qq }; } }
    }));
    return { big, best: best as { c: string; q: string } | null };
  }, [fair, stonePrice, o, sh, carat, c, q]);

  // real listings with these specs (same or better grades, same lab), and cheaper ones to show
  const key = JSON.stringify([o, sh, carat, c, q, curLab, Math.round(stonePrice)]);
  useEffect(() => {
    let on = true;
    rowsFor(o, sh).then((rows) => {
      const ci = M.colors.indexOf(c), qi = M.clarities.indexOf(q), li = M.labs.indexOf(curLab);
      const near = (w: number) => rows.filter((r) => Math.abs(r[1] / carat - 1) <= w && r[2] <= ci && r[3] <= qi && (li < 0 || r[5] === li));
      let set = near(0.04); if (set.length < 8) set = near(0.08);
      const cheaper = stonePrice ? set.filter((r) => r[6] < stonePrice).length : 0;
      const alts = stonePrice ? rows.filter((r) => r[1] >= carat * 0.98 && r[1] <= carat * 1.15 && r[2] <= ci && r[3] <= qi && r[6] < stonePrice * 0.97 && (li < 0 || r[5] === li))
        .sort((a, b) => b[1] - a[1] || a[6] - b[6]).slice(0, 3) : [];
      if (on) setReal({ key, n: set.length, cheaper, alts });
    });
    return () => { on = false; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const live = real && real.key === key ? real : null;

  const search = blueNileSearchUrl({ origin: o, shape: sh, carat, color: c, clarity: q });
  const labAlt = o === "natural" ? priceAny({ origin: "lab", shape: sh, carat, color: c, clarity: q }).typical : 0;
  // gauge: log scale from 70% of the low end to 140% of the high end
  const pos = (p: number) => { if (!fair) return 0; const a = Math.log(fair.low * 0.7), b = Math.log(fair.high * 1.4); return Math.min(100, Math.max(0, ((Math.log(p) - a) / (b - a)) * 100)); };

  return (
    <div className="pc" id="calculator">
      <style>{CSS}</style>
      <div className="pc-grid">
        <div className="pc-form">
          <h3><span>01</span> The diamond</h3>
          <div className="pc-toggle">{(["natural", "lab"] as Origin[]).map((x) => <button key={x} className={o === x ? "on" : ""} aria-pressed={o === x} onClick={() => { setO(x); setLab(x === "lab" ? "IGI" : "GIA"); }}>{x === "lab" ? "Lab-grown" : "Natural"}</button>)}</div>
          <div className="pc-row">
            <label>Shape<select value={sh} onChange={(e) => setSh(e.target.value)}>{SHAPES.map((s) => <option key={s} value={s}>{SHAPE_LABEL[s]}</option>)}</select></label>
            <label>Carat<input inputMode="decimal" value={ct} onChange={(e) => setCt(e.target.value)} /></label>
          </div>
          <div className="pc-row">
            <label>Color<select value={c} onChange={(e) => setC(e.target.value)}>{COLORS.map((x) => <option key={x}>{x}</option>)}</select></label>
            <label>Clarity<select value={q} onChange={(e) => setQ(e.target.value)}>{CLARITIES.map((x) => <option key={x}>{x}</option>)}</select></label>
          </div>
          <div className="pc-row">
            <label>Grading lab<select value={curLab} onChange={(e) => setLab(e.target.value)}>{labs.map((x) => <option key={x}>{x}</option>)}</select></label>
            {o === "natural" ? <label>Cut grade<select value={cut} onChange={(e) => setCut(e.target.value)}>{CUTS.map((x) => <option key={x}>{x}</option>)}</select></label> : <span />}
          </div>
          <h3><span>02</span> The price you were quoted</h3>
          <div className="pc-money"><span>$</span><input inputMode="numeric" placeholder="e.g. 5,200" value={quote} onChange={(e) => setQuote(e.target.value)} aria-label="Quoted price" /></div>
          <label className="pc-check"><input type="checkbox" checked={withSet} onChange={(e) => setWithSet(e.target.checked)} /> The price includes a ring setting</label>
          {withSet && <div className="pc-money small"><span>$</span><input inputMode="numeric" placeholder="setting price, e.g. 1,200" value={setPrice} onChange={(e) => setSetPrice(e.target.value)} aria-label="Setting price" /></div>}
          {withSet && <p className="pc-hint">Not sure? Our <Link href="/engagement-ring-cost-calculator">ring cost calculator</Link> prices real settings.</p>}
        </div>

        <div className="pc-result" aria-live="polite">
          {!fair ? <p className="pc-hint">Enter the carat weight.</p> : (
            <>
              <p className="pc-kicker">Fair price for this diamond</p>
              <p className="pc-fair"><a href={search} target="_blank" rel="sponsored noopener noreferrer">{fmt(fair.mid)}</a></p>
              <p className="pc-range">Most sell between {fmt(fair.low)} and {fmt(fair.high)}</p>
              {v ? (
                <>
                  <div className="pc-gauge" aria-hidden="true">
                    <div className="band" style={{ left: `${pos(fair.low)}%`, width: `${pos(fair.high) - pos(fair.low)}%` }} />
                    <div className="mid" style={{ left: `${pos(fair.mid)}%` }} />
                    <div className="you" style={{ left: `${pos(stonePrice)}%`, background: v.tone }}><span>Your price</span></div>
                  </div>
                  <p className="pc-verdict" style={{ color: v.tone }}>{v.label}</p>
                  <p className="pc-text">{v.text}</p>
                  {live && live.n >= 5 && <p className="pc-real"><b>{live.cheaper.toLocaleString("en-US")} of {live.n.toLocaleString("en-US")}</b> real listings this size, with the same or better grades, cost less than {fmt(stonePrice)}.</p>}
                  {stonePrice > fair.mid && <p className="pc-real">That&apos;s {fmt(stonePrice - fair.mid)} above the fair middle.</p>}
                  <div className="pc-ask">
                    <div><small>Ask for</small><b>{fmt(round50(Math.min(stonePrice, fair.mid)))}</b></div>
                    <div><small>Walk away above</small><b>{fmt(round50(fair.high))}</b></div>
                  </div>
                  {sameMoney && (sameMoney.big > carat * 1.03 || sameMoney.best) && (
                    <div className="pc-same">
                      <p className="pc-kicker">The same money buys</p>
                      {sameMoney.big > carat * 1.03 && <p>A <a href={blueNileSearchUrl({ origin: o, shape: sh, carat: sameMoney.big, color: c, clarity: q })} target="_blank" rel="sponsored noopener noreferrer">{sameMoney.big.toFixed(2)} ct</a> {SHAPE_LABEL[sh].toLowerCase()} in {c} {q}</p>}
                      {sameMoney.best && (sameMoney.best.c !== c || sameMoney.best.q !== q) && <p>A {carat.toFixed(2)} ct in <a href={blueNileSearchUrl({ origin: o, shape: sh, carat, color: sameMoney.best.c, clarity: sameMoney.best.q })} target="_blank" rel="sponsored noopener noreferrer">{sameMoney.best.c} {sameMoney.best.q}</a></p>}
                      {labAlt > 0 && <p>The same specs lab-grown for about <a href={blueNileSearchUrl({ origin: "lab", shape: sh, carat, color: c, clarity: q })} target="_blank" rel="sponsored noopener noreferrer">{fmt(labAlt)}</a></p>}
                    </div>
                  )}
                </>
              ) : <p className="pc-hint">Type the price you were quoted to get a verdict.</p>}
              {fair.limited && <p className="pc-hint">Few listings at these exact specs, so treat the range as rough.</p>}
            </>
          )}
        </div>
      </div>

      {v && live && (
        <div className="pc-alts">
          <h3 className="pc-h">{live.alts.length ? "Real diamonds that beat this price" : "No cheaper match in our listings"}</h3>
          {live.alts.length ? (
            <ul>{live.alts.map((r) => (
              <li key={r[0]}><a href={labStoneUrl(r[0])} target="_blank" rel="sponsored noopener noreferrer">
                <span>{r[1].toFixed(2)} ct {SHAPE_LABEL[sh].toLowerCase()} · {M.colors[r[2]]} {M.clarities[r[3]]} · {M.labs[r[5]]}</span>
                <b>{fmt(r[6])}</b><em>{Math.round((1 - r[6] / stonePrice) * 100)}% less</em>
              </a></li>
            ))}</ul>
          ) : <p className="pc-hint">Your quote is already at or below the listings we track for these specs.</p>}
          <a className="pc-link" href={search} target="_blank" rel="sponsored noopener noreferrer">See all {SHAPE_LABEL[sh].toLowerCase()} diamonds like this →</a>
        </div>
      )}
    </div>
  );
}

const CSS = `
.pc{--ink:#141414;--muted:#6b6660;--line:#e7e1d6;--ivory:#f7f4ee;--gold:#c9a96e;font-family:var(--body);color:var(--ink)}
.pc *{box-sizing:border-box}.pc button{font-family:inherit;cursor:pointer}
.pc-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start}
.pc-form,.pc-result,.pc-alts{background:#fff;border:1px solid var(--line);border-radius:20px;padding:20px;box-shadow:0 12px 32px -18px rgba(20,20,20,.18)}
.pc-form h3{font-family:var(--heading);font-weight:300;font-size:1.4rem;margin:0 0 12px;display:flex;gap:10px;align-items:baseline}
.pc-form h3:not(:first-child){margin-top:20px}
.pc-form h3 span{font-family:var(--body);font-size:.7rem;font-weight:700;letter-spacing:.1em;color:var(--gold)}
.pc-toggle{display:inline-flex;gap:4px;background:var(--ivory);border-radius:999px;padding:3px;margin-bottom:12px}
.pc-toggle button{border:0;background:transparent;border-radius:999px;padding:8px 16px;font-size:.82rem;font-weight:600;color:var(--muted)}
.pc-toggle button.on{background:var(--ink);color:#fff}
.pc-row{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px}
.pc-row label{display:flex;flex-direction:column;gap:4px;font-size:.74rem;font-weight:700;color:var(--muted)}
.pc-row select,.pc-row input{border:1px solid var(--line);border-radius:10px;padding:10px;font-family:inherit;font-size:.92rem;color:var(--ink);background:#fff}
.pc-money{display:flex;align-items:center;border:1px solid var(--line);border-radius:12px;padding:0 12px;background:var(--ivory)}
.pc-money span{font-family:var(--heading);font-size:1.5rem;color:var(--muted)}
.pc-money input{border:0;background:transparent;padding:12px 6px;width:100%;font-family:var(--heading);font-size:1.6rem;outline:none}
.pc-money.small input{font-size:1.1rem}
.pc-check{display:flex;gap:8px;align-items:center;font-size:.84rem;margin:12px 0 8px}
.pc-hint{font-size:.8rem;color:var(--muted);line-height:1.5;margin:8px 0 0}.pc-hint a{color:var(--gold)}
.pc-result{position:sticky;top:84px}
.pc-kicker{font-size:.68rem;letter-spacing:.14em;text-transform:uppercase;color:var(--gold);font-weight:700;margin:0 0 4px}
.pc-fair{font-family:var(--heading);font-weight:300;font-size:3rem;line-height:1;margin:0}.pc-fair a{color:var(--ink);text-decoration:none}
.pc-range{font-size:.82rem;color:var(--muted);margin:6px 0 18px}
.pc-gauge{position:relative;height:10px;border-radius:999px;background:linear-gradient(90deg,#1f7a4d,#e6d7b4 45%,#c25b1f 80%,#b3261e);margin:28px 4px 14px}
.pc-gauge .band{position:absolute;top:-4px;height:18px;border:2px solid rgba(20,20,20,.55);border-radius:999px}
.pc-gauge .mid{position:absolute;top:-6px;width:2px;height:22px;background:var(--ink)}
.pc-gauge .you{position:absolute;top:-7px;width:24px;height:24px;margin-left:-12px;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.3)}
.pc-gauge .you span{position:absolute;bottom:28px;left:50%;transform:translateX(-50%);font-size:.68rem;font-weight:700;white-space:nowrap;color:var(--ink)}
.pc-verdict{font-family:var(--heading);font-weight:300;font-size:2rem;margin:0}
.pc-text{font-size:.88rem;line-height:1.55;margin:4px 0 10px}
.pc-real{font-size:.84rem;margin:0 0 6px}
.pc-ask{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0}
.pc-ask div{background:var(--ivory);border-radius:12px;padding:10px 12px}
.pc-ask small{display:block;font-size:.7rem;color:var(--muted)}.pc-ask b{font-family:var(--heading);font-weight:300;font-size:1.4rem}
.pc-same{border-top:1px solid var(--line);padding-top:12px;margin-top:4px}
.pc-same p{font-size:.86rem;margin:4px 0}.pc-same a{color:var(--gold);font-weight:700}
.pc-alts{margin-top:16px}
.pc-h{font-family:var(--heading);font-weight:300;font-size:1.35rem;margin:0 0 10px}
.pc-alts ul{list-style:none;margin:0;padding:0}
.pc-alts li a{display:grid;grid-template-columns:1fr auto auto;gap:12px;align-items:baseline;padding:11px 0;border-top:1px solid #f0ebe2;color:var(--ink);text-decoration:none;font-size:.86rem}
.pc-alts li em{font-style:normal;font-size:.74rem;color:#1f7a4d;font-weight:700}
.pc-link{display:inline-block;margin-top:10px;font-size:.82rem;font-weight:700;color:var(--ink)}
@media (max-width:860px){.pc-grid{grid-template-columns:1fr}.pc-result{position:static}}
`;
