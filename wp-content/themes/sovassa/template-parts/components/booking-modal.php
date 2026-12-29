<?php
/**
 * Call pop-up. With a Google Calendar booking page in inc/config.php it shows that. Without one it asks for a day and time, and the team confirms with a Google Meet invite.
 *
 * @package Sovassa
 */

$booking = sovassa_google_booking_url();
?>
<div id="booking-modal" class="booking-modal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="booking-modal-title">
	<div class="booking-modal__backdrop" data-close-modal="booking"></div>
	<div class="booking-modal__dialog">
		<button type="button" class="booking-modal__close" data-close-modal="booking" aria-label="Close call request form">
			<svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20">
				<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M6 18L18 6M6 6l12 12"/>
			</svg>
		</button>
		
		<div class="booking-modal__header">
			<h2 id="booking-modal-title">Book a 15-minute Google Meet call</h2>
			<p><?php echo esc_html($booking ? 'Pick a free time. Google sends you the invite with the Meet link.' : 'Choose a day and time. We confirm within one working day and send you the Google Meet link.'); ?></p>
		</div>

		<?php if ($booking) : ?>
		<div class="booking-modal__calendar" data-calendar="<?php echo esc_url($booking); ?>">
			<p>Calendar not showing? <a href="<?php echo esc_url($booking); ?>" target="_blank" rel="noopener">Open it in Google Calendar</a>.</p>
		</div>
		<?php else : ?>
		<form class="booking-modal__form" method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>" id="booking-form">
			<?php sovassa_form_hidden('audit'); ?>
			<input type="hidden" name="service" value="15-minute Google Meet call">

			<div class="booking-form__grid">
				<div class="form-field">
					<label for="booking-name">Your name <abbr title="Required">*</abbr></label>
					<input type="text" id="booking-name" name="name" required placeholder="e.g. Jordan Smith" autocomplete="name">
				</div>

				<div class="form-field">
					<label for="booking-email">Work email <abbr title="Required">*</abbr></label>
					<input type="email" id="booking-email" name="email" required placeholder="jordan@company.com" autocomplete="email">
				</div>

				<div class="form-field">
					<label for="booking-date">Day <abbr title="Required">*</abbr></label>
					<input type="date" id="booking-date" name="call_date" required>
				</div>

				<div class="form-field">
					<label for="booking-time">Time <small id="booking-zone">(your local time)</small> <abbr title="Required">*</abbr></label>
					<select id="booking-time" name="call_time" required>
						<option value="">Choose a time</option>
						<?php for ($half = 16; $half <= 40; $half++) : $time = sprintf('%02d:%02d', intdiv($half, 2), $half % 2 ? 30 : 0); ?>
						<option value="<?php echo esc_attr($time); ?>"><?php echo esc_html(gmdate('g:i A', strtotime('2000-01-01 ' . $time . ' UTC'))); ?></option>
						<?php endfor; ?>
					</select>
					<input type="hidden" name="call_zone" value="">
				</div>

				<div class="form-field form-field--full">
					<label for="booking-phone">Phone or WhatsApp <small>(optional)</small></label>
					<input type="tel" id="booking-phone" name="phone" placeholder="+1 (555) 000-0000" autocomplete="tel">
				</div>

				<div class="form-field form-field--full">
					<label for="booking-message">What would you like to talk about? <abbr title="Required">*</abbr></label>
					<textarea id="booking-message" name="message" rows="2" required placeholder="For example: a new app, a slow website, or more enquiries."></textarea>
				</div>

				<div class="form-field form-field--full">
					<label class="check">
						<input type="checkbox" name="consent" value="1" required>
						<span>I agree that Sovassa Technologies can use these details to arrange this call. Read our <a href="<?php echo esc_url(home_url('/privacy/')); ?>">privacy policy</a>.</span>
					</label>
				</div>
			</div>

			<div class="booking-modal__footer">
				<button type="submit" class="btn btn--primary booking-submit-btn">
					<span>Request my call</span>
					<?php sovassa_icon('arrow'); ?>
				</button>
				<div class="booking-modal__alt">
					<span>Prefer to chat now?</span>
					<a href="<?php echo esc_url(sovassa_whatsapp_url()); ?>" target="_blank" rel="noopener noreferrer" class="booking-whatsapp-link">
						<?php sovassa_icon('whatsapp'); ?>
						<strong>Message us on WhatsApp</strong>
					</a>
				</div>
			</div>
		</form>
		<?php endif; ?>
	</div>
</div>
