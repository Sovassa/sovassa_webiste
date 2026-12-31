# Sovassa redesign

**Idea:** a pearl studio with one 3D phone. It stands between two others under the headline, becomes the work, and is built again in the process section. The metal symbol appears only on About, thank-you, and missing pages. Homepage, under 10,000px at 1440x900 including the footer:
1. **Opening and work:** headline on the left; on the right a 3D city rises out of the taxi map on a phone (`city()` in `stage.js`). All eight services live in it, each with its own landmark and small show: shop and drone (Web), car (Apps), tower (AI), magnifier (SEO), floors and pencil (Design), billboard (Ads), hearts (Social), page press (Content). Their labels are real links in the page (`.nx-tags`, text in `inc/home.php` under `city`) that follow the 3D. They take turns on their own; hover, focus, or a first tap opens one, and a click or second tap goes to its page. The order in `inc/home.php` must match `stage.js`. If the city changes, remake `open.webp` and `open-small.webp` with `SovassaStage.still()` and copy `SovassaStage.marks` into the label positions. Each visit starts with a new skyline, service, and message. On the left, the word "taps" (`key` in `inc/home.php`) is a key that goes down whenever the city plays a service; clicking it plays the next. The numbers and ratings share one card, `.nx-proof`, styled like the city's messages. The phone and its messages must always sit fully inside the window: check 1440x796 and 1280x620 as well as full ones. On scroll the city sinks back and the same phone becomes the taxi, health, and marketplace work. Text follows the scroll through `--in` and `--out`; two texts never show together.
2. **Services:** eight panels in a curved row that turns with the scroll, then the industry links.
3. **How we work:** the phone is put together, one stage per step; each step carries a promise from the contract.
4. **The people:** the founders come together from different depths around one sentence.
5. **Questions:** the FAQ list, with the growth-plan field as a small card beside it. Never ask visitors for anything in the hero.
6. **Contact:** one white card on pearl: heading and contact details on mist, a short form on white. Keep it light and in one piece (owner, 2026-12-28: the dark version looked scattered and unlike the rest).

## Rules
- **Colour:** pearl `#e6ebef`, paper `#f4f6f8`, white, mist `#dcf0f2`, navy `#0a1a30`, and teal `#1fd6d6` as the only accent. No other bright colours.
- **Material:** polished navy and teal metal, white slabs, soft studio light. No particles, neon, or spinning cubes.
- **Type:** Host Grotesk, one family. Headings weight 500, tracking -0.04em. Sentence case. No small labels above headings.
- **Shape:** 28px cards, full pills for buttons. Main button navy, second button white; teal on navy.
- **Contrast:** at least 4.5:1.
- **Copy:** plain words, short sentences, no jargon. Homepage copy: `wp-content/themes/sovassa-next/inc/home.php`. Figures, case metrics, links, FAQs, and founders come from the parent theme's `inc/content/`.
- **Claims:** the case results are real (confirmed by the owner, 2026-12-28), so never write that results are still to come. Never invent new numbers, clients, or reviews.
- **Motion:** one main movement per section. Everything must work with reduced motion, without JavaScript, and without 3D.
- **Footer:** white, compact, no 3D and no large logo: tagline row, link columns, legal line.
- **Header:** clear at the top, then a floating glass capsule that keeps one size and place whichever way the visitor scrolls. The menu always stays visible, "Start a Project" closes into a round arrow button, and a thin teal line shows how far down the page you are. Animate only transform, opacity, and clip-path here. It turns navy on light sections and white on dark ones.
- **First paint:** scroll scenes print `sovassa_next_early()` as their first child, so parts never stack on top of each other while scripts load. Still pictures appear only if the 3D has not arrived after four seconds.
- **Pace:** homepage scenes are 400vh, 215vh, and 180vh long. Shorter felt rushed.
- **Floating buttons:** WhatsApp sits bottom right in its own green on every page. The call and AI buttons beside it stay hidden over the opening scene and contact forms. On phones the bottom bar carries WhatsApp, and a round button covers the first screen.

