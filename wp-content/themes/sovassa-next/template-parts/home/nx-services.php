<?php
/**
 * Services as a curved row of panels that turns with the scroll, then the industry links.
 * Without script it is a plain wall; on small screens it is swiped.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$copy   = $args['copy'];
$items  = array_column($args['page']['services']['items'], null, 'slug');
$market = sovassa_page('industries');
$photos = $args['page']['industries']['images'];
?>
<section class="nx-services nx-light" id="services" aria-labelledby="nx-services-title">
	<div class="nx-ring" data-ring><?php sovassa_next_early('is-ring'); ?><div class="nx-ring__pin">
		<div class="nx-wrap nx-ring__head">
			<?php sovassa_next_bits('services'); ?>
			<h2 id="nx-services-title"><?php echo esc_html($copy['title']); ?></h2>
			<div class="nx-ring__move" hidden><button type="button" data-ring-go="-1" aria-label="Previous service"><?php sovassa_icon('arrow'); ?></button><button type="button" data-ring-go="1" aria-label="Next service"><?php sovassa_icon('arrow'); ?></button></div>
		</div>
		<ul class="nx-wall nx-ring__row">
			<?php
			foreach ($copy['order'] as $slug) :
				$item = $items[$slug];
				?>
				<li class="nx-brick nx-brick--<?php echo esc_attr($item['image']); ?>">
					<?php if ('ai-automation' === $slug) : ?>
						<div class="nx-brick__demo">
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
						<span class="nx-scene" aria-hidden="true"><span><?php get_template_part('template-parts/home/scene', $item['image']); ?></span></span>
					<?php endif; ?>
					<div class="nx-brick__copy">
						<h3><a href="<?php echo esc_url(sovassa_url($slug)); ?>"><?php echo esc_html($item['name']); ?></a></h3>
						<p><?php echo esc_html($item['text']); ?></p>
					</div>
				</li>
			<?php endforeach; ?>
		</ul>
	</div></div>
	<div class="nx-wrap">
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
