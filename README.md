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

All asset and link paths are relative, so the site works at a domain root or under a project subpath. Exceptions: `404.html`, `wp/index.html` and the SEO tags, which assume the domain root.

## Notes

- `santakevin.wordpress.*.xml` (the WordPress export) is git-ignored because it contains email addresses.
- Hosted on GitHub Pages from `main` at https://santa-kevin.com/ (domain set by `CNAME`). DNS is at MidPhase (StackDNS) and email is at Purelymail; see `docs/CUTOVER.md`.
- `wp/index.html` and `404.html` send old WordPress URLs to the home page.
