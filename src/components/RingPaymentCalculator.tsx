"use client";
// Engagement Ring Payment Calculator: turn a ring price into a monthly payment (any APR and term, with tax and a down
// payment), compare terms, see the risk of a deferred-interest 0% promo, and work backward from a monthly budget to
// the ring price it covers, with links to diamonds in that price range.
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AFFILIATE } from "@/lib/priceModel";
import { monthly, principalFor } from "@/lib/loan";

const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const TERMS = [6, 12, 18, 24, 36, 48, 60];
const PLANS: { key: string; label: string; apr: number; note: string }[] = [
  { key: "promo", label: "0% promo", apr: 0, note: "No interest if paid off in time" },
  { key: "loan", label: "12% APR", apr: 12, note: "A typical personal loan" },
  { key: "card", label: "22% APR", apr: 22, note: "A typical credit card" },
  { key: "store", label: "30% APR", apr: 30, note: "A typical store card after a promo" },
];
const num = (s: string) => Number(s.replace(/[^0-9.]/g, "")) || 0;
const addMonths = (n: number) => { const d = new Date(); d.setMonth(d.getMonth() + n); return d.toLocaleString("en-US", { month: "long", year: "numeric" }); };
const diamondsUnder = (max: number) => `https://www.bluenile.com/diamonds?PriceFrom=${Math.max(0, Math.floor((max * 0.7) / 50) * 50)}&PriceTo=${Math.ceil(max / 50) * 50}&${AFFILIATE}`;

