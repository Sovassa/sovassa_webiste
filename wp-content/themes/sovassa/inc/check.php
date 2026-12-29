<?php
/**
 * Free website check: opens one public homepage from this server and explains what it found.
 *
 * Strangers choose the address, so every request goes through sovassa_check_get(): public web
 * addresses only, checked again at each forward, with limits on time, size, and number of checks.
 *
 * @package Sovassa
 */

/**
 * Turn what a visitor typed into a web address, or an empty string.
 *
 * @param string $typed For example "example.com" or "https://example.com/shop?x=1".
 * @return string Address of the page, without query or fragment.
 */
function sovassa_check_address($typed) {
	$typed = trim((string) $typed);
	if ('' === $typed || strlen($typed) > 300 || preg_match('/[\s\\\\\x00-\x1f\x7f]/', $typed)) {
		return '';
	}
	if (!preg_match('#^[a-z][a-z0-9+.\-]*://#i', $typed)) {
		$typed = 'https://' . $typed;
	}
	$parts = wp_parse_url($typed);
	if (!is_array($parts) || empty($parts['host']) || isset($parts['user']) || isset($parts['pass']) || !in_array(strtolower($parts['scheme']), array('http', 'https'), true)) {
		return '';
	}
	$host = strtolower(rtrim($parts['host'], '.'));
	if (preg_match('/[^\x20-\x7e]/', $host)) {
		$host = function_exists('idn_to_ascii') ? (string) idn_to_ascii($host, IDNA_DEFAULT, INTL_IDNA_VARIANT_UTS46) : '';
	}
	// A real domain name only. Numbers, "localhost", and names without a dot are refused.
	if (strlen($host) > 253 || !preg_match('/^([a-z0-9]([a-z0-9\-]{0,61}[a-z0-9])?\.)+(xn--[a-z0-9\-]+|[a-z]{2,63})$/', $host)) {
		return '';
	}
	if (isset($parts['port']) && !in_array((int) $parts['port'], array(80, 443), true)) {
		return '';
	}
	$port = isset($parts['port']) && (int) $parts['port'] !== ('https' === strtolower($parts['scheme']) ? 443 : 80) ? ':' . (int) $parts['port'] : '';
	$path = isset($parts['path']) ? preg_replace_callback('/[^\x21-\x7e]/', static function ($m) { return rawurlencode($m[0]); }, $parts['path']) : '/';
	return strtolower($parts['scheme']) . '://' . $host . $port . $path;
}

/**
 * Whether an IP address belongs to the public internet.
 *
 * @param string $ip Address.
 * @return bool
 */
function sovassa_check_public_ip($ip) {
	if (!filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE)) {
		return false;
	}
	$bytes = inet_pton($ip);
	if (4 === strlen($bytes)) {
		$n = ip2long($ip);
		// Shared, protocol, documentation, relay, test, and multicast ranges that PHP lets through.
		foreach (array('0.0.0.0/8', '100.64.0.0/10', '127.0.0.0/8', '169.254.0.0/16', '192.0.0.0/24', '192.0.2.0/24', '192.88.99.0/24', '198.18.0.0/15', '198.51.100.0/24', '203.0.113.0/24', '224.0.0.0/3') as $range) {
			list($start, $bits) = explode('/', $range);
			$mask = (-1 << (32 - (int) $bits)) & 0xffffffff;
			if (($n & $mask) === (ip2long($start) & $mask)) {
				return false;
			}
		}
		return true;
	}
	// Only ordinary public IPv6 (2000::/3), without the kinds that can wrap another address.
	return 0x20 === (ord($bytes[0]) & 0xe0) && "\x20\x02" !== substr($bytes, 0, 2) && "\x20\x01\x00\x00" !== substr($bytes, 0, 4) && "\x20\x01\x0d\xb8" !== substr($bytes, 0, 4);
}

/**
 * One public IP for a host, or an empty string when any of its addresses is not public.
 *
 * @param string $host Domain name.
 * @return string
 */
function sovassa_check_ip($host) {
	$four = gethostbynamel($host);
	$four = is_array($four) ? $four : array();
	$six  = array();
	if (!$four) {
		$records = @dns_get_record($host, DNS_AAAA); // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged -- an unknown name only warns.
		$six     = is_array($records) ? array_column($records, 'ipv6') : array();
	}
	$all = array_merge($four, $six);
	foreach ($all as $ip) {
		if (!sovassa_check_public_ip($ip)) {
			return '';
		}
	}
	return $all ? $all[0] : '';
}

