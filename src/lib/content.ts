import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { marked } from "marked";

const postsDir = path.join(/*turbopackIgnore: true*/ process.cwd(), "content/posts");
const pagesDir = path.join(/*turbopackIgnore: true*/ process.cwd(), "content/pages");
// retired posts whose text now lives inside an app page (e.g. diamond-prices → /diamond-prices); not listed as posts
const archiveDir = path.join(/*turbopackIgnore: true*/ process.cwd(), "content/archive");

// Configure marked for clean, safe output
marked.use({
  gfm: true,
  breaks: false,
});

export interface PostMeta {
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  updatedAt: string;
  category: string;
  subcategory: string;
  seoTitle: string;
  seoDescription: string;
  featuredImage: string;
}

export interface Post extends PostMeta {
  contentHtml: string;
}

export interface PageMeta {
  slug: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
}

export interface Page extends PageMeta {
  contentHtml: string;
}

// ── Dynamic shortcodes ────────────────────────────────────────
// Usage in any .mdoc file: {{month}}, {{year}}, {{month_year}}, {{date}}
// Posts using shortcodes automatically get dateModified = today (signals freshness to Google)
const _now = new Date();
const SHORTCODE_MAP: Record<string, string> = {
  "{{year}}":       _now.getFullYear().toString(),
  "{{month}}":      _now.toLocaleString("en-US", { month: "long" }),
  "{{month_year}}": _now.toLocaleString("en-US", { month: "long", year: "numeric" }),
  "{{date}}":       _now.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
};
const SHORTCODE_RE = /\{\{(year|month|month_year|date)\}\}/g;

function applyShortcodes(text: string): string {
  return text.replace(SHORTCODE_RE, (match) => SHORTCODE_MAP[match] ?? match);
}

function readDir(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.match(/\.(mdoc|mdx|md)$/));
}

export function getAllPostSlugs(): string[] {
  return readDir(postsDir).map((f) => f.replace(/\.(mdoc|mdx|md)$/, ""));
}

export function getAllPageSlugs(): string[] {
  return readDir(pagesDir).map((f) => f.replace(/\.(mdoc|mdx|md)$/, ""));
}

function decodeEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&apos;/g, "'");
}

function rewriteContentImages(html: string): string {
  return html;
}

// Convert {% image src="..." alt="..." width=N height=N /%} into <img> tags
// before passing to marked, since marked doesn't know Markdoc syntax.
function processMarkdocImages(content: string): string {
  return content.replace(
    /\{%\s*image\s+src="([^"]+)"\s+alt="([^"]+)"\s+width=(\d+)\s+height=(\d+)\s*\/?%\}/g,
    (_, src, alt, width, height) =>
      `<img src="${src}" alt="${alt}" width="${width}" height="${height}" loading="lazy" style="max-width:100%;height:auto;display:block;margin:2rem auto;" />`
  );
}

// Opens every link in a new tab — required for all post links (affiliate + internal).
function addTargetBlank(html: string): string {
  return html.replace(/<a /gi, '<a target="_blank" rel="noopener noreferrer" ');
}

// Automatically appends affiliate ID to every Blue Nile link in a post.
// Works whether the link was pasted from Blue Nile's site or typed manually.
// Uses chan=blue_nile_reviews for review posts, chan=blog-informational for everything else.
function addBluenileAffiliate(html: string, category = ""): string {
  const chan = category === "diamond-retailer-reviews" ? "blue_nile_reviews" : "blog-informational";
  return html.replace(
    /href="(https?:\/\/(?:www\.)?bluenile\.com[^"]*)"/gi,
    (_, url: string) => {
      if (url.includes("a_aid=")) return `href="${url}"`; // already tagged
      const sep = url.includes("?") ? "&" : "?";
      return `href="${url}${sep}a_aid=69d7c31a91b8d&a_cid=55e51e63&chan=${chan}"`;
    }
  );
}

