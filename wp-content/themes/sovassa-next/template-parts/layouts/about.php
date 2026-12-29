<?php
/**
 * About page.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$page = $args['page'];
$home   = sovassa_page('home');
$images = get_template_directory_uri() . '/assets/images/founders/';
sovassa_next_hero($page, array('stage' => 'mark'));
?>
<section class="nx-band nx-light" aria-labelledby="nx-story">
	<div class="nx-wrap nx-pair">
		<div class="nx-pair__side">
			<?php sovassa_next_head('Why we started', '', 'nx-story'); ?>
		</div>
		<div class="nx-prose nx-prose--big"><?php foreach ($page['story'] as $paragraph) : ?><p><?php echo esc_html($paragraph); ?></p><?php endforeach; ?></div>
	</div>
	<div class="nx-wrap nx-aims">
		<div><h3>Vision</h3><p><?php echo esc_html($page['vision']); ?></p></div>
		<div><h3>Mission</h3><p><?php echo esc_html($page['mission']); ?></p></div>
	</div>
</section>
<section class="nx-band nx-light nx-tone nx-tone--mist" id="founders" aria-labelledby="nx-founders">
	<div class="nx-wrap">
		<?php sovassa_next_head('The people behind Sovassa', 'Simran Kaur and Sukhwinder Kaur founded Sovassa to keep building and marketing in one team.', 'nx-founders'); ?>
		<?php foreach ($page['founders'] as $founder) : ?>
			<article class="nx-person">
				<div class="nx-founder__photo" data-shutter><img src="<?php echo esc_url($images . $founder['image'] . '.webp'); ?>" alt="<?php echo esc_attr($founder['name'] . ' – ' . $founder['role'] . ' at Sovassa Technologies'); ?>" width="682" height="1024" loading="lazy"></div>
				<div class="nx-person__copy">
					<blockquote><?php echo esc_html($founder['quote']); ?></blockquote>
					<h3><?php echo esc_html($founder['name']); ?></h3>
					<p class="nx-person__role"><?php echo esc_html($founder['role']); ?></p>
					<p><?php echo esc_html($founder['bio']); ?></p>
					<ul class="nx-tags"><?php foreach ($founder['pillars'] as $pillar) : ?><li><?php echo esc_html($pillar); ?></li><?php endforeach; ?></ul>
					<div class="nx-actions"><button type="button" class="nx-btn nx-btn--white" data-open-modal="booking">Book a 15-minute call</button><a class="nx-link" href="<?php echo esc_url(home_url('/contact/#enquiry')); ?>">Send a message</a></div>
				</div>
			</article>
		<?php endforeach; ?>
	</div>
</section>
<section class="nx-band nx-light" id="blueprint" aria-labelledby="nx-blueprint">
	<div class="nx-wrap">
		<?php sovassa_next_head('How a project runs', 'The same four steps every time, with our founders involved throughout.', 'nx-blueprint'); ?>
		<?php sovassa_next_line($home['process']['steps']); ?>
	</div>
</section>
<section class="nx-band nx-light" aria-labelledby="nx-guarantees">
	<div class="nx-wrap nx-pair">
		<div class="nx-pair__side"><?php sovassa_next_head($home['guarantees']['title'], $home['guarantees']['lede'], 'nx-guarantees'); ?></div>
		<?php sovassa_next_rows($home['guarantees']['items']); ?>
	</div>
</section>
<section class="nx-band nx-light nx-tone nx-tone--night" aria-labelledby="nx-idea">
	<div class="nx-wrap">
		<?php sovassa_next_head('Build, market, grow', 'Three parts of the same job.', 'nx-idea'); ?>
		<div class="nx-trio">
			<a href="<?php echo esc_url(home_url('/services/#build')); ?>"><h3>Build</h3><p>Websites, apps, and AI tools, with design that makes them easy to use.</p></a>
			<a href="<?php echo esc_url(home_url('/services/#market')); ?>"><h3>Market</h3><p>Search, content, social media, and ads that bring the right people.</p></a>
			<a href="<?php echo esc_url(home_url('/services/#grow')); ?>"><h3>Grow</h3><p>We measure what happens after launch and keep improving it.</p></a>
		</div>
	</div>
</section>
<section class="nx-band nx-light" aria-labelledby="nx-values">
	<div class="nx-wrap">
		<?php sovassa_next_head('How we make decisions', '', 'nx-values'); ?>
		<?php sovassa_next_cells($page['values']); ?>
	</div>
</section>
<section class="nx-band nx-light nx-tone nx-tone--pearl" aria-labelledby="nx-month">
	<div class="nx-wrap nx-pair">
		<div class="nx-pair__side">
			<?php sovassa_next_head('What your first month looks like', '', 'nx-month'); ?>
			<img class="nx-still" src="<?php echo esc_url(sovassa_home_image('discover')); ?>" alt="" width="960" height="718" loading="lazy" data-shutter>
		</div>
		<?php sovassa_next_rows($page['with_clients']); ?>
	</div>
</section>
<section class="nx-band nx-light" aria-labelledby="nx-reasons">
	<div class="nx-wrap">
		<?php sovassa_next_head('Why clients choose one team', '', 'nx-reasons'); ?>
		<?php sovassa_next_cells($page['why_choose']); ?>
	</div>
</section>
<?php
sovassa_next_work('See what we have built', 'Three products we built, and what changed after launch.');
sovassa_next_faq($page['faq']);
sovassa_next_end();
