<?php
/**
 * Case studies: full-screen scenes that travel sideways as you scroll.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$cases = $args['page']['proof']['cases'];
if (!$cases) {
	return;
}
$copy = $args['copy'];
?>
<section class="nx-cases" id="work" aria-labelledby="nx-cases-title" data-cases>
	<div class="nx-cases__pin">
		<div class="nx-wrap nx-cases__head">
			<h2 id="nx-cases-title"><?php echo esc_html($copy['title']); ?></h2>
			<div class="nx-cases__tabs" role="group" aria-label="Go to a case study">
				<?php foreach ($cases as $i => $case) : ?><button type="button" data-case="<?php echo (int) $i; ?>"<?php echo 0 === $i ? ' aria-current="true"' : ''; ?>><?php echo esc_html($case['tab']); ?></button><?php endforeach; ?>
			</div>
		</div>
		<div class="nx-cases__track">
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
					<div class="nx-case__shot"><img src="<?php echo esc_url(get_template_directory_uri() . '/assets/images/' . $case['image']); ?>" alt="<?php echo esc_attr($case['tab'] . ' interface'); ?>" width="1376" height="768" loading="lazy"></div>
				</article>
			<?php endforeach; ?>
		</div>
	</div>
</section>