function readFile(
  dir: string,
  slug: string
): { data: Record<string, any>; contentHtml: string } | null {
  const exts = [".mdoc", ".mdx", ".md"];
  for (const ext of exts) {
    const filePath = path.join(dir, `${slug}${ext}`);
    if (!fs.existsSync(filePath)) continue;
    const raw = fs.readFileSync(filePath, "utf-8");
    const { data, content } = matter(raw);
    // Always resolve updatedAt — fix {{date}} placeholder or missing value regardless of body content
    if (!data.updatedAt || /\{\{/.test(String(data.updatedAt))) {
      data.updatedAt = _now.toISOString().slice(0, 10);
    }
    // Guard: publishedAt must never contain a shortcode — it would render as "Invalid Date"
    if (data.publishedAt && /\{\{/.test(String(data.publishedAt))) {
      data.publishedAt = _now.toISOString().slice(0, 10);
    }
    // Reset regex state after any prior .test() calls
    if (SHORTCODE_RE.test(content)) {
      SHORTCODE_RE.lastIndex = 0;
    }
    // Apply shortcodes, convert {% image %} tags, then ensure blank line before headings
    const processed = processMarkdocImages(applyShortcodes(content)).replace(/([^\n])\n(#{1,6} )/g, "$1\n\n$2");
    // Apply shortcodes to frontmatter text fields too
    for (const key of ["title", "description", "excerpt", "seoTitle", "seoDescription"]) {
      if (typeof data[key] === "string") data[key] = applyShortcodes(data[key]);
    }
    const contentHtml = addTargetBlank(
      addBluenileAffiliate(
        rewriteContentImages(marked.parse(processed) as string),
        data.category
      )
    );
    return { data, contentHtml };
  }
  return null;
}

/** A retired post's frontmatter and rendered HTML (same pipeline as posts), for an app page that carries its text. */
export function getArchivedPost(slug: string): { data: Record<string, unknown>; contentHtml: string } | null {
  return readFile(archiveDir, slug);
}

export function getPostBySlug(slug: string): Post | null {
  const result = readFile(postsDir, slug);
  if (!result) return null;
  const { data, contentHtml } = result;
  return {
    slug,
    title: decodeEntities(data.title ?? slug),
    excerpt: decodeEntities(data.excerpt ?? ""),
    publishedAt: data.publishedAt ?? "",
    updatedAt: data.updatedAt ?? "",
    category: data.category ?? "diamond-buying-guides",
    subcategory: data.subcategory ?? "",
    seoTitle: decodeEntities(data.seoTitle ?? data.title ?? slug),
    seoDescription: decodeEntities(data.seoDescription ?? data.description ?? data.excerpt ?? ""),
    featuredImage: data.featuredImage ?? "",
    contentHtml,
  };
}

export function getPageBySlug(slug: string): Page | null {
  const result = readFile(pagesDir, slug);
  if (!result) return null;
  const { data, contentHtml } = result;
  return {
    slug,
    title: decodeEntities(data.title ?? slug),
    seoTitle: decodeEntities(data.seoTitle ?? data.title ?? slug),
    seoDescription: decodeEntities(data.seoDescription ?? ""),
    contentHtml,
  };
}

export function getAllPosts(): PostMeta[] {
  return getAllPostSlugs()
    .map((slug) => getPostBySlug(slug))
    .filter(Boolean)
    .sort((a, b) => (a!.publishedAt < b!.publishedAt ? 1 : -1)) as PostMeta[];
}

// ── Fast metadata-only reader (no markdown parse) ─────────────────────────
// Used by layout, search, listings — anywhere that doesn't need contentHtml.
// Skips marked.parse() entirely → ~50x faster than getAllPosts().
// Module-level cache: computed once per Worker instance, instant on every
// subsequent request within the same instance.
let _metaCache: PostMeta[] | null = null;

function readFileMeta(slug: string): PostMeta | null {
  const exts = [".mdoc", ".mdx", ".md"];
  for (const ext of exts) {
    const filePath = path.join(postsDir, `${slug}${ext}`);
    if (!fs.existsSync(filePath)) continue;
    const raw = fs.readFileSync(filePath, "utf-8");
    const { data } = matter(raw);
    // Same date rules as readFile, so lists and the sitemap never carry a raw {{date}} placeholder
    if (!data.updatedAt || /\{\{/.test(String(data.updatedAt))) data.updatedAt = _now.toISOString().slice(0, 10);
    if (data.publishedAt && /\{\{/.test(String(data.publishedAt))) data.publishedAt = _now.toISOString().slice(0, 10);
    for (const key of ["title", "description", "excerpt", "seoTitle", "seoDescription"]) {
      if (typeof data[key] === "string") data[key] = applyShortcodes(data[key]);
    }
    return {
      slug,
      title: decodeEntities(data.title ?? slug),
      excerpt: decodeEntities(data.excerpt ?? ""),
      publishedAt: data.publishedAt ?? "",
      updatedAt: data.updatedAt ?? "",
      category: data.category ?? "diamond-buying-guides",
      subcategory: data.subcategory ?? "",
      seoTitle: decodeEntities(data.seoTitle ?? data.title ?? slug),
      seoDescription: decodeEntities(data.seoDescription ?? data.description ?? data.excerpt ?? ""),
      featuredImage: data.featuredImage ?? "",
    };
  }
  return null;
}

export function getAllPostsMeta(): PostMeta[] {
  if (_metaCache) return _metaCache;
  _metaCache = getAllPostSlugs()
    .map((slug) => readFileMeta(slug))
    .filter(Boolean)
    .sort((a, b) => (a!.publishedAt < b!.publishedAt ? 1 : -1)) as PostMeta[];
  return _metaCache;
}

export function getPostsByCategory(category: string): PostMeta[] {
  return getAllPostsMeta().filter((p) => p.category === category);
}

export function getPostsBySubcategory(subcategory: string): PostMeta[] {
  return getAllPostsMeta().filter((p) => p.subcategory === subcategory);
}

export function getRelatedPosts(currentSlug: string, category: string, count = 3): PostMeta[] {
  return getAllPostsMeta()
    .filter((p) => p.slug !== currentSlug && p.category === category)
    .slice(0, count);
}
