// Lab-grown price coverage per shape. Each shape has ONE page for "lab grown <shape> diamond (price)": the existing
// lab-grown post (it gets a live price block, see LabPriceBlock) or, for heart (no post), its own page.
// HUB_PATH is the /diamond-prices page; it carries the retired "Diamond Prices" post text (content/archive/diamond-prices.mdoc).
// Shared by the hub, the posts, the sitemap and IndexNow, so links never drift.
export const LAB_PRICE_SHAPES = ["round", "oval", "cushion", "emerald", "pear", "princess", "radiant", "asscher", "marquise", "heart"] as const;
export type LabPriceShape = (typeof LAB_PRICE_SHAPES)[number];

/** the words people search, e.g. "Oval", "Cushion Cut", "Heart Shaped" */
export const LAB_PRICE_NAME: Record<LabPriceShape, string> = {
  round: "Round", oval: "Oval", cushion: "Cushion Cut", emerald: "Emerald Cut", pear: "Pear", princess: "Princess Cut",
  radiant: "Radiant Cut", asscher: "Asscher Cut", marquise: "Marquise", heart: "Heart Shaped",
};
export const HUB_PATH = "/diamond-prices";
/** existing lab-grown posts (content/posts/<slug>.mdoc) that carry the live lab price block */
export const LAB_POST_SLUG: Partial<Record<LabPriceShape, string>> = {
  round: "lab-grown-round-diamond", oval: "lab-grown-oval-diamond", cushion: "lab-grown-cushion-cut-diamond",
  emerald: "lab-grown-emerald-cut-diamond", pear: "lab-grown-pear-diamond", princess: "lab-grown-princess-cut-diamond",
  radiant: "lab-grown-radiant-cut-diamond", asscher: "lab-grown-asscher-cut-diamond", marquise: "lab-grown-marquise-diamond",
};
/** shapes with no lab post get their own page */
export const LAB_PAGE_SLUG: Partial<Record<LabPriceShape, string>> = {};

/** the one page that owns "lab grown <shape> diamond price" */
export const labGuidePath = (shape: LabPriceShape) =>
  LAB_POST_SLUG[shape] ? `/${LAB_POST_SLUG[shape]}` : `/${LAB_PAGE_SLUG[shape]}`;
/** which shape a post slug is the lab-grown guide for (for the live block) */
export const labShapeForPost = (slug: string): LabPriceShape | null =>
  (Object.entries(LAB_POST_SLUG).find(([, s]) => s === slug)?.[0] as LabPriceShape | undefined) ?? null;
/** app pages to add to the sitemap: the hub and its 20 shape price pages */
export const ALL_PRICE_PAGES = [HUB_PATH, ...(["natural", "lab-grown"] as const).flatMap((o) => LAB_PRICE_SHAPES.map((s) => `${HUB_PATH}/${o}/${s}`))];
