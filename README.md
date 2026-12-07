# ATTEMPT MEDIA — Official Website

**BUILD. PROMOTE. GROW.**  
*Your Business Deserves To Be Seen.*

Static agency website built with HTML, CSS, JavaScript, GSAP, ScrollTrigger, and Lenis, with self-hosted Switzer typography, official logo assets, cinematic brand intro, direct WhatsApp plan booking, and a 4-step WhatsApp order flow.

## Project Structure

- `index.html` — Main landing page & multi-step checkout modal
- `css/styles.css` — Monochrome design system, fluid typography, and animations
- `js/data.js` — Centralized plans, portfolio work items, WhatsApp settings, and optional video intro config
- `js/intro.js` — Cinematic brand intro (`<= 5s`, once per session)
- `js/checkout.js` — 4-step WhatsApp order flow (`Plan -> Details -> Review -> WhatsApp`)
- `js/main.js` — Scroll animations, magnetic interactions, booking handlers, filters, and form validation
- `js/vendor/` — Self-hosted `gsap.min.js`, `ScrollTrigger.min.js`, and `lenis.min.js`
- `assets/` — Self-hosted Switzer `.woff2` fonts, unaltered official logo (`logo-original.png`), optimized WebP/PNG copies, favicons, OG image, and portfolio sample visuals
- `vercel.json` — Vercel static headers and caching rules

## Deploy to Vercel

1. Push all files in this repository to GitHub (keep `index.html` at the repository root).
2. Go to [vercel.com/new](https://vercel.com/new) and import the GitHub repository.
3. Keep **Framework Preset** as `Other`, **Build Command** empty, and **Output Directory** empty (`.`).
4. Click **Deploy**.
