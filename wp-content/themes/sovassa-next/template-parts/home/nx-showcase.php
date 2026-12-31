<?php
/**
 * The opening and the work. One 3D object (assets/js/src/stage/show.js) crosses all four parts:
 * a city stands on a phone, and a taxi drives from one product to the next.
 * Without 3D each part shows a still picture of the same model.
 *
 * data-show: shares of the scroll where the opening ends, then where each story starts and ends.
 * assets/js/next.js moves the words by the same numbers.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$copy  = $args['copy'];
$proof = $args['page']['proof'];
$cases = array('taxi' => 1, 'health' => 0, 'market' => 2);
?>
<div class="nx-show" data-show="0.035,0.145,0.335,0.525,0.675,0.865" data-studio><?php sovassa_next_early('is-pinned'); ?><div class="nx-show__pin">
	<section id="nx-opened" class="nx-part nx-part--hero is-on" aria-labelledby="nx-hero-title">
		<?php sovassa_next_stage('show', array('home-flat', 'home-open'), 'eager'); ?>
		<div class="nx-wrap nx-part__words">
			<div class="nx-hero">
				<h1 id="nx-hero-title" data-split><?php echo str_replace($copy['key'] . '.', '<span class="nx-keep"><span class="nx-key">' . esc_html($copy['key']) . '</span>.</span>', esc_html($copy['title'])); // phpcs:ignore ?></h1>
				<p class="nx-part__text" data-in><?php echo esc_html($copy['text']); ?></p>
				<div class="nx-actions" data-in>
					<a class="btn nx-btn nx-go" href="<?php echo esc_url(home_url('/get-a-quote/')); ?>" data-pull><?php echo esc_html($copy['start']); ?><i><?php sovassa_icon('arrow'); ?></i></a>
					<a class="btn nx-btn nx-btn--white nx-go nx-go--down" href="#work"><?php echo esc_html($copy['work']); ?><i><?php sovassa_icon('arrow'); ?></i></a>
				</div>
				<div class="nx-proof" data-in>
					<ul class="nx-proof__sum" aria-label="Track record">
						<?php foreach ($copy['stats'] as $i => $label) : ?>
							<?php if (isset($proof['stats'][$i])) : ?><li><strong><?php echo esc_html($proof['stats'][$i]['value']); ?><em><?php echo esc_html($proof['stats'][$i]['suffix']); ?></em></strong> <?php echo esc_html($label); ?></li><?php endif; ?>
						<?php endforeach; ?>
					</ul>
					<ul class="nx-proof__marks" aria-label="Our profiles">
						<?php foreach ($proof['badges'] as $badge) : $score = preg_match('/^([\d.]+)★\s*(.+)$/u', $badge['text'], $m) ? $m : null; ?>
							<li><a href="<?php echo esc_url($badge['url']); ?>" target="_blank" rel="noopener noreferrer"><strong><?php echo esc_html($badge['name']); ?></strong> <span><?php if ($score) : ?><b><?php echo esc_html($score[1]); ?>★</b> <?php endif; ?><?php echo esc_html($score ? $score[2] : $badge['text']); ?></span></a></li>
						<?php endforeach; ?>
					</ul>
				</div>
			</div>
		</div>
		<nav class="nx-tags" aria-label="Our services">
			<?php foreach ($copy['city'] as $slug => $spot) : $name = sovassa_page($slug)['nav_label']; ?>
				<a href="<?php echo esc_url(sovassa_url($slug)); ?>" data-side="<?php echo esc_attr($spot[2]); ?>"<?php echo isset($spot[5]) ? ' data-small="' . esc_attr($spot[5]) . '"' : ''; ?> style="<?php foreach (array('ax', 'ay', 'bx', 'by') as $j => $at) { echo '--' . esc_attr($at . ':' . $spot[3][$j] . ';--s' . $at . ':' . $spot[4][$j]) . ';'; } ?>" aria-label="<?php echo esc_attr($name); ?>" data-says="<?php echo esc_attr(implode('|', $spot[1])); ?>"><i></i><b><?php echo esc_html($spot[0]); ?></b><span class="nx-tag"><?php sovassa_icon('check'); ?><strong><?php echo esc_html($name); ?></strong><span data-line><?php echo esc_html($spot[1][0]); ?></span></span></a>
			<?php endforeach; ?>
		</nav>
	</section>
	<?php foreach ($cases as $name => $i) : ?>
		<?php $case = $proof['cases'][$i]; $text = $copy['items'][$name]; ?>
		<section class="nx-part nx-part--<?php echo esc_attr($name); ?>"<?php echo 'taxi' === $name ? ' id="work"' : ''; ?><?php if (isset($text['stop'])) : ?> data-stop="<?php echo esc_attr($text['stop']); ?>"<?php endif; ?>>
			<?php sovassa_next_stage('show', 'home-' . $name); ?>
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
