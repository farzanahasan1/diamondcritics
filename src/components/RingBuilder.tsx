"use client";
// Engagement Ring Cost Calculator: build a ring from a real setting and a center stone (natural or lab diamond,
// colored diamond, sapphire, ruby or emerald) and see the full price live, the ring at true size on a finger,
// real stones and settings to buy, the same ring with other stones, and a budget fit. The ring is shareable by link.
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import RingTrueSize, { shapePath, stoneTint, SKIN } from "@/components/RingTrueSize";
import {
  FAMILIES, SHAPES, SHAPE_LABEL, D_COLORS, D_CLARITIES, COLORED_KEYS, SAPPHIRE_KEYS, GEM_TIERS, INTENSITY_LABEL, RING_SIZES,
  priceStone, shapesForStone, caratRangeFor, stoneAvailable, stoneLabel, stoneMM, fingerMM, type Family, type StoneSpec,
} from "@/lib/ringCost";
import { stoneLinks, loadSettings, settingUrl, imgUrl, fitsShape, type StoneLinks, type SettingsData, type Design, type Variant } from "@/lib/ringLinks";
import { COLOR_LABEL, type ColorKey, type Kind } from "@/lib/coloredModel";
import type { Tier } from "@/lib/sapphireModel";

const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const STYLES = ["Solitaire", "Pavé", "Side Stone", "Halo", "Three Stone", "Vintage", "Designer", "Men's"];
const METALS = ["14K White Gold", "14K Yellow Gold", "14K Rose Gold", "Platinum"];
const METAL_SHORT = ["White gold", "Yellow gold", "Rose gold", "Platinum"];
const METAL_DOT = ["linear-gradient(135deg,#fafbfc,#aab2bc)", "linear-gradient(135deg,#f9e3a6,#b98a2e)", "linear-gradient(135deg,#f8d4c6,#b97660)", "linear-gradient(135deg,#f1f3f5,#7f8994)"];
const QUICK_CT = [0.5, 0.75, 1, 1.5, 2, 2.5, 3];
// ring photos are named by center shape (…_M1_RND_…); most settings have a photo for each shape they hold
const PHOTO_CODE: Record<string, string> = { round: "RND", oval: "OVL", cushion: "CSH", emerald: "EMR", pear: "PER", princess: "PRN", radiant: "RAD", asscher: "ASH", marquise: "MRQ", heart: "HRT" };
const shapePhoto = (url: string, shape: string) => url.replace(/_M1_[A-Z]{3}_/, `_M1_${PHOTO_CODE[shape] ?? "RND"}_`);
/** the setting's photo with this center shape, or its usual photo when it has none */
function RingPhoto({ src, shape, alt, size, lazy, onShape }: { src: string; shape: string; alt: string; size: number; lazy?: boolean; onShape?: (ok: boolean) => void }) {
  const want = shapePhoto(src, shape);
  const [failed, setFailed] = useState<string | null>(null);
  const use = want !== src && failed !== want ? want : src;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={use} alt={alt} width={size} height={size} loading={lazy ? "lazy" : undefined}
    onLoad={() => onShape?.(use === want)} onError={() => { if (use === want && want !== src) { setFailed(want); onShape?.(false); } }} />;
}
const SHOW = 6;

export type Fallback = { name: string; style: number; price: number; img: string; url: string; rating: number; reviews: number };
type State = { f: Family; sh: string; ct: number; c: string; q: string; ck: ColorKey; k: Kind; i: string; sc: string; t: Tier; st: number; m: number; r: number; sz: number; sk: number };
const START: State = { f: "natural", sh: "round", ct: 1, c: "G", q: "VS2", ck: "pink", k: "lab", i: "Fancy Intense", sc: "blue", t: "p50", st: -1, m: 0, r: 0, sz: 6, sk: 1 };

const specOf = (s: State, carat = s.ct): StoneSpec => ({
  family: s.f, shape: s.sh, carat, kind: s.k, intensity: s.i, tier: s.t, clarity: s.q,
  color: s.f === "colored" ? s.ck : s.f === "sapphire" ? s.sc : s.c,
});
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const r2 = (v: number) => Math.round(v * 100) / 100;
/** keeps the shape and size inside what we can price for the chosen stone */
function norm(s: State): State {
  const sp = specOf(s), shapes = shapesForStone(sp), [lo, hi] = caratRangeFor(sp);
  const sh = shapes.includes(s.sh) || !shapes.length ? s.sh : shapes.includes("oval") ? "oval" : shapes[0];
  const ct = s.ct < lo || s.ct > hi ? r2(clamp(s.ct, lo, hi)) : s.ct;
  return sh === s.sh && ct === s.ct ? s : { ...s, sh, ct };
}

function readUrl(): Partial<State> {
  if (typeof window === "undefined") return {};
  const p = new URLSearchParams(window.location.search), o: Partial<State> = {};
  const str = (k: keyof State, ok: (v: string) => boolean) => { const v = p.get(k); if (v && ok(v)) (o as Record<string, unknown>)[k] = v; };
  const num = (k: keyof State, lo: number, hi: number) => { const v = Number(p.get(k)); if (p.has(k) && Number.isFinite(v) && v >= lo && v <= hi) (o as Record<string, unknown>)[k] = v; };
  str("f", (v) => FAMILIES.some((x) => x.key === v)); str("sh", (v) => (SHAPES as readonly string[]).includes(v));
  str("c", (v) => D_COLORS.includes(v)); str("q", (v) => D_CLARITIES.includes(v)); str("ck", (v) => (COLORED_KEYS as string[]).includes(v));
  str("k", (v) => v === "lab" || v === "natural"); str("i", (v) => v in INTENSITY_LABEL); str("sc", (v) => (SAPPHIRE_KEYS as string[]).includes(v));
  str("t", (v) => ["p25", "p50", "p75", "p90"].includes(v));
  num("ct", 0.2, 11); num("st", -1, 7); num("m", 0, 3); num("r", 0, 1e9); num("sz", 3, 13); num("sk", 0, 3);
  return o;
}

