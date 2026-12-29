<?php
/**
 * Enquiry storage for contact, quote, careers, and newsletter forms.
 *
 * @package Sovassa
 */

/**
 * Register the private enquiry type.
 */
function sovassa_register_enquiry_type() {
	register_post_type(
		'sovassa_enquiry',
		array(
			'labels'              => array(
				'name'          => __('Enquiries', 'sovassa'),
				'singular_name' => __('Enquiry', 'sovassa'),
				'menu_name'     => __('Enquiries', 'sovassa'),
				'all_items'     => __('All enquiries', 'sovassa'),
				'edit_item'     => __('View enquiry', 'sovassa'),
				'search_items'  => __('Search enquiries', 'sovassa'),
				'not_found'     => __('No enquiries yet', 'sovassa'),
			),
			'public'              => false,
			'show_ui'             => true,
			'show_in_menu'        => true,
			'menu_icon'           => 'dashicons-email-alt',
			'menu_position'       => 25,
			'capability_type'     => 'post',
			'map_meta_cap'        => true,
			'hierarchical'        => false,
			'supports'            => array('title', 'editor'),
			'exclude_from_search' => true,
			'publicly_queryable'  => false,
			'rewrite'             => false,
		)
	);
}
add_action('init', 'sovassa_register_enquiry_type');

/**
 * Whether a form post came from this website.
 *
 * Forms carry no WordPress nonce: pages are cached for days and a nonce lasts one, so real enquiries were refused.
 * A browser that hides where it came from is let through.
 *
 * @return bool
 */
function sovassa_enquiry_is_ours() {
	$from = '';
	foreach (array('HTTP_ORIGIN', 'HTTP_REFERER') as $header) {
		$value = isset($_SERVER[$header]) ? trim((string) wp_unslash($_SERVER[$header])) : '';
		if ('' !== $value && 'null' !== $value) {
			$from = $value;
			break;
		}
	}
	$plain = static function ($url) {
		return preg_replace('/^www\./', '', strtolower((string) wp_parse_url($url, PHP_URL_HOST)));
	};
	return '' === $from || $plain($from) === $plain(home_url());
}

/**
 * Count something for a while.
 *
 * @param string $what What is counted.
 * @param int    $seconds How long the count lasts.
 * @return int The count, including this one.
 */
function sovassa_enquiry_count($what, $seconds) {
	$key   = 'sovassa_enq_' . md5($what);
	$count = (int) get_transient($key) + 1;
	set_transient($key, $count, $seconds);
	return $count;
}

/**
 * Why a post looks automatic, or an empty string.
 *
 * These are kept and marked, never thrown away: a browser can fill the hidden field for a real person.
 *
 * @return string trap, fast, many, or ''.
 */
function sovassa_enquiry_suspect() {
	// Behind the host's network the first address alone can be shared by many visitors.
	$visitor = '';
	foreach (array('REMOTE_ADDR', 'HTTP_X_FORWARDED_FOR') as $header) {
		$visitor .= '|' . (isset($_SERVER[$header]) ? (string) wp_unslash($_SERVER[$header]) : '');
	}
	$count = sovassa_enquiry_count('visitor' . $visitor, HOUR_IN_SECONDS);
	if (!empty($_POST['sovassa_company_website'])) {
		return 'trap';
	}
	$seconds = isset($_POST['sovassa_seconds']) ? sanitize_text_field(wp_unslash($_POST['sovassa_seconds'])) : '';
	if (is_numeric($seconds) && (float) $seconds < 3) {
		return 'fast';
	}
	return $count > 5 ? 'many' : '';
}

/**
 * Address of the Google Calendar booking page, or an empty string. Only the page itself can be shown inside ours, not a short link.
 *
 * @return string
 */
function sovassa_google_booking_url() {
	$url = trim((string) sovassa_config()['google_booking_url']);
	if (!str_starts_with($url, 'https://calendar.google.com/calendar/appointments/')) {
		return '';
	}
	return str_contains($url, 'gv=true') ? $url : add_query_arg('gv', 'true', $url);
}

