import fs from "fs";
import path from "path";
import matter from "gray-matter";

// Pre-render at build time — avoids fs.readdirSync in Cloudflare Workers runtime
export const dynamic = "force-static";

const BASE = "https://diamondcritics.com";
const postsDir = path.join(/*turbopackIgnore: true*/ process.cwd(), "content/posts");
const appDir = path.join(/*turbopackIgnore: true*/ process.cwd(), "src/app");
const publicDir = path.join(/*turbopackIgnore: true*/ process.cwd(), "public");
// App pages (calculators etc.) are not in content/, so list their images here too: the page's own
// /images/<page>.jpg feature image (colored calculators build that path from their slug) plus any image the page
// names directly. Social-share copies (/images/og/, *-og.jpg) and logos are left out.
const SKIP_APP = new Set(["api", "keystatic", "blog", "category"]);
const titleCase = (slug: string) => slug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
function appPageEntries(): Array<{ slug: string; images: Array<{ loc: string; title: string; caption: string }> }> {
  const out: Array<{ slug: string; images: Array<{ loc: string; title: string; caption: string }> }> = [];
  for (const d of fs.readdirSync(appDir, { withFileTypes: true })) {
    if (!d.isDirectory() || /[[(_.]/.test(d.name) || SKIP_APP.has(d.name)) continue;
    const pageFile = path.join(appDir, d.name, "page.tsx");
    if (!fs.existsSync(pageFile)) continue;
    const src = fs.readFileSync(pageFile, "utf-8");
    const title = titleCase(d.name);
    const refs = new Set<string>();
    if (fs.existsSync(path.join(publicDir, "images", `${d.name}.jpg`))) refs.add(`/images/${d.name}.jpg`);
    for (const m of src.matchAll(/\/images\/[A-Za-z0-9._/-]+\.(?:jpg|jpeg|png|webp)/g)) {
      const r = m[0];
      if (r.startsWith("/images/og/") || /-og\.|logo|diamondcritics-og/.test(r)) continue;
      if (fs.existsSync(path.join(publicDir, r))) refs.add(r);
    }
    if (!refs.size) continue;
    out.push({ slug: d.name, images: [...refs].map((r) => {
      const alt = src.match(new RegExp(`src=["{\`]*${r.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["}\`]*[^>]*?alt=["{]([^"}]+)`))?.[1];
      return { loc: `${BASE}${r}`, title: escapeXml(title), caption: escapeXml(alt && !alt.includes("${") ? alt : `${title} — DiamondCritics.com`) };
    }) });
  }
  return out;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function extractInlineImages(content: string): Array<{ loc: string; title: string }> {
  const images: Array<{ loc: string; title: string }> = [];
  const seen = new Set<string>();

  // 1. Markdown syntax: ![alt text](/images/filename.avif)
  const mdRe = /!\[([^\]]*)\]\((\/images\/[^)\s]+)\)/g;
  let match: RegExpExecArray | null;
  while ((match = mdRe.exec(content)) !== null) {
    const loc = `${BASE}${match[2]}`;
    if (!seen.has(loc)) {
      seen.add(loc);
      images.push({ loc, title: match[1].trim() });
    }
  }

  // 2. HTML img tags: <img src="/images/..." alt="..." ...>
  const htmlRe = /<img[^>]+src="(\/images\/[^"]+)"[^>]*(?:alt="([^"]*)")?[^>]*>/gi;
  while ((match = htmlRe.exec(content)) !== null) {
    const loc = `${BASE}${match[1]}`;
    if (!seen.has(loc)) {
      seen.add(loc);
      images.push({ loc, title: (match[2] ?? "").trim() });
    }
  }

  // 3. External product images — Markdown linked: [![alt](https://ion.bluenile.com/...)](link)
  const extMdRe = /!\[([^\]]*)\]\((https:\/\/ion\.bluenile\.com[^)\s]+)\)/g;
  while ((match = extMdRe.exec(content)) !== null) {
    const loc = match[2];
    if (!seen.has(loc)) {
      seen.add(loc);
      images.push({ loc, title: match[1].trim() });
    }
  }

  // 4. External product images in HTML img tags
  const extHtmlRe = /<img[^>]+src="(https:\/\/ion\.bluenile\.com[^"]+)"[^>]*(?:alt="([^"]*)")?[^>]*>/gi;
  while ((match = extHtmlRe.exec(content)) !== null) {
    const loc = match[1];
    if (!seen.has(loc)) {
      seen.add(loc);
      images.push({ loc, title: (match[2] ?? "").trim() });
    }
  }

  return images;
}

export async function GET() {
  const files = fs
    .readdirSync(postsDir)
    .filter((f) => f.endsWith(".mdoc"))
    .sort();

  const urlEntries: string[] = [];

  for (const file of files) {
    const raw = fs.readFileSync(path.join(postsDir, file), "utf-8");
    const { data, content } = matter(raw);

    if (data.draft) continue;

    const slug = file.replace(/\.mdoc$/, "");
    const postTitle = (data.title as string | undefined) ?? slug;
    const featuredImage = data.featuredImage as string | undefined;

    const images: Array<{ loc: string; title: string; caption?: string }> = [];

    if (featuredImage) {
      images.push({
        loc: `${BASE}${featuredImage}`,
        title: escapeXml(postTitle),
        caption: escapeXml(`${postTitle} — DiamondCritics.com`),
      });
    }

    for (const img of extractInlineImages(content)) {
      images.push({
        loc: img.loc,
        title: escapeXml(img.title || postTitle),
        caption: escapeXml(img.title || postTitle),
      });
    }

    if (images.length === 0) continue;

    const imageXml = images
      .map(
        (img) => `    <image:image>
      <image:loc>${img.loc}</image:loc>
      <image:title>${img.title}</image:title>${
        img.caption ? `\n      <image:caption>${img.caption}</image:caption>` : ""
      }
    </image:image>`
      )
      .join("\n");

    urlEntries.push(`  <url>
    <loc>${BASE}/${slug}</loc>
${imageXml}
  </url>`);
  }

  for (const page of appPageEntries()) {
    urlEntries.push(`  <url>
    <loc>${BASE}/${page.slug}</loc>
${page.images.map((img) => `    <image:image>
      <image:loc>${img.loc}</image:loc>
      <image:title>${img.title}</image:title>
      <image:caption>${img.caption}</image:caption>
    </image:image>`).join("\n")}
  </url>`);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urlEntries.join("\n")}
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
