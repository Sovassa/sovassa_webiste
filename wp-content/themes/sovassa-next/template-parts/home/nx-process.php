<?php
/**
 * Process: a house is planned, drawn, built, and opened on a phone, one stage per step, as the visitor scrolls
 * (assets/js/src/stage/make.js).
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$copy = $args['copy'];
?>
<section class="nx-make nx-tint s1 s2 s3" data-studio id="process" aria-labelledby="nx-process-title" data-world="0.24,0.5,0.76"><?php sovassa_next_early('is-live'); ?>
	<div class="nx-make__pin">
		<div class="nx-wrap nx-make__words">
			<h2 id="nx-process-title"><?php echo esc_html($copy['title']); ?></h2>
			<ol class="nx-steps">
				<?php foreach ($copy['steps'] as $i => $step) : ?>
					<li>
						<h3><span><?php echo (int) $i + 1; ?></span><?php echo esc_html($step[0]); ?></h3>
						<div class="nx-steps__body"><div><p><?php echo esc_html($step[1]); ?></p><p class="nx-steps__get"><?php echo esc_html($step[2]); ?></p></div></div>
					</li>
				<?php endforeach; ?>
			</ol>
		</div>
		<?php sovassa_next_stage('make', 'home-make', 'lazy', array('card' => array())); ?>
	</div>
</section>
