<?php
/**
 * All services: the whole city on one table, then every service by its own building.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$page   = $args['page'];
$groups = array(
	'build'  => array('label' => 'Build', 'slugs' => array('web-development', 'mobile-app-development', 'ai-automation', 'ui-ux-design'), 'title' => 'Products and websites with a job to do.', 'text' => 'We design and build the experience a customer or employee actually uses.'),
	'market' => array('label' => 'Market', 'slugs' => array('seo', 'digital-marketing', 'social-media-marketing', 'google-ads', 'content-marketing'), 'title' => 'Channels that can explain the same offer.', 'text' => 'Search, social, paid, and content are planned against the pages that receive them.'),
	'grow'   => array('label' => 'Grow', 'slugs' => array('solutions', 'industries'), 'title' => 'Outcomes that borrow from both sides.', 'text' => 'When the brief is a business result, we recommend a mix instead of a single service.'),
);
sovassa_next_hero($page, array('place' => 'city'));
foreach ($groups as $id => $group) :
	?>
<section class="nx-group nx-group--<?php echo esc_attr($id); ?>" id="<?php echo esc_attr($id); ?>" aria-labelledby="nx-<?php echo esc_attr($id); ?>">
	<div class="nx-wrap">
		<div class="nx-group__head">
			<p class="nx-group__word"><?php echo esc_html($group['label']); ?></p>
			<div><h2 id="nx-<?php echo esc_attr($id); ?>"><?php echo esc_html($group['title']); ?></h2><p><?php echo esc_html($group['text']); ?></p></div>
		</div>
		<?php sovassa_next_lots($group['slugs']); ?>
	</div>
</section>
<?php endforeach; ?>
<section class="nx-more" aria-labelledby="nx-products">
	<div class="nx-wrap">
		<div class="nx-more__grid">
			<div>
				<div class="nx-head"><h2 id="nx-products">Products we have built before.</h2><p>If you need one of these, we already know the hard parts.</p></div>
				<?php sovassa_next_rail(array('taxi-app-development', 'telemedicine-app-development', 'marketplace-development')); ?>
			</div>
			<div>
				<div class="nx-head"><h2 id="nx-beyond">When you need more than a project.</h2><p>Add people, answer customers faster, or have someone look after what you already have.</p></div>
				<?php sovassa_next_rail(array('hire-developers', 'whatsapp-automation', 'website-app-maintenance')); ?>
			</div>
		</div>
	</div>
</section>
<?php sovassa_next_built('One customer journey, even when several people touch it.', $page['together'], 'city'); ?>
<section class="nx-terms" aria-labelledby="nx-term">
	<div class="nx-daylight" aria-hidden="true"><i></i></div>
	<div class="nx-wrap">
		<div class="nx-terms__head">
			<div class="nx-head"><h2 id="nx-term">Pick the commitment that matches the work.</h2></div>
			<div class="nx-terms__note"><?php foreach ($page['overview'] as $paragraph) : ?><p><?php echo esc_html($paragraph); ?></p><?php endforeach; ?></div>
		</div>
		<div class="nx-terms__grid">
			<?php foreach ($page['engagements'] as $item) : ?>
				<article class="nx-term">
					<h3><?php echo esc_html($item['title']); ?></h3>
					<p><?php echo esc_html($item['text']); ?></p>
					<ul class="nx-ticks"><?php foreach ($item['points'] as $point) : ?><li><?php echo esc_html($point); ?></li><?php endforeach; ?></ul>
				</article>
			<?php endforeach; ?>
		</div>
	</div>
</section>
<?php
sovassa_next_work('What these services look like together.', 'Three products we built, and what changed after launch.');
sovassa_next_faq($page['faq']);
sovassa_next_end('city');