export default function RingPaymentCalculator() {
  const [mode, setMode] = useState<"pay" | "afford">("pay");
  const [price, setPrice] = useState("6,500");
  const [tax, setTax] = useState("0");
  const [down, setDown] = useState("0");
  const [apr, setApr] = useState(0);
  const [aprText, setAprText] = useState("0");
  const [term, setTerm] = useState(12);
  const [budget, setBudget] = useState("300");
  const [promoApr, setPromoApr] = useState(30);
  // a ring total passed from the engagement ring cost calculator (?total=6945)
  useEffect(() => {
    const t = Number(new URLSearchParams(window.location.search).get("total"));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is only readable after hydration
    if (t >= 100 && t <= 1e6) setPrice(Math.round(t).toLocaleString("en-US"));
  }, []);
  const setPlan = (a: number) => { setApr(a); setAprText(String(a)); };

  const P = num(price), T = Math.min(15, num(tax)), D = Math.min(num(down), P * (1 + T / 100));
  const financed = Math.max(0, P * (1 + T / 100) - D);
  const pay = monthly(financed, apr, term), total = pay * term, interest = total - financed;
  const deferred = apr === 0 ? financed * (promoApr / 100) * (term / 12) : 0; // interest charged back to day one, roughly
  const table = useMemo(() => TERMS.map((m) => { const p = monthly(financed, apr, m); return { m, p, i: p * m - financed }; }), [financed, apr]);
  const save = financed / term; // saving the same amount first
  const B = num(budget), loanMax = principalFor(B, apr, term), ringMax = Math.max(0, (loanMax + D) / (1 + T / 100));

  return (
    <div className="rp" id="calculator">
      <style>{CSS}</style>
      <div className="rp-mode" role="tablist">
        <button role="tab" aria-selected={mode === "pay"} className={mode === "pay" ? "on" : ""} onClick={() => setMode("pay")}>I know the ring price</button>
        <button role="tab" aria-selected={mode === "afford"} className={mode === "afford" ? "on" : ""} onClick={() => setMode("afford")}>I know my monthly budget</button>
      </div>
      <div className="rp-grid">
        <div className="rp-form">
          {mode === "pay" ? (
            <label className="rp-money">Ring price<div><span>$</span><input inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} /></div></label>
          ) : (
            <label className="rp-money">Monthly budget<div><span>$</span><input inputMode="numeric" value={budget} onChange={(e) => setBudget(e.target.value)} /></div></label>
          )}
          <div className="rp-row">
            <label>Down payment<div className="rp-in"><span>$</span><input inputMode="numeric" value={down} onChange={(e) => setDown(e.target.value)} /></div></label>
            <label>Sales tax<div className="rp-in"><input inputMode="decimal" value={tax} onChange={(e) => setTax(e.target.value)} /><span>%</span></div></label>
          </div>
          <p className="rp-label">Plan</p>
          <div className="rp-plans">
            {PLANS.map((p) => <button key={p.key} className={apr === p.apr ? "on" : ""} aria-pressed={apr === p.apr} onClick={() => setPlan(p.apr)}><b>{p.label}</b><small>{p.note}</small></button>)}
          </div>
          <label className="rp-apr">Or type your APR<div className="rp-in"><input inputMode="decimal" value={aprText} onChange={(e) => { setAprText(e.target.value); const v = Number(e.target.value); if (v >= 0 && v <= 40) setApr(v); }} /><span>%</span></div></label>
          <p className="rp-label">Term</p>
          <div className="rp-terms">{TERMS.map((m) => <button key={m} className={term === m ? "on" : ""} aria-pressed={term === m} onClick={() => setTerm(m)}>{m} mo</button>)}</div>
        </div>

        <div className="rp-result" aria-live="polite">
          {mode === "pay" ? (
            <>
              <p className="rp-kicker">Your monthly payment</p>
              <p className="rp-big">{financed > 0 ? fmt(pay) : "—"}<small>/mo</small></p>
              <p className="rp-sub">for {term} months · paid off {addMonths(term)}</p>
              <dl className="rp-dl">
                <div><dt>Amount financed</dt><dd>{fmt(financed)}</dd></div>
                <div><dt>Total interest</dt><dd style={{ color: interest > 1 ? "#b3261e" : "#1f7a4d" }}>{fmt(interest)}</dd></div>
                <div><dt>Total you pay</dt><dd>{fmt(total + D)}</dd></div>
              </dl>
              {apr === 0 && financed > 0 && (
                <div className="rp-warn">
                  <b>0% promo warning.</b> Many promos charge back all interest if any balance is left when they end. At
                  <select value={promoApr} onChange={(e) => setPromoApr(Number(e.target.value))} aria-label="Promo fallback APR">{[25, 27, 30, 33].map((x) => <option key={x} value={x}>{x}%</option>)}</select>
                  that could add about <b>{fmt(deferred)}</b>. Set up {fmt(pay)} a month and finish on time.
                </div>
              )}
              {interest > 1 && <p className="rp-tip">Saving {fmt(save)} a month for {term} months instead costs $0 in interest, a {fmt(interest)} saving.</p>}
            </>
          ) : (
            <>
              <p className="rp-kicker">Your budget covers a ring up to</p>
              <p className="rp-big">{B > 0 ? fmt(ringMax) : "—"}</p>
              <p className="rp-sub">{fmt(B)} a month for {term} months at {apr}% APR{D ? `, plus ${fmt(D)} down` : ""}{T ? `, with ${T}% tax` : ""}</p>
              {B > 0 && ringMax > 300 && (
                <>
                  <a className="rp-btn dark" href={diamondsUnder(ringMax * 0.7)} target="_blank" rel="sponsored noopener noreferrer">Diamonds that leave room for a setting</a>
                  <Link className="rp-btn" href="/engagement-ring-cost-calculator">Build a ring for {fmt(ringMax)}</Link>
                </>
              )}
            </>
          )}
        </div>
      </div>

      {mode === "pay" && financed > 0 && (
        <div className="rp-table">
          <p className="rp-kicker">Every term at {apr}% APR</p>
          <table>
            <thead><tr><th>Term</th><th>Monthly</th><th>Total interest</th></tr></thead>
            <tbody>{table.map((r) => <tr key={r.m} className={r.m === term ? "on" : ""} onClick={() => setTerm(r.m)}><td>{r.m} months</td><td>{fmt(r.p)}</td><td>{fmt(r.i)}</td></tr>)}</tbody>
          </table>
        </div>
      )}
      <p className="rp-foot">Estimates for planning, not a loan offer. Your lender&apos;s rate and fees decide the real payment.</p>
    </div>
  );
}