/**
 * Fetch one public page, following up to five forwards.
 *
 * @param string $url     Address from sovassa_check_address().
 * @param int    $seconds Longest wait for the whole fetch.
 * @param int    $bytes   Longest body to read.
 * @param bool   $follow  Whether to follow forwards.
 * @return array<string, mixed> error ('' when it worked), url, status, headers, body, wait, size, packed, cert.
 */
function sovassa_check_get($url, $seconds = 10, $bytes = 2000000, $follow = true) {
	$until = microtime(true) + $seconds;
	$fail  = static function ($why) use (&$url) {
		return array('error' => $why, 'url' => $url, 'status' => 0, 'headers' => array(), 'body' => '', 'wait' => 0.0, 'size' => 0, 'packed' => false, 'cert' => 0);
	};
	for ($hop = 0; $hop <= 5; $hop++) {
		$url = sovassa_check_address(strtok($url, '#'));
		if ('' === $url) {
			return $fail('address');
		}
		$host = (string) wp_parse_url($url, PHP_URL_HOST);
		$ip   = sovassa_check_ip($host);
		if ('' === $ip) {
			return $fail('address');
		}
		$left = $until - microtime(true);
		if ($left < 0.5) {
			return $fail('slow');
		}
		$headers = array();
		$body    = '';
		$pin     = false === strpos($ip, ':') ? $ip : '[' . $ip . ']';
		$curl    = curl_init($url);
		curl_setopt_array(
			$curl,
			array(
				// The address just checked is the one used, so the name cannot change in between.
				CURLOPT_RESOLVE           => array($host . ':80:' . $pin, $host . ':443:' . $pin),
				CURLOPT_PROXY             => '',
				CURLOPT_PROTOCOLS         => CURLPROTO_HTTP | CURLPROTO_HTTPS,
				CURLOPT_FOLLOWLOCATION    => false,
				CURLOPT_CONNECTTIMEOUT_MS => (int) min(5000, $left * 1000),
				CURLOPT_TIMEOUT_MS        => (int) ($left * 1000),
				CURLOPT_NOSIGNAL          => true,
				CURLOPT_ENCODING          => '',
				CURLOPT_CERTINFO          => true,
				CURLOPT_USERAGENT         => 'Mozilla/5.0 (compatible; SovassaWebsiteCheck/1.0; +https://sovassa.com/website-check/)',
				CURLOPT_HTTPHEADER        => array('Accept: text/html,application/xhtml+xml,*/*;q=0.8', 'Accept-Language: en'),
				CURLOPT_HEADERFUNCTION    => static function ($curl, $line) use (&$headers) {
					if (0 === stripos($line, 'HTTP/')) {
						$headers = array();
					} elseif (strpos($line, ':') && count($headers) < 100) {
						list($name, $value)                 = explode(':', $line, 2);
						$headers[strtolower(trim($name))] = trim($value);
					}
					return strlen($line);
				},
				CURLOPT_WRITEFUNCTION     => static function ($curl, $part) use (&$body, $bytes) {
					$body .= substr($part, 0, max(0, $bytes - strlen($body)));
					return strlen($body) >= $bytes ? -1 : strlen($part);
				},
			)
		);
		curl_exec($curl);
		$code   = curl_errno($curl);
		$status = (int) curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
		$wait   = (float) curl_getinfo($curl, CURLINFO_STARTTRANSFER_TIME);
		$size   = (int) curl_getinfo($curl, CURLINFO_SIZE_DOWNLOAD_T);
		$certs  = curl_getinfo($curl, CURLINFO_CERTINFO);
		curl_close($curl);
		if ($code && !(CURLE_WRITE_ERROR === $code && strlen($body) >= $bytes)) {
			if (in_array($code, array(35, 51, 58, 60, 77), true)) {
				return $fail('certificate');
			}
			return $fail(CURLE_OPERATION_TIMEOUTED === $code ? 'slow' : 'closed');
		}
		if ($follow && $status >= 300 && $status < 400 && !empty($headers['location'])) {
			$url = WP_Http::make_absolute_url($headers['location'], $url);
			continue;
		}
		$expires = !empty($certs[0]['Expire date']) ? (int) strtotime($certs[0]['Expire date']) : 0;
		return array('error' => '', 'url' => $url, 'status' => $status, 'headers' => $headers, 'body' => $body, 'wait' => $wait, 'size' => $size, 'packed' => !empty($headers['content-encoding']), 'cert' => $expires);
	}
	return $fail('loop');
}

