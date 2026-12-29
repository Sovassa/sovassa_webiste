<?php
/**
 * Free review pop-up.
 *
 * @package Sovassa
 */
?>
<div id="audit-modal" class="audit-modal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="audit-modal-title">
	<div class="audit-modal__backdrop" data-close-modal="audit"></div>
	<div class="audit-modal__dialog">
		<button type="button" class="audit-modal__close" data-close-modal="audit" aria-label="Close audit request form">
			<svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20">
				<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M6 18L18 6M6 6l12 12"/>
			</svg>
		</button>
		
		<div class="audit-modal__header">
			<h2 id="audit-modal-title">Get a free 15-minute review</h2>
			<p>A senior engineer looks at your website, app, or plan and tells you what to fix first. No sales pitch.</p>
		</div>

		<form class="audit-modal__form" method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>" id="audit-form">
			<?php sovassa_form_hidden('audit'); ?>

			<div class="audit-form__grid">
				<div class="form-field">
					<label for="audit-name">Your name <abbr title="Required">*</abbr></label>
					<input type="text" id="audit-name" name="name" required placeholder="e.g. Alex Miller" autocomplete="name">
				</div>

				<div class="form-field">
					<label for="audit-email">Work email <abbr title="Required">*</abbr></label>
					<input type="email" id="audit-email" name="email" required placeholder="alex@company.com" autocomplete="email">
				</div>

				<div class="form-field">
					<label for="audit-phone">Phone or WhatsApp <small>(optional)</small></label>
					<input type="tel" id="audit-phone" name="phone" placeholder="+1 (555) 000-0000" autocomplete="tel">
				</div>

				<div class="form-field">
					<label for="audit-website">Website or app link <small>(if you have one)</small></label>
					<input type="url" id="audit-website" name="website" placeholder="https://example.com" autocomplete="url">
				</div>

				<div class="form-field form-field--full">
					<label for="audit-focus">What should we look at?</label>
					<select id="audit-focus" name="service">
						<option value="A new product idea">A new product idea</option>
						<option value="A slow website or app">A slow website or app</option>
						<option value="A mobile app">A mobile app</option>
						<option value="AI or automation">AI or automation</option>
						<option value="Security or growing traffic">Security or growing traffic</option>
						<option value="A full check of everything">A full check of everything</option>
					</select>
				</div>

				<div class="form-field form-field--full">
					<label for="audit-message">Tell us a little about it <abbr title="Required">*</abbr></label>
					<textarea id="audit-message" name="message" rows="3" required placeholder="What is it, and what is not working?"></textarea>
				</div>

				<div class="form-field form-field--full audit-form__consent">
					<label class="check">
						<input type="checkbox" name="consent" value="1" required>
						<span>I agree that Sovassa Technologies can use these details to respond to this request. Read our <a href="<?php echo esc_url(home_url('/privacy/')); ?>">privacy policy</a>.</span>
					</label>
				</div>
			</div>

			<div class="audit-modal__footer">
				<button type="submit" class="btn btn--primary audit-submit-btn">
					<span>Request my free review</span>
					<?php sovassa_icon('arrow'); ?>
				</button>
				<p class="audit-modal__guarantee">Private. We reply within one working day, and can sign an NDA first.</p>
			</div>
		</form>
	</div>
</div>