/**
 * The call a visitor asked for: a readable time, and a link that opens a ready invite in Google Calendar.
 *
 * @param string $name  Visitor name.
 * @param string $email Visitor email.
 * @return array{when:string,invite:string}
 */
function sovassa_requested_call($name, $email) {
	$date = isset($_POST['call_date']) ? sanitize_text_field(wp_unslash($_POST['call_date'])) : '';
	$time = isset($_POST['call_time']) ? sanitize_text_field(wp_unslash($_POST['call_time'])) : '';
	$zone = isset($_POST['call_zone']) ? sanitize_text_field(wp_unslash($_POST['call_zone'])) : '';
	$none = array('when' => '', 'invite' => '');
	if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date) || !preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $time) || !wp_checkdate((int) substr($date, 5, 2), (int) substr($date, 8, 2), (int) substr($date, 0, 4), $date)) {
		return $none;
	}
	// Without script the browser does not say where the visitor is, so the time cannot be converted.
	if (!in_array($zone, timezone_identifiers_list(DateTimeZone::ALL_WITH_BC), true)) {
		return array('when' => gmdate('l j F Y, g:i A', strtotime($date . ' ' . $time . ' UTC')) . ' (time zone not known, please ask)', 'invite' => '');
	}
	$start = new DateTimeImmutable($date . ' ' . $time, new DateTimeZone($zone));
	$utc   = $start->setTimezone(new DateTimeZone('UTC'));
	$india = $start->setTimezone(new DateTimeZone('Asia/Kolkata'));
	return array(
		'when'   => $start->format('l j F Y, g:i A') . ' (' . $zone . '), which is ' . $india->format('l j F, g:i A') . ' in India',
		'invite' => 'https://calendar.google.com/calendar/render?' . http_build_query(
			array(
				'action'  => 'TEMPLATE',
				'text'    => 'Sovassa and ' . $name . ': 15-minute call',
				'dates'   => $utc->format('Ymd\THis\Z') . '/' . $utc->modify('+15 minutes')->format('Ymd\THis\Z'),
				'details' => 'A 15-minute call with Sovassa Technologies.',
				'add'     => $email,
			),
			'',
			'&',
			PHP_QUERY_RFC3986
		),
	);
}

/**
 * Handle a public form post.
 */
