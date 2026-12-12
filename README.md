# Growfiiy Website

Static website for [growfiiy.com](https://growfiiy.com): plain HTML, CSS and JavaScript, with no build step.

## Structure

- `index.html`, `about.html`, `services.html`, `portfolio.html`, `pricing.html`, `contact.html`: the pages
- `assets/css/style.css`: styles
- `assets/js/script.js`: mobile menu, contact form validation, captcha and submission
- `assets/images/`: logo, portfolio and service images

The contact form posts to [Web3Forms](https://web3forms.com). Leads are emailed to the address linked to the access key in `contact.html`.

## Deploying on Cloudflare Pages

Workers & Pages → Create → Pages → Connect to Git → choose this repo.

- Framework preset: None
- Build command: *(leave empty)*
- Build output directory: `/`

Every push to `main` deploys automatically. Cloudflare serves `contact.html` at `/contact`, and so on for the other pages.
