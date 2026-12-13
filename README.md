# Growfiiy Website

Static website for [growfiiy.com](https://growfiiy.com): plain HTML, CSS and JavaScript, no build step needed to deploy.

## Pages

- `index.html`: home
- `services.html` and `services/*.html`: services hub and 10 service pages
- `about.html`, `locations.html`, `contact.html`, `privacy-policy.html`, `404.html`
- `blog.html` and `blog/*.html`: blog hub and guides

Cloudflare Pages serves `services/seo.html` at `/services/seo`, and so on. All internal links use these clean URLs.

## SEO files

- `sitemap.xml`: every indexable page (update `lastmod` when a page changes)
- `robots.txt`: allows all crawlers and points to the sitemap
- `llms.txt`: plain-text summary of the business for AI assistants
- `_redirects`: 301s for old URLs (`/pricing`, `/portfolio`)
- `_headers`: security headers and long caching for `/assets/*`
- JSON-LD schema in each page head: Organization, Service, FAQPage, BreadcrumbList, BlogPosting, HowTo

## Assets

- `assets/css/site.css`: the whole design system (Stripe-inspired, Growfiiy black and yellow)
- `assets/js/site.js`: header, services menu, mobile menu, lead forms
- `assets/fonts/`: Geist and Geist Mono (SIL Open Font License), self-hosted
- `assets/img/`: logo, icon and social share image
- Tool icons are inline SVGs from Simple Icons (CC0)

CSS and JS are linked with `?v=DATE`. Change that value in every page after editing them so visitors get the new file.

## Forms

All enquiry forms post to [Web3Forms](https://web3forms.com). Leads go to the email linked to the access key in the forms.

## Deploying on Cloudflare Pages

Workers & Pages → Create → Pages → Connect to Git → choose this repo.

- Framework preset: None
- Build command: *(leave empty)*
- Build output directory: `/`

Every push to `main` deploys automatically.
