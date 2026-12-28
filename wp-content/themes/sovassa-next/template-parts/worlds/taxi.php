<?php
/**
 * Living product: the taxi app. A car drives the route while the phone keeps up.
 * State comes from the s1, s2, and s3 classes on [data-world]; see assets/css/worlds.css.
 *
 * @package SovassaNext
 */

$map   = get_stylesheet_directory_uri() . '/assets/images/map.svg';
$route = 'M743 914L676 646L905 589L838 322L1067 264L1045 175';
?>
<div class="w-map" aria-hidden="true">
	<img src="<?php echo esc_url($map); ?>" alt="" width="1600" height="1000" fetchpriority="high">
	<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" data-route>
		<path class="w-road" d="<?php echo esc_attr($route); ?>"/>
		<path class="w-route" d="<?php echo esc_attr($route); ?>" pathLength="1"/>
		<circle class="w-pin" cx="1045" cy="175" r="15"/>
		<g class="w-car"><rect x="-32" y="-17" width="64" height="34" rx="13"/><rect class="w-car__top" x="-17" y="-12" width="32" height="24" rx="7"/><rect x="-10" y="-9" width="20" height="18" rx="4"/></g>
	</svg>
</div>
<div class="w-stage" aria-hidden="true">
	<div class="w-art">
		<div class="w-phone w-phone--taxi">
			<div class="w-screen">
				<svg class="w-screen__map" viewBox="800 130 330 360" preserveAspectRatio="xMidYMid slice" data-route>
					<image href="<?php echo esc_url($map); ?>" width="1600" height="1000"/>
					<path class="w-road" d="<?php echo esc_attr($route); ?>"/>
					<path class="w-route" d="<?php echo esc_attr($route); ?>" pathLength="1"/>
					<circle class="w-pin" cx="1045" cy="175" r="15"/>
					<g class="w-car"><rect x="-32" y="-17" width="64" height="34" rx="13"/><rect class="w-car__top" x="-17" y="-12" width="32" height="24" rx="7"/><rect x="-10" y="-9" width="20" height="18" rx="4"/></g>
				</svg>
				<div class="w-sheet">
					<div class="w-swap">
						<div class="til-1"><b>Michael is 2 minutes away</b><small>Black Tesla Model 3</small></div>
						<div class="at-1 til-2"><b>Michael is outside</b><small>Look for KLY 7840</small></div>
						<div class="at-2 til-3"><b>8 minutes to Space Needle</b><small>Arriving on time</small></div>
						<div class="at-3"><b>You have arrived</b><small>Paid with Visa</small></div>
					</div>
					<span class="w-bar"><i></i></span>
					<div class="w-rides"><span><b>Standard</b><small>$18.50</small></span><span class="is-on"><b>Comfort</b><small>$24.00</small></span></div>
					<div class="w-swap w-swap--btn">
						<span class="w-btn til-1">Contact driver</span><span class="w-btn at-1 til-2">I am in the car</span><span class="w-btn at-2 til-3">Share my trip</span><span class="w-btn at-3">Rate your ride</span>
					</div>
				</div>
			</div>
		</div>
		<div class="w-pop w-pop--match til-2"><small>Dispatch</small><b>Driver matched</b><small>Closest car, 0.8 miles</small></div>
		<div class="w-pop w-pop--eta at-2 til-3"><small>Live tracking</small><b>34 mph</b><small>Shared with your contact</small></div>
		<div class="w-pop w-pop--paid at-3"><small>Paid automatically</small><b>$24.00</b></div>
	</div>
</div>
