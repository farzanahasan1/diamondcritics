import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getPostsByCategory, getPostsBySubcategory } from "@/lib/content";

const categoryLabels: Record<string, string> = {
  "diamond-buying-guides": "Diamond Buying Guides",
  "diamond-retailer-reviews": "Diamond Retailer Reviews",
  "blue-nile": "Blue Nile Reviews",
  "gemstone-guides": "Gemstone Guides",
  "market-value-price-trends": "Market Value & Price Trends",
  "round-cut-diamond": "Round Cut Diamond",
  "princess-cut-diamond": "Princess Cut Diamond",
  "oval-cut-diamond": "Oval Cut Diamond",
  "pear-cut-diamond": "Pear Cut Diamond",
  "cushion-cut-diamond": "Cushion Cut Diamond",
  "emerald-cut-diamond": "Emerald Cut Diamond",
  "radiant-cut-diamond": "Radiant Cut Diamond",
  "asscher-cut-diamond": "Asscher Cut Diamond",
  "marquise-cut-diamond": "Marquise Cut Diamond",
  "mens-diamond-rings": "Men's Diamond Rings",
  "diamond-clarity": "Diamond Clarity Guide",
};

const categoryDescriptions: Record<string, string> = {
  "diamond-buying-guides": "Data-backed guides on the 4 Cs, certifications, and what to actually look for before you buy.",
  "diamond-retailer-reviews": "Independent audits of online diamond retailers — pricing, inventory, and customer experience.",
  "blue-nile": "Independent audits of Blue Nile rings, earrings, bracelets, men's jewelry, and lab-grown collections with real prices.",
  "gemstone-guides": "Expert analysis of sapphires, rubies, emeralds, and other precious stones.",
  "market-value-price-trends": "Real price data, resale trends, and what's happening in the diamond market right now.",
  "round-cut-diamond": "Farzana Hasan's complete round brilliant guide series — 1ct price audit, settings comparison, hearts & arrows verdict, lab-grown savings, and round vs oval analysis.",
  "princess-cut-diamond": "Farzana Hasan's complete princess cut diamond series — 1ct price audit, corner clarity trap, ideal proportions, settings guide, and princess vs round analysis.",
  "oval-cut-diamond": "Farzana Hasan's complete oval cut diamond series — 1ct to 3ct price audits, the bow-tie effect explained, ideal L/W ratios, and real Blue Nile stone data.",
  "pear-cut-diamond": "Pear diamond buying guides by Farzana Hasan: solitaire settings from $1,255, three-stone rings from $1,820, ideal L/W ratios, bow-tie audit, and real Blue Nile prices by carat.",
  "cushion-cut-diamond": "Cushion cut diamond buying guides by Farzana Hasan: elongated vs standard cushion explained, real Blue Nile prices from $1,891 natural and $1,422 lab-grown, halo and solitaire settings, and carat-by-carat price audits.",
  "emerald-cut-diamond": "Emerald cut diamond buying guides by Farzana Hasan: the hall-of-mirrors effect explained, VS1 clarity rule, ideal L/W ratios, real certified market prices from 1ct to 5ct, settings, lab-grown savings, and every style covered.",
  "radiant-cut-diamond": "Radiant cut diamond buying guides by Farzana Hasan: 70-facet brilliance explained, VS2 clarity floor, elongated vs square radiant, real certified market prices from 1ct to 5ct natural and lab-grown, halo and solitaire settings, and every comparison covered.",
  "asscher-cut-diamond": "Asscher cut diamond buying guides by Farzana Hasan: Hall of Mirrors effect explained, VVS2 clarity rule, real certified prices from $2,464 at 1ct natural to $9,776 at 4ct lab-grown, step-cut settings, carat weight guide, and every shape comparison covered.",
  "marquise-cut-diamond": "53 marquise diamond buying guides by Farzana Hasan: bow-tie video check, L:W ratio sweet spot, color-metal lock, real certified prices from $2,084 under $3K to $4,909 under $5K, settings that protect pointed tips, lab vs natural comparison, and every shape covered.",
  "mens-diamond-rings": "Men's diamond ring buying guides by Farzana Hasan — 23 certified settings from $1,000 to $3,660, the Round Ratio for stone-to-band sizing, real GIA/IGI stone data, 4 taste signals, and channel vs solitaire compared.",
  "diamond-clarity": "GIA clarity grade guides by Farzana Hasan — VVS1 through SI2 analysed by cut shape, real eye-clean rates, inclusion type risk, and certified market prices so you never overpay for invisible flaws.",
};

