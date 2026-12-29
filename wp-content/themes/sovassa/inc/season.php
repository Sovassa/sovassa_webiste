<?php
/**
 * The seasonal offer: its words, when it ends, and what the enquiry email says about it.
 *
 * @package Sovassa
 */

/**
 * The offer that is running now, or an empty array.
 *
 * To stop it early, make 'on' false. After 'ends' it goes away by itself, also on pages kept in a cache.
 *
 * @return array<string, mixed>
 */
function sovassa_season() {
	$offer = array(
		'on'       => true,
		'id'       => 'new-year-2027',
		'ends'     => '2027-01-31 23:59:59 Asia/Kolkata',
		'name'     => 'New Year offer',
		'title'    => 'Start 2027 with 27% off.',
		'text'     => 'That is 27% off every service, from websites and apps to AI and marketing.',
		'bundle'   => array(
			'take' => array(array('code', 'Website'), array('layers', 'Mobile app')),
			'get'  => array('megaphone', 'Social media, free for 2 months'),
			'text' => 'Plan my website and app together',
		),
		'added'    => 'Your New Year offer is added: 27% off. Take a website and a mobile app together, and social media is free for 2 months.',
		'chat'     => 'Yes. For the New Year, every service is 27% off. If you take a website and a mobile app together, we also run your social media free for 2 months.',
		'whatsapp' => 'Hello Sovassa Technologies, I would like the New Year offer: 27% off.',
		'email'    => 'New Year 2027: 27% off all services. Website and mobile app together: social media free for 2 months.',
	);
	$offer['until'] = (int) strtotime($offer['ends']);
	return $offer['on'] && time() <= $offer['until'] ? $offer : array();
}

/**
 * Address of the quote form with the offer added.
 *
 * @param bool $both Whether a website and an app are already chosen.
 * @return string
 */
function sovassa_season_url($both = false) {
	$offer = sovassa_season();
	return $offer ? add_query_arg(array_filter(array('offer' => $offer['id'], 'need' => $both ? 'both' : '')), home_url('/get-a-quote/')) : home_url('/get-a-quote/');
}
