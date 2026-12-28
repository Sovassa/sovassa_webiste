<?php
/**
 * The opening and the work. One 3D object (assets/js/src/stage.js) crosses all four parts:
 * a city rises out of the taxi map on the phone, then the phone becomes each product in turn.
 * Without 3D each part shows a still picture of the same model.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$copy  = $args['copy'];
$proof = $args['page']['proof'];
$cases = array('taxi' => 1, 'health' => 0, 'market' => 2);
?>
<div class="nx-show" data-show data-studio><?php sovassa_next_early('is-pinned'); ?><div class="nx-show__pin">
	<section class="nx-part nx-part--hero is-on" aria-labelledby="nx-hero-title">
		<?php sovassa_next_stage('show', 'open', 'eager'); ?>
		<div class="nx-wrap nx-part__words">
			<div class="nx-hero">
				<h1 id="nx-hero-title" data-split><?php echo esc_html($copy['title']); ?></h1>
				<p class="nx-part__text" data-in><?php echo esc_html($copy['text']); ?></p>
				<div class="nx-actions" data-in>
					<a class="btn nx-btn" href="<?php echo esc_url(home_url('/get-a-quote/')); ?>" data-pull><?php echo esc_html($copy['start']); ?></a>
					<a class="btn nx-btn nx-btn--white" href="#work"><?php echo esc_html($copy['work']); ?></a>
				</div>
				<div class="nx-taps"><?php foreach ($copy['taps'] as $tap) : ?><button type="button" data-tap><span><?php echo esc_html($tap); ?></span></button><?php endforeach; ?></div>
				<ul class="nx-trust" aria-label="Track record" data-in>
					<?php foreach ($copy['stats'] as $i => $label) : ?>
						<?php if (isset($proof['stats'][$i])) : ?><li><strong><?php echo esc_html($proof['stats'][$i]['value'] . $proof['stats'][$i]['suffix']); ?></strong> <?php echo esc_html($label); ?></li><?php endif; ?>
					<?php endforeach; ?>
					<?php foreach ($proof['badges'] as $badge) : ?>
						<li><a href="<?php echo esc_url($badge['url']); ?>" target="_blank" rel="noopener noreferrer"><strong><?php echo esc_html($badge['name']); ?></strong> <span><?php echo esc_html($badge['text']); ?></span></a></li>
					<?php endforeach; ?>
				</ul>
			</div>
		</div>
	</section>
	<?php foreach ($cases as $name => $i) : ?>
		<?php $case = $proof['cases'][$i]; $text = $copy['items'][$name]; ?>
		<section class="nx-part nx-part--<?php echo esc_attr($name); ?>"<?php echo 'taxi' === $name ? ' id="work"' : ''; ?>>
			<?php sovassa_next_stage('show', $name); ?>
			<div class="nx-wrap nx-part__words"><div class="nx-case3">
				<h2><?php echo esc_html($text['title']); ?></h2>
				<p class="nx-part__text"><?php echo esc_html($text['text']); ?></p>
				<dl class="nx-facts"><?php foreach ($case['metrics'] as $metric) : ?><div><dt><?php echo esc_html($metric[1]); ?></dt><dd><?php echo esc_html($metric[0]); ?></dd></div><?php endforeach; ?></dl>
				<a class="btn nx-btn" href="<?php echo esc_url(sovassa_url($case['url'])); ?>"><?php echo esc_html($text['link']); ?></a>
			</div></div>
		</section>
	<?php endforeach; ?>
	<ol class="nx-dots" aria-hidden="true"><li></li><li></li><li></li></ol>
</div></div>
