<?php
/**
 * Engagement models.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$copy = $args['copy'];
?>
<section class="nx-band nx-light nx-models" aria-labelledby="nx-models-title">
	<div class="nx-wrap">
		<?php sovassa_next_head($copy['title'], $copy['text'], 'nx-models-title'); ?>
		<div class="nx-asks" role="group" aria-label="Where are you today?" data-asks hidden>
			<?php foreach ($copy['asks'] as $i => $ask) : ?><button type="button" aria-pressed="<?php echo 1 === $i ? 'true' : 'false'; ?>"><?php echo esc_html($ask); ?></button><?php endforeach; ?>
		</div>
		<div class="nx-models__grid">
			<?php foreach ($args['page']['models']['items'] as $item) : ?>
				<article class="nx-model<?php echo $item['featured'] ? ' is-featured' : ''; ?>">
					<h3><?php echo esc_html($item['title']); ?></h3>
					<p><?php echo esc_html($item['for']); ?></p>
					<ul class="nx-ticks"><?php foreach ($item['points'] as $point) : ?><li><?php echo esc_html($point); ?></li><?php endforeach; ?></ul>
					<a class="btn nx-btn" href="#contact" data-prefill="<?php echo esc_attr('I am interested in: ' . $item['title'] . '. '); ?>"><?php echo esc_html($item['cta']); ?></a>
				</article>
			<?php endforeach; ?>
		</div>
	</div>
</section>
