<?php
/**
 * Insights: topics, featured article, all articles, newsletter.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$page = $args['page'];
$main  = is_home() && !is_front_page();
$posts = $main ? $GLOBALS['wp_query']->posts : sovassa_insights_query(40)->posts;
sovassa_next_hero($page, array('stage' => 'pages'));
?>
<section class="nx-band nx-light nx-insights" aria-label="Articles">
	<div class="nx-wrap">
		<?php sovassa_next_topics($page['categories']); ?>
		<?php if ($posts) : ?>
			<?php sovassa_next_posts(array_slice($posts, 0, 3)); ?>
			<?php sovassa_next_posts(array_slice($posts, 3), 'nx-posts--even nx-posts--four'); ?>
			<?php if ($main) { the_posts_pagination(array('class' => 'nx-pages')); } ?>
		<?php else : ?><p>The first articles are on their way.</p><?php endif; ?>
	</div>
</section>
<section class="nx-band nx-light nx-tone nx-tone--night nx-ask" id="subscribe" aria-labelledby="nx-subscribe">
	<div class="nx-wrap nx-split">
		<?php sovassa_next_head('Occasional notes, not a drip campaign.', 'Leave an email if you want the next insight. We store it only for that purpose.', 'nx-subscribe'); ?>
		<form class="nx-form nx-form--glass" method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>">
			<?php sovassa_form_notice(); ?>
			<?php sovassa_form_hidden('newsletter'); ?>
			<label><span>Email</span><input type="email" name="email" required autocomplete="email"></label>
			<?php sovassa_consent_field(); ?>
			<button class="nx-btn" type="submit">Save my email</button>
		</form>
	</div>
</section>
<section class="nx-band nx-light" aria-label="More resources">
	<div class="nx-wrap">
		<div class="nx-cells nx-cells--3">
			<div id="guides"><h3>Guides</h3><p>The articles above are the guides we have published. Longer guides will be added when a topic needs more than a single note.</p></div>
			<div id="videos"><h3>Videos</h3><p>Short explainers will be published here when they are recorded. We will not embed placeholder videos.</p></div>
			<div id="cost"><h3>Cost conversation</h3><p>A public calculator would invent a price. Tell us the product and the timing, and we will reply with a range after we understand the work.</p><p><a class="nx-link" href="<?php echo esc_url(home_url('/get-a-quote/')); ?>">Request a consultation</a></p></div>
		</div>
	</div>
</section>
<section class="nx-band nx-light" aria-labelledby="nx-beside">
	<div class="nx-wrap">
		<?php sovassa_next_head('The topics these articles sit beside.', '', 'nx-beside'); ?>
		<?php sovassa_next_tiles(array('seo', 'ai-automation', 'web-development', 'content-marketing')); ?>
	</div>
</section>
