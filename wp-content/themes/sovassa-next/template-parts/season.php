<?php
/**
 * New Year pop-up. The pictures load only when it opens (assets/js/season.js), so a normal page stays as fast as before.
 *
 * @package SovassaNext
 */

$offer = sovassa_season();
if (!$offer || is_page(array('thank-you', 'get-a-quote', 'contact', 'careers', 'privacy', 'terms', 'cookies', 'copyright')) || is_404()) {
	return;
}
$picture = static function ($name, $class) {
	list($url, $version) = sovassa_next_asset('images/offer/' . $name . '.webp');
	echo '<span class="ny-part ny-part--' . esc_attr($class) . '"><img data-src="' . esc_url($url . '?ver=' . $version) . '" alt=""></span>';
};
list($turn, $turn_version)   = sovassa_next_asset('images/offer/turn.webp');
list($still, $still_version) = sovassa_next_asset('images/offer/still.webp');
?>
<dialog class="ny" id="season" data-id="<?php echo esc_attr($offer['id']); ?>" data-until="<?php echo esc_attr($offer['until']); ?>" aria-labelledby="season-title" aria-describedby="season-text">
	<div class="ny__card">
		<div class="ny__art" aria-hidden="true" data-turn="<?php echo esc_url($turn . '?ver=' . $turn_version); ?>">
			<?php
			foreach (array('back', 'd2', 'd0', 'n2', 't2') as $part) {
				$picture($part, $part);
			}
			?>
			<span class="ny-part ny-part--turn"><i></i></span>
			<?php
			$picture('front', 'front');
			$picture('tag', 'tag');
			?>
			<img class="ny__still" data-still="<?php echo esc_url($still . '?ver=' . $still_version); ?>" alt="">
		</div>
		<div class="ny__body">
			<h2 id="season-title" tabindex="-1" autofocus><?php echo esc_html($offer['title']); ?></h2>
			<p id="season-text"><?php echo esc_html($offer['text']); ?></p>
			<a class="ny__both" href="<?php echo esc_url(sovassa_season_url(true)); ?>" data-season-go="both">
				<span class="ny__sum">
					<?php foreach ($offer['bundle']['take'] as $i => $item) : ?>
						<?php echo $i ? '<b aria-hidden="true">+</b>' : ''; ?><span class="ny__chip"><?php sovassa_icon($item[0]); ?><?php echo esc_html($item[1]); ?></span>
					<?php endforeach; ?>
					<b aria-hidden="true">=</b><span class="ny__chip ny__chip--gift"><?php sovassa_icon($offer['bundle']['get'][0]); ?><?php echo esc_html($offer['bundle']['get'][1]); ?></span>
				</span>
				<span class="ny__why"><?php echo esc_html($offer['bundle']['text']); ?><?php sovassa_icon('arrow'); ?></span>
			</a>
			<div class="ny__do">
				<a class="nx-btn" href="<?php echo esc_url(sovassa_season_url()); ?>" data-season-go="quote">Get 27% off</a>
				<a class="nx-btn nx-btn--white" href="<?php echo esc_url(sovassa_whatsapp_url($offer['whatsapp'])); ?>" target="_blank" rel="noopener noreferrer" data-season-go="whatsapp"><?php sovassa_icon('whatsapp-mark'); ?>Ask on WhatsApp</a>
			</div>
		</div>
		<button class="ny__close" type="button" data-season-close aria-label="Close the offer"><?php sovassa_icon('close'); ?></button>
	</div>
</dialog>
