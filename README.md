# Legal Brain Academy website

Static website for legalbrainacademy.com:

- **Homepage**: Cohort 2.0, *Build Your Own Regulatory Horizon Scanning Agent*
- **Archive**: Cohort 01, *Legal Context Engineering*, at `/courses/legal-context-engineering/`

This is the approved design exported as production source. It has no dependency on the Claude Design preview or on any temporary asset URL. It has **not** been deployed or published.

## Project structure

```
.
├── index.html                                  Cohort 2.0 homepage  →  /
├── courses/legal-context-engineering/index.html Cohort 01 archive   →  /courses/legal-context-engineering/
├── favicon.ico / favicon.svg / apple-touch-icon.png   site icons (see Favicon below)
├── css/
│   ├── fonts.css        @font-face rules for the self-hosted fonts
│   ├── consent.css      cookie banner and preferences dialog
│   ├── styles.css       base styles
│   ├── lba-v2.css       page components and sections
│   └── lba-mobile.css   responsive layer (loaded last; ≤1024, ≤860, ≤640, ≤374 px)
├── js/
│   ├── consent.js       cookie consent + Google Analytics 4 loader
│   └── main.js          navigation, menu, accordions, carousel, mobile CTA bar, UTM passthrough, apply_click events
├── assets/
│   ├── logos/           Legal Nodes, Claude for Legal, Techstars, Google for Startups Accelerator, QLTS, Ukraine emblem
│   ├── testimonials/    participant photographs (8)
│   ├── lce/             Cohort 01 certificate (signatures kept; recipient, date and ID redacted) and vault graph
│   ├── og/              Open Graph images (1200 × 630) for both pages
│   └── nestor-dubnevych.jpg
├── fonts/               Poppins and Inter woff2 (latin + latin-ext) with SIL OFL licences
├── vercel.json          clean URLs, trailing slash, cache and security headers
├── package.json         local preview script (no dependencies)
└── .gitignore
```

The Daily Regulatory Brief and Regulatory gap assessment dashboards, the workflow diagrams, the Cohort 2.0 certificate preview and all icons are inline HTML/SVG in the pages. There are no separate image files for them.

## Tech stack

Plain HTML, CSS and vanilla JavaScript. No framework, no bundler, no npm dependencies. Fonts are self-hosted, so the pages make no requests to Google Fonts.

## Local preview

Serve the folder from its root (root-relative paths such as `/css/...` need a server; opening the file directly will not work):

```bash
npm start                 # npx serve on http://localhost:3000
# or
python3 -m http.server 3000
```

## Build

None. The repository root is the output directory.

## Deployment (Vercel)

- Framework preset: **Other**. Build command: none. Output directory: `.` (root).
- `vercel.json` sets `cleanUrls` and `trailingSlash: true`, so the archive is served at `/courses/legal-context-engineering/`.
- Deploy to a **preview** first. The canonical URLs and Open Graph image URLs point at `https://legalbrainacademy.com/`, so social previews only resolve once the production domain serves `/assets/og/*.png`.

## Cookie consent and Google Analytics

Implemented in `js/consent.js` and `css/consent.css`, loaded on both pages. The original production banner could not be retrieved, so this is a new implementation.

- **Default:** Google Consent Mode v2 defaults are set inline in each `<head>` with every storage type `denied`.
- **Before consent:** `gtag.js` is not requested and GA4 is not configured, so no analytics cookies and no Google requests (basic Consent Mode).
- **Accept all** (or Analytics switched on in *Manage preferences*): `consent update → analytics_storage: granted`, then `gtag('js')`, `gtag('config','G-JZJDSF6X5H')` (one page view) and `gtag.js` are loaded once per page.
- **Reject non-essential** (or Analytics switched off): consent stays/returns to `denied`, GA is not loaded, and any existing `_ga`, `_ga_*`, `_gid`, `_gat*` cookies are removed.
- **Storage:** the choice is stored in a first-party cookie `lba_consent` (`path=/`, 180 days, `SameSite=Lax`, `Secure` on HTTPS). It applies to every page and to later visits. Change `MAX_AGE` in `consent.js` if the Cookie Policy states another period.
- **Change later:** a *Cookie settings* link sits next to *Cookie Policy* in both footers. Any element with `data-cookie-settings` opens the preferences dialog, and `window.lbaConsent.open()` does the same.
- **Apply CTA tracking:** `main.js` sends one `apply_click` event (`cta_location`, `link_url`) per click through `window.lbaTrack`, only when analytics consent is granted. The earlier parallel `dataLayer.push` was removed to avoid duplicate events.
- **Layout:** the mobile sticky CTA hides while the banner is open, and the banner hides while the mobile menu is open. The page gets bottom padding while the banner is shown so the footer stays reachable.

To bump consent (for example after a Cookie Policy change), increase `VERSION` in `consent.js`. Everyone will be asked again.

## Favicon

`favicon.ico` (16/32/48), `favicon.svg` and `apple-touch-icon.png` (180×180) are referenced from both pages with root paths.

**Review required:** the favicon from the previous production site could not be retrieved. These files were rendered from the approved Legal Brain Academy symbol, using the *avatar* variant in the LBA design system (teal tile, white nodes, single mint node; the 16 px size uses the single-ink version required below 32 px). If the live site's favicon differs, replace the three files and keep the same names.

## Integrations

| Integration | Status | Action |
|---|---|---|
| Google Analytics 4 `G-JZJDSF6X5H` | Loaded by `js/consent.js` after consent (see above). One `config` per page. | Optionally mark `apply_click` as a key event in GA4. |
| Cookie consent | Included (new implementation, see above). | Check the banner wording and the 180-day storage period against the Cookie Policy. |
| Favicon | Included, pending review (see above). | Confirm or replace. |
| UTM tracking | `utm_*`, `gclid`, `fbclid` and `li_fat_id` from the page URL are appended to every apply link. | None. |
| ClickUp application form | All apply CTAs link to `https://forms.clickup.com/90152302611/f/2kyqxy0k-23215/4J6LGOJC3MKJ92TDW5` (4 on the homepage, 2 on the archive). | None. |
| SEO / Open Graph | Title, description, canonical, Open Graph and Twitter card tags on both pages. | None. |
| Internal navigation | `/` and `/courses/legal-context-engineering/`. Section anchors use IDs. | None. |
| Privacy Policy, Terms of Use, Cookie Policy | Footer and cookie banner link to the existing Google Docs. | If hosted policy pages exist, add them and update the links (the Cookie Policy URL is also `POLICY_URL` in `consent.js`). |

## Remaining technical limitations

- The favicon and cookie banner are not restored originals (see above): the previous production site and repository were not reachable from the environment this bundle was built in.
- GA4 receipt was not verified against Google: requests to `googletagmanager.com` were stubbed during testing, so the tests confirm *when* GA is loaded and what is queued, not that hits arrive. After deploying a preview, check GA4 DebugView/Realtime and Tag Assistant.
- The Claude for Legal logo comes from a small source image and is slightly soft at large sizes. Replace `assets/logos/claude-for-legal.png` with the original, keeping the name.
- The Open Graph images were generated during the design stage. Check them with the LinkedIn Post Inspector after deployment.
- Testing: Chromium only (Playwright), 320–1920 px, plus iPhone 13 emulation. Safari, Firefox and real devices were not tested. Lighthouse performance was not measured.
- `robots.txt` and `sitemap.xml` are not included. Carry them over from the production repository if they exist.
