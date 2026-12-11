# Legal Brain Academy: Cohort 2.0 landing page (GitHub Pages)

Static site, no build step.

```
index.html                                   Cohort 2.0 landing page
courses/legal-context-engineering/index.html Cohort 01 archive (linked from the landing page)
css/  js/  fonts/  assets/                   styles, scripts, self-hosted fonts, images and logos
favicon.ico  favicon.svg  apple-touch-icon.png
.nojekyll                                    serve files as-is (no Jekyll processing)
```

All internal paths are relative, so the site works both at `https://<user>.github.io/<repo>/` and on a custom domain.

## Publish
1. Push the contents of this folder to the root of a repository (or a `docs/` folder).
2. Settings → Pages → Source: *Deploy from a branch* → select the branch and folder.
3. For legalbrainacademy.com, add the domain under Settings → Pages → Custom domain (GitHub creates a `CNAME` file).

## Local preview
`python3 -m http.server 8000`, then open http://localhost:8000/

## Integrations
- Google Analytics 4 `G-JZJDSF6X5H`, loaded by `js/consent.js` only after the visitor accepts analytics cookies (Consent Mode v2, denied by default).
- Cookie banner + preferences (`js/consent.js`, `css/consent.css`); "Cookie settings" link in the footer.
- Apply buttons link to the ClickUp form; UTM parameters are passed through (`js/main.js`).

## Notes
- Canonical and Open Graph URLs point to `https://legalbrainacademy.com/`; update them if the site is served elsewhere.
- Favicon files were rendered from the approved LBA symbol; replace them if the original favicon differs.
