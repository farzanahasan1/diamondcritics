// True-size view for the Engagement Ring Cost Calculator: a left hand seen from above, with the ring on the ring
// finger. Everything is drawn in millimeters, so the stone, the band and the finger keep their real proportions:
// the finger is as wide as the chosen ring size, the stone as long and wide as its carat weight and shape.
// The stone is drawn with its real facet pattern (brilliant or step cut) and the setting style (prongs, halo,
// side stones, pavé, milgrain) in the chosen metal.
import { stoneMM, fingerMM, type Family } from "@/lib/ringCost";

// ── outlines ──
type Pt = [number, number];
/** Outline of a stone shape centered on 0,0 (w = width, h = length), as points. */
export function outlinePts(shape: string, w: number, h: number, n = 120): Pt[] {
  const a = w / 2, b = h / 2, pts: Pt[] = [];
  const oct = (c: number): Pt[] => [[-a + c, -b], [a - c, -b], [a, -b + c], [a, b - c], [a - c, b], [-a + c, b], [-a, b - c], [-a, -b + c]];
  const bez = (p0: Pt, p1: Pt, p2: Pt, p3: Pt, k: number) => { for (let i = 0; i < k; i++) { const t = i / k, u = 1 - t; pts.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]); } };
  switch (shape) {
    case "round": case "oval": for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2 - Math.PI / 2; pts.push([a * Math.cos(t), b * Math.sin(t)]); } return pts;
    case "cushion": for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2 - Math.PI / 2, c = Math.cos(t), s = Math.sin(t), p = 3.4; pts.push([a * Math.sign(c) * Math.abs(c) ** (2 / p), b * Math.sign(s) * Math.abs(s) ** (2 / p)]); } return pts;
    case "princess": return oct(Math.min(w, h) * 0.03);
    case "radiant": return oct(Math.min(w, h) * 0.14);
    case "emerald": return oct(Math.min(w, h) * 0.2);
    case "asscher": return oct(Math.min(w, h) * 0.28);
    case "marquise": { const k = n / 2; for (let i = 0; i < k; i++) { const t = i / k, u = 1 - t; pts.push([2 * u * t * w, -b * u * u + b * t * t]); } for (let i = 0; i < k; i++) { const t = i / k, u = 1 - t; pts.push([-2 * u * t * w, b * u * u - b * t * t]); } return pts; }
    case "pear": { const c = (2 / 3) * w * 1.02; bez([0, -b], [c, -h * 0.12], [c, b], [0, b], n / 2); bez([0, b], [-c, b], [-c, -h * 0.12], [0, -b], n / 2); return pts; }
    case "heart": bez([0, b], [-w * 0.78, h * 0.02], [-w * 0.62, -h * 0.62], [0, -h * 0.24], n / 2); bez([0, -h * 0.24], [w * 0.62, -h * 0.62], [w * 0.78, h * 0.02], [0, b], n / 2); return pts;
    default: return outlinePts("round", w, h, n);
  }
}
const toPath = (p: Pt[]) => "M" + p.map(([x, y]) => `${x.toFixed(3)} ${y.toFixed(3)}`).join("L") + "Z";
/** Outline as an SVG path (used by the small stone icons too). */
export const shapePath = (shape: string, w: number, h: number) => toPath(outlinePts(shape, w, h, 72));
/** Where a ray from (cx, cy) at angle t leaves the outline. */
function hit(poly: Pt[], cx: number, cy: number, t: number): Pt {
  const dx = Math.cos(t), dy = Math.sin(t);
  let best = 0;
  for (let i = 0; i < poly.length; i++) {
    const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % poly.length];
    const ex = x2 - x1, ey = y2 - y1, den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-12) continue;
    const s = ((x1 - cx) * ey - (y1 - cy) * ex) / den, u = ((x1 - cx) * dy - (y1 - cy) * dx) / den;
    if (s > 0 && u >= 0 && u <= 1 && (best === 0 || s < best)) best = s;
  }
  return [cx + dx * best, cy + dy * best];
}

