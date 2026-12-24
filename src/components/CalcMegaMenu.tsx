"use client";
// Calculators menu: grouped by what you're trying to do, every link uses the tool's full keyword name.
import Link from "next/link";
import DiamondIcon from "@/components/DiamondIcon";

import { HERO, QUICK, CALC_GROUPS_MENU, SHAPES, type Tool } from "@/lib/calcMenu";

const CSS = `
.cm{display:grid;grid-template-columns:270px 1fr;gap:2.25rem}
.cm-hero{background:#141414;color:#fff;border-radius:14px;padding:1.4rem 1.3rem 1.2rem;display:flex;flex-direction:column;text-decoration:none}
.cm-hero:hover{background:#000}
.cm-hero .k{font-size:.58rem;letter-spacing:.2em;text-transform:uppercase;color:var(--gold);font-weight:700}
.cm-hero .t{font-family:var(--heading);font-size:1.45rem;line-height:1.12;margin:.55rem 0 .5rem;color:#fff}
.cm-hero .s{font-size:.78rem;line-height:1.5;color:#bdbdbd}
.cm-hero .go{margin-top:1rem;display:inline-flex;align-self:flex-start;background:var(--gold);color:#141414;font-size:.74rem;font-weight:700;padding:8px 14px;border-radius:999px}
.cm-quick{margin-top:.7rem;display:grid;gap:.5rem}
.cm-q{display:block;border:1px solid #ececec;border-radius:12px;padding:.65rem .85rem;text-decoration:none;transition:border-color .15s,background .15s}
.cm-q:hover{border-color:var(--gold);background:#fcfaf6}
.cm-q b{display:block;font-size:.82rem;color:#141414;font-weight:600}
.cm-q span{display:block;font-size:.7rem;color:#999;margin-top:1px}
.cm-groups{display:grid;grid-template-columns:1.15fr 1fr 1fr;gap:1.6rem 2rem;align-content:start}
.cm-col{display:flex;flex-direction:column;gap:1.4rem}
.cm-h{display:flex;align-items:center;gap:8px;font-size:.6rem;font-weight:700;letter-spacing:.17em;text-transform:uppercase;color:#a8a8a8;margin:0 0 .55rem}
.cm-h i{width:14px;height:1px;background:var(--gold);display:inline-block}
.cm-l{display:block;text-decoration:none;padding:5px 0}
.cm-l b{display:block;font-size:.83rem;font-weight:500;color:#2a2a2a;line-height:1.3;transition:color .15s}
.cm-l span{display:block;font-size:.69rem;color:#a3a3a3;line-height:1.35}
.cm-l:hover b{color:var(--gold)}
.cm-gems{display:grid;grid-template-columns:1fr 1fr;column-gap:1rem}
.cm-shapes{grid-column:1/-1;display:flex;align-items:center;gap:1.25rem;border-top:1px solid #f0f0f0;margin-top:1.5rem;padding-top:1.1rem}
.cm-shapes .lab{font-size:.6rem;font-weight:700;letter-spacing:.17em;text-transform:uppercase;color:#a8a8a8;white-space:nowrap}
.cm-row{display:flex;flex:1;justify-content:space-between;gap:.25rem}
.cm-s{display:flex;flex-direction:column;align-items:center;gap:4px;text-decoration:none;color:#555;font-size:.7rem;padding:4px 6px;border-radius:10px;transition:background .15s,color .15s}
.cm-s:hover{background:#f7f3ea;color:#141414}
.cm-s svg{transition:transform .2s}
.cm-s:hover svg{transform:translateY(-2px)}
.cm-all{font-size:.68rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--gold);text-decoration:none;white-space:nowrap}
@media (max-width:1100px){.cm{grid-template-columns:230px 1fr;gap:1.5rem}.cm-groups{gap:1.2rem 1.25rem}.cm-shapes{flex-wrap:wrap;justify-content:space-between;gap:.6rem}.cm-row{order:3;flex-basis:100%}}
/* phone */
.cmm{padding:12px 16px 14px;display:grid;gap:14px}
.cmm .cm-hero{padding:1rem 1.05rem}
.cmm .cm-hero .t{font-size:1.2rem}
.cmm .cm-l{padding:8px 0}
.cmm .cm-l b{font-size:.9rem}
.cmm-shapes{display:grid;grid-template-columns:repeat(5,1fr);gap:4px}
.cmm .cm-all{display:block;padding:12px 0 6px}
.cmm .cm-s{padding:8px 2px}
`;

