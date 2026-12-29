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
		'first-app'                        => 'app',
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
 * 3D model for a service page. Models live in assets/js/src/stage.js.
 *
 * @param string $slug Page address.
 * @return string
 */
function sovassa_next_model($slug) {
	$map = array(
		'web-development'        => 'browser',
		'mobile-app-development' => 'app',
		'ai-automation'          => 'nodes',
		'ui-ux-design'           => 'layers',
		'seo'                    => 'rank',
		'digital-marketing'      => 'rise',
		'social-media-marketing' => 'tiles',
		'google-ads'             => 'target',
		'content-marketing'      => 'pages',
	);
	return isset($map[$slug]) ? $map[$slug] : 'mark';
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
 * Page hero in the pearl studio: words on one side, a 3D model on the other.
 *
 * @param array<string, mixed> $page Page definition: title, intro, and optional buttons.
 * @param array<string, mixed> $with form (template part under the introduction), stage (model name), poster (its still picture), facts (result figures), and, for that model, photos, labels, and notes.
 */
function sovassa_next_hero($page, $with = array()) {
	$primary   = isset($page['primary_cta']) ? $page['primary_cta'] : array('label' => 'Get a free consultation', 'url' => 'get-a-quote');
	$secondary = isset($page['secondary_cta']) ? $page['secondary_cta'] : array('label' => 'Explore our services', 'url' => 'services');
	$stage     = isset($with['stage']) ? $with['stage'] : '';
	?>
	<section class="nx-phero nx-phero--<?php echo $stage ? 'stage' : 'plain'; ?> nx-tint" data-studio>
		<?php sovassa_next_bits($stage ? 'hero' : 'plain'); ?>
		<div class="nx-wrap nx-phero__grid">
			<div class="nx-phero__copy">
				<?php sovassa_breadcrumbs(); ?>
				<h1 data-split><?php echo esc_html($page['title']); ?></h1>
				<p class="nx-phero__intro" data-in><?php echo esc_html($page['intro']); ?></p>
				<?php if (!empty($with['facts'])) { sovassa_next_facts($with['facts']); } ?>
				<?php if (!empty($with['form'])) { get_template_part($with['form']); } ?>
				<?php if ($primary) : ?>
					<div class="nx-actions" data-in>
						<a class="btn nx-btn" href="<?php echo esc_url(sovassa_url($primary['url'])); ?>"><?php echo esc_html($primary['label']); ?></a>
						<a class="btn nx-btn nx-btn--white" href="<?php echo esc_url(sovassa_url($secondary['url'])); ?>"><?php echo esc_html($secondary['label']); ?></a>
					</div>
				<?php endif; ?>
			</div>
			<?php if ($stage) { sovassa_next_stage($stage, isset($with['poster']) ? $with['poster'] : ('trade' === $stage && 1 === count($with['photos']) ? 'trade-' . $with['photos'][0] : $stage), 'eager', array_intersect_key($with, array_flip(array('photos', 'labels', 'notes')))); } ?>
		</div>
	</section>
	<?php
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
 * Linked service tiles, each with its own working drawing. Other pages get a photo.
 *
 * @param array<int, string> $slugs Page slugs.
 */
function sovassa_next_tiles($slugs) {
	$slugs = array_values(array_filter($slugs, 'sovassa_page'));
	echo '<ul class="nx-wall nx-wall--' . count($slugs) . '">';
	foreach ($slugs as $slug) {
		$item  = sovassa_page($slug);
		$photo = 'digital-marketing' === $slug ? 'digital' : sovassa_next_photo($slug);
		$drawn = (bool) locate_template('template-parts/home/scene-' . $photo . '.php');
		// Products we have built, and offers, show the still picture of their own 3D model.
		$model = isset($item['layout'], $item['case']) && 'product' === $item['layout'] ? sovassa_next_world(array('id' => $item['case'])) : (isset($item['stage']) ? $item['stage'] : '');
		echo '<li class="nx-brick nx-brick--' . esc_attr($model ? 'model' : ($drawn ? $photo : 'photo')) . '">';
		if ($model) {
			list($url, $version) = sovassa_next_asset('images/stage/' . $model . '.webp');
			echo '<img class="nx-brick__model" src="' . esc_url($url . '?ver=' . $version) . '" alt="" width="1000" height="1000" loading="lazy">';
		} elseif ($drawn) {
			sovassa_next_scene($photo);
		} else {
			echo '<img class="nx-brick__photo" src="' . esc_url(sovassa_home_image($photo)) . '" alt="" width="960" height="718" loading="lazy">';
		}
		echo '<div class="nx-brick__copy"><h3><a href="' . esc_url(sovassa_url($slug)) . '">' . esc_html($item['nav_label']) . '</a></h3><p>' . esc_html(isset($item['card']) ? $item['card'] : $item['intro']) . '</p></div></li>';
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
 * Links to the pages for each market.
 *
 * @param array<int, string> $names Page names under where-we-work.
 */
function sovassa_next_markets($names) {
	$items = array();
	foreach ($names as $name) {
		$place   = sovassa_page('where-we-work/' . $name);
		$items[] = array('title' => $place['nav_label'], 'text' => $place['card'], 'slug' => 'where-we-work/' . $name);
	}
	sovassa_next_rows($items);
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
	<section class="nx-end nx-tint" aria-labelledby="nx-end-title">
		<?php sovassa_next_bits('end'); ?>
		<div class="nx-wrap">
			<h2 id="nx-end-title">Tell us what you want to build or grow.</h2>
			<div class="nx-actions">
				<a class="btn nx-btn" href="<?php echo esc_url(home_url('/get-a-quote/')); ?>">Get a free consultation</a>
				<button type="button" class="nx-btn nx-btn--white" data-open-modal="booking">Book a 15-minute call</button>
			</div>
		</div>
	</section>
	<?php
}

/**
 * Name of the living scene for a case.
 *
 * @param array<string, mixed> $item Case from the work page.
 * @return string
 */
function sovassa_next_world($item) {
	$worlds = array('healthcare' => 'health', 'taxi' => 'taxi', 'marketplace' => 'market');
	return isset($item['id'], $worlds[$item['id']]) ? $worlds[$item['id']] : 'taxi';
}

/**
 * Result figures of a case.
 *
 * @param array<int, array<int, string>> $metrics Pairs of figure and label.
 */
function sovassa_next_facts($metrics) {
	echo '<dl class="nx-facts">';
	foreach ($metrics as $metric) {
		echo '<div><dt>' . esc_html($metric[1]) . '</dt><dd>' . esc_html($metric[0]) . '</dd></div>';
	}
	echo '</dl>';
}

/**
 * One case as a living product with a short story beside it.
 *
 * @param array<string, mixed> $item Case from the work page.
 */
function sovassa_next_case($item) {
	$world = sovassa_next_world($item);
	$tags  = array($item['service'], $item['industry'], $item['technology']);
	?>
	<article class="w-world w-world--<?php echo esc_attr($world); ?> nx-story nx-tint s1 s2 s3" id="<?php echo esc_attr($item['id']); ?>" data-world="0.22,0.46,0.7" data-tags="<?php echo esc_attr(implode('|', $tags)); ?>">
		<?php get_template_part('template-parts/worlds/' . $world); ?>
		<div class="nx-wrap nx-story__words">
			<div>
				<h2><?php echo esc_html($item['title']); ?></h2>
				<?php sovassa_next_facts($item['metrics']); ?>
				<div class="nx-story__text">
					<p><strong>Problem.</strong> <?php echo esc_html($item['challenge']); ?></p>
					<p><strong>What we built.</strong> <?php echo esc_html($item['solution']); ?></p>
					<?php if (!empty($item['result'])) : ?><p><strong>Result.</strong> <?php echo esc_html($item['result']); ?></p><?php endif; ?>
				</div>
				<ul class="nx-tags"><?php foreach ($tags as $tag) : ?><li><?php echo esc_html($tag); ?></li><?php endforeach; ?></ul>
				<div class="nx-actions">
					<a class="btn nx-btn" href="<?php echo esc_url(sovassa_url($item['slug'])); ?>">Read the full story</a>
					<a class="btn nx-btn nx-btn--white" href="<?php echo esc_url(home_url('/get-a-quote/')); ?>">Discuss a project like this</a>
				</div>
			</div>
		</div>
	</article>
	<?php
}

/**
 * The three products as small living cards, used on pages that point to the work page.
 *
 * @param string $title Heading.
 * @param string $note  Supporting line.
 * @param string $skip  Case to leave out, used on that case's own page.
 */
function sovassa_next_work($title, $note, $skip = '') {
	$items = array_filter(array_slice(sovassa_page('work')['items'], 0, 3), static function ($item) use ($skip) { return $item['id'] !== $skip; });
	?>
	<section class="nx-band nx-light" aria-labelledby="nx-work-title">
		<div class="nx-wrap">
			<div class="nx-insights__head"><?php sovassa_next_head($title, $note, 'nx-work-title'); ?><a class="nx-link" href="<?php echo esc_url(home_url('/work/')); ?>">See all work</a></div>
			<div class="nx-minis nx-minis--<?php echo count($items); ?>">
				<?php foreach ($items as $item) : ?>
					<?php $world = sovassa_next_world($item); ?>
					<article class="w-world w-world--<?php echo esc_attr($world); ?> nx-mini s1 s2 s3">
						<div class="nx-mini__art"><?php get_template_part('template-parts/worlds/' . $world); ?></div>
						<h3><a href="<?php echo esc_url(sovassa_url($item['slug'])); ?>"><?php echo esc_html($item['title']); ?></a></h3>
						<p><strong><?php echo esc_html($item['metrics'][0][0]); ?></strong> <?php echo esc_html($item['metrics'][0][1]); ?></p>
					</article>
				<?php endforeach; ?>
			</div>
		</div>
	</section>
	<?php
}

/**
 * Client quotes. Prints nothing until the parent's inc/content/company.php holds real, approved ones.
 *
 * @param string $slug Page address. The homepage passes nothing and shows the first three.
 */
function sovassa_next_quotes($slug = '') {
	$quotes = array_filter(sovassa_page('home')['proof']['testimonials'], static function ($quote) use ($slug) {
		return !empty($quote['quote']) && !empty($quote['name']) && !empty($quote['role']) && ('' === $slug || (!empty($quote['for']) && in_array($slug, $quote['for'], true)));
	});
	$quotes = array_slice($quotes, 0, 3);
	if (!$quotes) {
		return;
	}
	?>
	<section class="nx-band nx-light nx-said" aria-labelledby="nx-said-title">
		<div class="nx-wrap">
			<div class="nx-head"><h2 id="nx-said-title">In our clients’ words</h2></div>
			<div class="nx-said__list nx-said__list--<?php echo count($quotes); ?>">
				<?php foreach ($quotes as $quote) : ?>
					<figure>
						<blockquote><?php echo esc_html($quote['quote']); ?></blockquote>
						<figcaption>
							<?php if (!empty($quote['photo'])) : ?><img src="<?php echo esc_url(get_template_directory_uri() . '/assets/images/' . $quote['photo']); ?>" alt="" width="56" height="56" loading="lazy"><?php endif; ?>
							<span><strong><?php echo esc_html($quote['name']); ?></strong> <?php echo esc_html($quote['role']); ?></span>
						</figcaption>
					</figure>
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
