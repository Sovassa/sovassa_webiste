<?php
/**
 * The free website check page. The check itself is in inc/check.php.
 *
 * @package Sovassa
 */

return array(
	'website-check' => array(
		'layout'           => 'check',
		'wp_title'         => 'Free Website Check',
		'nav_label'        => 'Free website check',
		'title'            => 'Free website check',
		'intro'            => 'Enter your website address. In under a minute, see what works on your homepage and what to fix first, in plain words.',
		'meta_title'       => 'Free Website Check: Speed, Phones, Google, Security | Sovassa',
		'meta_description' => 'Check your website for free. See in plain words how your homepage does on speed, phones, Google basics, and security, and what to fix first. No sign-up.',
		'looks_title'      => 'What we look at.',
		'looks'            => array(
			array('title' => 'Speed', 'text' => 'How soon your website answers, whether pages are sent compressed, and how many files they load.'),
			array('title' => 'Phones', 'text' => 'Whether the page is set up for small screens, and whether people can tap to call or message you.'),
			array('title' => 'Google', 'text' => 'Whether Google may show your page, and whether its title, description, headings, and pictures are in order.'),
			array('title' => 'Security', 'text' => 'Whether visitors always get a secure connection, and whether anything on the page breaks it.'),
		),
		'faq'              => array(
			array('q' => 'Is the website check really free?', 'a' => 'Yes. You do not sign up or leave an email address to see the result. If you want our help afterwards, you can send us the result.'),
			array('q' => 'Is it safe for my website?', 'a' => 'Yes. We open a few public addresses on your website, the way a visitor or Google does. We do not log in, change anything, or try to break in.'),
			array('q' => 'What does it not check?', 'a' => 'It reads your homepage once, so it cannot judge your design, your words, or your other pages. It measures how soon your website answers our server, not the full loading time on a phone. The security part covers the basics and is not a security audit.'),
			array('q' => 'Do you keep the address I check?', 'a' => 'The result is saved for one day so you can come back to it, and then it stops working. If you send it to us, it stays with your message.'),
			array('q' => 'Why could you not check my website?', 'a' => 'Some websites block automatic visits. That is often a sensible protection and not a fault. Send us the address and a person will look at it.'),
		),
	),
);
