@AGENTS.md
@../diamondcritics-data/RANKONE-Requirements.md

# DiamondCritics.com — Claude Context

**Live site:** https://diamondcritics.com
**GitHub:** `github-farzana:farzanahasan1/diamondcritics` (private)
**Stack:** Next.js + Keystatic CMS, posts in `content/posts/*.mdoc`
**Hosting:** Cloudflare Workers (OpenNext)
**Author brand:** Farzana Hasan, diamond expert

## SESSION START — do this automatically, no user prompt needed

1. Read `/Users/mehedihasan/Projects/diamondcritics-data/blue-nile-diamonds-with-affiliate.md` — real stone IDs and prices for all posts
2. Say: "Ready. What post are we writing?"

The user never pastes files. You read everything yourself.

## Deploy — NEVER run locally

```bash
git add content/posts/your-post.mdoc public/images/your-post.jpg public/images/og/your-post.jpg
git commit -m "Add your-post"
git push origin main
# GitHub Actions builds + deploys in ~4 min. Done.
```

Never run `npm run deploy` locally. GitHub Actions is the only deploy path.
Only push when user explicitly says "push."

## Key Reference Files

- **Blue Nile diamond dataset:** `/Users/mehedihasan/Projects/diamondcritics-data/blue-nile-diamonds-with-affiliate.md`
- **RANKONE requirements:** `/Users/mehedihasan/Projects/diamondcritics-data/RANKONE-Requirements.md` (auto-loaded above)
- **Session history:** `/Users/mehedihasan/Projects/diamondcritics-data/diamondcritics-session-log.md`

## Affiliate ID (DiamondCritics ONLY — never mix with Aurelia)

- Prose/tables: `?a_aid=69d7c31a91b8d&a_cid=55e51e63&chan=blog-informational`
- Product images: `?a_aid=69d7c31a91b8d&a_cid=55e51e63&chan=Image`
