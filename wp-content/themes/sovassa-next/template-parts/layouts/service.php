<?php
/**
 * Service page.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$page = $args['page'];
$slug   = get_queried_object() instanceof WP_Post ? get_queried_object()->post_name : '';
$scenes = array(
	'web-development'        => 'web',
	'mobile-app-development' => 'app',
	'ai-automation'          => 'ai',
	'ui-ux-design'           => 'ux',
	'seo'                    => 'seo',
	'digital-marketing'      => 'digital',
	'social-media-marketing' => 'social',
	'google-ads'             => 'ads',
	'content-marketing'      => 'content',
);
sovassa_next_hero($page, isset($scenes[$slug]) ? array('scene' => $scenes[$slug]) : array('photo' => 'hero'));
$market = empty($page['industry']) ? null : sovassa_page($page['industry']);
?>
<?php if (!empty($page['detail'])) : ?>
<section class="nx-band nx-light">
	<div class="nx-wrap nx-lead">
		<p class="nx-lead__big"><?php echo esc_html($page['detail'][0]); ?></p>
		<div class="nx-lead__rest">
			<?php foreach (array_slice($page['detail'], 1) as $paragraph) : ?><p><?php echo esc_html($paragraph); ?></p><?php endforeach; ?>
			<?php if ($market) : ?><p><a class="nx-link" href="<?php echo esc_url(sovassa_url($page['industry'])); ?>">How this shows up in <?php echo esc_html($market['nav_label']); ?></a></p><?php endif; ?>
		</div>
	</div>
</section>
<?php endif; ?>
<section class="nx-band" aria-labelledby="nx-problem">
	<div class="nx-wrap nx-problem">
		<img src="<?php echo esc_url(sovassa_home_image(sovassa_next_photo($slug))); ?>" alt="" width="960" height="718" loading="lazy" data-shutter>
		<div>
			<?php sovassa_next_head($page['challenges_intro'], '', 'nx-problem'); ?>
			<?php sovassa_next_cells($page['challenges']); ?>
		</div>
	</div>
</section>
<section class="nx-band nx-light" aria-labelledby="nx-delivers">
	<div class="nx-wrap nx-pair">
		<div class="nx-pair__side"><?php sovassa_next_head('What we deliver', 'The pieces this service is accountable for.', 'nx-delivers'); ?></div>
		<?php sovassa_next_rows($page['delivers']); ?>
	</div>
</section>
<?php if (!empty($page['offers'])) : ?>
<section class="nx-band nx-light" aria-labelledby="nx-offers">
	<div class="nx-wrap">
		<?php sovassa_next_head('The specific ways this service is scoped.', 'Each one can stand alone or sit inside a larger engagement.', 'nx-offers'); ?>
		<div class="nx-offers">
			<?php foreach ($page['offers'] as $i => $offer) : ?>
				<?php $tag = empty($offer['slug']) ? 'div' : 'a'; ?>
				<<?php echo $tag; ?> class="nx-offer"<?php echo empty($offer['slug']) ? '' : ' href="' . esc_url(sovassa_url($offer['slug'])) . '"'; ?>><h3><?php echo esc_html($offer['title']); ?></h3><p><?php echo esc_html($offer['text']); ?></p></<?php echo $tag; ?>>
			<?php endforeach; ?>
		</div>
	</div>
</section>
<?php endif; ?>
<section class="nx-band" aria-labelledby="nx-caps">
	<div class="nx-wrap nx-caps">
		<div>
			<?php sovassa_next_head('Included in a typical engagement.', '', 'nx-caps'); ?>
			<ul class="nx-ticks nx-ticks--big"><?php foreach ($page['capabilities'] as $item) : ?><li><?php echo esc_html($item); ?></li><?php endforeach; ?></ul>
		</div>
		<div class="nx-caps__stack">
			<h2>Tools we will actually discuss.</h2>
			<ul class="nx-tags"><?php foreach ($page['stack'] as $item) : ?><li><?php echo esc_html($item); ?></li><?php endforeach; ?></ul>
			<p><?php echo esc_html($page['quality']); ?></p>
		</div>
	</div>
	<div class="nx-wrap">
		<div class="nx-callout">
			<div>
				<h3>Not ready for a full project brief? Request a 15-minute architecture audit.</h3>
				<p>Have an independent senior engineer review your current stack, database bottlenecks, code quality, or new MVP roadmap with zero sales pitch.</p>
			</div>
			<div class="nx-callout__do">
				<button type="button" class="nx-btn nx-btn--teal" data-open-modal="audit">Request free audit</button>
				<p>1 business day reply, NDA guaranteed</p>
			</div>
		</div>
	</div>
</section>
<section class="nx-band nx-light" aria-labelledby="nx-steps">
	<div class="nx-wrap">
		<?php sovassa_next_head('How an engagement moves.', '', 'nx-steps'); ?>
		<?php sovassa_next_line($page['process']); ?>
	</div>
</section>
<?php if (!empty($page['related'])) : ?>
<section class="nx-band nx-light" aria-labelledby="nx-related">
	<div class="nx-wrap">
		<?php sovassa_next_head('Continue with the work around this service', 'Most engagements connect more than one capability.', 'nx-related'); ?>
		<?php sovassa_next_tiles($page['related']); ?>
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
sovassa_next_end();