/** a small drawing of the chosen stone, for chips and the photo corner */
function StoneIcon({ shape, family, color, intensity, size = 22 }: { shape: string; family: Family; color: string; intensity: string; size?: number }) {
  const [a, b] = stoneTint(family, color, intensity);
  const [l, w] = stoneMM(family, shape, 1), k = 18 / Math.max(l, w);
  const id = `si-${family}-${color}-${shape}-${intensity}`.replace(/\s/g, "");
  return (
    <svg width={size} height={size} viewBox="-10 -10 20 20" aria-hidden="true">
      <defs><radialGradient id={id} cx="0.38" cy="0.3" r="0.85"><stop offset="0" stopColor="#fff" /><stop offset="0.3" stopColor={a} /><stop offset="1" stopColor={b} /></radialGradient></defs>
      <path d={shapePath(shape, w * k, l * k)} fill={`url(#${id})`} stroke={b} strokeWidth="0.6" />
    </svg>
  );
}

export default function RingBuilder({ fallback, updated, settingsDate }: { fallback: Fallback; updated: string; settingsDate: string }) {
  const [s, setS] = useState<State>(START);
  const [data, setData] = useState<SettingsData | null>(null);
  const [view, setView] = useState<"photo" | "size">("photo");
  const [sort, setSort] = useState<"loved" | "price">("loved");
  const [more, setMore] = useState(false);
  const [budget, setBudget] = useState("");
  const [copied, setCopied] = useState(false);
  const [shown, setShown] = useState(false); // the big photo shows the chosen center shape
  const [links, setLinks] = useState<{ key: string; v: StoneLinks } | null>(null);
  const first = useRef(true);
  const set = (p: Partial<State>) => setS((o) => norm({ ...o, ...p }));

  // the ring from a shared link, then the settings data
  // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is only readable after hydration
  useEffect(() => { const u = readUrl(); if (Object.keys(u).length) setS((o) => norm({ ...o, ...u })); }, []);
  useEffect(() => { loadSettings().then(setData).catch(() => setData(null)); }, []);
  // keep the address in step with the ring, so it can be shared
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const t = setTimeout(() => {
      const p = new URLSearchParams();
      (Object.keys(s) as (keyof State)[]).forEach((k) => { if (s[k] !== START[k]) p.set(k, String(s[k])); });
      const q = p.toString();
      window.history.replaceState(null, "", q ? `?${q}` : window.location.pathname);
    }, 300);
    return () => clearTimeout(t);
  }, [s]);

  // ── stone ──
  const spec = specOf(s);
  const range = caratRangeFor(spec);
  const shapes = shapesForStone(spec);
  const dSpec = useDeferredValue(spec);
  const price = useMemo(() => priceStone(dSpec), [dSpec.family, dSpec.shape, dSpec.carat, dSpec.color, dSpec.clarity, dSpec.kind, dSpec.intensity, dSpec.tier]); // eslint-disable-line react-hooks/exhaustive-deps
  const [len, wid] = stoneMM(s.f, s.sh, s.ct);

  // ── setting ──
  const shapeIdx = (SHAPES as readonly string[]).indexOf(s.sh);
  const pool = useMemo(() => {
    if (!data) return [] as { d: Design; v: Variant; i: number }[];
    const out: { d: Design; v: Variant; i: number }[] = [];
    data.d.forEach((d, i) => {
      if (s.st >= 0 && d[1] !== s.st) return;
      if (!fitsShape(d, shapeIdx) || s.ct < d[3] - 0.05 || s.ct > d[4] + 0.05) return;
      const v = d[8].find((x) => x[0] === s.m);
      if (v) out.push({ d, v, i });
    });
    return sort === "price" ? out.sort((a, b) => a.v[2] - b.v[2]) : out;
  }, [data, s.st, s.m, s.ct, shapeIdx, sort]);
  const chosen = pool.find((x) => x.v[1] === s.r || x.d[8].some((v) => v[1] === s.r)) ?? pool[0] ?? null;
  const setting = chosen
    ? { name: chosen.d[0], style: chosen.d[1], price: chosen.v[2], img: imgUrl(data!, chosen.v[5]), img2: chosen.v[6] ? imgUrl(data!, chosen.v[6]) : null, url: settingUrl(chosen.v[4]), rating: chosen.d[5], reviews: chosen.d[6] }
    : data ? null : { ...fallback, img2: null, url: settingUrl(fallback.url) };
  const total = price.ok && setting ? price.typical + setting.price : null;
  const stoneShare = total ? price.typical / total : 0;

  // ── real stones and the search, for the chosen stone ──
  const lkey = JSON.stringify([dSpec, price.typical]);
  useEffect(() => {
    let on = true;
    if (!price.ok) return;
    stoneLinks(dSpec, price).then((v) => { if (on) setLinks({ key: lkey, v }); }).catch(() => {});
    return () => { on = false; };
  }, [lkey]); // eslint-disable-line react-hooks/exhaustive-deps
  const live = links && links.key === lkey ? links.v : null;

  // ── same ring, other stones ──
  const compare = useMemo(() => {
    const rows: { f: Family; label: string; p: number; patch: Partial<State> }[] = [];
    const tryOne = (f: Family, label: string, patch: Partial<State>) => {
      const sp = specOf({ ...s, ...patch, f }); const pr = priceStone(sp);
      if (pr.ok) rows.push({ f, label, p: pr.typical, patch: { ...patch, f } });
    };
    tryOne("natural", "Natural diamond", { c: s.f === "natural" || s.f === "lab" ? s.c : "G", q: s.f === "natural" || s.f === "lab" ? s.q : "VS2" });
    tryOne("lab", "Lab-grown diamond", { c: s.f === "natural" || s.f === "lab" ? s.c : "G", q: s.f === "natural" || s.f === "lab" ? s.q : "VS2" });
    tryOne("sapphire", "Blue sapphire", { sc: "blue", t: "p50" });
    tryOne("ruby", "Ruby", { t: "p50" });
    tryOne("emerald", "Emerald", { t: "p50" });
    return rows;
  }, [s]);

  // ── budget: the biggest stone of this kind that fits with this setting ──
  const budgetN = Number(budget.replace(/[^0-9.]/g, ""));
  const fit = useMemo(() => {
    if (!budgetN || !setting) return null;
    const left = budgetN - setting.price;
    if (left <= 0) return { ct: 0, left };
    let best = 0;
    for (let c = range[0]; c <= range[1] + 1e-9; c = r2(c + 0.01)) { const p = priceStone(specOf(s, c)); if (p.ok && p.typical <= left) best = c; }
    return { ct: best, left };
  }, [budgetN, setting?.price, s.f, s.sh, s.c, s.q, s.ck, s.k, s.i, s.sc, s.t, range[0], range[1]]); // eslint-disable-line react-hooks/exhaustive-deps

  const share = async () => {
    try { await navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* no clipboard: the address bar has the link */ }
  };
  const label = `${s.ct.toFixed(2)} ct ${SHAPE_LABEL[s.sh].toLowerCase()} ${stoneLabel(spec, true)}`;
  const grade = s.f === "natural" || s.f === "lab" ? `${s.c} color, ${s.q} clarity` : s.f === "colored" ? `${INTENSITY_LABEL[s.i]} color` : `${GEM_TIERS.find((x) => x.key === s.t)?.label} quality`;
  const visible = more ? pool : pool.slice(0, SHOW);
  const fingerPct = Math.round((wid / fingerMM(s.sz)) * 100);

  return (
    <div className="rb" id="calculator">
      <style>{CSS}</style>
      <div className="rb-grid">
        {/* ── preview ── */}
        <div className="rb-left">
          <div className="rb-card rb-preview" id="rb-preview">
            <div className="rb-tabs" role="tablist" aria-label="Ring view">
              <button role="tab" aria-selected={view === "photo"} className={view === "photo" ? "on" : ""} onClick={() => setView("photo")}>The ring</button>
              <button role="tab" aria-selected={view === "size"} className={view === "size" ? "on" : ""} onClick={() => setView("size")}>True size<span className="rb-xl"> on a hand</span></button>
            </div>
            <div className="rb-stage">
              {view === "photo" ? (
                setting ? (
                  <a href={setting.url} target="_blank" rel="sponsored noopener noreferrer" className="rb-photo" aria-label={`See the ${setting.name}`}>
                    <RingPhoto key={setting.img} src={setting.img} shape={s.sh} size={800} alt={`${setting.name} with a ${SHAPE_LABEL[s.sh].toLowerCase()} center, in ${METALS[s.m] ?? "14K White Gold"}`} onShape={setShown} />
                    <span className="rb-badge"><StoneIcon shape={s.sh} family={s.f} color={spec.color} intensity={s.i} size={26} /> Your {SHAPE_LABEL[s.sh].toLowerCase()} {s.f === "natural" || s.f === "lab" ? "diamond" : stoneLabel(spec, true).split(" ").slice(-1)[0]} sits here</span>
                  </a>
                ) : <div className="rb-empty">No setting in this style fits a {s.ct.toFixed(2)} ct {SHAPE_LABEL[s.sh].toLowerCase()}. Try another style or size.</div>
              ) : (
                <div className="rb-size">
                  <RingTrueSize family={s.f} shape={s.sh} carat={s.ct} color={spec.color} intensity={s.i} style={setting?.style ?? 0} metal={s.m} size={s.sz} skin={s.sk} />
                </div>
              )}
            </div>
            {view === "size" ? (
              <div className="rb-sizebar">
                <span>{len.toFixed(1)} × {wid.toFixed(1)} mm · covers {fingerPct}% of the finger&apos;s width</span>
                <div className="rb-skin" role="group" aria-label="Skin tone">
                  {SKIN.map((k, i) => <button key={k.key} className={s.sk === i ? "on" : ""} aria-pressed={s.sk === i} title={k.label} aria-label={`${k.label} skin`} style={{ background: k.base }} onClick={() => set({ sk: i })} />)}
                </div>
                <label>Ring size{" "}
                  <select value={s.sz} onChange={(e) => set({ sz: Number(e.target.value) })}>{RING_SIZES.map((z) => <option key={z} value={z}>{z}</option>)}</select>
                </label>
              </div>
            ) : (
              <p className="rb-caption">{setting ? <>{shown || s.sh === "round" ? `Shown with ${/^[aeiou]/i.test(s.sh) ? "an" : "a"} ${SHAPE_LABEL[s.sh].toLowerCase()} center, as you picked.` : `No ${SHAPE_LABEL[s.sh].toLowerCase()} photo for this setting, so it shows its usual center. It holds your ${SHAPE_LABEL[s.sh].toLowerCase()}.`} Tap it to see every angle.</> : null}</p>
            )}
            {view === "size" && <p className="rb-caption">Drawn to scale in millimeters.{Math.abs(s.ct - 1) > 0.04 ? ` A 1 ct ${SHAPE_LABEL[s.sh].toLowerCase()} would measure ${stoneMM(s.f, s.sh, 1)[0].toFixed(1)} × ${stoneMM(s.f, s.sh, 1)[1].toFixed(1)} mm.` : ""}</p>}
          </div>

          <div className="rb-card rb-total" id="rb-total" aria-live="polite">
            <p className="rb-kicker">Your ring costs about</p>
            <p className="rb-big">{total ? fmt(total) : "—"}</p>
            {total && price.ok && setting ? (
              <>
                <p className="rb-range">Usual range {fmt(price.low + setting.price)} to {fmt(price.high + setting.price)}</p>
                <div className="rb-split" aria-hidden="true"><span style={{ width: `${Math.max(4, stoneShare * 100)}%` }} /><span /></div>
                <div className="rb-lines">
                  <div><span className="dot stone" />Center stone <small>{label}, {grade}</small><b>{fmt(price.typical)}</b></div>
                  <div><span className="dot set" />Setting <small>{setting.name}, {METAL_SHORT[s.m]}</small><b>{fmt(setting.price)}</b></div>
                </div>
                <p className="rb-insight">{stoneShare >= 0.5
                  ? `The stone is ${Math.round(stoneShare * 100)}% of this ring's cost. Small changes to its size or grade move the total most.`
                  : `The setting is ${Math.round((1 - stoneShare) * 100)}% of this ring's cost. A simpler setting saves more than a smaller stone.`}</p>
                {price.limited && <p className="rb-note">Few listings sit at this exact spec, so treat the range as rough.</p>}
                <div className="rb-ctas">
                  <a className="rb-btn dark" href={setting.url} target="_blank" rel="sponsored noopener noreferrer">See this setting</a>
                  <a className="rb-btn" href={live?.search ?? "#"} target="_blank" rel="sponsored noopener noreferrer" aria-disabled={!live}>Find this stone</a>
                </div>
                <a className="rb-pay" href={`/engagement-ring-payment-calculator?total=${total}`}>See monthly payments for {fmt(total)}</a>
                <button className="rb-share" onClick={share}>{copied ? "Link copied" : "Copy a link to this ring"}</button>
              </>
            ) : (
              <p className="rb-note">{!price.ok ? price.why : "Pick a setting that fits your stone."}</p>
            )}
          </div>
        </div>

        {/* ── choices ── */}
        <div className="rb-right">
          <section className="rb-step">
            <h3><span>01</span> Center stone</h3>
            <div className="rb-families">
              {FAMILIES.map((x) => (
                <button key={x.key} className={`rb-fam${s.f === x.key ? " on" : ""}`} aria-pressed={s.f === x.key} onClick={() => set({ f: x.key })}>
                  <StoneIcon shape="round" family={x.key} color={x.key === "colored" ? s.ck : x.key === "sapphire" ? s.sc : "G"} intensity="Fancy Vivid" size={22} />
                  {x.label}
                </button>
              ))}
            </div>
            {(s.f === "natural" || s.f === "lab") && (
              <>
                <p className="rb-label">Color <small>D is colorless; G and H look white in a ring</small></p>
                <div className="rb-chips">{D_COLORS.map((c) => <button key={c} className={s.c === c ? "on" : ""} aria-pressed={s.c === c} onClick={() => set({ c })}>{c}</button>)}</div>
                <p className="rb-label">Clarity <small>VS2 and SI1 usually look clean</small></p>
                <div className="rb-chips">{D_CLARITIES.map((q) => <button key={q} className={s.q === q ? "on" : ""} aria-pressed={s.q === q} onClick={() => set({ q })}>{q}</button>)}</div>
              </>
            )}
            {s.f === "colored" && (
              <>
                <div className="rb-toggle">{(["lab", "natural"] as Kind[]).map((k) => <button key={k} className={s.k === k ? "on" : ""} aria-pressed={s.k === k} onClick={() => set({ k })}>{k === "lab" ? "Lab-grown" : "Natural"}</button>)}</div>
                <p className="rb-label">Color</p>
                <div className="rb-swatches">
                  {COLORED_KEYS.map((ck) => {
                    const ok = stoneAvailable({ family: "colored", color: ck, kind: s.k });
                    return <button key={ck} className={s.ck === ck ? "on" : ""} aria-pressed={s.ck === ck} disabled={!ok} title={ok ? COLOR_LABEL[ck] : `Too few ${s.k === "lab" ? "lab" : "natural"} ${ck} diamonds to price`} onClick={() => set({ ck })}>
                      <StoneIcon shape="round" family="colored" color={ck} intensity="Fancy Vivid" size={20} />{COLOR_LABEL[ck]}
                    </button>;
                  })}
                </div>
                <p className="rb-label">Strength of color</p>
                <div className="rb-chips">{["Fancy", "Fancy Intense", "Fancy Vivid"].map((i) => <button key={i} className={s.i === i ? "on" : ""} aria-pressed={s.i === i} onClick={() => set({ i })}>{INTENSITY_LABEL[i]}</button>)}</div>
              </>
            )}
            {s.f === "sapphire" && (
              <>
                <p className="rb-label">Sapphire color</p>
                <div className="rb-swatches">{SAPPHIRE_KEYS.map((sc) => <button key={sc} className={s.sc === sc ? "on" : ""} aria-pressed={s.sc === sc} onClick={() => set({ sc })}><StoneIcon shape="round" family="sapphire" color={sc} intensity="" size={20} />{sc[0].toUpperCase() + sc.slice(1)}</button>)}</div>
              </>
            )}
            {(s.f === "sapphire" || s.f === "ruby" || s.f === "emerald") && (
              <>
                <p className="rb-label">Quality</p>
                <div className="rb-tiers">{GEM_TIERS.map((t) => <button key={t.key} className={s.t === t.key ? "on" : ""} aria-pressed={s.t === t.key} onClick={() => set({ t: t.key })}><b>{t.label}</b><small>{t.hint}</small></button>)}</div>
              </>
            )}
          </section>

          <section className="rb-step">
            <h3><span>02</span> Shape and size</h3>
            <div className="rb-shapes">
              {SHAPES.map((sh) => {
                const ok = shapes.includes(sh);
                return <button key={sh} className={s.sh === sh ? "on" : ""} aria-pressed={s.sh === sh} disabled={!ok} title={ok ? SHAPE_LABEL[sh] : `No ${stoneLabel(spec, true)} in this shape in our data`} onClick={() => set({ sh })}>
                  <StoneIcon shape={sh} family={s.f} color={spec.color} intensity={s.i} size={30} /><span>{SHAPE_LABEL[sh]}</span>
                </button>;
              })}
            </div>
            <div className="rb-carat">
              <label htmlFor="rb-ct">Carat weight</label>
              <output>{s.ct.toFixed(2)} ct <small>{len.toFixed(1)} × {wid.toFixed(1)} mm</small></output>
            </div>
            <input id="rb-ct" type="range" min={range[0]} max={range[1]} step={0.01} value={s.ct} onChange={(e) => set({ ct: r2(Number(e.target.value)) })} aria-valuetext={`${s.ct.toFixed(2)} carats`} />
            <div className="rb-chips small">{QUICK_CT.filter((c) => c >= range[0] && c <= range[1]).map((c) => <button key={c} className={Math.abs(s.ct - c) < 0.001 ? "on" : ""} onClick={() => set({ ct: c })}>{c} ct</button>)}</div>
            {range[0] > 0.25 && <p className="rb-hint">Our {stoneLabel(spec, true)} listings start at {range[0].toFixed(2)} ct.</p>}
          </section>

          <section className="rb-step">
            <h3><span>03</span> Setting</h3>
            <div className="rb-chips small">
              <button className={s.st === -1 ? "on" : ""} onClick={() => set({ st: -1, r: 0 })}>All styles</button>
              {STYLES.map((n, k) => <button key={n} className={s.st === k ? "on" : ""} aria-pressed={s.st === k} onClick={() => set({ st: k, r: 0 })}>{n}</button>)}
            </div>
            <div className="rb-metals">
              {METALS.map((n, k) => <button key={n} className={s.m === k ? "on" : ""} aria-pressed={s.m === k} onClick={() => set({ m: k })}><span style={{ background: METAL_DOT[k] }} />{n}</button>)}
            </div>
            <div className="rb-sort">
              <span>{data ? `${pool.length} settings fit a ${s.ct.toFixed(2)} ct ${SHAPE_LABEL[s.sh].toLowerCase()}` : "Loading real settings…"}</span>
              <div className="rb-toggle mini">
                <button className={sort === "loved" ? "on" : ""} onClick={() => setSort("loved")}>Most loved</button>
                <button className={sort === "price" ? "on" : ""} onClick={() => setSort("price")}>Lowest price</button>
              </div>
            </div>
            <div className="rb-settings">
              {visible.map(({ d, v }) => {
                const on = chosen?.v[1] === v[1];
                return (
                  <button key={v[1]} className={`rb-set${on ? " on" : ""}`} aria-pressed={on} onClick={() => set({ r: v[1] })}>
                    <RingPhoto key={v[5] + s.sh} src={imgUrl(data!, v[5])} shape={s.sh} alt={`${d[0]} in ${METALS[s.m]}`} size={160} lazy />
                    <span className="n">{d[0].replace(/ Engagement Ring/i, "").replace(/\s*\(.*\)$/, "")}</span>
                    <span className="m">{d[6] ? <>★ {d[5].toFixed(1)} <small>({d[6].toLocaleString("en-US")})</small></> : STYLES[d[1]]}</span>
                    <span className="p">{fmt(v[2])}</span>
                  </button>
                );
              })}
            </div>
            {pool.length > SHOW && <button className="rb-more" onClick={() => setMore(!more)}>{more ? "Show fewer" : `Show all ${pool.length} settings`}</button>}
          </section>

          <section className="rb-step">
            <h3><span>04</span> Budget <small>optional</small></h3>
            <div className="rb-budget">
              <label htmlFor="rb-budget">Your total budget</label>
              <div><span>$</span><input id="rb-budget" inputMode="numeric" placeholder="5,000" value={budget} onChange={(e) => setBudget(e.target.value)} /></div>
            </div>
            {fit && setting && (fit.ct > 0
              ? <p className="rb-fit">With this setting, {fmt(budgetN)} buys up to a <b>{fit.ct.toFixed(2)} ct</b> {SHAPE_LABEL[s.sh].toLowerCase()} {stoneLabel(spec)}. <button onClick={() => set({ ct: fit.ct })}>Use {fit.ct.toFixed(2)} ct</button></p>
              : <p className="rb-fit">{fit.left <= 0 ? `This setting alone costs ${fmt(setting.price)}. Pick a lower-priced setting.` : `${fmt(budgetN)} doesn't reach our smallest ${stoneLabel(spec, true)} with this setting.`}</p>)}
          </section>
        </div>
      </div>

      {/* ── below the builder: real stones, other stones ── */}
      <div className="rb-below">
        <div className="rb-card">
          <h3 className="rb-h">Real stones like yours</h3>
          {!price.ok ? <p className="rb-note">{price.why}</p> : live ? (
            live.matches.length ? (
              <ul className="rb-stones">{live.matches.map((x) => <li key={x.url}><a href={x.url} target="_blank" rel="sponsored noopener noreferrer"><span>{x.label}</span><b>{fmt(x.price)}</b></a></li>)}</ul>
            ) : <p className="rb-note">No listing this close to your spec right now. The search opens the nearest ones.</p>
          ) : <p className="rb-note">Loading real listings…</p>}
          {live && <a className="rb-link" href={live.search} target="_blank" rel="sponsored noopener noreferrer">See all stones like this →</a>}
        </div>
        <div className="rb-card">
          <h3 className="rb-h">Same ring, different center stone</h3>
          <div className="rb-compare">
            {compare.map((x) => (
              <button key={x.f} className={s.f === x.f && (x.f !== "sapphire" || s.sc === "blue") ? "on" : ""} onClick={() => set(x.patch)}>
                <StoneIcon shape={s.sh} family={x.f} color={x.f === "sapphire" ? "blue" : "G"} intensity="" size={26} />
                <span>{x.label}</span>
                <b>{setting ? fmt(x.p + setting.price) : fmt(x.p)}</b>
              </button>
            ))}
          </div>
          <p className="rb-hint">Same {s.ct.toFixed(2)} ct {SHAPE_LABEL[s.sh].toLowerCase()} and setting. Gems at typical quality.</p>
        </div>
      </div>
      <p className="rb-foot">Diamond prices checked {updated}. Settings checked {settingsDate}. Prices are typical asking prices for real listings, not quotes.</p>

      {/* phones: the total stays in reach while choosing */}
      {total && setting && <MobileBar total={total} href={setting.url} />}
    </div>
  );
}

