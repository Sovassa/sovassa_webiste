<?php
/**
 * Shared parts for inner pages. Page copy comes from the parent's inc/content/.
 *
 * @package SovassaNext
 */

/**
 * Photo for a service or industry slug, from the parent's assets/images/home/.
 *
 * @param string $slug Page slug.
 * @return string
 */
function sovassa_next_photo($slug) {
	$map = array(
		'web-development'                  => 'web',
		'mobile-app-development'           => 'app',
		'ai-automation'                    => 'ai',
		'ui-ux-design'                     => 'ux',
		'seo'                              => 'seo',
		'digital-marketing'                => 'grow',
		'social-media-marketing'           => 'social',
		'google-ads'                       => 'ads',
		'content-marketing'                => 'content',
		'solutions'                        => 'discover',
		'industries'                       => 'ind-shop',
		'industries/professional-services' => 'ind-pro',
		'industries/ecommerce'             => 'ind-shop',
		'industries/healthcare'            => 'ind-health',
		'industries/education'             => 'ind-edu',
		'industries/real-estate'           => 'ind-home',
		'industries/software-and-startups' => 'ind-log',
		'industries/saas'                  => 'ind-saas',
		'industries/startups'              => 'ind-rocket',
		'industries/fintech'               => 'ind-fin',
	);
	return isset($map[$slug]) ? $map[$slug] : 'hero';
}

/**
 * Background film. The script loads it only when it is near the screen.
 *
 * @param string $name File name in the parent's assets/videos/.
 */
function sovassa_next_film($name) {
	$base = get_template_directory_uri() . '/assets/videos/' . $name;
	echo '<div class="nx-film" aria-hidden="true"><video muted loop playsinline preload="none" poster="' . esc_url($base . '-poster.webp') . '" data-film="' . esc_url($base . '.mp4') . '"></video></div>';
}

/**
 * Drawn service scene, hidden from assistive technology.
 *
 * @param string $name Part name in template-parts/home/scene-*.php.
 */
function sovassa_next_scene($name) {
	echo '<span class="nx-scene" aria-hidden="true"><span>';
	get_template_part('template-parts/home/scene', $name);
	echo '</span></span>';
}

/**
 * Page hero. With a film it fills the screen; with a photo or scene it splits; otherwise it stays short.
 *
 * @param array<string, mixed>  $page Page definition: title, intro, and optional buttons.
 * @param array<string, string> $with One of film, photo, scene, or map.
 */
function sovassa_next_hero($page, $with = array()) {
	$primary   = isset($page['primary_cta']) ? $page['primary_cta'] : array('label' => 'Get a free consultation', 'url' => 'get-a-quote');
	$secondary = isset($page['secondary_cta']) ? $page['secondary_cta'] : array('label' => 'Explore our services', 'url' => 'services');
	$kind      = $with ? key($with) : 'plain';
	?>
	<section class="nx-phero nx-phero--<?php echo esc_attr('scene' === $kind ? 'photo' : $kind); ?>">
		<?php if ('film' === $kind) { sovassa_next_film($with['film']); } ?>
		<div class="nx-wrap nx-phero__grid">
			<div class="nx-phero__copy">
				<?php sovassa_breadcrumbs(); ?>
				<h1 data-split><?php echo esc_html($page['title']); ?></h1>
				<p class="nx-phero__intro" data-in><?php echo esc_html($page['intro']); ?></p>
				<?php if ($primary) : ?>
					<div class="nx-actions" data-in>
						<a class="btn nx-btn nx-btn--teal" href="<?php echo esc_url(sovassa_url($primary['url'])); ?>"><?php echo esc_html($primary['label']); ?></a>
						<a class="btn nx-btn nx-btn--glass" href="<?php echo esc_url(sovassa_url($secondary['url'])); ?>"><?php echo esc_html($secondary['label']); ?></a>
					</div>
				<?php endif; ?>
			</div>
			<?php if ('photo' === $kind) : ?>
				<div class="nx-phero__media"><img src="<?php echo esc_url(sovassa_home_image($with['photo'])); ?>" alt="" width="960" height="718" fetchpriority="high"></div>
			<?php elseif ('scene' === $kind) : ?>
				<div class="nx-phero__media nx-tile--scene nx-tile--<?php echo esc_attr($with['scene']); ?>"><?php sovassa_next_scene($with['scene']); ?></div>
			<?php endif; ?>
		</div>
	</section>
	<?php
}

