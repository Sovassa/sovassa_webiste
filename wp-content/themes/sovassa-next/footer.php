<?php
/**
 * Footer.
 *
 * @package SovassaNext
 */

$config = sovassa_config();
$images = get_template_directory_uri() . '/assets/images/';

$footer_columns = array(
	array(
		'label' => 'Services',
		'url' => 'services',
		'links' => array(
			array('Web Development', 'web-development'),
			array('Mobile Apps', 'mobile-app-development'),
			array('Your First App', 'first-app'),
			array('Taxi Apps', 'taxi-app-development'),
			array('Telemedicine Apps', 'telemedicine-app-development'),
			array('Marketplaces', 'marketplace-development'),
			array('UI/UX Design', 'ui-ux-design'),
			array('AI & Automation', 'ai-automation'),
			array('SEO', 'seo'),
			array('Digital Marketing', 'digital-marketing'),
			array('Social Media', 'social-media-marketing'),
			array('Google Ads', 'google-ads'),
			array('Content Marketing', 'content-marketing'),
			array('WhatsApp Automation', 'whatsapp-automation'),
			array('Hire Developers', 'hire-developers'),
			array('Website and App Care', 'website-app-maintenance'),
		),
	),
	array(
		'label' => 'Solutions',
		'url' => 'solutions',
		'links' => array(),
	),
	array(
		'label' => 'Industries',
		'url' => 'industries',
		'links' => array(),
	),
	array(
		'label' => 'Company',
		'url' => 'about',
		'links' => array(
			array('About Us', 'about'),
			array('Work', 'work'),
			array('Where We Work', 'where-we-work'),
			array('Zirakpur Office', 'zirakpur-chandigarh-mohali'),
			array('Insights', 'insights'),
			array('Free Website Check', 'website-check'),
			array('Technologies', 'technologies'),
			array('Careers', 'careers'),
			array('Contact', 'contact'),
		),
	),
);
$solutions_page = sovassa_page('solutions');
if ($solutions_page && !empty($solutions_page['items'])) {
	foreach ($solutions_page['items'] as $solution) {
		$footer_columns[1]['links'][] = array($solution['title'], '/solutions/#' . sanitize_title($solution['title']));
	}
}
$industries_page = sovassa_page('industries');
if ($industries_page && !empty($industries_page['items'])) {
	foreach ($industries_page['items'] as $industry) {
		$footer_columns[2]['links'][] = array($industry['title'], $industry['slug']);
	}
}
$badges = array(
	array($config['clutch_url'], 'Sovassa Technologies on Clutch', $images . 'badges/clutch-badge.svg?ver=' . SOVASSA_VERSION, 'See Sovassa on Clutch', ''),
	array($config['goodfirms_url'], 'Sovassa Technologies on GoodFirms', $images . 'badges/goodfirms-badge.svg?ver=' . SOVASSA_VERSION, 'See Sovassa on GoodFirms', ''),
	array('https://www.dmca.com/Protection/Status.aspx?ID=174838c6-23a6-4eeb-9552-041177438471', 'DMCA.com Protection Status', 'https://images.dmca.com/Badges/dmca-badge-w250-2x1-02.png?ID=174838c6-23a6-4eeb-9552-041177438471', 'DMCA.com Protection Status', 'dmca-badge'),
);
?>
</main>
<footer class="site-footer nx-footer nx-light">
	<div class="nx-wrap">
		<div class="nx-footer__say">
			<p class="nx-footer__tagline"><?php foreach (explode(' ', $config['tagline']) as $word) : ?><span><?php echo esc_html($word); ?></span> <?php endforeach; ?></p>
			<a class="btn nx-btn" href="<?php echo esc_url(home_url('/get-a-quote/')); ?>" data-pull>Start a Project</a>
			<?php if (sovassa_season()) : ?><a class="nx-season" href="<?php echo esc_url(sovassa_season_url()); ?>" data-season-open>New Year offer: 27% off</a><?php endif; ?>
			<a class="nx-footer__up" href="#top" data-top>Back to top<?php sovassa_icon('arrow'); ?></a>
		</div>
		<div class="nx-footer__cols">
			<div class="nx-footer__about">
				<a class="nx-footer__brand" href="<?php echo esc_url(home_url('/')); ?>"><img src="<?php echo esc_url(get_stylesheet_directory_uri() . '/assets/images/logo-full.svg?ver=2'); ?>" alt="Sovassa Technologies" width="960" height="213" loading="lazy"></a>
				<p>One team for websites, apps, AI, and the marketing that brings people to them. Working with businesses worldwide.</p>
				<ul class="nx-footer__social">
					<?php foreach (array_filter($config['social']) as $label => $url) : ?>
						<li><a href="<?php echo esc_url($url); ?>" target="_blank" rel="noopener noreferrer"><?php echo esc_html($label); ?></a></li>
					<?php endforeach; ?>
				</ul>
				<div class="nx-footer__badges">
					<?php foreach ($badges as $badge) : ?>
						<a class="<?php echo esc_attr($badge[4]); ?>" href="<?php echo esc_url($badge[0]); ?>" title="<?php echo esc_attr($badge[1]); ?>" target="_blank" rel="noopener noreferrer"><img src="<?php echo esc_url($badge[2]); ?>" alt="<?php echo esc_attr($badge[3]); ?>" width="88" height="44" loading="lazy"></a>
					<?php endforeach; ?>
				</div>
			</div>
			<?php foreach ($footer_columns as $column) : ?>
				<div style="--rows:<?php echo (int) ceil(count($column['links']) / 2); ?>">
					<p class="nx-footer__label"><a href="<?php echo esc_url(sovassa_url($column['url'])); ?>"><?php echo esc_html($column['label']); ?></a></p>
					<ul>
						<?php foreach ($column['links'] as $link) : ?>
							<li><a href="<?php echo esc_url(sovassa_url($link[1])); ?>"><?php echo esc_html($link[0]); ?></a></li>
						<?php endforeach; ?>
					</ul>
				</div>
			<?php endforeach; ?>
		</div>
		<div class="nx-footer__base">
			<p>&copy; <?php echo esc_html(gmdate('Y')); ?> Sovassa</p>
			<nav aria-label="Legal">
				<a href="<?php echo esc_url(home_url('/privacy/')); ?>">Privacy Policy</a>
				<a href="<?php echo esc_url(home_url('/terms/')); ?>">Terms &amp; Conditions</a>
				<a href="<?php echo esc_url(home_url('/cookies/')); ?>">Cookie Policy</a>
				<?php if (!sovassa_plugin_active('surecookie')) : ?>
					<button class="cookie-settings" type="button" data-cookie-settings>Cookie settings</button>
				<?php endif; ?>
				<a href="<?php echo esc_url(home_url('/copyright/')); ?>">Copyright / DMCA</a>
			</nav>
		</div>
	</div>
