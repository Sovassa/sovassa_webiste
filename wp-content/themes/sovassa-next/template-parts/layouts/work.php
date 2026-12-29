<?php
/**
 * Work: the three cases, then other ways we can help. Those are not finished projects, so never present them as cases.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$page   = $args['page'];
$cases  = array_filter($page['items'], static function ($item) { return !empty($item['image']); });
$shapes = array_filter($page['items'], static function ($item) { return empty($item['image']); });
sovassa_next_hero($page, array('stage' => 'trio'));
?>
<section class="nx-light nx-work" aria-label="Case studies">
	<div class="nx-work__cases"><?php foreach ($cases as $item) { sovassa_next_case($item); } ?></div>
</section>
<section class="nx-band nx-light" aria-labelledby="nx-more">
	<div class="nx-wrap">
		<?php sovassa_next_head('Ways we can help', 'Problems people often bring to us, and how we would start.', 'nx-more'); ?>
		<div class="nx-patterns">
			<?php foreach ($shapes as $item) : ?>
				<article>
					<h3><?php echo esc_html($item['title']); ?></h3>
					<p><strong>The problem.</strong> <?php echo esc_html($item['challenge']); ?></p>
					<p><strong>Where we start.</strong> <?php echo esc_html($item['solution']); ?></p>
					<ul class="nx-tags"><li><?php echo esc_html($item['service']); ?></li></ul>
				</article>
			<?php endforeach; ?>
		</div>
	</div>
</section>
<section class="nx-band nx-light nx-tone nx-tone--pearl" aria-labelledby="nx-milestones">
	<div class="nx-wrap">
		<div>
			<?php sovassa_next_head('You pay for progress you have seen.', 'Work ships in two-week cycles. Each one ends with a live version you can test, and invoices follow the milestones you have seen.', 'nx-milestones'); ?>
			<a class="btn nx-btn" href="<?php echo esc_url(home_url('/get-a-quote/')); ?>">Estimate your project</a>
		</div>
	</div>
</section>
<?php sovassa_next_end(); ?>
