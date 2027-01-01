(function () {
	'use strict';

	var select = document.getElementById('fh-animations-select');
	var button = document.getElementById('fh-animations-apply');
	var dashboard = document.getElementById('fh-animations-dashboard');
	var login = document.getElementById('fh-animations-login');
	var problem = document.getElementById('fh-animations-error');

	if (!select || !button || !dashboard || !login || !problem)
		return;

	function showProblem() {
		var note = document.getElementById('fh-animations-note');
		var status = document.documentElement.getAttribute('data-fh-animations');
		var text = '';

		if (status === 'load-failed')
			text = _('Animation files could not be loaded. Check /www/luci-static/foxhound-animated and its permissions.');
		else if (status === 'start-failed')
			text = _('This browser could not start WebGL. Enable hardware acceleration and reload.');
		else if (!status && select.getAttribute('data-current') !== 'none' &&
			select.getAttribute('data-dashboard') === '1' && !document.getElementById('fh-animations-bg'))
			text = _('The theme does not load the animation. Update the FoxHound theme.');

		note.textContent = text;
		note.hidden = !text;
	}

	document.addEventListener('fh-animations-status', showProblem);
	window.addEventListener('load', showProblem);

	Promise.all([ L.require('ui'), L.require('rpc') ]).then(function (modules) {
		var ui = modules[0];
		var rpc = modules[1];
		var callList = rpc.declare({ object: 'fh_animations', method: 'list', reject: true });
		var callSet = rpc.declare({ object: 'fh_animations', method: 'set', params: [ 'effect', 'dashboard', 'login' ], reject: true });

		function notify(title, text, className, modalClass) {
			ui.showModal(title, [ E('p', { 'class': className }, [ text ]) ], modalClass);
		}

		function fail(text) {
			ui.hideModal();
			problem.textContent = text;
			problem.hidden = false;
		}

		function option(value, label, current) {
			return E('option', { 'value': value, 'selected': value === current ? '' : null }, [ label ]);
		}

		function fill(reply) {
			var effects = reply && Array.isArray(reply.effects) ? reply.effects : [];
			var current = reply && typeof reply.current === 'string' ? reply.current : 'none';
			var options = [ option('none', _('None'), current) ];

			effects.forEach(function (effect) {
				if (effect && typeof effect.id === 'string' && typeof effect.label === 'string')
					options.push(option(effect.id, effect.label, current));
			});

			select.replaceChildren.apply(select, options);
			dashboard.checked = !reply || reply.dashboard !== false;
			login.checked = !reply || reply.login !== false;
			button.disabled = false;
		}

		function apply() {
			if (!dashboard.checked && !login.checked)
				return fail(_('Select Dashboard, Login Page or both.'));

			button.disabled = true;
			notify(_('Please Wait...'), _('Applying background...'), 'spinning', 'fh-wait');

			callSet(select.value, dashboard.checked, login.checked).then(function (reply) {
				if (!reply || !reply.success) {
					button.disabled = false;
					return fail(_('The device rejected this request.'));
				}

				notify('', _('Background updated! Reloading...'), 'spinning', 'success-upload');
				window.setTimeout(function () {
					window.location.replace(window.location.pathname + '?t=' + Date.now());
				}, 1500);
			}).catch(function () {
				button.disabled = false;
				fail(_('Network error while applying the background.'));
			});
		}

		button.addEventListener('click', apply);

		callList().then(fill).catch(function () {
			select.replaceChildren(E('option', { 'value': '' }, [ _('Failed to load animations') ]));
		});
	});
})();
