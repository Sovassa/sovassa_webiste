<?php
/**
 * Homepage copy. Facts, figures, service links, case studies, FAQs, and founder
 * details still come from the parent's inc/content files.
 *
 * @package SovassaNext
 */

return array(
	'showcase' => array(
		'title' => 'Your customer taps. Everything else just works.',
		'key'   => 'taps', // The word in the title drawn as a key. It presses with the city.
		'text'  => 'We build the apps, websites, and AI behind that tap, then bring you the people who make it.',
		'start' => 'Start a project',
		'work'  => 'See our work',
		'stats' => array('products delivered', 2 => 'countries served'),
		// The services in the 3D city: short label, what its card says, and the side of the phone it stands on. The four numbers
		// place its thin line on the still picture: building x, y, then label x, y, in hundredths of the picture's height from its
		// middle (bin/make-stills.mjs prints them), first for computers, then for phones and tablets. The last word moves one name
		// above its building on small screens. Order matches assets/js/src/stage/city.js.
		'city'  => array(
			'web-development'        => array('Web', array('Order packed, ready to fly', 'Open day and night', 'Stock updated in every shop'), 'right', array(12.6, -17.2, 18, -19.1), array(12.8, -15.7, 18.7, -18)),
			'mobile-app-development' => array('Apps', array('Driver matched, 2 minutes away', 'Your car is outside', 'Paid in one tap'), 'right', array(-0.5, -26, 9.1, -29.2), array(0.7, -25.4, 11.3, -29.3)),
			'ai-automation'          => array('AI', array('Reply drafted for your team', 'Visit booked at 10:00', 'Late question answered'), 'up', array(-27.8, -33.5, -27.4, -36.4), array(-26.8, -33, -26.8, -35.6)),
			'seo'                    => array('SEO', array('Found by people searching', 'New page showing in search', 'A search became a call'), 'left', array(-28, -12.5, -33.5, -10.6), array(-27.9, -10.9, -33.8, -8.7)),
			'ui-ux-design'           => array('Design', array('Screens tested before building', 'New layout approved', 'Every button in its place'), 'right', array(-6.9, -34.7, -1.1, -36.5), array(-3.5, -36.3, 3, -38.6)),
			'google-ads'             => array('Ads', array('Your ad is live', 'New enquiry from an ad', 'Budget moved to what works'), 'left', array(5, 24.3, -2.4, 27.5), array(-1.7, 28.2, -9.3, 31.4)),
			'social-media-marketing' => array('Social', array('This week is approved', 'New comment answered', 'Your post was shared'), 'left', array(-8.1, 10.5, -14.8, 13.2), array(-11.7, 13.9, -18.6, 16.8)),
			'content-marketing'      => array('Content', array('New guide published', 'Article ready to read', 'Case study written'), 'right', array(37.2, 8.4, 42.2, 6.2), array(32.2, 11.9, 34.5, 5.9), 'up'),
		),
		// stop: the name that stands over the place in the city when the taxi drives there.
		'items' => array(
			'taxi'   => array('title' => 'One tap moves the car, the driver, and the payment.', 'text' => 'A ride-hailing system with passenger and driver apps, live tracking, automatic dispatch, and payment at the end of the ride.', 'link' => 'See the taxi platform'),
			'health' => array('title' => 'The doctor is ready. So is the calendar.', 'text' => 'Patients book, meet their doctor on encrypted video, and find their records in one place. Clinics run the day from one calendar.', 'stop' => 'Next stop, the clinic', 'link' => 'See the health platform'),
			'market' => array('title' => 'One payment in. Every vendor paid correctly.', 'text' => 'Vendors list products and sync stock. Payments are held in escrow and split automatically, with shipping tracked to the door.', 'stop' => 'Next stop, the market', 'link' => 'See the marketplace'),
		),
	),
	'services' => array(
		'title'      => 'Build it. Then fill it with customers.',
		'order'      => array('web-development', 'mobile-app-development', 'ai-automation', 'seo', 'ui-ux-design', 'google-ads', 'social-media-marketing', 'content-marketing'),
		'flow'       => array(
			array('A question arrives', 'Can I change my delivery address?'),
			array('AI drafts the answer', 'Yes, until the order ships. You can update it from your account page.'),
			array('A person checks it', 'Approve reply'),
			array('The reply is sent', 'Reply sent and saved'),
		),
		'industries' => 'We know how your customers buy.',
	),
	'process'  => array(
		'title' => 'Watch an idea become an app.',
		'steps' => array(
			array('Plan', 'We turn your goals into a written scope: what gets built, what it needs, and when each part is due.', 'We sign a mutual NDA before you share anything confidential.'),
			array('Design', 'You click through a working prototype before any code is written, so changes are cheap.', 'You approve the prototype before we build.'),
			array('Build', 'Work ships in two-week cycles. Each one ends with a live version you can test yourself.', 'Invoices follow milestones you have seen working.'),
			array('Launch and support', 'We test security, go live, and hand over the code, designs, and accounts.', 'You own everything, and bug fixes are free for 30 days.'),
		),
	),
	'people'   => array(
		'statement' => 'We put the people who build and the people who market in the same room.',
		'text'      => 'Sovassa is led by its two founders. One looks after strategy and clients, the other technology and product.',
		'cta'       => 'Meet Sovassa',
		'quotes'    => array(
			'We established Sovassa to eliminate the gap between what companies build and how they market.',
			'Great digital products are built on uncompromised architecture.',
		),
	),
	'closing'  => array(
		'title' => 'Tell us what you want to build or grow.',
		'text'  => 'A few lines are enough. We reply with a clear next step and, after we talk, a written estimate.',
		'faq'   => 'Questions people ask first',
		'plan'  => 'Already have a website?',
	),
);
