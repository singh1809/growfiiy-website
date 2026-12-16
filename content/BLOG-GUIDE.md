# Growfiiy blog guide

Rules for every new post on growfiiy.com/blog. A post is one JSON file in
`content/posts/`, named `YYYY-MM-DD-slug.json`. Run `python3 tools/build.py .`
from the repo root to rebuild the site, sitemap and llms.txt. Then run
`python3 tools/make_og_images.py` to make the post's social share image
(`assets/img/blog/<slug>.jpg`); posts without one use the site share image.

## Topic

- A real, current problem that Indian (or international) small and mid-size
  businesses have with their website, SEO, tracking, ads or apps, and that a
  Growfiiy service fixes. Prefer something that changed in the last 3 months
  (a Google update, a new policy, a platform change, a common failure).
- Check `content/posts/` first: never repeat a topic or slug already covered.
- Every factual claim about Google, Meta, Shopify, laws or numbers comes from a
  source found while researching (official docs and blogs first: Google Search
  Central, Google Ads Help, Analytics Help, web.dev, Shopify, government sites).
  If it cannot be sourced, leave it out.

## Shape (JSON fields)

- `slug`: lowercase words with hyphens, 3 to 7 words.
- `title`: plain statement, no colon, no question mark, under 70 characters.
- `seo_title`: the search phrase people type, under 60 characters.
- `desc`: 140 to 158 characters, says what the reader gets.
- `date` and `updated`: today, `YYYY-MM-DD`. `time`: publish time in IST, `HH:MM` (newest posts are listed first). `read`: "N min read" (about 220 words a minute).
- `tag`: one of SEO, Analytics, Websites, Google Ads, Apps, Shopify, Search Console.
- `answer`: 40 to 60 words that answer the problem directly (shown at the top, quoted by Google and AI tools).
- `howto`: optional list of `{name, text}` steps when the post is a procedure.
- `sections`: 4 to 6 items of `{h, p: [paragraphs], ul or ol: [items] (optional)}`.
  Headings are statements with a noun, never questions. 700 to 1,300 words in total.
- `sources`: 2 to 5 `{title, url}` items, the pages the facts came from.
- `services`: 1 to 3 Growfiiy service slugs this post supports, most relevant first:
  website-development, landing-page-development, seo, web-application-development,
  app-development, shopify-development, ga4-setup, google-tag-manager,
  google-search-console, google-ads.

## Links (inside paragraphs, Markdown style)

- Write links as `[anchor text](url)`; `**bold**` is allowed.
- 2 to 4 internal links per post: service pages (`/services/seo`) and earlier
  posts (`/blog/slug`) with descriptive anchor text, never "click here".
- 1 to 3 external links in the body to the official sources.

## Voice

- Plain, specific, helpful. Short sentences. Indian English spelling (optimise, colour).
- Write for a business owner, explain any jargon in the same sentence.
- No hype or filler words: seamless, robust, cutting-edge, unlock, elevate,
  leverage, game-changer, in today's digital landscape, honest, actually, simply.
- No invented statistics, clients, quotes, guarantees or prices.
- No em dashes.
