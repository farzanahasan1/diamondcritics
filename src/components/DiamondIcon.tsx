// Original line-art diamond shape icons, drawn by Diamond Critics (not copied from anywhere).
// Simple top-view facet outlines in currentColor. Used on the main calculator page for shape/grade visuals.
import React from "react";

type Shape = "round" | "oval" | "emerald" | "pear" | "cushion" | "princess" | "radiant" | "marquise" | "asscher" | "heart";

const P: Record<Shape, React.ReactNode> = {
  // round brilliant: girdle, table, and radial + star facets
  round: (<>
    <circle cx="24" cy="24" r="20" /><circle cx="24" cy="24" r="8" />
    {Array.from({ length: 8 }).map((_, i) => { const a = (i / 8) * Math.PI * 2 - Math.PI / 8; return <line key={i} x1={24 + 8 * Math.cos(a)} y1={24 + 8 * Math.sin(a)} x2={24 + 20 * Math.cos(a)} y2={24 + 20 * Math.sin(a)} />; })}
    {Array.from({ length: 8 }).map((_, i) => { const a = (i / 8) * Math.PI * 2; return <line key={"s" + i} x1={24 + 8 * Math.cos(a - Math.PI / 8)} y1={24 + 8 * Math.sin(a - Math.PI / 8)} x2={24 + 20 * Math.cos(a)} y2={24 + 20 * Math.sin(a)} />; })}
  </>),
  oval: (<>
    <ellipse cx="24" cy="24" rx="13" ry="20" /><ellipse cx="24" cy="24" rx="6" ry="9" />
    <line x1="24" y1="4" x2="24" y2="15" /><line x1="24" y1="33" x2="24" y2="44" />
    <line x1="11" y1="24" x2="18" y2="24" /><line x1="30" y1="24" x2="37" y2="24" />
  </>),
  emerald: (<>
    <path d="M14 6 h20 l8 8 v20 l-8 8 h-20 l-8 -8 v-20 z" />
    <path d="M18 12 h12 l5 5 v14 l-5 5 h-12 l-5 -5 v-14 z" />
    <rect x="19" y="18" width="10" height="12" />
  </>),
  pear: (<>
    <path d="M24 4 C14 14 8 22 8 30 a16 16 0 0 0 32 0 C40 22 34 14 24 4 z" />
    <ellipse cx="24" cy="30" rx="7" ry="8" /><line x1="24" y1="10" x2="24" y2="22" />
  </>),
  cushion: (<>
    <path d="M14 5 h20 a9 9 0 0 1 9 9 v20 a9 9 0 0 1 -9 9 h-20 a9 9 0 0 1 -9 -9 v-20 a9 9 0 0 1 9 -9 z" />
    <rect x="17" y="17" width="14" height="14" rx="3" />
  </>),
  princess: (<>
    <rect x="5" y="5" width="38" height="38" />
    <path d="M5 5 L43 43 M43 5 L5 43" /><rect x="17" y="17" width="14" height="14" />
  </>),
  radiant: (<>
    <path d="M12 5 h24 l7 7 v24 l-7 7 h-24 l-7 -7 v-24 z" />
    <path d="M12 5 L19 12 M36 5 L29 12 M12 43 L19 36 M36 43 L29 36" /><rect x="19" y="19" width="10" height="10" />
  </>),
  marquise: (<>
    <path d="M24 4 C34 14 40 20 40 24 C40 28 34 34 24 44 C14 34 8 28 8 24 C8 20 14 14 24 4 z" />
    <line x1="8" y1="24" x2="40" y2="24" /><line x1="24" y1="4" x2="24" y2="44" />
  </>),
  asscher: (<>
    <path d="M14 6 h20 l8 8 v20 l-8 8 h-20 l-8 -8 v-20 z" />
    <path d="M14 6 L22 14 M34 6 L26 14 M14 42 L22 34 M34 42 L26 34" /><rect x="18" y="18" width="12" height="12" />
  </>),
  heart: (<>
    <path d="M24 42 C8 30 6 18 14 12 C19 8 24 12 24 16 C24 12 29 8 34 12 C42 18 40 30 24 42 z" />
    <line x1="24" y1="16" x2="24" y2="30" />
  </>),
};

export default function DiamondIcon({ shape, size = 40, color = "#141414", strokeWidth = 1 }: { shape: Shape; size?: number; color?: string; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" aria-hidden="true" role="presentation">
      {P[shape]}
    </svg>
  );
}
