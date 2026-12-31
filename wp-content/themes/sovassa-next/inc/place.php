<?php
/**
 * The living city on inner pages: a page's own place, its still pictures, and the sections that show it.
 * The 3D is in assets/js/src/stage/place.js, with one file for each place in craft/. bin/make-stills.mjs makes the pictures.
 *
 * @package SovassaNext
 */

/**
 * The place a page has in the city: the name of its file in craft/ and of its pictures.
 *
 * @param string $slug Page address.
 * @return string Empty when the page has none yet.
 */
function sovassa_next_place($slug) {
	$map = array(
		'web-development'        => 'web',
		'mobile-app-development' => 'apps',
		'ai-automation'          => 'ai',
		'ui-ux-design'           => 'design',
		'seo'                    => 'seo',
		'digital-marketing'      => 'digital',
		'social-media-marketing' => 'social',
		'google-ads'             => 'ads',
		'content-marketing'      => 'content',
	);
	return isset($map[$slug]) ? $map[$slug] : '';
}

/**
 * One of the three moments of a place. All moments on a page share one 3D model.
 *
 * @param string $place  Name from sovassa_next_place(), or city: all places on one table (stage/table.js).
 * @param string $moment open (at work), steps (put together), or end (evening).
 */
function sovassa_next_view($place, $moment) {
	$open = 'open' === $moment;
	$city = 'city' === $place;
	$data = $city ? array('moment' => array($moment)) : array('place' => array($place), 'moment' => array($moment));
	// The evening has a sky of its own behind it, so its model is drawn inside the section.
	if ('end' === $moment) {
		$data['own'] = array();
	}
	sovassa_next_stage($city ? 'table' : 'place', 'place-' . $place . ($open ? '' : '-' . $moment), $open ? 'eager' : 'lazy', $data);
}

/**
 * The names of all places on the city's table. Each one is a link that follows its building (stage/table.js).
 * The first two numbers say where it stands on the still picture: shares of the model's own box, printed by bin/make-stills.mjs.
 * The third: it stands on the roof, not at the kerb.
 */
function sovassa_next_names() {
	$names = array(
		'web-development'        => array('Websites', 0.265, 0.194, 1),
		'mobile-app-development' => array('Mobile apps', 0.596, 0.117, 1),
		'ai-automation'          => array('AI', 0.483, 0.523),
		'ui-ux-design'           => array('UI/UX', 0.412, 0.098, 1),
		'seo'                    => array('SEO', 0.745, 0.254, 1),
		'digital-marketing'      => array('Marketing', 0.229, 0.574),
		'social-media-marketing' => array('Social media', 0.371, 0.737),
		'google-ads'             => array('Google Ads', 0.749, 0.646),
		'content-marketing'      => array('Content', 0.596, 0.77),
	);
	echo '<nav class="nx-names" data-names aria-label="Our services">';
	foreach ($names as $slug => $at) {
		list($name, $x, $y) = $at;
		echo '<a href="' . esc_url(sovassa_url($slug)) . '"' . (isset($at[3]) ? '' : ' class="is-low"') . ' style="--x:' . esc_attr($x) . ';--y:' . esc_attr($y) . '" aria-label="' . esc_attr(sovassa_page($slug)['nav_label']) . '"><b>' . esc_html($name) . '</b></a>';
	}
	echo '</nav>';
}

/**
 * Steps of an engagement. The page's place is put together beside them, one part for each step.
 *
 * @param string                            $title Section title.
 * @param array<int, array<string, string>> $steps Three or four steps with title, text, and an optional result.
 * @param string                            $place Name for sovassa_next_view().
 */
function sovassa_next_built($title, $steps, $place) {
	$three = 3 === count($steps);
	?>
	<section class="nx-make nx-tint s1 s2<?php echo $three ? '' : ' s3'; ?>" data-studio aria-labelledby="nx-steps" data-world="<?php echo $three ? '0.32,0.64' : '0.24,0.5,0.76'; ?>"><?php sovassa_next_early('is-live'); ?>
		<div class="nx-make__pin">
			<div class="nx-wrap nx-make__words">
				<h2 id="nx-steps"><?php echo esc_html($title); ?></h2>
				<ol class="nx-steps">
					<?php foreach ($steps as $i => $step) : ?>
						<li>
							<h3><span><?php echo (int) $i + 1; ?></span><?php echo esc_html($step['title']); ?></h3>
							<div class="nx-steps__body"><div><p><?php echo esc_html($step['text']); ?></p><?php if (!empty($step['get'])) : ?><p class="nx-steps__get"><?php echo esc_html($step['get']); ?></p><?php endif; ?></div></div>
						</li>
					<?php endforeach; ?>
				</ol>
			</div>
			<?php sovassa_next_view($place, 'steps'); ?>
		</div>
	</section>
	<?php
}

/**
 * Four close-ups of a place. Script shows the one that belongs to the row being read.
 *
 * @param string $place Name from sovassa_next_place().
 */
function sovassa_next_looks($place) {
	echo '<div class="nx-looks" aria-hidden="true">';
	for ($i = 1; $i <= 4; $i++) {
		sovassa_next_still('look-' . $place . '-' . $i, 'lazy', 1 === $i ? 'is-on' : '');
	}
	echo '</div>';
}

/**
 * An open list: what we deliver, or the options. Items with a page of their own are links.
 *
 * @param array<int, array<string, string>> $items Items with title, text, and an optional slug.
 * @param bool                              $small Smaller rows, in two columns where there is room.
 */
