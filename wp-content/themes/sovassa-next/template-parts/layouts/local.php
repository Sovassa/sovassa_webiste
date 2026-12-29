<?php
/**
 * For businesses near the office: where we are, what helps them get found, and the services.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$page   = $args['page'];
$config = sovassa_config();
sovassa_next_hero($page, array('stage' => 'globe'));
?>
<section class="nx-band nx-light nx-tone nx-tone--night" aria-labelledby="nx-time">
	<div class="nx-wrap">
		<?php sovassa_next_head('Come and see us.', 'Book a time first, so the right person is there.', 'nx-time'); ?>
		<div class="nx-visit">
			<address><?php echo esc_html($config['office']); ?></address>
			<div class="nx-actions">
				<a class="btn nx-btn nx-btn--teal" href="<?php echo esc_url($config['maps_url']); ?>" target="_blank" rel="noopener noreferrer">Get directions</a>
				<a class="btn nx-btn nx-btn--white" href="<?php echo esc_url('tel:' . $config['phone']); ?>">Call <?php echo esc_html($config['phone_display']); ?></a>
			</div>
		</div>
		<iframe class="nx-visit__map" src="<?php echo esc_url($config['maps_embed_url']); ?>" allowfullscreen loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Map of the Sovassa office in Zirakpur"></iframe>
	</div>
</section>
<section class="nx-band nx-light" aria-labelledby="nx-related">
	<div class="nx-wrap">
		<?php sovassa_next_head('What we do for local businesses.', 'Hire us for one of these, or for several together.', 'nx-related'); ?>
		<?php sovassa_next_tiles($page['services']); ?>
	</div>
</section>
<section class="nx-band nx-light nx-tone nx-tone--mist" aria-labelledby="nx-plan">
	<div class="nx-wrap">
		<?php sovassa_next_head($page['plan_title'], '', 'nx-plan'); ?>
		<?php sovassa_next_cells($page['plan']); ?>
	</div>
</section>
<?php
sovassa_next_work('Products we built.', 'Made by the same team you meet in Zirakpur.');
sovassa_next_faq($page['faq']);
sovassa_next_end();
