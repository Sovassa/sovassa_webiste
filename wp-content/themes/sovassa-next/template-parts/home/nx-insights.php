<?php
/**
 * Three featured insights.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$posts = sovassa_posts_by_slug($args['page']['insights']['slugs'], 3);
if (!$posts) {
	return;
}
$photos = array('app', 'web', 'seo');
?>
<section class="nx-band nx-light nx-insights" id="insights" aria-labelledby="nx-insights-title">
	<div class="nx-wrap">
		<div class="nx-insights__head">
			<?php sovassa_next_head($args['copy']['title'], '', 'nx-insights-title'); ?>
			<a class="nx-link" href="<?php echo esc_url(home_url('/insights/')); ?>">All insights</a>
		</div>
		<div class="nx-posts">
			<?php foreach ($posts as $i => $post_item) : ?>
				<?php $minutes = max(1, (int) round(str_word_count(wp_strip_all_tags($post_item->post_content)) / 220)); ?>
				<a class="nx-post" href="<?php echo esc_url(get_permalink($post_item)); ?>">
					<span class="nx-post__img"><img src="<?php echo esc_url(sovassa_home_image($photos[$i % 3])); ?>" alt="" width="960" height="718" loading="lazy"></span>
					<h3><?php echo esc_html(get_the_title($post_item)); ?></h3>
					<p><?php echo esc_html(get_the_excerpt($post_item)); ?></p>
					<span class="nx-post__meta"><?php echo esc_html($minutes); ?> min read</span>
				</a>
			<?php endforeach; ?>
		</div>
	</div>
</section>