function sovassa_handle_enquiry() {
	if (!sovassa_enquiry_is_ours()) {
		sovassa_enquiry_redirect('invalid');
	}

	$type = isset($_POST['enquiry_type']) ? sanitize_key(wp_unslash($_POST['enquiry_type'])) : 'contact';
	$allowed = array('contact', 'quote', 'application', 'newsletter', 'audit');
	if (!in_array($type, $allowed, true)) {
		$type = 'contact';
	}

	$email = isset($_POST['email']) ? sanitize_email(wp_unslash($_POST['email'])) : '';
	if (!is_email($email)) {
		sovassa_enquiry_redirect('email');
	}

	$consent = isset($_POST['consent']) ? sanitize_text_field(wp_unslash($_POST['consent'])) : '';
	if ('1' !== $consent) {
		sovassa_enquiry_redirect('consent');
	}

	$name = isset($_POST['name']) ? sanitize_text_field(wp_unslash($_POST['name'])) : '';
	if ('newsletter' !== $type && '' === $name) {
		sovassa_enquiry_redirect('name');
	}

	$phone     = isset($_POST['phone']) ? sanitize_text_field(wp_unslash($_POST['phone'])) : '';
	$company   = isset($_POST['company']) ? sanitize_text_field(wp_unslash($_POST['company'])) : '';
	$service   = isset($_POST['service']) ? sanitize_text_field(wp_unslash($_POST['service'])) : '';
	$objective = isset($_POST['objective']) ? sanitize_text_field(wp_unslash($_POST['objective'])) : '';
	$website   = isset($_POST['website']) ? esc_url_raw(wp_unslash($_POST['website'])) : '';
	$timeline  = isset($_POST['timeline']) ? sanitize_text_field(wp_unslash($_POST['timeline'])) : '';
	$budget    = isset($_POST['budget']) ? sanitize_text_field(wp_unslash($_POST['budget'])) : '';
	$message   = isset($_POST['message']) ? sanitize_textarea_field(wp_unslash($_POST['message'])) : '';
	$services  = array();
	if (isset($_POST['services']) && is_array($_POST['services'])) {
		foreach ($_POST['services'] as $item) {
			$services[] = sanitize_text_field(wp_unslash($item));
		}
	}

	if (('contact' === $type || 'audit' === $type) && '' === $message) {
		sovassa_enquiry_redirect('message');
	}
	if ('quote' === $type && '' === $objective) {
		sovassa_enquiry_redirect('objective');
	}

	$call = 'audit' === $type ? sovassa_requested_call($name, $email) : array('when' => '', 'invite' => '');
	if ('' !== $call['when']) {
		$timeline = $call['when'];
	}

	$suspect = sovassa_enquiry_suspect();
	// A flood must not fill the database.
	if ('' !== $suspect && sovassa_enquiry_count('suspects', HOUR_IN_SECONDS) > 200) {
		sovassa_enquiry_redirect('busy');
	}

	$referer  = isset($_SERVER['HTTP_REFERER']) ? (string) wp_unslash($_SERVER['HTTP_REFERER']) : '';
	$page     = sanitize_text_field((string) wp_parse_url($referer, PHP_URL_PATH));
	$campaign = isset($_POST['sovassa_campaign']) ? substr(sanitize_text_field(wp_unslash($_POST['sovassa_campaign'])), 0, 500) : '';

	$labels = array(
		'contact'     => 'Contact',
		'quote'       => 'Quote',
		'application' => 'Application',
		'newsletter'  => 'Newsletter',
		'audit'       => 'Call or review request',
	);
	$who    = '' !== $name ? $name : $email;
	$title  = ('' !== $suspect ? 'Possible spam: ' : '') . $labels[$type] . ' from ' . $who;

	$lines = array(
		'Type: ' . $labels[$type],
		'Name: ' . $name,
		'Email: ' . $email,
	);
	if ('' !== $phone) {
		$lines[] = 'Phone: ' . $phone;
	}
	if ('' !== $company) {
		$lines[] = 'Company: ' . $company;
	}
	if ('' !== $service) {
		$lines[] = 'Service: ' . $service;
	}
	if ($services) {
		$lines[] = 'Services: ' . implode(', ', $services);
	}
	if ('' !== $objective) {
		$lines[] = 'Objective: ' . $objective;
	}
	if ('' !== $website) {
		$lines[] = 'Website: ' . $website;
	}
	if ('' !== $timeline) {
		$lines[] = ('' !== $call['when'] ? 'Call time asked for: ' : 'Timeline: ') . $timeline;
	}
	if ('' !== $budget) {
		$lines[] = 'Budget: ' . $budget;
	}
	if ('' !== $message) {
		$lines[] = '';
		$lines[] = $message;
	}
	$checked = isset($_POST['sovassa_check']) && is_string($_POST['sovassa_check']) ? sovassa_check_lines(sanitize_key(wp_unslash($_POST['sovassa_check']))) : array();
	if ($checked) {
		$lines = array_merge($lines, array(''), $checked);
	}
	if ('' !== $call['invite'] && '' === $suspect) {
		$lines[] = '';
		$lines[] = 'To confirm, open this link, check that Google Meet is added, and press Save. Google then emails the invite:';
		$lines[] = $call['invite'];
	}
	$offer = sovassa_season();
	if ($offer && isset($_POST['sovassa_offer']) && $offer['id'] === $_POST['sovassa_offer'] && 'application' !== $type && 'newsletter' !== $type) {
		$lines[] = '';
		$lines[] = 'Offer asked for: ' . $offer['email'];
	}
	if ('' !== $page || '' !== $campaign) {
		$lines[] = '';
	}
	if ('' !== $page) {
		$lines[] = 'Sent from page: ' . $page;
	}
	if ('' !== $campaign) {
		$lines[] = 'Campaign: ' . $campaign;
	}

	$post_id = wp_insert_post(
		array(
			'post_type'    => 'sovassa_enquiry',
			'post_status'  => 'publish',
			'post_title'   => wp_slash($title),
			'post_content' => wp_slash(implode("\n", $lines)),
		),
		true
	);

	if (is_wp_error($post_id)) {
		sovassa_enquiry_redirect('save');
	}

	$meta = array(
		'enquiry_type' => $type,
		'email'        => $email,
		'name'         => $name,
		'phone'        => $phone,
		'company'      => $company,
		'service'      => $service,
		'services'     => implode(', ', $services),
		'objective'    => $objective,
		'website'      => $website,
		'timeline'     => $timeline,
		'budget'       => $budget,
		'page'         => $page,
		'campaign'     => $campaign,
		'suspect'      => $suspect,
	);
	foreach ($meta as $key => $value) {
		if ('' !== $value) {
			update_post_meta((int) $post_id, '_sovassa_' . $key, wp_slash($value));
		}
	}

	if ('' !== $suspect) {
		// Without "sent" the page does not count as a lead in analytics.
		wp_safe_redirect(home_url('/thank-you/'));
		exit;
	}

	sovassa_alert_enquiry((int) $post_id);
	sovassa_reply_enquiry($type, $email);

	wp_safe_redirect(add_query_arg('sent', $type, home_url('/thank-you/')));
	exit;
}
add_action('admin_post_nopriv_sovassa_enquiry', 'sovassa_handle_enquiry');
add_action('admin_post_sovassa_enquiry', 'sovassa_handle_enquiry');

