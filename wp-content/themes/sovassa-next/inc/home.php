<?php
/**
 * Homepage copy for the redesign. Facts, figures, service links, case studies,
 * FAQs, and founder details still come from the parent's inc/content files.
 *
 * @package SovassaNext
 */

return array(
	'hero'       => array(
		'title'  => array('We build your product.', 'Then we bring it customers.'),
		'text'   => 'Websites, mobile apps, and AI tools, plus the SEO and ads that get them found. One team does all of it, so nothing is lost between agencies.',
		'steps'  => array('Design', 'Build', 'Get found', 'Enquiries'),
	),
	'proof'      => array(
		'labels' => array('Digital products delivered', 'Uptime our systems are designed for', 'Countries served', 'Of the code and assets belong to you'),
	),
	'services'   => array(
		'title'  => 'Everything from first sketch to steady enquiries.',
		'text'   => 'Hire us for one service or the whole path. Either way you work with one team and one plan.',
		'groups' => array(
			array('id' => 'build', 'title' => 'Build the product', 'slugs' => array('web-development', 'mobile-app-development', 'ui-ux-design', 'ai-automation')),
			array('id' => 'market', 'title' => 'Bring it customers', 'slugs' => array('seo', 'google-ads', 'social-media-marketing', 'content-marketing')),
		),
	),
	'cases'      => array(
		'title' => 'Work we can walk you through.',
		'items' => array(
			array('theme' => 'health', 'title' => 'Video consultations and bookings on one health platform', 'text' => 'Patients book, meet their doctor on encrypted video, and find their records in one place. Clinics run the same day from one calendar.'),
			array('theme' => 'taxi', 'title' => 'A ride-hailing system for passengers, drivers, and dispatch', 'text' => 'Passenger and driver apps for iOS and Android, with live vehicle tracking, automatic dispatch, and payment at the end of the ride.'),
			array('theme' => 'market', 'title' => 'A marketplace where every vendor gets paid correctly', 'text' => 'Vendors join, list products, and sync stock. Payments are held in escrow and split automatically, with shipping tracked to the door.'),
		),
	),
	'ai'         => array(
		'title' => 'AI that does the repeated work. People who make the calls.',
		'text'  => 'We start with a task your team already repeats, automate that one step, and keep a person in charge of the exceptions. Pick a task, then approve it yourself.',
		'flows' => array(
			array(
				'tab'   => 'Customer questions',
				'steps' => array(
					array('A question arrives', 'It lands in your support inbox.', 'Can I change my delivery address?'),
					array('AI drafts the answer', 'It uses only the documents you approve.', 'Yes, until the order ships. You can update it from your account page.'),
					array('A person checks it', 'Nothing goes out until someone says yes.', 'Approve reply'),
					array('The reply is sent', 'The conversation is saved to your CRM.', 'Reply sent and saved'),
				),
			),
			array(
				'tab'   => 'Invoices',
				'steps' => array(
					array('An invoice lands', 'A PDF reaches your accounts inbox.', 'invoice-2041.pdf'),
					array('AI reads the details', 'Supplier, amount, due date, and order number.', 'Alder Supplies, 1,240.00, due 30 June. Matches order 877.'),
					array('A person checks it', 'Anything that does not match is flagged.', 'Approve invoice'),
					array('It is ready to pay', 'The record is filed in your accounts tool.', 'Filed and scheduled'),
				),
			),
			array(
				'tab'   => 'New leads',
				'steps' => array(
					array('An enquiry comes in', 'From your website, an ad, or WhatsApp.', 'We need an online store before summer.'),
					array('AI sorts it', 'It notes the service, the budget, and the urgency.', 'Web development. High urgency. Budget not given yet.'),
					array('A person checks it', 'The right teammate gets it with a summary.', 'Assign to Asha'),
					array('Follow-up is booked', 'The call goes into the calendar.', 'Call booked, Tuesday 10:00'),
				),
			),
		),
		'cta'   => 'See AI and automation',
	),
	'why'        => array(
		'statement' => 'Most companies hire one team to build and another to promote, then spend the year translating between them. We put both in the same room.',
		'lanes'     => array('Your idea', 'Customers'),
		'columns'   => array('Two agencies', 'Sovassa'),
		'rows'      => array(
			array('The plan', 'Each agency writes its own', 'One plan covers the product and its marketing'),
			array('Launch', 'Marketing starts after the site is finished', 'Pages are built for search and ads from day one'),
			array('Reporting', 'Two reports that rarely agree', 'One report, from first visit to enquiry'),
			array('When something slips', 'Each side points at the other', 'One named person owns it'),
		),
		'audit'     => array(
			'title' => 'Already have a website?',
			'text'  => 'We will check its speed, security, and how well it turns visitors into enquiries, and send you what we find. It is free.',
			'cta'   => 'Request a free audit',
		),
	),
	'process'    => array(
		'title' => 'How an idea becomes a live product.',
		'steps' => array(
			array('Plan', 'We turn your goals into a written scope: what gets built, how it works, what it needs, and when each part is due.', 'Written scope and architecture'),
			array('Design', 'You click through a working prototype before any code is written, so changes are cheap and nothing is a surprise.', 'Clickable prototype'),
			array('Build', 'Work ships in two-week cycles. Each one ends with a live version on a private link that you can test yourself.', 'A working demo every two weeks'),
			array('Launch and support', 'We test security, go live, and hand over all the code. Then we fix any bugs free for 30 days.', 'Full ownership and a 30-day warranty'),
		),
	),
	'promises'   => array(
		'title' => 'Four promises, in the contract.',
		'text'  => 'Every agreement we sign includes these. Read them now, not after you have paid.',
		'paper' => 'What every agreement includes',
		'items' => array(
			array('title' => 'You own everything', 'mark' => 'Code, designs, and accounts are yours.', 'text' => 'You get full repository access and no lock-in.'),
			array('title' => 'Your idea stays private', 'mark' => 'We sign a mutual NDA', 'text' => 'before you share anything confidential.'),
			array('title' => 'You pay for progress', 'mark' => 'Invoices follow milestones', 'text' => 'that you have seen working and signed off.'),
			array('title' => 'Fixes after launch are free', 'mark' => 'For 30 days we fix bugs', 'text' => 'and watch stability at no extra cost.'),
		),
	),
	'industries' => array(
		'title' => 'We know how your customers buy.',
		'text'  => 'A clinic, a store, and a software company each sell differently. We plan the product and its marketing around that.',
		'lines' => array(
			'industries/professional-services' => 'Pages that name the work a client can hire you for.',
			'industries/ecommerce'             => 'Stores and campaigns that describe the same products.',
			'industries/healthcare'            => 'A clear, careful next step for every patient.',
			'industries/education'             => 'Help students find the program that fits them.',
			'industries/real-estate'           => 'Listings people can compare and leads you can follow up.',
			'industries/software-and-startups' => 'A website that keeps up with the product.',
			'industries/saas'                  => 'Marketing that matches what people see after sign-up.',
			'industries/startups'              => 'A first release that teaches you what to build next.',
			'industries/fintech'               => 'Money products explained clearly enough to trust.',
		),
	),
	'models'     => array(
		'title' => 'Three ways to start.',
		'text'  => 'Each one begins with a free consultation and a written scope. Tell us where you are and we will point to the closest fit.',
		'asks'  => array('I have something to build', 'I need more customers', 'I need a long-term team'),
	),
	'founders'   => array(
		'title'  => 'You deal with the people who run the company.',
		'text'   => 'Sovassa is led by its two founders. One looks after strategy and clients, the other technology and product.',
		'quotes' => array(
			'We established Sovassa to eliminate the gap between what companies build and how they market.',
			'Great digital products are built on uncompromised architecture.',
		),
	),
	'insights'   => array('title' => 'Useful reading before you hire anyone.'),
	'faq'        => array('title' => 'Questions people ask first.', 'text' => 'Something else on your mind? Ask us directly, and a person will answer.'),
	'contact'    => array(
		'title' => 'Tell us what you want to build or grow.',
		'text'  => 'A few lines are enough to start.',
		'next'  => array('We read your message and tell you whether we can help.', 'You get a rough cost range and the next step.', 'If it fits, we agree a written scope before any work begins.'),
	),
);
