'use strict';

import { cursor } from 'uci';
import { readfile, stat, lstat, lsdir, mkdir, unlink, rename, chmod, open } from 'fs';

const ABOUT_MAX_LEN = 30;
const ABOUT_MAX_BYTES = 120;
const TASKBAR_MAX_ITEMS = 16;
const TASKBAR_PATH_MAX_LEN = 128;
const UPLOAD_DIR = '/www/luci-static/foxhound/resources/upload';
const WEB_PREFIX = '/luci-static/foxhound/resources/upload';
const PALETTE_DIR = '/www/luci-static/foxhound/resources/css/palette';
const PALETTE_ID_MAX_LEN = 64;
const MAX_IMAGE_SIZE = 4194304;
const TMP_LOGO = '/tmp/foxhound-logo.tmp';
const TMP_LOGIN_LOGO = '/tmp/foxhound-login-logo.tmp';
const TMP_BG_MAIN = '/tmp/foxhound-bg-main.tmp';
const TMP_BG_LOGIN = '/tmp/foxhound-bg-login.tmp';

let seq = 0;

function ok_reply() {
	return { success: true };
}

function err_reply(msg) {
	return { success: false, error: msg };
}

function uci_ensure_section(c) {
	if (c.get('foxhound', 'settings') != null)
		return true;
	return !!c.set('foxhound', 'settings', 'general');
}

function uci_commit_reply(c) {
	if (c.commit('foxhound'))
		return ok_reply();
	c.revert('foxhound');
	return err_reply('commit failed');
}

function uci_write(apply) {
	let c = cursor();
	if (!uci_ensure_section(c)) {
		c.revert('foxhound');
		return err_reply('write failed');
	}
	if (!apply(c)) {
		c.revert('foxhound');
		return err_reply('write failed');
	}
	return uci_commit_reply(c);
}

function uci_set_list(c, option, values) {
	if (length(values) == 0) {
		c.delete('foxhound', 'settings', option);
		return true;
	}
	return !!c.set('foxhound', 'settings', option, values);
}

function is_valid_palette_id(v) {
	return type(v) == 'string' && length(v) >= 1 &&
		length(v) <= PALETTE_ID_MAX_LEN &&
		match(v, /^[A-Za-z0-9_-]+$/) != null;
}

function sorted_names(path) {
	let names = lsdir(path) || [];
	sort(names);
	return names;
}

function is_file(path) {
	let st = stat(path);
	return !!st && st.type == 'file';
}

function sanitize_about(v) {
	let out = '';
	for (let i = 0; i < length(v); i++) {
		let b = ord(v, i);
		if (b < 32 || b == 127 || index('<>"\'%;()&', substr(v, i, 1)) >= 0)
			continue;
		out += substr(v, i, 1);
	}
	return trim(out);
}

function utf8_len(v) {
	let count = 0;
	for (let i = 0; i < length(v); i++) {
		if ((ord(v, i) & 0xc0) != 0x80)
			count++;
	}
	return count;
}

function rpc_set_about(args) {
	let text = sanitize_about(type(args.text) == 'string' ? args.text : '');
	if (length(text) > ABOUT_MAX_BYTES || utf8_len(text) > ABOUT_MAX_LEN)
		return err_reply('text too long');
	return uci_write((c) => !!c.set('foxhound', 'settings', 'about_text', text));
}

function parse_widget_list(values, strict) {
	let result = { list: [], error: '' };
	if (values == null)
		return result;
	if (type(values) != 'array' || length(values) > 128) {
		result.error = 'invalid widget id';
		return result;
	}
	for (let id in values) {
		if (type(id) != 'string' ||
		    index([ 'cpu', 'memory', 'storage', 'temp', 'wireless', 'network', 'vpn' ], id) < 0) {
			result.error = 'invalid widget id';
			result.list = [];
			return result;
		}
		if (index(result.list, id) >= 0) {
			if (strict) {
				result.error = 'duplicate widget id';
				result.list = [];
				return result;
			}
			continue;
		}
		push(result.list, id);
	}
	return result;
}

function rpc_set_widgets(args) {
	let disabled = parse_widget_list(args.disabled, false);
	if (disabled.error)
		return err_reply(disabled.error);
	let order = parse_widget_list(args.order, true);
	if (order.error)
		return err_reply(order.error);
	return uci_write((c) => {
		if (!uci_set_list(c, 'widget_disabled', disabled.list))
			return false;
		if (length(order.list) > 0 && !uci_set_list(c, 'widget_order', order.list))
			return false;
		return true;
	});
}

