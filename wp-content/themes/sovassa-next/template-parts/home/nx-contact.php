<?php
/**
 * Closing form. Field names, action, nonce, and honeypot match the parent form.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$copy     = $args['copy'];
$config   = sovassa_config();
$contact  = sovassa_page('contact');
$services = ($contact && !empty($contact['services'])) ? $contact['services'] : array();
$media    = get_template_directory_uri() . '/assets/videos/solutions';
?>
<section class="nx-contact" id="contact" aria-labelledby="nx-contact-title">
	<div class="nx-film" aria-hidden="true"><video muted loop playsinline preload="none" poster="<?php echo esc_url($media . '-poster.webp'); ?>" data-film="<?php echo esc_url($media . '.mp4'); ?>"></video></div>
	<div class="nx-wrap nx-contact__grid">
		<div class="nx-contact__copy">
			<?php sovassa_next_head($copy['title'], $copy['text'], 'nx-contact-title'); ?>
			<h3>What happens next</h3>
			<ol class="nx-next"><?php foreach ($copy['next'] as $step) : ?><li><?php echo esc_html($step); ?></li><?php endforeach; ?></ol>
			<p class="nx-contact__lines"><a href="<?php echo esc_url('mailto:' . $config['email']); ?>"><?php echo esc_html($config['email']); ?></a><a href="<?php echo esc_url('tel:' . $config['phone']); ?>"><?php echo esc_html($config['phone_display']); ?></a></p>
		</div>
		<form class="nx-form" method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>">
			<h3><?php echo esc_html($args['page']['contact']['form']); ?></h3>
			<?php sovassa_form_notice(); ?>
			<?php sovassa_form_hidden('contact'); ?>
			<div class="nx-form__row">
				<label for="nx-f-name">Name<input id="nx-f-name" type="text" name="name" required autocomplete="name"></label>
				<label for="nx-f-email">Email<input id="nx-f-email" type="email" name="email" required autocomplete="email"></label>
			</div>
			<fieldset class="nx-chips">
				<legend>What do you need?</legend>
				<label><input type="radio" name="service" value="" checked><span>Not sure yet</span></label>
				<?php foreach ($services as $service) : ?><label><input type="radio" name="service" value="<?php echo esc_attr($service); ?>"><span><?php echo esc_html($service); ?></span></label><?php endforeach; ?>
			</fieldset>
			<label for="nx-f-message">Project details<textarea id="nx-f-message" name="message" rows="4" required placeholder="What do you want to build or change?"></textarea></label>
			<?php sovassa_consent_field(); ?>
			<button class="nx-btn" type="submit">Send my request</button>
		</form>
	</div>
</section>