</footer>
<?php
// SureCookie shows its own banner and preferences button, so the theme's bar would be a second one.
if (!sovassa_plugin_active('surecookie')):
	?>
	<form class="cookie-bar" id="cookie-bar" method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>">
		<?php wp_nonce_field('sovassa_cookie', 'sovassa_cookie_nonce'); ?>
		<input type="hidden" name="action" value="sovassa_cookie">
		<p>Essential cookies stay on. Analytics stays off until you accept it. <a
				href="<?php echo esc_url(home_url('/cookies/')); ?>">Cookie policy</a></p>
		<div class="cookie-bar__actions">
			<button class="btn btn--ghost btn--sm" type="submit" name="choice" value="essential">Essential only</button>
			<button class="btn btn--primary btn--sm" type="submit" name="choice" value="all">Accept analytics</button>
		</div>
	</form>
	<script>
		if (document.cookie.indexOf("sovassa_cookie=") !== -1) {
			var cookieBar = document.getElementById("cookie-bar");
			if (cookieBar) cookieBar.hidden = true;
		}
	</script>
<?php endif; ?>
<div class="edge-dock nx-dock">
	<a href="<?php echo esc_url('tel:' . $config['phone']); ?>" aria-label="Call <?php echo esc_attr($config['phone_display']); ?>"><?php sovassa_icon('phone'); ?></a>
	<a class="nx-dock__wa" href="<?php echo esc_url(sovassa_whatsapp_url()); ?>" target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp" title="Chat with us on WhatsApp"><?php sovassa_icon('whatsapp-mark'); ?></a>
</div>
<aside class="mobile-cta-bar nx-mobile-bar" aria-label="Mobile quick actions">
	<a href="<?php echo esc_url(sovassa_whatsapp_url()); ?>" target="_blank" rel="noopener noreferrer"><?php sovassa_icon('whatsapp-mark'); ?>WhatsApp</a>
	<a class="btn" href="<?php echo esc_url(home_url('/get-a-quote/')); ?>">Start a project</a>
</aside>
<?php
get_template_part('template-parts/components/audit-modal');
get_template_part('template-parts/components/ai-copilot');
get_template_part('template-parts/components/booking-modal');
get_template_part('template-parts/components/command-palette');
get_template_part('template-parts/season');
wp_footer();
?>
</body>
</html>
