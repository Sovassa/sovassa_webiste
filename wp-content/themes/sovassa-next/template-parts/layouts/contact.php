<?php
/**
 * Contact page.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$page = $args['page'];
$config = sovassa_config();
$social = isset($config['social']) && is_array($config['social']) ? array_filter($config['social']) : array();
sovassa_next_hero($page, array('stage' => 'globe'));
?>
<section class="nx-band nx-light nx-tone nx-tone--night nx-ask nx-reach" id="enquiry" aria-labelledby="nx-reach">
	<div class="nx-wrap nx-split nx-split--top">
		<div>
			<h2 id="nx-reach">Where to reach us.</h2>
			<p class="nx-reach__note"><?php echo esc_html($config['contact_note']); ?></p>
			<ul class="nx-ways">
				<li><a href="<?php echo esc_url('mailto:' . $config['email']); ?>"><?php sovassa_icon('mail'); ?><span><small>Email</small><?php echo esc_html($config['email']); ?></span></a></li>
				<li><a href="<?php echo esc_url('tel:' . $config['phone']); ?>"><?php sovassa_icon('phone'); ?><span><small>Phone</small><?php echo esc_html($config['phone_display']); ?></span></a></li>
				<li><a href="<?php echo esc_url(sovassa_whatsapp_url()); ?>" target="_blank" rel="noopener noreferrer"><?php sovassa_icon('whatsapp'); ?><span><small>WhatsApp</small><?php echo esc_html($config['phone_display']); ?></span></a></li>
			</ul>
			<div class="nx-fast">
				<h3>Would you rather talk?</h3>
				<p>Choose a day and time for a 15-minute Google Meet call.</p>
				<button type="button" class="nx-btn nx-btn--white" data-open-modal="booking">Book a call</button>
			</div>
		</div>
		<form class="nx-form nx-form--glass" method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>">
			<h3>Send us a message</h3>
			<?php sovassa_form_notice(); ?>
			<?php sovassa_form_hidden('contact'); ?>
			<fieldset class="nx-chips">
				<legend>Service</legend>
				<?php foreach ($page['services'] as $service) : ?><label><input type="radio" name="service" value="<?php echo esc_attr($service); ?>"><span><?php echo esc_html($service); ?></span></label><?php endforeach; ?>
			</fieldset>
			<label><span>Project note</span><textarea name="message" required placeholder="What are you trying to change?"></textarea></label>
			<div class="nx-form__row">
				<label><span>Name</span><input type="text" name="name" required autocomplete="name"></label>
				<label><span>Email</span><input type="email" name="email" required autocomplete="email"></label>
				<label><span>Phone</span><input type="tel" name="phone" autocomplete="tel"></label>
				<label><span>Company</span><input type="text" name="company" autocomplete="organization"></label>
				<label><span>Timeline</span><input type="text" name="timeline" placeholder="For example, this quarter"></label>
				<label><span>Budget range</span><input type="text" name="budget" placeholder="Optional"></label>
			</div>
			<?php sovassa_consent_field(); ?>
			<button class="nx-btn" type="submit">Send message</button>
		</form>
	</div>
</section>
<section class="nx-band nx-light" aria-labelledby="nx-office">
	<div class="nx-wrap nx-office">
		<div>
			<h2 id="nx-office">Headquarters</h2>
			<address><strong><?php echo esc_html($config['name']); ?></strong><?php echo esc_html($config['office']); ?></address>
			<a class="btn nx-btn" href="<?php echo esc_url($config['maps_url']); ?>" target="_blank" rel="noopener noreferrer">Open in Google Maps</a>
			<p class="nx-office__near"><a class="nx-link" href="<?php echo esc_url(home_url('/zirakpur-chandigarh-mohali/')); ?>">For businesses near our office</a></p>
			<?php if ($social) : ?><ul class="nx-social"><?php foreach ($social as $label => $url) : ?><li><a class="nx-link" href="<?php echo esc_url($url); ?>" target="_blank" rel="noopener noreferrer"><?php echo esc_html($label); ?></a></li><?php endforeach; ?></ul><?php endif; ?>
		</div>
		<iframe src="<?php echo esc_url($config['maps_embed_url']); ?>" allowfullscreen loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Sovassa Technologies location map"></iframe>
	</div>
</section>
