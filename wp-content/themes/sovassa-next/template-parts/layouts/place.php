<?php
/**
 * One market: the time difference, what we plan for there, and the services that fit.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$page   = $args['page'];
$config = sovassa_config();
$slug   = get_queried_object() instanceof WP_Post ? get_queried_object()->post_name : '';
$hour   = isset($page['call_hour']) ? $page['call_hour'] : 10;
$india  = new DateTimeZone('Asia/Kolkata');
sovassa_next_hero($page, array('stage' => 'globe'));
?>
<section class="nx-band nx-light nx-tone nx-tone--night" aria-labelledby="nx-time">
	<div class="nx-wrap">
	<?php if ($page['zones']) : ?>
		<?php sovassa_next_head('Your time and ours.', 'A time that works well for a call, and what time it is for us.', 'nx-time'); ?>
		<ul class="nx-clocks">
			<?php
			foreach ($page['zones'] as $city => $zone) :
				$here  = new DateTimeZone($zone);
				$year  = gmdate('Y');
				$times = array();
				// January and July cover both halves of a year in places that change their clocks.
				foreach (array('01', '07') as $month) {
					$start         = new DateTimeImmutable($year . '-' . $month . '-15 ' . $hour . ':00', $here);
					$times[$month] = $start->setTimezone($india)->format('g:i A');
				}
				$south = str_starts_with($zone, 'Australia/');
				$same  = $times['01'] === $times['07'];
				?>
				<li>
					<h3><?php echo esc_html($city); ?></h3>
					<p class="nx-clocks__now" data-zone="<?php echo esc_attr($zone); ?>" hidden></p>
					<p class="nx-clocks__pair"><strong><?php echo esc_html($start->format('g A')); ?></strong> for you is <strong><?php echo esc_html($times['07']); ?></strong> for us<?php echo $same ? ', all year' : ' in your ' . ($south ? 'winter' : 'summer') . ' and <strong>' . esc_html($times['01']) . '</strong> in your ' . ($south ? 'summer' : 'winter'); ?>.</p>
				</li>
			<?php endforeach; ?>
			<li class="nx-clocks__us">
				<h3>Our office, Zirakpur</h3>
				<p class="nx-clocks__now" data-zone="Asia/Kolkata" hidden></p>
				<p class="nx-clocks__pair">Pick a time in your own time zone. We send you the Google Meet link.</p>
				<button type="button" class="nx-btn nx-btn--white" data-open-modal="booking">Book a call</button>
			</li>
		</ul>
	<?php else : ?>
		<?php sovassa_next_head('Come and see us.', 'Or meet us on video. We are in the same time zone.', 'nx-time'); ?>
		<div class="nx-visit">
			<address><?php echo esc_html($config['office']); ?></address>
			<div class="nx-actions">
				<a class="btn nx-btn nx-btn--teal" href="<?php echo esc_url($config['maps_url']); ?>" target="_blank" rel="noopener noreferrer">Open in Google Maps</a>
				<button type="button" class="nx-btn nx-btn--white" data-open-modal="booking">Book a call</button>
			</div>
			<p><a class="nx-link" href="<?php echo esc_url(home_url('/zirakpur-chandigarh-mohali/')); ?>">Near Chandigarh or Mohali? See what we do for local businesses</a></p>
		</div>
	<?php endif; ?>
	</div>
</section>
<section class="nx-band nx-light" aria-labelledby="nx-plan">
	<div class="nx-wrap">
		<?php sovassa_next_head($page['plan_title'], 'Small local details decide whether people trust a website enough to use it.', 'nx-plan'); ?>
		<?php sovassa_next_cells($page['plan']); ?>
		<p class="nx-bridge">This is how we plan the work, not legal advice. Please check the rules for your business with your own adviser.</p>
	</div>
</section>
<section class="nx-band nx-light" aria-labelledby="nx-related">
	<div class="nx-wrap">
		<?php sovassa_next_head('Where most projects start.', 'Hire us for one of these, or for several together.', 'nx-related'); ?>
		<?php sovassa_next_tiles($page['services']); ?>
	</div>
</section>
<?php sovassa_next_faq($page['faq']); ?>
<section class="nx-band nx-light" aria-labelledby="nx-places">
	<div class="nx-wrap">
		<?php sovassa_next_head('Other places we work with.', '', 'nx-places'); ?>
		<?php sovassa_next_markets(array_diff(sovassa_page('where-we-work')['places'], array($slug))); ?>
	</div>
</section>
<?php
sovassa_next_end();
