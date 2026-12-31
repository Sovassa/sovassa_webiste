<?php
/**
 * Services as a street of eight buildings (assets/js/src/stage/street.js). On wide screens the street moves with the
 * scroll and stops at each one; on small screens the buildings are swiped. Then the row of nine industries
 * (assets/js/src/stage/trades.js), where the building you point at rises and lights up.
 * Without 3D each service shows a still picture of its building.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$copy   = $args['copy'];
$items  = array_column($args['page']['services']['items'], null, 'slug');
$market = sovassa_page('industries');
?>
<section class="nx-services nx-tint" id="services" aria-labelledby="nx-services-title">
	<div class="nx-wrap nx-services__head"><h2 id="nx-services-title"><?php echo esc_html($copy['title']); ?></h2></div>
	<div class="nx-street" data-street><?php sovassa_next_early('is-street'); ?><div class="nx-street__pin">
		<div class="nx-slot nx-street__view" data-stage="street" aria-hidden="true"></div>
		<ul class="nx-street__row">
			<?php foreach ($copy['order'] as $slug) : $item = $items[$slug]; ?>
				<li class="nx-stop nx-stop--<?php echo esc_attr($item['image']); ?>">
					<div class="nx-stop__view"><?php sovassa_next_stage('street', 'street-' . $item['image'], 'lazy', array('own' => array())); ?></div>
					<div class="nx-stop__words">
						<h3><a href="<?php echo esc_url(sovassa_url($slug)); ?>"><?php $words = explode(' ', $item['name']); $end = array_pop($words); echo esc_html(implode(' ', $words)) . ' '; ?><span><?php echo esc_html($end); ?><i><?php sovassa_icon('arrow'); ?></i></span></a></h3>
						<p><?php echo esc_html($item['text']); ?></p>
						<?php if ('ai-automation' === $slug) : ?>
							<ol class="nx-flow" data-flow>
								<?php foreach ($copy['flow'] as $j => $step) : ?>
									<li><i><?php sovassa_icon(array('mail', 'spark', 'users', 'check')[$j]); ?></i><strong><?php echo esc_html($step[0]); ?></strong>
										<?php if (2 === $j) : ?><button type="button" class="nx-flow__ok" data-approve data-done="Approved by you"><?php echo esc_html($step[1]); ?></button>
										<?php else : ?><p class="nx-flow__art"><?php echo esc_html($step[1]); ?></p><?php endif; ?>
									</li>
								<?php endforeach; ?>
							</ol>
							<p class="screen-reader-text" role="status" data-flow-status></p>
						<?php endif; ?>
					</div>
				</li>
			<?php endforeach; ?>
		</ul>
		<ol class="nx-stops" data-stops hidden>
			<?php foreach ($copy['order'] as $slug) : ?><li><button type="button"><?php echo esc_html(sovassa_page($slug)['nav_label']); ?></button></li><?php endforeach; ?>
			<li class="nx-stops__car" aria-hidden="true"></li>
		</ol>
	</div></div>
	<?php if ($market && !empty($market['items'])) : ?>
		<div class="nx-wrap">
			<div class="nx-ind" id="industries" data-trades>
				<h3><?php echo esc_html($copy['industries']); ?></h3>
				<?php sovassa_next_stage('trades', 'trades'); ?>
				<ul>
					<?php foreach ($market['items'] as $item) : $trade = basename($item['slug']); $picture = 'images/stage/trade-' . $trade . '-small.webp'; ?>
						<li data-trade="<?php echo esc_attr($trade); ?>"><a href="<?php echo esc_url(sovassa_url($item['slug'])); ?>">
							<?php if (file_exists(get_stylesheet_directory() . '/assets/' . $picture)) : list($url, $version) = sovassa_next_asset($picture); ?><img src="<?php echo esc_url($url . '?ver=' . $version); ?>" alt="" width="480" height="420" loading="lazy"><?php endif; ?>
							<span><?php echo esc_html($item['title']); ?></span></a></li>
					<?php endforeach; ?>
				</ul>
			</div>
		</div>
	<?php endif; ?>
</section>
