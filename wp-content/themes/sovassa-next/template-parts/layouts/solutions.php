<?php
/**
 * Solutions: problems on the left, how each is approached on the right.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$page = $args['page'];
$photos = array('team', 'ind-shop', 'grow', 'ai', 'design', 'ind-rocket', 'app', 'ind-saas', 'web', 'ux', 'discover', 'build');
sovassa_next_hero($page, array('film' => 'solutions'));
?>
<section class="nx-band nx-light">
	<div class="nx-wrap nx-guide" data-spy>
		<nav class="nx-guide__nav" aria-label="Problems on this page">
			<ul><?php foreach ($page['items'] as $item) : ?><li><a href="#<?php echo esc_attr(sanitize_title($item['title'])); ?>"><?php echo esc_html($item['title']); ?></a></li><?php endforeach; ?></ul>
		</nav>
		<div class="nx-guide__list">
			<?php foreach ($page['items'] as $i => $item) : ?>
				<article class="nx-answer" id="<?php echo esc_attr(sanitize_title($item['title'])); ?>">
					<div>
						<h2><?php echo esc_html($item['title']); ?></h2>
						<p class="nx-answer__problem"><?php echo esc_html($item['problem']); ?></p>
						<p class="nx-answer__how"><strong>How Sovassa approaches it.</strong> <?php echo esc_html($item['solution']); ?></p>
						<ul class="nx-tags"><?php foreach ($item['services'] as $service) : ?><li><?php echo esc_html($service); ?></li><?php endforeach; ?></ul>
					</div>
					<img src="<?php echo esc_url(sovassa_home_image($photos[$i % count($photos)])); ?>" alt="" width="960" height="718" loading="lazy">
				</article>
			<?php endforeach; ?>
		</div>
	</div>
</section>
<section class="nx-band" aria-labelledby="nx-one">
	<div class="nx-wrap nx-split">
		<div>
			<?php sovassa_next_head('Services stay visible inside the package.', $page['combine'], 'nx-one'); ?>
			<div class="nx-actions"><a class="btn nx-btn nx-btn--teal" href="<?php echo esc_url(home_url('/get-a-quote/')); ?>">Get a free consultation</a><a class="btn nx-btn nx-btn--glass" href="<?php echo esc_url(home_url('/services/')); ?>">Review services</a></div>
		</div>
		<?php sovassa_next_still('solutions', 'A product interface, marketing channels, and a growth loop joined as one package.'); ?>
	</div>
</section>
<?php sovassa_next_end(); ?>
