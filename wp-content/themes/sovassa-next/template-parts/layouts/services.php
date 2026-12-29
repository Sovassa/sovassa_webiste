<?php
/**
 * Services overview.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$page = $args['page'];
$groups = array(
	'build'  => array('label' => 'Build', 'slugs' => array('web-development', 'mobile-app-development', 'ai-automation', 'ui-ux-design'), 'title' => 'Products and websites with a job to do.', 'text' => 'We design and build the experience a customer or employee actually uses.'),
	'market' => array('label' => 'Market', 'slugs' => array('seo', 'digital-marketing', 'social-media-marketing', 'google-ads', 'content-marketing'), 'title' => 'Channels that can explain the same offer.', 'text' => 'Search, social, paid, and content are planned against the pages that receive them.'),
	'grow'   => array('label' => 'Grow', 'slugs' => array('solutions', 'industries'), 'title' => 'Outcomes that borrow from both sides.', 'text' => 'When the brief is a business result, we recommend a mix instead of a single service.'),
);
sovassa_next_hero($page, array('stage' => 'orbit', 'labels' => array('Web', 'Mobile apps', 'AI', 'UI/UX', 'SEO', 'Google Ads', 'Social', 'Content')));
?>
<?php foreach ($groups as $id => $group) : ?>
<section class="nx-band nx-light nx-group" id="<?php echo esc_attr($id); ?>" aria-labelledby="nx-<?php echo esc_attr($id); ?>">
	<div class="nx-wrap">
		<div class="nx-group__head">
			<p class="nx-group__word"><?php echo esc_html($group['label']); ?></p>
			<div><h2 id="nx-<?php echo esc_attr($id); ?>"><?php echo esc_html($group['title']); ?></h2><p><?php echo esc_html($group['text']); ?></p></div>
		</div>
		<?php sovassa_next_tiles($group['slugs']); ?>
	</div>
</section>
<?php endforeach; ?>
<section class="nx-band nx-light" aria-labelledby="nx-products">
	<div class="nx-wrap">
		<?php sovassa_next_head('Products we have built before.', 'If you need one of these, we already know the hard parts.', 'nx-products'); ?>
		<?php sovassa_next_tiles(array('taxi-app-development', 'telemedicine-app-development', 'marketplace-development')); ?>
	</div>
</section>
<section class="nx-band nx-light" aria-labelledby="nx-beyond">
	<div class="nx-wrap">
		<?php sovassa_next_head('When you need more than a project.', 'Add people, answer customers faster, or have someone look after what you already have.', 'nx-beyond'); ?>
		<?php sovassa_next_tiles(array('hire-developers', 'whatsapp-automation', 'website-app-maintenance')); ?>
	</div>
</section>
<section class="nx-band nx-light nx-tone nx-tone--mist" aria-labelledby="nx-together">
	<div class="nx-wrap nx-pair">
		<div class="nx-pair__side">
			<?php sovassa_next_head('One customer journey, even when several people touch it.', '', 'nx-together'); ?>
		</div>
		<?php sovassa_next_rows($page['together']); ?>
	</div>
</section>
<section class="nx-band nx-light" aria-labelledby="nx-ways">
	<div class="nx-wrap">
		<?php sovassa_next_head('Pick the commitment that matches the work.', '', 'nx-ways'); ?>
		<div class="nx-models__grid">
			<?php foreach ($page['engagements'] as $item) : ?>
				<article class="nx-model">
					<h3><?php echo esc_html($item['title']); ?></h3>
					<p><?php echo esc_html($item['text']); ?></p>
					<ul class="nx-ticks"><?php foreach ($item['points'] as $point) : ?><li><?php echo esc_html($point); ?></li><?php endforeach; ?></ul>
				</article>
			<?php endforeach; ?>
		</div>
	</div>
</section>
<?php sovassa_next_work('What these services look like together.', 'Three products we built, and what changed after launch.'); ?>
<?php if (!empty($page['overview'])) : ?>
<section class="nx-band nx-light" aria-labelledby="nx-set">
	<div class="nx-wrap nx-pair">
		<div class="nx-pair__side"><?php sovassa_next_head('Every service has its own page.', 'Use this hub to choose. Use the service page for the scope.', 'nx-set'); ?></div>
		<div class="nx-prose"><?php foreach ($page['overview'] as $paragraph) : ?><p><?php echo esc_html($paragraph); ?></p><?php endforeach; ?></div>
	</div>
</section>
<?php endif; ?>
<?php
sovassa_next_faq($page['faq']);
sovassa_next_end();
