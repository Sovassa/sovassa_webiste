<?php
/**
 * Quote page with the live estimator. Class names, ids, and data attributes are read by the parent's quote.js.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$page = $args['page'];
$tracks = array(
	'web'    => array('Web platform', 'SaaS frontends, custom portals, high-conversion sites', 'code'),
	'app'    => array('Mobile application', 'iOS, Android, native & Flutter cross-platform apps', 'layers'),
	'ai'     => array('AI & automation', 'Custom LLM agents, document pipelines, workflows', 'spark'),
	'ux'     => array('UI/UX & product design', 'User journeys, clickable prototypes, design systems', 'pen'),
	'growth' => array('Full-funnel growth & SEO', 'Organic rankings, paid search ads, conversion lift', 'growth'),
);
$features = array(
	'auth'         => array('User auth & role security', '1'),
	'payments'     => array('Payment gateway & subscriptions', '1'),
	'dashboard'    => array('Custom admin dashboard', '1.5'),
	'api'          => array('REST / GraphQL custom APIs', '1'),
	'multilingual' => array('Multilingual & currency localization', '0.5'),
	'realtime'     => array('Real-time chat & push alerts', '1'),
	'crm'          => array('CRM & marketing tool sync', '0.5'),
	'performance'  => array('Enterprise speed & SEO tuning', '0.5'),
);
$horizons = array(
	'urgent'     => 'Fast-track MVP (under 4–6 weeks)',
	'standard'   => 'Standard build (6–10 weeks)',
	'enterprise' => 'Comprehensive (2–4 months)',
	'planning'   => 'Exploring ahead',
);
$brief = isset($_GET['brief']) ? sanitize_text_field(wp_unslash($_GET['brief'])) : '';
sovassa_next_hero($page, array());
?>
<section class="nx-light nx-quote" id="quote" aria-labelledby="nx-quote">
	<div class="nx-wrap nx-quote__grid quote-estimator-layout">
		<div class="nx-quote__main">
			<?php sovassa_next_head('Configure your project scope', 'Select your platform and required architectural modules to instantly calculate an estimated delivery window, roadmap milestones, and scope tier.', 'nx-quote'); ?>
			<div class="nx-step">
				<h3 id="nx-q1">Select your primary platform</h3>
				<p>Choose the core product discipline you want to start with:</p>
				<div class="nx-tracks" role="radiogroup" aria-labelledby="nx-q1">
					<?php foreach ($tracks as $id => $track) : ?>
						<button type="button" class="track-card<?php echo 'web' === $id ? ' is-active' : ''; ?>" data-track="<?php echo esc_attr($id); ?>" role="radio" aria-checked="<?php echo 'web' === $id ? 'true' : 'false'; ?>"><?php sovassa_icon($track[2]); ?><strong><?php echo esc_html($track[0]); ?></strong><span><?php echo esc_html($track[1]); ?></span></button>
					<?php endforeach; ?>
				</div>
			</div>
			<div class="nx-step">
				<h3 id="nx-q2">Core architectural modules</h3>
				<p>Select anticipated functional modules (we adapt these during our review):</p>
				<div class="nx-picks" role="group" aria-labelledby="nx-q2">
					<?php foreach ($features as $id => $feature) : ?><button type="button" class="feature-chip" data-feature="<?php echo esc_attr($id); ?>" data-weeks="<?php echo esc_attr($feature[1]); ?>" aria-pressed="false"><?php echo esc_html($feature[0]); ?></button><?php endforeach; ?>
				</div>
			</div>
			<div class="nx-step">
				<h3 id="nx-q3">Target launch horizon</h3>
				<p>When are you aiming to go live?</p>
				<div class="nx-picks" role="radiogroup" aria-labelledby="nx-q3">
					<?php foreach ($horizons as $id => $label) : ?><button type="button" class="horizon-btn<?php echo 'standard' === $id ? ' is-active' : ''; ?>" data-horizon="<?php echo esc_attr($id); ?>" role="radio" aria-checked="<?php echo 'standard' === $id ? 'true' : 'false'; ?>"><?php echo esc_html($label); ?></button><?php endforeach; ?>
				</div>
			</div>
			<form class="nx-form nx-step" method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>" id="quote-form">
				<h3>Project brief &amp; contact information</h3>
				<p>A senior engineer reviews your brief and replies within 1 business day.</p>
				<?php sovassa_form_notice(); ?>
				<?php sovassa_form_hidden('quote'); ?>
				<input type="hidden" name="timeline" id="quote-timeline-input" value="This quarter">
				<input type="hidden" name="budget" id="quote-budget-input" value="A defined project">
				<div id="hidden-services-container" hidden><input type="checkbox" name="services[]" value="Web development" checked></div>
				<label><span>What do you want to achieve?</span><input type="text" name="objective" id="quote-objective" required placeholder="e.g. Build a high-converting web platform with payment integration" value="<?php echo esc_attr($brief); ?>"></label>
				<label><span>Current website or competitor reference (optional)</span><input type="url" name="website" placeholder="https://yourproduct.com"></label>
				<div class="nx-form__row">
					<label><span>Your name</span><input type="text" name="name" required autocomplete="name" placeholder="Full name"></label>
					<label><span>Work email</span><input type="email" name="email" required autocomplete="email" placeholder="name@company.com"></label>
					<label><span>Phone number (optional)</span><input type="tel" name="phone" autocomplete="tel" placeholder="+91 or +1 phone"></label>
					<label><span>Company name (optional)</span><input type="text" name="company" autocomplete="organization" placeholder="Company or project name"></label>
				</div>
				<label><span>Additional notes or questions (optional)</span><textarea name="message" placeholder="Tell us anything else: existing codebase, design references, target users, or key deadlines..."></textarea></label>
				<?php sovassa_consent_field(); ?>
				<button class="nx-btn" type="submit" id="quote-submit-btn">Request scope &amp; free consultation</button>
				<p>Strictly private. We reply with a substantive evaluation, never high-pressure sales sequences.</p>
			</form>
		</div>
		<aside class="nx-estimate" aria-label="Live estimate">
			<div aria-live="polite">
				<h3>Estimated delivery horizon</h3>
				<p class="nx-estimate__weeks" id="est-timeline-val">4 – 6 Weeks</p>
				<p id="est-milestones-val">3 sprint milestones with working demos</p>
				<h3>Recommended scope tier</h3>
				<p class="nx-estimate__tier" id="est-tier-val">Foundation MVP</p>
				<p id="est-features-val">0 Core Modules Selected</p>
			</div>
			<h3>Included in every engagement</h3>
			<ul class="nx-ticks"><li>Working software demo at each milestone</li><li>Full source code &amp; asset ownership</li><li>Direct senior engineering point of contact</li><li>30-day post-launch warranty &amp; bug fixes</li></ul>
			<p class="nx-estimate__ask">Prefer direct consultation?</p>
			<a class="nx-btn nx-btn--glass estimator-whatsapp" href="<?php echo esc_url(sovassa_whatsapp_url()); ?>" target="_blank" rel="noopener">WhatsApp senior team</a>
		</aside>
	</div>
</section>
<section class="nx-band nx-light nx-tone nx-tone--mist" aria-labelledby="nx-after">
	<div class="nx-wrap">
		<?php sovassa_next_head('What happens next.', 'We read the brief before we suggest a meeting.', 'nx-after'); ?>
		<?php sovassa_next_line($page['after']); ?>
	</div>
</section>
