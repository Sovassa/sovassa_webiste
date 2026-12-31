<?php
/**
 * Small 3D scenes in the empty parts of a section. Each one shows what that section says.
 * Pictures: assets/images/bits/, made by assets/js/src/pieces.js.
 * Decoration only: hidden from assistive technology and clicks.
 *
 * @package SovassaNext
 */

/**
 * The scene beside a heading: its name, where it stands, and for "topic" the scene that belongs to the page.
 *
 * @param string $id Heading id.
 * @return array<int, mixed> Name, then x and y of its middle as percentages of the heading's place, size, and "under" to put it below the heading.
 */
function sovassa_next_bit($id) {
	// Right of a heading that spans the page, and under a heading that stands beside a list.
	$beside = array(88, 50, 1);
	$under  = array(0, 0, 1.15, 'under');
	$map    = array(
		'nx-built'      => array('topic', $under),
		'nx-practice'   => array('topic', $beside),
		'nx-guarantees' => array('handover', $under),
		'nx-idea'       => array('grow', $beside),
		'nx-reasons'    => array('bundle', $beside),
		'nx-culture'    => array('room', $beside),
		'nx-true'       => array('grow', $under),
		'nx-markets'    => array('shelf', $beside),
		'nx-after'      => array('estimate', $beside),
		'nx-matrix'     => array('stack', $beside),
		'nx-roles'      => array('seat', $beside),
		'nx-more'       => array('search', $beside),
	);
	$topics = array(
		'industries/professional-services' => 'article',
		'industries/ecommerce'             => 'offer',
		'industries/healthcare'            => 'records',
		'industries/education'             => 'search',
		'industries/real-estate'           => 'chat',
		'industries/software-and-startups' => 'match',
		'industries/saas'                  => 'dashboard',
		'industries/startups'              => 'website',
		'industries/fintech'               => 'answers',
		'work/healthcare'                  => 'records',
		'work/ride-hailing'                => 'taxi',
		'work/marketplace'                 => 'escrow',
	);
	if (!isset($map[$id])) {
		return array();
	}
	$name = $map[$id][0];
	if ('topic' === $name) {
		$here = get_queried_object();
		$slug = $here instanceof WP_Post ? get_page_uri($here) : '';
		$name = isset($topics[$slug]) ? $topics[$slug] : '';
	}
	return $name ? array_merge(array($name), $map[$id][1]) : array();
}

/**
 * Print the scene beside a heading. The heading must be positioned.
 *
 * @param string $id Heading id.
 */
function sovassa_next_bits($id) {
	$bit = sovassa_next_bit($id);
	if (!$bit) {
		return;
	}
	// Scenes wider than they are high.
	$wide  = array('taxi' => 1.5, 'escrow' => 2, 'offer' => 1.75, 'room' => 1.25, 'dashboard' => 1.25, 'match' => 1.25, 'grow' => 1.25, 'bundle' => 1.25, 'seat' => 1.25);
	$ratio = isset($wide[$bit[0]]) ? $wide[$bit[0]] : 1;
	list($url, $version) = sovassa_next_asset('images/bits/' . $bit[0] . '.webp');
	echo '<span class="nx-bits" aria-hidden="true"><span class="nx-bit' . (isset($bit[4]) ? ' nx-bit--' . esc_attr($bit[4]) : '') . '" data-bit style="--x:' . (float) $bit[1] . ';--y:' . (float) $bit[2] . ';--s:' . (float) $bit[3] . ';--r:' . (float) $ratio . '"><i><i><i><img src="' . esc_url($url . '?ver=' . $version) . '" alt="" width="' . (int) (2240 * $ratio) . '" height="1400" loading="lazy" fetchpriority="low" decoding="async"></i></i></i></span></span>';
}
