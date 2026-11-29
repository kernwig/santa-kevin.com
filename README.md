# Santa Kevin

Static, single-page site (plain HTML/CSS/JS, no build step) replacing the WordPress site.

## Preview locally

The GigSalad widgets do not work from `file://`, so use a local server:

    python3 -m http.server 8000

Then open http://localhost:8000/.

## Layout

- `index.html`, `css/style.css`, `js/main.js`, `images/` (sources in `images/SOURCES.md`)
- `docs/gigsalad-snippets.md`: reference copies of the two GigSalad embeds. Run `sh scripts/check-snippets.sh` to confirm `index.html` still contains them unchanged.
- `docs/PLAN.md`: implementation plan. `docs/CUTOVER.md`: steps to switch santa-kevin.com to this site.

All asset and link paths are relative, so the site works at a domain root or under a project subpath.

## Notes

- `santakevin.wordpress.*.xml` (the WordPress export) is git-ignored because it contains email addresses.
- Cutover to santa-kevin.com (CNAME, `/wp/` redirect stub, canonical/og:url, DNS) is a later step; see `docs/CUTOVER.md`.
