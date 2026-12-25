# Sovassa redesign

**Idea:** show the work first. The homepage is five scenes, 10,000px or less at 1440x900 including the footer:
1. **Opening shot and work:** three real product screens stand behind the headline. Scrolling pushes the camera in, and each one docks into its case study.
2. **Services:** eight names beside one large stage. Pointing at a name shows it. On touch screens it becomes a row of cards.
3. **How we work:** scrolling assembles a product; each step carries a promise from the contract.
4. **The people:** the founders come together around one sentence.
5. **Contact:** form, questions, and the growth-plan field. Never ask visitors for anything in the hero.

## Rules
- **Colour:** night `#050d1a`, deep `#0a1a30`, navy `#0b2f56`, teal `#1fd6d6` (actions on dark), teal ink `#067480` (accents on light), paper `#f3f6f9`.
- **Type:** Host Grotesk, one family. Headings weight 500, tracking -0.04em. Sentence case. No small labels above headings.
- **Shape:** 22px cards, full pills for buttons.
- **Copy:** plain words, short sentences, no jargon. Homepage copy: `wp-content/themes/sovassa-next/inc/home.php`. Figures, case metrics, links, FAQs, and founders come from the parent theme's `inc/content/`.
- **Claims:** never invent numbers, clients, or reviews. Example interfaces use the fictional "Northgate Homes".
- **Motion:** one idea per section. Everything must work with reduced motion and without JavaScript. Background films load only when near and pause off screen.
- **Scenes over stock:** service scenes (`template-parts/home/scene-*.php`) are drawn in HTML and CSS, so they stay sharp and editable.
- **Sharpness:** case images are 1376px wide, so never show them wider than 1150px. Films are 720p, so keep them behind sharper content.
- **Visitors take part:** approve the AI reply, explore the services, jump between cases.
- **Header** has no solid bar: clear at the top, soft glass after scrolling. The logo and menu turn navy over any `.nx-light` section. It hides while reading down and returns on the way up.
- **Floating buttons** stay hidden over the opening scene and contact form.

## Files (`wp-content/themes/sovassa-next`)
- `template-parts/home/nx-*.php`: one file per section; order is set in `template-parts/layouts/home.php`.
- `assets/css/home.css`: homepage scenes. `assets/css/next.css`: tokens, header, buttons, forms, and parts shared with inner pages. `assets/css/components.css`: shared pop-ups.
- `assets/js/next.js`: motion. It adds `.is-live` when scrolling drives a scene; without it every scene is a normal, readable layout.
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
