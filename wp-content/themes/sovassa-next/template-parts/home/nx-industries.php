<?php
/**
 * Industries: a rail of tall photo cards.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$copy   = $args['copy'];
$images = $args['page']['industries']['images'];
$market = sovassa_page('industries');
$items  = ($market && !empty($market['items'])) ? $market['items'] : array();
?>
<section class="nx-band nx-light nx-industries" id="industries" aria-labelledby="nx-industries-title" data-rail>
	<div class="nx-wrap nx-industries__head">
		<?php sovassa_next_head($copy['title'], $copy['text'], 'nx-industries-title'); ?>
		<div class="nx-arrows" hidden>
			<button type="button" data-prev aria-label="Previous industries"><?php sovassa_icon('arrow'); ?></button>
			<button type="button" data-next aria-label="Next industries"><?php sovassa_icon('arrow'); ?></button>
		</div>
	</div>
	<ul class="nx-rail">
		<?php foreach ($items as $item) : ?>
			<li><a class="nx-tile" href="<?php echo esc_url(sovassa_url($item['slug'])); ?>">
				<img src="<?php echo esc_url(sovassa_home_image(isset($images[$item['slug']]) ? $images[$item['slug']] : 'team')); ?>" alt="" width="720" height="539" loading="lazy" draggable="false">
				<span class="nx-tile__copy"><strong><?php echo esc_html($item['title']); ?></strong><?php if (isset($copy['lines'][$item['slug']])) : ?><span class="nx-tile__text"><?php echo esc_html($copy['lines'][$item['slug']]); ?></span><?php endif; ?></span>
			</a></li>
		<?php endforeach; ?>
		<li><a class="nx-rail__ask" href="<?php echo esc_url(home_url('/contact/')); ?>"><strong>In another industry?</strong><span>Tell us how your customers buy, and we will say honestly whether we can help.</span></a></li>
	</ul>
</section>
