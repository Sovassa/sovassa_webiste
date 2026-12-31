<?php
/**
 * Quote page: three short steps, contact details last. Class names, ids, and data attributes are read by the
 * parent's quote.js, which also hides the steps not in use. Without script all steps show as one plain form.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$page   = $args['page'];
$tracks = array(
	'web'    => array('Website', 'A company site, landing pages, or an online shop', 'code'),
	'app'    => array('Mobile or web app', 'For phones, browsers, or both', 'layers'),
	'both'   => array('Website and app', 'Planned and built together', 'globe'),
	'ai'     => array('AI and automation', 'Assistants, and less copying and pasting', 'spark'),
	'ux'     => array('Design', 'Screens and a prototype, before any building', 'pen'),
	'growth' => array('Marketing and SEO', 'Search, content, social media, and ads', 'growth'),
);
$features = array(
	'auth'         => 'Customer accounts',
	'payments'     => 'Online payments',
	'dashboard'    => 'Admin dashboard',
	'api'          => 'Links to other systems',
	'multilingual' => 'More than one language',
	'realtime'     => 'Chat and alerts',
	'crm'          => 'Email or customer tools',
	'performance'  => 'Speed and search setup',
);
$horizons = array(
	'urgent'     => 'As soon as possible',
	'standard'   => 'In the next three months',
	'enterprise' => 'Later than that',
	'planning'   => 'Just exploring',
);
$offer = sovassa_season();
$brief = isset($_GET['brief']) ? sanitize_text_field(wp_unslash($_GET['brief'])) : '';
sovassa_next_hero($page, array());
?>
<section class="nx-light nx-quote" id="quote" aria-labelledby="nx-quote">
	<div class="nx-wrap nx-quote__grid quote-estimator-layout">
		<form class="nx-quote__main" method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>" id="quote-form">
			<h2 id="nx-quote" class="nx-quote__title">Your project</h2>
			<p class="nx-quote__at nx-needs-js" aria-live="polite">Step <span data-step-now>1</span> of 3</p>
			<span class="nx-quote__bar nx-needs-js" aria-hidden="true"><i></i></span>
			<?php if ($offer) : ?><p class="nx-added" data-offer-added="<?php echo esc_attr($offer['id']); ?>" data-until="<?php echo esc_attr($offer['until']); ?>" hidden><?php sovassa_icon('check'); ?><span><?php echo esc_html($offer['added']); ?></span></p><?php endif; ?>
			<?php sovassa_form_notice(); ?>
			<?php sovassa_form_hidden('quote'); ?>
			<input type="hidden" name="timeline" id="quote-timeline-input" value="">
			<div id="hidden-services-container" hidden></div>
			<div class="nx-step nx-needs-js" data-step>
				<h3 id="nx-q1" tabindex="-1">What do you need?</h3>
				<p>Pick the closest one. We can change it later.</p>
				<div class="nx-tracks" role="radiogroup" aria-labelledby="nx-q1">
					<?php foreach ($tracks as $id => $track) : ?>
						<button type="button" class="track-card<?php echo 'web' === $id ? ' is-active' : ''; ?>" data-track="<?php echo esc_attr($id); ?>" role="radio" aria-checked="<?php echo 'web' === $id ? 'true' : 'false'; ?>"><?php sovassa_icon($track[2]); ?><strong><?php echo esc_html($track[0]); ?></strong><span><?php echo esc_html($track[1]); ?></span></button>
					<?php endforeach; ?>
				</div>
				<div class="nx-quote__more" data-features>
					<h4 id="nx-q2">What should it include? (optional)</h4>
					<div class="nx-picks" role="group" aria-labelledby="nx-q2">
						<?php foreach ($features as $id => $feature) : ?><button type="button" class="feature-chip" data-feature="<?php echo esc_attr($id); ?>" aria-pressed="false"><?php echo esc_html($feature); ?></button><?php endforeach; ?>
					</div>
				</div>
				<div class="nx-quote__nav"><button type="button" class="nx-btn" data-step-next>Next</button></div>
			</div>
			<div class="nx-step nx-form" data-step>
				<h3 tabindex="-1">What do you want to achieve?</h3>
				<label><span>Describe it in a sentence or two</span><textarea name="objective" id="quote-objective" required placeholder="For example: a booking app for our three clinics"><?php echo esc_textarea($brief); ?></textarea></label>
				<label><span>Your current website (optional)</span><input type="url" name="website" placeholder="https://example.com" autocomplete="url"></label>
				<div class="nx-needs-js">
					<h4 id="nx-q3">When would you like it live?</h4>
					<div class="nx-picks" role="radiogroup" aria-labelledby="nx-q3">
						<?php foreach ($horizons as $id => $label) : ?><button type="button" class="horizon-btn<?php echo 'standard' === $id ? ' is-active' : ''; ?>" data-horizon="<?php echo esc_attr($id); ?>" role="radio" aria-checked="<?php echo 'standard' === $id ? 'true' : 'false'; ?>"><?php echo esc_html($label); ?></button><?php endforeach; ?>
					</div>
				</div>
				<div class="nx-quote__nav nx-needs-js"><button type="button" class="nx-btn nx-btn--white" data-step-back>Back</button><button type="button" class="nx-btn" data-step-next>Next</button></div>
			</div>
			<div class="nx-step nx-form" data-step>
				<h3 tabindex="-1">Where should we reply?</h3>
				<div class="nx-form__row">
					<label><span>Your name</span><input type="text" name="name" required autocomplete="name"></label>
					<label><span>Email</span><input type="email" name="email" required autocomplete="email"></label>
					<label><span>Phone or WhatsApp (optional)</span><input type="tel" name="phone" autocomplete="tel"></label>
					<label><span>Company (optional)</span><input type="text" name="company" autocomplete="organization"></label>
				</div>
				<?php sovassa_consent_field(); ?>
				<div class="nx-quote__nav"><button type="button" class="nx-btn nx-btn--white nx-needs-js" data-step-back>Back</button><button class="nx-btn" type="submit" id="quote-submit-btn">Send my request</button></div>
				<p>Private. A person replies within one working day.</p>
			</div>
		</form>
		<aside class="nx-estimate" aria-label="Your project so far">
			<div class="nx-needs-js" aria-live="polite">
				<h3>Time to finish</h3>
				<p class="nx-estimate__weeks" id="est-timeline-val">About 2 months</p>
				<p id="est-milestones-val"></p>
				<h3>Your project so far</h3>
				<p class="nx-estimate__tier" id="est-tier-val">Website</p>
				<p id="est-features-val"></p>
			</div>
			<h3>Always included</h3>
			<ul class="nx-ticks"><li>A working version to test at each milestone</li><li>You own the code and the designs</li><li>A senior engineer you can talk to</li><li>30 days of free fixes after launch</li></ul>
			<p class="nx-estimate__ask">Rather just talk?</p>
			<a class="nx-btn nx-btn--white estimator-whatsapp" href="<?php echo esc_url(sovassa_whatsapp_url()); ?>" target="_blank" rel="noopener">Message us on WhatsApp</a>
		</aside>
	</div>
</section>
<section class="nx-band nx-light nx-tone nx-tone--mist" aria-labelledby="nx-after">
	<div class="nx-wrap">
		<?php sovassa_next_head('What happens next.', 'We read what you sent before we suggest a meeting.', 'nx-after'); ?>
		<?php sovassa_next_line($page['after']); ?>
	</div>
</section>
