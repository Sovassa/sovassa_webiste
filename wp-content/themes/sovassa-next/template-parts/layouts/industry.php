<?php
/**
 * Industry page.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$page = $args['page'];
$post = get_queried_object();
$slug = $post instanceof WP_Post ? get_page_uri($post) : '';
sovassa_next_hero($page, array('photo' => sovassa_next_photo($slug)));

$case = null;
if (!empty($page['featured_case_id'])) {
	foreach (sovassa_page('work')['items'] as $item) {
		if (isset($item['id']) && $item['id'] === $page['featured_case_id']) {
			$case = $item;
			break;
		}
	}
}
$lead = empty($page['bridge']) || empty($page['services'][0]) ? null : sovassa_page($page['services'][0]);
?>
<section class="nx-band nx-light">
	<div class="nx-wrap nx-facing">
		<div><h2>What usually gets in the way.</h2><p><?php echo esc_html($page['challenge']); ?></p></div>
		<div><h2>The work this market usually needs.</h2><p><?php echo esc_html($page['support']); ?></p></div>
	</div>
</section>
<?php if ($case) : ?>
<section class="nx-band nx-flag" aria-labelledby="nx-flag">
	<div class="nx-wrap">
		<?php sovassa_next_head('Engineered platform showcase for this industry.', 'A real-world breakdown of architectural challenges, technical solutions, and verified impact metrics.', 'nx-flag'); ?>
		<?php sovassa_next_case($case, true); ?>
	</div>
</section>
<?php endif; ?>
<section class="nx-band<?php echo $case ? ' nx-light' : ''; ?>" aria-labelledby="nx-practice">
	<div class="nx-wrap">
		<?php sovassa_next_head('What a useful engagement includes.', 'Named client results are not shown here. These are the pieces of work, not a case study.', 'nx-practice'); ?>
		<?php sovassa_next_cells($page['points']); ?>
		<?php if ($lead) : ?><p class="nx-bridge"><?php echo esc_html($page['bridge']); ?> <a href="<?php echo esc_url(sovassa_url($page['services'][0])); ?>"><?php echo esc_html($lead['nav_label']); ?></a>.</p><?php endif; ?>
	</div>
</section>
<section class="nx-band nx-light" aria-labelledby="nx-related">
	<div class="nx-wrap">
		<?php sovassa_next_head('The capabilities that usually sit with this market.', 'Each one can be hired on its own. The mix is a recommendation, not a bundle you have to buy.', 'nx-related'); ?>
		<?php sovassa_next_tiles($page['services']); ?>
	</div>
</section>
<?php
sovassa_next_faq($page['faq']);
sovassa_next_end();
