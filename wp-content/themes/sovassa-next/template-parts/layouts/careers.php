<?php
/**
 * Careers.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

$page = $args['page'];
sovassa_next_hero($page, array('stage' => 'tiles', 'photos' => array('team', 'ind-pro', 'ux', 'discover', 'social', 'content', 'app', 'design', 'web')));
?>
<section class="nx-band nx-light" aria-label="Why work here"><div class="nx-wrap"><?php sovassa_next_cells($page['why']); ?></div></section>
<section class="nx-band nx-light" aria-labelledby="nx-teams">
	<div class="nx-wrap nx-pair">
		<div class="nx-pair__side">
			<?php sovassa_next_head('Where a new person would sit.', '', 'nx-teams'); ?>
			<img class="nx-still" src="<?php echo esc_url(sovassa_home_image('team')); ?>" alt="" width="960" height="718" loading="lazy" data-shutter>
		</div>
		<?php sovassa_next_rows($page['teams']); ?>
	</div>
</section>
<section class="nx-band nx-light nx-tone nx-tone--mist" aria-labelledby="nx-roles">
	<div class="nx-wrap">
		<div>
			<?php sovassa_next_head('No open roles are listed yet.', 'There is no active vacancy on this page. A general introduction is welcome if your work fits the teams above.', 'nx-roles'); ?>
			<p class="nx-note">We will replace this note with specific roles, locations, and closing dates when a hire is actually open.</p>
			<a class="btn nx-btn" href="#apply">Introduce yourself</a>
		</div>
	</div>
</section>
<section class="nx-band nx-light" aria-labelledby="nx-culture">
	<div class="nx-wrap">
		<?php sovassa_next_head('How the team is expected to work.', '', 'nx-culture'); ?>
		<?php sovassa_next_cells($page['culture']); ?>
	</div>
</section>
<section class="nx-band nx-light" aria-labelledby="nx-true">
	<div class="nx-wrap nx-pair">
		<div class="nx-pair__side"><?php sovassa_next_head('Only the parts that are already true.', 'What we can say about working here.', 'nx-true'); ?></div>
		<?php sovassa_next_rows($page['benefits']); ?>
	</div>
</section>
<section class="nx-band nx-light" aria-labelledby="nx-steps">
	<div class="nx-wrap">
		<?php sovassa_next_head('What happens after you write to us.', '', 'nx-steps'); ?>
		<?php sovassa_next_line($page['process']); ?>
	</div>
</section>
<section class="nx-band nx-light nx-tone nx-tone--night nx-ask" id="apply" aria-labelledby="nx-apply">
	<div class="nx-wrap nx-split nx-split--top">
		<?php sovassa_next_head('A short note is enough.', 'Tell us the work you want to do. We will reply if there is a conversation worth having.', 'nx-apply'); ?>
		<form class="nx-form nx-form--glass" method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>">
			<h3>Introduce yourself</h3>
			<?php sovassa_form_notice(); ?>
			<?php sovassa_form_hidden('application'); ?>
			<div class="nx-form__row">
				<label><span>Name</span><input type="text" name="name" required autocomplete="name"></label>
				<label><span>Email</span><input type="email" name="email" required autocomplete="email"></label>
			</div>
			<label><span>Work you want to do</span><input type="text" name="service" required></label>
			<label><span>Note</span><textarea name="message" required></textarea></label>
			<?php sovassa_consent_field(); ?>
			<button class="nx-btn" type="submit">Send introduction</button>
		</form>
	</div>
</section>
<?php sovassa_next_faq($page['faq']); ?>
