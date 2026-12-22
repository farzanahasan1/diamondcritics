"use client";
// Diamond price calculator, shared by /diamond-price-calculator and one-shape pages (e.g. the emerald cut calculator).
// Same design as the Lab Diamond Price Calculator: inputs on the left, the dark price panel on the right with the
// main button right under the price, then the detail cards. Prices update live as you change the inputs.
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { NATURAL, LAB } from "@/lib/resale";
import { labMatches, labStoneUrl, linkPlan, rowsInLink, type LabRow, type LinkPlan } from "@/lib/labModel";
import { blueNileSearchUrl, findMatches, buyingTips, type Origin, type Estimate, type Match, type StoneRow } from "@/lib/priceModel";
import { M, LM, NM, COLORS, CLARITIES, monthYear, freshNat, freshLab, priceAny } from "@/lib/diamondPrice";
import { CALC_CSS, COLOR_HELP, CLARITY_HELP, PriceMeter, StickyPriceBar, useStickyIfFits } from "@/components/CalcUi";
import MoreDetails, { EMPTY_DET, hasRatio, parseNum, vs, type DetText } from "@/components/MoreDetails";
import { FLUORS, FINISH, GROUPS, detailEffect, detailParams, loadDetailModel, loadDetailRows, planWithDetails, type DetailFilter, type DetailModel, type Details, type DetRow, type Group } from "@/lib/detailModel";
import { loadData } from "@/lib/packedData";

