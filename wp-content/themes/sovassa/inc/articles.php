<?php
/**
 * Long-form rewrites of the starter insights.
 *
 * Each article body lives in inc/content/articles/<slug>.html. The theme writes
 * it into the post once per version, and only when nobody has edited that post
 * in WordPress since the theme last wrote it. Edited posts are left alone and
 * listed in an admin notice, so a rewrite never replaces someone's own changes.
 *
 * @package Sovassa
 */

/**
 * Articles to apply. Raise 'version' to push a revised body.
 *
 * @return array<string, array<string, mixed>>
 */
function sovassa_articles() {
	return array(
		'how-much-does-it-cost-to-build-an-app' => array(
			'version' => 2,
			'author'  => 'sukhwinder',
			'excerpt' => 'What actually sets the cost of an app: scope, user roles, platforms, integrations, and the costs teams forget. Plus how to get an estimate you can trust.',
		),
		'how-much-does-a-business-website-cost' => array(
			'version' => 2,
			'author'  => 'simran',
			'excerpt' => 'What sets the cost of a business website: scope, design, content, CMS, and integrations. Plus the costs outside the build and how to compare quotes.',
		),
		'how-to-choose-an-app-development-company' => array(
			'version' => 1,
			'author'  => 'simran',
			'excerpt' => 'How to choose an app development company: what to look for, questions to ask, warning signs, and the contract terms that protect you.',
		),
		'how-long-does-app-development-take' => array(
			'version' => 1,
			'author'  => 'sukhwinder',
			'excerpt' => 'The stages of app development, what makes each take longer, store review rules, and how to shorten the timeline without shipping something fragile.',
		),
		'seo-vs-paid-advertising' => array(
			'version' => 2,
			'author'  => 'simran',
			'excerpt' => 'SEO vs paid advertising compared: speed, cost, control, and long-term value. When each one fits, and why most businesses need both.',
		),
		'how-long-seo-takes' => array(
			'version' => 2,
			'author'  => 'simran',
			'excerpt' => 'How long SEO takes, what happens in what order, what speeds it up or slows it down, and how to tell it is working before traffic grows.',
		),
		'native-vs-cross-platform' => array(
			'version' => 2,
			'author'  => 'sukhwinder',
			'excerpt' => 'Native vs cross-platform app development: the real trade-offs in cost, performance, and maintenance, and how to choose for your product.',
		),
		'flutter-vs-react-native' => array(
			'version' => 1,
			'author'  => 'sukhwinder',
			'excerpt' => 'Flutter vs React Native compared for business apps: language, interface, talent, ecosystem, and performance, and how to choose for your team.',
		),
		'website-redesign-checklist' => array(
			'version' => 2,
			'author'  => 'simran',
			'excerpt' => 'A website redesign checklist covering goals, URL mapping and redirects, SEO, tracking, launch-day checks, and monitoring after go-live.',
		),
		'why-websites-do-not-generate-leads' => array(
			'version' => 2,
			'author'  => 'simran',
			'excerpt' => 'Why business websites struggle to turn traffic into qualified pipeline, and the structural, psychological, and technical fixes that generate real leads.',
		),
		'landing-page-vs-website' => array(
			'version' => 1,
			'author'  => 'simran',
			'excerpt' => 'Landing pages vs full websites compared: conversion mechanics, paid search efficiency, SEO implications, and how to choose the right destination for your traffic.',
		),
		'website-speed-and-conversion' => array(
			'version' => 1,
			'author'  => 'sukhwinder',
			'excerpt' => 'How page speed impacts pipeline, conversion rates, and SEO ranking: Core Web Vitals thresholds, the latency tax on revenue, technical bottlenecks, and how to fix them.',
		),
		'b2b-lead-generation' => array(
			'version' => 1,
			'author'  => 'simran',
			'excerpt' => 'A practical framework for B2B inbound lead generation: defining qualified opportunities, aligning search intent with service pages, eliminating conversion leaks, and marketing-to-sales handoffs.',
		),
		'how-to-build-a-b2b-website' => array(
			'version' => 2,
			'author'  => 'simran',
			'excerpt' => 'The step-by-step blueprint for building a high-converting B2B website: buyer persona navigation, service page architecture, objection handling, tech stack selection, and conversion paths.',
		),
		'telemedicine-app-development-guide' => array(
			'version' => 3,
			'title'   => 'How to build a telemedicine app',
			'author'  => 'sukhwinder',
			'excerpt' => 'What a telemedicine app needs: video visits, health records, privacy rules, the stages of the work, and what the cost depends on.',
		),
		'how-to-build-a-taxi-booking-app' => array(
			'version' => 3,
			'title'   => 'How to build a taxi booking app',
			'author'  => 'sukhwinder',
			'excerpt' => 'What a taxi app needs: passenger and driver apps, live tracking, dispatch, pricing, the stages of the work, and the choices to make early.',
		),
		'multi-vendor-marketplace-development-guide' => array(
			'version' => 3,
			'title'   => 'How to build a multi-vendor marketplace',
			'author'  => 'simran',
			'excerpt' => 'What a multi-vendor marketplace needs: vendor checks, split payments, stock, search, and the stages of the work.',
		),
		'signs-your-business-needs-an-app' => array(
			'version' => 1,
			'title'   => 'Does your business need an app?',
			'author'  => 'sukhwinder',
			'excerpt' => 'Clear signs that an app would help, signs you should wait, and what sits between a website and an app. With a ten-minute test you can do today.',
		),
		'how-to-validate-an-app-idea' => array(
			'version' => 1,
			'title'   => 'How to validate an app idea',
			'author'  => 'sukhwinder',
			'excerpt' => 'How to check an app idea before you pay to build it: who to talk to, what to ask, which test to run, and how to decide what to do next.',
		),
		'mvp-vs-full-product' => array(
			'version' => 1,
			'title'   => 'MVP vs full product: what to build first',
			'author'  => 'sukhwinder',
			'excerpt' => 'What belongs in a first version and what should wait. A side-by-side comparison, a way to choose, and the signs that it is time to grow.',
		),
		'common-app-development-mistakes' => array(
			'version' => 1,
			'title'   => '10 app development mistakes to avoid',
			'author'  => 'sukhwinder',
			'excerpt' => 'Ten mistakes that hurt app projects before, during, and after the build, and what to do instead. With a short check before you start.',
		),
		'cms-comparison' => array(
			'version' => 1,
			'title'   => 'WordPress, Webflow, Shopify, or custom: which CMS?',
			'author'  => 'simran',
			'excerpt' => 'WordPress, Webflow, Shopify, and custom setups compared by who edits the site, what it must do, and how easy it is to move away later.',
		),
		'website-launch-checklist' => array(
			'version' => 1,
			'title'   => 'Website launch checklist',
			'author'  => 'sukhwinder',
			'excerpt' => 'What to check before a website goes live: forms, content, phones, search, speed, and safety. Plus a plan for launch day and the first two weeks.',
		),
		'a-practical-seo-starting-point' => array(
			'version' => 1,
			'title'   => 'SEO for a new website: where to start',
			'author'  => 'simran',
			'excerpt' => 'SEO for a new website in the right order: what buyers type, which pages to make, what Google needs, what to measure, and what can wait.',
		),
		'how-to-brief-a-website-project' => array(
			'version' => 1,
			'title'   => 'How to write a website brief',
			'author'  => 'simran',
			'excerpt' => 'What to put in a website brief, how to plan the pages, and the mistakes that slow a project down. Includes a short brief you can copy.',
		),
		'content-marketing-strategy' => array(
			'version' => 1,
			'title'   => 'How to plan a content marketing strategy',
			'author'  => 'simran',
			'excerpt' => 'A content strategy you can write in an afternoon: how to find topics, match them to buyers, reuse each idea, and know if it is working.',
		),
		'linkedin-for-b2b-companies' => array(
			'version' => 1,
			'title'   => 'LinkedIn for B2B companies: a simple plan',
			'author'  => 'simran',
			'excerpt' => 'How B2B companies can use LinkedIn: what to set up, what to post, a simple week, when to pay for ads, and what to measure.',
		),
		'marketing-metrics-businesses-should-track' => array(
			'version' => 1,
			'title'   => 'The 5 marketing numbers worth tracking',
			'author'  => 'simran',
			'excerpt' => 'Five marketing numbers that help you decide what to do next month, how to set them up, and which popular numbers are only background.',
		),
		'where-automation-should-wait' => array(
			'version' => 1,
			'title'   => 'What to automate first in a small business',
			'author'  => 'sukhwinder',
			'excerpt' => 'How to choose the first task to automate, when AI helps and when a simple rule is better, and which work should stay with a person.',
		),
	);
}

