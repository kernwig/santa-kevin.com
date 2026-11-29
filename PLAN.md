**Implementation Plan: Santa Kevin static site (replace WordPress at santa-kevin.com/wp/)**

**Problem Statement:**
Replace the WordPress (Layers theme) site at https://santa-kevin.com/wp/ with a hand-written, responsive, single-page static site (HTML/CSS/JS, no build step). The blog is dropped. The GigSalad reviews and quote widgets are kept verbatim. The site will be hosted on GitHub Pages. For the next few weeks it lives only on kernwig.github.io. The custom-domain cutover (DNS, CNAME, /wp/ stub) comes later and is NOT part of this build.

**Requirements:**
- **Repo root:** `/Users/adamfanello/dev/adam/santa-kevin.com/` is the git repo root and the build target. It already contains `santakevin.wordpress.2026-11-29.xml` (the WP export, used as the content source). The repo may need `git init`.
- **Privacy:** The XML contains author email addresses, so add it to `.gitignore` (or move it outside the repo) so it is not published to GitHub. Tell the user which was done.
- **Content:** From the XML (Home Page item, post_id 40), with media downloaded from the public `https://santa-kevin.com/wp/wp-content/uploads/...` URLs. The look should be very similar to the live site, modernized and mobile-first (option "b").
- **Stack:** Plain files only: `index.html`, `css/style.css`, `js/main.js`, `images/`. No framework or build step.
- **Paths:** Use RELATIVE asset and link paths everywhere (e.g. `images/x.jpg`, `css/style.css`, never a leading `/`). The site must work at the root of a domain AND at a project subpath such as `https://kernwig.github.io/<repo>/`. The repo name and GitHub Pages form (user site `kernwig.github.io` or a project page) are not yet confirmed. Ask the user or check `git remote` when reaching deployment.
- **Sticky top nav:** Links, in this order: **Top, Reviews, Contact, Quote**. They are plain `#anchor` links (work without JS), with smooth scrolling. "Top" scrolls to the page top. (The "Our Work" section may also be linked if the user wants it, but at minimum the four above.)
- **Responsive:** Phone, tablet and desktop. Hamburger or collapsed nav on narrow screens.
- **GigSalad embeds:** Paste byte-for-byte, with no modification, in the Reviews and Quote sections.

Reviews widget:
```
<div id="gigsalad-reviews-widget" ></div><script>var gsReviewWidget;(function(d,t){var s=d.createElement(t),options={path:'51958',maxWidth:1600,count:4};s.src='https://www.gigsalad.com/js/gigsalad-reviews-widget.min.js';s.onload=s.onreadystatechange=function(){var rs=this.readyState;if(rs)if(rs!='complete')if(rs!='loaded')return;try{gsReviewWidget=new GsReviewsWidget(options);gsReviewWidget.display();}catch(e){}};var scr=d.getElementsByTagName(t)[0];var par=scr.parentNode;par.insertBefore(s,scr);})(document,'script');</script>
```
Quote widget:
```
<div id="gigsalad_quote_widget"></div><script>var gscqForm;(function(d,t){var s=d.createElement(t),options={path:'51958'};s.src='https://www.gigsalad.com/js/quote_widget.min.js';s.onload=s.onreadystatechange=function(){var rs=this.readyState;if(rs)if(rs!='complete')if(rs!='loaded')return;try{gscqForm=new GsContactForm();gscqForm.initialize(options);gscqForm.display();}catch(e){}};var scr=d.getElementsByTagName(t)[0],par=scr.parentNode;par.insertBefore(s,scr);})(document,'script');</script>
```
Save both snippets in a reference file (e.g. `docs/gigsalad-snippets.md`) so a later diff can confirm `index.html` still contains them unchanged. Do not set a CSP that blocks `www.gigsalad.com`.

