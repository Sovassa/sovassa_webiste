<?php
/**
 * Search window (Cmd + K or Ctrl + K).
 *
 * The parent's main.js opens it, filters by data-title, and handles the keys, so its ids and class names stay.
 * next.js keeps the longer list back until someone types, and always offers the full search as the last line.
 * Pages come before actions, so typing "app" finds the service first and WhatsApp last.
 *
 * @package SovassaNext
 */

/**
 * One page of the site: its building or an icon, its name, and one line about it.
 *
 * @param string $slug Page address.
 * @param string $kind What it is, shown while someone types.
 * @param string $icon Icon for a page without a building of its own.
 * @param string $more Extra class.
 */
$line = static function ($slug, $kind, $icon = 'arrow', $more = '') {
	$item = sovassa_page($slug);
	if (!$item) {
		return;
	}
	$text = isset($item['card']) ? $item['card'] : $item['intro'];
	?>
	<a href="<?php echo esc_url(sovassa_url($slug)); ?>" class="cmd-item<?php echo esc_attr($more); ?>" data-title="<?php echo esc_attr($item['nav_label'] . ' ' . $item['title']); ?>">
		<span class="cmd-item__icon" aria-hidden="true"><?php if (!sovassa_next_tiny($slug)) { sovassa_icon($icon); } ?></span>
		<span class="cmd-item__body"><strong><?php echo esc_html($item['nav_label']); ?></strong><small><?php echo esc_html($text); ?></small></span>
		<span class="cmd-item__tag"><?php echo esc_html($kind); ?></span>
	</a>
	<?php
};

