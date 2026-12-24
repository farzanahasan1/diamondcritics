import type { MetadataRoute } from "next";
import { getAllPostsMeta } from "@/lib/content";
import { ALL_PRICE_PAGES } from "@/lib/labPricePages";

const BASE = "https://diamondcritics.com";
// Google rejects anything but a W3C date (YYYY-MM-DD, optionally with time); a bad value falls back to the next one
const validDate = (v: unknown): string | undefined => {
  const t = v instanceof Date ? v.toISOString() : typeof v === "string" ? v.trim() : "";
  return /^\d{4}-\d{2}-\d{2}(T[\d:.]+(Z|[+-]\d{2}:\d{2})?)?$/.test(t) && !isNaN(Date.parse(t)) ? t : undefined;
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = getAllPostsMeta().map((p) => ({
    url: `${BASE}/${p.slug}`,
    lastModified: validDate(p.updatedAt) ?? validDate(p.publishedAt) ?? new Date().toISOString(),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE, lastModified: new Date(), changeFrequency: "weekly", priority: 1.0 },
    { url: `${BASE}/blog`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/about-farzana`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.5 },
    { url: `${BASE}/contact`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE}/calculators`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/diamond-price-calculator`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE}/engagement-ring-cost-calculator`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/diamond-price-checker`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/diamond-comparison-tool`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/engagement-ring-payment-calculator`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/diamond-stud-earrings-price-calculator`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/tennis-necklace-price-calculator`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/wedding-band-price-calculator`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/diamond-size-on-hand`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/ring-size-chart`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/diamond-resale-value-calculator`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE}/sapphire-value-calculator`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/ruby-value-calculator`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/emerald-value-calculator`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/pearl-value-calculator`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/emerald-cut-diamond-price-calculator`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/round-diamond-price-calculator`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/oval-diamond-price-calculator`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/cushion-cut-diamond-price-calculator`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/pear-diamond-price-calculator`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/heart-diamond-price-calculator`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/princess-cut-diamond-price-calculator`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/radiant-cut-diamond-price-calculator`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/asscher-cut-diamond-price-calculator`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/marquise-diamond-price-calculator`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/lab-diamond-price-calculator`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/colored-diamond-price-calculator`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    // lab-grown price pages for shapes with no lab post (heart)
    ...ALL_PRICE_PAGES.map((p) => ({ url: `${BASE}${p}`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.8 })),
    ...["pink", "red", "blue", "yellow", "green", "purple", "orange", "brown"].map((c) => ({
      url: `${BASE}/${c}-diamond-price-calculator`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.8,
    })),
  ];

  const categoryPages: MetadataRoute.Sitemap = [
    "cushion-cut-diamond",
    "oval-cut-diamond",
    "round-cut-diamond",
    "princess-cut-diamond",
    "pear-cut-diamond",
    "emerald-cut-diamond",
    "diamond-buying-guides",
    "diamond-retailer-reviews",
    "blue-nile",
    "gemstone-guides",
    "market-value-price-trends",
    "radiant-cut-diamond",
    "asscher-cut-diamond",
    "marquise-cut-diamond",
    "diamond-clarity",
  ].map((slug) => ({
    url: `${BASE}/category/${slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [
    ...staticPages,
    ...categoryPages,
    ...posts,
  ];
}