const ShapeRow = ({ onPick }: { onPick: () => void }) => (
  <>{SHAPES.map((s) => (
    <Link key={s.k} href={s.href} className="cm-s" title={`${s.name} diamond price calculator`} onClick={onPick}>
      <DiamondIcon shape={s.k} size={28} color="currentColor" strokeWidth={1.3} />{s.name}
    </Link>
  ))}</>
);
const ToolLink = ({ t, onPick }: { t: Tool; onPick: () => void }) => (
  <Link href={t.href} className="cm-l" onClick={onPick}><b>{t.label}</b>{t.sub && <span>{t.sub}</span>}</Link>
);
const Head = ({ text }: { text: string }) => <p className="cm-h"><i />{text}</p>;

export function CalcMega({ onPick }: { onPick: () => void }) {
  const [ring, dia, jew, gem] = CALC_GROUPS_MENU;
  return (
    <>
      <style>{CSS}</style>
      <div className="cm">
        <div>
          <Link href={HERO.href} className="cm-hero" onClick={onPick}>
            <span className="k">Most used · Free</span>
            <span className="t">{HERO.label}</span>
            <span className="s">{HERO.sub}</span>
            <span className="go">Price a diamond →</span>
          </Link>
          <div className="cm-quick">{QUICK.map((t) => <Link key={t.href} href={t.href} className="cm-q" onClick={onPick}><b>{t.label}</b><span>{t.sub}</span></Link>)}</div>
        </div>
        <div className="cm-groups">
          <div><Head text={ring.heading} />{ring.tools.map((t) => <ToolLink key={t.href} t={t} onPick={onPick} />)}</div>
          <div className="cm-col">
            <div><Head text={dia.heading} />{dia.tools.map((t) => <ToolLink key={t.href} t={t} onPick={onPick} />)}</div>
            <div><Head text={jew.heading} />{jew.tools.map((t) => <ToolLink key={t.href} t={t} onPick={onPick} />)}</div>
          </div>
          <div><Head text={gem.heading} />{gem.tools.map((t) => <ToolLink key={t.href} t={t} onPick={onPick} />)}</div>
          <div className="cm-shapes">
            <span className="lab">Diamond price by shape</span>
            <div className="cm-row"><ShapeRow onPick={onPick} /></div>
            <Link href="/calculators" className="cm-all" onClick={onPick}>All 27 tools →</Link>
          </div>
        </div>
      </div>
    </>
  );
}

export function CalcMegaMobile({ onPick }: { onPick: () => void }) {
  return (
    <>
      <style>{CSS}</style>
      <div className="cmm">
        <Link href={HERO.href} className="cm-hero" onClick={onPick}>
          <span className="k">Most used · Free</span>
          <span className="t">{HERO.label}</span>
          <span className="s">{HERO.sub}</span>
        </Link>
        <div className="cm-quick" style={{ marginTop: 0 }}>{QUICK.map((t) => <Link key={t.href} href={t.href} className="cm-q" onClick={onPick}><b>{t.label}</b><span>{t.sub}</span></Link>)}</div>
        {CALC_GROUPS_MENU.map((g) => (
          <div key={g.heading}><Head text={g.heading} />{g.tools.map((t) => <ToolLink key={t.href} t={t} onPick={onPick} />)}</div>
        ))}
        <div><Head text="Diamond price by shape" /><div className="cmm-shapes"><ShapeRow onPick={onPick} /></div></div>
        <Link href="/calculators" className="cm-all" onClick={onPick}>All 27 tools →</Link>
      </div>
    </>
  );
}
