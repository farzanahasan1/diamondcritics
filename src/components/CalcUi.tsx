"use client";
// Shared look and small parts for the diamond calculators (Diamond Price, Lab Diamond, Emerald Cut).
// Keeps them identical: buttons, the main action, the price-range meter, plain-English grade hints,
// and a slim price bar that follows you on phones once the price panel scrolls out of view.
import { useEffect, useState } from "react";

const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

export const CALC_CSS = `
.dcu-btn{cursor:pointer;font-family:var(--body);font-size:.8rem;font-weight:500;padding:10px 12px;min-height:44px;border:1px solid #e0e0e0;background:#fff;color:#444;transition:border-color .15s,color .15s,background .15s}
.dcu-btn:hover{border-color:#141414;color:#141414}
.dcu-btn[aria-pressed=true]{background:#141414;color:#fff;border-color:#141414}
.dcu button:focus-visible,.dcu a:focus-visible,.dcu input:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
.dcu-help{font-size:.76rem;color:#777;line-height:1.5;margin:.55rem 0 0;min-height:1.15em}
.dcu-presets{display:flex;gap:6px;flex-wrap:wrap;margin-top:.6rem}
.dcu-presets button{flex:1;cursor:pointer;font-family:var(--body);font-size:.72rem;padding:6px 0;min-height:32px;border:1px solid #e6e6e6;background:#fff;color:#666}
.dcu-presets button:hover{border-color:#141414;color:#141414}
.dcu-presets button[aria-pressed=true]{border-color:#141414;color:#141414;font-weight:700}
.dcu-cta{display:block;text-align:center;padding:17px 14px;background:#fff;color:#141414;font-family:var(--body);font-size:.8rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;text-decoration:none;transition:background .15s}
.dcu-cta:hover{background:var(--gold);color:#141414}
.dcu-meter{position:relative;height:26px;margin:1.1rem 0 .35rem}
.dcu-meter .t{position:absolute;top:11px;left:0;right:0;height:4px;background:rgba(255,255,255,.14)}
.dcu-meter .r{position:absolute;top:11px;height:4px;background:rgba(255,255,255,.6)}
.dcu-meter .m{position:absolute;top:3px;width:2px;height:20px;background:var(--gold);margin-left:-1px}
.dcu-meter .q{position:absolute;top:0;width:2px;height:26px;background:#fff;margin-left:-1px}
.dcu-meterlab{display:flex;justify-content:space-between;font-size:.74rem;color:rgba(255,255,255,.55);margin-bottom:1.1rem}
.dcu-bar{position:fixed;left:0;right:0;bottom:0;z-index:40;background:#141414;color:#fff;display:flex;align-items:center;gap:12px;padding:10px 16px calc(10px + env(safe-area-inset-bottom));transform:translateY(110%);transition:transform .25s ease;box-shadow:0 -1px 0 rgba(255,255,255,.08)}
.dcu-bar.show{transform:none}
.dcu-bar .p{font-family:var(--heading);font-size:1.6rem;font-weight:300;line-height:1}
.dcu-bar .s{font-size:.68rem;color:rgba(255,255,255,.6);margin-top:2px}
.dcu-bar a{margin-left:auto;margin-right:56px;background:#fff;color:#141414;font-size:.72rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;text-decoration:none;padding:12px 14px;white-space:nowrap}
@media (min-width:960px){.dcu-bar{display:none}}
@media (prefers-reduced-motion:reduce){.dcu-bar,.dcu-btn,.dcu-cta{transition:none}}
`;

export const COLOR_HELP: Record<string, string> = {
  D: "Colorless. The top grade, priced like it.", E: "Colorless. Hard to tell from D.", F: "Colorless. A smart pick in platinum.",
  G: "Near colorless. Looks white once set.", H: "Near colorless. Great value in white metal.", I: "Faint warmth in larger stones.",
  J: "Warm tint. Best in yellow or rose gold.", K: "Visible warmth. Yellow gold only.",
};
export const CLARITY_HELP: Record<string, string> = {
  FL: "Flawless, even under 10x magnification.", IF: "No marks inside the stone.", VVS1: "Tiny marks, very hard to find at 10x.",
  VVS2: "Tiny marks, hard to find at 10x.", VS1: "Small marks, clean to the eye.", VS2: "Usually clean to the eye.",
  SI1: "Marks may show, especially in step cuts.", SI2: "Marks often show to the eye.",
};

/** Low–high range on a scale with room each side; gold tick = typical price, white line = a quote, if typed. */
export function PriceMeter({ low, mid, high, quote }: { low: number; mid: number; high: number; quote?: number }) {
  const span = Math.max(1, high - low), a = low - span * 0.4, b = high + span * 0.4;
  const pos = (v: number) => `${Math.min(100, Math.max(0, ((v - a) / (b - a)) * 100))}%`;
  return (
    <>
      <div className="dcu-meter" aria-hidden="true">
        <span className="t" />
        <span className="r" style={{ left: pos(low), width: `calc(${pos(high)} - ${pos(low)})` }} />
        <span className="m" style={{ left: pos(mid) }} />
        {quote && quote > 0 ? <span className="q" style={{ left: pos(quote) }} title="Your quote" /> : null}
      </div>
      <div className="dcu-meterlab"><span>{fmt(low)}</span><span>Most sell in this range{quote && quote > 0 ? ". White line: your quote" : ""}</span><span>{fmt(high)}</span></div>
    </>
  );
}

/** The input panel stays in view while you scroll, but only when all of it fits on the screen;
 *  a taller panel would hide its own lower buttons (clarity, cut) below the screen edge. */
export function useStickyIfFits(id: string, top = 90): React.CSSProperties {
  const [fits, setFits] = useState(false);
  useEffect(() => {
    const el = document.getElementById(id);
    if (!el) return;
    const check = () => setFits(window.innerWidth >= 960 && el.offsetHeight + top + 16 <= window.innerHeight);
    check();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(check) : null;
    ro?.observe(el);
    window.addEventListener("resize", check);
    return () => { ro?.disconnect(); window.removeEventListener("resize", check); };
  }, [id, top]);
  return fits ? { position: "sticky", top } : {};
}

/** Phones only: whenever the price panel is off screen (still choosing above it, or scrolled past it), keep the price and the main button in reach. */
export function StickyPriceBar({ watchId, price, sub, href, label }: { watchId: string; price: number | string; sub: string; href: string; label: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = document.getElementById(watchId);
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting), { threshold: 0 }); // above or below: keep the price in reach
    io.observe(el);
    return () => io.disconnect();
  }, [watchId]);
  return (
    <div className={`dcu-bar${show ? " show" : ""}`} aria-hidden={!show}>
      <div><div className="p">{typeof price === "number" ? fmt(price) : price}</div><div className="s">{sub}</div></div>
      <a href={href} target="_blank" rel="sponsored noopener noreferrer" tabIndex={show ? 0 : -1}>{label}</a>
    </div>
  );
}
