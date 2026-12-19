import Link from "next/link";
import Image from "next/image";
import type { Post, Page, PostMeta } from "@/lib/content";
import DiamondQuiz from "@/components/DiamondQuiz";
import BluenileDealsCTA from "@/components/BluenileDealsCTA";
import ReadingProgress from "@/components/ReadingProgress";
import TocWidget, { type TocItem } from "@/components/TocWidget";
import JamesAllenBanner from "@/components/JamesAllenBanner";
import ShareButtons from "@/components/ShareButtons";
import { calcForPost } from "@/lib/calcLinks";

// One contextual link from each post to the calculator that fits it (rules in src/lib/calcLinks.ts), right after the intro.
function CalcCallout({ slug, category }: { slug: string; category?: string }) {
  const c = calcForPost(slug, category);
  if (!c) return null;
  const n = c.listings ? ` It's built on ${(Math.floor(c.listings / 1000) * 1000).toLocaleString("en-US")}+ real listings.` : "";
  return (
    <aside style={{ borderLeft: "3px solid var(--gold)", background: "#fafaf8", padding: "1rem 1.25rem", margin: "2rem 0", fontFamily: "var(--body)", fontSize: "0.95rem", lineHeight: 1.6, color: "#333" }}>
      <strong>Price check:</strong> {c.sentence}{" "}
      <Link href={c.href} style={{ color: "var(--gold)", fontWeight: 600 }}>{c.name}</Link>.{n}
    </aside>
  );
}

const categoryLabels: Record<string, string> = {
  "diamond-buying-guides": "Diamond Buying Guides",
  "diamond-retailer-reviews": "Retailer Reviews",
  "gemstone-guides": "Gemstone Guides",
  "market-value-price-trends": "Market & Price Trends",
  "round-cut-diamond": "Round Cut Diamond",
  "princess-cut-diamond": "Princess Cut Diamond",
};

const catShort: Record<string, string> = {
  "diamond-buying-guides": "Guide",
  "diamond-retailer-reviews": "Review",
  "gemstone-guides": "Gemstone",
  "market-value-price-trends": "Market",
  "round-cut-diamond": "Round Diamond",
  "princess-cut-diamond": "Princess Diamond",
};

interface Props {
  type: "post" | "page";
  data: Post | Page;
  related?: PostMeta[];
}

function estimateReadTime(html: string): number {
  const words = html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

function injectPinterestButtons(html: string, slug: string): string {
  const pageUrl = `https://diamondcritics.com/${slug}`;
  const parts: string[] = [];
  let remaining = html;
  while (remaining.length > 0) {
    const imgIdx = remaining.search(/<img/i);
    if (imgIdx === -1) { parts.push(remaining); break; }
    const before = remaining.slice(0, imgIdx);
    // Skip if this img is inside an <a> tag (linked image — would create nested <a>)
    const lastAOpen = before.lastIndexOf('<a ');
    const lastAClose = before.lastIndexOf('</a>');
    const insideLink = lastAOpen > lastAClose;
    const imgEnd = remaining.indexOf('>', imgIdx) + 1;
    const attrs = remaining.slice(imgIdx + 4, imgEnd - 1);
    const srcMatch = /src="([^"]+)"/.exec(attrs);
    if (insideLink || !srcMatch || /class="/.test(attrs)) {
      parts.push(remaining.slice(0, imgEnd));
      remaining = remaining.slice(imgEnd);
      continue;
    }
    const src = srcMatch[1];
    const mediaUrl = src.startsWith("http") ? src : `https://diamondcritics.com${src}`;
    const alt = /alt="([^"]*)"/.exec(attrs)?.[1] ?? "";
    const titleAttr = /title="([^"]*)"/.exec(attrs)?.[1] ?? "";
    const description = titleAttr ? `${titleAttr} — ${alt}` : alt;
    const pinUrl = `https://pinterest.com/pin/create/button/?url=${encodeURIComponent(pageUrl)}&media=${encodeURIComponent(mediaUrl)}&description=${encodeURIComponent(description)}`;
    parts.push(before);
    parts.push(`<span class="pin-wrap"><img${attrs}><a href="${pinUrl}" target="_blank" rel="noopener noreferrer" class="pin-btn" aria-label="Save to Pinterest"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 0 1 .083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.632-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z"/></svg> Pin</a></span>`);
    remaining = remaining.slice(imgEnd);
  }
  return parts.join('');
}