/**
 * Illustration from the parent's assets/images/.
 *
 * @param string $name File name without extension.
 * @param string $alt  Description.
 */
function sovassa_next_still($name, $alt) {
	echo '<img class="nx-still" src="' . esc_url(get_template_directory_uri() . '/assets/images/' . $name . '.webp') . '" alt="' . esc_attr($alt) . '" width="1024" height="575" loading="lazy" data-shutter>';
}

/**
 * Ruled rows: title on one side, explanation on the other.
 *
 * @param array<int, array<string, string>> $items Items with title, text, and an optional slug.
 */
function sovassa_next_rows($items) {
	echo '<ul class="nx-rows">';
	foreach ($items as $item) {
		$inner = '<h3>' . esc_html($item['title']) . '</h3><p>' . esc_html($item['text']) . '</p>';
		echo '<li>' . (empty($item['slug']) ? $inner : '<a href="' . esc_url(sovassa_url($item['slug'])) . '">' . $inner . '</a>') . '</li>';
	}
	echo '</ul>';
}

/**
 * Short statements in an open grid.
 *
 * @param array<int, array<string, string>> $items Items with title and text.
 */
function sovassa_next_cells($items) {
	echo '<div class="nx-cells nx-cells--' . (int) (0 === count($items) % 3 ? 3 : 2) . '">';
	foreach ($items as $item) {
		echo '<div><h3>' . esc_html($item['title']) . '</h3><p>' . esc_html($item['text']) . '</p></div>';
	}
	echo '</div>';
}

/**
 * Steps in order, joined by a line that fills as the page scrolls.
 *
 * @param array<int, array<string, string>> $steps Steps with title, text, and an optional result.
 */
function sovassa_next_line($steps) {
	echo '<ol class="nx-path" data-line style="--n:' . count($steps) . '">';
	foreach ($steps as $step) {
		echo '<li><h3>' . esc_html($step['title']) . '</h3><p>' . esc_html($step['text']) . '</p>';
		echo empty($step['get']) ? '' : '<p class="nx-path__get">' . esc_html($step['get']) . '</p>';
		echo '</li>';
	}
	echo '</ol>';
}

/**
 * Linked photo or scene tiles for services.
 *
 * @param array<int, string> $slugs Page slugs.
 */
function sovassa_next_tiles($slugs) {
	$scenes = array('mobile-app-development', 'ai-automation', 'seo', 'google-ads');
	$slugs  = array_values(array_filter($slugs, 'sovassa_page'));
	echo '<ul class="nx-tiles nx-tiles--' . count($slugs) . '">';
	foreach ($slugs as $slug) {
		$item  = sovassa_page($slug);
		$photo = sovassa_next_photo($slug);
		$drawn = in_array($slug, $scenes, true);
		echo '<li><a class="nx-tile' . ($drawn ? ' nx-tile--scene nx-tile--' . esc_attr($photo) : '') . '" href="' . esc_url(sovassa_url($slug)) . '">';
		if ($drawn) {
			sovassa_next_scene($photo);
		} else {
			echo '<img src="' . esc_url(sovassa_home_image($photo)) . '" alt="" width="960" height="718" loading="lazy">';
		}
		echo '<span class="nx-tile__copy"><strong>' . esc_html($item['nav_label']) . '</strong><span class="nx-tile__text">' . esc_html(isset($item['card']) ? $item['card'] : $item['intro']) . '</span></span></a></li>';
	}
	echo '</ul>';
}