function is_valid_menu_path(v) {
	return type(v) == 'string' && length(v) >= 1 &&
		length(v) <= TASKBAR_PATH_MAX_LEN &&
		match(v, /^admin\/[A-Za-z0-9_-]+(\/[A-Za-z0-9_-]+){1,2}$/) != null;
}

function rpc_set_taskbar(args) {
	if (type(args.items) != 'array')
		return err_reply('invalid request');
	let items = [];
	for (let item in args.items) {
		if (!is_valid_menu_path(item))
			return err_reply('invalid menu path');
		if (index(items, item) >= 0)
			return err_reply('duplicate menu path');
		push(items, item);
		if (length(items) > TASKBAR_MAX_ITEMS)
			return err_reply('too many items');
	}
	return uci_write((c) => {
		if (!uci_set_list(c, 'taskbar_item', items))
			return false;
		return !!c.set('foxhound', 'settings', 'taskbar_custom', '1');
	});
}

function rpc_reset_taskbar() {
	return uci_write((c) => {
		c.delete('foxhound', 'settings', 'taskbar_item');
		c.delete('foxhound', 'settings', 'taskbar_custom');
		return true;
	});
}

function rpc_list_palettes() {
	let palettes = [];
	for (let name in sorted_names(PALETTE_DIR)) {
		if (substr(name, -4) != '.css')
			continue;
		let id = substr(name, 0, length(name) - 4);
		if (!is_valid_palette_id(id) || !is_file(PALETTE_DIR + '/' + name))
			continue;
		push(palettes, {
			id: id,
			label: uc(substr(id, 0, 1)) + substr(id, 1)
		});
	}
	let current = cursor().get('foxhound', 'settings', 'theme_mode');
	if (!is_valid_palette_id(current))
		current = 'dark';
	return { palettes: palettes, current: current };
}

function rpc_set_theme(args) {
	let mode = args.mode;
	if (!is_valid_palette_id(mode) || !is_file(PALETTE_DIR + '/' + mode + '.css'))
		return err_reply('invalid mode');
	return uci_write((c) => !!c.set('foxhound', 'settings', 'theme_mode', mode));
}

function magic_ext(path) {
	let head = readfile(path, 12) || '';
	if (length(head) >= 8 &&
	    ord(head, 0) == 0x89 && substr(head, 1, 3) == 'PNG' &&
	    ord(head, 4) == 0x0d && ord(head, 5) == 0x0a &&
	    ord(head, 6) == 0x1a && ord(head, 7) == 0x0a)
		return 'png';
	if (substr(head, 0, 6) == 'GIF87a' || substr(head, 0, 6) == 'GIF89a')
		return 'gif';
	if (length(head) >= 12 && substr(head, 0, 4) == 'RIFF' &&
	    substr(head, 8, 4) == 'WEBP')
		return 'webp';
	if (length(head) >= 3 && ord(head, 0) == 0xff &&
	    ord(head, 1) == 0xd8 && ord(head, 2) == 0xff)
		return 'jpg';
	return '';
}

function check_upload(path) {
	let st = lstat(path);
	if (!st || st.type != 'file') {
		unlink(path);
		return { error: 'no upload received', ext: '', size: 0 };
	}
	if (st.size <= 0) {
		unlink(path);
		return { error: 'invalid file size', ext: '', size: 0 };
	}
	if (st.size > MAX_IMAGE_SIZE) {
		unlink(path);
		return { error: 'Invalid File Size : The Maximum Upload Size is 4 MB', ext: '', size: 0 };
	}
	return { error: '', ext: magic_ext(path), size: st.size };
}

function ensure_upload_dir() {
	let st = lstat(UPLOAD_DIR);
	if (!st) {
		mkdir(UPLOAD_DIR, 0o755);
		st = lstat(UPLOAD_DIR);
	}
	return !!st && st.type == 'directory';
}

