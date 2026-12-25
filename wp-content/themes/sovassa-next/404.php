<?php
/**
 * Missing pages.
 *
 * @package SovassaNext
 */

get_header();
sovassa_next_hero(
	array(
		'title'         => 'That page is not on this site.',
		'intro'         => 'The address may have changed. Start from the homepage or the services list.',
		'primary_cta'   => array('label' => 'Go to the homepage', 'url' => 'home'),
		'secondary_cta' => array('label' => 'Back to services', 'url' => 'services'),
	),
	array('film' => 'solutions')
);
get_footer();