/**
 * Email the company about a stored enquiry, and note on it whether that worked.
 *
 * "Sent" means the mail server took the message. The visitor reaches the thank-you page either way.
 *
 * @param int $post_id Enquiry.
 * @return bool
 */
function sovassa_alert_enquiry($post_id) {
	$config    = sovassa_config();
	$post      = get_post($post_id);
	$email     = (string) get_post_meta($post_id, '_sovassa_email', true);
	$name      = (string) get_post_meta($post_id, '_sovassa_name', true);
	$safe_name = trim(str_replace(array("\r", "\n", '<', '>'), '', $name));
	$reply     = '' !== $safe_name ? $safe_name . ' <' . $email . '>' : $email;
	$body      = $post->post_content . "\n\nSent from " . $config['domain'];
	$headers = array(
		'Content-Type: text/plain; charset=UTF-8',
		'From: Sovassa Technologies <' . $config['email'] . '>',
		'Reply-To: ' . $reply,
	);
	$reason = '';
	$listen = static function ($error) use (&$reason) {
		$reason = $error->get_error_message();
	};
	add_action('wp_mail_failed', $listen);
	$sent = wp_mail($config['email'], $post->post_title, $body, $headers);
	remove_action('wp_mail_failed', $listen);

	update_post_meta($post_id, '_sovassa_alert', $sent ? 'sent' : 'failed');
	if ($sent) {
		delete_post_meta($post_id, '_sovassa_alert_error');
	} else {
		update_post_meta($post_id, '_sovassa_alert_error', wp_slash('' !== $reason ? $reason : 'The mail server gave no reason.'));
	}
	return $sent;
}

/**
 * Tell the visitor their enquiry arrived.
 *
 * It repeats nothing they typed and goes to one address once a day, so nobody can use it to send their own words to others.
 *
 * @param string $type Enquiry type.
 * @param string $email Visitor email.
 */
