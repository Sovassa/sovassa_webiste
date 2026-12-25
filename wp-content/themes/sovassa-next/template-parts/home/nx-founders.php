<?php
/**
 * The founders, from the About page content.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$copy  = $args['copy'];
$about = sovassa_page('about');
if (!$about || empty($about['founders'])) {
	return;
}
$images = get_template_directory_uri() . '/assets/images/founders/';
?>
<section class="nx-band nx-founders" aria-labelledby="nx-founders-title">
	<div class="nx-wrap nx-founders__grid">
		<div class="nx-founders__copy">
			<?php sovassa_next_head($copy['title'], $copy['text'], 'nx-founders-title'); ?>
			<a class="btn nx-btn nx-btn--glass" href="<?php echo esc_url(home_url('/about/')); ?>">Meet Sovassa</a>
		</div>
		<?php foreach ($about['founders'] as $i => $founder) : ?>
			<figure class="nx-founder">
				<div class="nx-founder__photo" data-shutter><img src="<?php echo esc_url($images . $founder['image'] . '.webp'); ?>" alt="<?php echo esc_attr($founder['name']); ?>" width="682" height="1024" loading="lazy"></div>
				<?php if (isset($copy['quotes'][$i])) : ?><blockquote><?php echo esc_html($copy['quotes'][$i]); ?></blockquote><?php endif; ?>
				<figcaption><strong><?php echo esc_html($founder['name']); ?></strong><span><?php echo esc_html($founder['role']); ?></span></figcaption>
			</figure>
		<?php endforeach; ?>
	</div>
</section>