/**
 * Whether robots.txt keeps Google away from the homepage.
 *
 * @param string $robots File text.
 * @return bool
 */
function sovassa_check_robots_blocks($robots) {
	$agents = array();
	$rules  = array();
	$open   = false;
	foreach (preg_split('/\R/', substr($robots, 0, 100000)) as $line) {
		$line = trim(preg_replace('/#.*/', '', $line));
		if (!preg_match('/^(user-agent|allow|disallow)\s*:\s*(.*)$/i', $line, $m)) {
			continue;
		}
		if ('user-agent' === strtolower($m[1])) {
			$agents = $open ? array_merge($agents, array(strtolower($m[2]))) : array(strtolower($m[2]));
			$open   = true;
			foreach ($agents as $agent) {
				$rules += array($agent => array());
			}
			continue;
		}
		$open = false;
		foreach ($agents as $agent) {
			$rules[$agent][] = array(strtolower($m[1]), trim($m[2]));
		}
	}
	$mine    = isset($rules['googlebot']) ? $rules['googlebot'] : (isset($rules['*']) ? $rules['*'] : array());
	$blocked = false;
	foreach ($mine as $rule) {
		if (in_array($rule[1], array('/', '/*', '*'), true)) {
			if ('allow' === $rule[0]) {
				return false;
			}
			$blocked = true;
		} elseif ('allow' === $rule[0] && '/$' === $rule[1]) {
			return false;
		}
	}
	return $blocked;
}

/**
 * Judge a homepage. No network here, so it can be tested with plain text.
 *
 * @param array<string, mixed> $page  Result of sovassa_check_get().
 * @param array<string, mixed> $extra robots (text), sitemap (bool or null), forwards (bool or null).
 * @return array<string, mixed> items, grouped, and whether the page is mostly built by script.
 */
