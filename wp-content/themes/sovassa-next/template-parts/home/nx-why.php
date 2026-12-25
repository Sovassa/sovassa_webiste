<?php
/**
 * Why one team: a statement that lights up as it is read, then the comparison.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$copy = $args['copy'];
?>
<section class="nx-band nx-light nx-why" aria-labelledby="nx-why-title">
	<div class="nx-wrap">
		<h2 id="nx-why-title" class="nx-why__statement" data-words><?php echo esc_html($copy['statement']); ?></h2>
		<div class="nx-lanes" aria-hidden="true" data-lanes>
			<div class="nx-lane"><b><?php echo esc_html($copy['columns'][0]); ?></b><span><?php echo esc_html($copy['lanes'][0]); ?></span>
				<svg viewBox="0 0 1000 150" preserveAspectRatio="none"><path vector-effect="non-scaling-stroke" d="M0 75C60 75 90 20 150 22s70 108 140 104 40-96 104-98 88 116 22 118-52-104 34-108 96 92 160 88 34-84-18-78-30 98 62 92 76-100 142-94 58 28 104 28h100"/></svg>
				<span><?php echo esc_html($copy['lanes'][1]); ?></span></div>
			<div class="nx-lane nx-lane--us"><b><?php echo esc_html($copy['columns'][1]); ?></b><span><?php echo esc_html($copy['lanes'][0]); ?></span>
				<svg viewBox="0 0 1000 40" preserveAspectRatio="none"><path vector-effect="non-scaling-stroke" d="M0 20H1000"/></svg>
				<span><?php echo esc_html($copy['lanes'][1]); ?></span></div>
		</div>
		<table class="nx-versus">
			<thead><tr><td></td><?php foreach ($copy['columns'] as $column) : ?><th scope="col"><?php echo esc_html($column); ?></th><?php endforeach; ?></tr></thead>
			<tbody>
				<?php foreach ($copy['rows'] as $row) : ?>
					<tr><th scope="row"><?php echo esc_html($row[0]); ?></th><td data-label="<?php echo esc_attr($copy['columns'][0]); ?>"><?php echo esc_html($row[1]); ?></td><td data-label="<?php echo esc_attr($copy['columns'][1]); ?>"><?php echo esc_html($row[2]); ?></td></tr>
				<?php endforeach; ?>
			</tbody>
		</table>
		<div class="nx-audit">
			<div><h3><?php echo esc_html($copy['audit']['title']); ?></h3><p><?php echo esc_html($copy['audit']['text']); ?></p></div>
			<a class="btn nx-btn" href="<?php echo esc_url(home_url('/contact/#enquiry')); ?>" data-open-modal="audit"><?php echo esc_html($copy['audit']['cta']); ?></a>
		</div>
	</div>
</section>
