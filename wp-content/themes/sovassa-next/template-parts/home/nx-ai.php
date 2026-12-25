<?php
/**
 * AI and automation: pick an everyday task and follow it through.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$copy  = $args['copy'];
$media = get_template_directory_uri() . '/assets/videos/ai-automation';
?>
<section class="nx-ai" id="ai" aria-labelledby="nx-ai-title">
	<div class="nx-film" aria-hidden="true"><video muted loop playsinline preload="none" poster="<?php echo esc_url($media . '-poster.webp'); ?>" data-film="<?php echo esc_url($media . '.mp4'); ?>"></video></div>
	<div class="nx-wrap nx-ai__inner">
		<?php sovassa_next_head($copy['title'], $copy['text'], 'nx-ai-title'); ?>
		<div data-tabs>
			<div class="nx-pills" role="tablist" aria-label="Example tasks">
				<?php foreach ($copy['flows'] as $i => $flow) : ?>
					<button type="button" role="tab" id="nx-flow-tab-<?php echo (int) $i; ?>" aria-controls="nx-flow-<?php echo (int) $i; ?>" aria-selected="<?php echo 0 === $i ? 'true' : 'false'; ?>"<?php echo $i ? ' tabindex="-1"' : ''; ?>><?php echo esc_html($flow['tab']); ?></button>
				<?php endforeach; ?>
			</div>
			<?php foreach ($copy['flows'] as $i => $flow) : ?>
				<div role="tabpanel" id="nx-flow-<?php echo (int) $i; ?>" aria-labelledby="nx-flow-tab-<?php echo (int) $i; ?>"<?php echo $i ? ' hidden' : ''; ?>>
					<ol class="nx-flow" data-flow>
						<?php foreach ($flow['steps'] as $j => $step) : ?>
							<li<?php echo 2 === $j ? ' class="is-person"' : ''; ?> style="--n:<?php echo (int) $j; ?>"><i><?php sovassa_icon(array('mail', 'spark', 'users', 'check')[$j]); ?></i><strong><?php echo esc_html($step[0]); ?></strong><span><?php echo esc_html($step[1]); ?></span>
								<?php if (2 === $j) : ?><button type="button" class="nx-flow__ok" data-approve data-done="Approved by you"><?php echo esc_html($step[2]); ?></button>
								<?php else : ?><p class="nx-flow__art"><?php echo esc_html($step[2]); ?></p><?php endif; ?>
							</li>
						<?php endforeach; ?>
					</ol>
					<p class="screen-reader-text" role="status" data-flow-status></p>
				</div>
			<?php endforeach; ?>
		</div>
		<a class="btn nx-btn nx-btn--glass" href="<?php echo esc_url(sovassa_url('ai-automation')); ?>"><?php echo esc_html($copy['cta']); ?></a>
	</div>
</section>
