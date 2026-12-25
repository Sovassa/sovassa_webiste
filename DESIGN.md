# Sovassa redesign

**Idea:** show the promise instead of describing it. The hero plays one example project through design, build, search, and enquiry. The rest of the page is dark, cinematic, and led by pictures, with light sections for reading.

## Rules
- **Colour:** night `#050d1a`, deep `#0a1a30`, navy `#0b2f56`, teal `#1fd6d6` (actions on dark), teal ink `#067480` (accents on light), paper `#f3f6f9`.
- **Type:** Host Grotesk, one family. Headings weight 500, tracking -0.04em. Sentence case. No small labels above headings.
- **Shape:** 22px cards, full pills for buttons.
- **Copy:** plain words, short sentences, no jargon. Homepage copy: `wp-content/themes/sovassa-next/inc/home.php`. Figures, case metrics, links, FAQs, and founders come from the parent theme's `inc/content/`.
- **Claims:** never invent numbers, clients, or reviews. Example interfaces use the fictional "Northgate Homes".
- **Motion:** one idea per section. Everything must work with reduced motion and without JavaScript. Background films load only when near and pause off screen.
- **Scenes over stock:** four service tiles (`template-parts/home/scene-*.php`), the figures, and the promises are drawn in HTML and CSS, so they stay sharp and editable.
- **Visitors take part:** approve the AI reply, pick a pricing situation, step through the hero.
- **Header** hides while reading down and returns on the way up.
- **Floating buttons** stay hidden over the hero and contact form.

## Files (`wp-content/themes/sovassa-next`)
- `template-parts/home/nx-*.php`: one file per section; order is set in `template-parts/layouts/home.php`.
- `assets/css/next.css`, `assets/js/next.js`: styles and motion. `assets/css/components.css`: shared pop-ups.
- `assets/images/build/`: 64 frames from the parent's `work.mp4` for the process scene; stray lettering was painted out of the last frames.

## Inner pages
- `template-parts/layouts/*.php`: one file per page type. `single.php`, `archive.php`, `search.php`, `404.php` cover articles, categories, search, and missing pages.
- `inc/inner.php`: shared parts (hero, rows, tiles, case card, article list, FAQ, closing call). `assets/css/inner.css`: their styles.
- Each hero shows one thing: a film, a photo, a drawn scene, or (contact) the world map.
- Text comes from the parent theme's `inc/content/`. Edit it there, not in the templates.
- Keep form field names, hidden fields, element ids used by the parent's `main.js` and `quote.js`, and page addresses the same.
- Every page needs exactly one h1, and its old section headings.

## Run
`SOVASSA_THEME=sovassa-next docker compose up -d`, then http://localhost:8090. Without the variable, the setup script switches back to the old theme.
