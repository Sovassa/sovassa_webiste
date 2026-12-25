<?php
/**
 * Company figures, each with a small drawing of what it means, and public review profiles.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$proof  = $args['page']['proof'];
$labels = $args['copy']['labels'];
if (!$proof['stats']) {
	return;
}
?>
<section class="nx-proof" aria-label="Sovassa in numbers">
	<div class="nx-wrap">
		<dl class="nx-stats" data-stats>
			<?php foreach ($proof['stats'] as $i => $stat) : ?>
				<div class="nx-stat nx-stat--<?php echo (int) $i; ?>">
					<dt><?php echo esc_html(isset($labels[$i]) ? $labels[$i] : $stat['label']); ?></dt>
					<dd><span data-count="<?php echo esc_attr($stat['value']); ?>"><?php echo esc_html($stat['value']); ?></span><?php echo esc_html($stat['suffix']); ?></dd>
					<dd class="nx-stat__art" aria-hidden="true">
						<?php if (0 === $i) : ?>
							<span class="nx-dots"><?php for ($d = 0; $d < 50; $d++) : ?><i style="--i:<?php echo (int) $d; ?>"></i><?php endfor; ?></span>
						<?php elseif (1 === $i) : ?>
							<svg viewBox="0 0 300 90" preserveAspectRatio="none"><path pathLength="1" d="M0 50H70l12-26 16 52 14-38 8 12h60l12-26 16 52 14-38 8 12h70"/></svg>
						<?php elseif (2 === $i) : ?>
							<span class="nx-world" style="--map:url('<?php echo esc_url(get_stylesheet_directory_uri() . '/assets/images/world.svg'); ?>')"></span>
						<?php else : ?>
							<svg class="nx-ring" viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle pathLength="1" cx="60" cy="60" r="52"/><path d="M40 62l14 14 28-30"/></svg>
						<?php endif; ?>
					</dd>
				</div>
			<?php endforeach; ?>
		</dl>
		<?php if ($proof['badges']) : ?>
			<ul class="nx-reviews">
				<?php foreach ($proof['badges'] as $badge) : ?>
					<li><a href="<?php echo esc_url($badge['url']); ?>" target="_blank" rel="noopener noreferrer"><strong><?php echo esc_html($badge['name']); ?></strong><span><?php echo esc_html($badge['text']); ?></span></a></li>
				<?php endforeach; ?>
			</ul>
		<?php endif; ?>
	</div>
</section>