/**
 * Write pending article versions into their posts.
 */
function sovassa_apply_articles() {
	$articles = sovassa_articles();
	$applied  = get_option('sovassa_articles_applied', array());
	$applied  = is_array($applied) ? $applied : array();
	$pending  = array();
	foreach ($articles as $slug => $article) {
		if (!isset($applied[$slug]) || (int) $applied[$slug] < (int) $article['version']) {
			$pending[$slug] = $article;
		}
	}
	if (!$pending || get_transient('sovassa_articles_lock')) {
		return;
	}
	set_transient('sovassa_articles_lock', 1, MINUTE_IN_SECONDS);

	$skipped = get_option('sovassa_articles_skipped', array());
	$skipped = is_array($skipped) ? $skipped : array();
	foreach ($pending as $slug => $article) {
		$file = __DIR__ . '/content/articles/' . $slug . '.html';
		$post = get_page_by_path($slug, OBJECT, 'post');
		if (!is_readable($file) || !$post instanceof WP_Post) {
			continue;
		}
		if (!sovassa_article_untouched($post)) {
			$skipped[$slug] = (int) $article['version'];
			$applied[$slug] = (int) $article['version'];
			continue;
		}
		$fields = array(
			'ID'           => $post->ID,
			'post_content' => trim((string) file_get_contents($file)),
			'post_excerpt' => $article['excerpt'],
		);
		if (isset($article['title'])) {
			$fields['post_title'] = $article['title'];
		}
		$result = wp_update_post($fields, true);
		if (is_wp_error($result)) {
			continue;
		}
		$saved = get_post($post->ID);
		update_post_meta($post->ID, '_sovassa_article_hash', md5($saved->post_content));
		$applied[$slug] = (int) $article['version'];
		unset($skipped[$slug]);
	}
	update_option('sovassa_articles_applied', $applied);
	update_option('sovassa_articles_skipped', $skipped);
	delete_transient('sovassa_articles_lock');
}
add_action('init', 'sovassa_apply_articles', 40);