const labRowsCache: Record<string, LabRow[]> = {};
const natRowsCache: Record<string, LabRow[]> = {};
async function loadNatRows(shape: string): Promise<LabRow[]> {
  if (natRowsCache[shape]) return natRowsCache[shape];
  try { natRowsCache[shape] = await loadData(`natural-stones-${shape}`); } catch { natRowsCache[shape] = []; }
  return natRowsCache[shape];
}
async function loadLabRows(shape: string): Promise<LabRow[]> {
  if (labRowsCache[shape]) return labRowsCache[shape];
  try { labRowsCache[shape] = await loadData(`lab-stones-${shape}`); } catch { labRowsCache[shape] = []; }
  return labRowsCache[shape];
}
// A result link for a pick outside the fresh price model (e.g. a 0.5 ct lab or 8 ct natural): planned on our real
// stones of that shape (which span wider sizes than the model), at the nearest size we hold. null = no stones to check.
async function checkedOutside(i: { origin: Origin; shape: string; carat: number; color: string; clarity: string; cut?: string }, low: number, high: number): Promise<LinkPlan | null> {
  const lab = i.origin === "lab", m = lab ? LM : NM;
  if (!m.curves[i.shape]) return null;
  const rows = lab ? await loadLabRows(i.shape) : await loadNatRows(i.shape);
  if (!rows.length) return null;
  let lo = Infinity, hi = 0;
  for (const r of rows) { if (r[1] < lo) lo = r[1]; if (r[1] > hi) hi = r[1]; }
  const color = m.colors.includes(i.color) ? i.color : m.colors[m.colors.length - 1];
  const clarity = m.clarities.includes(i.clarity) ? i.clarity : m.clarities[m.clarities.length - 1];
  const gl = lab ? undefined : "GIA";
  const p = linkPlan(m, rows, { carat: Math.min(hi, Math.max(lo, i.carat)), color, clarity, cut: lab ? undefined : i.cut }, low, high, lab ? 0.6 : 0.85, gl);
  return rowsInLink(m, rows, p, p.win?.from ?? 0, p.win?.to ?? Infinity, gl) > 0 ? p : null;
}
const FILTER_TEXT: Record<Group, (f: DetailFilter) => string> = {
  fluor: (f) => (f.fluor === "None" ? "no fluorescence" : `${f.fluor!.toLowerCase()} fluorescence`), polish: (f) => `${f.polish} polish or better`, sym: (f) => `${f.sym} symmetry or better`,
  depth: (f) => `depth ${f.depth![0]}–${f.depth![1]}%`, table: (f) => `table ${f.table![0]}–${f.table![1]}%`, ratio: (f) => `ratio ${f.ratio![0].toFixed(2)}–${f.ratio![1].toFixed(2)}`,
};
const andList = (a: string[]) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`);
let stonesCache: StoneRow[] | null = null;
async function loadStones(): Promise<StoneRow[]> {
  if (stonesCache) return stonesCache;
  try { stonesCache = (await loadData("calc-stones")).stones as StoneRow[]; } catch { stonesCache = []; }
  return stonesCache;
}

const SHAPES: { key: string; label: string }[] = [
  { key: "round", label: "Round" }, { key: "oval", label: "Oval" }, { key: "cushion", label: "Cushion" },
  { key: "princess", label: "Princess" }, { key: "emerald", label: "Emerald" }, { key: "pear", label: "Pear" },
  { key: "radiant", label: "Radiant" }, { key: "asscher", label: "Asscher" }, { key: "marquise", label: "Marquise" },
  { key: "heart", label: "Heart" },
];
const STEP_CUTS = ["emerald", "asscher"];
// The cushion page prices the two cushion types the grading report names: "Cushion Modified Brilliant" (most stones)
// and "Cushion Brilliant" (a separate shape in the price models)
const CUSHION_TYPES = [{ key: "cushion", label: "Modified brilliant" }, { key: "cushion-brilliant", label: "Brilliant" }];
// Shapes where the cut grade moves the price enough to ask for it: step cuts show every flaw in the cut,
// and a well-cut oval, pear or marquise has less bow-tie (in our data an Ideal sells for about 13% (oval), 7% (pear) and 8% (marquise) more than a Good).
// Rounds carry the grading lab's own cut grade, topped by Excellent: a Very Good round sells for about 11% less at the same grades.
const CUT_SHAPES = [...STEP_CUTS, "oval", "pear", "marquise", "round"];
// The best cut grade a shape is sold with: GIA grades round cuts up to Excellent; fancy shapes are listed up to Ideal
const topCut = (shape: string) => (shape === "round" ? "Excellent" : "Ideal");
// How much more the best cut costs than the next grade down that prices differently, from the natural model
const topCutPremium = (shape: string): { pct: number; vs: string } | null => {
  const sc = (NM.effects as { shapeCut?: Record<string, Record<string, number>> }).shapeCut?.[shape], top = topCut(shape);
  if (!sc || sc[top] === undefined) return null;
  const vs = shape === "round" ? "Very Good" : "Good";
  return sc[vs] === undefined ? null : { pct: Math.round((Math.exp(sc[top] - sc[vs]) - 1) * 100), vs };
};
const cutChoices = (shape: string) => [{ key: "", label: "Any" }, { key: "Good", label: "Good" }, { key: "Very Good", label: "Very Good" }, { key: topCut(shape), label: topCut(shape) }];
const CUT_KEYS = ["Good", "Very Good", "Ideal", "Excellent"];
const MIN_CT = 0.3, MAX_CT = 10;
const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const CONF: Record<Estimate["confidence"], { label: string; note: string }> = {
  high: { label: "High", note: "Plenty of real diamonds like this in our data." },
  medium: { label: "Medium", note: "Fewer real diamonds like this in our data, so the range is wider." },
  low: { label: "Limited", note: "Few real diamonds like this in our data. Use the range, not just the middle." },
};

// fixedShape: a one-shape page (e.g. the emerald cut calculator) hides the shape choice and keeps everything else.
export default function DiamondCalculator({ fixedShape, initialOrigin = "natural" }: { fixedShape?: string; initialOrigin?: Origin } = {}) {
  const [origin, setOrigin] = useState<Origin>(initialOrigin);
  const [shape, setShape] = useState(fixedShape ?? "round");
  const [carat, setCarat] = useState(1);
  const [caratText, setCaratText] = useState("1.00");
  const [color, setColor] = useState("G");
  const [clarity, setClarity] = useState("VS1");
  const [cut, setCut] = useState(""); // "" = any cut (the shape's usual mix)
  const [quote, setQuote] = useState("");
  const [detText, setDetText] = useState<DetText>(EMPTY_DET); // "More details" as typed
  const [moreOpen, setMoreOpen] = useState(false);
  const [dm, setDm] = useState<DetailModel | null>(null); // detail model, loaded when the panel is first used
  const [copied, setCopied] = useState(false);
  // Natural step cuts, ovals, pears and marquises get a cut grade choice (see CUT_SHAPES).
  const showCut = origin === "natural" && CUT_SHAPES.includes(shape);
  // a cut grade the shape isn't sold with (Excellent after switching from round to oval) counts as "Any"
  const cutOk = !cut || cutChoices(shape).some((c) => c.key === cut);
  const setCt = (v: number) => { const c = Math.min(MAX_CT, Math.max(MIN_CT, Math.round(v * 100) / 100)); setCarat(c); setCaratText(c.toFixed(2)); };

  // Read a shared link once (?origin=natural&shape=oval&ct=1.5&color=G&clarity=VS1&cut=Ideal).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const o = q.get("origin"); if (o === "natural" || o === "lab") setOrigin(o);
    const s = q.get("shape"); if (!fixedShape && s && SHAPES.some((x) => x.key === s)) setShape(s);
    if (fixedShape === "cushion" && q.get("type") === "brilliant") setShape("cushion-brilliant");
    const c = parseFloat(q.get("ct") || ""); if (c > 0) setCt(c);
    const co = q.get("color"); if (co && COLORS.includes(co)) setColor(co);
    const cl = q.get("clarity"); if (cl && CLARITIES.includes(cl)) setClarity(cl);
    const cu = q.get("cut"); if (cu && CUT_KEYS.includes(cu)) setCut(cu);
    const dt = { ...EMPTY_DET };
    const fl = q.get("fluor"); if (fl && (FLUORS as readonly string[]).includes(fl)) dt.fluor = fl;
    for (const [k, g] of [["polish", "polish"], ["sym", "sym"]] as const) { const v = q.get(k); if (v && (FINISH as readonly string[]).includes(v)) dt[g] = v; }
    for (const g of ["depth", "table", "ratio"] as const) { const v = q.get(g); if (v && parseNum(g, v) !== undefined) dt[g] = v; }
    if (GROUPS.some((g) => dt[g] !== "")) { setDetText(dt); setMoreOpen(true); }
  }, [fixedShape]);
  // the detail model loads the first time the panel opens (or a shared link carries details)
  useEffect(() => { if (moreOpen && !dm) loadDetailModel().then((m) => m && setDm(m)); }, [moreOpen, dm]);
  // details apply to natural diamonds only (they're measured on natural stones); "Any" leaves them out
  const det = useMemo<Details | undefined>(() => {
    if (origin !== "natural" || !dm) return undefined;
    const d: Details = {};
    if (detText.fluor) d.fluor = detText.fluor;
    if (detText.polish) d.polish = detText.polish;
    if (detText.sym) d.sym = detText.sym;
    for (const g of ["depth", "table", "ratio"] as const) { if (g === "ratio" && !hasRatio(shape)) continue; const v = parseNum(g, detText[g]); if (v !== undefined) d[g] = v; }
    return Object.keys(d).length ? d : undefined;
  }, [origin, dm, detText, shape]);

  const input = useMemo(() => ({ origin, shape, carat, color, clarity, ...(showCut && cut && cutOk ? { cut } : {}), ...(det ? { det } : {}) }), [origin, shape, carat, color, clarity, showCut, cut, cutOk, det]);
  const i = useDeferredValue(input); // slider drags stay smooth; prices follow a beat later
  useEffect(() => {
    const q = new URLSearchParams({ origin: i.origin, ...(fixedShape ? (i.shape !== fixedShape ? { type: "brilliant" } : {}) : { shape: i.shape }), ct: i.carat.toFixed(2), color: i.color, clarity: i.clarity, ...(i.cut ? { cut: i.cut } : {}),
      ...(i.det ? Object.fromEntries(GROUPS.filter((g) => i.det![g] !== undefined).map((g) => [g, String(i.det![g])])) : {}) });
    window.history.replaceState(null, "", `${window.location.pathname}?${q.toString()}#calculator`);
  }, [i, fixedShape]);

  const est = useMemo(() => priceAny(i), [i]);
  // what the details do to this pick (null: none given, or lab-grown)
  const effect = useMemo(() => (i.det ? detailEffect(i.shape, i.carat, i.color, i.cut, i.det) : null), [i]);
  const other = useMemo(() => priceAny({ ...i, origin: i.origin === "lab" ? "natural" : "lab", cut: undefined, det: undefined }), [i]);
  // cushion page: how the two cushion types compare at the current size and grades
  const cushionHelp = useMemo(() => {
    if (fixedShape !== "cushion") return "";
    const mi = { ...i, shape: "cushion" }, bi = { ...i, shape: "cushion-brilliant" };
    const fresh = (x: typeof i) => (x.origin === "lab" ? freshLab(x) : freshNat(x));
    if (!fresh(mi) || !fresh(bi)) return `Check the shape line on the grading report. Most cushions are "Cushion Modified Brilliant." We have too few stones of one type at this size and grade to compare their prices.`;
    const mod = priceAny(mi).typical, bri = priceAny(bi).typical, d = bri / mod - 1;
    const gap = Math.abs(d) < 0.05 ? "costs about the same as" : d > 0 ? `costs about ${Math.round(d * 100)}% more than` : `costs about ${Math.round(-d * 100)}% less than`;
    return `Check the shape line on the grading report. Most cushions are "Cushion Modified Brilliant." Here, a "Cushion Brilliant" ${gap} a modified one.`;
  }, [i, fixedShape]);

  // Real stones near this pick, and a result link checked against them (loads after the price).
  // detF: the detail filters the link uses (null: none asked for, or none fit our data); specs: details of listed stones
  const [live, setLive] = useState<{ key: typeof i; link: string; plan: LinkPlan | null; matches: Match[]; otherLink: string; fresh: boolean; nearestOnly: boolean;
    detF: DetailFilter | null; specs: Record<string, string> } | null>(null);
  useEffect(() => {
    let on = true;
    (async () => {
      const fresh = freshNat(i) || freshLab(i);
      let listFresh = fresh; // the stone list's prices come from the fresh listings
      let nearestOnly = false; // the list shows the closest size we hold, not this size
      let matches: Match[] = fresh ? [] : findMatches(M, await loadStones(), i); // older price checks only when the fresh data doesn't cover this pick
      let link = blueNileSearchUrl(i), plan: LinkPlan | null = null;
      let detF: DetailFilter | null = null, detRows: LabRow[] | null = null, detMap: Map<number, DetRow> | null = null;
      if (freshNat(i)) {
        const rows = await loadNatRows(i.shape);
        const dp = i.det ? planWithDetails(NM, rows, await loadDetailRows(i.shape), i, est.low, est.high) : null;
        if (dp) { plan = dp.plan; detF = dp.f; detRows = dp.rows; detMap = dp.map; link = blueNileSearchUrl(i, plan, detailParams(dp.f)); }
        else { plan = linkPlan(NM, rows, i, est.low, est.high, 0.85, "GIA"); link = blueNileSearchUrl(i, plan); }
      } else if (freshLab(i)) {
        const rows = await loadLabRows(i.shape);
        plan = linkPlan(LM, rows, i, est.low, est.high, 0.6);
        link = blueNileSearchUrl(i, plan);
      } else {
        // outside the sizes/grades the fresh price model covers: the link is still planned on our real stones
        // (they span a wider size range than the model), so it never lands on an empty page
        const r = await checkedOutside(i, est.low, est.high);
        if (r) { plan = r; link = blueNileSearchUrl(i, plan); }
      }
      // Real stones from the same fresh listings the button searches, for every pick (the older list rarely has
      // sizes outside the price model). If none is near this size, the closest size we hold, and the card says so.
      {
        const isLab = i.origin === "lab", m = isLab ? LM : NM;
        if (m.curves[i.shape]) {
          const all = isLab ? await loadLabRows(i.shape) : await loadNatRows(i.shape);
          // with details: stones that match them too, when we have some near this size
          const rows = detRows && detRows.some((r) => Math.abs(Math.log(r[1] / i.carat)) < 0.1) ? detRows : all;
          const pick = (ct: number) => labMatches(m, rows, { shape: i.shape, carat: ct, color: i.color, clarity: i.clarity, lab: isLab ? "IGI" : "GIA", cut: isLab ? undefined : i.cut }, est.typical, 3)
            .map((x) => ({ id: String(x.id), carat: x.ct, color: x.color, clarity: x.clarity, price: x.price, date: m.newestPriceDate, url: labStoneUrl(x.id) }));
          let near = pick(i.carat);
          if (!near.length && rows.length) {
            // none this size in our data: list the closest size we do hold, and say so
            const closest = rows.reduce((b, r) => (Math.abs(Math.log(r[1] / i.carat)) < Math.abs(Math.log(b / i.carat)) ? r[1] : b), rows[0][1]);
            near = pick(closest);
            if (near.length) nearestOnly = true;
          }
          if (near.length) { matches = near; listFresh = true; }
        }
      }
      // the "same specs, other origin" box links to those stones too
      const o = { ...i, origin: (i.origin === "lab" ? "natural" : "lab") as Origin, cut: undefined };
      let otherLink = blueNileSearchUrl(o);
      if (freshNat(o)) otherLink = blueNileSearchUrl(o, linkPlan(NM, await loadNatRows(o.shape), o, other.low, other.high, 0.85, "GIA"));
      else if (freshLab(o)) otherLink = blueNileSearchUrl(o, linkPlan(LM, await loadLabRows(o.shape), o, other.low, other.high, 0.6));
      else { const r = await checkedOutside(o, other.low, other.high); if (r) otherLink = blueNileSearchUrl(o, r); }
      // each listed natural stone's details, when we hold them (only loaded once details are in use)
      const specs: Record<string, string> = {};
      if (i.det && i.origin === "natural") {
        const map = detMap ?? await loadDetailRows(i.shape);
        for (const x of matches) { const r = map.get(+x.id); if (r) specs[x.id] = `${FLUORS[r[1]]} fluor. · depth ${r[4]}% · table ${r[5]}%${hasRatio(i.shape) ? ` · ratio ${r[6].toFixed(2)}` : ""}`; }
      }
      if (on) setLive({ key: i, link, plan, matches, otherLink, fresh: listFresh, nearestOnly, detF, specs });
    })();
    return () => { on = false; };
  }, [i, est, other]);
  const ready = live && live.key === i ? live : null;
  const link = ready ? ready.link : blueNileSearchUrl(i);
  const plan = ready ? ready.plan : null;
  const otherLink = ready ? ready.otherLink : blueNileSearchUrl({ ...i, origin: i.origin === "lab" ? "natural" : "lab", cut: undefined });

  const shapeLabel = (s: string) => SHAPES.find((x) => x.key === s)?.label ?? (s === "cushion-brilliant" ? "Cushion brilliant" : s);
  // on the cushion page the two cushion types are named in full; the result link opens every cushion (the site has one cushion filter)
  const headLabel = (s: string) => (fixedShape === "cushion" && s === "cushion" ? "Cushion modified" : shapeLabel(s));
  const linkShapeLabel = (s: string) => (s === "cushion-brilliant" ? "cushion" : shapeLabel(s).toLowerCase());
  const xtra = useMemo(() => {
    const colorRows = COLORS.map((c) => ({ key: c, price: priceAny({ ...i, color: c }).typical }));
    const clarityRows = CLARITIES.map((c) => ({ key: c, price: priceAny({ ...i, clarity: c }).typical }));
    const step = [0.5, 0.75, 1, 1.5, 2, 3, 4, 5].find((t) => i.carat >= t && i.carat < t * 1.08);
    const underRaw = step ? (() => {
      const alt = Math.round(step * 0.92 * 100) / 100, p = priceAny({ ...i, carat: alt }).typical;
      return { alt, p, save: est.typical - p, smaller: Math.round((1 - Math.cbrt(alt / i.carat)) * 1000) / 10 };
    })() : null;
    const under = underRaw && underRaw.save > 0 ? underRaw : null;
    return { colorRows, clarityRows, under };
  }, [i, est]);
  // Farzana's notes on the given details, only where the data shows a clear price effect
  const detailTips = (() => {
    const t: string[] = [], p = effect?.parts, pc = (v: number) => Math.round(Math.abs(v) * 100);
    if (!p || !i.det) return t;
    const sh = (i.shape === "cushion-brilliant" ? "cushion" : shapeLabel(i.shape)).toLowerCase();
    if (i.det.fluor && i.det.fluor !== "None" && p.fluor != null && p.fluor <= -0.03)
      t.push(`${i.det.fluor} fluorescence takes about ${pc(p.fluor)}% off here. Most look the same in daylight, but check the video for haze.`);
    if (i.det.fluor === "None" && p.fluor != null && p.fluor >= 0.02)
      t.push(`No fluorescence adds about ${pc(p.fluor)}% here. Faint fluorescence costs a little less and looks the same.`);
    if (p.depth != null && p.depth <= -0.04) t.push(`This depth prices about ${pc(p.depth)}% below typical. A deep ${sh} looks smaller face-up for its weight.`);
    if (p.ratio != null && Math.abs(p.ratio) >= 0.04) t.push(`This ratio moves the price about ${pc(p.ratio)}%. ${p.ratio > 0 ? `Longer ${sh}s sell for more right now.` : `Squarer ${sh}s sell for less right now.`}`);
    return t;
  })();
  const resale = i.origin === "natural"
    ? { text: `${fmt(est.typical * NATURAL.likelyLow)}–${fmt(est.typical * NATURAL.likelyHigh)}`, note: "Most diamonds resell for 30% to 50% of retail, per published resale data." }
    : { text: `~${fmt(est.typical * LAB.roughShare)} or less`, note: "Lab diamonds often lose up to 90% of what you paid, and many shops won't take them." };

  const q = parseFloat(quote.replace(/[^0-9.]/g, ""));
  const verdict = !(q > 0) ? null
    : q < est.low * 0.9 ? { tag: "Unusually low", color: "#a05a00", text: "Below most diamonds like this. Check the grading report and the exact specs before you pay." }
    : q <= est.typical ? { tag: "Good price", color: "#2e7d32", text: `At or below the middle price for these specs (${fmt(est.typical)}).` }
    : q <= est.high * 1.1 ? { tag: "Fair, but you can do better", color: "#a05a00", text: `Above the middle of ${fmt(est.typical)}. Similar stones sell for ${fmt(est.low)}–${fmt(est.high)}.` }
    : q <= est.high * 2 ? { tag: "High", color: "#b3261e", text: `Well above the ${fmt(est.low)}–${fmt(est.high)} range for these specs. Ask what justifies it, or compare the stones below.` }
    : { tag: "Very high", color: "#b3261e", text: "More than twice what similar diamonds sell for online. Check whether the quote includes a setting." };

  async function copyLink() {
    try { await navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* ignore */ }
  }

  // What the button opens, exactly (the plan may widen the size or grades so the page is never empty).
  const linkNote = (() => {
    const p = plan, cutName = p ? p.cut : i.cut;
    const from = p ? p.caratFrom : Math.max(0.2, i.carat * 0.95).toFixed(2), to = p ? p.caratTo : (i.carat * 1.05).toFixed(2);
    const f = ready?.detF;
    const asked = i.det ? GROUPS.filter((g) => i.det![g] !== undefined) : [];
    const used = f ? GROUPS.filter((g) => f[g] !== undefined) : [];
    const left = asked.filter((g) => !used.includes(g));
    const names: Record<Group, string> = { fluor: "fluorescence", polish: "polish", sym: "symmetry", depth: "depth", table: "table", ratio: "ratio" };
    const skip = ready && left.length ? ` We found no stones with your ${andList(left.map((g) => names[g]))} near this size, so the link leaves ${left.length > 1 ? "those" : "that"} out.` : "";
    return `Opens ${linkShapeLabel(i.shape)} ${i.origin === "lab" ? "lab diamonds" : "diamonds"} from ${from} to ${to} ct, ${p ? p.color : i.color} or better, ${p ? p.clarity : i.clarity} or better${cutName ? `, ${cutName} cut or better` : ""}${f ? used.map((g) => `, ${FILTER_TEXT[g](f)}`).join("") : ""}${p?.win ? `, ${fmt(p.win.from)}–${fmt(p.win.to)}` : ""}.${skip}`;
  })();

  const label: React.CSSProperties = { display: "block", fontFamily: "var(--body)", fontSize: "0.68rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.14em", color: "#888", marginBottom: "0.85rem" };
  const card: React.CSSProperties = { background: "#fff", border: "1px solid #ebe7df", padding: "1.5rem" };
  const smallCap: React.CSSProperties = { fontSize: "0.66rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#999", marginBottom: "0.6rem" };
  let n = 0; const num = () => ++n; // step numbers follow the steps actually shown
  const stickyPanel = useStickyIfFits("dc-price-panel"); // the price stays in view while you change the inputs

  return (
    <div id="calculator" className="dcu" style={{ maxWidth: "1180px", margin: "0 auto", padding: "3rem 1.25rem 4rem", fontFamily: "var(--body)" }}>
      <div className="dc-grid" style={{ display: "grid", gap: "2rem", alignItems: "stretch" }}>

        {/* ───────── Inputs ───────── */}
        <div id="dc-inputs" style={{ ...card, padding: "1.75rem" }}>
          <span style={label}>{num()}. Origin</span>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gap: "6px" }}>
            {(["natural", "lab"] as const).map((o) => (
              <button key={o} type="button" aria-pressed={origin === o} onClick={() => setOrigin(o)} className="dcu-btn" style={{ padding: "10px 0" }}>
                {o === "natural" ? "Natural" : "Lab-grown"}
              </button>
            ))}
          </div>

          {fixedShape === "cushion" && (<>
            <span style={{ ...label, marginTop: "1.35rem" }}>{num()}. Cushion type</span>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gap: "6px" }}>
              {CUSHION_TYPES.map((t) => (
                <button key={t.key} type="button" aria-pressed={shape === t.key} onClick={() => setShape(t.key)} className="dcu-btn" style={{ padding: "10px 0" }}>{t.label}</button>
              ))}
            </div>
            <p className="dcu-help">{cushionHelp}</p>
          </>)}

          {!fixedShape && (<>
            <span style={{ ...label, marginTop: "1.35rem" }}>{num()}. Shape</span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {SHAPES.map((s) => (
                <button key={s.key} type="button" aria-pressed={shape === s.key} onClick={() => setShape(s.key)} className="dcu-btn">{s.label}</button>
              ))}
            </div>
          </>)}

          <span style={{ ...label, marginTop: "1.35rem" }}>{num()}. Carat weight</span>
          <div style={{ background: "#fafaf8", border: "1px solid #eee", padding: "1rem 1.25rem" }}>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: "6px" }}>
              <input type="number" min={MIN_CT} max={MAX_CT} step="0.01" value={caratText} aria-label="Carat weight (type a value)"
                onChange={(e) => { setCaratText(e.target.value); const v = parseFloat(e.target.value); if (v > 0) setCarat(Math.min(MAX_CT, Math.max(MIN_CT, Math.round(v * 100) / 100))); }}
                onBlur={() => setCaratText(carat.toFixed(2))}
                style={{ width: "5ch", fontFamily: "var(--heading)", fontSize: "2.4rem", fontWeight: 300, color: "#111", border: "none", borderBottom: "1px solid #ddd", background: "transparent", textAlign: "right" }} />
              <span style={{ fontFamily: "var(--heading)", fontSize: "2.4rem", fontWeight: 300, color: "#111" }}>ct</span>
            </div>
            <input type="range" min={MIN_CT} max={MAX_CT} step="0.01" value={carat} aria-label="Carat weight" onChange={(e) => setCt(parseFloat(e.target.value))}
              style={{ width: "100%", accentColor: "#141414", cursor: "pointer", marginTop: "0.5rem", height: "28px" }} />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.68rem", color: "#999" }}><span>{MIN_CT.toFixed(2)} ct</span><span>{MAX_CT.toFixed(2)} ct</span></div>
            <div className="dcu-presets" role="group" aria-label="Popular sizes">
              {[0.5, 1, 1.5, 2, 3].map((v) => <button key={v} type="button" aria-pressed={carat === v} onClick={() => setCt(v)}>{v} ct</button>)}
            </div>
          </div>

          <span style={{ ...label, marginTop: "1.35rem" }}>{num()}. Color</span>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(8, minmax(0,1fr))", gap: "4px" }}>
            {COLORS.map((c) => (
              <button key={c} type="button" aria-pressed={color === c} onClick={() => setColor(c)} className="dcu-btn" style={{ padding: "10px 0" }}>{c}</button>
            ))}
          </div>
          <p className="dcu-help">{color}: {COLOR_HELP[color]}</p>

          <span style={{ ...label, marginTop: "1.35rem" }}>{num()}. Clarity</span>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0,1fr))", gap: "6px" }}>
            {CLARITIES.map((c) => (
              <button key={c} type="button" aria-pressed={clarity === c} onClick={() => setClarity(c)} className="dcu-btn" style={{ padding: "10px 0" }}>{c}</button>
            ))}
          </div>
          <p className="dcu-help">{clarity}: {CLARITY_HELP[clarity]}{STEP_CUTS.includes(shape) && ["SI1", "SI2"].includes(clarity) ? " We'd stay at VS1 or better here." : ""}</p>

          {showCut && (<>
            <span style={{ ...label, marginTop: "1.35rem" }}>{num()}. Cut</span>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0,1fr))", gap: "6px" }}>
              {cutChoices(shape).map((c) => (
                <button key={c.key} type="button" aria-pressed={(cutOk ? cut : "") === c.key} onClick={() => setCut(c.key)} className="dcu-btn" style={{ padding: "10px 0", whiteSpace: "nowrap", fontSize: "clamp(0.72rem, 3.2vw, 0.8rem)" }}>{c.label}</button>
              ))}
            </div>
            <p style={{ fontSize: "0.7rem", color: "#999", lineHeight: 1.5, marginTop: "0.6rem", marginBottom: 0 }}>
              {STEP_CUTS.includes(shape) ? "A step cut can\u2019t hide a poor cut." : shape === "round" ? "Cut decides how much a round sparkles." : "A better cut means more sparkle and less bow-tie."}
              {(topCutPremium(shape)?.pct ?? 0) > 0 ? ` ${topCut(shape)} costs about ${topCutPremium(shape)!.pct}% more than ${topCutPremium(shape)!.vs}.` : ""}{" \u201cAny\u201d prices the usual mix."}
            </p>
          </>)}

          {origin === "natural" && (
            <MoreDetails shape={shape} shapeName={shape === "cushion-brilliant" ? "Cushion brilliant" : shapeLabel(shape)} text={detText} setText={setDetText}
              open={moreOpen} setOpen={setMoreOpen} model={dm} effect={effect} />
          )}

          <p style={{ fontSize: "0.7rem", color: "#999", lineHeight: 1.5, marginTop: "1.1rem", marginBottom: 0 }}>
            {fixedShape
              ? <>Built on {(i.origin === "lab" ? LM : NM).counts[i.shape]?.toLocaleString("en-US")} real {i.origin === "lab" ? "lab-grown" : "natural"} {i.shape === fixedShape && fixedShape !== "cushion" ? `${shapeLabel(fixedShape).toLowerCase()} cut` : headLabel(i.shape).toLowerCase()} diamonds, prices checked {monthYear((i.origin === "lab" ? LM : NM).newestPriceDate)}.</>
              : <>Built on real {i.origin === "lab" ? "lab-grown" : "natural"} diamond listings, prices checked {monthYear((i.origin === "lab" ? LM : NM).newestPriceDate)}.</>}
          </p>
        </div>

        {/* ───────── Result ───────── */}
        <div id="calc-result">
          <div id="dc-price-panel" style={{ background: "#141414", color: "#fff", padding: "2rem 1.75rem", ...stickyPanel }}>
            <p style={{ fontSize: "0.68rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "0.5rem" }}>
              {i.carat.toFixed(2)} ct {headLabel(i.shape)} · {i.color}-{i.clarity}{i.cut ? ` · ${i.cut} cut` : ""}{i.det ? ` · ${Object.keys(i.det).length} detail${Object.keys(i.det).length > 1 ? "s" : ""}` : ""} · {i.origin === "lab" ? "Lab-grown" : "Natural"}
            </p>
            <p aria-live="polite" aria-atomic="true" style={{ fontFamily: "var(--heading)", fontSize: "clamp(2.8rem, 7vw, 4.4rem)", fontWeight: 300, lineHeight: 1, margin: "0.25rem 0 0.75rem" }}>{fmt(est.typical)}</p>
            <p style={{ fontSize: "0.92rem", color: "rgba(255,255,255,0.7)", marginBottom: "0.5rem" }}>
              About {fmt(est.typical / i.carat)} per carat. {fmt(est.low) === fmt(est.high)
                ? <>Most diamonds like this sell for about {fmt(est.typical)}.</>
                : <>Most diamonds like this sell for {fmt(est.low)}–{fmt(est.high)}.</>}
            </p>
            {effect && <p style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.7)", marginBottom: "0.35rem" }}>Your details: {vs(Math.exp(effect.ln) - 1, "a typical stone with these 4Cs").replace(/^About/, "about")}.</p>}
            <p style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.5)", marginBottom: 0 }}>Loose stone only, no setting.</p>
            <PriceMeter low={est.low} mid={est.typical} high={est.high} quote={q > 0 ? q : undefined} />

            <a href={link} target="_blank" rel="sponsored noopener noreferrer" className="dcu-cta">
              See Matching {i.origin === "lab" ? "Lab " : ""}{fixedShape ? `${shapeLabel(fixedShape)} Cut ` : ""}Diamonds →
            </a>
            <p style={{ fontSize: "0.74rem", color: "rgba(255,255,255,0.55)", textAlign: "center", marginTop: "8px", marginBottom: 0 }}>
              {linkNote} Affiliate link. No extra cost to you.
            </p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", fontSize: "0.72rem", marginTop: "1.25rem" }}>
              <span style={{ border: "1px solid #444", padding: "4px 10px" }}>Confidence: <strong>{CONF[est.confidence].label}</strong></span>
              <button type="button" onClick={copyLink} style={{ border: "1px solid #444", padding: "4px 10px", background: "transparent", color: "#fff", cursor: "pointer", fontSize: "0.72rem" }}>
                {copied ? "Link copied ✓" : "Copy link to this result"}
              </button>
            </div>
            <p style={{ fontSize: "0.72rem", color: "rgba(255,255,255,0.45)", marginTop: "0.75rem", marginBottom: 0 }}>{CONF[est.confidence].note} About 8 in 10 real listings land inside the range in our tests.</p>
          </div>
        </div>
      </div>

      {/* ───────── Details: full width under the calculator ───────── */}
      <div style={{ display: "grid", gap: "1.25rem", marginTop: "2rem" }}>
          <div style={card}>
            <p style={smallCap}>Real diamonds near your pick</p>
            {!ready && <p style={{ fontSize: "0.85rem", color: "#999", margin: 0 }}>Loading real diamonds…</p>}
            {ready && ready.matches.length === 0 && <p style={{ fontSize: "0.85rem", color: "#999", margin: 0 }}>No close match in our recent checks. The button above shows every stone that fits.</p>}
            {ready && ready.nearestOnly && ready.matches.length > 0 && <p style={{ fontSize: "0.8rem", color: "#777", margin: "0 0 0.6rem" }}>We have none this size in our data, so these are the closest sizes we found.</p>}
            {ready && ready.matches.length > 0 && (
              <div style={{ display: "grid", gap: "8px" }}>
                {ready.matches.map((m) => (
                  <a key={m.id} href={m.url} target="_blank" rel="sponsored noopener noreferrer"
                    style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", padding: "10px 12px", border: "1px solid #eee", textDecoration: "none", color: "#222" }}>
                    <span style={{ fontSize: "0.86rem" }}>{m.carat.toFixed(2)} ct {headLabel(i.shape)} · {m.color}-{m.clarity}
                      {ready.specs[m.id] && <span style={{ display: "block", fontSize: "0.72rem", color: "#888", marginTop: "2px" }}>{ready.specs[m.id]}</span>}</span>
                    <span style={{ fontSize: "0.9rem", fontWeight: 700, whiteSpace: "nowrap" }}>{fmt(m.price)} →</span>
                  </a>
                ))}
              </div>
            )}
            <p style={{ fontSize: "0.7rem", color: "#aaa", marginTop: "0.6rem", marginBottom: 0 }}>{!ready || ready.fresh ? `Prices checked ${monthYear((i.origin === "lab" ? LM : NM).newestPriceDate)}.` : "From earlier price checks."} Prices change often, so check the live page.</p>
          </div>

          <div className="dc-two" style={{ display: "grid", gap: "1.25rem" }}>
            <div style={card}>
              <p style={smallCap}>Same specs, {i.origin === "lab" ? "natural" : "lab-grown"} diamond</p>
              <p style={{ fontFamily: "var(--heading)", fontSize: "2rem", fontWeight: 300, margin: "0 0 0.25rem" }}><a href={otherLink} target="_blank" rel="sponsored noopener noreferrer" style={{ color: "#111", textDecoration: "none" }}>{fmt(other.typical)}</a></p>
              <p style={{ fontSize: "0.85rem", color: "#444", margin: 0 }}>
                {i.origin === "lab"
                  ? <>Your lab diamond costs <strong>{Math.round((est.typical / other.typical) * 100)}%</strong> of that, so you save about {fmt(other.typical - est.typical)}.</>
                  : <>That&apos;s <strong>{Math.round((1 - other.typical / est.typical) * 100)}%</strong> less than natural, about {fmt(est.typical - other.typical)} saved.</>}
              </p>
              <a href={otherLink} target="_blank" rel="sponsored noopener noreferrer" style={{ display: "inline-block", marginTop: "0.75rem", fontSize: "0.85rem", fontWeight: 700, color: "#141414" }}>
                See {i.origin === "lab" ? "natural" : "lab-grown"} {fixedShape ? `${shapeLabel(fixedShape).toLowerCase()} cut` : shapeLabel(i.shape).toLowerCase()} diamonds →
              </a>
            </div>
            <div style={card}>
              <p style={smallCap}>If you sell it later</p>
              <p style={{ fontFamily: "var(--heading)", fontSize: "2rem", fontWeight: 300, margin: "0 0 0.25rem", color: "#111" }}>{resale.text}</p>
              <p style={{ fontSize: "0.85rem", color: "#444", margin: 0 }}>{resale.note}</p>
              <p style={{ fontSize: "0.7rem", color: "#999", lineHeight: 1.5, marginTop: "0.5rem", marginBottom: 0 }}>Sources in our <Link href="/diamond-resale-value-calculator" style={{ color: "#777" }}>resale calculator</Link>.</p>
            </div>
          </div>

          <div style={card}>
            <p style={smallCap}>Got a price quote? Check it</p>
            <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.85rem", color: "#333", flexWrap: "wrap" }}>
              <span>Price you were quoted (loose stone)</span>
              <span style={{ display: "flex", alignItems: "center", border: "1px solid #ddd", padding: "6px 10px", flex: 1, maxWidth: "200px" }}>
                <span style={{ color: "#999" }}>$</span>
                <input inputMode="decimal" value={quote} onChange={(e) => setQuote(e.target.value)} placeholder="e.g. 3000" aria-label="Price you were quoted, in dollars"
                  style={{ border: "none", outline: "none", width: "100%", fontSize: "0.95rem", marginLeft: "4px", background: "transparent" }} />
              </span>
            </label>
            {verdict && <p style={{ fontSize: "0.88rem", color: "#333", lineHeight: 1.6, marginTop: "0.75rem", marginBottom: 0 }}><strong style={{ color: verdict.color }}>{verdict.tag}.</strong> {verdict.text}</p>}
            <p style={{ fontSize: "0.7rem", color: "#999", lineHeight: 1.5, marginTop: "0.6rem", marginBottom: 0 }}>Set the details on the left to match the stone first.</p>
          </div>

          {xtra.under && (
            <div style={card}>
              <p style={smallCap}>Just under the round number</p>
              <p style={{ fontSize: "0.9rem", color: "#333", lineHeight: 1.6, margin: 0 }}>
                A <strong>{xtra.under.alt.toFixed(2)} ct</strong> with the same grades costs about <strong>{fmt(xtra.under.p)}</strong>. That&apos;s <strong>{fmt(xtra.under.save)}</strong> less, for a stone only about {xtra.under.smaller}% smaller across.
              </p>
            </div>
          )}

          <div className="dc-two" style={{ display: "grid", gap: "1.25rem" }}>
            {([["Same size and clarity, every color", xtra.colorRows, i.color, " color"], ["Same size and color, every clarity", xtra.clarityRows, i.clarity, ""]] as const).map(([title, rows, cur, suffix]) => (
              <div key={title} style={card}>
                <p style={smallCap}>{title}</p>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.key} style={{ borderBottom: "1px solid #f0f0f0", fontWeight: r.key === cur ? 700 : 400 }}>
                        <td style={{ padding: "7px 0" }}>{r.key}{suffix}{r.key === cur ? " (yours)" : ""}</td>
                        <td style={{ padding: "7px 0", textAlign: "right" }}>{fmt(r.price)}</td>
                        <td style={{ padding: "7px 0 7px 10px", textAlign: "right", color: "#999", fontSize: "0.75rem", whiteSpace: "nowrap" }}>{r.key === cur ? "" : Math.round(r.price) === Math.round(est.typical) ? "same" : `${r.price > est.typical ? "+" : "−"}${fmt(Math.abs(r.price - est.typical))}`}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>

          <div style={card}>
            <p style={smallCap}>Farzana&apos;s notes for this diamond</p>
            <ul style={{ fontSize: "0.88rem", color: "#333", lineHeight: 1.65, paddingLeft: "1.1rem", margin: 0 }}>
              {[...buyingTips(i), ...detailTips].map((t) => <li key={t} style={{ marginBottom: "0.35rem" }}>{t}</li>)}
            </ul>
          </div>
      </div>

      <StickyPriceBar watchId="dc-price-panel" price={est.typical} sub={`${i.carat.toFixed(2)} ct ${i.color}-${i.clarity}, typical price`} href={link} label="See diamonds" />
      <style>{CALC_CSS}</style>
      <style>{`
        .dc-grid { grid-template-columns: 1fr; }
        .dc-two { grid-template-columns: 1fr; }
        @media (min-width: 960px) {
          .dc-grid { grid-template-columns: minmax(330px, 400px) 1fr; }
          .dc-two { grid-template-columns: 1fr 1fr; }
        }
      `}</style>
    </div>
  );
}
