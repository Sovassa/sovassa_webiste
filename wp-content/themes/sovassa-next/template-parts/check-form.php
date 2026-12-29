<?php
/**
 * The address field of the free website check, inside the opening section.
 *
 * @package SovassaNext
 */

$result = sovassa_check_current();
$error  = isset($_GET['check_error']) && is_string($_GET['check_error']) ? sanitize_key(wp_unslash($_GET['check_error'])) : '';
if (!$result && isset($_GET['result'])) {
	$error = 'old';
}
?>
<form class="nx-check" id="website-check" method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>">
	<input type="hidden" name="action" value="sovassa_check">
	<p class="hp-field"><label>Company website<input type="text" name="sovassa_company_website" tabindex="-1" autocomplete="off"></label></p>
	<label for="check-address">Your website address</label>
	<div class="nx-check__row">
		<input type="text" id="check-address" name="address" inputmode="url" autocomplete="url" autocapitalize="none" spellcheck="false" maxlength="300" required placeholder="yourcompany.com" value="<?php echo esc_attr($result ? $result['host'] : ''); ?>"<?php echo $error ? ' aria-invalid="true" aria-describedby="check-error"' : ''; ?>>
		<button type="submit" class="nx-btn">Check my website</button>
	</div>
	<?php if ($error) : ?><p class="form-error" id="check-error" role="alert"><?php echo esc_html(sovassa_check_error($error)); ?></p><?php endif; ?>
	<p class="nx-check__note" role="status"></p>
	<p class="nx-check__small">No sign-up. Please check only a website that is yours or that you look after.</p>
</form>