function sovassa_reply_enquiry($type, $email) {
	$next = array(
		'contact'     => 'We have your message. A person will read it and reply to this address within one business day.',
		'quote'       => 'We have your project brief. A person will read it and reply to this address within one business day.',
		'audit'       => 'We have your request. We will reply to this address within one working day. If you asked for a call, the Google Meet invite will come to this address too.',
		'application' => 'Thank you for introducing yourself. We read every note and will write back if there is a matching role.',
	);
	if (!isset($next[$type]) || sovassa_enquiry_count('reply' . strtolower($email), DAY_IN_SECONDS) > 1) {
		return;
	}
	$config = sovassa_config();
	$body   = "Hello,\n\n" . $next[$type];
	if ('application' !== $type) {
		$body .= "\n\nIf it is urgent, message us on WhatsApp: " . $config['phone_display'];
	}
	$body .= "\n\nYou can reply to this email if you want to add anything.\n\n" . $config['name'] . "\n" . $config['domain'];
	$body .= "\n\nIf you did not contact us, you can ignore this email.";
	wp_mail(
		$email,
		'We received your message',
		$body,
		array(
			'Content-Type: text/plain; charset=UTF-8',
			'From: Sovassa Technologies <' . $config['email'] . '>',
			'Reply-To: ' . $config['email'],
			'Auto-Submitted: auto-replied',
		)
	);
}

/**
 * Use SMTP when the host provides login details. Without them, mail stays on the server's own mail program.
 *
 * @param PHPMailer\PHPMailer\PHPMailer $phpmailer Mailer instance.
 */
function sovassa_phpmailer_smtp($phpmailer) {
	$host = getenv('SOVASSA_SMTP_HOST');
	if (!is_string($host) || '' === $host) {
		return;
	}
	$user = getenv('SOVASSA_SMTP_USER');
	$pass = getenv('SOVASSA_SMTP_PASS');
	$port = getenv('SOVASSA_SMTP_PORT');
	$secure = getenv('SOVASSA_SMTP_SECURE');
	$phpmailer->isSMTP();
	$phpmailer->Host       = $host;
	$phpmailer->Port       = is_string($port) && '' !== $port ? (int) $port : 587;
	$phpmailer->SMTPAuth   = is_string($user) && '' !== $user;
	$phpmailer->Username   = is_string($user) ? $user : '';
	$phpmailer->Password   = is_string($pass) ? $pass : '';
	$phpmailer->SMTPSecure = is_string($secure) && '' !== $secure ? $secure : 'tls';
}
add_action('phpmailer_init', 'sovassa_phpmailer_smtp');

/**
 * Send the visitor back to the form with an error code.
 *
 * @param string $code Error code.
 */
function sovassa_enquiry_redirect($code) {
	$referer = wp_get_referer();
	$target  = $referer ? $referer : home_url('/contact/');
	wp_safe_redirect(add_query_arg('form_error', sanitize_key($code), $target));
	exit;
}

/**
 * Admin columns for enquiries.
 *
 * @param array<string, string> $columns Existing columns.
 * @return array<string, string>
 */
function sovassa_enquiry_columns($columns) {
	return array(
		'cb'            => $columns['cb'],
		'title'         => __('Enquiry', 'sovassa'),
		'enquiry_type'  => __('Type', 'sovassa'),
		'enquiry_email' => __('Email', 'sovassa'),
		'enquiry_from'  => __('Came from', 'sovassa'),
		'enquiry_alert' => __('Email alert', 'sovassa'),
		'date'          => __('Date', 'sovassa'),
	);
}
add_filter('manage_sovassa_enquiry_posts_columns', 'sovassa_enquiry_columns');

/**
 * Render a custom enquiry column.
 *
 * @param string $column Column key.
 * @param int    $post_id Post ID.
 */
