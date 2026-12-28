<?php
/**
 * Legal pages: contents on the left, text on the right.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$page = $args['page'];
$page['primary_cta'] = false;
sovassa_next_hero($page, array());
?>
<section class="nx-band nx-light">
	<div class="nx-wrap nx-guide" data-spy>
		<nav class="nx-guide__nav" aria-label="On this page"><ul><?php foreach ($page['sections'] as $section) : ?><li><a href="#<?php echo esc_attr(sanitize_title($section['title'])); ?>"><?php echo esc_html($section['title']); ?></a></li><?php endforeach; ?></ul></nav>
		<div class="nx-guide__list nx-legal">
			<?php foreach ($page['sections'] as $section) : ?><article id="<?php echo esc_attr(sanitize_title($section['title'])); ?>"><h2><?php echo esc_html($section['title']); ?></h2><p><?php echo esc_html($section['text']); ?></p></article><?php endforeach; ?>
		</div>
	</div>
</section>
