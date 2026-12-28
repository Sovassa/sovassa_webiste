<?php
/**
 * Single insight.
 *
 * @package SovassaNext
 */

get_header();
while (have_posts()) :
	the_post();
	$article    = get_post();
	$categories = get_the_category();
	$services   = sovassa_services_for_post($article);
	$service    = $services ? sovassa_page($services[0]) : null;
	$related    = sovassa_related_posts($article);
	?>
	<article class="nx-article" data-article>
		<header class="nx-phero nx-phero--photo nx-tint nx-tone nx-tone--pearl nx-article__head" data-lean>
			<div class="nx-wrap nx-phero__grid">
				<div class="nx-phero__copy">
					<?php sovassa_breadcrumbs(); ?>
					<h1 data-split><?php the_title(); ?></h1>
					<p class="nx-phero__intro" data-in><?php echo esc_html(get_the_excerpt()); ?></p>
					<?php if ($categories) : ?><p class="nx-article__topic" data-in><a class="nx-link" href="<?php echo esc_url(get_category_link($categories[0])); ?>"><?php echo esc_html($categories[0]->name); ?></a></p><?php endif; ?>
					<?php sovassa_article_byline(); ?>
				</div>
				<div class="nx-fan nx-fan--photo"><div><img src="<?php echo esc_url(sovassa_home_image(sovassa_next_post_photo($article))); ?>" alt="" width="960" height="718" fetchpriority="high"></div></div>
			</div>
		</header>
		<div class="nx-band nx-light nx-article__sheet">
			<div class="nx-wrap nx-article__grid">
				<nav class="nx-guide__nav" aria-label="In this article" data-toc hidden><p>In this article</p><ul></ul></nav>
				<div class="nx-article__main">
					<div class="article__body"><?php the_content(); ?></div>
					<?php sovassa_author_box(); ?>
					<p><a class="nx-link" href="<?php echo esc_url(home_url('/insights/')); ?>">Back to insights</a></p>
				</div>
				<?php if ($service) : ?>
					<aside class="nx-article__service" aria-label="Related service">
						<img src="<?php echo esc_url(sovassa_home_image(sovassa_next_photo($services[0]))); ?>" alt="" width="960" height="718" loading="lazy">
						<p>Where Sovassa helps</p>
						<h2><?php echo esc_html($service['nav_label']); ?></h2>
						<p><?php echo esc_html(isset($service['card']) ? $service['card'] : $service['intro']); ?></p>
						<a class="btn nx-btn" href="<?php echo esc_url(sovassa_url($services[0])); ?>">See <?php echo esc_html($service['nav_label']); ?></a>
						<?php foreach (array_slice($services, 1) as $slug) : ?>
							<?php $extra = sovassa_page($slug); ?>
							<?php if ($extra) : ?><a class="nx-link" href="<?php echo esc_url(sovassa_url($slug)); ?>"><?php echo esc_html($extra['nav_label']); ?></a><?php endif; ?>
						<?php endforeach; ?>
					</aside>
				<?php endif; ?>
			</div>
		</div>
	</article>
	<?php if ($related) : ?>
		<section class="nx-band nx-light nx-tone nx-tone--mist nx-insights" aria-labelledby="nx-related">
			<div class="nx-wrap">
				<?php sovassa_next_head('Related insights', '', 'nx-related'); ?>
				<?php sovassa_next_posts($related, 'nx-posts--even'); ?>
			</div>
		</section>
	<?php endif; ?>
	<?php
endwhile;
sovassa_next_end();
get_footer();