// ── colors ──
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => "#" + hex(a).map((v, i) => Math.round(v * (1 - t) + hex(b)[i] * t).toString(16).padStart(2, "0")).join("");
/** [light, dark] base colors of a stone */
export function stoneTint(family: Family, color: string, intensity: string): [string, string] {
  const base: Record<string, [string, string]> = {
    diamond: ["#ffffff", "#9aa7b6"],
    pink: ["#ffd3e2", "#e0608f"], yellow: ["#fff1a8", "#e0ab10"], blue: ["#cfe4ff", "#3f80d0"], green: ["#d3f3df", "#2f9a5e"], purple: ["#e6dbff", "#7d5bc2"],
    orange: ["#ffe0bd", "#e57b22"], red: ["#ffb8c0", "#b8203a"], brown: ["#ecd2bb", "#80522f"], gray: ["#eef0f2", "#7f868e"],
    "s-blue": ["#6f9bf2", "#0f2770"], "s-pink": ["#ffb3d1", "#b8326f"], "s-yellow": ["#ffe27a", "#c98f05"], "s-green": ["#7fd0a8", "#155c3f"],
    ruby: ["#ff7385", "#7a0618"], emerald: ["#63d6a0", "#07502f"],
  };
  const key = family === "natural" || family === "lab" ? "diamond" : family === "colored" ? color : family === "sapphire" ? `s-${color}` : family;
  const [a, b] = base[key] ?? base.diamond;
  if (family !== "colored" || intensity === "Fancy Vivid") return [a, b];
  const t = intensity === "Fancy" ? 0.4 : 0.18; // paler for Fancy, a little paler for Intense
  return [mix(a, "#ffffff", t), mix(b, "#ffffff", t)];
}
/** facet color: v = 0 (dark) … 1 (bright) */
const shade = (light: string, dark: string, v: number, diamond: boolean) => {
  if (diamond) {
    // a well-cut diamond is mostly bright, with a few crisp dark arrows
    const u = v < 0.3 ? v / 0.3 * 0.35 : 0.35 + (v - 0.3) / 0.7 * 0.65;
    return u < 0.35 ? mix("#2b3440", "#9fb0c2", u / 0.35) : mix("#c9d5e2", "#ffffff", (u - 0.35) / 0.65);
  }
  const deep = mix(dark, "#000000", 0.45);
  return v < 0.5 ? mix(deep, dark, v * 2) : mix(dark, mix(light, "#ffffff", 0.35), (v - 0.5) * 2);
};

export const METAL_TINT: { hi: string; mid: string; lo: string }[] = [
  { hi: "#ffffff", mid: "#d9dde2", lo: "#8f98a3" }, // 14K white
  { hi: "#fff6d6", mid: "#f0cf78", lo: "#c08f2e" }, // 14K yellow
  { hi: "#fff0e8", mid: "#e9b39f", lo: "#a8644d" }, // 14K rose
  { hi: "#ffffff", mid: "#d3d8dd", lo: "#7f8892" }, // platinum
  { hi: "#ffffff", mid: "#d9dde2", lo: "#8f98a3" }, // 18K white
  { hi: "#fff0b8", mid: "#e2b552", lo: "#9a6a12" }, // 18K yellow
];
export const SKIN: { key: string; label: string; base: string; light: string; shade: string; nail: string }[] = [
  { key: "fair", label: "Fair", base: "#f3d2bd", light: "#fbe6d9", shade: "#d9a98e", nail: "#f6d9d0" },
  { key: "medium", label: "Medium", base: "#e2b08c", light: "#f0c9aa", shade: "#bf8762", nail: "#eccbbd" },
  { key: "tan", label: "Tan", base: "#c58a5f", light: "#d9a37a", shade: "#9a6440", nail: "#ddb3a0" },
  { key: "deep", label: "Deep", base: "#8a5638", light: "#a66c4a", shade: "#5e3622", nail: "#c4927f" },
];

