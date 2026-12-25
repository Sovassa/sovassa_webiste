<?php
/**
 * Homepage layout. Copy: inc/home.php. Facts and links: the parent's inc/content/company.php.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$copy     = require get_stylesheet_directory() . '/inc/home.php';
$sections = array('hero', 'proof', 'services', 'cases', 'ai', 'why', 'process', 'promises', 'industries', 'models', 'founders', 'insights', 'faq', 'contact');
foreach ($sections as $section) {
	get_template_part(
		'template-parts/home/nx',
		$section,
		array(
			'page' => $args['page'],
			'copy' => isset($copy[$section]) ? $copy[$section] : array(),
		)
	);
}
