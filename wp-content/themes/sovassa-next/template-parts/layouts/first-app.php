<?php
/**
 * For founders building a first app: the steps, what goes in now, a real app, and the guides.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$page  = $args['page'];
$taxi  = current(array_filter(sovassa_page('work')['items'], static function ($case) { return isset($case['id']) && 'taxi' === $case['id']; }));
$posts = sovassa_posts_by_slug($page['guides'], 3);
sovassa_next_hero($page, array('stage' => 'app'));
?>
<section class="nx-band nx-light" aria-labelledby="nx-steps">
	<div class="nx-wrap">
		<?php sovassa_next_head($page['steps_title'], '', 'nx-steps'); ?>
		<?php sovassa_next_line($page['steps']); ?>
	</div>
</section>
<section class="nx-band nx-light nx-tone nx-tone--mist" aria-labelledby="nx-parts">
	<div class="nx-wrap">
		<?php sovassa_next_head($page['parts_title'], $page['parts_note'], 'nx-parts'); ?>
		<div class="nx-now">
			<div><h3>In the first version</h3><ul class="nx-ticks nx-ticks--big"><?php foreach ($page['now'] as $item) : ?><li><?php echo esc_html($item); ?></li><?php endforeach; ?></ul></div>
			<div><h3>Later, if people ask</h3><ul><?php foreach ($page['later'] as $item) : ?><li><?php echo esc_html($item); ?></li><?php endforeach; ?></ul></div>
		</div>
	</div>
</section>
<?php if ($taxi) { sovassa_next_case($taxi); } ?>
<?php if ($posts) : ?>
<section class="nx-band nx-light nx-insights" aria-labelledby="nx-reads">
	<div class="nx-wrap">
		<div class="nx-insights__head"><?php sovassa_next_head('Read these before you spend anything.', '', 'nx-reads'); ?><a class="nx-link" href="<?php echo esc_url(home_url('/insights/')); ?>">All insights</a></div>
		<?php sovassa_next_posts($posts); ?>
	</div>
</section>
<?php endif; ?>
<?php
sovassa_next_faq($page['faq']);
sovassa_next_end();
