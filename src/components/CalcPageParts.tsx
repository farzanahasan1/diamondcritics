// Shared building blocks for the calculator article pages (server components).
import Link from "next/link";

export const prose = { maxWidth: "860px", margin: "0 auto", padding: "0 2rem" };
export const h2Style: React.CSSProperties = { fontFamily: "var(--body)", fontSize: "clamp(1.35rem, 2.5vw, 1.65rem)", fontWeight: 700, color: "#111", letterSpacing: "-0.02em", marginBottom: "1rem", marginTop: "3rem" };
export const h3Style: React.CSSProperties = { fontFamily: "var(--body)", fontSize: "1.1rem", fontWeight: 700, color: "#111", marginBottom: "0.6rem", marginTop: "1.75rem" };
export const pStyle: React.CSSProperties = { fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, marginBottom: "1rem" };
export const gold = { color: "var(--gold)" };
export const aff = { target: "_blank", rel: "sponsored noopener noreferrer", style: gold } as const;

export const Ext = ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href} target="_blank" rel="noopener noreferrer" style={gold}>{children}</a>;

export function Quote({ children }: { children: React.ReactNode }) {
  return (
    <blockquote style={{ borderLeft: "3px solid var(--gold)", padding: "1rem 1.5rem", margin: "2rem 0", background: "#fafaf8" }}>
      <p style={{ fontFamily: "var(--body)", fontSize: "0.95rem", color: "#333", lineHeight: 1.7, marginBottom: "0.5rem" }}>&ldquo;{children}&rdquo;</p>
      <p style={{ fontFamily: "var(--body)", fontSize: "0.78rem", color: "var(--gold)", fontWeight: 600, margin: 0 }}>Farzana Hasan, Diamond Expert</p>
    </blockquote>
  );
}

export function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div style={{ overflowX: "auto", marginBottom: "1rem" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "var(--body)", fontSize: "0.88rem" }}>
        <thead><tr style={{ background: "#111", color: "#fff" }}>{head.map((h) => <th key={h} style={{ padding: "10px 12px", textAlign: "left", fontWeight: 600, whiteSpace: "nowrap" }}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} style={{ background: i % 2 === 0 ? "#fafaf8" : "#fff", borderBottom: "1px solid #eee" }}>
              {r.map((cell, j) => <td key={j} style={{ padding: "10px 12px", color: "#444", verticalAlign: "top", ...(j === 0 ? { fontWeight: 600, color: "#111", whiteSpace: "nowrap" } : {}) }}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Split a long answer into 2-sentence paragraphs. */
export function chunks(text: string): string[] {
  const s = text.split(/(?<=[.!?])\s+(?=[A-Z])/);
  const out: string[] = [];
  for (let i = 0; i < s.length; i += 2) out.push(s.slice(i, i + 2).join(" "));
  return out;
}

/** Text where every $ amount becomes an affiliate link. */
export function Linked({ text, url }: { text: string; url: string }) {
  return <>{text.split(/(\$[\d,]+)/).map((part, i) => (/^\$[\d,]+$/.test(part) ? <a key={i} href={url} {...aff}>{part}</a> : part))}</>;
}

export function Hero({ crumbs, kicker, h1, hook, intro }: { crumbs: { name: string; href?: string }[]; kicker: string; h1: string; hook: string; intro: React.ReactNode }) {
  const c = "rgba(255,255,255,0.4)";
  return (
    <div style={{ background: "#141414", padding: "4rem 0 3.25rem" }}>
      <div style={{ maxWidth: "1180px", margin: "0 auto", padding: "0 2rem" }}>
        <nav aria-label="Breadcrumb" style={{ fontFamily: "var(--body)", fontSize: "0.7rem", color: c, marginBottom: "1.25rem" }}>
          {crumbs.map((b, i) => (
            <span key={b.name}>{i > 0 && " / "}{b.href ? <Link href={b.href} style={{ color: c }}>{b.name}</Link> : b.name}</span>
          ))}
        </nav>
        <p style={{ fontFamily: "var(--body)", fontSize: "0.68rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "1rem" }}>{kicker}</p>
        <h1 style={{ fontFamily: "var(--heading)", fontWeight: 300, color: "#fff", fontSize: "clamp(2.2rem, 5vw, 4rem)", lineHeight: 1.05, letterSpacing: "-0.025em", maxWidth: "760px", marginBottom: "1.25rem" }}>
          {h1}
          <span style={{ display: "block", fontSize: "0.42em", lineHeight: 1.3, color: "rgba(255,255,255,0.75)", marginTop: "0.6rem", letterSpacing: "0" }}>{hook}</span>
        </h1>
        <p style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "rgba(255,255,255,0.6)", lineHeight: 1.75, maxWidth: "620px", marginBottom: "2rem" }}>{intro}</p>
        <div style={{ borderTop: "1px solid #333", paddingTop: "1.5rem", display: "flex", alignItems: "center", gap: "16px" }}>
          <div style={{ width: "36px", height: "36px", background: "var(--gold)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--body)", fontSize: "0.8rem", fontWeight: 600, color: "#fff", flexShrink: 0 }}>F</div>
          <div>
            <p style={{ fontFamily: "var(--heading)", fontSize: "0.9rem", fontWeight: 300, color: "#fff", margin: 0 }}><Link href="/about-farzana" style={{ color: "#fff" }}>Farzana Hasan</Link></p>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.68rem", color: "rgba(255,255,255,0.4)", margin: 0 }}>Diamond Expert · DiamondCritics.com</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Summary({ title = "60-Second Summary", items, priority }: { title?: string; items: React.ReactNode[]; priority: React.ReactNode }) {
  return (
    <div style={{ background: "#fafaf8", border: "1px solid #e8e4dc", borderTop: "3px solid var(--gold)", padding: "1.5rem 1.75rem", marginBottom: "2rem" }}>
      <p style={{ fontFamily: "var(--body)", fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "0.5rem" }}>{title}</p>
      <ul style={{ fontFamily: "var(--body)", fontSize: "0.95rem", color: "#333", lineHeight: 1.75, paddingLeft: "1.25rem", margin: 0 }}>
        {items.map((it, i) => <li key={i}>{it}</li>)}
      </ul>
      <p style={{ fontFamily: "var(--body)", fontSize: "0.85rem", color: "#666", marginTop: "0.75rem", marginBottom: 0 }}>{priority}</p>
    </div>
  );
}

export const AUTHOR = { "@type": "Person", "@id": "https://diamondcritics.com/about-farzana#person", name: "Farzana Hasan", url: "https://diamondcritics.com/about-farzana", jobTitle: "Diamond Expert" };
export const PUBLISHER = { "@type": "Organization", "@id": "https://diamondcritics.com#org", name: "Diamond Critics", url: "https://diamondcritics.com", logo: { "@type": "ImageObject", url: "https://diamondcritics.com/favicon.ico" } };
