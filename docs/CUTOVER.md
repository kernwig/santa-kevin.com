# Cutover: santa-kevin.com from WordPress to GitHub Pages

Current state (checked 2026-11-29):

| Item | Value |
|---|---|
| New site (staging) | https://kernwig.github.io/santa-kevin.com/ (repo `kernwig/santa-kevin.com`, Pages from `main`, `/`) |
| DNS host | StackDNS: `ns1.stackdns.com` to `ns4.stackdns.com` |
| `santa-kevin.com` A | `185.146.167.198` (Apache, StackCDN) |
| `www.santa-kevin.com` | CNAME to `santa-kevin.com` |
| MX | `0 mx.stackmail.com.` (email for santa@santa-kevin.com) |
| TXT | `v=spf1 include:spf.stackmail.com a mx -all` |
| AAAA, CAA, DNSSEC | none found |
| Domain root `/` today | "Loading the sleigh..." splash that meta-refreshes to `/wp` |
| Old site | `/wp/` (WordPress, Layers theme) |

Re-check the zone yourself in the StackDNS editor before starting. Only the records I could see from the public internet are listed above. Hidden records such as `mail`, `webmail`, `ftp`, `cpanel` or `autodiscover` may exist.

## Critical warnings

1. **Do not change nameservers and do not delete MX/TXT records.** Email for `santa@santa-kevin.com` is handled by `mx.stackmail.com`. Only the apex A record and the `www` record change. Nothing else.
2. **Do not cancel the old hosting when you retire WordPress** until you have confirmed where the mailbox lives. If the mailbox is part of the same hosting package, cancelling it can delete the mail.
3. **Timing.** The site is seasonal and December is peak booking season. A DNS flip can cause up to about an hour (rarely up to a day) of HTTPS certificate warnings while GitHub issues the certificate. Either flip early in the week with time to watch it, or wait until January. GigSalad takes bookings in the meantime, so the risk is mostly to direct visitors.
4. **Do not add the `CNAME` file early.** As soon as it is on `main`, `kernwig.github.io/santa-kevin.com/` redirects to `santa-kevin.com`, which still serves WordPress until DNS flips. Prepare the repo changes on a branch (step B) and merge them only when you are ready to flip DNS.

## A. Manual tasks before the day (do any time, 2 or more days ahead)

1. **Test the staging site on real devices.** Open https://kernwig.github.io/santa-kevin.com/ on a phone and on a desktop browser.
   - Check the carousel (arrows, dots, swipe), the hamburger menu, and all four nav links.
   - Check that both GigSalad widgets load and the quote form can be filled out (submit a real test quote, or ask GigSalad whether test submissions are accepted).
   - Confirm GigSalad does not restrict the widget by domain. If it does, add `santa-kevin.com` in your GigSalad profile settings.
2. **Back up WordPress.** In the StackCP/hosting control panel (or with a backup plugin), download:
   - the full site files (`/wp/` including `wp-content/uploads`), and
   - a database export.
   The blog images were not copied to the new site, so keep this archive.
