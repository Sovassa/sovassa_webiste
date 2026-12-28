<?php
/**
 * Living product: the marketplace. One payment is held, split between vendors, and delivered.
 *
 * @package SovassaNext
 */

$images  = get_template_directory_uri() . '/assets/images/home/';
$vendors = array(array('Oak and Thread', '$180.00'), array('Lumen Studio', '$96.50'), array('Kettle Works', '$63.50'));
?>
<div class="w-stage" aria-hidden="true">
	<div class="w-art">
		<div class="w-order">
			<img src="<?php echo esc_url($images . 'ind-shop.webp'); ?>" alt="" width="720" height="539" loading="lazy">
			<div class="w-order__sum"><small>Order 2041</small><b>$340.00</b><div class="w-swap"><small class="til-1">Held safely until it ships</small><small class="at-1 til-3">Split between three vendors</small><small class="at-3">Released to every vendor</small></div></div>
		</div>
		<svg class="w-split" viewBox="0 0 130 500"><path pathLength="1" d="M0 250C70 250 60 70 132 70"/><path pathLength="1" d="M0 250H132"/><path pathLength="1" d="M0 250C70 250 60 436 132 436"/></svg>
		<?php foreach ($vendors as $i => $vendor) : ?>
			<div class="w-pop w-vendor w-vendor--<?php echo (int) $i; ?> at-1"><small><?php echo esc_html($vendor[0]); ?></small><b><?php echo esc_html($vendor[1]); ?></b><i class="w-tick at-3"></i></div>
		<?php endforeach; ?>
		<div class="w-pop w-ship at-2"><span class="w-ship__line"><i></i></span><span><small>Packed</small><small>On its way</small><small>At the door</small></span></div>
	</div>
</div>