function sovassa_check_judge($page, $extra) {
	$html = $page['body'];
	$dom  = new DOMDocument();
	$old  = libxml_use_internal_errors(true);
	if (!preg_match('/<meta[^>]+charset/i', substr($html, 0, 4000))) {
		$html = '<?xml encoding="UTF-8">' . $html;
	}
	$dom->loadHTML($html, LIBXML_NONET | LIBXML_NOERROR | LIBXML_NOWARNING);
	libxml_clear_errors();
	libxml_use_internal_errors($old);
	$find  = new DOMXPath($dom);
	$count = static function ($query) use ($find) { return $find->query($query)->length; };
	$lower = static function ($what) { return 'translate(' . $what . ',"ABCDEFGHIJKLMNOPQRSTUVWXYZ","abcdefghijklmnopqrstuvwxyz")'; };
	$meta  = static function ($name) use ($find, $lower) {
		$node = $find->query('//meta[' . $lower('@name') . '="' . $name . '" or ' . $lower('@property') . '="' . $name . '"]/@content')->item(0);
		return $node ? trim(preg_replace('/\s+/u', ' ', $node->nodeValue)) : '';
	};

	$words = '';
	foreach ($find->query('//body//text()[not(ancestor::script or ancestor::style or ancestor::noscript or ancestor::template)]') as $node) {
		$words .= ' ' . $node->nodeValue;
	}
	$words  = trim(preg_replace('/\s+/u', ' ', $words));
	$script = $count('//script') > 0 && mb_strlen($words) < 200;

	$items = array();
	$add   = static function ($group, $state, $title, $text) use (&$items) {
		$items[] = array('group' => $group, 'state' => $state, 'title' => $title, 'text' => $text);
	};

	// Speed.
	$wait = round($page['wait'], 1);
	$said = 'Our server waited ' . number_format($wait, 1) . ' seconds for the first answer.';
	if ($wait <= 0.8) {
		$add('speed', 'good', 'Your website answers quickly', $said);
	} else {
		$add('speed', $wait > 1.8 ? 'fix' : 'look', $wait > 1.8 ? 'Your website is slow to answer' : 'Your website could answer sooner', $said . ' Under 0.8 is good. Better hosting or saving ready-made copies of pages (caching) usually helps.');
	}
	if ($page['packed']) {
		$add('speed', 'good', 'Your page is sent compressed', 'It is squeezed before sending, so it arrives faster.');
	} elseif (strlen($page['body']) > 5000) {
		$add('speed', 'fix', 'Your page is sent at full size', 'Your host can turn on compression (gzip or Brotli). It is a small setting that makes pages arrive faster.');
	}
	$files = $count('//script[@src]') + $count('//link[contains(' . $lower('@rel') . ',"stylesheet")]');
	if ($files <= 25) {
		$add('speed', 'good', 'The page does not load too many files', 'We counted ' . $files . ' script and style ' . (1 === $files ? 'file' : 'files') . '.');
	} else {
		$add('speed', $files > 50 ? 'fix' : 'look', 'The page loads many files', 'We counted ' . $files . ' script and style files. Each one can slow a phone down. Remove plugins and tools you no longer use.');
	}

	// Phones.
	$view = strtolower($meta('viewport'));
	if (!preg_match('/width|initial-scale/', $view)) {
		$add('phone', 'fix', 'The page is not set up for phones', 'Phones may show a tiny copy of the desktop page. The design needs a phone version and a "viewport" setting.');
	} else {
		$add('phone', 'good', 'The page is set up for phones', 'It tells phones to fit the page to their own screen.');
		if (preg_match('/user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0*)?\s*(,|;|$)/', $view)) {
			$add('phone', 'look', 'Some people cannot zoom in', 'The page asks phones to block zooming. People who need larger text will struggle. Removing that setting is quick.');
		}
	}
	$tap = $count('//a[starts-with(' . $lower('@href') . ',"tel:") or contains(' . $lower('@href') . ',"wa.me/") or contains(' . $lower('@href') . ',"api.whatsapp.com")]');
	if ($tap) {
		$add('phone', 'good', 'People can tap to call or message you', 'We found a phone or WhatsApp link on the homepage.');
	} else {
		$add('phone', $script ? 'unsure' : 'look', $script ? 'We could not see a tap-to-call link' : 'There is no tap-to-call link', 'If customers call you, add a phone or WhatsApp link they can tap.');
	}

	// Google.
	$robots = $meta('robots') . ',' . $meta('googlebot') . ',' . (isset($page['headers']['x-robots-tag']) ? $page['headers']['x-robots-tag'] : '');
	if (preg_match('/\b(noindex|none)\b/i', $robots)) {
		$add('google', 'fix', 'The homepage asks Google not to show it', 'It carries a "noindex" setting. If you want to be found, remove it first. Nothing else here matters as much.');
	} elseif (sovassa_check_robots_blocks($extra['robots'])) {
		$add('google', 'fix', 'Google is told not to read your website', 'Your robots.txt file blocks it. If you want to be found, change that first.');
	} else {
		$add('google', 'good', 'Google is allowed to show the homepage', 'We found nothing that blocks it.');
	}
	$node  = $find->query('//head//title')->item(0);
	$node  = $node ? $node : $find->query('//title[not(ancestor::svg)]')->item(0);
	$title = $node ? trim(preg_replace('/\s+/u', ' ', $node->textContent)) : '';
	$long  = mb_strlen($title);
	if ('' === $title) {
		$add('google', 'fix', 'The page has no title', 'The title is the blue line people click in Google. Say what you do and where, in under 60 letters.');
	} elseif ($long < 15 || $long > 70) {
		$add('google', 'look', $long < 15 ? 'The page title is very short' : 'The page title is too long', 'It reads: "' . mb_strimwidth($title, 0, 90, '...') . '". Aim for 30 to 60 letters that say what you do.');
	} else {
		$add('google', 'good', 'The page has a clear-length title', 'It reads: "' . $title . '".');
	}
	$about = $meta('description');
	if ('' === $about) {
		$add('google', 'fix', 'There is no short description for Google', 'Google then picks its own text from the page. Write one or two sentences that make people want to click.');
	} elseif (mb_strlen($about) < 50 || mb_strlen($about) > 170) {
		$add('google', 'look', mb_strlen($about) < 50 ? 'The description for Google is very short' : 'The description for Google is too long', 'It has ' . mb_strlen($about) . ' letters. About 120 to 160 usually fits.');
	} else {
		$add('google', 'good', 'The page has a description for Google', 'Its length is right.');
	}
	$heads = $count('//h1');
	if (1 === $heads) {
		$add('google', 'good', 'The page has one main heading', 'It tells people and Google what the page is about.');
	} elseif ($script) {
		$add('google', 'unsure', 'We could not read the main heading', 'The page is built in the browser by script, and our check does not run scripts.');
	} else {
		$add('google', 0 === $heads ? 'fix' : 'look', 0 === $heads ? 'The page has no main heading' : 'The page has ' . $heads . ' main headings', 'Use one main heading (H1) that says what you do.');
	}
	$pictures = $count('//img');
	$bare     = $count('//img[not(@alt)]');
	if ($bare) {
		$add('google', $bare * 2 > $pictures ? 'fix' : 'look', $bare . ' of ' . $pictures . ' pictures have no description', 'Add a short text to each one (alt text). It helps blind visitors and Google Images.');
	} elseif ($pictures) {
		$add('google', 'good', 'Pictures have descriptions', 'Every picture we found has its alt text set.');
	}
	if (null !== $extra['sitemap']) {
		$add('google', $extra['sitemap'] ? 'good' : 'look', $extra['sitemap'] ? 'You have a list of pages for Google' : 'We could not find a list of pages for Google', $extra['sitemap'] ? 'We found your sitemap.' : 'A sitemap helps Google find every page. Most website tools can make one for you.');
	}
	if ('' === $meta('og:image')) {
		$add('google', 'look', 'Shared links have no picture', 'When someone shares your website on WhatsApp or Facebook, no picture is set. Add one (og:image).');
	} else {
		$add('google', 'good', 'Shared links have a picture', 'WhatsApp and Facebook can show one with your link.');
	}

	// Security.
	if ('https' !== wp_parse_url($page['url'], PHP_URL_SCHEME)) {
		$add('safety', 'fix', 'The website is not secure', 'Browsers show "Not secure" beside your address. Most hosts include a free certificate (HTTPS).');
	} else {
		$days = $page['cert'] ? (int) floor(($page['cert'] - time()) / DAY_IN_SECONDS) : null;
		if (null !== $days && $days < 14) {
			$add('safety', 'look', 'Your security certificate ends soon', 'It ends in ' . max(0, $days) . ' days. Check that your host renews it automatically, or browsers will warn visitors away.');
		} else {
			$add('safety', 'good', 'The connection is secure', 'Your website opens over HTTPS with a valid certificate.');
		}
		if (null !== $extra['forwards']) {
			$add('safety', $extra['forwards'] ? 'good' : 'fix', $extra['forwards'] ? 'The old address moves people to the secure one' : 'People can still open the insecure address', $extra['forwards'] ? 'http:// forwards to https://.' : 'Opening http:// does not move visitors to https://. Your host can turn that on.');
		}
		$mixed = $count('//script[starts-with(' . $lower('@src') . ',"http://")] | //img[starts-with(' . $lower('@src') . ',"http://")] | //iframe[starts-with(' . $lower('@src') . ',"http://")] | //link[contains(' . $lower('@rel') . ',"stylesheet") and starts-with(' . $lower('@href') . ',"http://")]');
		if ($mixed) {
			$add('safety', 'fix', 'Some parts load insecurely', $mixed . (1 === $mixed ? ' file uses' : ' files use') . ' an http:// address. Browsers may block them or show a warning.');
		} else {
			$add('safety', 'good', 'Every part we saw loads securely', 'No file uses an insecure http:// address.');
		}
		if (empty($page['headers']['strict-transport-security'])) {
			$add('safety', 'look', 'Browsers are not told to always use the secure address', 'A setting called HSTS does this. Your developer can add it in one line.');
		} else {
			$add('safety', 'good', 'Browsers are told to always use the secure address', 'The HSTS setting is on.');
		}
	}

	return array('items' => $items, 'script' => $script);
}

