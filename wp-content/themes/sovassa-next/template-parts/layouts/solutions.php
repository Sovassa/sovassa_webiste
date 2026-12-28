<?php
/**
 * Solutions: problems on the left, how each is approached on the right.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$page = $args['page'];
$looks = array('ux', 'ads', 'seo', 'ai', 'web', 'app', 'content', 'social');
sovassa_next_hero($page, array('stage' => 'cubes'));
?>
<section class="nx-band nx-light" aria-label="Problems and how we approach them">
	<div class="nx-wrap">
		<nav class="nx-filters" aria-label="Problems on this page">
			<?php foreach ($page['items'] as $item) : ?><a href="#<?php echo esc_attr(sanitize_title($item['title'])); ?>"><?php echo esc_html($item['title']); ?></a><?php endforeach; ?>
		</nav>
		<div class="nx-answers">
			<?php foreach ($page['items'] as $i => $item) : ?>
				<article class="nx-answer nx-brick--<?php echo esc_attr($looks[$i % count($looks)]); ?>" id="<?php echo esc_attr(sanitize_title($item['title'])); ?>">
					<h2><?php echo esc_html($item['title']); ?></h2>
					<p class="nx-answer__problem"><?php echo esc_html($item['problem']); ?></p>
					<p class="nx-answer__how"><strong>How Sovassa approaches it.</strong> <?php echo esc_html($item['solution']); ?></p>
					<ul class="nx-tags"><?php foreach ($item['services'] as $service) : ?><li><?php echo esc_html($service); ?></li><?php endforeach; ?></ul>
				</article>
			<?php endforeach; ?>
		</div>
	</div>
</section>
<section class="nx-band nx-light nx-tone nx-tone--night" aria-labelledby="nx-one">
	<div class="nx-wrap">
		<div>
			<?php sovassa_next_head('Services stay visible inside the package.', $page['combine'], 'nx-one'); ?>
			<div class="nx-actions"><a class="btn nx-btn" href="<?php echo esc_url(home_url('/get-a-quote/')); ?>">Get a free consultation</a><a class="btn nx-btn nx-btn--white" href="<?php echo esc_url(home_url('/services/')); ?>">Review services</a></div>
		</div>
	</div>
</section>
<?php sovassa_next_end(); ?>