// facet brightness patterns (8 sectors), chosen to look like a well-cut stone's light and dark arrows
const KITE = [0.96, 0.34, 0.82, 0.22, 0.9, 0.42, 0.76, 0.28];
const STAR = [0.3, 0.88, 0.46, 0.98, 0.24, 0.8, 0.38, 0.92];
const UGA = [0.18, 0.72, 0.3, 0.86, 0.12, 0.66, 0.26, 0.8];
const UGB = [0.84, 0.2, 0.7, 0.32, 0.9, 0.16, 0.62, 0.36];

/** One stone drawn with its facets, centered on 0,0. */
export function Gem({ shape, w, h, light, dark, diamond, uid }: { shape: string; w: number; h: number; light: string; dark: string; diamond: boolean; uid: string }) {
  const poly = outlinePts(shape, w, h);
  // center of the facet pattern: pears and hearts are centered toward their round end
  const cy = shape === "pear" ? h * 0.1 : shape === "heart" ? h * 0.05 : 0;
  const P = (t: number, r: number): Pt => { const [x, y] = hit(poly, 0, cy, t); return [x * r, cy + (y - cy) * r]; };
  const step = shape === "emerald" || shape === "asscher";
  const facets: { d: string; v: number }[] = [];
  if (step) {
    // step cut: rows of long facets parallel to the outline, lighter toward the top-left
    const V = poly; // 8 corners
    const rows = [1, 0.84, 0.69, 0.55];
    const side = [0.82, 0.62, 0.3, 0.5, 0.16, 0.42, 0.7, 0.9];
    for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < V.length; i++) {
      const a = V[i], b = V[(i + 1) % V.length], k1 = rows[r], k2 = rows[r + 1];
      facets.push({ d: toPath([[a[0] * k1, a[1] * k1], [b[0] * k1, b[1] * k1], [b[0] * k2, b[1] * k2], [a[0] * k2, a[1] * k2]]), v: Math.min(1, Math.max(0, side[i] + (r % 2 ? -0.18 : 0.06))) });
    }
    facets.push({ d: toPath(V.map(([x, y]) => [x * 0.55, y * 0.55] as Pt)), v: 0.62 });
  } else {
    // brilliant: table, 8 stars, 8 kites, 16 upper girdle facets
    const N = 8, a = (k: number) => (k * Math.PI * 2) / N + Math.PI / N - Math.PI / 2, bAng = (k: number) => (k * Math.PI * 2) / N - Math.PI / 2;
    const T = (k: number) => P(a(k), 0.52), S = (k: number) => P(bAng(k), 0.74), G = (t: number) => P(t, 1);
    for (let k = 0; k < N; k++) {
      facets.push({ d: toPath([T(k - 1), S(k), T(k)]), v: STAR[k] });
      facets.push({ d: toPath([T(k), S(k), G(a(k)), S(k + 1)]), v: KITE[k] });
      facets.push({ d: toPath([S(k), G(a(k - 1)), G(bAng(k))]), v: UGA[k] });
      facets.push({ d: toPath([S(k), G(bAng(k)), G(a(k))]), v: UGB[k] });
    }
    facets.push({ d: toPath(Array.from({ length: N }, (_, k) => T(k))), v: 0.66 });
  }
  const outline = toPath(poly);
  return (
    <g>
      <defs>
        <clipPath id={`${uid}-clip`}><path d={outline} /></clipPath>
        <radialGradient id={`${uid}-glow`} cx="0.35" cy="0.28" r="0.75"><stop offset="0" stopColor="#fff" stopOpacity="0.55" /><stop offset="0.55" stopColor="#fff" stopOpacity="0" /></radialGradient>
      </defs>
      <path d={outline} fill={shade(light, dark, 0.5, diamond)} />
      <g clipPath={`url(#${uid}-clip)`}>
        {facets.map((f, i) => <path key={i} d={f.d} fill={shade(light, dark, f.v, diamond)} stroke={diamond ? "rgba(255,255,255,0.55)" : mix(light, "#ffffff", 0.3)} strokeOpacity={0.5} strokeWidth={0.035} strokeLinejoin="round" />)}
        <path d={outline} fill={`url(#${uid}-glow)`} />
      </g>
      <path d={outline} fill="none" stroke={diamond ? "#7d8794" : mix(dark, "#000", 0.3)} strokeWidth={0.07} />
      {diamond && [[0.24, -0.26, "#ffb14a"], [-0.3, 0.18, "#58c6ff"], [0.1, 0.34, "#ff6fae"], [-0.12, -0.36, "#8cff9b"]].map(([x, y, c], i) => (
        <path key={`f${i}`} transform={`translate(${(x as number) * w} ${cy + (y as number) * h}) scale(${Math.min(w, h) * 0.05})`} d="M0 -1 L0.25 0 L0 1 L-0.25 0 Z" fill={c as string} opacity={0.65} />
      ))}
      {/* glints */}
      {[[-0.18, -0.22, 0.5], [0.22, 0.12, 0.32], [-0.05, 0.3, 0.24]].map(([x, y, s], i) => (
        <path key={i} transform={`translate(${x * w} ${cy + y * h}) scale(${s * Math.min(w, h) * 0.12})`} d="M0 -1 L0.18 -0.18 L1 0 L0.18 0.18 L0 1 L-0.18 0.18 L-1 0 L-0.18 -0.18 Z" fill="#fff" opacity={diamond ? 0.95 : 0.7} />
      ))}
    </g>
  );
}

