// True-size view for the Engagement Ring Cost Calculator: the center stone drawn in millimeters on a finger of the
// chosen ring size, in the chosen setting style and metal. Everything is in mm, so proportions are real.
import { stoneMM, fingerMM, type Family } from "@/lib/ringCost";

/** Outline of a stone shape centered on 0,0 (w = width, h = length), as an SVG path. */
export function shapePath(shape: string, w: number, h: number): string {
  const x = w / 2, y = h / 2;
  const oct = (c: number) => `M ${-x + c} ${-y} L ${x - c} ${-y} L ${x} ${-y + c} L ${x} ${y - c} L ${x - c} ${y} L ${-x + c} ${y} L ${-x} ${y - c} L ${-x} ${-y + c} Z`;
  switch (shape) {
    case "round": case "oval": return `M 0 ${-y} A ${x} ${y} 0 1 1 0 ${y} A ${x} ${y} 0 1 1 0 ${-y} Z`;
    case "cushion": { const r = Math.min(w, h) * 0.3; return `M ${-x + r} ${-y} L ${x - r} ${-y} Q ${x} ${-y} ${x} ${-y + r} L ${x} ${y - r} Q ${x} ${y} ${x - r} ${y} L ${-x + r} ${y} Q ${-x} ${y} ${-x} ${y - r} L ${-x} ${-y + r} Q ${-x} ${-y} ${-x + r} ${-y} Z`; }
    case "princess": return oct(Math.min(w, h) * 0.02);
    case "radiant": return oct(Math.min(w, h) * 0.13);
    case "emerald": return oct(Math.min(w, h) * 0.2);
    case "asscher": return oct(Math.min(w, h) * 0.27);
    case "marquise": return `M 0 ${-y} Q ${w} 0 0 ${y} Q ${-w} 0 0 ${-y} Z`;
    case "pear": { const c = (2 / 3) * w * 1.02; return `M 0 ${-y} C ${c} ${-h * 0.12} ${c} ${y} 0 ${y} C ${-c} ${y} ${-c} ${-h * 0.12} 0 ${-y} Z`; }
    case "heart": return `M 0 ${y} C ${-w * 0.78} ${h * 0.02} ${-w * 0.62} ${-h * 0.62} 0 ${-h * 0.24} C ${w * 0.62} ${-h * 0.62} ${w * 0.78} ${h * 0.02} 0 ${y} Z`;
    default: return shapePath("round", w, h);
  }
}

/** [light, dark] fill for a stone */
export function stoneTint(family: Family, color: string, intensity: string): [string, string] {
  const base: Record<string, [string, string]> = {
    diamond: ["#ffffff", "#b9c6d4"],
    pink: ["#ffd3e2", "#e9789f"], yellow: ["#fff1a8", "#e8b923"], blue: ["#cfe4ff", "#4d8fdb"], green: ["#d3f3df", "#3fa76b"], purple: ["#e6dbff", "#8b6acb"],
    orange: ["#ffe0bd", "#ee8a35"], red: ["#ffb8c0", "#c52b40"], brown: ["#ecd2bb", "#8f5f38"], gray: ["#eef0f2", "#8f959c"],
    "s-blue": ["#5f8ff0", "#122e86"], "s-pink": ["#ffb3d1", "#c63f7c"], "s-yellow": ["#ffe27a", "#d79f0c"], "s-green": ["#7fd0a8", "#1d6b4b"],
    ruby: ["#ff6b7f", "#8a0a20"], emerald: ["#5fd39b", "#0a5c37"],
  };
  const key = family === "natural" || family === "lab" ? "diamond" : family === "colored" ? color : family === "sapphire" ? `s-${color}` : family;
  const [a, b] = base[key] ?? base.diamond;
  if (family !== "colored" || intensity === "Fancy Vivid") return [a, b];
  // paler for Fancy, a little paler for Intense
  const mix = (hex: string, t: number) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - t) + 255 * t).toString(16).padStart(2, "0")).join("");
  const t = intensity === "Fancy" ? 0.38 : 0.16;
  return [mix(a, t), mix(b, t)];
}

export const METAL_TINT: [string, string][] = [
  ["#f4f6f8", "#a9b1bb"], // 14K white
  ["#f7df9c", "#b98a2e"], // 14K yellow
  ["#f6cdbd", "#b97660"], // 14K rose
  ["#eef0f2", "#8e98a3"], // platinum
  ["#f4f6f8", "#a9b1bb"], // 18K white
  ["#f5d27f", "#a97719"], // 18K yellow
];

type Props = { family: Family; shape: string; carat: number; color: string; intensity: string; style: number; metal: number; size: number; uid?: string };