function sovassa_enquiry_column($column, $post_id) {
	if ('enquiry_type' === $column) {
		echo esc_html((string) get_post_meta($post_id, '_sovassa_enquiry_type', true));
	}
	if ('enquiry_email' === $column) {
		echo esc_html((string) get_post_meta($post_id, '_sovassa_email', true));
	}
	if ('enquiry_from' === $column) {
		echo esc_html((string) get_post_meta($post_id, '_sovassa_page', true));
		$campaign = (string) get_post_meta($post_id, '_sovassa_campaign', true);
		if ('' !== $campaign) {
			echo '<br><small>' . esc_html($campaign) . '</small>';
		}
	}
	if ('enquiry_alert' === $column) {
		$state = (string) get_post_meta($post_id, '_sovassa_alert', true);
		$why   = array('trap' => 'filled a hidden field', 'fast' => 'sent within 3 seconds', 'many' => 'many in one hour');
		$kind  = (string) get_post_meta($post_id, '_sovassa_suspect', true);
		if ('sent' === $state) {
			echo 'Sent';
		} elseif ('failed' === $state) {
			$url = wp_nonce_url(admin_url('admin-post.php?action=sovassa_resend&enquiry=' . $post_id), 'sovassa_resend_' . $post_id);
			echo '<strong style="color:#b32d2e">Not sent</strong><br><small>' . esc_html((string) get_post_meta($post_id, '_sovassa_alert_error', true)) . '</small><br><a href="' . esc_url($url) . '">Send again</a>';
		} elseif (isset($why[$kind])) {
			echo 'None: possible spam<br><small>' . esc_html($why[$kind]) . '</small>';
		}
	}
}
add_action('manage_sovassa_enquiry_posts_custom_column', 'sovassa_enquiry_column', 10, 2);

/**
 * Send an alert again from the Enquiries list.
 */
function sovassa_resend_enquiry() {
	$post_id = isset($_GET['enquiry']) ? absint($_GET['enquiry']) : 0;
	check_admin_referer('sovassa_resend_' . $post_id);
	if ('sovassa_enquiry' !== get_post_type($post_id) || !current_user_can('edit_post', $post_id)) {
		wp_die(esc_html__('You cannot do that.', 'sovassa'), '', array('response' => 403));
	}
	sovassa_alert_enquiry($post_id);
	wp_safe_redirect(admin_url('edit.php?post_type=sovassa_enquiry'));
	exit;
}
add_action('admin_post_sovassa_resend', 'sovassa_resend_enquiry');

/**
 * Warn on every admin page while an enquiry is saved but its email never went out.
 */
function sovassa_enquiry_notice() {
	if (!current_user_can('edit_others_posts')) {
		return;
	}
	$failed = new WP_Query(
		array(
			'post_type'      => 'sovassa_enquiry',
			'post_status'    => 'publish',
			'posts_per_page' => 1,
			'fields'         => 'ids',
			'meta_key'       => '_sovassa_alert',
			'meta_value'     => 'failed',
		)
	);
	if (!$failed->found_posts) {
		return;
	}
	$count = (int) $failed->found_posts;
	echo '<div class="notice notice-error"><p><strong>' . esc_html(1 === $count ? '1 enquiry was saved, but its email alert was not sent.' : $count . ' enquiries were saved, but their email alerts were not sent.') . '</strong> <a href="' . esc_url(admin_url('edit.php?post_type=sovassa_enquiry')) . '">Read them in Enquiries</a>, then check the mail settings.</p></div>';
}
add_action('admin_notices', 'sovassa_enquiry_notice');

/**
 * Human copy for a form error code.
 *
 * @return string
 */
function sovassa_form_error_message() {
	if (!isset($_GET['form_error'])) {
		return '';
	}
	$code = sanitize_key(wp_unslash($_GET['form_error']));
	$messages = array(
		'invalid'   => 'We could not accept that form. Please send it again from this page.',
		'busy'      => 'We are getting too many messages right now. Please email or WhatsApp us instead.',
		'email'     => 'Enter a valid email address so we can reply.',
		'consent'   => 'Please confirm we can use your details to respond.',
		'name'      => 'Please add your name.',
		'message'   => 'Please add a short note about the project.',
		'objective' => 'Please describe what you want to achieve.',
		'save'      => 'We could not save that submission. Please try again.',
	);
	return isset($messages[$code]) ? $messages[$code] : 'Please check the form and try again.';
}
