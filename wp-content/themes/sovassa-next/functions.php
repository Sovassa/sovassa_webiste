<?php
/**
 * Sovassa redesign (child of the sovassa theme).
 *
 * Content, forms, SEO output, and page addresses all come from the parent.
 * This theme only changes how pages look.
 *
 * @package SovassaNext
 */

define('SOVASSA_NEXT_VERSION', '6.0.0');

require get_stylesheet_directory() . '/inc/inner.php';
require get_stylesheet_directory() . '/inc/bits.php';
require get_stylesheet_directory() . '/inc/place.php';

/**
 * Asset URL with a version that changes whenever the file does.
 *
 * @param string $path Path inside assets/.
 * @return array{0:string,1:string}
 */
function sovassa_next_asset($path) {
	$file = get_stylesheet_directory() . '/assets/' . $path;
	return array(
		get_stylesheet_directory_uri() . '/assets/' . $path,
		file_exists($file) ? (string) filemtime($file) : SOVASSA_NEXT_VERSION,
	);
}

/**
 * Swap the parent's styles and home script for the redesign's everywhere.
 * The parent's main.js stays: it runs the menu, modals, chat, search, and tracking.
 */
function sovassa_next_assets() {
	wp_dequeue_style('sovassa-main');
	wp_dequeue_style('sovassa-home');
	wp_dequeue_script('sovassa-home');

	foreach (is_front_page() ? array('components', 'next', 'worlds', 'stage', 'parts', 'home', 'bits', 'tablet') : array('components', 'next', 'worlds', 'inner', 'stage', 'parts', 'bits', 'tablet') as $name) {
		list($url, $version) = sovassa_next_asset('css/' . $name . '.css');
		wp_enqueue_style('sovassa-next-' . $name, $url, array(), $version);
	}

	$defer   = array('in_footer' => true, 'strategy' => 'defer');
	$scripts = array(
		'gsap'           => array('js/vendor/gsap.min.js', array()),
		'scrolltrigger'  => array('js/vendor/ScrollTrigger.min.js', array('sovassa-next-gsap')),
		'splittext'      => array('js/vendor/SplitText.min.js', array('sovassa-next-gsap')),
		'lenis'          => array('js/vendor/lenis.min.js', array()),
		'main'           => array('js/next.js', array('sovassa-next-scrolltrigger', 'sovassa-next-splittext', 'sovassa-next-lenis')),
	);
	foreach ($scripts as $name => $script) {
		list($url, $version) = sovassa_next_asset($script[0]);
		wp_enqueue_script('sovassa-next-' . $name, $url, $script[1], $version, $defer);
	}
}
add_action('wp_enqueue_scripts', 'sovassa_next_assets', 20);

/**
 * Files for the seasonal offer, only while it runs.
 */
function sovassa_next_season_assets() {
	if (!sovassa_season()) {
		return;
	}
	list($url, $version) = sovassa_next_asset('css/season.css');
	wp_enqueue_style('sovassa-next-season', $url, array('sovassa-next-next'), $version);
	list($url, $version) = sovassa_next_asset('js/season.js');
	wp_enqueue_script('sovassa-next-season', $url, array(), $version, array('in_footer' => true, 'strategy' => 'defer'));
}
add_action('wp_enqueue_scripts', 'sovassa_next_season_assets', 21);

/**
 * Whether this page shows the living city (assets/js/src/stage/). The other pages still use stage.js until their places are built.
 *
 * @return bool
 */
function sovassa_next_is_city() {
	$page = sovassa_current_page();
	return $page && in_array($page['layout'], array('home', 'services', 'service'), true);
}

/**
 * Where the 3D stage finds its files. next.js loads the stage after the page has settled.
 */
function sovassa_next_stage_config() {
	$modules = sovassa_next_is_city();
	list($url, $version) = sovassa_next_asset($modules ? 'js/stage/main.js' : 'js/stage.min.js');
	wp_add_inline_script(
		'sovassa-next-main',
		'window.SovassaStage=' . wp_json_encode(array(
			'src'    => $url . '?ver=' . $version,
			'module' => $modules,
			'world'  => get_stylesheet_directory_uri() . '/assets/images/world.svg',
			'map'    => get_stylesheet_directory_uri() . '/assets/images/map.svg',
			'images' => get_template_directory_uri() . '/assets/images/home/',
		)) . ';',
		'before'
	);
}
add_action('wp_enqueue_scripts', 'sovassa_next_stage_config', 21);

/**
 * A place for a 3D model, holding a still picture of it until the stage is ready.
 *
 * @param string $kind    Model name in assets/js/src/stage/main.js (the living city) or assets/js/src/stage.js (other pages).
 * @param string|array<int, string> $poster Still picture in assets/images/stage/, without extension. Two names: the picture
 *                        shown while the model loads, then the complete one for visitors without 3D.
 * @param string $loading Image loading attribute.
 * @param array<string, array<int, string>> $data What the model shows: photos, labels, notes.
 */
