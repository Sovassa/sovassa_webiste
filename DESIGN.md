# Sovassa redesign

**Idea:** a pearl studio with one 3D object. The metal Sovassa symbol becomes a phone, the phone becomes the work, and the symbol returns at night in the footer. Homepage, under 10,000px at 1440x900 including the footer:
1. **Opening and work:** the symbol unrolls into a 3D phone that opens in layers and closes around the taxi, health, and marketplace cases. One pinned screen.
2. **Services:** eight panels in a curved row that turns with the scroll, then the industry links.
3. **How we work:** the phone is put together, one stage per step; each step carries a promise from the contract.
4. **The people:** the founders come together from different depths around one sentence.
5. **Contact:** navy. A glass form with the symbol behind it, questions, and the growth-plan field. Never ask visitors for anything in the hero.

## Rules
- **Colour:** pearl `#e6ebef`, paper `#f4f6f8`, white, mist `#dcf0f2`, navy `#0a1a30`, and teal `#1fd6d6` as the only accent. No other bright colours.
- **Material:** polished navy and teal metal, white slabs, soft studio light. No particles, neon, or spinning cubes.
- **Type:** Host Grotesk, one family. Headings weight 500, tracking -0.04em. Sentence case. No small labels above headings.
- **Shape:** 28px cards, full pills for buttons. Main button navy, second button white; teal on navy.
- **Contrast:** at least 4.5:1.
- **Copy:** plain words, short sentences, no jargon. Homepage copy: `wp-content/themes/sovassa-next/inc/home.php`. Figures, case metrics, links, FAQs, and founders come from the parent theme's `inc/content/`.
- **Claims:** the case results are real (confirmed by the owner, 2026-12-28), so never write that results are still to come. Never invent new numbers, clients, or reviews.
- **Motion:** one main movement per section. Everything must work with reduced motion, without JavaScript, and without 3D.
- **Header:** clear at the top, then a floating glass capsule. It closes up while reading down and opens on the way up. It turns navy on light sections and white on dark ones.
- **Floating buttons** stay hidden over the opening scene and contact forms.

## The 3D stage
- Source: `assets/js/src/stage.js` (Three.js 0.188, models built in code). Never edit `assets/js/stage.min.js`; run `sh assets/js/src/build.sh` from the theme folder.
- One fixed canvas sits behind the page. `sovassa_next_stage($kind, $poster)` prints a place for a model, and the canvas draws it there. Mark a see-through light section with `data-studio`; other sections cover the canvas.
- Models: `show` and `make` (homepage), `mark`, `foot` (night), and one per inner page: `browser app nodes layers rank rise tiles target pages orbit cubes stack globe trade trio`.
- Each place holds a still picture from `assets/images/stage/`, shown until the stage is ready, and always with reduced motion, data saver, or no 3D support. After changing a model, make its still again: `SovassaStage.still(kind, progress, fill)` in the browser console returns a PNG.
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
