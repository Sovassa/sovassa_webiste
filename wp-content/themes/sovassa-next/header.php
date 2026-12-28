<?php
/**
 * Header.
 *
 * Class names used by the parent's main.js (nav-drop, nav-panel, menu-toggle,
 * site-menu, cmd-k-trigger) are kept so its menu and tracking code still apply.
 *
 * @package SovassaNext
 */

$service_groups = array(
	array(
		'label' => 'Build',
		'text'  => 'Products, sites, and the interface around them.',
		'links' => array('web-development', 'mobile-app-development', 'ui-ux-design', 'ai-automation'),
	),
	array(
		'label' => 'Market',
		'text'  => 'Search, content, social, and paid work tied to the offer.',
		'links' => array('digital-marketing', 'seo', 'content-marketing', 'social-media-marketing', 'google-ads'),
	),
);
$service_photos = array(
	'web-development' => 'web', 'mobile-app-development' => 'app', 'ui-ux-design' => 'ux', 'ai-automation' => 'ai', 'digital-marketing' => 'grow',
	'seo' => 'seo', 'content-marketing' => 'content', 'social-media-marketing' => 'social', 'google-ads' => 'ads',
);
$industry_items = array();
foreach (sovassa_page('industries')['items'] as $industry) {
	$industry_items[$industry['title']] = $industry;
}
$industry_groups = array(
	array('label' => 'Technology', 'text' => 'Software products and early companies.', 'titles' => array('SaaS', 'Software and startups', 'Startups')),
	array('label' => 'Organisations', 'text' => 'Teams that sell expertise or a service.', 'titles' => array('Professional services', 'Healthcare', 'Education', 'Real estate')),
	array('label' => 'Commerce', 'text' => 'Stores and products that handle money.', 'titles' => array('Ecommerce', 'Fintech')),
);
$home          = sovassa_page('home');
$market_photos = $home && !empty($home['industries']['images']) ? $home['industries']['images'] : array();
?><!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo('charset'); ?>">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<script>document.documentElement.classList.add("js");</script>
	<?php wp_head(); ?>
</head>
<body <?php body_class('nx'); ?>>
<?php wp_body_open(); ?>
<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header nx-header on-light">
	<div class="nx-header__inner">
		<a class="nx-brand" href="<?php echo esc_url(home_url('/')); ?>" aria-label="Sovassa Technologies, home">
			<?php
			// Inline so its colour can follow the section underneath.
			readfile(get_stylesheet_directory() . '/assets/images/logo-symbol.svg'); // phpcs:ignore
			readfile(get_stylesheet_directory() . '/assets/images/logo-word.svg'); // phpcs:ignore
			?>
		</a>
		<nav id="site-menu" class="nx-nav" aria-label="Primary">
			<div class="nav-drop">
				<button type="button" aria-expanded="false" aria-controls="menu-services">Services</button>
				<div class="nav-panel" id="menu-services" hidden>
					<div class="nx-mega nx-mega--services">
						<?php foreach ($service_groups as $group) : ?>
							<div class="nx-mega__col">
								<p class="nx-mega__label nx-strand nx-strand--<?php echo esc_attr(strtolower($group['label'])); ?>"><?php echo esc_html($group['label']); ?></p>
								<p class="nx-mega__note"><?php echo esc_html($group['text']); ?></p>
								<?php
								foreach ($group['links'] as $slug) :
									$item = sovassa_page($slug);
									if (!$item) {
										continue;
									}
									?>
									<a class="nx-mega__link" href="<?php echo esc_url(sovassa_url($slug)); ?>" data-view="<?php echo esc_url(sovassa_home_image(isset($service_photos[$slug]) ? $service_photos[$slug] : 'team')); ?>"><strong><?php echo esc_html($item['nav_label']); ?></strong><span><?php echo esc_html($item['card']); ?></span></a>
								<?php endforeach; ?>
							</div>
						<?php endforeach; ?>
						<div class="nx-mega__aside">
							<span class="nx-mega__view" aria-hidden="true"><img src="<?php echo esc_url(sovassa_home_image('ind-pro')); ?>" alt="" width="720" height="539" loading="lazy"></span>
							<p>Tell us the outcome. We will recommend the mix.</p>
							<a class="btn nx-btn nx-btn--teal" href="<?php echo esc_url(home_url('/get-a-quote/')); ?>">Start a Project</a>
							<a class="nx-link" href="<?php echo esc_url(home_url('/services/')); ?>">View all services</a>
						</div>
					</div>
				</div>
			</div>
			<a class="nx-nav__link" href="<?php echo esc_url(home_url('/solutions/')); ?>">Solutions</a>
			<a class="nx-nav__link" href="<?php echo esc_url(home_url('/work/')); ?>">Work</a>
			<div class="nav-drop">
				<button type="button" aria-expanded="false" aria-controls="menu-industries">Industries</button>
				<div class="nav-panel" id="menu-industries" hidden>
					<div class="nx-mega">
						<?php foreach ($industry_groups as $group) : ?>
							<div class="nx-mega__col">
								<p class="nx-mega__label"><?php echo esc_html($group['label']); ?></p>
								<p class="nx-mega__note"><?php echo esc_html($group['text']); ?></p>
								<?php
								foreach ($group['titles'] as $title) :
									if (empty($industry_items[$title])) {
										continue;
									}
									?>
									<a class="nx-mega__link" href="<?php echo esc_url(sovassa_url($industry_items[$title]['slug'])); ?>" data-view="<?php echo esc_url(sovassa_home_image(isset($market_photos[$industry_items[$title]['slug']]) ? $market_photos[$industry_items[$title]['slug']] : 'team')); ?>"><strong><?php echo esc_html($title); ?></strong></a>
								<?php endforeach; ?>
							</div>
						<?php endforeach; ?>
						<div class="nx-mega__aside">
							<span class="nx-mega__view" aria-hidden="true"><img src="<?php echo esc_url(sovassa_home_image('ind-pro')); ?>" alt="" width="720" height="539" loading="lazy"></span>
							<p>The same capabilities, shaped around how a market buys.</p>
							<a class="nx-link" href="<?php echo esc_url(home_url('/industries/')); ?>">View all industries</a>
						</div>
					</div>
				</div>
			</div>
			<a class="nx-nav__link" href="<?php echo esc_url(home_url('/about/')); ?>">About</a>
			<a class="nx-nav__link" href="<?php echo esc_url(home_url('/insights/')); ?>">Insights</a>
			<a class="nx-nav__link nx-nav__extra" href="<?php echo esc_url(home_url('/contact/')); ?>">Contact</a>
		</nav>
		<div class="nx-header__actions">
			<button type="button" class="nx-search" id="cmd-k-trigger" aria-label="Open search and command palette" title="Press ⌘K to search"><?php sovassa_icon('search'); ?></button>
			<a class="btn nx-btn nx-btn--teal nx-btn--sm nx-cta" href="<?php echo esc_url(home_url('/get-a-quote/')); ?>" title="Start a Project"><span class="nx-cta__text">Start a Project</span><?php sovassa_icon('arrow'); ?></a>
			<button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-menu">
				<span class="nx-bars" aria-hidden="true"><i></i><i></i></span>
				<span class="menu-toggle__label">Menu</span>
			</button>
		</div>
	</div>
</header>
<main id="main">