/**
 * Photo for an article, chosen by the service it supports so a list does not repeat one picture.
 *
 * @param WP_Post $post Article.
 * @return string
 */
function sovassa_next_post_photo($post) {
	$pool     = array(
		'web-development'        => array('web', 'build', 'hero', 'design'),
		'mobile-app-development' => array('app', 'design', 'ind-fin', 'discover'),
		'ai-automation'          => array('ai', 'ind-saas'),
		'ui-ux-design'           => array('ux', 'discover', 'design'),
		'seo'                    => array('seo', 'ind-log', 'content'),
		'digital-marketing'      => array('grow', 'team', 'ads'),
		'social-media-marketing' => array('social'),
		'google-ads'             => array('ads', 'grow'),
		'content-marketing'      => array('content', 'team', 'discover'),
	);
	$services = sovassa_services_for_post($post);
	$photos   = $services && isset($pool[$services[0]]) ? $pool[$services[0]] : array('hero', 'team', 'discover');
	return $photos[$post->ID % count($photos)];
}

/**
 * Article cards. The first one leads.
 *
 * @param array<int, WP_Post> $posts Articles.
 * @param string              $grid  Extra class, for example nx-posts--even.
 */
function sovassa_next_posts($posts, $grid = '') {
	echo '<div class="nx-posts ' . esc_attr($grid) . '">';
	foreach ($posts as $item) {
		$minutes = max(1, (int) round(str_word_count(wp_strip_all_tags($item->post_content)) / 220));
		echo '<a class="nx-post" href="' . esc_url(get_permalink($item)) . '">';
		echo '<span class="nx-post__img"><img src="' . esc_url(sovassa_home_image(sovassa_next_post_photo($item))) . '" alt="" width="960" height="718" loading="lazy"></span>';
		echo '<h3>' . esc_html(get_the_title($item)) . '</h3><p>' . esc_html(get_the_excerpt($item)) . '</p>';
		echo '<span class="nx-post__meta">' . esc_html($minutes) . ' min read</span></a>';
	}
	echo '</div>';
}

/**
 * FAQ. The same items feed the FAQPage structured data in the parent.
 *
 * @param array<int, array<string, string>> $items Questions and answers.
 */
function sovassa_next_faq($items) {
	if ($items) {
		get_template_part(
			'template-parts/home/nx',
			'faq',
			array(
				'page' => array('faq' => $items),
				'copy' => array('title' => 'Questions, answered plainly', 'text' => 'Short answers to the decisions this page is meant to support.'),
			)
		);
	}
}

/**
 * Closing invitation.
 */
function sovassa_next_end() {
	?>
	<section class="nx-end" aria-labelledby="nx-end-title">
		<?php sovassa_next_film('together'); ?>
		<div class="nx-wrap">
			<h2 id="nx-end-title">Tell us what you want to build or grow.</h2>
			<div class="nx-actions">
				<a class="btn nx-btn nx-btn--teal" href="<?php echo esc_url(home_url('/get-a-quote/')); ?>">Get a free consultation</a>
				<button type="button" class="nx-btn nx-btn--glass" data-open-modal="booking">Book a 15-minute call</button>
			</div>
		</div>
	</section>
	<?php
}

/**
 * One case panel with its full story.
 *
 * @param array<string, mixed> $item Case from the work page.
 * @param bool                 $link Link to the work page instead of carrying the anchor.
 */
