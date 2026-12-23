// Shared pieces for the ring tools pages (ring size, size on hand, price checker): the light header and the
// real-setting cards. Page copy lives on each page.
import Link from "next/link";
import { AFFILIATE } from "@/lib/priceModel";

export const setUrl = (path: string) => `https://www.bluenile.com/engagement-rings/${path}?${AFFILIATE}`;
const IMG = "https://ion.bluenile.com/sets/Jewelry/Photoshoot/Bluenile/";
export const setImg = (p: string | null) => (p ? (p.startsWith("~") ? IMG + p.slice(1) : p) : "");

export function ToolHero({ crumb, kicker, h1, sub, stats, children }: { crumb: string; kicker: string; h1: string; sub: string; stats: [string, string][]; children: React.ReactNode }) {
  return (
    <div style={{ background: "linear-gradient(180deg,#f7f4ee 0%,#f3eee5 100%)", padding: "3rem 0 2.25rem", borderBottom: "1px solid #ebe4d8" }}>
      <div style={{ maxWidth: 1240, margin: "0 auto", padding: "0 1.5rem" }}>
        <nav aria-label="Breadcrumb" style={{ fontFamily: "var(--body)", fontSize: "0.72rem", color: "#8a847b", marginBottom: "1.5rem" }}>
          <Link href="/" style={{ color: "#8a847b" }}>Home</Link> / <Link href="/calculators" style={{ color: "#8a847b" }}>Calculators</Link> / {crumb}
        </nav>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "2rem", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ maxWidth: 720 }}>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.68rem", letterSpacing: "0.16em", textTransform: "uppercase", color: "#a8864a", fontWeight: 700, marginBottom: "0.9rem" }}>{kicker}</p>
            <h1 style={{ fontFamily: "var(--heading)", fontWeight: 300, fontSize: "clamp(2.4rem,6vw,4.6rem)", lineHeight: 1.02, letterSpacing: "-0.03em", color: "#141414", margin: "0 0 1rem" }}>
              {h1}
              <span style={{ display: "block", fontSize: "0.38em", lineHeight: 1.35, color: "#5d5850", marginTop: "0.7rem", letterSpacing: 0 }}>{sub}</span>
            </h1>
            <p style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "#4a463f", lineHeight: 1.75, margin: 0 }}>{children}</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${stats.length}, auto)`, gap: "0.5rem 1.75rem", fontFamily: "var(--body)" }}>
            {stats.map(([v, k]) => (
              <div key={k}><div style={{ fontFamily: "var(--heading)", fontWeight: 300, fontSize: "1.9rem", lineHeight: 1, color: "#141414" }}>{v}</div><div style={{ fontSize: "0.7rem", color: "#7c766d", marginTop: 4 }}>{k}</div></div>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: "1.75rem", fontFamily: "var(--body)" }}>
          <div style={{ width: 34, height: 34, borderRadius: "50%", background: "#141414", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.8rem", fontWeight: 600 }}>F</div>
          <div style={{ fontSize: "0.78rem", color: "#5d5850", lineHeight: 1.4 }}><Link href="/about-farzana" style={{ color: "#141414", fontWeight: 600 }}>Farzana Hasan</Link>, Diamond Expert</div>
        </div>
      </div>
    </div>
  );
}

export type SettingPick = { name: string; style: string; metal: string; price: number; rating: number; reviews: number; url: string; img: string | null };
/** real settings with their photos (each a sponsored link) */
export function SettingCards({ picks }: { picks: SettingPick[] }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(170px,1fr))", gap: 12, margin: "0 0 1.25rem" }}>
      {picks.filter((b) => b.img).map((b) => (
        <a key={b.url} href={setUrl(b.url)} target="_blank" rel="sponsored noopener noreferrer" style={{ border: "1px solid #e7e1d6", borderRadius: 16, overflow: "hidden", background: "#fff", display: "flex", flexDirection: "column", textDecoration: "none", color: "#141414" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={setImg(b.img)} alt={`${b.name}, ${b.style.toLowerCase()} engagement ring in ${b.metal}`} width={400} height={400} loading="lazy" style={{ width: "100%", height: "auto", aspectRatio: "1/1", objectFit: "contain", background: "#faf8f4" }} />
          <span style={{ padding: "10px 12px 12px", fontFamily: "var(--body)", display: "flex", flexDirection: "column", gap: 3 }}>
            <span style={{ fontSize: "0.66rem", letterSpacing: "0.1em", textTransform: "uppercase", color: "#a8864a", fontWeight: 700 }}>{b.style}</span>
            <span style={{ fontSize: "0.8rem", fontWeight: 600, lineHeight: 1.3 }}>{b.name.replace(/\s*\(.*\)$/, "")}</span>
            <span style={{ fontSize: "0.72rem", color: "#6b6660" }}>★ {b.rating.toFixed(1)} ({b.reviews.toLocaleString("en-US")} reviews)</span>
            <span style={{ fontSize: "0.9rem", fontWeight: 700, color: "var(--gold)" }}>${b.price.toLocaleString("en-US")}</span>
          </span>
        </a>
      ))}
    </div>
  );
}
