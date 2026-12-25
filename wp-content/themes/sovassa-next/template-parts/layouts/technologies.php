<?php
/**
 * Technologies.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$page = $args['page'];
sovassa_next_hero($page, array('film' => 'technologies'));
?>
<section class="nx-band nx-light" aria-labelledby="nx-matrix">
	<div class="nx-wrap">
		<?php sovassa_next_head('Full-stack capability matrix', 'Filter our battle-tested engineering ecosystems by tier. Every framework and platform is selected for high concurrency, memory safety, and long-term maintainability.', 'nx-matrix'); ?>
		<div class="nx-filters" data-filter-group role="group" aria-label="Technology tiers">
			<button type="button" data-filter="all" class="is-active">All stacks</button>
			<?php foreach ($page['groups'] as $group) : ?><button type="button" data-filter="<?php echo esc_attr($group['slug']); ?>"><?php echo esc_html($group['short_label']); ?></button><?php endforeach; ?>
		</div>
		<div class="nx-tiers">
			<?php foreach ($page['groups'] as $group) : ?>
				<article class="nx-tier" data-tags="<?php echo esc_attr($group['slug']); ?>">
					<div class="nx-tier__head"><h3><?php echo esc_html($group['title']); ?></h3><p><?php echo esc_html($group['tagline']); ?></p></div>
					<ul>
						<?php foreach ($group['tools'] as $tool) : ?>
							<li><h4><?php echo esc_html($tool['name']); ?></h4><small><?php echo esc_html($tool['badge']); ?></small><p><?php echo esc_html($tool['desc']); ?></p></li>
						<?php endforeach; ?>
					</ul>
				</article>
			<?php endforeach; ?>
		</div>
	</div>
</section>
<section class="nx-band" aria-labelledby="nx-stack">
	<div class="nx-wrap nx-split">
		<div>
			<?php sovassa_next_head('Engineering tools chosen for longevity.', 'Every technology we select is battle-tested for high concurrency, security, and developer maintainability. No fragile dependencies. 100% IP ownership.', 'nx-stack'); ?>
			<div class="nx-actions"><a class="btn nx-btn nx-btn--teal" href="<?php echo esc_url(home_url('/get-a-quote/')); ?>">Estimate tech stack</a><a class="btn nx-btn nx-btn--glass" href="<?php echo esc_url(home_url('/work/')); ?>">See stack in action</a></div>
		</div>
		<?php sovassa_next_still('technologies', 'Interface tiles, connected blocks, screens, and a cloud joined as one system.'); ?>
	</div>
</section>
<?php sovassa_next_end(); ?>