/**
 * Short articles that now live inside a stronger one on the same subject.
 *
 * @return array<string, string> Old slug to the slug that replaced it.
 */
function sovassa_merged_articles() {
	return array(
		'when-you-should-not-build-an-app' => 'signs-your-business-needs-an-app',
		'website-architecture' => 'how-to-brief-a-website-project',
		'website-ux-mistakes' => 'why-websites-do-not-generate-leads',
		'website-conversion-optimisation' => 'why-websites-do-not-generate-leads',
		'why-traffic-does-not-equal-leads' => 'why-websites-do-not-generate-leads',
		'digital-marketing-funnel' => 'marketing-metrics-businesses-should-track',
		'how-technology-and-marketing-should-work-together' => 'how-to-build-a-b2b-website',
		'a-content-system-for-a-company-site' => 'content-marketing-strategy',
	);
}

/**
 * Turn merged articles into drafts, once. Nothing is deleted, and an article somebody has edited stays public.
 */
function sovassa_apply_merges() {
	if (get_option('sovassa_articles_merged') === '1') {
		return;
	}
	foreach (sovassa_merged_articles() as $slug => $into) {
		$post   = get_page_by_path($slug, OBJECT, 'post');
		$target = get_page_by_path($into, OBJECT, 'post');
		if ($post instanceof WP_Post && $target instanceof WP_Post && 'publish' === $post->post_status && 'publish' === $target->post_status && sovassa_article_untouched($post)) {
			wp_update_post(array('ID' => $post->ID, 'post_status' => 'draft'));
		}
	}
	update_option('sovassa_articles_merged', '1');
}
add_action('init', 'sovassa_apply_merges', 45);

/**
 * Whether the theme may replace this post's body.
 *
 * True when the theme wrote the current body itself, or when the post has
 * never been edited since it was created.
 *
 * @param WP_Post $post Post.
 * @return bool
 */
function sovassa_article_untouched($post) {
	$hash = get_post_meta($post->ID, '_sovassa_article_hash', true);
	if ($hash) {
		return md5($post->post_content) === $hash;
	}
	return $post->post_modified_gmt === $post->post_date_gmt;
}

/**
 * Tell editors which rewrites were skipped because the post had been edited.
 */
function sovassa_articles_notice() {
	if (!current_user_can('edit_posts')) {
		return;
	}
	$skipped = get_option('sovassa_articles_skipped', array());
	if (!is_array($skipped) || !$skipped) {
		return;
	}
	$links = array();
	foreach (array_keys($skipped) as $slug) {
		$post = get_page_by_path($slug, OBJECT, 'post');
		if ($post instanceof WP_Post) {
			$links[] = '<a href="' . esc_url(get_edit_post_link($post->ID)) . '">' . esc_html(get_the_title($post)) . '</a>';
		}
	}
	if (!$links) {
		return;
	}
	echo '<div class="notice notice-warning"><p>' . esc_html__('These insights were edited in WordPress, so the theme did not replace them with the new long-form version. The new text is in the theme folder under inc/content/articles/:', 'sovassa') . ' ' . wp_kses_post(implode(', ', $links)) . '</p></div>';
}
add_action('admin_notices', 'sovassa_articles_notice');
