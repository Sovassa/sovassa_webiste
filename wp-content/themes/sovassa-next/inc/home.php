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
		'text'  => 'We build the apps, websites, and AI behind that tap, then bring you the people who make it.',
		'start' => 'Start a project',
		'work'  => 'See our work',
		'stats' => array('products delivered', 2 => 'countries served'),
		'taps'  => array('Book a clinic visit', 'Call a taxi', 'Send a shop order'),
		'items' => array(
			'taxi'   => array('title' => 'One tap moves the car, the driver, and the payment.', 'text' => 'A ride-hailing system with passenger and driver apps, live tracking, automatic dispatch, and payment at the end of the ride.', 'link' => 'See the taxi platform'),
			'health' => array('title' => 'The doctor is ready. So is the calendar.', 'text' => 'Patients book, meet their doctor on encrypted video, and find their records in one place. Clinics run the day from one calendar.', 'link' => 'See the health platform'),
			'market' => array('title' => 'One payment in. Every vendor paid correctly.', 'text' => 'Vendors list products and sync stock. Payments are held in escrow and split automatically, with shipping tracked to the door.', 'link' => 'See the marketplace'),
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
		'text'  => 'A few lines are enough. You get a rough cost range and the next step.',
		'faq'   => 'Questions people ask first',
		'plan'  => 'Already have a website?',
	),
);