$more   = array(
	'Products and offers' => array('taxi-app-development' => 'phone', 'telemedicine-app-development' => 'phone', 'marketplace-development' => 'phone', 'first-app' => 'spark', 'hire-developers' => 'users', 'whatsapp-automation' => 'chat', 'website-app-maintenance' => 'shield', 'website-check' => 'check'),
	'Pages'               => array('services' => 'layers', 'solutions' => 'growth', 'work' => 'code', 'industries' => 'globe', 'technologies' => 'layers', 'insights' => 'pen', 'about' => 'users', 'careers' => 'users', 'where-we-work' => 'globe', 'zirakpur-chandigarh-mohali' => 'pin', 'contact' => 'mail'),
);
$guides = get_posts(array(
	'numberposts'            => 5,
	'post_name__in'          => array('how-much-does-it-cost-to-build-an-app', 'how-to-build-a-taxi-booking-app', 'telemedicine-app-development-guide', 'multi-vendor-marketplace-development-guide', 'flutter-vs-react-native'),
	'orderby'                => 'post_name__in',
	'update_post_meta_cache' => false,
	'update_post_term_cache' => false,
));
?>
<div id="command-palette" class="cmd-palette" hidden aria-hidden="true" role="dialog" aria-modal="true" aria-label="Search">
	<div class="cmd-palette__backdrop" data-close-cmd></div>
	<div class="cmd-palette__window">
		<div class="cmd-palette__head">
			<span class="cmd-palette__search-icon" aria-hidden="true"><?php sovassa_icon('search'); ?></span>
			<input type="text" id="cmd-palette-input" class="cmd-palette__input" placeholder="Search pages and guides" aria-label="Search this site" autocomplete="off" enterkeyhint="go">
			<button type="button" class="cmd-palette__esc" data-close-cmd aria-label="Close search"><?php sovassa_icon('close'); ?></button>
		</div>

		<div class="cmd-palette__body" id="cmd-palette-results">
			<div class="cmd-group" data-group="services">
				<p class="cmd-group__title">Services</p>
				<?php
				foreach (array('web-development', 'mobile-app-development', 'ui-ux-design', 'ai-automation', 'digital-marketing', 'seo', 'content-marketing', 'social-media-marketing', 'google-ads') as $slug) {
					$line($slug, 'Service');
				}
				?>
			</div>

			<div class="cmd-group" data-group="work">
				<p class="cmd-group__title">Our work</p>
				<?php
				foreach (array('work/healthcare', 'work/ride-hailing', 'work/marketplace') as $slug) {
					$line($slug, 'Our work', 'phone');
				}
				?>
			</div>

			<?php if ($guides) : ?>
				<div class="cmd-group" data-group="guides">
					<p class="cmd-group__title">Popular guides</p>
					<?php foreach ($guides as $guide) : ?>
						<a href="<?php echo esc_url(get_permalink($guide)); ?>" class="cmd-item" data-title="<?php echo esc_attr($guide->post_title); ?>">
							<span class="cmd-item__body"><strong><?php echo esc_html($guide->post_title); ?></strong></span>
							<span class="cmd-item__tag">Guide</span>
						</a>
					<?php endforeach; ?>
				</div>
			<?php endif; ?>

			<div class="cmd-group" data-group="industries">
				<p class="cmd-group__title">Industries</p>
				<?php
				foreach (sovassa_page('industries')['items'] as $industry) {
					$line($industry['slug'], 'Industry', 'globe', ' cmd-item--more');
				}
				?>
			</div>

			<?php foreach ($more as $title => $slugs) : ?>
				<div class="cmd-group">
					<p class="cmd-group__title"><?php echo esc_html($title); ?></p>
					<?php
					foreach ($slugs as $slug => $icon) {
						$line($slug, 'Page', $icon, ' cmd-item--more');
					}
					?>
				</div>
			<?php endforeach; ?>

			<div class="cmd-group" data-group="actions">
				<p class="cmd-group__title">Start here</p>
				<a href="<?php echo esc_url(home_url('/get-a-quote/')); ?>" class="cmd-item" data-title="Get a quote price cost estimate start a project free consultation">
					<span class="cmd-item__icon" aria-hidden="true"><?php sovassa_icon('spark'); ?></span>
					<span class="cmd-item__body"><strong>Get a quote</strong><small>Three short steps</small></span>
				</a>
				<button type="button" class="cmd-item" data-open-modal="booking" data-title="Book a 15-minute call meeting Google Meet">
					<span class="cmd-item__icon" aria-hidden="true"><?php sovassa_icon('phone'); ?></span>
					<span class="cmd-item__body"><strong>Book a 15-minute call</strong><small>On a day you choose</small></span>
				</button>
				<button type="button" class="cmd-item" data-open-modal="audit" data-title="Get a free 15-minute review check audit">
					<span class="cmd-item__icon" aria-hidden="true"><?php sovassa_icon('check'); ?></span>
					<span class="cmd-item__body"><strong>Get a free 15-minute review</strong><small>We tell you what to fix first</small></span>
				</button>
				<button type="button" class="cmd-item" id="cmd-item-copilot" data-title="Ask the Sovassa assistant chat question help">
					<span class="cmd-item__icon" aria-hidden="true"><?php sovassa_icon('chat'); ?></span>
					<span class="cmd-item__body"><strong>Ask the Sovassa assistant</strong><small>Quick answers</small></span>
				</button>
				<a href="<?php echo esc_url(sovassa_whatsapp_url()); ?>" target="_blank" rel="noopener noreferrer" class="cmd-item" data-title="Message us on WhatsApp chat phone">
					<span class="cmd-item__icon" aria-hidden="true"><?php sovassa_icon('whatsapp'); ?></span>
					<span class="cmd-item__body"><strong>Message us on WhatsApp</strong><small>Talk to a person on our team</small></span>
				</a>
			</div>

			<div class="cmd-group" data-group="all">
				<a rel="nofollow" href="<?php echo esc_url(home_url('/?s=')); ?>" class="cmd-item cmd-item--more" data-title="">
					<span class="cmd-item__icon" aria-hidden="true"><?php sovassa_icon('search'); ?></span>
					<span class="cmd-item__body"><strong>Search all pages and articles for “<span data-query></span>”</strong></span>
				</a>
			</div>
		</div>

		<div class="cmd-palette__foot" aria-hidden="true">
			<span class="cmd-hint"><kbd>↑</kbd><kbd>↓</kbd> to move</span>
			<span class="cmd-hint"><kbd>↵</kbd> to open</span>
			<span class="cmd-hint"><kbd>Esc</kbd> to close</span>
		</div>
	</div>
</div>
