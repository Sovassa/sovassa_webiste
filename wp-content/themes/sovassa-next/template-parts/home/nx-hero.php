<?php
/**
 * Hero: the promise, the growth-plan field, and a live demonstration of the promise.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$copy    = $args['copy'];
$capture = $args['page']['capture'];
$media   = get_template_directory_uri() . '/assets/';
?>
<section class="nx-hero" aria-labelledby="nx-hero-title">
	<div class="nx-film nx-hero__film" aria-hidden="true">
		<video muted loop playsinline preload="none" poster="<?php echo esc_url($media . 'videos/together-poster.webp'); ?>" data-film="<?php echo esc_url($media . 'videos/together.mp4'); ?>"></video>
	</div>
	<div class="nx-wrap nx-hero__grid">
		<div class="nx-hero__copy">
			<h1 id="nx-hero-title" data-split><?php echo esc_html($copy['title'][0]); ?> <br><?php echo esc_html($copy['title'][1]); ?></h1>
			<p class="nx-hero__text" data-in><?php echo esc_html($copy['text']); ?></p>
			<form class="nx-capture" method="get" action="<?php echo esc_url(home_url('/get-a-quote/')); ?>" data-in>
				<label for="nx-capture-input"><?php echo esc_html($capture['placeholder']); ?></label>
				<div class="nx-capture__row">
					<input id="nx-capture-input" type="text" name="brief" autocomplete="url">
					<button class="nx-btn nx-btn--teal" type="submit"><?php echo esc_html($capture['button']); ?></button>
				</div>
				<p>Free. <?php echo esc_html($capture['note']); ?></p>
			</form>
		</div>
		<div class="nx-demo" data-demo data-step="4">
			<div class="nx-demo__scene" role="img" aria-label="Example project: a property website and app are designed, built, found in search, and receive a viewing request.">
				<div class="nx-demo__tilt" aria-hidden="true">
					<div class="nx-site">
						<div class="nx-site__bar"><i></i><i></i><i></i><span>northgatehomes.example</span></div>
						<div class="nx-site__page">
							<div class="nx-site__real">
								<img src="<?php echo esc_url(sovassa_home_image('ind-home')); ?>" alt="" width="720" height="539" fetchpriority="high">
								<div class="nx-site__nav"><b>Northgate</b><span>Homes</span><span>Areas</span><span>Contact</span></div>
								<div class="nx-site__copy"><strong>Find a home that feels like yours</strong><em>Book a viewing</em></div>
							</div>
							<div class="nx-site__wire"><b>Northgate</b><strong>Find a home that feels like yours</strong><em>Book a viewing</em><u></u><span class="nx-cursor">Designer</span></div>
						</div>
					</div>
					<div class="nx-phone">
						<div class="nx-phone__screen">
							<b>Viewings</b>
							<img src="<?php echo esc_url(sovassa_home_image('ind-home')); ?>" alt="" width="720" height="539">
							<strong>Cedar House</strong>
							<span>4 bedrooms</span>
							<em>Book a viewing</em>
						</div>
					</div>
					<div class="nx-kit"><b>Aa</b><span><i></i><i></i><i></i><i></i></span></div>
					<div class="nx-code"><p><i>&lt;section</i> class=<q>hero</q><i>&gt;</i></p><p><i>&lt;h1&gt;</i>Find a home<i>&lt;/h1&gt;</i></p><p><i>&lt;Viewings</i> live <i>/&gt;</i></p><p><i>&lt;/section&gt;</i></p></div>
					<div class="nx-serp">
						<div class="nx-serp__q"><?php sovassa_icon('search'); ?><span data-type="modern homes for sale">modern homes for sale</span></div>
						<div class="nx-serp__hit"><strong>Northgate Homes</strong><span>Modern homes, with viewings this week</span></div>
						<div class="nx-serp__miss"><u></u><u></u></div>
					</div>
					<div class="nx-ping"><?php sovassa_icon('mail'); ?><p><strong>New viewing request</strong><span>Cedar House, Saturday at 11:00</span></p></div>
				</div>
			</div>
			<div class="nx-demo__steps" role="group" aria-label="Example project stages">
				<?php foreach ($copy['steps'] as $i => $step) : ?>
					<button type="button" data-go="<?php echo (int) $i + 1; ?>"<?php echo 3 === $i ? ' aria-current="step"' : ''; ?>><?php echo esc_html($step); ?></button>
				<?php endforeach; ?>
				<button type="button" class="nx-demo__pause" data-pause aria-label="Pause the example" hidden><i></i></button>
			</div>
		</div>
	</div>
</section>