function MobileBar({ total, href }: { total: number; href: string }) {
  const [show, setShow] = useState(false);
  // only while choosing inside the calculator, with the price panel off screen
  useEffect(() => {
    const total = document.getElementById("rb-total"), calc = document.getElementById("calculator");
    if (!total || !calc || typeof IntersectionObserver === "undefined") return;
    let inCalc = false, seen = true;
    const upd = () => setShow(inCalc && !seen);
    const a = new IntersectionObserver(([e]) => { seen = e.isIntersecting; upd(); }, { threshold: 0 });
    const b = new IntersectionObserver(([e]) => { inCalc = e.isIntersecting; upd(); }, { threshold: 0 });
    a.observe(total); b.observe(calc);
    return () => { a.disconnect(); b.disconnect(); };
  }, []);
  return (
    <div className={`rb-bar${show ? " show" : ""}`} aria-hidden={!show}>
      <div><small>Your ring</small><b>{fmt(total)}</b></div>
      <a href="#rb-preview" tabIndex={show ? 0 : -1}>View ring</a>
      <a href={href} target="_blank" rel="sponsored noopener noreferrer" tabIndex={show ? 0 : -1} className="go">Shop</a>
    </div>
  );
}

const CSS = `
.rb{--ink:#141414;--muted:#6b6660;--line:#e7e1d6;--ivory:#f7f4ee;--gold:#c9a96e;font-family:var(--body);color:var(--ink)}
.rb *{box-sizing:border-box}
.rb button{font-family:inherit;cursor:pointer}
.rb-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.08fr);gap:28px;align-items:start}
.rb-left{position:sticky;top:84px;display:flex;flex-direction:column;gap:16px}
.rb-card{background:#fff;border:1px solid var(--line);border-radius:20px;padding:20px;box-shadow:0 1px 2px rgba(20,20,20,.04),0 12px 32px -18px rgba(20,20,20,.18)}
.rb-tabs{display:flex;gap:4px;background:var(--ivory);border-radius:999px;padding:4px;margin-bottom:14px}
.rb-tabs button{flex:1;border:0;background:transparent;border-radius:999px;padding:9px 10px;font-size:.82rem;font-weight:600;color:var(--muted)}
.rb-tabs button.on{background:#fff;color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.12)}
.rb-stage{aspect-ratio:1/1;border-radius:14px;overflow:hidden;background:radial-gradient(circle at 50% 40%,#fff,#f3efe7)}
.rb-photo{display:block;position:relative;height:100%}
.rb-photo img{width:100%;height:100%;object-fit:contain;display:block;mix-blend-mode:multiply}
.rb-badge{position:absolute;left:12px;bottom:12px;display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.92);border:1px solid var(--line);border-radius:999px;padding:5px 12px 5px 6px;font-size:.75rem;font-weight:600;color:var(--ink)}
.rb-size{height:100%;padding:8px;background:linear-gradient(180deg,#f5efe6,#efe6da)}
.rb-empty{height:100%;display:flex;align-items:center;justify-content:center;text-align:center;padding:2rem;color:var(--muted);font-size:.9rem}
.rb-sizebar{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:12px;font-size:.8rem;color:var(--muted)}
.rb-skin{display:flex;gap:6px}
.rb-skin button{width:20px;height:20px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px var(--line);padding:0}
.rb-skin button.on{box-shadow:0 0 0 2px var(--ink)}
.rb-sizebar select{margin-left:6px;border:1px solid var(--line);border-radius:8px;padding:4px 6px;font-family:inherit}
.rb-caption{font-size:.76rem;color:var(--muted);margin:10px 2px 0;line-height:1.5}
.rb-kicker{font-size:.68rem;letter-spacing:.14em;text-transform:uppercase;color:var(--gold);font-weight:700;margin:0 0 4px}
.rb-big{font-family:var(--heading);font-weight:300;font-size:clamp(2.6rem,5vw,3.4rem);line-height:1;letter-spacing:-.02em;margin:0}
.rb-range{font-size:.82rem;color:var(--muted);margin:8px 0 14px}
.rb-split{display:flex;height:8px;border-radius:999px;overflow:hidden;background:#2b2b2b;margin-bottom:12px}
.rb-split span:first-child{background:linear-gradient(90deg,#d9bf8c,var(--gold))}
.rb-lines div{display:grid;grid-template-columns:14px 1fr auto;gap:2px 8px;align-items:baseline;font-size:.88rem;font-weight:600;padding:7px 0;border-top:1px solid #f0ebe2}
.rb-lines small{grid-column:2;font-weight:400;color:var(--muted);font-size:.76rem;line-height:1.4}
.rb-lines b{grid-column:3;grid-row:1}
.rb-lines .dot{width:9px;height:9px;border-radius:50%;display:inline-block}
.rb-lines .dot.stone{background:var(--gold)}.rb-lines .dot.set{background:#2b2b2b}
.rb-insight{font-size:.82rem;line-height:1.55;background:var(--ivory);border-radius:12px;padding:10px 12px;margin:10px 0 0}
.rb-note{font-size:.82rem;color:var(--muted);line-height:1.55;margin:8px 0 0}
.rb-ctas{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px}
.rb-btn{display:block;text-align:center;border:1px solid var(--ink);border-radius:999px;padding:11px 10px;font-size:.84rem;font-weight:700;color:var(--ink);text-decoration:none}
.rb-btn.dark{background:var(--ink);color:#fff}
.rb-btn:hover{opacity:.88}
.rb-btn[aria-disabled=true]{opacity:.5;pointer-events:none}
.rb-pay{display:block;text-align:center;margin-top:10px;font-size:.8rem;font-weight:700;color:var(--ink)}
.rb-share{display:block;margin:12px auto 0;border:0;background:none;color:var(--muted);font-size:.78rem;text-decoration:underline;text-underline-offset:3px}
.rb-right{display:flex;flex-direction:column;gap:14px}
.rb-step{background:#fff;border:1px solid var(--line);border-radius:20px;padding:20px 20px 18px}
.rb-step h3{font-family:var(--heading);font-weight:300;font-size:1.45rem;margin:0 0 14px;display:flex;align-items:baseline;gap:10px}
.rb-step h3 span{font-family:var(--body);font-size:.7rem;font-weight:700;letter-spacing:.1em;color:var(--gold)}
.rb-step h3 small{font-family:var(--body);font-size:.72rem;color:var(--muted)}
.rb-families{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.rb-fam{display:flex;align-items:center;gap:8px;border:1px solid var(--line);background:#fff;border-radius:14px;padding:10px;font-size:.8rem;font-weight:600;text-align:left;color:var(--ink)}
.rb-fam.on{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink);background:var(--ivory)}
.rb-label{font-size:.78rem;font-weight:700;margin:14px 0 8px}
.rb-label small{font-weight:400;color:var(--muted);margin-left:6px}
.rb-chips{display:flex;flex-wrap:wrap;gap:6px}
.rb-chips button,.rb-toggle button,.rb-metals button,.rb-swatches button{border:1px solid var(--line);background:#fff;border-radius:999px;padding:7px 12px;font-size:.8rem;font-weight:600;color:var(--ink)}
.rb-chips.small button{padding:6px 11px;font-size:.76rem}
.rb-chips button.on,.rb-toggle button.on,.rb-metals button.on,.rb-swatches button.on{background:var(--ink);border-color:var(--ink);color:#fff}
.rb-toggle{display:inline-flex;gap:4px;background:var(--ivory);border-radius:999px;padding:3px;margin-top:2px}
.rb-toggle button{border:0;background:transparent}
.rb-toggle.mini button{padding:5px 10px;font-size:.72rem}
.rb-swatches{display:flex;flex-wrap:wrap;gap:6px}
.rb-swatches button{display:inline-flex;align-items:center;gap:6px;padding:5px 11px 5px 6px}
.rb-swatches button:disabled{opacity:.35;cursor:not-allowed}
.rb-tiers{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}
.rb-tiers button{border:1px solid var(--line);background:#fff;border-radius:12px;padding:9px 11px;text-align:left;display:flex;flex-direction:column;gap:2px;color:var(--ink)}
.rb-tiers button b{font-size:.82rem}.rb-tiers button small{font-size:.7rem;color:var(--muted);line-height:1.35}
.rb-tiers button.on{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink);background:var(--ivory)}
.rb-shapes{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}
.rb-shapes button{border:1px solid var(--line);background:#fff;border-radius:12px;padding:8px 2px 6px;display:flex;flex-direction:column;align-items:center;gap:3px;font-size:.68rem;font-weight:600;color:var(--ink)}
.rb-shapes button.on{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink);background:var(--ivory)}
.rb-shapes button:disabled{opacity:.3;cursor:not-allowed}
.rb-carat{display:flex;justify-content:space-between;align-items:baseline;margin:16px 0 6px}
.rb-carat label{font-size:.78rem;font-weight:700}
.rb-carat output{font-family:var(--heading);font-size:1.5rem;font-weight:300}
.rb-carat small{font-family:var(--body);font-size:.72rem;color:var(--muted);margin-left:6px}
.rb input[type=range]{width:100%;accent-color:#141414;margin:2px 0 10px}
.rb-hint{font-size:.74rem;color:var(--muted);margin:8px 0 0}
.rb-metals{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.rb-metals button{display:inline-flex;align-items:center;gap:7px;padding:6px 12px 6px 7px;font-size:.76rem}
.rb-metals span{width:16px;height:16px;border-radius:50%;border:1px solid rgba(0,0,0,.12)}
.rb-sort{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin:14px 0 10px;font-size:.76rem;color:var(--muted)}
.rb-settings{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.rb-set{border:1px solid var(--line);background:#fff;border-radius:14px;padding:8px;text-align:left;display:flex;flex-direction:column;gap:3px;color:var(--ink)}
.rb-set img{width:100%;height:auto;aspect-ratio:1/1;object-fit:contain;border-radius:10px;background:#faf8f4;mix-blend-mode:multiply}
.rb-set .n{font-size:.74rem;font-weight:600;line-height:1.3;min-height:2.6em}
.rb-set .m{font-size:.68rem;color:var(--muted)}
.rb-set .p{font-size:.86rem;font-weight:700}
.rb-set.on{border-color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--ink)}
.rb-more{margin-top:10px;width:100%;border:1px dashed var(--line);background:var(--ivory);border-radius:12px;padding:9px;font-size:.78rem;font-weight:600;color:var(--ink)}
.rb-budget{display:flex;justify-content:space-between;align-items:center;gap:10px}
.rb-budget label{font-size:.8rem;font-weight:600}
.rb-budget div{display:flex;align-items:center;border:1px solid var(--line);border-radius:12px;padding:0 10px;background:var(--ivory)}
.rb-budget input{border:0;background:transparent;padding:10px 4px;width:120px;font-family:var(--heading);font-size:1.25rem;outline:none}
.rb-fit{font-size:.86rem;line-height:1.55;margin:12px 0 0}
.rb-fit button{margin-left:6px;border:0;background:var(--ink);color:#fff;border-radius:999px;padding:5px 11px;font-size:.74rem;font-weight:700}
.rb-below{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:16px}
.rb-h{font-family:var(--heading);font-weight:300;font-size:1.3rem;margin:0 0 12px}
.rb-stones{list-style:none;margin:0;padding:0}
.rb-stones a{display:flex;justify-content:space-between;gap:10px;padding:10px 0;border-top:1px solid #f0ebe2;font-size:.84rem;color:var(--ink);text-decoration:none}
.rb-stones a b{color:var(--ink)}
.rb-stones a:hover span{text-decoration:underline}
.rb-link{display:inline-block;margin-top:10px;font-size:.82rem;font-weight:700;color:var(--ink)}
.rb-compare{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}
.rb-compare button{border:1px solid var(--line);background:#fff;border-radius:14px;padding:10px;display:flex;flex-direction:column;align-items:flex-start;gap:4px;text-align:left;font-size:.74rem;color:var(--muted)}
.rb-compare button b{font-family:var(--heading);font-weight:300;font-size:1.25rem;color:var(--ink)}
.rb-compare button.on{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink);background:var(--ivory)}
.rb-foot{font-size:.72rem;color:var(--muted);text-align:center;margin:14px 0 0}
.rb-bar{display:none}
@media (max-width:400px){.rb-xl{display:none}}
@media (max-width:960px){
  .rb-grid{grid-template-columns:1fr}
  .rb-left{position:static}
  .rb-stage{aspect-ratio:4/3}
  .rb-below{grid-template-columns:1fr}
  .rb-bar{display:flex;position:fixed;left:10px;right:78px;bottom:14px;z-index:60;align-items:center;gap:8px;background:#141414;color:#fff;border-radius:16px;padding:10px 10px 10px 16px;box-shadow:0 10px 30px rgba(0,0,0,.3);transform:translateY(140%);transition:transform .25s}
  .rb-bar.show{transform:none}
  .rb-bar div{flex:1;display:flex;flex-direction:column}
  .rb-bar small{font-size:.66rem;color:rgba(255,255,255,.6)}
  .rb-bar b{font-family:var(--heading);font-weight:300;font-size:1.35rem}
  .rb-bar a{color:#fff;font-size:.78rem;font-weight:700;padding:9px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.3);text-decoration:none}
  .rb-bar a.go{background:#fff;color:#141414}
}
@media (max-width:520px){
  .rb-card,.rb-step{padding:16px;border-radius:16px}
  .rb-families{grid-template-columns:repeat(2,1fr)}
  .rb-settings{grid-template-columns:repeat(2,1fr)}
  .rb-tiers{grid-template-columns:1fr}
  .rb-stage{aspect-ratio:1/1}
}
`;