/**
 * Check one website.
 *
 * @param string $url Address from sovassa_check_address().
 * @return array<string, mixed> error, or host, url, when, items, and script.
 */
function sovassa_check_run($url) {
	$host = (string) wp_parse_url($url, PHP_URL_HOST);
	$page = sovassa_check_get($url, 12);
	// Someone who typed only a name may have a website without HTTPS.
	if (in_array($page['error'], array('closed', 'certificate'), true) && 0 === strpos($url, 'https://')) {
		$plain = sovassa_check_get('http://' . substr($url, 8), 8);
		if ('' === $plain['error']) {
			$page = $plain;
		}
	}
	if ('' !== $page['error']) {
		return array('error' => $page['error']);
	}
	if ($page['status'] >= 400) {
		return array('error' => in_array($page['status'], array(401, 403, 406, 429, 503), true) ? 'refused' : 'missing');
	}
	$type = isset($page['headers']['content-type']) ? $page['headers']['content-type'] : '';
	if (('' !== $type && false === stripos($type, 'html')) || '' === trim($page['body'])) {
		return array('error' => 'page');
	}
	// "Just a moment" pages of bot protection are not the website.
	if (!empty($page['headers']['cf-mitigated']) || preg_match('/<title>\s*(Just a moment|Attention Required|Access denied)/i', $page['body'])) {
		return array('error' => 'refused');
	}

	$parts  = wp_parse_url($page['url']);
	$root   = $parts['scheme'] . '://' . $parts['host'];
	$robots = sovassa_check_get($root . '/robots.txt', 4, 200000);
	$text   = '' === $robots['error'] && 200 === $robots['status'] && false === stripos($robots['body'], '<html') ? $robots['body'] : '';
	$map    = (bool) preg_match('/^\s*sitemap\s*:\s*\S+/mi', $text);
	foreach ($map ? array() : array('/sitemap.xml', '/sitemap_index.xml') as $path) {
		$try = sovassa_check_get($root . $path, 4, 20000);
		if ('' === $try['error'] && 200 === $try['status'] && preg_match('/<(urlset|sitemapindex)\b/i', $try['body'])) {
			$map = true;
			break;
		}
		$map = '' === $try['error'] || $map ? $map : null;
	}
	$forwards = null;
	if ('https' === $parts['scheme']) {
		$plain    = sovassa_check_get('http://' . $parts['host'] . '/', 5, 20000);
		$forwards = '' === $plain['error'] ? 0 === strpos($plain['url'], 'https://') : null;
	}

	$found = sovassa_check_judge($page, array('robots' => $text, 'sitemap' => $map, 'forwards' => $forwards));
	return array(
		'error'  => '',
		'host'   => preg_replace('/^www\./', '', $host),
		'url'    => $page['url'],
		'when'   => time(),
		'items'  => $found['items'],
		'script' => $found['script'],
	);
}