function sovassa_next_stage($kind, $poster, $loading = 'lazy', $data = array()) {
	$posters = (array) $poster;
	echo '<div class="nx-slot nx-slot--' . esc_attr($posters[0]) . '" data-stage="' . esc_attr($kind) . '"';
	foreach ($data as $name => $values) {
		echo ' data-' . esc_attr($name) . '="' . esc_attr(implode('|', $values)) . '"';
	}
	echo ' aria-hidden="true">';
	if (isset($posters[1])) {
		sovassa_next_still($posters[0], $loading, 'nx-early');
		sovassa_next_still($posters[1], 'lazy', 'nx-full');
	} else {
		sovassa_next_still($posters[0], $loading);
	}
	echo '</div>';
}

/**
 * A still picture of a 3D model, with a smaller one for phones and tablets when there is one. bin/make-stills.mjs makes them.
 *
 * @param string $name    File in assets/images/stage/, without extension.
 * @param string $loading Image loading attribute.
 * @param string $class   Class for the picture.
 */
function sovassa_next_still($name, $loading = 'lazy', $class = '') {
	$folder = get_stylesheet_directory() . '/assets/images/stage/';
	if (!file_exists($folder . $name . '.webp')) {
		return;
	}
	list($url, $version) = sovassa_next_asset('images/stage/' . $name . '.webp');
	echo '<picture' . ($class ? ' class="' . esc_attr($class) . '"' : '') . '>';
	if (file_exists($folder . $name . '-small.webp')) {
		list($small, $small_version) = sovassa_next_asset('images/stage/' . $name . '-small.webp');
		echo '<source media="(max-width: 1000px)" srcset="' . esc_url($small . '?ver=' . $small_version) . '">';
	}
	echo '<img src="' . esc_url($url . '?ver=' . $version) . '" alt="" width="1000" height="1000" loading="' . esc_attr($loading) . '"' . ('eager' === $loading ? ' fetchpriority="high"' : '') . '></picture>';
}

/**
 * Marks a scroll scene as live before its first paint, so its parts never show on top of each other
 * while the scripts load. Print it as the first thing inside the scene.
 *
 * @param string $class Class that assets/js/next.js also uses for the scene.
 */
function sovassa_next_early($class) {
	echo '<script>if(matchMedia("(min-width: 1001px) and (min-height: 560px) and (min-aspect-ratio: 1/1) and (prefers-reduced-motion: no-preference)").matches)document.currentScript.parentNode.classList.add("' . esc_js($class) . '")</script>';
}

/**
 * The headline font paints the first screen, so fetch it early.
 */
function sovassa_next_preload() {
	echo '<link rel="preload" href="' . esc_url(get_stylesheet_directory_uri() . '/assets/fonts/host-grotesk-latin.woff2') . '" as="font" type="font/woff2" crossorigin>' . "\n";
}
add_action('wp_head', 'sovassa_next_preload', 2);

/**
 * Page changes: the clicked building grows into the next opening. It has to run before the first paint, so it stands in the head.
 */
function sovassa_next_turn() {
	// The first paint waits until the opening is there, so the building always knows where to go. Browsers that do not know this skip it.
	echo '<link rel="expect" href="#nx-opened" blocking="render" media="(prefers-reduced-motion: no-preference)">' . "\n";
	echo '<style>@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }</style>' . "\n";
	echo '<script>' . file_get_contents(get_stylesheet_directory() . '/assets/js/turn.js') . "</script>\n"; // phpcs:ignore WordPress.WP.AlternativeFunctions, WordPress.Security.EscapeOutput
}
add_action('wp_head', 'sovassa_next_turn', 3);

/**
 * The next page is fetched while someone points at its link, so the change starts at once. WordPress leaves out logged-in visitors.
 *
 * @param array<string, string>|null $config WordPress settings for fetching ahead, or null when it is off.
 */
function sovassa_next_ahead($config) {
	return is_array($config) ? array('mode' => 'prefetch', 'eagerness' => 'moderate') : $config;
}
add_filter('wp_speculation_rules_configuration', 'sovassa_next_ahead');

/**
 * Section heading.
 *
 * @param string $title Section title.
 * @param string $lede  Optional supporting line.
 * @param string $id    Heading id, used by aria-labelledby.
 */
function sovassa_next_head($title, $lede = '', $id = '') {
	echo '<div class="nx-head"><h2 id="' . esc_attr($id) . '">' . esc_html($title) . '</h2>';
	if ($lede) {
		echo '<p>' . esc_html($lede) . '</p>';
	}
	sovassa_next_bits($id);
	echo '</div>';
}
