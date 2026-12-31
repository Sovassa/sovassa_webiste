<?php
/**
 * Service page: the service's own place in the city, at work, taken apart, and in evening light.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$page   = $args['page'];
$slug   = get_queried_object() instanceof WP_Post ? get_queried_object()->post_name : '';
$place  = sovassa_next_place($slug);
$market = empty($page['industry']) ? null : sovassa_page($page['industry']);
sovassa_next_hero($page, array('place' => $place));
?>
<section class="nx-say" aria-labelledby="nx-problem">
	<div class="nx-daylight" aria-hidden="true"><i></i></div>
	<div class="nx-wrap">
		<div class="nx-say__lead">
			<p class="nx-say__big" data-words><?php echo esc_html($page['detail'][0]); ?></p>
			<div class="nx-say__rest">
				<?php foreach (array_slice($page['detail'], 1) as $paragraph) : ?><p><?php echo esc_html($paragraph); ?></p><?php endforeach; ?>
				<?php if ($market) : ?><p><a class="nx-link" href="<?php echo esc_url(sovassa_url($page['industry'])); ?>">How this shows up in <?php echo esc_html($market['nav_label']); ?></a></p><?php endif; ?>
			</div>
		</div>
		<div class="nx-mosaic">
			<div class="nx-head"><h2 id="nx-problem"><?php echo esc_html($page['challenges_intro']); ?></h2></div>
			<?php foreach ($page['challenges'] as $item) : ?><div class="nx-glass"><h3><?php echo esc_html($item['title']); ?></h3><p><?php echo esc_html($item['text']); ?></p></div><?php endforeach; ?>
		</div>
	</div>
</section>
<section class="nx-open" aria-labelledby="nx-delivers">
	<div class="nx-wrap nx-open__grid">
		<div class="nx-open__side">
			<div class="nx-head"><h2 id="nx-delivers">What we deliver</h2></div>
			<?php sovassa_next_looks($place); ?>
		</div>
		<div class="nx-open__lists">
			<?php sovassa_next_open($page['delivers']); ?>
			<?php if (!empty($page['offers'])) : ?>
				<p class="nx-open__more" id="nx-offers">Each one can stand alone or sit inside a larger engagement.</p>
				<?php sovassa_next_open($page['offers'], true); ?>
			<?php endif; ?>
		</div>
	</div>
</section>
<section class="nx-in" aria-labelledby="nx-caps">
	<div class="nx-wrap">
		<div class="nx-head"><h2 id="nx-caps">Included in a typical engagement.</h2></div>
		<ul class="nx-in__wall"><?php foreach ($page['capabilities'] as $item) : ?><li><?php echo esc_html($item); ?></li><?php endforeach; ?></ul>
		<div class="nx-in__tools">
			<div>
				<h3>Tools we will actually discuss.</h3>
				<ul class="nx-tags"><?php foreach ($page['stack'] as $item) : ?><li><?php echo esc_html($item); ?></li><?php endforeach; ?></ul>
			</div>
			<p><?php echo esc_html($page['quality']); ?></p>
		</div>
		<div class="nx-review">
			<div>
				<h3>Not ready to start? Get a free <span class="nx-keep">15-minute</span> review.</h3>
				<p>A senior engineer looks at your website, app, or plan and tells you what to fix first. No sales pitch.</p>
			</div>
			<div class="nx-review__do">
				<button type="button" class="nx-btn nx-btn--teal" data-open-modal="audit">Request a free review</button>
				<p>Reply within one working day. We can sign an NDA first.</p>
				<?php if (in_array($slug, array('web-development', 'seo', 'digital-marketing', 'google-ads'), true)) : ?><p><a class="nx-link" href="<?php echo esc_url(home_url('/website-check/')); ?>">Or check your website now</a></p><?php endif; ?>
			</div>
		</div>
	</div>
</section>
<?php
sovassa_next_built('How an engagement moves.', $page['process'], $place);
sovassa_next_quotes($slug);
?>
<?php if (!empty($page['related'])) : ?>
<section class="nx-band nx-light" aria-labelledby="nx-related">
	<div class="nx-wrap">
		<div class="nx-head"><h2 id="nx-related">Continue with the work around this service</h2><p>Most engagements connect more than one capability.</p></div>
		<?php sovassa_next_lots($page['related']); ?>
	</div>
</section>
<?php endif; ?>
<?php $posts = sovassa_posts_by_slug(sovassa_post_slugs_for_service($slug), 3); ?>
<?php if ($posts) : ?>
<section class="nx-band nx-light nx-insights" aria-labelledby="nx-reads">
	<div class="nx-wrap">
		<div class="nx-insights__head"><?php sovassa_next_head('Questions buyers ask before this work', 'Plain answers we give in first conversations.', 'nx-reads'); ?><a class="nx-link" href="<?php echo esc_url(home_url('/insights/')); ?>">All insights</a></div>
		<?php sovassa_next_posts($posts); ?>
	</div>
</section>
<?php endif; ?>
<?php
sovassa_next_faq($page['faq']);
sovassa_next_end($place);