/**
 * Plain words for a check that did not work.
 *
 * @param string $code Error code.
 * @return string
 */
function sovassa_check_error($code) {
	$messages = array(
		'address'     => 'We could not find that website. Check the spelling, for example yourcompany.com.',
		'slow'        => 'That website took too long to answer us. It may be busy. Please try again in a few minutes.',
		'closed'      => 'We could not connect to that website. Check that it opens in your browser, then try again.',
		'certificate' => 'That website has a problem with its security certificate, so browsers may warn visitors away. Ask your host to renew it, or ask us for help.',
		'refused'     => 'That website blocks automatic checks like this one, so we cannot judge it from here. We can still look at it by hand.',
		'missing'     => 'That address opened an error page. Try your homepage address instead.',
		'page'        => 'That address did not open a normal web page. Try your homepage address instead.',
		'loop'        => 'That website keeps forwarding from one address to another. This is a real problem to fix, and we can help.',
		'many'        => 'You have checked several websites already. Please try again in an hour, or ask us to look at yours.',
		'busy'        => 'Many people are checking websites right now. Please try again in a minute.',
		'old'         => 'That result is no longer saved. Run the check again to see a fresh one.',
		'invalid'     => 'We could not accept that. Please run the check from this page.',
	);
	return isset($messages[$code]) ? $messages[$code] : $messages['closed'];
}

/**
 * A saved result, or null.
 *
 * @param string $key Result key.
 * @return array<string, mixed>|null
 */
function sovassa_check_saved($key) {
	$saved = preg_match('/^[a-f0-9]{32}$/', $key) ? get_transient('sovassa_check_' . $key) : false;
	return is_array($saved) && isset($saved['items']) ? $saved : null;
}

/**
 * The result in the current address, or null.
 *
 * @return array<string, mixed>|null
 */
function sovassa_check_current() {
	$key   = isset($_GET['result']) && is_string($_GET['result']) ? sanitize_key(wp_unslash($_GET['result'])) : '';
	$saved = sovassa_check_saved($key);
	return $saved ? $saved + array('key' => $key) : null;
}

