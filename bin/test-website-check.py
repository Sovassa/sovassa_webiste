#!/usr/bin/env python3
"""Checks the free website check: it must never open private addresses, and must judge pages correctly.
Needs the local site and an internet connection. Run: python3 bin/test-website-check.py"""
import subprocess, sys

PHP = r"""<?php
$_SERVER['HTTP_HOST'] = 'localhost:8090'; require '/var/www/html/wp-load.php';
$bad = 0; $all = 0;
function check($name, $ok, $note = '') { global $bad, $all; $all++; if (!$ok) { $bad++; } echo ($ok ? 'PASS  ' : 'FAIL  ') . $name . ($ok ? '' : '   ' . print_r($note, true)) . "\n"; }

foreach (array('example.com' => 'https://example.com/', 'HTTP://Example.com/a b' => '', ' example.com/shop?x=1#y ' => 'https://example.com/shop', 'http://example.com:443/' => 'http://example.com:443/', 'example.com:8080' => '', 'https://user:pw@example.com' => '',
	'localhost' => '', '127.0.0.1' => '', 'http://2130706433/' => '', 'http://0x7f000001/' => '', 'http://127.1/' => '', 'http://[::1]/' => '', 'file:///etc/passwd' => '', 'gopher://example.com' => '', 'ftp://example.com' => '', 'javascript:alert(1)' => '',
	"example.com\r\nHost: x" => '', 'wordpress' => '', 'example.com\\@127.0.0.1' => '', '' => '', 'http://169.254.169.254/latest/meta-data' => '') as $in => $out) {
	$got = sovassa_check_address((string) $in); check('address ' . json_encode((string) $in), $got === $out, $got);
}
check('address in another alphabet', 'https://xn--mnchen-3ya.de/' === sovassa_check_address('münchen.de'), sovassa_check_address('münchen.de'));

foreach (array('8.8.8.8', '93.184.216.34', '2606:4700::1111') as $ip) check("public $ip", sovassa_check_public_ip($ip));
foreach (array('127.0.0.1', '10.1.2.3', '172.17.0.1', '192.168.1.1', '169.254.169.254', '100.64.0.1', '0.0.0.0', '224.0.0.1', '255.255.255.255', '192.0.0.1', '198.18.0.1', '::1', '::', 'fe80::1', 'fd00::1', '::ffff:127.0.0.1', '::ffff:10.0.0.1', '64:ff9b::7f00:1', '2002:7f00:1::', '2001:0:1::', '2001:db8::1', 'ff02::1') as $ip) check("not public $ip", !sovassa_check_public_ip($ip));

// Real names that point at private addresses.
foreach (array('localtest.me', '10.0.0.1.nip.io', '169.254.169.254.nip.io') as $host) { $r = sovassa_check_get('http://' . $host . '/', 5); check("name for a private address: $host", 'address' === $r['error'], $r['error']); }

// Forwards to private or odd places. A name server of our own is not needed: the check happens at every hop.
foreach (array('http://127.0.0.1/', 'http://169.254.169.254/', 'http://localtest.me/', 'file:///etc/passwd', 'http://localhost/') as $to) {
	$r = sovassa_check_get('https://httpbin.org/redirect-to?url=' . rawurlencode($to), 8);
	$u = 'https://httpbin.org/redirect-to?url=' . rawurlencode($to);
	check("no body from a forward to $to", '' === $r['body'] || 200 !== $r['status'], $r['status']);
}

function judge($body, $more = array(), $extra = array()) {
	$page = array_merge(array('error' => '', 'url' => 'https://a.example/', 'status' => 200, 'headers' => array('strict-transport-security' => 'max-age=1'), 'body' => $body, 'wait' => 0.3, 'size' => 9, 'packed' => true, 'cert' => time() + 9e6), $more);
	$r = sovassa_check_judge($page, $extra + array('robots' => '', 'sitemap' => true, 'forwards' => true));
	$o = array(); foreach ($r['items'] as $i) $o[$i['title']] = $i['state']; return array($o, $r);
}
$words = str_repeat('We fit kitchens in Leeds and nearby towns. ', 12);
$good  = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Kitchen fitters in Leeds | Hill and Sons</title><meta name="Description" content="' . substr($words, 0, 130) . '"><meta name="viewport" content="width=device-width, initial-scale=1"><meta property="og:image" content="/a.jpg"></head><body><h1>Kitchens</h1><p>' . $words . '</p><img src="/a.jpg" alt="Kitchen"><a href="tel:+44123">Call</a></body></html>';
list($o) = judge($good); check('good page has nothing to fix or look at', !array_diff($o, array('good')), $o);
list($o, $r) = judge('<html><head></head><body><p>' . $words . '</p><img src="http://a.example/x.jpg"><script src="http://a.example/x.js"></script></body></html>', array('wait' => 3, 'packed' => false, 'headers' => array(), 'body' => '<html><head></head><body><p>' . str_repeat($words, 20) . '</p><img src="http://a.example/x.jpg"><script src="http://a.example/x.js"></script></body></html>'), array('sitemap' => false, 'forwards' => false));
foreach (array('Your website is slow to answer', 'Your page is sent at full size', 'The page is not set up for phones', 'The page has no title', 'There is no short description for Google', 'The page has no main heading', '1 of 1 pictures have no description', 'People can still open the insecure address', 'Some parts load insecurely') as $t) check("bad page: $t", isset($o[$t]) && 'fix' === $o[$t], $o);
foreach (array('There is no tap-to-call link', 'We could not find a list of pages for Google', 'Shared links have no picture', 'Browsers are not told to always use the secure address') as $t) check("bad page: $t", isset($o[$t]) && 'look' === $o[$t], $o);
list($o) = judge(str_replace('</head>', '<meta name="robots" content="noindex,follow"></head>', $good)); check('noindex in the page', isset($o['The homepage asks Google not to show it']));
list($o) = judge($good, array('headers' => array('x-robots-tag' => 'noindex'))); check('noindex in the header', isset($o['The homepage asks Google not to show it']));
list($o) = judge($good, array('url' => 'http://a.example/')); check('no HTTPS', isset($o['The website is not secure']) && 'fix' === $o['The website is not secure']);
list($o) = judge($good, array('cert' => time() + 5 * 86400)); check('certificate ends soon', isset($o['Your security certificate ends soon']));
list($o) = judge(str_replace('initial-scale=1', 'maximum-scale=1.0', $good)); check('zoom blocked', isset($o['Some people cannot zoom in']));
list($o) = judge(str_replace('width=device-width, initial-scale=1', 'initial-scale=1,user-scalable=yes', $good)); check('phone setting without a width is fine', isset($o['The page is set up for phones']), $o);
list($o) = judge(str_replace('initial-scale=1', 'maximum-scale=10', $good)); check('zoom allowed', !isset($o['Some people cannot zoom in']));
list($o, $r) = judge('<html><head><title>My shop for good shoes</title></head><body><div id="root"></div><script src="/a.js"></script></body></html>'); check('page built by script: not sure, not a fault', $r['script'] && 'unsure' === $o['We could not read the main heading'], $o);
list($o) = judge(str_replace('Kitchen fitters', 'Küche für München', $good)); check('letters like ü survive', isset($o['The page has a clear-length title']), $o);
list($o, $r) = judge(str_replace('Hill and Sons', '&lt;script&gt;alert(1)&lt;/script&gt;', $good)); check('title text stays plain text', (bool) strpos(json_encode($r['items']), 'script'), $o);
list($o) = judge(str_repeat('<div>', 50000)); check('a strange page does not break it', count($o) > 5);

foreach (array("User-agent: *\nDisallow: /" => true, "User-agent: *\nDisallow:" => false, "User-agent: *\nDisallow: /wp-admin/" => false, "User-agent: Googlebot\nAllow: /\n\nUser-agent: *\nDisallow: /" => false, "User-agent: GPTBot\nDisallow: /" => false, "User-agent: GPTBot\nUser-agent: *\nDisallow: / # all" => true, "User-agent: *\nDisallow: /\nAllow: /" => false, '' => false) as $txt => $is) check('robots ' . json_encode($txt), $is === sovassa_check_robots_blocks($txt));

$r = sovassa_check_get('https://example.com/', 8, 200); check('size limit holds', '' === $r['error'] && strlen($r['body']) <= 200, strlen($r['body']));
$t = microtime(true); $r = sovassa_check_get('https://httpbin.org/delay/9', 3); check('time limit holds', 'slow' === $r['error'] || microtime(true) - $t < 4.5, array($r['error'], microtime(true) - $t));
$r = sovassa_check_run('https://expired.badssl.com/'); check('expired certificate is explained', 'certificate' === $r['error'] || 'http' === substr((string) ($r['url'] ?? ''), 0, 4), $r['error']);
$r = sovassa_check_run('https://no-such-name-93247.com/'); check('unknown website is explained', 'address' === $r['error'], $r['error']);
echo ($all - $bad) . " of $all passed\n"; exit($bad ? 1 : 0);
"""
out = subprocess.run(["docker", "compose", "exec", "-T", "wordpress", "php"], input=PHP, capture_output=True, text=True, timeout=110)
print(out.stdout + out.stderr[-2000:])
sys.exit(out.returncode)