**Background (findings):**
- **Home Page content in the export:**
  - Three hero slides: "Southgate Children's Parade", "Cypress Tree Lighting", "Photo Opportunities". The export has no image-to-slide mapping.
  - Intro: "Santa Kevin: Your Concierge Santa". Text: "Santa Kevin has been portraying Santa since 2001, all across the Southland. He's done countless home visits as well as corporate parties, parades, tree lightings for the cities, retirement homes, and charity events. He is also a founding director of the International Brotherhood of Real Bearded Santas [link https://www.ibrbsantas.org/, target _blank], and has held leadership positions of several professional Santa organizations over years of service."
  - "Our Work" grid, six cards: Story Time (Santa_Story_Time.png; "Santa will read a story to the little ones at your party."), Parades (InSleigh-Silverado.png; "Everybody loves a parade! Santa and Mrs. Claus are ready to hop aboard."), Don't Forget the Mrs. (Santa-MrsClaus-340x480.jpg; "Mrs. Claus is available too!"), Pictures with the Clauses (Countryclub.png; "The Clauses are available for photo locations too!"), Registered Real Beard (beard2365.jpg; link "National Beard Registry #2365" to http://www.nationalbeardregistry.org/beards/Beard-details.asp?ID=2365), High Profile Santa (With-princesses-480x480.jpg; "Santa Kevin is equally happy at high-profile events, or your living room!"). Verify exact copy and the heading "Registered Real Beard" against the export and the live page.
  - Contact: "Santa Kevin is based in Orange County, California and is available to surrounding counties. Have questions? Ready to book an event? Email Santa! santa@santa-kevin.com (Grown-ups only please.)"
- **Not in the export:** the GigSalad embeds (supplied above), the hero slide image mapping, customizer CSS, colors, fonts, and the page background. Get these from the live page's HTML and CSS. The fetch tool strips markup, so use `curl` to download the page source (an acceptable use of the shell).
- **Candidate hero and background images:** santa-naps.png, santa-kevin-04.jpg, high-resolution-widescreen-christmas-wallpaper.jpg, whtsnow2.gif, tile.png, giftiforsanta-1.png. Inspect the live HTML to confirm the slide mapping.
- **Dropped:** the Blog page, the blog nav item, the Vimeo demo embed, draft page 26 and the Layers demo images.

**Proposed Solution:**
A single scrolling page: sticky nav (Top, Reviews, Contact, Quote), hero carousel, intro, Our Work card grid, Reviews (GigSalad), Contact, Request a Quote (GigSalad), footer. Section order matches the nav order.

**Task Breakdown:**

**Task 1: Scaffold the repo and a responsive page shell.**
- *Objective:* In `/Users/adamfanello/dev/adam/santa-kevin.com/`, run `git init` if needed. Create `index.html`, `css/style.css`, `js/main.js`, `images/`, `.gitignore` (excluding the WXR XML), `README.md` (local preview with `python3 -m http.server`), and `PLAN.md`.
- *Guidance:* Semantic HTML5, viewport meta, the title "Santa Kevin – Your CONCIERGE Santa Claus", and a sticky header with the nav (Top, Reviews, Contact, Quote) as `#anchor` links. Use `scroll-behavior: smooth` and `scroll-margin-top` for the sticky header, and respect `prefers-reduced-motion`. The Top link targets the page top (`#top`). Add a hamburger toggle below about 700px that is keyboard accessible. Include placeholder sections with the right IDs.
- *Tests:* Manually check at 375, 768 and 1280px. Check that each nav link lands on its section and that the menu toggles by keyboard.
- *Demo:* Open the page locally and click the nav links to scroll between placeholder sections, on desktop and phone widths.

**Task 2: Capture the live look and download media.**
- *Objective:* Extract colors, fonts, background and the slide mapping from the live HTML and CSS. Download all needed full-size images from the public upload URLs into `images/`.
- *Guidance:* Write `images/SOURCES.md` mapping each file to its original URL. Keep file names lowercase and URL-safe. Optimize sizes without visible loss.
- *Tests:* A script or checklist confirming that every `src` or `url()` in the site resolves to a file on disk, and that no image link points back to santa-kevin.com/wp.
- *Demo:* A populated `images/` folder, and a temporary page rendering each image.

