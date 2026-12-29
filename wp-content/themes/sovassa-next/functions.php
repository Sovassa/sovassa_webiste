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

	foreach (is_front_page() ? array('components', 'next', 'worlds', 'home', 'stage', 'bits', 'tablet') : array('components', 'next', 'worlds', 'inner', 'stage', 'bits', 'tablet') as $name) {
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
 * Where the 3D stage finds its files. next.js loads the stage after the page has settled.
 */
function sovassa_next_stage_config() {
	list($url, $version) = sovassa_next_asset('js/stage.min.js');
	wp_add_inline_script(
		'sovassa-next-main',
		'window.SovassaStage=' . wp_json_encode(array(
			'src'    => $url . '?ver=' . $version,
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
 * @param string $kind    Model name in assets/js/src/stage.js.
 * @param string $poster  Still picture in assets/images/stage/, without extension.
 * @param string $loading Image loading attribute.
 * @param array<string, array<int, string>> $data What the model shows: photos, labels, notes.
 */
function sovassa_next_stage($kind, $poster, $loading = 'lazy', $data = array()) {
	$file = 'images/stage/' . $poster . '.webp';
	echo '<div class="nx-slot nx-slot--' . esc_attr($poster) . '" data-stage="' . esc_attr($kind) . '"';
	foreach ($data as $name => $values) {
		echo ' data-' . esc_attr($name) . '="' . esc_attr(implode('|', $values)) . '"';
	}
	echo ' aria-hidden="true">';
	if (file_exists(get_stylesheet_directory() . '/assets/' . $file)) {
		list($url, $version) = sovassa_next_asset($file);
		$small = 'images/stage/' . $poster . '-small.webp';
		if (file_exists(get_stylesheet_directory() . '/assets/' . $small)) {
			list($small_url, $small_version) = sovassa_next_asset($small);
			echo '<picture><source media="(max-width: 1000px)" srcset="' . esc_url($small_url . '?ver=' . $small_version) . '">';
			$after = '</picture>';
		}
		echo '<img src="' . esc_url($url . '?ver=' . $version) . '" alt="" width="1000" height="1000" loading="' . esc_attr($loading) . '"' . ('eager' === $loading ? ' fetchpriority="high"' : '') . '>' . (isset($after) ? $after : '');
	}
	echo '</div>';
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