/** a small round diamond (halo, pavé, side stones) */
function Melee({ x, y, r, uid }: { x: number; y: number; r: number; uid: string }) {
  return <circle cx={x} cy={y} r={r} fill={`url(#${uid}-melee)`} stroke="#7d8794" strokeWidth={0.04} />;
}

type Props = { family: Family; shape: string; carat: number; color: string; intensity: string; style: number; metal: number; size: number; skin?: number; uid?: string };

export default function RingTrueSize({ family, shape, carat, color, intensity, style, metal, size, skin = 1, uid = "rts" }: Props) {
  const [len, wid] = stoneMM(family, shape, carat);
  const fw = fingerMM(size);
  const W = 64, H = 78, cx = W / 2, ringY = 50; // mm
  const S = SKIN[skin] ?? SKIN[1];
  const M = METAL_TINT[metal] ?? METAL_TINT[0];
  const [light, dark] = stoneTint(family, color, intensity);
  const diamond = family === "natural" || family === "lab";
  const band = style === 7 ? 4.2 : 2.0;
  const halo = style === 3, three = style === 4, pave = style === 1, side = style === 2, vintage = style === 5;

  // fingers: [center x, width, top y, tilt°]; left hand from above, so the pinky is on the left
  const pw = fw * 0.84, mw = fw * 1.07, gap = -0.9; // fingers touch, the ring finger sits on top
  const fingers: [number, number, number, number][] = [
    [cx - fw / 2 - gap - pw / 2, pw, 20, -5],
    [cx + fw / 2 + gap + mw / 2, mw, -4, 3],
    [cx, fw, 4, 0],
  ];
  /** a finger outline: tapers toward the tip and swells a little at each knuckle (widths in mm) */
  const fingerPath = (w: number, top: number) => {
    const prof = (y: number) => {
      const d = y - top; // mm from the tip
      const taper = 0.86 + 0.14 * Math.min(1, d / 40);
      const knuckle = (c: number, k: number) => k * Math.exp(-(((d - c) / 4.5) ** 2));
      return (w / 2) * (taper + knuckle(16, 0.035) + knuckle(34, 0.05) - knuckle(46, 0.02));
    };
    const r = prof(top + 6), L: Pt[] = [], R: Pt[] = [];
    for (let y = top + r; y <= H + 4; y += 0.8) { const x = prof(y), sway = Math.sin((y - top) / 18) * 0.15; L.push([-x + sway, y]); R.push([x + sway, y]); }
    const tip = `M ${L[0][0].toFixed(2)} ${L[0][1].toFixed(2)} A ${r} ${r * 1.08} 0 0 1 ${R[0][0].toFixed(2)} ${R[0][1].toFixed(2)}`;
    return tip + R.slice(1).map(([x, y]) => ` L ${x.toFixed(2)} ${y.toFixed(2)}`).join("") + [...L].reverse().map(([x, y]) => ` L ${x.toFixed(2)} ${y.toFixed(2)}`).join("") + " Z";
  };
  /** soft darker patches over the knuckles */
  const knuckles = (w: number, top: number) => [16, 34].map((c, i) => <ellipse key={i} cx={0} cy={top + c} rx={w * 0.36} ry={3.2} fill={S.shade} opacity={0.18} filter={`url(#${uid}-soft)`} />);
  const creases = (w: number, top: number) => [top + 15, top + 17, top + 31.5, top + 33.5, top + 35].map((y, i) => (
    <path key={i} d={`M ${-w * 0.3} ${y} q ${w * 0.3} ${i % 2 ? -0.7 : -1.1} ${w * 0.6} 0`} stroke={S.shade} strokeWidth={i < 2 ? 0.16 : 0.13} fill="none" opacity={0.55} strokeLinecap="round" />
  ));
  const nail = (w: number, top: number) => {
    const nw = w * 0.6, nt = top + 2.2, nb = top + 13;
    return <g>
      <path d={`M ${-nw / 2} ${nb} L ${-nw / 2} ${nt + nw / 2} A ${nw / 2} ${nw / 2 * 1.1} 0 0 1 ${nw / 2} ${nt + nw / 2} L ${nw / 2} ${nb} Q 0 ${nb + 1.4} ${-nw / 2} ${nb} Z`} fill={`url(#${uid}-nail)`} stroke={S.shade} strokeWidth={0.12} strokeOpacity={0.5} />
      <path d={`M ${-nw * 0.22} ${nt + 1.2} Q ${-nw * 0.3} ${nt + 5} ${-nw * 0.2} ${nb - 1.5}`} stroke="#fff" strokeWidth={0.5} strokeOpacity={0.5} fill="none" strokeLinecap="round" />
    </g>;
  };

  // the setting around the center stone
  const poly = outlinePts(shape, wid, len, 90);
  const prongAt = (): Pt[] => {
    if (["princess", "emerald", "asscher", "radiant"].includes(shape)) { const c = outlinePts(shape, wid, len); return [[1, 2], [3, 4], [5, 6], [7, 0]].map(([i, j]) => [(c[i][0] + c[j][0]) / 2, (c[i][1] + c[j][1]) / 2] as Pt); }
    if (shape === "pear") return [hit(poly, 0, 0, -Math.PI / 2), hit(poly, 0, len * 0.1, Math.PI * 0.25), hit(poly, 0, len * 0.1, Math.PI * 0.75)];
    if (shape === "marquise") return [hit(poly, 0, 0, -Math.PI / 2), hit(poly, 0, 0, Math.PI / 2), hit(poly, 0, 0, -0.12), hit(poly, 0, 0, Math.PI + 0.12)];
    if (shape === "heart") return [hit(poly, 0, 0, Math.PI / 2), hit(poly, 0, 0, -Math.PI * 0.18), hit(poly, 0, 0, -Math.PI * 0.82)];
    return [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4].map((t) => hit(poly, 0, 0, t));
  };
  const haloPts = (() => {
    if (!halo) return [] as Pt[];
    const o = outlinePts(shape, wid + 1.5, len + 1.5, 400), out: Pt[] = [];
    let acc = 0; for (let i = 0; i < o.length; i++) { const [x1, y1] = o[i], [x2, y2] = o[(i + 1) % o.length]; acc += Math.hypot(x2 - x1, y2 - y1); if (acc >= 0.95) { out.push(o[i]); acc = 0; } }
    return out;
  })();
  const sideD = Math.min(wid, len) * 0.62;
  const visible = (x: number) => Math.abs(x) < fw / 2 - 0.3;
  const bandStones = pave ? { r: 0.42, step: 1.0 } : side ? { r: 0.65, step: 1.5 } : null;
  const headHalfW = (halo ? wid / 2 + 1.5 : wid / 2) + (three ? sideD + 0.6 : 0);

  return (
    <svg viewBox={`${cx - 22} 27 44 44`} role="img" aria-label={`${carat.toFixed(2)} carat ${shape} stone, ${len.toFixed(1)} by ${wid.toFixed(1)} mm, on a size ${size} finger, drawn to scale`} style={{ width: "100%", height: "100%", display: "block" }}>
      <defs>
        <linearGradient id={`${uid}-skin`} x1="0" x2="1">
          <stop offset="0" stopColor={S.shade} /><stop offset="0.18" stopColor={S.base} /><stop offset="0.42" stopColor={S.light} /><stop offset="0.75" stopColor={S.base} /><stop offset="1" stopColor={S.shade} />
        </linearGradient>
        <linearGradient id={`${uid}-nail`} x1="0" x2="1"><stop offset="0" stopColor={mix(S.nail, S.shade, 0.25)} /><stop offset="0.45" stopColor={mix(S.nail, "#ffffff", 0.35)} /><stop offset="1" stopColor={mix(S.nail, S.shade, 0.3)} /></linearGradient>
        <linearGradient id={`${uid}-band`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={M.lo} /><stop offset="0.3" stopColor={M.hi} /><stop offset="0.55" stopColor={M.mid} /><stop offset="1" stopColor={M.lo} /></linearGradient>
        <linearGradient id={`${uid}-wrap`} x1="0" x2="1"><stop offset="0" stopColor="#000" stopOpacity="0.45" /><stop offset="0.16" stopColor="#000" stopOpacity="0" /><stop offset="0.84" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.45" /></linearGradient>
        <radialGradient id={`${uid}-metal`} cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor={M.hi} /><stop offset="0.5" stopColor={M.mid} /><stop offset="1" stopColor={M.lo} /></radialGradient>
        <radialGradient id={`${uid}-melee`} cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#ffffff" /><stop offset="0.45" stopColor="#dfe6ee" /><stop offset="0.8" stopColor="#7d8b9b" /><stop offset="1" stopColor="#3c4652" /></radialGradient>
        <filter id={`${uid}-soft`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="0.9" /></filter>
        <filter id={`${uid}-drop`} x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0.25" dy="0.6" stdDeviation="0.45" floodColor="#000" floodOpacity="0.35" /></filter>
        <clipPath id={`${uid}-finger`}><path d={fingerPath(fw, 4)} transform={`translate(${cx} 0)`} /></clipPath>
      </defs>

      {/* fingers */}
      {fingers.map(([x, w, top, tilt], i) => (
        <g key={i} transform={`translate(${x} 0) rotate(${tilt} 0 ${H})`}>
          {i === 2 && <path d={fingerPath(w, top)} fill="#000" opacity={0.28} filter={`url(#${uid}-soft)`} transform="translate(0 0.4)" />}
          <path d={fingerPath(w, top)} fill={`url(#${uid}-skin)`} />
          {knuckles(w, top)}
          {creases(w, top)}
          {nail(w, top)}
        </g>
      ))}

      {/* band: wraps around the finger, darker where it turns away */}
      <g clipPath={`url(#${uid}-finger)`}>
        <rect x={cx - fw / 2 - 1} y={ringY - band / 2 + 0.9} width={fw + 2} height={band} fill="#000" opacity={0.25} filter={`url(#${uid}-soft)`} />
        <rect x={cx - fw / 2 - 1} y={ringY - band / 2} width={fw + 2} height={band} fill={`url(#${uid}-band)`} />
        <rect x={cx - fw / 2 - 1} y={ringY - band / 2 + band * 0.22} width={fw + 2} height={band * 0.12} fill="#fff" opacity={0.7} />
        <rect x={cx - fw / 2} y={ringY - band / 2} width={fw} height={band} fill={`url(#${uid}-wrap)`} />
        {vintage && [-1, 1].map((e) => Array.from({ length: Math.ceil(fw / 0.45) }, (_, k) => <circle key={`${e}-${k}`} cx={cx - fw / 2 + k * 0.45} cy={ringY + e * (band / 2 - 0.12)} r={0.11} fill={M.lo} />))}
        {bandStones && Array.from({ length: 40 }, (_, k) => {
          const off = (k - 19.5) * bandStones.step;
          if (Math.abs(off) < headHalfW + bandStones.r || !visible(off)) return null;
          return <g key={k}><circle cx={cx + off} cy={ringY} r={bandStones.r + 0.12} fill={`url(#${uid}-metal)`} /><Melee x={cx + off} y={ringY} r={bandStones.r} uid={uid} /></g>;
        })}
      </g>

      {/* the head: shadow, side stones, halo, center stone, prongs */}
      <g transform={`translate(${cx} ${ringY})`}>
        <ellipse cx={0.5} cy={1.1} rx={headHalfW + 0.6} ry={len / 2 + (halo ? 1.6 : 0.6)} fill="#000" opacity={0.3} filter={`url(#${uid}-soft)`} />
        {three && [-1, 1].map((d) => (
          <g key={d} transform={`translate(${d * (wid / 2 + sideD / 2 + 0.35)} 0)`} filter={`url(#${uid}-drop)`}>
            <Gem shape="round" w={sideD} h={sideD} light="#ffffff" dark="#9aa7b6" diamond uid={`${uid}-s${d}`} />
            {[Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4].map((t, k) => <circle key={k} cx={Math.cos(t) * sideD / 2} cy={Math.sin(t) * sideD / 2} r={0.26} fill={`url(#${uid}-metal)`} />)}
          </g>
        ))}
        {halo && <>
          <path d={shapePath(shape, wid + 2.6, len + 2.6)} fill={`url(#${uid}-metal)`} filter={`url(#${uid}-drop)`} />
          {haloPts.map(([x, y], k) => <Melee key={k} x={x} y={y} r={0.42} uid={uid} />)}
        </>}
        <g filter={`url(#${uid}-drop)`}>
          <Gem shape={shape} w={wid} h={len} light={light} dark={dark} diamond={diamond} uid={`${uid}-c`} />
        </g>
        {!halo && prongAt().map(([x, y], k) => (
          <g key={k}><circle cx={x} cy={y} r={0.44} fill={M.lo} opacity={0.5} transform="translate(0.1 0.2)" /><circle cx={x} cy={y} r={0.4} fill={`url(#${uid}-metal)`} stroke={M.lo} strokeWidth={0.05} /></g>
        ))}
      </g>

      {/* scale bar */}
      <g transform={`translate(${cx - 20} 68)`}>
        <rect x={-1} y={-1.9} width={13.2} height={3.6} rx={1.8} fill="#fff" opacity={0.85} />
        <rect x={0} y={0} width={5} height={0.45} fill="#141414" />
        <rect x={0} y={-0.6} width={0.2} height={1.65} fill="#141414" /><rect x={4.8} y={-0.6} width={0.2} height={1.65} fill="#141414" />
        <text x={6} y={0.75} fontSize={1.9} fontFamily="system-ui, sans-serif" fill="#141414">5 mm</text>
      </g>
    </svg>
  );
}
