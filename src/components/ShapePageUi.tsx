// Layout pieces for the one-shape calculator pages: styles, linked prices, tables, quotes, the dark header and the
// schema graph. No page copy lives here: every heading, paragraph and FAQ is written on its own page.
import Link from "next/link";
import { labStoneUrl, type LabStone } from "@/lib/labModel";
import { fmt } from "@/lib/shapePageKit";

export const prose = { maxWidth: "860px", margin: "0 auto", padding: "0 2rem" };
export const h2Style: React.CSSProperties = { fontFamily: "var(--body)", fontSize: "clamp(1.35rem, 2.5vw, 1.65rem)", fontWeight: 700, color: "#111", letterSpacing: "-0.02em", marginBottom: "1rem", marginTop: "3rem" };
export const h3Style: React.CSSProperties = { fontFamily: "var(--body)", fontSize: "1.1rem", fontWeight: 700, color: "#111", marginBottom: "0.6rem", marginTop: "1.75rem" };
export const pStyle: React.CSSProperties = { fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, marginBottom: "1rem" };
export const gold = { color: "var(--gold)" };
export const aff = { target: "_blank", rel: "sponsored noopener noreferrer", style: gold } as const;
const th: React.CSSProperties = { padding: "10px 12px", textAlign: "left", fontWeight: 600, whiteSpace: "nowrap" };
const td: React.CSSProperties = { padding: "10px 12px", color: "#444", verticalAlign: "top" };