/**
 * Lines about a check for an enquiry email.
 *
 * @param string $key Result key.
 * @return array<int, string>
 */
function sovassa_check_lines($key) {
	$saved = sovassa_check_saved($key);
	if (!$saved) {
		return array();
	}
	$lines = array('Website check of ' . $saved['url'] . ':');
	foreach (array('fix' => 'To fix', 'look' => 'Worth a look') as $state => $label) {
		foreach ($saved['items'] as $item) {
			if ($state === $item['state']) {
				$lines[] = '- ' . $label . ': ' . $item['title'];
			}
		}
	}
	return count($lines) > 1 ? $lines : array_merge($lines, array('- Nothing to fix found'));
}

/**
 * Handle the check form, then open the result page.
 */
function sovassa_handle_check() {
	$finish = static function ($code, $key = '') {
		nocache_headers();
		wp_safe_redirect('' === $code ? add_query_arg('result', $key, home_url('/website-check/')) . '#check' : add_query_arg('check_error', $code, home_url('/website-check/')));
		exit;
	};
	if ('POST' !== (isset($_SERVER['REQUEST_METHOD']) ? $_SERVER['REQUEST_METHOD'] : '') || !sovassa_enquiry_is_ours()) {
		$finish('invalid');
	}
	$url = isset($_POST['address']) && is_string($_POST['address']) ? sovassa_check_address(wp_unslash($_POST['address'])) : '';
	if ('' === $url || !empty($_POST['sovassa_company_website']) || !function_exists('curl_init')) {
		$finish('' === $url ? 'address' : 'closed');
	}

	// The same website is not opened again for ten minutes, whoever asks.
	$recent = 'sovassa_checked_' . md5($url);
	$known  = (string) get_transient($recent);
	if (sovassa_check_saved($known)) {
		$finish('', $known);
	}
	$visitor = '';
	foreach (array('REMOTE_ADDR', 'HTTP_X_FORWARDED_FOR') as $header) {
		$visitor .= '|' . (isset($_SERVER[$header]) ? (string) wp_unslash($_SERVER[$header]) : '');
	}
	if (sovassa_enquiry_count('check' . $visitor, HOUR_IN_SECONDS) > 10) {
		$finish('many');
	}
	// Hidden behind made-up visitor addresses, one website could still be asked for again and again.
	if (sovassa_enquiry_count('checks' . gmdate('YmdH'), HOUR_IN_SECONDS) > 150 || sovassa_enquiry_count('check-host' . wp_parse_url($url, PHP_URL_HOST), HOUR_IN_SECONDS) > 12) {
		$finish('busy');
	}

	// Three at a time, so checks never use up the server. The database frees the place if a check breaks.
	global $wpdb;
	$place = '';
	for ($n = 1; $n <= 3 && '' === $place; $n++) {
		$name  = $wpdb->prefix . 'sovassa_check_' . $n;
		$place = '1' === (string) $wpdb->get_var($wpdb->prepare('SELECT GET_LOCK(%s, 0)', $name)) ? $name : '';
	}
	if ('' === $place) {
		$finish('busy');
	}
	$result = sovassa_check_run($url);
	$wpdb->get_var($wpdb->prepare('SELECT RELEASE_LOCK(%s)', $place));
	if ('' !== $result['error']) {
		$finish($result['error']);
	}
	$key = bin2hex(random_bytes(16));
	set_transient('sovassa_check_' . $key, $result, DAY_IN_SECONDS);
	set_transient($recent, $key, 10 * MINUTE_IN_SECONDS);
	$finish('', $key);
}
add_action('admin_post_nopriv_sovassa_check', 'sovassa_handle_check');
add_action('admin_post_sovassa_check', 'sovassa_handle_check');

/**
 * A result page belongs to one visitor: never cached, never in Google.
 */
function sovassa_check_private_result() {
	if (is_page('website-check') && (isset($_GET['result']) || isset($_GET['check_error']))) {
		nocache_headers();
		// A header, because an SEO plugin may print the page's robots tag instead of the theme.
		header('X-Robots-Tag: noindex, follow');
		do_action('litespeed_control_set_nocache', 'website check result');
	}
}
add_action('template_redirect', 'sovassa_check_private_result');
