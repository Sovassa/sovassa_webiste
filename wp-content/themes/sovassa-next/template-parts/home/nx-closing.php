<?php
/**
 * The end of the homepage: questions with the growth-plan offer beside them, then the contact card, where an office
 * lights up as the form is filled in (assets/js/src/stage/desk.js). Field names, action, nonce, and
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
?>
<section class="nx-asks nx-light" id="faq" aria-labelledby="nx-asks-title">
	<div class="nx-wrap nx-asks__grid">
		<div class="nx-asks__side">
			<h2 id="nx-asks-title"><?php echo esc_html($copy['faq']); ?></h2>
			<form class="nx-capture nx-beam" method="get" action="<?php echo esc_url(home_url('/get-a-quote/')); ?>">
				<h3><?php echo esc_html($copy['plan']); ?></h3>
				<label for="nx-capture-input"><?php echo esc_html($capture['placeholder']); ?></label>
				<input id="nx-capture-input" type="text" name="brief" autocomplete="url">
				<button class="nx-btn" type="submit"><?php echo esc_html($capture['button']); ?></button>
				<p>Free. <?php echo esc_html($capture['note']); ?></p>
			</form>
		</div>
		<div class="nx-asks__list">
			<?php foreach ($args['page']['faq'] as $item) : ?>
				<details name="nx-faq">
					<summary><?php echo esc_html($item['q']); ?></summary>
					<p><?php echo esc_html($item['a']); ?></p>
				</details>
			<?php endforeach; ?>
		</div>
	</div>
</section>
<section class="nx-contact nx-light" id="contact" aria-labelledby="nx-contact-title">
	<div class="nx-wrap"><div class="nx-desk">
		<div class="nx-contact__copy">
			<h2 id="nx-contact-title"><?php echo esc_html($copy['title']); ?></h2>
			<p><?php echo esc_html($copy['text']); ?></p>
			<?php sovassa_next_stage('desk', 'home-desk', 'lazy', array('own' => array())); ?>
		</div>
		<form class="nx-form" method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>">
			<h3><?php echo esc_html($args['page']['contact']['form']); ?></h3>
			<?php sovassa_form_notice(); ?>
			<?php sovassa_form_hidden('contact'); ?>
			<div class="nx-form__row">
				<label for="nx-f-name">Name<input id="nx-f-name" type="text" name="name" required autocomplete="name"></label>
				<label for="nx-f-email">Email<input id="nx-f-email" type="email" name="email" required autocomplete="email"></label>
			</div>
			<label for="nx-f-service">What do you need?<select id="nx-f-service" name="service">
				<option value="">Not sure yet</option>
				<?php foreach ($services as $service) : ?><option value="<?php echo esc_attr($service); ?>"><?php echo esc_html($service); ?></option><?php endforeach; ?>
			</select></label>
			<label for="nx-f-message">Project details<textarea id="nx-f-message" name="message" rows="3" required placeholder="What do you want to build or change?"></textarea></label>
			<?php sovassa_consent_field(); ?>
			<button class="nx-btn" type="submit">Send my request</button>
		</form>
		<ul class="nx-contact__lines">
			<li><a href="<?php echo esc_url('mailto:' . $config['email']); ?>"><?php sovassa_icon('mail'); ?><?php echo esc_html($config['email']); ?></a></li>
			<li><a href="<?php echo esc_url('tel:' . $config['phone']); ?>"><?php sovassa_icon('phone'); ?><?php echo esc_html($config['phone_display']); ?></a></li>
			<li><a href="<?php echo esc_url(sovassa_whatsapp_url()); ?>" target="_blank" rel="noopener noreferrer"><?php sovassa_icon('chat'); ?>WhatsApp</a></li>
		</ul>
	</div></div>
</section>