const categorySeoTitles: Record<string, string> = {
  "pear-cut-diamond": "Pear Cut Diamond: Buying Guides, Settings & Prices",
  "cushion-cut-diamond": "Cushion Cut Diamond: Buying Guides, Prices & Settings",
  "emerald-cut-diamond": "Emerald Cut Diamond: Buying Guides, Prices & Settings",
  "radiant-cut-diamond": "Radiant Cut Diamond: Buying Guides, Prices & Settings",
  "asscher-cut-diamond": "Asscher Cut Diamond: Buying Guides, Prices & Settings",
  "marquise-cut-diamond": "Marquise Cut Diamond: Proportions, Prices & Settings",
  "mens-diamond-rings": "Men's Diamond Ring Guide: Settings, Stones & Real Prices",
  "diamond-clarity": "Diamond Clarity Guide: VVS1 to SI2 by Shape & Price",
};

const SUBCATEGORY_SLUGS = new Set(["blue-nile"]);

const wrap: React.CSSProperties = {
  maxWidth: "1280px",
  margin: "0 auto",
  padding: "0 2rem",
};

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return Object.keys(categoryLabels).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const label = categoryLabels[slug];
  if (!label) return {};
  const description = categoryDescriptions[slug] ?? `Expert guides on ${label.toLowerCase()} by Farzana Hasan, GIA Expert.`;
  const seoTitle = categorySeoTitles[slug] ?? label;
  const ogImage =
    slug === "pear-cut-diamond"
      ? { url: "https://diamondcritics.com/images/pear-shaped-diamond-ring.jpg", width: 1500, height: 1000 }
      : slug === "cushion-cut-diamond"
      ? { url: "https://diamondcritics.com/images/og/elongated-cushion-cut-diamond-featured.jpg", width: 1200, height: 630 }
      : slug === "emerald-cut-diamond"
      ? { url: "https://diamondcritics.com/images/Emerald-Cut-Diamond-The-Complete-2026-Buying-Guide-Hall-of-Mirrors-Prices-Clarity-Rules.jpg", width: 1500, height: 1000 }
      : slug === "radiant-cut-diamond"
      ? { url: "https://diamondcritics.com/images/Radiant-Cut-Diamond-The-Complete-Buying-Guide.jpg", width: 1500, height: 1000 }
      : slug === "asscher-cut-diamond"
      ? { url: "https://diamondcritics.com/images/asscher-diamond-buying-guide.jpg", width: 1500, height: 1000 }
      : slug === "marquise-cut-diamond"
      ? { url: "https://diamondcritics.com/images/marquise-cut-diamond-category.jpg", width: 1500, height: 1000 }
      : slug === "diamond-clarity"
      ? { url: "https://diamondcritics.com/images/diamond-clarity-guide-category.jpg", width: 1500, height: 1000 }
      : { url: "https://diamondcritics.com/images/diamondcritics-og.png", width: 1200, height: 630 };

  return {
    title: seoTitle,
    description,
    alternates: { canonical: `https://diamondcritics.com/category/${slug}` },
    openGraph: {
      title: `${seoTitle} | Diamond Critics`,
      description,
      url: `https://diamondcritics.com/category/${slug}`,
      type: "website",
      siteName: "Diamond Critics",
      images: [ogImage],
    },
    twitter: { card: "summary_large_image", title: seoTitle, description },
  };
}

