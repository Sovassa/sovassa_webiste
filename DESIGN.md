# Sovassa redesign

**Idea:** a pearl studio with one 3D phone. It stands between two others under the headline, becomes the work, and is built again in the process section. The metal symbol appears only on About, thank-you, and missing pages. Homepage, under 10,000px at 1440x900 including the footer:
1. **Opening and work:** headline on the left; on the right a 3D city rises out of the taxi map on a phone (`city()` in `stage.js`). A clinic, a car, and a shop answer hover, tap, and keyboard through real buttons (`data-tap`, labels in `inc/home.php`), and each visit starts with a new skyline and message. The phone and its messages must always sit fully inside the window: check 1440x796 and 1280x620 as well as full ones. On scroll the city sinks back and the same phone becomes the taxi, health, and marketplace work. Text follows the scroll through `--in` and `--out`; two texts never show together.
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
- **Floating buttons** stay hidden over the opening scene and contact forms.

## The 3D stage
- Source: `assets/js/src/stage.js` (Three.js 0.188, models built in code). Never edit `assets/js/stage.min.js`; run `sh assets/js/src/build.sh` from the theme folder.
- One fixed canvas sits behind the page. `sovassa_next_stage($kind, $poster)` prints a place for a model, and the canvas draws it there. Mark a see-through light section with `data-studio`; other sections cover the canvas.
- Models: `show` and `make` (homepage), `mark`, and one per inner page: `browser app nodes layers rank rise tiles target pages orbit cubes stack globe trade trio`.
- Each place holds a still picture from `assets/images/stage/`, shown until the stage is ready, (`open` has a wide version and an `open-small` one for small screens), and always with reduced motion, data saver, or no 3D support. After changing a model, make its still again: `SovassaStage.still(kind, progress, fill)` in the browser console returns a PNG.
- It loads after the page. On slow computers it lowers its sharpness, then switches to the stills.

## Files (`wp-content/themes/sovassa-next`)
- `template-parts/home/nx-*.php`: one file per homepage section; `scene-*.php`: the drawn service scenes.
- `template-parts/worlds/*.php` and `assets/css/worlds.css`: the three cases drawn in code, used on work, industry, and service pages.
- `assets/css/`: `stage.css` studio and canvas, `home.css` homepage only, `next.css` tokens, header, footer, buttons, forms, `inner.css` other pages, `components.css` shared pop-ups.
- `assets/js/next.js`: motion. `[data-world="a,b,c"]` gets classes `s1 s2 s3` as progress passes each threshold. The server prints `s1 s2 s3`, so the last step shows without script.

## Inner pages
- `template-parts/layouts/*.php`: one file per page type. `single.php`, `archive.php`, `search.php`, `404.php` cover articles, categories, search, and missing pages. Articles and legal pages stay calm, with no 3D.
- `inc/inner.php`: shared parts. `sovassa_next_hero()` takes `stage`, and `photos`, `labels`, or `notes` for that model. `sovassa_next_model()` picks the model for a service page.
- Section colour: add `nx-tone nx-tone--pearl`, `--mist`, or `--night` beside `nx-light`.
- Text comes from the parent theme's `inc/content/`. FAQs feed structured data, so they must also stay visible on the page.
- Keep form field names, hidden fields, element ids and menu class names used by the parent's `main.js` and `quote.js`, and page addresses the same.
- Every page needs exactly one h1.

## Run
`SOVASSA_THEME=sovassa-next docker compose up -d`, then http://localhost:8090. Without the variable, the setup script switches back to the old theme.