3. **Record the current DNS zone.** In the StackDNS zone editor, screenshot or export every record for `santa-kevin.com`. You need these values for rollback.
4. **Lower the TTL** on the apex A record and the `www` record to 300 seconds, at least 24 to 48 hours before the flip. Otherwise visitors and any rollback can wait on the old, longer TTL.
5. **Verify the domain with GitHub** (blocks domain takeover):
   - GitHub, profile photo, Settings, Pages, "Add a domain" (this is the account-level Pages page, not the repo's).
   - Enter `santa-kevin.com`. GitHub shows a TXT host name like `_github-pages-challenge-kernwig.santa-kevin.com` and a value.
   - Add that TXT record in StackDNS, then click Verify in GitHub. Leave it in place.
6. **Inventory where the old URL is published**, to update afterward: GigSalad profile website field, Google Business Profile, Facebook or other social profiles, IBRBS and National Beard Registry listings, business cards, email signature, any other directories.
7. **Check mail first.** Send and receive a test message to `santa@santa-kevin.com`. You will repeat this after the flip.

## B. Repo changes (prepare on a branch, merge on cutover day)

Create the branch: `git checkout -b cutover`. I can make all of these edits for you.

1. **`CNAME`** (repo root), one line, no trailing spaces: `santa-kevin.com`
2. **`wp/index.html`**, a stub so old `/wp/` links and bookmarks still work:
   ```html
   <!DOCTYPE html>
   <html lang="en">
   <head>
     <meta charset="utf-8">
     <title>Santa Kevin</title>
     <meta http-equiv="refresh" content="0; url=/">
     <link rel="canonical" href="https://santa-kevin.com/">
   </head>
   <body><p>Santa Kevin has moved: <a href="/">santa-kevin.com</a></p></body>
   </html>
   ```
3. **`404.html`**, so deep old URLs (`/wp/blog/`, `/wp/?page_id=40`, and so on) land on the home page instead of an error: a short page with a link to `/` and a script that sends any path starting with `/wp` to `/`. Other unknown paths show the "page not found" message.
4. **`index.html`**, set absolute URLs in the `<head>`:
   - `<link rel="canonical" href="https://santa-kevin.com/">`
   - `<meta property="og:url" content="https://santa-kevin.com/">`
   - change `og:image` to `https://santa-kevin.com/images/hero-southgate-parade.jpg` (social previews need an absolute URL)
   - add `"url": "https://santa-kevin.com/"` to the JSON-LD
5. **`robots.txt`** (allow all, with a `Sitemap:` line) and **`sitemap.xml`** listing `https://santa-kevin.com/`. The old site had a crawl-delay-only robots.txt, so nothing is lost.
6. Update `README.md` and `docs/` to say the site is live on the domain.
7. Commit on the `cutover` branch and push it. **Do not merge yet.**

## C. Cutover day, in this order

1. Confirm step A is done and mail currently works.
2. Merge `cutover` into `main` and push (`git checkout main && git merge cutover && git push`). Pages rebuilds in about a minute. From now on `kernwig.github.io/santa-kevin.com/` redirects to `santa-kevin.com`, which is still WordPress. Do step 3 right away.
3. **Edit DNS in StackDNS** (only these records):
   - **Delete** the A record `santa-kevin.com` to `185.146.167.198`.
   - **Add four A records** for the apex (`santa-kevin.com` or `@`):
     - `185.199.108.153`
     - `185.199.109.153`
     - `185.199.110.153`
     - `185.199.111.153`
   - **Add four AAAA records** for the apex (optional, recommended for IPv6; there are none today):
     - `2606:50c0:8000::153`
     - `2606:50c0:8001::153`
     - `2606:50c0:8002::153`
     - `2606:50c0:8003::153`
   - **Change `www`:** CNAME, target `kernwig.github.io` (no repo name, no trailing path). It currently points to `santa-kevin.com`.
   - **Leave alone:** MX, the SPF TXT, the GitHub verification TXT, and any other record you saw in step A3.
   - Do not create a CNAME or ALIAS on the apex, and do not leave the old A record alongside the new ones.
4. **In GitHub**, repo `kernwig/santa-kevin.com`, Settings, Pages:
   - Custom domain should show `santa-kevin.com` (it comes from the `CNAME` file). If it is empty, type it in and Save.
   - Wait for "DNS check successful". This can take from a few minutes to a few hours. Run `dig santa-kevin.com +short` (or check dnschecker.org) to see propagation.
   - After GitHub issues the certificate (up to about an hour, rarely longer), tick **Enforce HTTPS**. The box is greyed out until then. If it stays greyed out after a day, remove the custom domain, save, re-add it, and wait again.
5. **Verify** (use a private window and a phone on mobile data, to avoid cached DNS):
   - `https://santa-kevin.com/` shows the new site, with a valid padlock.
   - `https://www.santa-kevin.com/` redirects to `https://santa-kevin.com/`.
   - `http://santa-kevin.com/` redirects to `https://`.
   - `https://santa-kevin.com/wp/` and `/wp/blog/` end up at the home page.
   - Both GigSalad widgets load on the real domain. Submit a quote request.
   - Send and receive mail to `santa@santa-kevin.com`. If mail stopped, a record was changed by mistake; restore it from the step A3 record.
   - Favicon, images and the nav links all work.

## D. Rollback

If anything is wrong and not quickly fixable:
1. In StackDNS, delete the four A records (and AAAA records) for the apex, and restore the A record `185.146.167.198`.
2. Set `www` back to CNAME `santa-kevin.com`.
3. WordPress is untouched and keeps serving, so with the 300-second TTL it returns within minutes.
4. Optionally remove the custom domain in the repo's Pages settings, and revert the merge, so the staging URL works again.

## E. After the cutover

1. Keep the WordPress hosting and the backup for at least 30 days. Before cancelling anything, confirm where the mailbox lives (see Critical warning 2).
2. Raise the DNS TTLs back to the host's default (such as 3600 or more).
3. Update the places you listed in step A6 to `https://santa-kevin.com/`.
4. Add the site to Google Search Console (a DNS TXT or HTML-file verification works) and submit `https://santa-kevin.com/sitemap.xml`. GitHub Pages cannot send a true 301 redirect, so the `/wp/` stub with a canonical link is the closest option. Search engines usually follow it within days to weeks.
5. Remove the old root splash ("Loading the sleigh") expectations: the new site replaces it, and `santa-wave.gif` is not carried over.
6. Leave the GitHub domain-verification TXT record in place.
