<?php
/**
 * Work: full case panels, then the shapes of other engagements.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$page = $args['page'];
$filters = array();
foreach ($page['items'] as $item) {
	$filters[$item['service']]  = true;
	$filters[$item['industry']] = true;
}
$cases  = array_filter($page['items'], static function ($item) { return !empty($item['image']); });
$shapes = array_filter($page['items'], static function ($item) { return empty($item['image']); });
sovassa_next_hero($page, array('film' => 'work'));
?>
<section class="nx-band nx-work">
	<div class="nx-wrap">
		<div class="nx-filters" data-filter-group role="group" aria-label="Filter case studies">
			<button type="button" data-filter="all" class="is-active">All</button>
			<?php foreach (array_keys($filters) as $filter) : ?><button type="button" data-filter="<?php echo esc_attr($filter); ?>"><?php echo esc_html($filter); ?></button><?php endforeach; ?>
		</div>
		<div class="nx-work__cases"><?php foreach ($cases as $item) { sovassa_next_case($item); } ?></div>
	</div>
</section>
<section class="nx-band nx-light" aria-labelledby="nx-more">
	<div class="nx-wrap">
		<?php sovassa_next_head('More client delivery patterns', 'Explore how we structure common technical and growth challenges across industries.', 'nx-more'); ?>
		<div class="nx-patterns">
			<?php foreach ($shapes as $item) : ?>
				<article data-tags="<?php echo esc_attr($item['service'] . '|' . $item['industry'] . '|' . $item['technology']); ?>">
					<h3><?php echo esc_html($item['title']); ?></h3>
					<p><strong>Challenge.</strong> <?php echo esc_html($item['challenge']); ?></p>
					<p><strong>Solution.</strong> <?php echo esc_html($item['solution']); ?></p>
					<?php if (!empty($item['result']) && !str_starts_with($item['result'], 'A measured result will be published')) : ?><p><strong>Result.</strong> <?php echo esc_html($item['result']); ?></p><?php endif; ?>
					<ul class="nx-tags"><li><?php echo esc_html($item['service']); ?></li><li><?php echo esc_html($item['industry']); ?></li><li><?php echo esc_html($item['technology']); ?></li></ul>
				</article>
			<?php endforeach; ?>
		</div>
	</div>
</section>
<section class="nx-band" aria-labelledby="nx-milestones">
	<div class="nx-wrap nx-split">
		<div>
			<?php sovassa_next_head('Built around your delivery milestones.', 'Whether launching a greenfield product from scratch or scaling an existing enterprise stack, Sovassa works with full transparency, zero bloat, and weekly demos.', 'nx-milestones'); ?>
			<a class="btn nx-btn nx-btn--teal" href="<?php echo esc_url(home_url('/get-a-quote/')); ?>">Calculate project scope &amp; timeline</a>
		</div>
		<?php sovassa_next_still('work', 'A product interface connected to a small set of marketing nodes.'); ?>
	</div>
</section>
<?php sovassa_next_end(); ?>
