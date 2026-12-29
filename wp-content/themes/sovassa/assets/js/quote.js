/**
 * Quote page: three steps, the time to finish, and the hidden fields that carry the choices.
 *
 * @package Sovassa
 */
(function () {
	'use strict';

	var root = document.querySelector('.quote-estimator-layout');
	if (!root) return;

	var form = document.getElementById('quote-form');
	var SAVED = 'sovassa_quote';
	// "build" projects can include extra features. The rest is only design or marketing.
	var tracks = {
		web: { name: 'Website', services: ['Web development'], time: 'About 2 months', build: true, note: 'A working version to test at each milestone.' },
		app: { name: 'Mobile or web app', services: ['Mobile or web app'], build: true, note: 'A version to test yourself at each milestone.' },
		both: { name: 'Website and mobile app', services: ['Web development', 'Mobile app'], build: true, note: 'One plan for both, and a version to test at each milestone.' },
		ai: { name: 'AI and automation', services: ['AI and automation'], build: true, note: 'Tested and connected to your tools step by step.' },
		ux: { name: 'Design', services: ['UI/UX design'], note: 'A prototype you can click at each milestone.' },
		growth: { name: 'Marketing and SEO', services: ['SEO', 'Digital marketing'], note: 'Monthly work with a clear report.' }
	};
	var timelines = { urgent: 'As soon as possible', standard: 'This quarter', enterprise: 'This half', planning: 'Planning ahead' };
	var state = { track: 'web', features: [], horizon: 'standard' };

	var trackBtns = Array.prototype.slice.call(root.querySelectorAll('.track-card'));
	var featureBtns = Array.prototype.slice.call(root.querySelectorAll('.feature-chip'));
	var horizonBtns = Array.prototype.slice.call(root.querySelectorAll('.horizon-btn'));
	var featureBox = root.querySelector('[data-features]');
	var servicesBox = document.getElementById('hidden-services-container');
	var timelineInput = document.getElementById('quote-timeline-input');

	function track(event, details) {
		if (typeof window.sovassaTrack === 'function') window.sovassaTrack(event, details);
	}

	function show(id, text) {
		var el = document.getElementById(id);
		if (el && el.textContent !== text) el.textContent = text;
	}

	function pick(buttons, chosen) {
		buttons.forEach(function (btn) {
			var on = btn === chosen;
			btn.classList.toggle('is-active', on);
			btn.setAttribute('aria-checked', on ? 'true' : 'false');
			btn.tabIndex = on ? 0 : -1;
		});
	}

	function update() {
		var current = tracks[state.track], names = [];
		pick(trackBtns, trackBtns.filter(function (b) { return b.dataset.track === state.track; })[0]);
		pick(horizonBtns, horizonBtns.filter(function (b) { return b.dataset.horizon === state.horizon; })[0]);
		if (featureBox) featureBox.hidden = !current.build;
		featureBtns.forEach(function (btn) {
			var on = state.features.indexOf(btn.dataset.feature) !== -1;
			btn.classList.toggle('is-active', on);
			btn.setAttribute('aria-pressed', on ? 'true' : 'false');
			if (on && current.build) names.push(btn.textContent.trim());
		});
		show('est-timeline-val', current.time || (current.build ? 'Depends on the features' : 'Depends on the plan'));
		show('est-milestones-val', (current.time && names.length ? 'Extra features can add to this. ' : '') + current.note + ' You get a written timeline before work starts.');
		show('est-tier-val', current.name);
		show('est-features-val', names.length ? 'With: ' + names.join(', ').toLowerCase() + '.' : (current.build ? 'No extras chosen yet.' : ''));
		if (timelineInput) timelineInput.value = timelines[state.horizon];
		if (servicesBox) {
			servicesBox.textContent = '';
			current.services.concat(names).forEach(function (value) {
				var input = document.createElement('input');
				input.type = 'hidden';
				input.name = 'services[]';
				input.value = value;
				servicesBox.appendChild(input);
			});
		}
	}

	// One choice from a group: click, or arrow keys as radio buttons work.
	function choices(buttons, key, data, event) {
		function choose(btn) {
			state[key] = btn.dataset[data];
			update();
			track(event, { event_category: 'Estimator', choice: state[key] });
		}
		buttons.forEach(function (btn, i) {
			btn.addEventListener('click', function () { choose(btn); });
			btn.addEventListener('keydown', function (e) {
				var move = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
				if (!move) return;
				e.preventDefault();
				var next = buttons[(i + move + buttons.length) % buttons.length];
				choose(next);
				next.focus();
			});
		});
	}
	choices(trackBtns, 'track', 'track', 'estimator_track_selected');
	choices(horizonBtns, 'horizon', 'horizon', 'estimator_horizon_selected');
	featureBtns.forEach(function (btn) {
		btn.addEventListener('click', function () {
			var i = state.features.indexOf(btn.dataset.feature);
			if (i === -1) state.features.push(btn.dataset.feature); else state.features.splice(i, 1);
			update();
			track('estimator_module_toggled', { event_category: 'Estimator', module_id: btn.dataset.feature, action: i === -1 ? 'add' : 'remove' });
		});
	});

	// Steps. A class hides them, not the hidden attribute: main.js leaves [hidden] fields out of the saved draft.
	var steps = form ? Array.prototype.slice.call(form.querySelectorAll('[data-step]')) : [];
	var now = 0;
	function go(to, quiet) {
		now = Math.max(0, Math.min(steps.length - 1, to));
		steps.forEach(function (step, i) { step.classList.toggle('is-off', i !== now); });
		form.style.setProperty('--step', (now + 1) / steps.length);
		var count = form.querySelector('[data-step-now]');
		if (count) count.textContent = now + 1;
		if (quiet) return;
		var title = steps[now].querySelector('h3');
		title.focus({ preventScroll: true });
		if (form.getBoundingClientRect().top < 80) form.scrollIntoView({ block: 'start', behavior: 'instant' });
		track('quote_step', { event_category: 'Estimator', step: now + 1 });
	}
	// The first field in a step that still needs an answer.
	function missing(step) {
		return Array.prototype.filter.call(step.querySelectorAll('input, textarea'), function (field) { return field.willValidate && !field.checkValidity(); })[0];
	}
	function forward() {
		var field = missing(steps[now]);
		if (field) field.reportValidity(); else go(now + 1);
	}
	if (steps.length) {
		form.classList.add('is-steps');
		form.addEventListener('click', function (e) {
			if (e.target.closest('[data-step-next]')) forward();
			if (e.target.closest('[data-step-back]')) go(now - 1);
		});
		form.addEventListener('keydown', function (e) {
			if (e.key === 'Enter' && e.target.matches('input') && now < steps.length - 1) { e.preventDefault(); forward(); }
		});
		form.addEventListener('submit', function () {
			try { sessionStorage.setItem(SAVED, JSON.stringify(state)); } catch (ignore) {}
			track('generate_lead_attempt', { event_category: 'Lead Generation', track_id: state.track, modules_count: state.features.length, horizon: state.horizon });
		});
		go(0, true);
	}

	// A link can choose the project type, as the New Year pop-up does.
	var need = new URLSearchParams(location.search).get('need');
	if (need && Object.prototype.hasOwnProperty.call(tracks, need)) state.track = need;

	// After an error the choices come back, and the step that needs attention opens. main.js brings back the text.
	var error = new URLSearchParams(location.search).get('form_error');
	var saved = null;
	try { saved = error && JSON.parse(sessionStorage.getItem(SAVED)); sessionStorage.removeItem(SAVED); } catch (ignore) {}
	if (saved && tracks[saved.track] && timelines[saved.horizon] && Array.isArray(saved.features)) state = saved;
	if (error && steps.length) go(error === 'objective' ? 1 : steps.length - 1, true);
	update();
})();
