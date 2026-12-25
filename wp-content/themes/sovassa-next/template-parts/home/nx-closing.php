<?php
/**
 * Closing scene: questions and the contact form. Field names, action, nonce, and
 * honeypot match the parent form. The FAQ items also feed the FAQPage structured
 * data in the parent's inc/seo.php, so their wording stays there.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$copy     = $args['copy'];
$config   = sovassa_config();
$capture  = $args['page']['capture'];
$contact  = sovassa_page('contact');
$services = ($contact && !empty($contact['services'])) ? $contact['services'] : array();
$media    = get_template_directory_uri() . '/assets/videos/solutions';
?>
<section class="nx-contact" id="contact" aria-labelledby="nx-contact-title">
	<div class="nx-film" aria-hidden="true"><video muted loop playsinline preload="none" poster="<?php echo esc_url($media . '-poster.webp'); ?>" data-film="<?php echo esc_url($media . '.mp4'); ?>"></video></div>
	<div class="nx-wrap nx-contact__grid">
		<div class="nx-contact__copy">
			<h2 id="nx-contact-title"><?php echo esc_html($copy['title']); ?></h2>
			<p><?php echo esc_html($copy['text']); ?></p>
			<p class="nx-contact__lines"><a href="<?php echo esc_url('mailto:' . $config['email']); ?>"><?php echo esc_html($config['email']); ?></a><a href="<?php echo esc_url('tel:' . $config['phone']); ?>"><?php echo esc_html($config['phone_display']); ?></a><a href="<?php echo esc_url(sovassa_whatsapp_url()); ?>" target="_blank" rel="noopener noreferrer">WhatsApp</a></p>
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
		<div class="nx-faq" id="faq">
			<h2><?php echo esc_html($copy['faq']); ?></h2>
			<?php foreach ($args['page']['faq'] as $item) : ?>
				<details name="nx-faq">
					<summary><?php echo esc_html($item['q']); ?></summary>
					<p><?php echo esc_html($item['a']); ?></p>
				</details>
			<?php endforeach; ?>
		</div>
		<form class="nx-capture" method="get" action="<?php echo esc_url(home_url('/get-a-quote/')); ?>">
			<h2><?php echo esc_html($copy['plan']); ?></h2>
			<div>
				<label for="nx-capture-input"><?php echo esc_html($capture['placeholder']); ?></label>
				<div class="nx-capture__row">
					<input id="nx-capture-input" type="text" name="brief" autocomplete="url">
					<button class="nx-btn nx-btn--teal" type="submit"><?php echo esc_html($capture['button']); ?></button>
				</div>
				<p>Free. <?php echo esc_html($capture['note']); ?></p>
			</div>
		</form>
	</div>
</section>
