'use strict';

import { cursor } from 'uci';
import { stat } from 'fs';

const CONFIG = 'fh_animations';
const ASSET_DIR = '/www/luci-static/foxhound-animated';
const EFFECTS = [
	{ id: 'waves', label: 'Waves' },
	{ id: 'birds', label: 'Birds' },
	{ id: 'net', label: 'Net' },
	{ id: 'rings', label: 'Rings' }
];

function has_asset(id) {
	return stat(`${ASSET_DIR}/vanta.${id}.min.js`)?.type == 'file';
}

function available_effects() {
	return filter(EFFECTS, (effect) => has_asset(effect.id));
}

function is_available(id) {
	return length(filter(EFFECTS, (effect) => effect.id == id)) > 0 && has_asset(id);
}

function rpc_list() {
	let c = cursor();
	let current = c.get(CONFIG, 'settings', 'effect');

	return {
		effects: available_effects(),
		current: is_available(current) ? current : 'none',
		dashboard: c.get(CONFIG, 'settings', 'dashboard') != '0',
		login: c.get(CONFIG, 'settings', 'login') != '0'
	};
}

function rpc_set(args) {
	let effect = args.effect;

	if (effect != 'none' && !is_available(effect))
		return { success: false, error: 'invalid effect' };

	if (effect != 'none' && !args.dashboard && !args.login)
		return { success: false, error: 'no page selected' };

	let c = cursor();

	if ((c.get(CONFIG, 'settings') == null && !c.set(CONFIG, 'settings', 'general')) ||
	    !c.set(CONFIG, 'settings', 'effect', effect) ||
	    !c.set(CONFIG, 'settings', 'dashboard', args.dashboard ? '1' : '0') ||
	    !c.set(CONFIG, 'settings', 'login', args.login ? '1' : '0') ||
	    !c.commit(CONFIG)) {
		c.revert(CONFIG);
		return { success: false, error: 'write failed' };
	}

	return { success: true };
}

return {
	'fh_animations': {
		list: {
			call: () => rpc_list()
		},
		set: {
			args: { effect: '', dashboard: false, login: false },
			call: (request) => rpc_set(request.args)
		}
	}
};
