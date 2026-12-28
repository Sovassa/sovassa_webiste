<?php
/**
 * Search results.
 *
 * @package SovassaNext
 */

get_header();
$query = get_search_query(false);
sovassa_next_hero(array('title' => '' !== $query ? 'Results for “' . $query . '”' : 'Search the site', 'intro' => 'Pages and insights.', 'primary_cta' => false), array());
?>
<section class="nx-band nx-light" aria-label="Results">
	<div class="nx-wrap">
		<form class="nx-find" role="search" action="<?php echo esc_url(home_url('/')); ?>">
			<label class="screen-reader-text" for="nx-find">Search this site</label>
			<input id="nx-find" type="search" name="s" value="<?php echo esc_attr($query); ?>" placeholder="Try a service name">
			<button class="nx-btn" type="submit">Search</button>
		</form>
		<?php if (have_posts()) : ?>
			<ul class="nx-rows nx-rows--find">
				<?php while (have_posts()) : the_post(); $entry = 'page' === get_post_type() ? sovassa_page(get_page_uri()) : null; ?><li><a href="<?php the_permalink(); ?>"><h2><?php the_title(); ?></h2><p><?php echo esc_html($entry ? $entry['intro'] : get_the_excerpt()); ?></p></a></li><?php endwhile; ?>
			</ul>
			<?php the_posts_pagination(array('class' => 'nx-pages')); ?>
		<?php else : ?>
			<p>Nothing matched that search. Try a service name, or <a class="nx-link" href="<?php echo esc_url(home_url('/contact/')); ?>">send a message</a>.</p>
		<?php endif; ?>
	</div>
</section>
<?php
get_footer();
