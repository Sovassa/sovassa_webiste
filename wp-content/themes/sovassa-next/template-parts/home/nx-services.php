<?php
/**
 * Services: two photo mosaics, build and market, then the tools we use.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$copy  = $args['copy'];
$items = array_column($args['page']['services']['items'], null, 'slug');
// These four are drawn as small scenes (scene-*.php); the others use photographs.
$scenes = array('mobile-app-development', 'ai-automation', 'seo', 'google-ads');
?>
<section class="nx-band nx-light nx-services" id="services" aria-labelledby="nx-services-title">
	<div class="nx-wrap">
		<?php sovassa_next_head($copy['title'], $copy['text'], 'nx-services-title'); ?>
		<?php foreach ($copy['groups'] as $group) : ?>
			<h3 class="nx-services__group"><?php echo esc_html($group['title']); ?></h3>
			<ul class="nx-mosaic nx-mosaic--<?php echo esc_attr($group['id']); ?>">
				<?php
				foreach ($group['slugs'] as $slug) :
					$item = $items[$slug];
					?>
					<li>
						<a class="nx-tile<?php echo in_array($slug, $scenes, true) ? ' nx-tile--scene nx-tile--' . esc_attr($item['image']) : ''; ?>" href="<?php echo esc_url(sovassa_url($slug)); ?>">
							<?php if (in_array($slug, $scenes, true)) : ?>
								<span class="nx-scene" aria-hidden="true"><span><?php get_template_part('template-parts/home/scene', $item['image']); ?></span></span>
							<?php else : ?>
								<img src="<?php echo esc_url(sovassa_home_image($item['image'])); ?>" alt="" width="960" height="718" loading="lazy">
							<?php endif; ?>
							<span class="nx-tile__copy">
								<strong><?php echo esc_html($item['name']); ?></strong>
								<span class="nx-tile__text"><?php echo esc_html($item['text']); ?></span>
								<span class="nx-tile__more"><span>
									<?php foreach ($item['points'] as $point) : ?><span><?php echo esc_html($point); ?></span><?php endforeach; ?>
								</span></span>
							</span>
						</a>
					</li>
				<?php endforeach; ?>
			</ul>
		<?php endforeach; ?>
	</div>
	<div class="nx-tools" aria-label="Tools we work with" role="group">
		<div class="nx-tools__track" data-marquee>
			<ul><?php foreach ($args['page']['tech'] as $tool) : ?><li><?php echo esc_html($tool); ?></li><?php endforeach; ?></ul>
		</div>
	</div>
</section>
