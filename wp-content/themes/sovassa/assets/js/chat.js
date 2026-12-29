/**
 * The chat. It finds answers in the site's own content (inc/assistant.php), in the browser.
 * No outside service. Everything is added as text, never as HTML.
 *
 * @package Sovassa
 */
(function () {
	'use strict';

	var setup = window.SovassaChat;
	var opener = document.getElementById('ai-copilot-trigger');
	var drawer = document.getElementById('ai-copilot-drawer');
	var box = document.getElementById('ai-copilot-messages');
	var form = document.getElementById('ai-copilot-form');
	var field = document.getElementById('ai-copilot-input');
	if (!setup || !opener || !drawer || !box || !form || !field) return;

	var CALL = { label: 'Book a Google Meet call', modal: 'booking' };
	var REVIEW = { label: 'Get a free review', modal: 'audit' };
	var QUOTE = { label: 'Tell us about your project', url: '/get-a-quote/' };
	var WORK = { label: 'See our work', url: '/work/' };

	// Answers written for the chat. The first one whose pattern matches wins, before the site's own FAQs are searched.
	var TOPICS = [
		{ id: 'hello', test: /^(hi+|hello|hey|hola|namaste|good (morning|afternoon|evening))\b[\s!.,]*(there|sovassa)?[\s!.,]*$/, text: 'Hello! Ask me about our services, how long a project takes, or our past work.', next: ['What do you do?', 'How long does it take?', 'Can I see your work?'] },
		{ id: 'thanks', test: /^(thanks?|thank you|thx|great|ok(ay)?|perfect|cool)\b[\s\w!.,]{0,20}$/, text: 'You are welcome. Is there anything else you would like to know?', actions: [CALL, QUOTE] },
		{ id: 'whatsapp-auto', test: /\bwhats ?app\b.*\b(automat\w*|bots?|chat ?bots?|replies|api|for my|business)\b|\b(automate|bot|chat ?bot)\b.*\bwhats ?app\b/, text: 'Yes. We set up instant replies, bookings, and order updates on WhatsApp, and a person takes over when needed.', actions: [{ label: 'WhatsApp automation', url: '/whatsapp-automation/' }, QUOTE] },
		{ id: 'human', test: /\b(human|real person|someone|agent|representative|whats ?app|phone number|email address|contact (you|details|info)|talk to|speak (to|with))\b/, text: 'Of course. Message us on WhatsApp, or choose a time and we will send you a Google Meet link. We reply within one working day.', actions: [CALL, { label: 'WhatsApp', whatsapp: true }, { label: 'Contact page', url: '/contact/' }] },
		{ id: 'hire', test: /\bhire\b.*\b(developers?|designers?|programmers?|engineers?|testers?|team|coders?)\b|\bdedicated (team|developers?)\b|\bstaff augmentation\b/, text: 'Yes. You can add developers, designers, or testers to your team, month by month. You meet them first, and you own the code.', actions: [{ label: 'Hire developers', url: '/hire-developers/' }, CALL] },
		{ id: 'care', test: /\b(maintenance|maintain|look after|support plan|after launch|amc)\b/, text: 'Bug fixes are free for 30 days after we launch. After that we can look after your website or app each month, even if another company built it.', actions: [{ label: 'Website and app care', url: '/website-app-maintenance/' }, QUOTE] },
		{ id: 'call', test: /\b(book|schedule|arrange|set up)\b.*\b(call|meeting|meet|demo|time|slot)\b|\b(google meet|video call|appointment with you|meeting)\b/, text: 'Choose a day and time that suits you. The call takes 15 minutes, and we send you the Google Meet link.', actions: [CALL] },
		{ id: 'price', test: /\b(cost|costs|price|prices|pricing|quote|budget|how much|charge|charges|rates?|fees?|expensive|cheap|estimate)\b/, not: /cost per lead|ads? account/, text: 'It depends on what you need built. Tell us a little about it and we send a written estimate with a fixed scope, so you know the full cost before work starts. The first call is free.', actions: [QUOTE, CALL] },
		{ id: 'time', test: /\b(how long|how soon|timelines?|deadline|how fast|how quickly|(how many|in \d+) (days|weeks|months)|duration)\b/, not: /\bseo\b|ranking/, text: 'A website takes about 2 months. For mobile apps, AI tools, and larger web apps, the time depends on the features you choose. You get a written timeline before any work starts.', actions: [QUOTE], next: ['How does a project run?', 'What happens after launch?'] },
		{ id: 'process', test: /\b(process|steps|stages|how (do|does) (you|it|a project|the project) (work|run|go)|sprints?|milestones?)\b/, text: 'Four steps. We plan and write down the scope. We design a prototype you can click. We build in two-week cycles, each ending with a version you can test. Then we launch, and bug fixes are free for 30 days.', next: ['How long does it take?', 'Who owns the code?'], actions: [QUOTE] },
		{ id: 'private', test: /\b(nda|confidential|secret|steal|private|privacy)\b/, not: /patient|content sent/, text: 'We sign a mutual NDA before you share anything confidential.', actions: [CALL] },
		{ id: 'reviews', test: /\b(reviews?|testimonials?|ratings?|references?|clutch|goodfirms)\b/, text: 'You can find us on Clutch, GoodFirms, and Google, linked from our homepage. Our case studies show what we built and what changed.', actions: [WORK] },
		{ id: 'work', test: /\b(portfolio|case stud(y|ies)|past work|your work|previous (work|projects)|examples?|clients?\b.*\bworked)\b/, not: /taxi|ride|health|doctor|clinic|market ?place|vendor/, text: 'We can show you three products: a health platform with video visits, a taxi app that finds a driver in under 3 seconds, and a marketplace that splits payments between vendors.', actions: [{ label: 'Health', url: '/work/healthcare/' }, { label: 'Taxi', url: '/work/ride-hailing/' }, { label: 'Marketplace', url: '/work/marketplace/' }] },
		{ id: 'review', test: /\b(audit|review my|check my|(web ?)?site check|test my (web ?)?site|second opinion|slow (web)?site)\b/, text: 'A senior engineer can look at your website, app, or plan and tell you what to fix first. It is free and takes 15 minutes. You can also check a homepage yourself in under a minute.', actions: [{ label: 'Check my website', url: '/website-check/' }, REVIEW] },
		{ id: 'jobs', test: /\b(jobs?|career|careers|hiring|interns?|internships?|vacanc(y|ies))\b/, text: 'You can see how we hire, and introduce yourself, on our careers page.', actions: [{ label: 'Careers', url: '/careers/' }] },
		{ id: 'services', test: /\b(what (do|can) you (do|offer|build)|(your|which|what|all) services|offer)\b/, text: 'We build websites, mobile apps, and AI tools, and we bring customers to them with SEO, content, social media, and ads. You can hire us for one job or for everything together.', actions: [{ label: 'All services', url: '/services/' }], next: ['I need a website', 'I need a mobile app', 'I want more customers'] },
		{ id: 'places', test: /\b(uk|united kingdom|britain|england|london|usa|america|united states|canada|toronto|uae|dubai|abu dhabi|saudi|riyadh|qatar|kuwait|gulf|middle east|australia|sydney|melbourne|perth|countr(y|ies)|time ?zones?|abroad|overseas|zirakpur|chandigarh)\b/, text: 'Yes, we work with clients in different countries. Our office is in Zirakpur, India, and we plan video calls around your day.', actions: [{ label: 'Find your country', url: '/where-we-work/' }, CALL] },
		{ id: 'mvp', test: /^what(s| is| does) (an? )?mvp\b/, text: 'An MVP is the smallest version of a product that lets real people finish one useful job. You learn from it before you build the rest.', actions: [{ label: 'MVP vs full product', url: '/mvp-vs-full-product/' }, { label: 'Build your first app', url: '/first-app/' }] },
		{ id: 'first-app', test: /\b(start ?ups?|founders?|mvp|first app|app idea|have an idea)\b/, not: /^what is/, text: 'We help founders choose the one job a first app must do well, then design it, build it, and get it into the stores.', actions: [{ label: 'Build your first app', url: '/first-app/' }, QUOTE], next: ['Who owns the app and the code?'] },
		{ id: 'marketplace', test: /\bmulti-? ?vendor\b|\bmarket ?place\b/, text: 'Yes, we build marketplaces. One we built checks new vendors automatically and splits each payment between them. Vendor sales grew 140% in six months.', actions: [{ label: 'Marketplace development', url: '/marketplace-development/' }, { label: 'See the marketplace', url: '/work/marketplace/' }, QUOTE] },
		{ id: 'taxi', test: /\b(uber|ola|lyft|taxi|cab|ride-? ?(hailing|sharing|booking))\b/, text: 'Yes. We built a taxi platform with a passenger app, a driver app, and live tracking. It finds a driver in under 3 seconds.', actions: [{ label: 'Taxi app development', url: '/taxi-app-development/' }, { label: 'See the taxi platform', url: '/work/ride-hailing/' }, QUOTE] },
		{ id: 'health', test: /\b(telehealth|telemedicine|clinic|hospital|doctors?|patients?)\b.*\b(app|website|platform|system|software|booking)\b|\b(app|website|platform|system|software|booking)\b.*\b(telehealth|telemedicine|clinic|hospital|doctors?|patients?)\b/, text: 'Yes. We built a health platform where patients book a visit, meet the doctor on encrypted video, and find their records in one place.', actions: [{ label: 'Telemedicine apps', url: '/telemedicine-app-development/' }, { label: 'See the health platform', url: '/work/healthcare/' }, QUOTE] },
		{ id: 'redesign', test: /\b(redesign|revamp|rebuild|refresh|take over|modernis?ze?)\b/, text: 'Yes. We first check what you have and how well it works, then tell you what to keep, what to fix, and what to rebuild.', actions: [REVIEW, QUOTE] },
		{ id: 'shop', test: /\b(shopify|woocommerce|e-?commerce|online (shop|store)|(shop|store)s?)\b.*|\bsell online\b/, not: /app store|play store/, text: 'Yes. We build online shops, including on Shopify, and run the search and ads that bring buyers to them.', actions: [{ label: 'Ecommerce', url: '/industries/ecommerce/' }, QUOTE] },
		{ id: 'ai', test: /\b(chat ?bots?|ai (agent|assistant|tool)s?|automate|automation)\b/, not: /^what is/, text: 'Yes. We build AI assistants that draft replies and answer common questions, and we automate repeated work between your tools. A person can still approve before anything is sent.', actions: [{ label: 'AI and automation', url: '/ai-automation/' }, QUOTE] },
		{ id: 'customers', test: /\b(more|get|bring|find) (new )?(customers|clients|leads|sales|enquiries|traffic)\b|\brank(ing)?\b.*\bgoogle\b|\bgoogle\b.*\brank(ing)?\b|\b(marketing|advertis\w+) (help|agency|service|for my)\b/, text: 'We can help people find you through search, content, social media, and ads. We usually start by checking your site and how people find it today.', actions: [{ label: 'SEO', url: '/seo/' }, { label: 'Digital marketing', url: '/digital-marketing/' }, REVIEW] },
		{ id: 'app', test: /\b(need|want|build|make|create|develop)\b.*\b(apps?|application)\b/, text: 'We design and build apps for iPhone and Android, from the first prototype to the store release. The time depends on the features you choose.', actions: [{ label: 'Mobile apps', url: '/mobile-app-development/' }, QUOTE], next: ['Should we build native or cross-platform?'] },
		{ id: 'website', test: /\b(need|want|build|make|create|design)\b.*\b(website|web ?site|landing page|web page)\b/, text: 'We design, build, and launch websites that are ready for search from the first page. A website takes about 2 months.', actions: [{ label: 'Web development', url: '/web-development/' }, QUOTE], next: ['Do you build in WordPress?'] }
	];

	// Different words for the same thing, so "uber" finds the taxi platform.
	var SAME = {
		uber: 'taxi', cab: 'taxi', ola: 'taxi', lyft: 'taxi', ride: 'taxi', driver: 'taxi', hailing: 'taxi',
		doctor: 'healthcare', hospital: 'healthcare', clinic: 'healthcare', medical: 'healthcare', health: 'healthcare', patient: 'healthcare', telehealth: 'healthcare', telemedicine: 'healthcare',
		shop: 'ecommerce', store: 'ecommerce', shopify: 'ecommerce', amazon: 'marketplace', vendor: 'marketplace', seller: 'marketplace', multivendor: 'marketplace',
		site: 'website', webpage: 'website', web: 'website', app: 'mobile', application: 'mobile', ios: 'mobile', iphone: 'mobile', android: 'mobile', flutter: 'mobile', apps: 'mobile',
		chatbot: 'ai', bot: 'ai', automate: 'ai', automation: 'ai', gpt: 'ai', artificial: 'ai',
		google: 'google', ranking: 'seo', rank: 'seo', search: 'seo', customer: 'marketing', lead: 'marketing', enquiry: 'marketing', promote: 'marketing', advertise: 'ads', advertising: 'ads', ppc: 'ads',
		instagram: 'social', facebook: 'social', linkedin: 'social', logo: 'design', ux: 'design', ui: 'design', figma: 'design', designer: 'design',
		school: 'education', university: 'education', college: 'education', property: 'estate', realtor: 'estate', bank: 'fintech', finance: 'fintech', startup: 'startups', own: 'owns', owner: 'owns', ownership: 'owns', country: 'countries', usa: 'countries', uk: 'countries', dubai: 'countries', canada: 'countries', australia: 'countries', support: 'live', maintenance: 'live', launch: 'live', redesign: 'existing', rebuild: 'existing', takeover: 'existing', wordpress: 'wordpress'
	};
	var SKIP = ' a an and any are as at be can do does for from get have how i if in is it me my need of on or our please should so that the their there they this to us want was we what when where which who will with would you your am im looking help make build create about tell know like some just also service services sovassa company project more happens after ';

	function words(text) {
		var seen = {};
		return text.toLowerCase().replace(/e-?commerce/g, 'ecommerce').replace(/multi-vendor/g, 'multivendor').replace(/[^a-z0-9 ]+/g, ' ').split(' ').map(function (w) {
			if (SKIP.indexOf(' ' + w + ' ') !== -1) return '';
			if (SAME[w]) return SAME[w];
			var one = w.length > 3 && !/ss$/.test(w) ? w.replace(/ies$/, 'y').replace(/s$/, '') : w;
			return SAME[one] || one;
		}).filter(function (w) {
			if (!w || seen[w]) return false;
			seen[w] = true;
			return true;
		});
	}

	var answers = null, loading = null, rare = {};
	function load() {
		if (!loading) {
			loading = fetch(setup.answers).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (list) {
				answers = list;
				list.forEach(function (item) {
					item.inQ = words(item.q);
					item.inAbout = words(item.about);
					item.inA = words(item.a);
					words(item.q + ' ' + item.about + ' ' + item.a).forEach(function (w) { rare[w] = (rare[w] || 0) + 1; });
				});
			}).catch(function () { loading = null; });
		}
		return loading;
	}

	// The best answers from the site. A rare word that matches counts more than a common one.
	function search(text) {
		var asked = words(text), total = 0;
		if (!answers || !asked.length) return [];
		function weight(w) { return Math.log(1 + answers.length / (rare[w] || 0.5)); }
		asked.forEach(function (w) { total += weight(w); });
		return answers.map(function (item) {
			var score = 0;
			asked.forEach(function (w) {
				score += weight(w) * (item.inQ.indexOf(w) !== -1 ? 1 : item.inAbout.indexOf(w) !== -1 ? 0.9 : item.inA.indexOf(w) !== -1 ? 0.45 : 0);
			});
			// Between equals, the shorter question is about less else.
			return { item: item, score: score / total - item.inQ.length * 0.012 };
		}).filter(function (r) { return r.score > 0.42; }).sort(function (a, b) { return b.score - a.score; }).map(function (r) { return r.item; });
	}

	// The seasonal offer comes from inc/season.php and answers only while it runs.
	var season = setup.offer;
	if (season) {
		TOPICS.splice(2, 0, { id: 'offer', test: /\b(discounts?|coupons?|promo(tion)?s?|deals?|new year|special offers?|(any|the|your|this|an) offers?|on offer)\b|\b27 ?(%|percent)/, not: /\bservices? (do )?you offer\b/, text: season.text, actions: [{ label: 'Get 27% off', url: season.url }, CALL] });
	}

	function reply(text) {
		var plain = text.toLowerCase().replace(/[’']/g, '').trim();
		var topic = TOPICS.filter(function (t) { return !(t.id === 'offer' && Date.now() > season.until * 1000) && t.test.test(plain) && !(t.not && t.not.test(plain)); })[0];
		if (topic) return topic;
		var found = search(text);
		if (found.length) {
			var best = found[0], actions = [];
			if (best.url) actions.push({ label: best.link, url: best.url });
			actions.push(QUOTE);
			return { id: 'site', text: best.a, actions: actions, next: found.slice(1).filter(function (f) { return /\?$/.test(f.q) && f.q !== best.q && !/this service|do we start/i.test(f.q); }).slice(0, 2).map(function (f) { return f.q; }) };
		}
		return { id: 'unknown', text: 'I do not have an answer to that. Send it to our team on WhatsApp and a person will reply, or choose a time to talk.', actions: [{ label: 'Send on WhatsApp', whatsapp: true, say: text }, CALL] };
	}

	function el(tag, name, text) {
		var node = document.createElement(tag);
		if (name) node.className = name;
		if (text) node.textContent = text;
		return node;
	}

	function whatsapp(say) {
		if (!say) return setup.whatsapp;
		var url = new URL(setup.whatsapp);
		url.searchParams.set('text', 'Hello Sovassa, I have a question: ' + say);
		return url.href;
	}

	function add(from, message) {
		var msg = el('div', 'ai-msg ai-msg--' + from), content = el('div', 'ai-msg__content');
		content.appendChild(el('p', '', message.text));
		msg.appendChild(content);
		if (message.actions) {
			var row = el('div', 'ai-msg__actions');
			message.actions.forEach(function (action) {
				var button = el(action.modal ? 'button' : 'a', 'ai-cta-btn', action.label);
				if (action.modal) {
					button.type = 'button';
					button.setAttribute('data-open-modal', action.modal);
				} else if (action.whatsapp) {
					button.href = whatsapp(action.say);
					button.target = '_blank';
					button.rel = 'noopener noreferrer';
				} else {
					button.href = setup.home + action.url;
				}
				row.appendChild(button);
			});
			msg.appendChild(row);
		}
		if (message.next && message.next.length) {
			var chips = el('div', 'ai-copilot__chips');
			message.next.forEach(function (question) {
				var chip = el('button', 'ai-chip', question);
				chip.type = 'button';
				chips.appendChild(chip);
			});
			msg.appendChild(chips);
		}
		box.appendChild(msg);
		// Show a long answer from its first line.
		box.scrollTop = from === 'user' ? box.scrollHeight : Math.min(box.scrollHeight, msg.offsetTop - box.offsetTop - 60);
	}

	var busy = false;
	function ask(text) {
		if (busy) return;
		busy = true;
		add('user', { text: text });
		var typing = el('div', 'ai-typing');
		typing.setAttribute('aria-hidden', 'true');
		for (var i = 0; i < 3; i++) typing.appendChild(el('span'));
		box.appendChild(typing);
		box.scrollTop = box.scrollHeight;
		Promise.all([load(), new Promise(function (done) { setTimeout(done, 400); })]).then(function () {
			var answer = reply(text);
			typing.remove();
			add('bot', answer);
			busy = false;
			// The topic only. What people type can be personal, so it never goes to analytics.
			if (typeof window.sovassaTrack === 'function') window.sovassaTrack('ai_copilot_query', { topic: answer.id });
		});
	}

	function toggle(open) {
		var show = open === undefined ? drawer.hidden : open;
		if (show === !drawer.hidden) return;
		drawer.hidden = !show;
		drawer.setAttribute('aria-hidden', show ? 'false' : 'true');
		opener.setAttribute('aria-expanded', show ? 'true' : 'false');
		if (!show) { opener.focus(); return; }
		load();
		field.focus();
		if (typeof window.sovassaTrack === 'function') window.sovassaTrack('ai_copilot_opened', { page_path: window.location.pathname });
	}
	window.sovassaChat = toggle;

	opener.addEventListener('click', function () { toggle(); });
	document.getElementById('ai-copilot-close').addEventListener('click', function () { toggle(false); });
	drawer.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); toggle(false); } });
	box.addEventListener('click', function (e) {
		var chip = e.target.closest('.ai-chip');
		if (chip) ask(chip.textContent.trim());
	});
	form.addEventListener('submit', function (e) {
		e.preventDefault();
		var text = field.value.trim().slice(0, 300);
		if (!text || busy) return;
		field.value = '';
		ask(text);
	});
})();