const CSS = `
.rp{--ink:#141414;--muted:#6b6660;--line:#e7e1d6;--ivory:#f7f4ee;--gold:#c9a96e;font-family:var(--body);color:var(--ink)}
.rp *{box-sizing:border-box}.rp button{font-family:inherit;cursor:pointer}
.rp-mode{display:inline-flex;gap:4px;background:#fff;border:1px solid var(--line);border-radius:999px;padding:4px;margin-bottom:14px}
.rp-mode button{border:0;background:transparent;border-radius:999px;padding:9px 16px;font-size:.84rem;font-weight:600;color:var(--muted)}
.rp-mode button.on{background:var(--ink);color:#fff}
.rp-grid{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:16px;align-items:start}
.rp-form,.rp-result,.rp-table{background:#fff;border:1px solid var(--line);border-radius:20px;padding:20px;box-shadow:0 12px 32px -18px rgba(20,20,20,.18)}
.rp-money{display:flex;flex-direction:column;gap:6px;font-size:.78rem;font-weight:700;color:var(--muted)}
.rp-money div{display:flex;align-items:center;border:1px solid var(--line);border-radius:12px;padding:0 12px;background:var(--ivory)}
.rp-money span{font-family:var(--heading);font-size:1.6rem;color:var(--muted)}
.rp-money input{border:0;background:transparent;padding:12px 6px;width:100%;font-family:var(--heading);font-size:1.8rem;outline:none;color:var(--ink)}
.rp-row{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.rp-row label,.rp-apr{display:flex;flex-direction:column;gap:4px;font-size:.74rem;font-weight:700;color:var(--muted)}
.rp-in{display:flex;align-items:center;border:1px solid var(--line);border-radius:10px;padding:0 10px;background:#fff}
.rp-in input{border:0;padding:10px 4px;width:100%;font-family:inherit;font-size:.95rem;outline:none;color:var(--ink);min-width:0}
.rp-in span{color:var(--muted);font-size:.9rem}
.rp-label{font-size:.74rem;font-weight:700;color:var(--muted);margin:16px 0 6px}
.rp-plans{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}
.rp-plans button{border:1px solid var(--line);background:#fff;border-radius:12px;padding:9px 11px;text-align:left;display:flex;flex-direction:column;gap:2px;color:var(--ink)}
.rp-plans b{font-size:.86rem}.rp-plans small{font-size:.7rem;color:var(--muted)}
.rp-plans button.on{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink);background:var(--ivory)}
.rp-apr{margin-top:10px;max-width:180px}
.rp-terms{display:flex;flex-wrap:wrap;gap:6px}
.rp-terms button{border:1px solid var(--line);background:#fff;border-radius:999px;padding:7px 12px;font-size:.8rem;font-weight:600;color:var(--ink)}
.rp-terms button.on{background:var(--ink);border-color:var(--ink);color:#fff}
.rp-result{position:sticky;top:84px}
.rp-kicker{font-size:.68rem;letter-spacing:.14em;text-transform:uppercase;color:var(--gold);font-weight:700;margin:0 0 4px}
.rp-big{font-family:var(--heading);font-weight:300;font-size:3.2rem;line-height:1;margin:0}.rp-big small{font-size:1.1rem;color:var(--muted);margin-left:4px}
.rp-sub{font-size:.82rem;color:var(--muted);margin:8px 0 14px}
.rp-dl{margin:0 0 12px}.rp-dl div{display:flex;justify-content:space-between;padding:8px 0;border-top:1px solid #f0ebe2;font-size:.88rem}
.rp-dl dt{color:var(--muted)}.rp-dl dd{margin:0;font-weight:700}
.rp-warn{background:#fff5e8;border:1px solid #f1d3a5;border-radius:12px;padding:10px 12px;font-size:.82rem;line-height:1.55}
.rp-warn select{margin:0 4px;border:1px solid var(--line);border-radius:6px;padding:1px 4px;font-family:inherit}
.rp-tip{font-size:.82rem;line-height:1.55;background:var(--ivory);border-radius:12px;padding:10px 12px;margin:10px 0 0}
.rp-btn{display:block;text-align:center;border:1px solid var(--ink);border-radius:999px;padding:11px;font-size:.84rem;font-weight:700;color:var(--ink);text-decoration:none;margin-top:8px}
.rp-btn.dark{background:var(--ink);color:#fff}
.rp-table{margin-top:16px}
.rp-table table{width:100%;border-collapse:collapse;font-size:.86rem}
.rp-table th{text-align:left;font-size:.72rem;color:var(--muted);padding:6px 8px;border-bottom:1px solid var(--line)}
.rp-table td{padding:9px 8px;border-bottom:1px solid #f0ebe2;cursor:pointer}
.rp-table tr.on td{background:var(--ivory);font-weight:700}
.rp-foot{font-size:.72rem;color:var(--muted);text-align:center;margin:12px 0 0}
@media (max-width:860px){.rp-grid{grid-template-columns:1fr}.rp-result{position:static}}
`;
