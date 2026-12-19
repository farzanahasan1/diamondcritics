import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // merged from the old public/robots.txt (removed: it overrode this file, so the image sitemap was never listed)
      disallow: [
        "/keystatic/",
        "/api/",
        "/community/",
        "/category/*/feed/",
        "/category/*/page/",
      ],
    },
    sitemap: [
      "https://diamondcritics.com/sitemap.xml",
      "https://diamondcritics.com/image-sitemap.xml",
    ],
  };
}
