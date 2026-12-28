<?php
/**
 * Category and archive views.
 *
 * @package SovassaNext
 */

get_header();
sovassa_next_hero(array('title' => wp_strip_all_tags(get_the_archive_title()), 'intro' => 'Writing filed under this topic.', 'primary_cta' => false), array());
?>
<section class="nx-band nx-light nx-insights" aria-label="Articles">
	<div class="nx-wrap">
		<?php sovassa_next_topics(sovassa_page('insights')['categories']); ?>
		<?php if (have_posts()) : ?>
			<?php sovassa_next_posts($GLOBALS['wp_query']->posts, 'nx-posts--even'); ?>
			<?php the_posts_pagination(array('class' => 'nx-pages')); ?>
		<?php else : ?><p>Nothing in this category yet.</p><?php endif; ?>
	</div>
</section>
<?php
sovassa_next_end();
get_footer();
