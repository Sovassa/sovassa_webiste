<?php
/**
 * Free website check: the address field, the result, and a way to ask for help with it.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$page   = $args['page'];
$result = sovassa_check_current();
$groups = array('speed' => 'Speed', 'phone' => 'Phones', 'google' => 'Google', 'safety' => 'Security');
$states = array('fix' => 'Fix', 'look' => 'Worth a look', 'unsure' => 'Not sure', 'good' => 'Good');
sovassa_next_hero(array('primary_cta' => false) + $page, array('stage' => 'browser', 'form' => 'template-parts/check-form'));

if ($result) :
	$total = array_count_values(array_column($result['items'], 'state')) + array_fill_keys(array_keys($states), 0);
	$fixes = $total['fix'];
	$looks = $total['look'];
	if ($fixes) {
		$title = 1 === $fixes ? 'One thing to fix first.' : $fixes . ' things to fix first.';
	} else {
		$title = $looks ? 'Nothing urgent to fix.' : 'Your homepage passed every check.';
	}
	// The group with the most serious finding comes first.
	$order = array_flip(array_keys($states));
	$worst = array();
	foreach ($result['items'] as $item) {
		$worst[$item['group']] = min($order[$item['state']], isset($worst[$item['group']]) ? $worst[$item['group']] : 9);
	}
	$groups = array_intersect_key($groups, $worst);
	uksort($groups, static function ($a, $b) use ($worst) { return $worst[$a] <=> $worst[$b]; });
	$summary = $total['good'] . ' of ' . count($result['items']) . ' checks are good' . ($looks ? ', and ' . $looks . (1 === $looks ? ' is' : ' are') . ' worth a look' : '') . '.';
	?>
<section class="nx-band nx-light" id="check" aria-labelledby="nx-result">
	<div class="nx-wrap">
		<?php sovassa_next_head($title, $result['host'] . ': ' . $summary, 'nx-result'); ?>
		<?php if ($result['script']) : ?><p class="nx-result__hint">Your page is mostly built by script in the browser. Our check does not run scripts, so it may have missed some things.</p><?php endif; ?>
		<div class="nx-result">
			<?php
			foreach ($groups as $group => $name) :
				$items = array_filter($result['items'], static function ($item) use ($group) { return $group === $item['group']; });
				usort($items, static function ($a, $b) use ($order) { return $order[$a['state']] <=> $order[$b['state']]; });
				?>
				<section class="nx-result__group">
					<h3><?php echo esc_html($name); ?></h3>
					<ul>
						<?php foreach ($items as $item) : ?>
							<li class="is-<?php echo esc_attr($item['state']); ?>"><span class="nx-result__state"><?php echo esc_html($states[$item['state']]); ?></span><div><h4><?php echo esc_html($item['title']); ?></h4><p><?php echo esc_html($item['text']); ?></p></div></li>
						<?php endforeach; ?>
					</ul>
				</section>
			<?php endforeach; ?>
		</div>
		<p class="nx-result__hint">We checked <?php echo esc_html($result['url']); ?> once, from our server. Speed can change from one minute to the next.</p>
	</div>
</section>
<?php endif; ?>
<?php if (!$result) : ?>
<section class="nx-band nx-light" aria-labelledby="nx-looks">
	<div class="nx-wrap">
		<?php sovassa_next_head($page['looks_title'], '', 'nx-looks'); ?>
		<?php sovassa_next_cells($page['looks']); ?>
	</div>
</section>
<?php endif; ?>
<section class="nx-band nx-light nx-tone nx-tone--mist" id="help" aria-labelledby="nx-help">
	<div class="nx-wrap nx-help">
		<div>
			<h2 id="nx-help"><?php echo $result ? 'Want us to explain it?' : 'Would you rather ask a person?'; ?></h2>
			<p><?php echo $result ? 'Send us this result. We tell you what matters most and what we would do about it. Our first answer is free.' : 'Tell us about your website. We tell you what matters most and what we would do about it. Our first answer is free.'; ?></p>
			<p>We reply within one working day.</p>
		</div>
		<form class="nx-form" method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>">
			<?php sovassa_form_hidden('audit'); ?>
			<?php sovassa_form_notice(); ?>
			<input type="hidden" name="service" value="Website check">
			<?php if ($result) : ?>
				<input type="hidden" name="website" value="<?php echo esc_attr($result['url']); ?>">
				<input type="hidden" name="sovassa_check" value="<?php echo esc_attr($result['key']); ?>">
			<?php endif; ?>
			<div class="nx-form__row">
				<label>Your name<input type="text" name="name" autocomplete="name" required></label>
				<label>Email<input type="email" name="email" autocomplete="email" required></label>
			</div>
			<?php if (!$result) : ?><label>Website address<input type="text" name="website" inputmode="url" autocomplete="off" placeholder="yourcompany.com"></label><?php endif; ?>
			<label>What would you like to know?<textarea name="message" rows="4" required><?php echo $result ? esc_textarea('Please explain the result for ' . $result['host'] . ' and tell me what to fix first.') : ''; ?></textarea></label>
			<?php sovassa_consent_field(); ?>
			<button type="submit" class="nx-btn"><?php echo $result ? 'Send my result' : 'Send my question'; ?></button>
		</form>
	</div>
</section>
<?php
sovassa_next_faq($page['faq']);
sovassa_next_end();