function sovassa_next_case($item, $link = false) {
	$themes = array('healthcare' => 'health', 'taxi' => 'taxi', 'marketplace' => 'market');
	$tags   = $item['service'] . '|' . $item['industry'] . '|' . $item['technology'];
	?>
	<article class="nx-case nx-case--full nx-case--<?php echo esc_attr(isset($themes[$item['id']]) ? $themes[$item['id']] : 'taxi'); ?>" id="<?php echo esc_attr($item['id']); ?>" data-tags="<?php echo esc_attr($tags); ?>">
		<div class="nx-case__copy">
			<h2><?php echo esc_html($item['title']); ?></h2>
			<p><strong>Challenge.</strong> <?php echo esc_html($item['challenge']); ?></p>
			<p><strong>Solution.</strong> <?php echo esc_html($item['solution']); ?></p>
			<?php if (!empty($item['result'])) : ?><p><strong>Result.</strong> <?php echo esc_html($item['result']); ?></p><?php endif; ?>
		</div>
		<div class="nx-case__side">
			<div class="nx-case__shot"><img src="<?php echo esc_url(get_template_directory_uri() . '/assets/images/' . $item['image']); ?>" alt="<?php echo esc_attr($item['title']); ?>" width="1376" height="768" loading="lazy"></div>
			<?php if (!empty($item['metrics'])) : ?>
				<dl class="nx-case__metrics"><?php foreach ($item['metrics'] as $metric) : ?><div><dt><?php echo esc_html($metric[1]); ?></dt><dd><?php echo esc_html($metric[0]); ?></dd></div><?php endforeach; ?></dl>
			<?php endif; ?>
			<ul class="nx-tags"><li><?php echo esc_html($item['service']); ?></li><li><?php echo esc_html($item['industry']); ?></li><li><?php echo esc_html($item['technology']); ?></li></ul>
			<div class="nx-actions">
				<?php if ($link) : ?><a class="btn nx-btn nx-btn--white" href="<?php echo esc_url(home_url('/work/#' . $item['id'])); ?>">View the full case study</a><?php endif; ?>
				<a class="btn nx-btn nx-btn--<?php echo $link ? 'glass' : 'white'; ?>" href="<?php echo esc_url(home_url('/get-a-quote/')); ?>"><?php echo $link ? 'Estimate a similar scope' : 'Discuss a project like this'; ?></a>
			</div>
		</div>
	</article>
	<?php
}

/**
 * Work examples as linked panels, used on pages that point to the work page.
 *
 * @param string $title Heading.
 * @param string $note  Supporting line.
 */
function sovassa_next_work($title, $note) {
	?>
	<section class="nx-band nx-light" aria-labelledby="nx-work-title">
		<div class="nx-wrap">
			<div class="nx-insights__head"><?php sovassa_next_head($title, $note, 'nx-work-title'); ?><a class="nx-link" href="<?php echo esc_url(home_url('/work/')); ?>">View all work types</a></div>
			<div class="nx-shapes">
				<?php foreach (array_slice(sovassa_page('work')['items'], 0, 3) as $item) : ?>
					<article><img src="<?php echo esc_url(get_template_directory_uri() . '/assets/images/' . $item['image']); ?>" alt="" width="1376" height="768" loading="lazy">
						<h3><?php echo esc_html($item['title']); ?></h3><p><strong>Challenge.</strong> <?php echo esc_html($item['challenge']); ?></p><p><strong>Solution.</strong> <?php echo esc_html($item['solution']); ?></p>
						<ul class="nx-tags"><li><?php echo esc_html($item['service']); ?></li></ul></article>
				<?php endforeach; ?>
			</div>
		</div>
	</section>
	<?php
}

/**
 * Topic links above article lists. Empty topics are left out.
 *
 * @param array<int, string> $names Category names.
 */
function sovassa_next_topics($names) {
	$current = is_category() ? get_queried_object_id() : 0;
	echo '<nav class="nx-filters" aria-label="Topics"><a href="' . esc_url(home_url('/insights/')) . '"' . ($current ? '' : ' aria-current="page"') . '>All</a>';
	foreach ($names as $name) {
		$term = get_term_by('name', $name, 'category');
		if ($term && $term->count > 0) {
			echo '<a href="' . esc_url(get_category_link($term)) . '"' . ($current === (int) $term->term_id ? ' aria-current="page"' : '') . '>' . esc_html($name) . '</a>';
		}
	}
	echo '</nav>';
}
