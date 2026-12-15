# 5ATWA Footwear — Link Hub

A fast, single-page link hub for **5ATWA Footwear** (Cairo, Egypt). It puts every 5ATWA destination one thumb-tap away: the online store, Google Maps directions, Instagram, Facebook and TikTok. Built to be the page behind the QR code on packaging, receipts, business cards and in-store signage.

No framework, no build step, no external requests for fonts or animation libraries — the whole site is ~525 KB and deploys by uploading this folder.

---

## 1. What's inside

```
5atwa-links/
├── index.html               All markup + SEO/Open Graph/JSON-LD
├── assets/
│   ├── css/styles.css       Complete design system + responsive rules
│   ├── js/app.js            Fitted type, intro, reveals, parallax, nav spy, copy/share
│   ├── js/vendor/           Self-hosted GSAP 3.12.5 + ScrollTrigger
│   ├── fonts/               Anton (400), Space Grotesk (variable), Space Mono (400/700)
│   └── img/                 Concrete textures, product cut-out, icons, favicons, OG image
├── netlify.toml             Publish settings, cache + security headers
├── _headers                 Same headers for hosts that read `_headers`
├── robots.txt
├── site.webmanifest         PWA metadata (name, theme colour, icons)
└── README.md
```

### Page layout (Single-Screen 2.5D Bento Hub)

All destinations live in one unified viewport on desktop (`100dvh`) and adapt cleanly on tablet and mobile:

1. **Top bar** — `5ATWA · FOOTWEAR · CAIRO` brand mark, GPS coordinates, _Share_ pill and _Order Now_ CTA.
2. **Column 1 — Showcase & Online Store** — giant `5ATWA` display wordmark, cut-out clogs (`glogs.webp`) floating at depth-3 on a concrete plinth, `17 STYLES LIVE`, `UP TO 46% OFF` strip and primary _Shop Online_ button (`5atwa.myeasyorders.com`).
3. **Column 2 — Social Links & Share** — Instagram, Facebook and TikTok cards on warm bone concrete, plus _Share_ and _Copy link_ actions.
4. **Column 3 — Store Location & Map** — embedded Google Map, English + Arabic address, GPS coordinates, _Get Directions_ and _Copy Address_.
5. **Compact footer** — copyright and live-store pricing/map disclaimer.

---

## 2. The links (single source of truth)

| Destination | URL |
| --- | --- |
| Online store | `https://5atwa.myeasyorders.com/` |
| Store location (Google Maps) | `https://www.google.com/maps?q=30.03959083557129,31.26117706298828&z=17&hl=en` |
| Instagram | `https://www.instagram.com/5atwastore1/` |
| Facebook | `https://www.facebook.com/people/5atwa-Footwear/61568268364019/` |
| TikTok | `https://www.tiktok.com/@5atwa.store` |

**Store address** (reverse-geocoded from the coordinates above, via OpenStreetMap Nominatim):

- EN: `12 El-Nabawiya St., Darb Shoghlan, El-Helmeya El-Qadima, Cairo, Egypt`
- AR: `١٢ شارع النبوية، درب شغلان، الحلمية القديمة، القاهرة`

