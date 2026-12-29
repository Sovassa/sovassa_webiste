/* Website check: say that it is working, and keep what was typed if the check comes back with an error. */
(function () {
	'use strict';
	var form = document.getElementById('website-check');
	if (!form) return;
	var field = form.elements.address, button = form.querySelector('button'), note = form.querySelector('[role="status"]'), label = button.textContent;
	function store(value) { try { if (value === undefined) return sessionStorage.getItem('sovassa_check'); sessionStorage.setItem('sovassa_check', value); } catch (ignore) {} return ''; }
	if (/[?&]check_error=/.test(location.search) && !field.value) field.value = store() || '';
	form.addEventListener('submit', function (event) {
		if (form.classList.contains('is-busy')) { event.preventDefault(); return; }
		store(field.value);
		form.classList.add('is-busy');
		button.setAttribute('aria-disabled', 'true');
		button.textContent = 'Checking…';
		note.textContent = 'We are opening your website now. This can take up to 30 seconds.';
	});
	// Coming back with the browser's back button must not show a check that never ends.
	window.addEventListener('pageshow', function () {
		form.classList.remove('is-busy');
		button.removeAttribute('aria-disabled');
		button.textContent = label;
		note.textContent = '';
	});
})();
