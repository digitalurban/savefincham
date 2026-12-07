# Save Fincham — savefincham.org.uk

Campaign website for Fincham residents opposing the Longmarsh Green Energy data centre and solar farm (Planning Inspectorate ref. EN0110048).

A static site: plain HTML, CSS and JavaScript. No build step, no cookies, no tracking. Fonts and Leaflet are self-hosted.

## Sections
1. What are the plans?
2. What's happened so far? (timeline)
3. The Longmarsh Data Viewer (links to digitalurban.org/longmarsh-viewer/)
4. Longmarsh West Site (interactive map from `data/longmarsh.geojson`)
5. Get involved (incl. countdown to the data centre NPS consultation, 8 Jan 2027)
6. Print a window poster (A4/A3 PDFs in `assets/posters/`)
7. Buy a Save Fincham 'estate agent' sign (Google Form: "Save Fincham sign orders" in Andy's Google Forms)
8. FAQ

## Settings: `js/config.js`
- `email` — where volunteer/contact emails go (currently `hello@savefincham.org.uk`, set this up or change it)
- `signPrice` / `signPriceBoardOnly` — prices; `signPriceTbc: true` adds the * and "estimated, tbc"
- `orderFormUrl` — the Google Form used for sign orders; responses are in the form's Responses tab (link it to a Google Sheet there)
- `deadline` — countdown date

## Publishing on GitHub Pages
1. Create a repo (e.g. `digitalurban/savefincham`) and push this folder.
2. Settings → Pages → Deploy from branch → `main` / root.
3. `CNAME` already contains `savefincham.org.uk`.
4. DNS at the domain registrar:
   - Apex `savefincham.org.uk`: four A records → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `www`: CNAME → `<github-username>.github.io`
   - **The QR code on the printed sign points to `http://www.savefincham.org.uk/`**, so the `www` record is essential. GitHub redirects www to the apex once both are set.
5. Tick "Enforce HTTPS" once the certificate is issued.

## Files
- `assets/save-fincham-sign.pdf` — sign artwork (board 610 × 813 mm)
- `assets/posters/` — A4/A3 window posters (same design as the sign)
- `assets/mockups/` — sign mock-ups
- `assets/viewer/` — screenshots from the Longmarsh Data Viewer
- `data/longmarsh.geojson` — scheme layers traced from the EIA Scoping Report (Oct 2026)

Information is from documents published in autumn 2026 and the scheme will change. Independent and unofficial; not legal advice.