## The 3D stage
- Source: `assets/js/src/stage.js` (Three.js 0.188, models built in code). Never edit `assets/js/stage.min.js`; run `sh assets/js/src/build.sh` from the theme folder.
- One fixed canvas sits behind the page. `sovassa_next_stage($kind, $poster)` prints a place for a model, and the canvas draws it there. Mark a see-through light section with `data-studio`; other sections cover the canvas. On phones the page scrolls without waiting for script, so there each place gets its own canvas inside it that scrolls along. Do not tie phone movement to the scroll position: use `follow()` in `next.js`.
- Models: `show` and `make` (homepage), `mark`, and one per inner page: `browser app nodes layers rank rise tiles target pages orbit cubes stack globe trade trio`.
- Each place holds a still picture from `assets/images/stage/`, shown until the stage is ready, (`open` has a wide version and an `open-small` one for small screens), and always with reduced motion, data saver, or no 3D support. After changing a model, make its still again: `SovassaStage.still(kind, progress, fill)` in the browser console returns a PNG.
- It loads after the page. On slow computers it lowers its sharpness, then switches to the stills. Phones draw at their full screen sharpness (up to 3x) and never go below 2x: 30 frames a second is normal there in battery saver, not a sign of a slow phone.

## Section scenes
- Small 3D scenes stand in the empty parts of a section. Each one shows what that section says: the taxi section has a car driving to its pin, the marketplace a safe paying three shops, healthcare a signpost for patients and referrers. The owner rejected generic objects (stars, hearts, question marks) on 2026-12-28. Read the section first, then pick or build the scene.
- `inc/bits.php` says which scene goes where. `sovassa_next_places()` holds the places, `sovassa_next_topic()` the scenes for each service and industry page, and `sovassa_next_bits($place)` prints them.
- One scene per section, three in the homepage opening. None where a large 3D model or a photo already tells the same story, and none in the footer, articles, legal pages, or search.
- They never cover content. `clear()` in `next.js` hides a scene that would touch words, controls, or pictures. It cannot see the 3D canvas, so check that by eye.
- Each plays once on arrival and again when the pointer comes near. Without script, or with reduced motion, the last moment stands still. Phones show a small one only where there is room.
- Pictures: `assets/images/bits/*.webp`, 40 moments each, eight in a row, 280px high. To change one, edit `assets/js/src/pieces.js`, run `sh assets/js/src/pieces.sh /some/folder/pieces.min.js`, load that file in the browser console on a page of this site (for the font), and save `SovassaPieces.sheet(name)` as webp. A new wide scene also needs its ratio in `sovassa_next_bits()`.

## Files (`wp-content/themes/sovassa-next`)
- `template-parts/home/nx-*.php`: one file per homepage section; `scene-*.php`: the drawn service scenes.
- `template-parts/worlds/*.php` and `assets/css/worlds.css`: the three cases drawn in code, used on work, industry, and service pages.
- `assets/css/`: `stage.css` studio and canvas, `home.css` homepage only, `next.css` tokens, header, footer, buttons, forms, `inner.css` other pages, `components.css` shared pop-ups, `bits.css` section scenes.
- `assets/js/next.js`: motion. `[data-world="a,b,c"]` gets classes `s1 s2 s3` as progress passes each threshold. The server prints `s1 s2 s3`, so the last step shows without script.

