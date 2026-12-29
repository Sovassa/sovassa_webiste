<?php
/**
 * One kind of product we build: who it is for, its parts, what goes first, our own example, the steps, and the guide.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$page  = $args['page'];
$item  = current(array_filter(sovassa_page('work')['items'], static function ($case) use ($page) { return isset($case['id']) && $case['id'] === $page['case']; }));
$world = sovassa_next_world($item);
$guide = get_page_by_path($page['guide'], OBJECT, 'post');
sovassa_next_hero($page, array('stage' => 'case', 'poster' => $world, 'labels' => array($world)));
?>
<section class="nx-band nx-light" aria-labelledby="nx-who">
	<div class="nx-wrap">
		<?php sovassa_next_head($page['who_title'], '', 'nx-who'); ?>
		<?php sovassa_next_cells($page['who']); ?>
	</div>
</section>
<section class="nx-band nx-light nx-tone nx-tone--mist" aria-labelledby="nx-needs">
	<div class="nx-wrap">
		<?php sovassa_next_head($page['parts_title'], 'These are the usual parts. We leave out what you do not need.', 'nx-needs'); ?>
		<?php sovassa_next_cells($page['parts']); ?>
		<?php if (!empty($page['note'])) : ?><p class="nx-bridge"><?php echo esc_html($page['note']); ?></p><?php endif; ?>
	</div>
</section>
<?php sovassa_next_case($item); ?>
<section class="nx-band nx-light" aria-labelledby="nx-parts">
	<div class="nx-wrap">
		<?php sovassa_next_head('What goes in now, and what can wait.', 'Your list will be different. We write it with you, and nothing we build now should block what comes later.', 'nx-parts'); ?>
		<div class="nx-now">
			<div><h3>In the first version</h3><ul class="nx-ticks nx-ticks--big"><?php foreach ($page['now'] as $part) : ?><li><?php echo esc_html($part); ?></li><?php endforeach; ?></ul></div>
			<div><h3>Later, if people ask</h3><ul><?php foreach ($page['later'] as $part) : ?><li><?php echo esc_html($part); ?></li><?php endforeach; ?></ul></div>
		</div>
	</div>
</section>
<section class="nx-band nx-light" aria-labelledby="nx-steps">
	<div class="nx-wrap">
		<?php sovassa_next_head($page['steps_title'], '', 'nx-steps'); ?>
		<?php sovassa_next_line($page['steps']); ?>
		<?php if ($guide instanceof WP_Post && 'publish' === $guide->post_status) : ?><p class="nx-bridge">Want the technical details? Read <a href="<?php echo esc_url(get_permalink($guide)); ?>"><?php echo esc_html(lcfirst(get_the_title($guide))); ?></a>.</p><?php endif; ?>
	</div>
</section>
<section class="nx-band nx-light" aria-labelledby="nx-related">
	<div class="nx-wrap">
		<?php sovassa_next_head('Services that go with it.', 'The same team does all of them.', 'nx-related'); ?>
		<?php sovassa_next_tiles($page['services']); ?>
	</div>
</section>
<?php
sovassa_next_faq($page['faq']);
sovassa_next_end();
