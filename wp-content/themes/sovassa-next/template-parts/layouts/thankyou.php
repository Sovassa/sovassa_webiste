<?php
/**
 * Thank-you message after a form is sent.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$page = $args['page'];
$sent = isset($_GET['sent']) ? sanitize_key(wp_unslash($_GET['sent'])) : '';

$page['intro']         = isset($page['messages'][$sent]) ? $page['messages'][$sent] : $page['intro'];
$page['primary_cta']   = array('label' => 'Back to the homepage', 'url' => 'home');
$page['secondary_cta'] = array('label' => 'Read insights', 'url' => 'insights');
sovassa_next_hero($page, array('film' => 'together'));
