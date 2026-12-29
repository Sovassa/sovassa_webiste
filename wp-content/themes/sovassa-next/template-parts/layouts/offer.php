<?php
/**
 * A way to work with us beyond one project: who it helps, what it covers, who does what, and the steps.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$page = $args['page'];
sovassa_next_hero($page, array('stage' => $page['stage']));
?>
<section class="nx-band nx-light" aria-labelledby="nx-who">
	<div class="nx-wrap">
		<?php sovassa_next_head($page['who_title'], '', 'nx-who'); ?>
		<?php sovassa_next_cells($page['who']); ?>
	</div>
</section>
<section class="nx-band nx-light nx-tone nx-tone--mist" aria-labelledby="nx-needs">
	<div class="nx-wrap">
		<?php sovassa_next_head($page['parts_title'], $page['parts_note'], 'nx-needs'); ?>
		<?php sovassa_next_cells($page['parts']); ?>
	</div>
</section>
<section class="nx-band nx-light" aria-labelledby="nx-parts">
	<div class="nx-wrap">
		<?php sovassa_next_head($page['split_title'], $page['split_note'], 'nx-parts'); ?>
		<div class="nx-now">
			<div><h3><?php echo esc_html($page['ours']['title']); ?></h3><ul class="nx-ticks nx-ticks--big"><?php foreach ($page['ours']['items'] as $item) : ?><li><?php echo esc_html($item); ?></li><?php endforeach; ?></ul></div>
			<div><h3><?php echo esc_html($page['yours']['title']); ?></h3><ul><?php foreach ($page['yours']['items'] as $item) : ?><li><?php echo esc_html($item); ?></li><?php endforeach; ?></ul></div>
		</div>
		<?php if (!empty($page['note'])) : ?><p class="nx-bridge"><?php echo esc_html($page['note']); ?></p><?php endif; ?>
	</div>
</section>
<section class="nx-band nx-light" aria-labelledby="nx-steps">
	<div class="nx-wrap">
		<?php sovassa_next_head($page['steps_title'], '', 'nx-steps'); ?>
		<?php sovassa_next_line($page['steps']); ?>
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
