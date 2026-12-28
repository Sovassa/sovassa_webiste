<?php
/**
 * Industries overview.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$page = $args['page'];
sovassa_next_hero($page, array('stage' => 'trade', 'photos' => array('ind-shop', 'ind-health', 'ind-home', 'ind-edu', 'ind-fin'), 'labels' => array('Ecommerce', 'Healthcare', 'Real estate', 'Education', 'Fintech')));
?>
<section class="nx-band nx-light" aria-labelledby="nx-markets">
	<div class="nx-wrap">
		<?php sovassa_next_head('Nine markets, each with its own page.', 'Open a market to see the problem we recognise and the services that usually sit together.', 'nx-markets'); ?>
		<ul class="nx-markets">
			<?php foreach ($page['items'] as $item) : ?>
				<li id="<?php echo esc_attr(sanitize_title($item['title'])); ?>">
					<a href="<?php echo esc_url(sovassa_url($item['slug'])); ?>">
						<span class="nx-markets__img"><img src="<?php echo esc_url(sovassa_home_image(sovassa_next_photo($item['slug']))); ?>" alt="" width="720" height="539" loading="lazy"></span>
						<span class="nx-markets__name"><h3><?php echo esc_html($item['title']); ?></h3><small><?php echo esc_html($item['combination']); ?></small></span>
						<span class="nx-markets__text"><p><strong>Challenge.</strong> <?php echo esc_html($item['challenge']); ?></p><p><strong>How we help.</strong> <?php echo esc_html($item['support']); ?></p></span>
					</a>
				</li>
			<?php endforeach; ?>
		</ul>
	</div>
</section>
<section class="nx-band nx-light nx-tone nx-tone--night" aria-labelledby="nx-vertical">
	<div class="nx-wrap">
		<div>
			<?php sovassa_next_head('Engineered platform architectures across active markets.', 'Explore our flagship implementations in Telehealth & Patient Booking, High-Concurrency Ride-Hailing, and Multi-Vendor eCommerce Marketplaces.', 'nx-vertical'); ?>
			<div class="nx-actions"><a class="btn nx-btn" href="<?php echo esc_url(home_url('/work/')); ?>">Explore flagship case studies</a><a class="btn nx-btn nx-btn--white" href="<?php echo esc_url(home_url('/get-a-quote/')); ?>">Estimate your project</a></div>
		</div>
	</div>
</section>
<?php
sovassa_next_faq($page['faq']);
sovassa_next_end();
