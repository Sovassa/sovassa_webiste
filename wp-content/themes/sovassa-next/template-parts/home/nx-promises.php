<?php
/**
 * Promises, laid out as the agreement they come from.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$copy = $args['copy'];
?>
<section class="nx-band nx-promises" aria-labelledby="nx-promises-title">
	<div class="nx-wrap nx-promises__grid">
		<div class="nx-promises__side">
			<?php sovassa_next_head($copy['title'], $copy['text'], 'nx-promises-title'); ?>
			<a class="btn nx-btn nx-btn--teal" href="#contact">Start with a free call</a>
		</div>
		<div class="nx-paper" data-paper>
			<div class="nx-paper__top"><img src="<?php echo esc_url(get_template_directory_uri() . '/assets/images/logo-horizontal.png'); ?>" alt="" width="960" height="213" loading="lazy"><span><?php echo esc_html($copy['paper']); ?></span></div>
			<ol>
				<?php foreach ($copy['items'] as $item) : ?>
					<li><h3><?php echo esc_html($item['title']); ?></h3><p><mark><?php echo esc_html($item['mark']); ?></mark> <?php echo esc_html($item['text']); ?></p></li>
				<?php endforeach; ?>
			</ol>
			<div class="nx-paper__sign" aria-hidden="true"><p>For you</p><p>For Sovassa Technologies<img src="<?php echo esc_url(get_template_directory_uri() . '/assets/images/logo.svg'); ?>" alt="" width="690" height="537" loading="lazy"></p></div>
		</div>
	</div>
</section>