**Task 3: Hero carousel and intro.**
- *Objective:* Build the three-slide hero and the intro text with the IBRBS link (`target="_blank" rel="noopener"`).
- *Guidance:* Vanilla JS carousel with autoplay, dots and prev/next controls. It should pause on hover and focus, respect reduced motion, and support swipe. Without JS the first slide still shows. Add alt text to all images.
- *Tests:* Manual keyboard and swipe checks, and no horizontal scroll at 320px.
- *Demo:* A working slider with the real slides, followed by the intro.

**Task 4: Our Work grid.**
- *Objective:* Build the six cards, including the National Beard Registry link.
- *Guidance:* CSS grid with `auto-fit` columns (1 column on phones, 2 on tablets, 3 on desktop). Use `loading="lazy"` plus explicit `width` and `height`. Copy must match the export exactly.
- *Tests:* Compare text to the export, and check at the three widths.
- *Demo:* The upper half of the page matches the live site and reflows cleanly.

**Task 5: Reviews, Contact and Quote sections (GigSalad embeds).**
- *Objective:* Add the sections in the order Reviews, Contact, Quote. Paste the two GigSalad snippets verbatim into Reviews and Quote. Put the email (with a `mailto:` link), the service area text and the "Grown-ups only please" note in Contact.
- *Guidance:* Do not modify the snippets. Wrap each in a section container for spacing only. Test through a local HTTP server, because the widgets don't work from `file://`.
- *Tests:* Both widgets render (Reviews shows 4 reviews, the quote form displays and fits at phone width). There are no console errors from our code. A diff confirms the snippets in `index.html` are identical to the stored copies.
- *Demo:* Click each nav link and see the live reviews, contact details and the working quote form.

**Task 6: Polish, accessibility and SEO.**
- *Objective:* Add a meta description, Open Graph tags, a favicon, and `LocalBusiness` JSON-LD (email, area).
- *Guidance:* Do not hard-code absolute `https://santa-kevin.com/` URLs in canonical or og:url tags yet, or mark them clearly as set at cutover. Check contrast, focus styles, heading hierarchy, and add a "skip to content" link. Remove unused images and theme leftovers.
- *Tests:* Run Lighthouse (aiming at 90+ accessibility and best practices) and an HTML validator, and test in Safari, Chrome and Firefox.
- *Demo:* A final side-by-side comparison with the live site at desktop and phone widths.

**Task 7: Publish on GitHub Pages at kernwig.github.io (no domain cutover yet).**
- *Objective:* Get the site live at kernwig.github.io.
- *Guidance:* Confirm the repo name with the user, or read `git remote -v`. Commit, push to the main branch and enable Pages (deploy from branch, root). Add `.nojekyll`. Verify the relative paths work at the project subpath if it is a project site. Do NOT add a `CNAME` file or a `/wp/` stub, and do not touch DNS.
- *Tests:* Load the kernwig.github.io URL, then check that images, nav anchors, the carousel and both GigSalad widgets work there.
- *Demo:* The site is live on kernwig.github.io, and the old WordPress site is untouched.

**Task 8 (later, separate step, do NOT do now): Cutover.**
- At cutover, add a `CNAME` file containing `santa-kevin.com`, add a `/wp/index.html` meta-refresh stub with a canonical link, set the canonical and og:url tags to the real domain, and have the user switch DNS (GitHub Pages apex A records plus a `www` CNAME) and enable Enforce HTTPS. Keep the old WordPress host available until verified, so DNS can be reverted for rollback.

**Open items for the user:** The GitHub repo name and Pages form (user site vs project site). Confirmation of the hero slide-to-image mapping if the live HTML is ambiguous. Whether to add "Our Work" as a nav link.