function sovassa_next_open($items, $small = false) {
	echo '<ul class="nx-open__list' . ($small ? ' nx-open__list--small' : '') . '">';
	foreach ($items as $i => $item) {
		$title = esc_html($item['title']);
		echo '<li data-look="' . (int) $i % 4 . '"><h3>' . (empty($item['slug']) ? $title : '<a href="' . esc_url(sovassa_url($item['slug'])) . '">' . $title . '</a>') . '</h3><p>' . esc_html($item['text']) . '</p></li>';
	}
	echo '</ul>';
}

/**
 * The still picture of the building that stands for a page.
 *
 * @param string $slug Page address.
 * @return string File in assets/images/stage/, without extension. Empty when there is none.
 */
function sovassa_next_building($slug) {
	$place = sovassa_next_place($slug);
	if ($place) {
		return 'place-' . $place;
	}
	if (0 === strpos($slug, 'industries/')) {
		return 'trade-' . substr($slug, 11);
	}
	// Until it has a place of its own: the office with a team at work on its roof.
	if ('hire-developers' === $slug) {
		return 'trade-professional-services';
	}
	$item = sovassa_page($slug);
	// Cases, and products like them, show the phone of that product.
	if (isset($item['layout'], $item['case']) && in_array($item['layout'], array('product', 'case'), true)) {
		return 'home-' . sovassa_next_world(array('id' => $item['case']));
	}
	return isset($item['stage']) ? $item['stage'] : '';
}

/**
 * The picture of a linked page: its building, or a few of them for a page that brings several together.
 *
 * @param string $slug Page address.
 */
function sovassa_next_picture($slug) {
	$groups = array(
		'solutions'  => array('place-seo', 'place-ads', 'place-web'),
		'industries' => array('trade-real-estate', 'trade-healthcare', 'trade-ecommerce', 'trade-fintech'),
	);
	if (empty($groups[$slug])) {
		sovassa_next_still(sovassa_next_building($slug));
		return;
	}
	echo '<span class="nx-few nx-few--' . esc_attr($slug) . '">';
	foreach ($groups[$slug] as $name) {
		sovassa_next_still($name);
	}
	echo '</span>';
}

/**
 * The cover of an article: a moment in the city that belongs to what it is about, or a close-up of the service it supports.
 *
 * @param WP_Post $post Article.
 * @return string File in assets/images/stage/, without extension.
 */
function sovassa_next_cover($post) {
	if (file_exists(get_stylesheet_directory() . '/assets/images/stage/cover-' . $post->post_name . '.webp')) {
		return 'cover-' . $post->post_name;
	}
	$services = sovassa_services_for_post($post);
	$place    = $services ? sovassa_next_place($services[0]) : '';
	return 'look-' . ($place ? $place : 'web') . '-' . ($post->ID % 4 + 1);
}

/**
 * Address of a still picture, for script that shows it later.
 *
 * @param string $name File in assets/images/stage/, without extension.
 * @return string
 */
function sovassa_next_still_url($name) {
	list($url, $version) = sovassa_next_asset('images/stage/' . $name . '.webp');
	return $url . '?ver=' . $version;
}

/**
 * Tiny picture of a page's building, for the phone menu and the search window.
 *
 * @param string $slug Page address.
 * @return bool False when the page has none.
 */
function sovassa_next_tiny($slug) {
	$name = sovassa_next_building($slug) . '-tiny';
	if (!file_exists(get_stylesheet_directory() . '/assets/images/stage/' . $name . '.webp')) {
		return false;
	}
	echo '<img class="nx-tiny" src="' . esc_url(sovassa_next_still_url($name)) . '" alt="" width="168" height="168" loading="lazy">';
	return true;
}

/**
 * Linked pages, each shown by its building.
 *
 * @param array<int, string> $slugs Page addresses.
 */
function sovassa_next_lots($slugs) {
	$slugs = array_values(array_filter($slugs, 'sovassa_page'));
	echo '<ul class="nx-lots nx-lots--' . count($slugs) . '">';
	foreach ($slugs as $slug) {
		$item = sovassa_page($slug);
		echo '<li class="nx-lot"><div class="nx-lot__view" aria-hidden="true">';
		sovassa_next_picture($slug);
		echo '</div><div class="nx-lot__words"><h3><a href="' . esc_url(sovassa_url($slug)) . '">' . sovassa_next_tail($item['nav_label']) . '</a></h3><p>' . esc_html(isset($item['card']) ? $item['card'] : $item['intro']) . '</p></div></li>';
	}
	echo '</ul>';
}

/**
 * A link's words with their last one marked, so the arrow after it never stands alone on a new line.
 *
 * @param string $text Plain text.
 * @return string Safe HTML.
 */
function sovassa_next_tail($text) {
	$cut = strrpos($text, ' ');
	return esc_html(false === $cut ? '' : substr($text, 0, $cut + 1)) . '<span class="nx-tail">' . esc_html(false === $cut ? $text : substr($text, $cut + 1)) . '</span>';
}

/**
 * Linked pages in a short list, each with a small picture of its building.
 *
 * @param array<int, string> $slugs Page addresses.
 */
function sovassa_next_rail($slugs) {
	echo '<ul class="nx-rail">';
	foreach (array_filter($slugs, 'sovassa_page') as $slug) {
		$item = sovassa_page($slug);
		echo '<li><span class="nx-rail__view" aria-hidden="true">';
		sovassa_next_picture($slug);
		echo '</span><div><h3><a href="' . esc_url(sovassa_url($slug)) . '">' . sovassa_next_tail($item['nav_label']) . '</a></h3><p>' . esc_html(isset($item['card']) ? $item['card'] : $item['intro']) . '</p></div></li>';
	}
	echo '</ul>';
}
