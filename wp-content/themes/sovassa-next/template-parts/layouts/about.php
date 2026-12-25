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
sovassa_next_hero($page, array('film' => 'about'));
?>
<section class="nx-band nx-light" aria-labelledby="nx-story">
	<div class="nx-wrap nx-pair">
		<div class="nx-pair__side">
			<?php sovassa_next_head('Built for a familiar gap.', '', 'nx-story'); ?>
			<?php sovassa_next_still('about', 'A product interface connecting into a marketing and growth path.'); ?>
		</div>
		<div class="nx-prose nx-prose--big"><?php foreach ($page['story'] as $paragraph) : ?><p><?php echo esc_html($paragraph); ?></p><?php endforeach; ?></div>
	</div>
	<div class="nx-wrap nx-aims">
		<div><h3>Vision</h3><p><?php echo esc_html($page['vision']); ?></p></div>
		<div><h3>Mission</h3><p><?php echo esc_html($page['mission']); ?></p></div>
	</div>
</section>
<section class="nx-band" id="founders" aria-labelledby="nx-founders">
	<div class="nx-wrap">
		<?php sovassa_next_head('The brains behind Sovassa Technologies', 'Founded by Simran Kaur and Sukhwinder Kaur with a singular thesis: uniting product architecture, design clarity, and commercial market growth under one disciplined roof.', 'nx-founders'); ?>
		<?php foreach ($page['founders'] as $founder) : ?>
			<article class="nx-person">
				<div class="nx-founder__photo" data-shutter><img src="<?php echo esc_url($images . $founder['image'] . '.webp'); ?>" alt="<?php echo esc_attr($founder['name'] . ' – ' . $founder['role'] . ' at Sovassa Technologies'); ?>" width="682" height="1024" loading="lazy"></div>
				<div class="nx-person__copy">
					<blockquote><?php echo esc_html($founder['quote']); ?></blockquote>
					<h3><?php echo esc_html($founder['name']); ?></h3>
					<p class="nx-person__role"><?php echo esc_html($founder['role']); ?></p>
					<p><?php echo esc_html($founder['bio']); ?></p>
					<ul class="nx-tags"><?php foreach ($founder['pillars'] as $pillar) : ?><li><?php echo esc_html($pillar); ?></li><?php endforeach; ?></ul>
					<div class="nx-actions"><button type="button" class="nx-btn nx-btn--glass" data-open-modal="booking">Book a 15-minute call</button><a class="nx-link" href="<?php echo esc_url(home_url('/contact/#enquiry')); ?>">Send a message</a></div>
				</div>
			</article>
		<?php endforeach; ?>
	</div>
</section>
<section class="nx-band nx-light" id="blueprint" aria-labelledby="nx-blueprint">
	<div class="nx-wrap">
		<?php sovassa_next_head('Four disciplined engineering stages from architecture to SLA.', 'How every product, mobile application, and digital engagement is delivered under our founders’ direct oversight.', 'nx-blueprint'); ?>
		<?php sovassa_next_line($home['process']['steps']); ?>
	</div>
</section>
<section class="nx-band nx-light" aria-labelledby="nx-guarantees">
	<div class="nx-wrap nx-pair">
		<div class="nx-pair__side"><?php sovassa_next_head($home['guarantees']['title'], $home['guarantees']['lede'], 'nx-guarantees'); ?></div>
		<?php sovassa_next_rows($home['guarantees']['items']); ?>
	</div>
</section>
<section class="nx-band" aria-labelledby="nx-idea">
	<div class="nx-wrap">
		<?php sovassa_next_head('The idea we repeat, because the work depends on it.', 'Build is the product. Market is how the right people find it. Grow is the operating rhythm after launch.', 'nx-idea'); ?>
		<div class="nx-trio">
			<a href="<?php echo esc_url(home_url('/services/#build')); ?>"><h3>Build</h3><p>Websites, applications, mobile products, AI workflows, and the design that makes them usable.</p></a>
			<a href="<?php echo esc_url(home_url('/services/#market')); ?>"><h3>Market</h3><p>SEO, content, social, and paid media aimed at the same offer the product describes.</p></a>
			<a href="<?php echo esc_url(home_url('/services/#grow')); ?>"><h3>Grow</h3><p>Measurement, iteration, and solutions that combine the first two around a business result.</p></a>
		</div>
	</div>
</section>
<section class="nx-band nx-light" aria-labelledby="nx-values">
	<div class="nx-wrap">
		<?php sovassa_next_head('How we choose when the brief is ambiguous.', '', 'nx-values'); ?>
		<?php sovassa_next_cells($page['values']); ?>
	</div>
</section>
<section class="nx-band nx-light" aria-labelledby="nx-month">
	<div class="nx-wrap nx-pair">
		<div class="nx-pair__side">
			<?php sovassa_next_head('What a client should feel in the first month.', '', 'nx-month'); ?>
			<img class="nx-still" src="<?php echo esc_url(sovassa_home_image('discover')); ?>" alt="" width="960" height="718" loading="lazy" data-shutter>
		</div>
		<?php sovassa_next_rows($page['with_clients']); ?>
	</div>
</section>
<section class="nx-band" aria-labelledby="nx-roof">
	<div class="nx-wrap nx-pair">
		<div class="nx-pair__side">
			<?php sovassa_next_head('Multidisciplinary execution under one roof.', 'Working under our founders’ direct oversight, every engagement brings together specialized engineers, strategists, and designers.', 'nx-roof'); ?>
			<img class="nx-still" src="<?php echo esc_url(sovassa_home_image('team')); ?>" alt="" width="960" height="718" loading="lazy" data-shutter>
		</div>
		<?php sovassa_next_rows($page['capabilities']); ?>
	</div>
</section>
<section class="nx-band nx-light" aria-labelledby="nx-reasons">
	<div class="nx-wrap">
		<?php sovassa_next_head('The practical reasons, not a slogan.', '', 'nx-reasons'); ?>
		<?php sovassa_next_cells($page['why_choose']); ?>
	</div>
</section>
<?php
sovassa_next_work('The shape of the work, until named proof exists.', 'These cards are not client results. Named case studies will replace them when a client is comfortable sharing the work.');
sovassa_next_faq($page['faq']);
sovassa_next_end();
