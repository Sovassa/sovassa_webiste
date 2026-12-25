<?php
/**
 * Opening shot and case studies as one scene. With motion, the three product
 * screens stand behind the headline, then each one docks into its case study.
 * Without it, a still arrangement of the screens is followed by the cases.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$copy   = $args['copy'];
$proof  = $args['page']['proof'];
$cases  = $proof['cases'];
$parent = get_template_directory_uri() . '/assets/';
?>
<section class="nx-show" aria-labelledby="nx-hero-title" data-show>
	<div class="nx-show__pin">
		<div class="nx-film nx-show__film" aria-hidden="true"><video muted loop playsinline preload="none" poster="<?php echo esc_url($parent . 'videos/together-poster.webp'); ?>" data-film="<?php echo esc_url($parent . 'videos/together.mp4'); ?>"></video></div>
		<div class="nx-wrap nx-show__intro">
			<h1 id="nx-hero-title" data-split><?php echo esc_html($copy['title'][0]); ?> <br><?php echo esc_html($copy['title'][1]); ?></h1>
			<p class="nx-show__text" data-in><?php echo esc_html($copy['text']); ?></p>
			<div class="nx-actions" data-in>
				<a class="btn nx-btn nx-btn--teal" href="<?php echo esc_url(home_url('/get-a-quote/')); ?>"><?php echo esc_html($copy['start']); ?></a>
				<?php if ($cases) : ?><a class="btn nx-btn nx-btn--glass" href="#work" data-to-work><?php echo esc_html($copy['work']); ?></a><?php endif; ?>
			</div>
			<ul class="nx-trust" aria-label="Track record" data-in>
				<?php foreach ($copy['stats'] as $i => $label) : ?>
					<?php if (isset($proof['stats'][$i])) : ?><li><strong><?php echo esc_html($proof['stats'][$i]['value'] . $proof['stats'][$i]['suffix']); ?></strong> <?php echo esc_html($label); ?></li><?php endif; ?>
				<?php endforeach; ?>
				<?php foreach ($proof['badges'] as $badge) : ?>
					<li><a href="<?php echo esc_url($badge['url']); ?>" target="_blank" rel="noopener noreferrer"><strong><?php echo esc_html($badge['name']); ?></strong> <span><?php echo esc_html($badge['text']); ?></span></a></li>
				<?php endforeach; ?>
			</ul>
		</div>
		<?php if ($cases) : ?>
			<div class="nx-fan" aria-hidden="true">
				<?php foreach (array(1, 0, 2) as $i) : ?>
					<?php if (isset($cases[$i])) : ?><img src="<?php echo esc_url($parent . 'images/' . $cases[$i]['image']); ?>" alt="" width="1376" height="768"<?php echo 0 === $i ? ' fetchpriority="high"' : ''; ?>><?php endif; ?>
				<?php endforeach; ?>
			</div>
			<div class="nx-cases" id="work" role="region" aria-labelledby="nx-cases-title">
				<div class="nx-wrap nx-cases__head">
					<h2 id="nx-cases-title"><?php echo esc_html($copy['cases']); ?></h2>
					<div class="nx-cases__tabs" role="group" aria-label="Go to a case study">
						<?php foreach ($cases as $i => $case) : ?><button type="button" data-case="<?php echo (int) $i; ?>"<?php echo 0 === $i ? ' aria-current="true"' : ''; ?>><?php echo esc_html($case['tab']); ?></button><?php endforeach; ?>
					</div>
				</div>
				<div class="nx-cases__stack">
					<?php
					foreach ($cases as $i => $case) :
						$text = isset($copy['items'][$i]) ? $copy['items'][$i] : array('theme' => 'taxi', 'title' => $case['title'], 'text' => $case['text']);
						?>
						<article class="nx-case nx-case--<?php echo esc_attr($text['theme']); ?>">
							<div class="nx-case__copy">
								<h3><?php echo esc_html($text['title']); ?></h3>
								<p><?php echo esc_html($text['text']); ?></p>
								<dl class="nx-case__metrics">
									<?php foreach ($case['metrics'] as $metric) : ?><div><dt><?php echo esc_html($metric[1]); ?></dt><dd><?php echo esc_html($metric[0]); ?></dd></div><?php endforeach; ?>
								</dl>
								<a class="btn nx-btn nx-btn--white" href="<?php echo esc_url(sovassa_url($case['url'])); ?>">Read the case study<span class="screen-reader-text">: <?php echo esc_html($case['tab']); ?></span></a>
							</div>
							<div class="nx-case__shot"><img src="<?php echo esc_url($parent . 'images/' . $case['image']); ?>" alt="<?php echo esc_attr($case['tab'] . ' interface'); ?>" width="1376" height="768"></div>
						</article>
					<?php endforeach; ?>
				</div>
			</div>
		<?php endif; ?>
	</div>
</section>