Every occurrence lives in `index.html` (plus one copy in the JSON-LD block at the top and the address in `#copyAddressBtn`'s `data-address`). To change a link, search & replace its URL in `index.html` — no JavaScript changes are needed.

### Updating a link

1. Open `index.html`.
2. Search for the old URL (e.g. `instagram.com/5atwastore1`) and replace **all** occurrences.
   - Header/hero actions, link cards, footer and JSON-LD all use the same URL.
3. For the address, also update:
   - `.visit__street`, `.visit__city`, `.visit__ar` in the _Find the store_ section
   - `data-address="..."` on `#copyAddressBtn`
   - `streetAddress` / `addressLocality` in the JSON-LD block
4. Commit / re-upload. Done.

### Verified facts used on the page

Only facts confirmed from the live 5ATWA catalogue are shown:

- **17 styles online** (live store count at build time).
- **Up to 46% off** — the deepest live markdown was EGP 1,300 → EGP 700 (−46%).
- **Glogs** buckle clog — EGP 700 (was EGP 950), link `/products/sleper500`.
- **BooT-Harley** natural leather boot — EGP 1,200, link `/products/HARLEYY`.
- **Haif-Shmoua** suede Chelsea boot — EGP 1,200, link `/products/Haif-Shmoua33`.

No phone number, opening hours, star rating or review count is invented anywhere. Prices and offers are maintained in the live store, and the footer says so:

> _Prices and offers follow the live 5ATWA online store. Store address and location via Google Maps._

If you change the sale or the number of styles, update these spots in `index.html`:

- `.promo__big` (`46% OFF`), `.promo__note`
- `.stats__num` (`17`), `.link-card__chip` (`17 styles live`)
- `priceRange` in the JSON-LD block

---

## 3. Preview locally

From inside this folder:

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

Or simply double-click `index.html` — the page works from `file://` too (the map iframe and Google Fonts-free design are the only network calls).

---

## 4. Deploy to Netlify (2 minutes)

### Option A — Drag & drop (easiest)

1. Go to [app.netlify.com/drop](https://app.netlify.com/drop).
2. Drag the **`5atwa-links` folder** onto the page.
3. Netlify gives you a URL such as `https://5atwa-footwear.netlify.app` — that is the link to encode in your QR code.
4. **Site configuration → Change site name** to pick a cleaner subdomain (e.g. `5atwa`).

### Option B — Netlify CLI

```bash
npm install -g netlify-cli      # once
cd 5atwa-links
netlify deploy --prod --dir .
```

### Option C — Git-connected continuous deploy

Push this folder to a GitHub/GitLab/Bitbucket repo, then in Netlify choose **Add new site → Import an existing project** and use:

- **Build command:** _(leave empty)_
- **Publish directory:** `.` (or `5atwa-links` if the repo root is the parent folder)

`netlify.toml` already sets `publish = "."` and `command = ""`, adds long-lived caching for fonts / vendor scripts, sensible cache windows for images, CSS and JS, and baseline security headers.

### Live preview (GitHub Pages)

GitHub Pages is already enabled on the `main` branch, so the site is live at:

**https://ahmedmohamedtahaa2001.github.io/5ATWA/**

`index.html` already uses that URL for `canonical`, `og:url`, `og:image` and `twitter:image`. If you later switch to a Netlify domain or a custom domain, search & replace `https://ahmedmohamedtahaa2001.github.io/5ATWA/` in `index.html` with the new URL and re-deploy.

### After connecting Netlify (recommended for production)

1. **Point the meta URLs at the new domain** if it differs from the GitHub Pages URL (see above), so WhatsApp, Facebook, iMessage and X render the preview card.
2. **Sitemap (optional):** create `sitemap.xml` with your live URL and add its address to `robots.txt`.
3. **Custom domain (optional):** Netlify → _Domain management_ → add your domain, then update the canonical / Open Graph URLs to that domain.
4. **QR code:** encode the final `https://…` URL. Use a high-contrast dark-on-light QR with the amber brand colour as an accent, and always test-print it at the final size before mass printing.

---

## 5. Editing the design

All design tokens are CSS custom properties at the top of `assets/css/styles.css`:

| Token | Default | Use |
| --- | --- | --- |
| `--stage` | `#3d3c39` | Hero concrete backdrop |
| `--ink` | `#171614` | Dark text / dark cards |
| `--bone` | `#f2eee5` | Warm paper section |
| `--amber` / `--amber-2` | `#f0a33c` / `#ffb64f` | Brand accent, CTAs |
| `--amber-deep` | `#c97c16` | Accent on light backgrounds |
| `--font-display` | Anton | Giant wordmarks, section headings |
| `--font-body` | Space Grotesk | UI + paragraphs |
| `--font-mono` | Space Mono | Labels, chips, small print |

- **Hero wordmark size** is fitted by `fitHeadline()` / `fitGiant()` in `app.js` — it measures the text and scales it to the available width, so it stays edge-to-edge at any viewport. If you change the `5ATWA` text, keep the five `.hero__letter` spans (one per letter) so the intro animation still works.
- **Hero shoe image** is `assets/img/products/glogs.webp` (720×448, transparent WebP, 58 KB). To swap it, replace the file (or update the `src` in the hero and in `.link-card--shoe`) and keep the same aspect ratio for best results.
- **Hero buttons / copy** live in `.hero__actions` (desktop: bottom-right of the poster; mobile: directly below the shoe). `app.js` does not move or clone them.
- **Reduced motion:** animations, marquee, parallax and smooth scrolling are all disabled under `prefers-reduced-motion: reduce`; a critical inline CSS block guarantees content is visible even before the stylesheet parses.
- **No-JS / failed GSAP:** the page is fully readable and every link works with JavaScript off. If GSAP fails to load, a 1.6 s safety timer adds `html.no-anim` which forces all animated elements visible.

---

## 6. Accessibility, performance & SEO checklist

- [x] Semantic landmarks: `<header>`, `<main>`, `<section aria-labelledby>`, `<footer>`
- [x] One `<h1>`, logical heading order, skip link (`Skip to links`)
- [x] Visible focus rings, 44 px+ touch targets on mobile, `inert` on the hidden mobile bar
- [x] All meaningful images have `alt`; decorative layers and icons are `aria-hidden`
- [x] `aria-live="polite"` toast for copy / share feedback; `role="status"`
- [x] Arabic address tagged `lang="ar" dir="rtl"`
- [x] `prefers-reduced-motion` respected (CSS + JS)
- [x] Self-hosted fonts with `font-display: swap` and preloads; product image preloaded
- [x] Local GSAP/ScrollTrigger — no third-party script CDNs, no analytics, no cookies
- [x] Open Graph + Twitter cards + `og-image.jpg` (1200×630)
- [x] `ShoeStore` JSON-LD with address, geo and `sameAs` social profiles
- [x] Favicon set (SVG, ICO, PNG, apple-touch, maskable PWA icons) + web manifest
- [x] Security headers and long-lived asset caching via `netlify.toml` / `_headers`
- [x] Design validated with `skills/epic-design/scripts/validate-layers.js` (11/11 checks pass)

### Performance notes

- Total payload ≈ **525 KB** including fonts, GSAP and all imagery.
- Total images ≈ 160 KB; the hero product cut-out is 58 KB WebP.
- Google Maps loads lazily (`loading="lazy"`) and only inside the _Find the store_ section.
- No layout shift from images (`width`/`height` set, aspect-ratio boxes) or fonts (preloaded, metric-friendly fallbacks).

---

## 7. Credits & licences

- **Fonts:** Anton, Space Grotesk and Space Mono — SIL Open Font License 1.1 (self-hosted `.woff2`).
- **Animation:** [GSAP](https://gsap.com/) 3.12.5 + ScrollTrigger — GreenSock standard "no charge" licence (free for commercial use of the core + ScrollTrigger; bundled locally in `assets/js/vendor/`).
- **Map:** Google Maps embed, © Google. Store location via the coordinates supplied by 5ATWA.
- **Photography:** 5ATWA product imagery, background removed and exported as WebP.
- **Address:** reverse-geocoded from the store coordinates with OpenStreetMap Nominatim (© OpenStreetMap contributors, ODbL).