function copy_upload(tmp, dest, expected_size) {
	let staging = UPLOAD_DIR + '/.foxhound-upload-' + time() + '-' + (++seq) + '.tmp';
	let src = open(tmp, 'r');
	if (!src)
		return false;
	let dst = open(staging, 'w', 0o600);
	if (!dst) {
		src.close();
		return false;
	}
	let total = 0;
	let failed = false;
	while (true) {
		let chunk = src.read(65536);
		if (chunk == null || chunk == '')
			break;
		total += length(chunk);
		if (total > MAX_IMAGE_SIZE || dst.write(chunk) != length(chunk)) {
			failed = true;
			break;
		}
	}
	src.close();
	if (!dst.close())
		failed = true;
	if (failed || total != expected_size) {
		unlink(staging);
		return false;
	}
	chmod(staging, 0o644);
	if (!rename(staging, dest)) {
		unlink(staging);
		return false;
	}
	unlink(tmp);
	return true;
}

function remove_uploads(prefix, keep) {
	for (let name in lsdir(UPLOAD_DIR) || []) {
		if (name == keep || substr(name, 0, length(prefix)) != prefix)
			continue;
		if (match(substr(name, length(prefix)), /^(-[A-Za-z0-9_-]+)?\.(png|jpg|jpeg|gif|webp)$/))
			unlink(UPLOAD_DIR + '/' + name);
	}
}

function gen_suffix() {
	let raw = readfile('/dev/urandom', 4);
	let value = 0;
	if (raw != null && length(raw) == 4) {
		value = ord(raw, 0) * 16777216 + ord(raw, 1) * 65536 +
			ord(raw, 2) * 256 + ord(raw, 3);
	}
	else {
		value = time() + (++seq);
	}
	return sprintf('%08d', value % 100000000);
}

function finalize_upload(tmp, prefix, uci_key, jpg_only) {
	let upload = check_upload(tmp);
	if (upload.error)
		return err_reply(upload.error);
	if (!upload.ext || (jpg_only && upload.ext != 'jpg')) {
		unlink(tmp);
		return err_reply(jpg_only ? 'Invalid Format : The Wallpaper Must Be JPEG/JPG' : 'Invalid Format : The Logo Must Be PNG, JPG, GIF and WEBP');
	}
	if (!ensure_upload_dir()) {
		unlink(tmp);
		return err_reply('write failed');
	}
	let filename = prefix + '-' + gen_suffix() + '.' + upload.ext;
	let dest = UPLOAD_DIR + '/' + filename;
	if (!copy_upload(tmp, dest, upload.size)) {
		unlink(tmp);
		return err_reply('write failed');
	}
	let reply = uci_write((c) => !!c.set('foxhound', 'settings', uci_key,
		WEB_PREFIX + '/' + filename));
	if (!reply.success) {
		unlink(dest);
		return reply;
	}
	remove_uploads(prefix, filename);
	return reply;
}

function reset_upload(prefix, uci_key, default_value) {
	let reply = uci_write((c) => {
		if (default_value)
			return !!c.set('foxhound', 'settings', uci_key, default_value);
		c.delete('foxhound', 'settings', uci_key);
		return true;
	});
	if (reply.success)
		remove_uploads(prefix, '');
	return reply;
}

return {
	'foxhound-config': {
		list_palettes: { call: (request) => rpc_list_palettes() },
		set_about: {
			args: { text: '' },
			call: (request) => rpc_set_about(request.args)
		},
		set_theme: {
			args: { mode: '' },
			call: (request) => rpc_set_theme(request.args)
		},
		set_widgets: {
			args: { disabled: [], order: [] },
			call: (request) => rpc_set_widgets(request.args)
		},
		set_taskbar: {
			args: { items: [] },
			call: (request) => rpc_set_taskbar(request.args)
		},
		reset_taskbar: { call: (request) => rpc_reset_taskbar() },
		finalize_logo: { call: (request) => finalize_upload(TMP_LOGO, 'logo', 'logo_url', false) },
		finalize_login_logo: { call: (request) => finalize_upload(TMP_LOGIN_LOGO, 'login-logo', 'login_logo_url', false) },
		finalize_bg_main: { call: (request) => finalize_upload(TMP_BG_MAIN, 'bg-main', 'bg_main_url', true) },
		finalize_bg_login: { call: (request) => finalize_upload(TMP_BG_LOGIN, 'bg-login', 'bg_login_url', true) },
		reset_logo: { call: (request) => reset_upload('logo', 'logo_url', '') },
		reset_login_logo: { call: (request) => reset_upload('login-logo', 'login_logo_url', '/luci-static/foxhound/resources/icons/logo.svg') },
		reset_bg_main: { call: (request) => reset_upload('bg-main', 'bg_main_url', '') },
		reset_bg_login: { call: (request) => reset_upload('bg-login', 'bg_login_url', '') }
	}
};
