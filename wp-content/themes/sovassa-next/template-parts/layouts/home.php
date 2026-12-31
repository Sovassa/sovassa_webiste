<?php
/**
 * Homepage layout: five scenes. Copy: inc/home.php. Facts and links: the parent's inc/content/company.php.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$copy = require get_stylesheet_directory() . '/inc/home.php';
foreach (array('showcase', 'services', 'process', 'people', 'closing') as $section) {
	if ('closing' === $section) {
		sovassa_next_clients();
		sovassa_next_quotes();
	}
	get_template_part('template-parts/home/nx', $section, array('page' => $args['page'], 'copy' => $copy[$section]));
}
