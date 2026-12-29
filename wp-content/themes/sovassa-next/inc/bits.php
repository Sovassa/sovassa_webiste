<?php
/**
 * Small 3D scenes in the empty parts of a section. Each one shows what that section says.
 * Pictures: assets/images/bits/, made by assets/js/src/pieces.js.
 * Decoration only: hidden from assistive technology and clicks.
 *
 * @package SovassaNext
 */

/**
 * Scenes for a page, in this order: its opening, its list of work, its options.
 * The opening stays empty where its large 3D model already tells the same story.
 *
 * @param string $slug Page address.
 * @return array<int, string>
 */
function sovassa_next_topic($slug) {
	$map = array(
		'web-development'                  => array('', 'dashboard', 'shop'),
		'mobile-app-development'           => array('phones', 'match', 'first'),
		'ai-automation'                    => array('handoff', 'chat'),
		'ui-ux-design'                     => array('wireframe', 'phones'),
		'seo'                              => array('search', 'article'),
		'digital-marketing'                => array('', 'channels', 'customers'),
		'social-media-marketing'           => array('month', 'chat'),
		'google-ads'                       => array('', 'offer'),
		'content-marketing'                => array('article', 'month'),
		'industries/professional-services' => array('offers', 'article'),
		'industries/ecommerce'             => array('shelf', 'offer'),
		'industries/healthcare'            => array('paths', 'records'),
		'industries/education'             => array('programs', 'search'),
		'industries/real-estate'           => array('listings', 'chat'),
		'industries/software-and-startups' => array('website', 'match'),
		'industries/saas'                  => array('match', 'dashboard'),
		'industries/startups'              => array('first', 'website'),
		'industries/fintech'               => array('fees', 'answers'),
		'industries'                       => array('town'),
		'work/healthcare'                  => array('', 'records'),
		'work/ride-hailing'                => array('', 'taxi'),
		'work/marketplace'                 => array('', 'escrow'),
		'solutions'                        => array('bundle'),
		'first-app'                        => array('first'),
		'taxi-app-development'             => array('taxi'),
		'telemedicine-app-development'     => array('records'),
		'marketplace-development'          => array('escrow'),
		'hire-developers'                  => array('seat'),
		'whatsapp-automation'              => array('chat'),
		'website-app-maintenance'          => array('dashboard'),
		'about'                            => array('room'),
		'contact'                          => array('estimate'),
	);
	return isset($map[$slug]) ? $map[$slug] : array();
}

/**
 * Scenes for one place on a page: name, then x and y of the middle as percentages of the place, and size.
 * "under" puts a scene just below the place instead. A number instead of a name takes that scene from the page's topic.
 *
 * @param string $place Section name or heading id.
 * @return array<int, array<int, mixed>>
 */
function sovassa_next_places($place) {
	// Right of a heading that spans the page, and under a heading that stands beside a list.
	$beside = array(88, 50, 1);
	$under  = array(0, 0, 1.15, 'under');
	$map    = array(
		// Homepage.
		'open'          => array(array('website', 48, 17.5, 0.9), array('chat', 91, 23, 0.92), array('customers', 53.5, 87, 0.85)),
		'taxi'          => array(array('taxi', 49, 86, 0.95)),
		'health'        => array(array('records', 49, 73, 1.1)),
		'market'        => array(array('escrow', 31.5, 89, 0.82)),
		'services'      => array(array('shop', 66, 46, 1.1)),
		'process'       => array(array('scope', 47, 21, 0.95)),
		'people'        => array(array('room', 80, 100, 1.05)),
		'faq'           => array(array('answers', 82, 14, 1.15)),
		'contact'       => array(array('estimate', 80, 76, 1.15)),
		// Opening of the other pages.
		'hero'          => array(array(0, 45, 17, 0.95)),
		'plain'         => array(array('scope', 84, 54, 1.7)),
		// Headings of the other pages.
		'nx-built'      => array(array_merge(array(1), $under)),
		'nx-delivers'   => array(array_merge(array(1), $under)),
		'nx-offers'     => array(array_merge(array(2), $beside)),
		'nx-practice'   => array(array_merge(array(1), $beside)),
		'nx-steps'      => array(array_merge(array('route'), $beside)),
		'nx-blueprint'  => array(array_merge(array('scope'), $beside)),
		'nx-guarantees' => array(array_merge(array('handover'), $under)),
		'nx-idea'       => array(array_merge(array('grow'), $beside)),
		'nx-reasons'    => array(array_merge(array('bundle'), $beside)),
		'nx-culture'    => array(array_merge(array('room'), $beside)),
		'nx-true'       => array(array_merge(array('grow'), $under)),
		'nx-markets'    => array(array_merge(array('shelf'), $beside)),
		'nx-after'      => array(array_merge(array('estimate'), $beside)),
		'nx-ways'       => array(array_merge(array('month'), $beside)),
		'nx-set'        => array(array_merge(array('website'), $under)),
		'nx-matrix'     => array(array_merge(array('stack'), $beside)),
		'nx-roles'      => array(array_merge(array('seat'), $beside)),
		'nx-more'       => array(array_merge(array('search'), $beside)),
		'end'           => array(array('estimate', 61, 34, 1.15)),
	);
	return isset($map[$place]) ? $map[$place] : array();
}

/**
 * Print the scenes for a place. Its parent must be positioned.
 *
 * @param string $place Section name or heading id.
 */
function sovassa_next_bits($place) {
	$here  = get_queried_object();
	$topic = sovassa_next_topic($here instanceof WP_Post ? get_page_uri($here) : '');
	// Scenes wider than they are high.
	$wide = array('customers' => 1.5, 'taxi' => 1.5, 'handoff' => 1.5, 'listings' => 1.5, 'escrow' => 2, 'shop' => 2, 'route' => 2, 'offer' => 1.75, 'town' => 1.75, 'room' => 1.25, 'channels' => 1.25, 'dashboard' => 1.25, 'paths' => 1.25, 'match' => 1.25, 'first' => 1.25, 'offers' => 1.25, 'grow' => 1.25, 'bundle' => 1.25, 'seat' => 1.25);
	$out  = '';
	foreach (sovassa_next_places($place) as $i => $bit) {
		$name = is_int($bit[0]) ? (isset($topic[$bit[0]]) ? $topic[$bit[0]] : '') : $bit[0];
		if (!$name) {
			continue;
		}
		$ratio = isset($wide[$name]) ? $wide[$name] : 1;
		list($url, $version) = sovassa_next_asset('images/bits/' . $name . '.webp');
		$out .= '<span class="nx-bit' . (isset($bit[4]) ? ' nx-bit--' . esc_attr($bit[4]) : '') . '" data-bit style="--x:' . (float) $bit[1] . ';--y:' . (float) $bit[2] . ';--s:' . (float) $bit[3] . ';--r:' . (float) $ratio . ';--i:' . (int) $i . '"><i><i><i><img src="' . esc_url($url . '?ver=' . $version) . '" alt="" width="' . (int) (2240 * $ratio) . '" height="1400" loading="lazy" fetchpriority="low" decoding="async"></i></i></i></span>';
	}
	if ($out) {
		echo '<span class="nx-bits nx-bits--' . esc_attr($place) . '" aria-hidden="true">' . $out . '</span>'; // phpcs:ignore WordPress.Security.EscapeOutput
	}
}
