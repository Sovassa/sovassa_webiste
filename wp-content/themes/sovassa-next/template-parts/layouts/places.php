<?php
/**
 * Where we work: the list of markets, and how working together goes.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$page = $args['page'];
sovassa_next_hero($page, array('stage' => 'globe'));
?>
<section class="nx-band nx-light" aria-labelledby="nx-places">
	<div class="nx-wrap">
		<?php sovassa_next_head('Find your country.', 'Each page covers call times, local rules, payments, and language.', 'nx-places'); ?>
		<?php sovassa_next_markets($page['places']); ?>
	</div>
</section>
<section class="nx-band nx-light nx-tone nx-tone--mist" aria-labelledby="nx-how">
	<div class="nx-wrap">
		<?php sovassa_next_head('How we work from a distance.', 'The same for every client, wherever you are.', 'nx-how'); ?>
		<?php sovassa_next_cells($page['how']); ?>
	</div>
</section>
<?php
sovassa_next_faq($page['faq']);
sovassa_next_end();
