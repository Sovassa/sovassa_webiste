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
			array('UI/UX Design', 'ui-ux-design'),
			array('AI & Automation', 'ai-automation'),
			array('SEO', 'seo'),
			array('Digital Marketing', 'digital-marketing'),
			array('Social Media', 'social-media-marketing'),
			array('Google Ads', 'google-ads'),
			array('Content Marketing', 'content-marketing'),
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
			array('Insights', 'insights'),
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
	array($config['clutch_url'], 'Sovassa Technologies on Clutch', $images . 'badges/clutch-badge.svg?ver=' . SOVASSA_VERSION, 'Clutch 5.0 Star Verified Agency', ''),
	array($config['goodfirms_url'], 'Sovassa Technologies on GoodFirms', $images . 'badges/goodfirms-badge.svg?ver=' . SOVASSA_VERSION, 'GoodFirms Top Rated Agency', ''),
	array('https://www.dmca.com/Protection/Status.aspx?ID=174838c6-23a6-4eeb-9552-041177438471', 'DMCA.com Protection Status', 'https://images.dmca.com/Badges/dmca-badge-w250-2x1-02.png?ID=174838c6-23a6-4eeb-9552-041177438471', 'DMCA.com Protection Status', 'dmca-badge'),
);
?>
</main>
<footer class="site-footer nx-footer">
	<div class="nx-wrap nx-footer__rise">
		<?php sovassa_next_stage('foot', 'night'); ?>
		<div class="nx-footer__say">
			<p class="nx-footer__tagline"><?php foreach (explode(' ', $config['tagline']) as $word) : ?><span><?php echo esc_html($word); ?></span> <?php endforeach; ?></p>
			<a class="btn nx-btn nx-btn--teal" href="<?php echo esc_url(home_url('/get-a-quote/')); ?>" data-pull>Start a Project</a>
		</div>
	</div>
	<div class="nx-footer__base-panel"><div class="nx-wrap">
		<div class="nx-footer__top">
			<a class="nx-footer__brand" href="<?php echo esc_url(home_url('/')); ?>">
				<img src="<?php echo esc_url(get_stylesheet_directory_uri() . '/assets/images/logo-full.svg'); ?>" alt="Sovassa Technologies" width="960" height="213" loading="lazy">
			</a>
			<p class="nx-footer__about">One team for websites, apps, AI, and the marketing that brings people to them. Working with businesses worldwide.</p>
			<a class="nx-footer__up" href="#top" data-top>Back to top<?php sovassa_icon('arrow'); ?></a>
		</div>
		<div class="nx-footer__cols">
			<?php foreach ($footer_columns as $column) : ?>
				<div>
					<p class="nx-footer__label"><a href="<?php echo esc_url(sovassa_url($column['url'])); ?>"><?php echo esc_html($column['label']); ?></a></p>
					<ul>
						<?php foreach ($column['links'] as $link) : ?>
							<li><a href="<?php echo esc_url(sovassa_url($link[1])); ?>"><?php echo esc_html($link[0]); ?></a></li>
						<?php endforeach; ?>
					</ul>
				</div>
			<?php endforeach; ?>
		</div>
		<div class="nx-footer__mid">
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
				<a href="<?php echo esc_url(home_url('/get-a-quote/')); ?>">Start a Project</a>
			</nav>
		</div>
	</div></div>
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
	<a href="<?php echo esc_url(sovassa_whatsapp_url()); ?>" target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp"><?php sovassa_icon('chat'); ?></a>
</div>
<aside class="mobile-cta-bar nx-mobile-bar" aria-label="Mobile quick actions">
	<a href="<?php echo esc_url(sovassa_whatsapp_url()); ?>" target="_blank" rel="noopener noreferrer"><?php sovassa_icon('chat'); ?>WhatsApp</a>
	<a class="btn" href="<?php echo esc_url(home_url('/get-a-quote/')); ?>">Scope Project</a>
</aside>
<?php
get_template_part('template-parts/components/audit-modal');
get_template_part('template-parts/components/ai-copilot');
get_template_part('template-parts/components/booking-modal');
get_template_part('template-parts/components/command-palette');
wp_footer();
?>
</body>
</html>
