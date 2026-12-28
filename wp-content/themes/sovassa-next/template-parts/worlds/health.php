<?php
/**
 * Living product: the health platform. A visit is booked, held on video, and saved.
 *
 * @package SovassaNext
 */

$images = get_template_directory_uri() . '/assets/images/home/';
?>
<div class="w-rings" aria-hidden="true"><i></i><i></i></div>
<div class="w-stage" aria-hidden="true">
	<div class="w-art">
		<div class="w-clinic"><img src="<?php echo esc_url($images . 'ind-health.webp'); ?>" alt="" width="720" height="539" loading="lazy"></div>
		<div class="w-call at-2">
			<span class="w-call__face"><img src="<?php echo esc_url($images . 'cases/case-healthcare.webp'); ?>" alt="" width="1376" height="768" loading="lazy"></span>
			<span class="w-call__bar"><b>Dr. Elena Chen</b><small>Encrypted video</small><i class="w-wave"><u></u><u></u><u></u><u></u><u></u><u></u><u></u></i></span>
		</div>
		<div class="w-pop w-book">
			<div class="w-swap"><b class="til-1">Pick a time</b><b class="at-1">Booked for 10:00</b></div>
			<div class="w-times"><span>9:00</span><span>9:30</span><span class="is-pick">10:00</span><span>11:30</span><span>1:00</span><span>2:30</span></div>
		</div>
		<div class="w-pop w-heart at-3"><small>Heart rate</small><b>72</b><svg viewBox="0 0 250 70"><path pathLength="1" d="M0 40H50L62 28 74 40H92L106 6 122 66 134 40H170L182 30 194 40H250"/></svg></div>
		<div class="w-pop w-saved at-3"><i class="w-tick"></i><b>Visit saved to your records</b></div>
	</div>
</div>