## Inner pages
- `template-parts/layouts/*.php`: one file per page type. `single.php`, `archive.php`, `search.php`, `404.php` cover articles, categories, search, and missing pages. Articles and legal pages stay calm, with no 3D.
- Case studies: `/work/healthcare/`, `/work/ride-hailing/`, `/work/marketplace/`, layout `case.php`, text in the parent's `inc/content/markets.php`. The 3D model `case` runs one product's story in a loop; below it the drawn product stays in view and moves on with each step (`.nx-walk`). Only write what is known about the project. HIPAA is not claimed until the owner can prove it.
- New pages need a higher `SOVASSA_SEED_VERSION` in the parent's `functions.php`; WordPress then creates them on the first visit.
- Client quotes: add them to `testimonials` in the parent's `inc/content/company.php`. The section stays hidden while the list is empty. Real, approved quotes only.
- Quote page: three steps run by the parent's `quote.js`. Hide steps with the `is-off` class, never `hidden`, or `main.js` leaves their fields out when it brings a form back after an error.
- Prices and time: no prices anywhere on the site (owner, 2026-12-29). A website takes about 2 months; everything else depends on the features.
- Calls: the pop-up asks for a day and time, and the enquiry email carries a link to a ready Google Calendar invite. With `google_booking_url` in the parent's `inc/config.php` it shows Google's own booking page instead.
- Chat: `assets/js/chat.js` and `inc/assistant.php` in the parent. No API. It answers from the FAQs, services, and cases in `inc/content/`, plus its own short answers at the top of `chat.js`. Text only, never HTML, and never send what people type to analytics.
- Markets and first app: copy in the parent's `inc/content/places.php`, layouts `places`, `place`, and `first-app`. One office, in India: never suggest a local one. Call times are worked out from the time zone. Add a market only with something specific to say about it.
- Articles: bodies in the parent's `inc/content/articles/`, titles and versions in `inc/articles.php`. `sovassa_merged_articles()` lists short ones that now forward to a stronger one; they are drafts, not deleted.
- `inc/inner.php`: shared parts. `sovassa_next_hero()` takes `stage`, and `photos`, `labels`, or `notes` for that model. `sovassa_next_model()` picks the model for a service page.
- Section colour: add `nx-tone nx-tone--pearl`, `--mist`, or `--night` beside `nx-light`.
- Text comes from the parent theme's `inc/content/`. FAQs feed structured data, so they must also stay visible on the page.
- Keep form field names, hidden fields, element ids and menu class names used by the parent's `main.js` and `quote.js`, and page addresses the same.
- Every page needs exactly one h1.

## Run
`SOVASSA_THEME=sovassa-next docker compose up -d`, then http://localhost:8090. Without the variable, the setup script switches back to the old theme.
- Product pages (taxi, telemedicine, marketplace) and the Zirakpur page: copy in the parent's `inc/content/products.php`, layouts `product` and `local`. Each product points to its case with `case` and to its guide with `guide`. One local page only: near-copies for other towns count as spam with Google.
- Headings on service and industry pages name the service in the words people search for. Put the clever line in the intro.
- Ratings: write a star rating only when the public profile shows it. On 29 December 2026 the Google profile showed no reviews.
- `stage.js` builds its models in small steps with `breathe()` between them. Keep it that way, or phones freeze for about a second.
- Free website check (`/website-check/`): the check is the parent's `inc/check.php`, the words are in `inc/content/check.php`, the layout is `check`. It opens addresses strangers type, so every request must go through `sovassa_check_get()`, which refuses private addresses at every forward. After any change run `python3 bin/test-website-check.py`. Never give a score or call it a full speed or security test. Results are saved for one day, never cached, and kept out of Google.
- Hire developers, WhatsApp automation, and website and app care: copy in the parent's `inc/content/offers.php`, layout `offer`, `stage` names the 3D model. The owner confirmed on 2026-12-29 that the team does all three. The owner also confirmed the promises on these pages the same day (meeting the person first, changing the person if needed, holiday cover, weekly demos, client-owned WhatsApp accounts with Meta paid directly, tested off-site backups, monthly report). No start dates, trial, response hours, or uptime promises unless the owner agrees to them.
- Seasonal offer: `inc/season.php` in the parent holds the words, the id, and the end date (`ends`, also checked in the browser because pages are cached). It feeds the pop-up (`template-parts/season.php`, `season.css`, `season.js`), the footer link, the quote form note, the chat, and the enquiry email. The owner asked for the pop-up on every visit and every page (2026-12-29): it opens whenever someone arrives or refreshes, not while they move between our pages, and only the thank-you page is without it. It waits for menus, forms, and the chat, stays away once someone types in a form, and loads its pictures only then. The numbers are drawn by `assets/js/src/offer.js`. The owner set this offer: 27% off every service, and 2 months of free social media with a website and a mobile app together. The owner confirmed 31 January 2027 as the last day. This is the one place where a discount is shown; there are still no prices.
- Screen sizes: phones up to 680 px, tablets 681 to 1000 px (`assets/css/tablet.css`, loaded last: words and pictures side by side, four footer columns), computer layout from 1001 px. Pinned scroll scenes run only on wide screens that are not taller than they are wide; `next.js`, `functions.php`, and `stage.js` share that test, so change them together. Links and buttons are at least 40 px high on touch sizes (footer links 38 px).