export default function RingTrueSize({ family, shape, carat, color, intensity, style, metal, size, uid = "rts" }: Props) {
  const [len, wid] = stoneMM(family, shape, carat);
  const fw = fingerMM(size);
  const W = 44, H = 52, cx = W / 2, cy = 33; // mm
  const [light, dark] = stoneTint(family, color, intensity);
  const [mLight, mDark] = METAL_TINT[metal] ?? METAL_TINT[0];
  const band = style === 7 ? 4 : 2.1; // men's rings run wider
  const halo = style === 3, three = style === 4, pave = style === 1 || style === 2, vintage = style === 5;
  const ref = stoneMM(family, shape, 1);
  const side = Math.min(wid, len) * 0.62;
  const path = shapePath(shape, wid, len);
  const fx = cx - fw / 2;
  const dots = (n: number) => Array.from({ length: n }, (_, k) => k);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${carat.toFixed(2)} carat ${shape} stone, ${len.toFixed(1)} by ${wid.toFixed(1)} mm, on a size ${size} finger`} style={{ width: "100%", height: "100%", display: "block" }}>
      <defs>
        <linearGradient id={`${uid}-skin`} x1="0" x2="1"><stop offset="0" stopColor="#d9a888" /><stop offset="0.5" stopColor="#efcdb4" /><stop offset="1" stopColor="#d6a283" /></linearGradient>
        <linearGradient id={`${uid}-metal`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={mLight} /><stop offset="1" stopColor={mDark} /></linearGradient>
        <radialGradient id={`${uid}-stone`} cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#ffffff" stopOpacity="0.95" /><stop offset="0.28" stopColor={light} /><stop offset="1" stopColor={dark} /></radialGradient>
        <radialGradient id={`${uid}-side`} cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#b9c6d4" /></radialGradient>
        <filter id={`${uid}-shadow`} x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="0.35" stdDeviation="0.45" floodColor="#000" floodOpacity="0.28" /></filter>
      </defs>
      {/* finger */}
      <path d={`M ${fx} ${H} L ${fx} ${8 + fw / 2} A ${fw / 2} ${fw / 2} 0 0 1 ${fx + fw} ${8 + fw / 2} L ${fx + fw} ${H} Z`} fill={`url(#${uid}-skin)`} />
      <path d={`M ${cx - fw * 0.28} ${9.5 + fw * 0.12} Q ${cx} ${7.6} ${cx + fw * 0.28} ${9.5 + fw * 0.12} L ${cx + fw * 0.3} ${9.5 + fw * 0.62} Q ${cx} ${10.6 + fw * 0.66} ${cx - fw * 0.3} ${9.5 + fw * 0.62} Z`} fill="#f6dccb" opacity="0.85" />
      <path d={`M ${cx - fw * 0.22} ${23} q ${fw * 0.22} -0.8 ${fw * 0.44} 0`} stroke="#c58f6f" strokeWidth="0.18" fill="none" opacity="0.6" />
      <path d={`M ${cx - fw * 0.24} ${44} q ${fw * 0.24} -0.9 ${fw * 0.48} 0`} stroke="#c58f6f" strokeWidth="0.18" fill="none" opacity="0.6" />
      {/* band */}
      <rect x={fx - 0.4} y={cy - band / 2} width={fw + 0.8} height={band} rx={band / 2} fill={`url(#${uid}-metal)`} filter={`url(#${uid}-shadow)`} />
      {pave && dots(9).map((k) => { const off = (k - 4) * 1.15; return Math.abs(off) < wid / 2 + 0.6 ? null : <circle key={k} cx={cx + off} cy={cy} r={0.42} fill={`url(#${uid}-side)`} stroke={mDark} strokeWidth="0.08" />; })}
      {vintage && dots(30).map((k) => <circle key={k} cx={fx + 0.2 + k * (fw + 0.4) / 29} cy={cy - band / 2 + 0.15} r={0.1} fill={mDark} />)}
      <g transform={`translate(${cx} ${cy})`}>
        {three && [-1, 1].map((d) => <circle key={d} cx={d * (wid / 2 + side / 2 + 0.35)} cy={0} r={side / 2} fill={`url(#${uid}-side)`} stroke={mDark} strokeWidth="0.15" filter={`url(#${uid}-shadow)`} />)}
        {halo && <>
          <path d={shapePath(shape, wid + 2.3, len + 2.3)} fill={`url(#${uid}-metal)`} filter={`url(#${uid}-shadow)`} />
          <path d={shapePath(shape, wid + 1.5, len + 1.5)} fill="none" stroke="#fff" strokeWidth="0.75" strokeDasharray="0.05 0.85" strokeLinecap="round" opacity="0.95" />
        </>}
        {/* stone */}
        <path d={path} fill={`url(#${uid}-stone)`} stroke={dark} strokeWidth="0.12" filter={`url(#${uid}-shadow)`} />
        <path d={shapePath(shape, wid * 0.52, len * 0.52)} fill="none" stroke="#fff" strokeWidth="0.1" opacity="0.6" />
        {[0, 45, 90, 135].map((a) => <line key={a} x1={0} y1={0} x2={Math.cos((a * Math.PI) / 180) * wid * 0.48} y2={Math.sin((a * Math.PI) / 180) * len * 0.48} stroke="#fff" strokeWidth="0.06" opacity="0.45" />)}
        {[45, 135, 225, 315].map((a) => <line key={a} x1={0} y1={0} x2={Math.cos((a * Math.PI) / 180) * wid * 0.48} y2={Math.sin((a * Math.PI) / 180) * len * 0.48} stroke={dark} strokeWidth="0.05" opacity="0.35" />)}
        {/* prongs */}
        {!halo && (["round", "oval", "pear", "heart", "marquise"].includes(shape)
          ? [[0.36, -0.36], [-0.36, -0.36], [0.36, 0.36], [-0.36, 0.36]] : [[0.47, -0.47], [-0.47, -0.47], [0.47, 0.47], [-0.47, 0.47]])
          .map(([a, b], k) => <circle key={k} cx={a * wid} cy={b * len} r={0.32} fill={`url(#${uid}-metal)`} stroke={mDark} strokeWidth="0.06" />)}
        {/* 1 ct of the same shape, for scale */}
        {Math.abs(carat - 1) > 0.04 && <path d={shapePath(shape, ref[1], ref[0])} fill="none" stroke="#111" strokeWidth="0.12" strokeDasharray="0.45 0.35" opacity="0.55" />}
      </g>
    </svg>
  );
}
