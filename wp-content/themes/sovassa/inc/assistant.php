<?php
/**
 * Answers for the chat. They are the site's own FAQs, services, and case studies, so the chat and the pages always agree.
 * No outside service is used and nothing a visitor types is sent here: chat.js finds the answer in the browser.
 *
 * @package Sovassa
 */

/**
 * Everything the chat can answer from the page content.
 *
 * @return array<int, array<string, string>>
 */
function sovassa_assistant_answers() {
	$answers = array();
	foreach (sovassa_pages() as $slug => $page) {
		$label = isset($page['nav_label']) ? $page['nav_label'] : 'Sovassa';
		$url   = sovassa_path($slug);
		foreach (isset($page['faq']) ? $page['faq'] : array() as $item) {
			// "About" lets a question that says "this service" be found by the name of the service.
			$answers[] = array('q' => $item['q'], 'a' => $item['a'], 'about' => 'home' === $slug ? '' : $label, 'url' => 'home' === $slug ? '' : $url, 'link' => $label);
		}
		if (isset($page['layout']) && in_array($page['layout'], array('service', 'industry', 'product', 'local', 'offer'), true)) {
			$answers[] = array('q' => $label, 'a' => isset($page['card']) ? $page['card'] : $page['intro'], 'about' => $label . ' ' . str_replace(array('-', '/'), ' ', $slug), 'url' => $url, 'link' => $label);
		}
	}
	foreach (sovassa_page('work')['items'] as $case) {
		if (!empty($case['slug'])) {
			$answers[] = array('q' => $case['title'], 'a' => $case['solution'] . ' ' . $case['result'], 'about' => $case['industry'] . ' ' . $case['id'] . ' example case study', 'url' => sovassa_path($case['slug']), 'link' => 'Read the full story');
		}
	}
	return $answers;
}

/**
 * Public address the chat reads once, when it is first opened.
 */
function sovassa_assistant_route() {
	register_rest_route(
		'sovassa/v1',
		'/answers',
		array(
			'methods'             => 'GET',
			'permission_callback' => '__return_true',
			'callback'            => static function () {
				$response = new WP_REST_Response(sovassa_assistant_answers());
				$response->header('Cache-Control', 'public, max-age=3600');
				return $response;
			},
		)
	);
}
add_action('rest_api_init', 'sovassa_assistant_route');

/**
 * What the chat says about the seasonal offer, while one runs.
 *
 * @return array<string, mixed>
 */
function sovassa_assistant_offer() {
	$offer = sovassa_season();
	return $offer ? array('offer' => array('text' => $offer['chat'], 'url' => sovassa_season_url(), 'until' => $offer['until'])) : array();
}

/**
 * Load the chat after the page.
 */
function sovassa_assistant_script() {
	wp_enqueue_script('sovassa-chat', get_template_directory_uri() . '/assets/js/chat.js', array(), SOVASSA_VERSION, array('in_footer' => true, 'strategy' => 'defer'));
	wp_add_inline_script(
		'sovassa-chat',
		'window.SovassaChat=' . wp_json_encode(sovassa_assistant_offer() + array('answers' => rest_url('sovassa/v1/answers'), 'home' => home_url(), 'whatsapp' => sovassa_whatsapp_url())) . ';',
		'before'
	);
}
add_action('wp_enqueue_scripts', 'sovassa_assistant_script');