export const H2 = ({ id, children }: { id?: string; children: React.ReactNode }) => <h2 id={id} style={h2Style}>{children}</h2>;
export const H3 = ({ children }: { children: React.ReactNode }) => <h3 style={h3Style}>{children}</h3>;
export const Para = ({ children }: { children: React.ReactNode }) => <p style={pStyle}>{children}</p>;
export const Verdict = ({ children }: { children: React.ReactNode }) => <p style={pStyle}><strong>Verdict:</strong> {children}</p>;
export const Go = ({ href, children }: { href: string; children: React.ReactNode }) => <Link href={href} style={gold}>{children}</Link>;
export const Ext = ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href} target="_blank" rel="noopener noreferrer" style={gold}>{children}</a>;
/** a price that opens matching stones */
export const P = ({ v, href }: { v: number; href: string }) => <a href={href} {...aff}>{fmt(v)}</a>;
/** links each dollar amount in a text to its own search (urls[k] for the k-th amount; null = plain) */
export function Linked({ text, urls }: { text: string; urls?: (string | null)[] }) {
  if (!urls) return <>{text}</>;
  let k = 0;
  return <>{text.split(/(\$\d{1,3}(?:,\d{3})*)/).map((part, i) => { if (!/^\$\d{1,3}(?:,\d{3})*$/.test(part)) return part; const u = urls[k++]; return u ? <a key={i} href={u} {...aff}>{part}</a> : part; })}</>;
}
export function Stone({ s }: { s?: LabStone | null }) {
  if (!s) return <>—</>;
  const [id, , ct, color, clarity, lb, price] = s;
  return <a href={labStoneUrl(id)} {...aff}>{ct.toFixed(2)} ct {color}-{clarity} ({lb}) — {fmt(price)}</a>;
}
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
        <thead><tr style={{ background: "#111", color: "#fff" }}>{head.map((h, k) => <th key={k} style={th}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} style={{ background: i % 2 === 0 ? "#fafaf8" : "#fff", borderBottom: "1px solid #eee" }}>
              {r.map((cell, j) => <td key={j} style={{ ...td, ...(j === 0 ? { fontWeight: 600, color: "#111", whiteSpace: "nowrap" } : {}) }}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
/** the gold-topped answer box under the calculator */
export function AnswerBox({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ background: "#fafaf8", border: "1px solid #e8e4dc", borderTop: "3px solid var(--gold)", padding: "1.5rem 1.75rem", marginBottom: "2.5rem" }}>
      <p style={{ fontFamily: "var(--body)", fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "0.5rem" }}>{title}</p>
      <ul style={{ fontFamily: "var(--body)", fontSize: "0.95rem", color: "#333", lineHeight: 1.75, paddingLeft: "1.25rem", margin: 0 }}>{children}</ul>
    </div>
  );
}
/** dark header: breadcrumbs, H1, kicker, intro, author */
export function Hero({ crumb, kicker, h1, sub, children, parent = { href: "/calculators", label: "Calculators" } }: { crumb: string; kicker: string; h1: string; sub: string; children: React.ReactNode; parent?: { href: string; label: string } | null }) {
  return (
    <div style={{ background: "#141414", padding: "4rem 0 3.25rem" }}>
      <div style={{ maxWidth: "1180px", margin: "0 auto", padding: "0 2rem" }}>
        <nav aria-label="Breadcrumb" style={{ fontFamily: "var(--body)", fontSize: "0.7rem", color: "rgba(255,255,255,0.4)", marginBottom: "1.25rem" }}>
          <Link href="/" style={{ color: "rgba(255,255,255,0.4)" }}>Home</Link> / {parent && <><Link href={parent.href} style={{ color: "rgba(255,255,255,0.4)" }}>{parent.label}</Link> / </>}{crumb}
        </nav>
        <p style={{ fontFamily: "var(--body)", fontSize: "0.68rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "1rem" }}>{kicker}</p>
        <h1 style={{ fontFamily: "var(--heading)", fontWeight: 300, color: "#fff", fontSize: "clamp(2.2rem, 5vw, 4rem)", lineHeight: 1.05, letterSpacing: "-0.025em", maxWidth: "760px", marginBottom: "1.25rem" }}>
          {h1}
          <span style={{ display: "block", fontSize: "0.42em", lineHeight: 1.3, color: "rgba(255,255,255,0.75)", marginTop: "0.6rem", letterSpacing: "0" }}>{sub}</span>
        </h1>
        <p style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "rgba(255,255,255,0.6)", lineHeight: 1.75, maxWidth: "620px", marginBottom: "2rem" }}>{children}</p>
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
export type Faq = { q: string; a: string; urls?: (string | null)[]; more?: { href: string; text: string } };
export function FaqList({ faqs }: { faqs: Faq[] }) {
  return <>{faqs.map(({ q, a, urls, more }) => (
    <div key={q}>
      <h3 style={h3Style}>{q}</h3>
      <p style={pStyle}><Linked text={a} urls={urls} />{more && <> <Link href={more.href} style={gold}>Read our {more.text}.</Link></>}</p>
    </div>
  ))}</>;
}

/** the schema graph every calculator page carries (WebPage, Article, WebApplication, Dataset, FAQPage, HowTo, BreadcrumbList) */
export function pageSchema(o: { url: string; title: string; desc: string; feature: string; published: string; modified: string; about: string[];
  tool?: { name: string; alternateName: string[]; description: string; featureList: string[] }; dataset: { name: string; description: string; variables: string[] };
  faqs: Faq[]; howTo?: { name: string; steps: { name: string; text: string }[] }; crumb: string; parent?: { name: string; url: string } | null }) {
  const parent = o.parent === undefined ? { name: "Calculators", url: "https://diamondcritics.com/calculators" } : o.parent;
  const tool = o.tool, howTo = o.howTo;
  const author = { "@type": "Person", "@id": "https://diamondcritics.com/about-farzana#person", name: "Farzana Hasan", url: "https://diamondcritics.com/about-farzana", jobTitle: "Diamond Expert" };
  const publisher = { "@type": "Organization", "@id": "https://diamondcritics.com#org", name: "Diamond Critics", url: "https://diamondcritics.com", logo: { "@type": "ImageObject", url: "https://diamondcritics.com/favicon.ico" } };
  const by = { author: { "@id": author["@id"] }, publisher: { "@id": publisher["@id"] } };
  return {
    "@context": "https://schema.org",
    "@graph": [
      publisher, author,
      { "@type": "WebPage", "@id": `${o.url}#page`, url: o.url, name: o.title, description: o.desc, isPartOf: { "@type": "WebSite", name: "Diamond Critics", url: "https://diamondcritics.com" },
        primaryImageOfPage: { "@type": "ImageObject", url: o.feature, width: 1500, height: 1000 }, ...by, datePublished: o.published, dateModified: o.modified, inLanguage: "en-US", mainEntity: { "@id": tool ? `${o.url}#tool` : `${o.url}#article` } },
      { "@type": "Article", "@id": `${o.url}#article`, headline: o.title, description: o.desc, image: o.feature, ...by, datePublished: o.published, dateModified: o.modified, mainEntityOfPage: { "@id": `${o.url}#page` }, about: o.about },
      ...(tool ? [{ "@type": "WebApplication", "@id": `${o.url}#tool`, name: tool.name, alternateName: tool.alternateName, url: o.url, description: tool.description,
        applicationCategory: "FinanceApplication", operatingSystem: "Web Browser", browserRequirements: "Requires JavaScript", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: tool.featureList, ...by, image: o.feature, datePublished: o.published, dateModified: o.modified }] : []),
      { "@type": "Dataset", "@id": `${o.url}#data`, name: o.dataset.name, description: o.dataset.description, creator: { "@id": publisher["@id"] }, url: o.url, temporalCoverage: o.modified,
        isAccessibleForFree: true, license: "https://creativecommons.org/licenses/by/4.0/", variableMeasured: o.dataset.variables },
      { "@type": "FAQPage", "@id": `${o.url}#faq`, mainEntity: o.faqs.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
      ...(howTo ? [{ "@type": "HowTo", "@id": `${o.url}#howto`, name: howTo.name, totalTime: "PT1M", step: howTo.steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.name, text: s.text, url: `${o.url}#calculator` })) }] : []),
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://diamondcritics.com" },
        ...(parent ? [{ "@type": "ListItem", position: 2, name: parent.name, item: parent.url }] : []),
        { "@type": "ListItem", position: parent ? 3 : 2, name: o.crumb, item: o.url },
      ] },
    ],
  };
}
