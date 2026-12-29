<?php
/**
 * One case study: the results, the problem, the product working step by step, and what we built.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$page  = $args['page'];
$item  = current(array_filter(sovassa_page('work')['items'], static function ($case) use ($page) { return isset($case['id']) && $case['id'] === $page['case']; }));
$world = sovassa_next_world($item);
$guide = get_page_by_path($page['guide'], OBJECT, 'post');
sovassa_next_hero(
	$page + array(
		'primary_cta'   => array('label' => 'Discuss a project like this', 'url' => 'get-a-quote'),
		'secondary_cta' => array('label' => 'See all work', 'url' => 'work'),
	),
	array('stage' => 'case', 'poster' => $world, 'labels' => array($world), 'facts' => $item['metrics'])
);
?>
<section class="nx-band nx-light" aria-labelledby="nx-problem">
	<div class="nx-wrap nx-lead">
		<h2 id="nx-problem"><?php echo esc_html($page['problem']['title']); ?></h2>
		<p class="nx-lead__big"><?php echo esc_html($page['problem']['text']); ?></p>
	</div>
</section>
<section class="w-world w-world--<?php echo esc_attr($world); ?> nx-walk nx-tint s1 s2 s3" data-world="0.14,0.38,0.72" aria-labelledby="nx-walk-title">
	<?php sovassa_next_early('is-live'); ?>
	<div class="nx-walk__art"><?php get_template_part('template-parts/worlds/' . $world); ?></div>
	<div class="nx-wrap nx-walk__words">
		<h2 id="nx-walk-title"><?php echo esc_html($page['steps_title']); ?></h2>
		<ol class="nx-walk__steps">
			<?php foreach ($page['steps'] as $step) : ?><li><h3><?php echo esc_html($step['title']); ?></h3><p><?php echo esc_html($step['text']); ?></p></li><?php endforeach; ?>
		</ol>
	</div>
</section>
<section class="nx-band nx-light" aria-labelledby="nx-built">
	<div class="nx-wrap nx-pair">
		<div class="nx-pair__side"><?php sovassa_next_head('What we built', $item['result'], 'nx-built'); ?></div>
		<div>
			<?php sovassa_next_rows($page['built']); ?>
			<p class="nx-made">Made with <?php echo esc_html($item['technology']); ?>. Services used:
				<?php foreach ($page['services'] as $i => $slug) : ?><?php echo $i ? ', ' : ''; ?><a href="<?php echo esc_url(sovassa_url($slug)); ?>"><?php echo esc_html(sovassa_page($slug)['nav_label']); ?></a><?php endforeach; ?>.
				<?php if ($guide instanceof WP_Post && 'publish' === $guide->post_status) : ?>Planning something similar? See <a href="<?php echo esc_url(sovassa_url($page['product'])); ?>">how we build <?php echo esc_html(lcfirst(sovassa_page($page['product'])['nav_label'])); ?></a>, or <a href="<?php echo esc_url(get_permalink($guide)); ?>">read our guide to building one</a>.<?php endif; ?>
			</p>
		</div>
	</div>
</section>
<?php
sovassa_next_quotes('work/' . basename($item['slug']));
sovassa_next_work('More of our work', 'Two other products we built, and what changed.', $item['id']);
sovassa_next_end();
