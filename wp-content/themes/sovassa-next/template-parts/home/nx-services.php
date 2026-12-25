<?php
/**
 * Services: a list of names beside one large stage that shows the chosen one.
 * On touch and small screens the same markup becomes a row of cards to swipe.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$copy   = $args['copy'];
$items  = array_column($args['page']['services']['items'], null, 'slug');
$film   = get_template_directory_uri() . '/assets/videos/ai-automation';
$market = sovassa_page('industries');
$photos = $args['page']['industries']['images'];
$first  = true;
?>
<section class="nx-light nx-services" id="services" aria-labelledby="nx-services-title">
	<div class="nx-wrap">
		<h2 id="nx-services-title" class="nx-services__title"><?php echo esc_html($copy['title']); ?></h2>
		<div class="nx-svc" data-services>
			<?php foreach ($copy['groups'] as $label => $slugs) : ?>
				<div class="nx-svc__group">
					<h3><?php echo esc_html($label); ?></h3>
					<ul>
						<?php
						foreach ($slugs as $slug) :
							$item = $items[$slug];
							?>
							<li class="nx-svc__item<?php echo $first ? ' is-on' : ''; ?>">
								<a href="<?php echo esc_url(sovassa_url($slug)); ?>"><?php echo esc_html($item['name']); ?></a>
								<div class="nx-svc__panel nx-svc__panel--<?php echo esc_attr($item['image']); ?>">
									<?php if ('ai-automation' === $slug) : ?>
										<div class="nx-film" aria-hidden="true"><video muted loop playsinline preload="none" poster="<?php echo esc_url($film . '-poster.webp'); ?>" data-film="<?php echo esc_url($film . '.mp4'); ?>"></video></div>
										<div class="nx-svc__demo">
											<ol class="nx-flow" data-flow>
												<?php foreach ($copy['flow'] as $j => $step) : ?>
													<li><i><?php sovassa_icon(array('mail', 'spark', 'users', 'check')[$j]); ?></i><strong><?php echo esc_html($step[0]); ?></strong>
														<?php if (2 === $j) : ?><button type="button" class="nx-flow__ok" data-approve data-done="Approved by you"><?php echo esc_html($step[1]); ?></button>
														<?php else : ?><p class="nx-flow__art"><?php echo esc_html($step[1]); ?></p><?php endif; ?>
													</li>
												<?php endforeach; ?>
											</ol>
											<p class="screen-reader-text" role="status" data-flow-status></p>
										</div>
									<?php else : ?>
										<img class="nx-svc__photo" src="<?php echo esc_url(sovassa_home_image($item['image'])); ?>" alt="" width="960" height="718" loading="lazy">
										<span class="nx-scene" aria-hidden="true"><span><?php get_template_part('template-parts/home/scene', $item['image']); ?></span></span>
									<?php endif; ?>
									<div class="nx-svc__text">
										<p><?php echo esc_html($item['text']); ?></p>
										<ul><?php foreach ($item['points'] as $point) : ?><li><?php echo esc_html($point); ?></li><?php endforeach; ?></ul>
									</div>
								</div>
							</li>
							<?php
							$first = false;
						endforeach;
						?>
					</ul>
				</div>
			<?php endforeach; ?>
		</div>
		<?php if ($market && !empty($market['items'])) : ?>
			<div class="nx-ind" id="industries" data-peek>
				<h3><?php echo esc_html($copy['industries']); ?></h3>
				<ul>
					<?php foreach ($market['items'] as $item) : ?>
						<li><a href="<?php echo esc_url(sovassa_url($item['slug'])); ?>" data-photo="<?php echo esc_url(sovassa_home_image(isset($photos[$item['slug']]) ? $photos[$item['slug']] : 'team')); ?>"><?php echo esc_html($item['title']); ?></a></li>
					<?php endforeach; ?>
				</ul>
			</div>
		<?php endif; ?>
	</div>
</section>
