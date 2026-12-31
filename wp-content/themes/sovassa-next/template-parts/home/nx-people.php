<?php
/**
 * One team: the two founders come together around the statement.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$copy     = $args['copy'];
$about    = sovassa_page('about');
$founders = ($about && !empty($about['founders'])) ? array_slice($about['founders'], 0, 2) : array();
$images   = get_template_directory_uri() . '/assets/images/founders/';
?>
<section class="nx-light nx-people" aria-labelledby="nx-people-title" data-people>
	<div class="nx-daylight" aria-hidden="true"><i></i></div>
	<div class="nx-wrap nx-people__grid">
		<div class="nx-people__copy">
			<h2 id="nx-people-title" data-words><?php echo esc_html($copy['statement']); ?></h2>
			<p><?php echo esc_html($copy['text']); ?></p>
			<a class="btn nx-btn" href="<?php echo esc_url(home_url('/about/')); ?>"><?php echo esc_html($copy['cta']); ?></a>
		</div>
		<div class="nx-people__pair">
		<?php foreach ($founders as $i => $founder) : ?>
			<figure class="nx-founder">
				<div class="nx-founder__photo"><img src="<?php echo esc_url($images . $founder['image'] . '.webp'); ?>" alt="<?php echo esc_attr($founder['name']); ?>" width="682" height="1024" loading="lazy"></div>
				<div class="nx-founder__card">
					<figcaption><strong><?php echo esc_html($founder['name']); ?></strong><span><?php echo esc_html($founder['role']); ?></span></figcaption>
					<?php if (isset($copy['quotes'][$i])) : ?><blockquote><?php echo esc_html($copy['quotes'][$i]); ?></blockquote><?php endif; ?>
				</div>
			</figure>
		<?php endforeach; ?>
		</div>
	</div>
</section>