function decodeEntities(str: string): string {
  return str
    .replace(/&#39;/g, "'").replace(/&#x27;/g, "'").replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&nbsp;/g, " ");
}

// Extracts <h2> headings, injects id attributes, returns TOC list + modified HTML
function buildToc(html: string): { toc: TocItem[]; html: string } {
  const toc: TocItem[] = [];
  const seen: Record<string, number> = {};
  const processed = html.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/gi, (_, attrs, inner) => {
    const text = decodeEntities(inner.replace(/<[^>]+>/g, "").trim());
    if (!text) return `<h2${attrs}>${inner}</h2>`;
    // Skip if id already present
    if (/\bid=/.test(attrs)) { toc.push({ id: /id="([^"]+)"/.exec(attrs)?.[1] ?? "", text }); return `<h2${attrs}>${inner}</h2>`; }
    const base = text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const n = seen[base] ?? 0;
    seen[base] = n + 1;
    const id = n === 0 ? base : `${base}-${n}`;
    toc.push({ id, text });
    return `<h2 id="${id}"${attrs}>${inner}</h2>`;
  });
  return { toc, html: processed };
}

const wrap: React.CSSProperties = {
  maxWidth: "1280px",
  margin: "0 auto",
  padding: "0 2rem",
};

function BlueNileSidebar({ toc }: { toc: TocItem[] }) {
  return (
    <div>

      {/* Table of Contents */}
      <TocWidget items={toc} />

      {/* Blue Nile box */}
      <div style={{ border: "1px solid #e5e5e3", padding: "1.5rem", background: "#fff", marginBottom: "1.5rem" }}>
        <p style={{ fontFamily: "var(--body)", fontSize: "0.68rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "#888", marginBottom: "6px" }}>
          Audited Retailer
        </p>
        <h3 style={{ fontFamily: "var(--heading)", fontSize: "1.25rem", fontWeight: 300, color: "#111", marginBottom: "4px", lineHeight: 1.2 }}>
          Blue Nile Diamond Search
        </h3>
        <p style={{ fontFamily: "var(--heading)", fontStyle: "italic", color: "var(--gold)", fontSize: "0.9rem", marginBottom: "0.75rem" }}>
          200,000+ GIA-certified stones
        </p>
        <p style={{ fontFamily: "var(--body)", fontSize: "0.82rem", color: "#888", lineHeight: 1.6, marginBottom: "1.25rem" }}>
          Use filters to find eye-clean diamonds under your budget.
        </p>
        <a href="https://www.bluenile.com/diamond-search?a_aid=69d7c31a91b8d&a_cid=55e51e63&chan=blog-informational"
          target="_blank" rel="sponsored noopener noreferrer"
          style={{ display: "block", width: "100%", background: "#141414", color: "#fff", fontFamily: "var(--body)", fontSize: "0.72rem", fontWeight: 600, textAlign: "center", padding: "13px", textDecoration: "none", letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: "10px" }}>
          Search Diamonds →
        </a>
        <p style={{ fontFamily: "var(--body)", fontSize: "0.72rem", color: "#bbb", textAlign: "center" }}>
          Affiliate link — no extra cost to you
        </p>
      </div>

      {/* Author */}
      <div itemScope itemType="https://schema.org/Person" style={{ padding: "1.5rem", background: "var(--cream)" }}>
        <meta itemProp="url" content="https://diamondcritics.com/about-farzana" />
        <meta itemProp="image" content="https://diamondcritics.com/images/farzana-hasan-headshot-imagee.jpg" />
        <p style={{ fontFamily: "var(--body)", fontSize: "0.68rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "#aaa", marginBottom: "0.75rem" }}>
          Written by
        </p>
        <p itemProp="name" style={{ fontFamily: "var(--heading)", fontSize: "1.15rem", fontWeight: 300, color: "#111", marginBottom: "3px" }}>
          Farzana Hasan
        </p>
        <p itemProp="jobTitle" style={{ fontFamily: "var(--heading)", fontStyle: "italic", color: "var(--gold)", fontSize: "0.82rem", marginBottom: "0.75rem" }}>
          Diamond Expert
        </p>
        <p itemProp="description" style={{ fontFamily: "var(--body)", fontSize: "0.78rem", color: "#888", lineHeight: 1.6, marginBottom: "0.75rem" }}>
          Skeptical, data-backed diamond analysis. No sponsored content.
        </p>
        <Link href="/about-farzana"
          style={{ fontFamily: "var(--body)", fontSize: "0.72rem", fontWeight: 600, letterSpacing: "0.14em", textTransform: "uppercase", color: "#111", textDecoration: "none", borderBottom: "1px solid #111", paddingBottom: "2px" }}>
          Full Bio →
        </Link>
      </div>

    </div>
  );
}

export default function PostContent({ type, data, related }: Props) {
  const post = data as Post;
  const readTime = estimateReadTime(data.contentHtml);
  const { toc, html: tocHtml } = buildToc(data.contentHtml);
  const contentHtml = type === "post"
    ? injectPinterestButtons(tocHtml, data.slug)
    : tocHtml;

  return (
    <div style={{ fontFamily: "var(--body)" }}>

      {/* Reading progress bar — posts only */}
      {type === "post" && <ReadingProgress />}

      {/* ── Dark hero ─────────────────────────────────────── */}
      <div style={{ background: "#141414", padding: "4rem 0 3.5rem" }}>
        <div style={wrap}>

          {/* Breadcrumb */}
          <nav style={{ display: "flex", alignItems: "center", gap: "8px", fontFamily: "var(--body)", fontSize: "0.72rem", color: "rgba(255,255,255,0.35)", marginBottom: "2rem" }}>
            <Link href="/" style={{ color: "rgba(255,255,255,0.35)", textDecoration: "none" }}>Home</Link>
            {type === "post" && post.category && (
              <>
                <span>/</span>
                <Link href={`/category/${post.category}`} style={{ color: "rgba(255,255,255,0.35)", textDecoration: "none" }}>
                  {categoryLabels[post.category] ?? post.category}
                </Link>
              </>
            )}
            <span>/</span>
            <span style={{ color: "rgba(255,255,255,0.55)" }}>{data.title}</span>
          </nav>

          {/* Category badge + read time */}
          {type === "post" && post.category && (
            <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "2rem" }}>
              <span style={{ fontFamily: "var(--body)", fontSize: "0.68rem", fontWeight: 600, letterSpacing: "0.16em", textTransform: "uppercase", color: "#fff", border: "1px solid #444", padding: "4px 12px" }}>
                {catShort[post.category] ?? post.category}
              </span>
              <span style={{ fontFamily: "var(--body)", fontSize: "0.72rem", color: "rgba(255,255,255,0.4)" }}>
                {readTime} min read
              </span>
            </div>
          )}

          {/* Big white heading */}
          <h1 style={{
            fontFamily: "var(--heading)",
            fontWeight: 300,
            color: "#fff",
            lineHeight: 1.05,
            letterSpacing: "-0.025em",
            fontSize: "clamp(2.2rem, 5vw, 4rem)",
            maxWidth: "900px",
            marginBottom: "2rem",
          }}>
            {data.title}
          </h1>

          {/* Excerpt */}
          {type === "post" && post.excerpt && (
            <p style={{
              fontFamily: "var(--body)",
              fontSize: "1.05rem",
              color: "rgba(255,255,255,0.6)",
              lineHeight: 1.75,
              maxWidth: "640px",
              marginBottom: "2.5rem",
            }}>
              {post.excerpt}
            </p>
          )}

          {/* Divider */}
          <div style={{ borderTop: "1px solid #333", marginBottom: "2rem" }} />

          {/* Author + date */}
          {type === "post" && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                <div style={{ width: "40px", height: "40px", background: "var(--gold)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--body)", fontSize: "0.85rem", fontWeight: 600, color: "#fff", flexShrink: 0 }}>
                  F
                </div>
                <div>
                  <p style={{ fontFamily: "var(--heading)", fontSize: "0.95rem", fontWeight: 300, color: "#fff" }}>Farzana Hasan</p>
                  <p style={{ fontFamily: "var(--body)", fontSize: "0.72rem", color: "rgba(255,255,255,0.4)" }}>
                    Diamond Expert · DiamondCritics.com
                  </p>
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                {post.updatedAt ? (
                  <>
                    <p style={{ fontFamily: "var(--body)", fontSize: "0.72rem", color: "rgba(255,255,255,0.55)", marginBottom: "2px" }}>
                      Updated{" "}
                      {new Date(post.updatedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                    </p>
                    {post.publishedAt && (
                      <p style={{ fontFamily: "var(--body)", fontSize: "0.65rem", color: "rgba(255,255,255,0.3)" }}>
                        Published{" "}
                        {new Date(post.publishedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                      </p>
                    )}
                  </>
                ) : (
                  post.publishedAt && (
                    <p style={{ fontFamily: "var(--body)", fontSize: "0.72rem", color: "rgba(255,255,255,0.4)" }}>
                      {new Date(post.publishedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                    </p>
                  )
                )}
              </div>
            </div>
          )}

          {/* Share buttons — hero */}
          {type === "post" && (
            <div style={{ marginTop: "1.5rem" }}>
              <ShareButtons url={`https://diamondcritics.com/${data.slug}`} title={data.title} dark={true} />
            </div>
          )}

        </div>
      </div>

      {/* ── James Allen Sale Banner ─────────────────────── */}
      {type === "post" && (
        <div style={{ background: "#000" }}>
          <JamesAllenBanner />
        </div>
      )}

      {/* ── Article body + sidebar ───────────────────────── */}
      <div style={{ background: "#fff", padding: "4rem 0 5rem" }}>
        <div style={wrap}>
          <div className="article-grid">

            {/* Main article */}
            <article>
              {/* Featured image — skip if content already contains this image (avoids duplicate) */}
              {type === "post" && post.featuredImage && !contentHtml.slice(0, 2000).includes(post.featuredImage.split("/").pop() ?? "") && (
                <div style={{ marginBottom: "2.5rem", borderRadius: "4px", overflow: "hidden" }}>
                  <Image
                    src={post.featuredImage}
                    alt={post.title}
                    title={post.title}
                    width={1200}
                    height={800}
                    sizes="(max-width: 768px) 100vw, 800px"
                    quality={80}
                    preload
                    overrideSrc={post.featuredImage}
                    style={{ width: "100%", height: "auto", display: "block" }}
                  />
                </div>
              )}
              {(() => {
                const firstH2 = contentHtml.indexOf("<h2");
                // Split at the second H2 so DiamondQuiz appears after the TL;DR section
                const secondH2 = firstH2 >= 0 ? contentHtml.indexOf("<h2", firstH2 + 4) : -1;
                const splitAt = secondH2 > 0 ? secondH2 : firstH2;
                if (type === "post" && splitAt > 0) {
                  const intro = contentHtml.slice(0, splitAt);
                  const body = contentHtml.slice(splitAt);
                  // Inject deal CTA at the nearest H2 after the body midpoint
                  const mid = Math.floor(body.length / 2);
                  const ctaSplit = body.indexOf("<h2", mid);
                  const body1 = ctaSplit > 0 ? body.slice(0, ctaSplit) : body;
                  const body2 = ctaSplit > 0 ? body.slice(ctaSplit) : "";
                  return (
                    <>
                      <div className="prose-article" dangerouslySetInnerHTML={{ __html: intro }} />
                      <CalcCallout slug={post.slug} category={post.category} />
                      <DiamondQuiz />
                      <div className="prose-article" dangerouslySetInnerHTML={{ __html: body1 }} />
                      <BluenileDealsCTA />
                      <div className="prose-article" dangerouslySetInnerHTML={{ __html: body2 }} />
                    </>
                  );
                }
                return <div className="prose-article" dangerouslySetInnerHTML={{ __html: contentHtml }} />;
              })()}

              {/* Expert verdict */}
              {type === "post" && (
                <div style={{ marginTop: "4rem", borderTop: "1px solid #f0f0f0", paddingTop: "2.5rem" }}>
                  <p style={{ fontFamily: "var(--body)", fontSize: "0.68rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "#888", marginBottom: "1rem" }}>
                    Expert Verdict
                  </p>
                  <blockquote>
                    <p>
                      Always audit the stone individually — no grade replaces seeing the actual diamond.
                      The certificate tells you what to look for. Your eyes tell you whether to buy.
                    </p>
                  </blockquote>
                  <p style={{ marginTop: "1rem", fontFamily: "var(--heading)", fontStyle: "italic", fontSize: "0.85rem", color: "#888" }}>
                    — Farzana Hasan, Diamond Expert · DiamondCritics.com
                  </p>
                </div>
              )}

              {/* Share buttons — bottom of article */}
              {type === "post" && (
                <div style={{ marginTop: "3rem", paddingTop: "2rem", borderTop: "1px solid #f0f0f0" }}>
                  <ShareButtons url={`https://diamondcritics.com/${data.slug}`} title={data.title} />
                </div>
              )}

              {/* Blue Nile CTA — mobile only */}
              <div className="article-mobile-cta" style={{ marginTop: "3rem", border: "1px solid #111", padding: "1.5rem" }}>
                <p style={{ fontFamily: "var(--body)", fontSize: "0.68rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "#888", marginBottom: "8px" }}>
                  Audited Retailer
                </p>
                <h3 style={{ fontFamily: "var(--heading)", fontSize: "1.25rem", fontWeight: 300, color: "#111", marginBottom: "1rem" }}>
                  Search Blue Nile — 200,000+ GIA Diamonds
                </h3>
                <a href="https://www.bluenile.com/diamond-search?a_aid=69d7c31a91b8d&a_cid=55e51e63&chan=blog-informational"
                  target="_blank" rel="sponsored noopener noreferrer"
                  style={{ display: "block", width: "100%", background: "#141414", color: "#fff", fontFamily: "var(--body)", fontSize: "0.72rem", fontWeight: 600, textAlign: "center", padding: "13px", textDecoration: "none", letterSpacing: "0.14em", textTransform: "uppercase" }}>
                  Search Diamonds →
                </a>
              </div>
            </article>

            {/* Sidebar */}
            <aside className="article-sidebar-wrap">
              <BlueNileSidebar toc={toc} />
            </aside>

          </div>

          {/* Related posts */}
          {related && related.length > 0 && (
            <section style={{ marginTop: "5rem", paddingTop: "3rem", borderTop: "1px solid #f0f0f0" }}>
              <h2 style={{ fontFamily: "var(--heading)", fontWeight: 300, fontSize: "clamp(1.5rem, 3vw, 2.2rem)", marginBottom: "2.5rem", color: "#111" }}>
                Related <em style={{ fontStyle: "italic", color: "var(--gold)" }}>Guides</em>
              </h2>
              <div className="related-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "2rem" }}>
                {related.map((p) => (
                  <Link key={p.slug} href={`/${p.slug}`} style={{ textDecoration: "none", display: "block" }}>
                    {p.featuredImage && (
                      <div style={{ aspectRatio: "3/2", overflow: "hidden", marginBottom: "1rem", background: "#f0f0f0", position: "relative" }}>
                        <Image src={p.featuredImage} alt={p.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          style={{ objectFit: "cover" }}
                          loading="lazy"
                          quality={75}
                        />
                      </div>
                    )}
                    <p style={{ fontFamily: "var(--body)", fontSize: "0.68rem", letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "8px" }}>
                      {categoryLabels[p.category] ?? p.category}
                    </p>
                    <h3 style={{ fontFamily: "var(--heading)", fontWeight: 300, fontSize: "1.15rem", color: "#111", lineHeight: 1.3 }}>
                      {p.title}
                    </h3>
                  </Link>
                ))}
              </div>
            </section>
          )}

        </div>
      </div>

    </div>
  );
}