const categoryH1s: Record<string, string> = {
  "pear-cut-diamond": "Pear Cut Diamond Rings: Complete Buying Guides",
  "cushion-cut-diamond": "Cushion Cut Diamond: Complete Buying Guides",
  "emerald-cut-diamond": "Emerald Cut Diamond: Complete Buying Guides",
  "radiant-cut-diamond": "Radiant Cut Diamond: Complete Buying Guides",
  "asscher-cut-diamond": "Asscher Cut Diamond: Complete Buying Guides",
  "marquise-cut-diamond": "Marquise Cut Diamond: Complete Buying Guides",
  "mens-diamond-rings": "Men's Diamond Rings: Complete Buying Guides",
  "diamond-clarity": "Diamond Clarity Guide: VVS1 to SI2 Explained by Shape",
};

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const label = categoryLabels[slug];
  if (!label) notFound();

  const posts = SUBCATEGORY_SLUGS.has(slug)
    ? getPostsBySubcategory(slug)
    : getPostsByCategory(slug);

  const h1 = categoryH1s[slug] ?? label;

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://diamondcritics.com" },
      { "@type": "ListItem", position: 2, name: label, item: `https://diamondcritics.com/category/${slug}` },
    ],
  };

  const itemListLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${label} — Complete Buying Guides`,
    description: categoryDescriptions[slug],
    url: `https://diamondcritics.com/category/${slug}`,
    numberOfItems: posts.length,
    itemListElement: posts.map((post, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `https://diamondcritics.com/${post.slug}`,
      name: post.title,
    })),
  };

  return (
    <div style={{ fontFamily: "var(--body)" }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListLd) }}
      />

      {/* ── Dark hero ── */}
      <div style={{ background: "#141414", padding: "4rem 0 3.5rem" }}>
        <div style={wrap}>
          <nav aria-label="Breadcrumb" style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.72rem", color: "rgba(255,255,255,0.35)", marginBottom: "2rem" }}>
            <Link href="/" style={{ color: "rgba(255,255,255,0.35)", textDecoration: "none" }}>Home</Link>
            <span>/</span>
            <span style={{ color: "rgba(255,255,255,0.55)" }}>{label}</span>
          </nav>

          <p style={{ fontSize: "0.68rem", fontWeight: 600, letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "1rem" }}>
            {posts.length} {posts.length === 1 ? "Guide" : "Guides"}
          </p>

          <h1 style={{
            fontFamily: "var(--heading)",
            fontWeight: 300,
            color: "#fff",
            fontSize: "clamp(2.2rem, 5vw, 3.75rem)",
            lineHeight: 1.08,
            letterSpacing: "-0.025em",
            maxWidth: "800px",
            marginBottom: "1.5rem",
          }}>
            {h1}
          </h1>

          <p style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "rgba(255,255,255,0.5)", maxWidth: "560px", lineHeight: 1.75 }}>
            {categoryDescriptions[slug]}
          </p>
        </div>
      </div>

      {/* ── Post grid ── */}
      <div style={{ background: "#fff", padding: "4rem 0 6rem" }}>
        <div style={wrap}>
          {posts.length === 0 ? (
            <p style={{ color: "#aaa", fontFamily: "var(--body)" }}>No guides in this category yet.</p>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "2.5rem" }} className="cat-grid">
              {posts.map((post) => (
                <Link key={post.slug} href={`/${post.slug}`} style={{ textDecoration: "none", display: "block" }}>
                  {post.featuredImage ? (
                    <div style={{ aspectRatio: "3/2", overflow: "hidden", marginBottom: "1.25rem", background: "#f5f5f5", position: "relative" }}>
                      <Image
                        src={post.featuredImage}
                        alt={post.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        style={{ objectFit: "cover", transition: "transform 0.4s ease" }}
                        loading="lazy"
                        quality={75}
                      />
                    </div>
                  ) : (
                    <div style={{ aspectRatio: "3/2", background: "#141414", marginBottom: "1.25rem" }} />
                  )}

                  <p style={{ fontFamily: "var(--body)", fontSize: "0.65rem", fontWeight: 600, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "0.5rem" }}>
                    {label}
                  </p>

                  <h2 style={{ fontFamily: "var(--heading)", fontWeight: 300, fontSize: "clamp(1.1rem, 2vw, 1.35rem)", color: "#111", lineHeight: 1.3, marginBottom: "0.75rem" }}>
                    {post.title}
                  </h2>

                  {post.excerpt && (
                    <p style={{ fontFamily: "var(--body)", fontSize: "0.85rem", color: "#777", lineHeight: 1.65, marginBottom: "1rem",
                      display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                      {post.excerpt}
                    </p>
                  )}

                  <span style={{ fontFamily: "var(--body)", fontSize: "0.72rem", fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "#111", borderBottom: "1px solid #111", paddingBottom: "2px" }}>
                    Read Guide →
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
