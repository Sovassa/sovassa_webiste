<?php
/**
 * Process: loose parts assemble into a finished product as the visitor scrolls.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$copy   = $args['copy'];
$frames = get_stylesheet_directory_uri() . '/assets/images/build/';
?>
<section class="nx-process" id="process" aria-labelledby="nx-process-title" data-process>
	<div class="nx-process__pin">
		<div class="nx-process__film" aria-hidden="true">
			<img src="<?php echo esc_url($frames . '63.webp'); ?>" alt="" width="1280" height="720" loading="lazy">
			<canvas data-frames="<?php echo esc_url($frames); ?>" data-count="64" width="1280" height="720"></canvas>
		</div>
		<div class="nx-wrap nx-process__inner">
			<h2 id="nx-process-title"><?php echo esc_html($copy['title']); ?></h2>
			<ol class="nx-steps">
				<?php foreach ($copy['steps'] as $i => $step) : ?>
					<li<?php echo 0 === $i ? ' class="is-on"' : ''; ?>>
						<h3><span><?php echo (int) $i + 1; ?></span><?php echo esc_html($step[0]); ?></h3>
						<div class="nx-steps__body"><div><p><?php echo esc_html($step[1]); ?></p><p class="nx-steps__get">You get: <?php echo esc_html($step[2]); ?></p></div></div>
					</li>
				<?php endforeach; ?>
			</ol>
		</div>
	</div>
</section>
