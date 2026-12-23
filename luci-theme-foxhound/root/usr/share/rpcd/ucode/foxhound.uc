'use strict';

import { cursor } from 'uci';
import { readfile, writefile, popen, stat, lstat, lsdir, mkdir, rmdir, unlink, rename, chmod, open } from 'fs';
import { task } from 'uloop';

let ubus = require('ubus').connect();

const STATE_DIR = '/tmp/foxhound';
const INTERNET_TTL = 30;
const VPN_GEOIP_TTL = 300;
const VPN_GEOIP_SETTLE_TTL = 15;
const VPN_GEOIP_RETRY_TTL = 5;
const VPN_GEOIP_LOCK_TTL = 30;
const VPN_GEOIP_MAX_BYTES = 16384;
const ABOUT_MAX_LEN = 30;
const ABOUT_MAX_BYTES = 120;
const TASKBAR_MAX_ITEMS = 16;
const TASKBAR_PATH_MAX_LEN = 128;
const GITHUB_MAX_BYTES = 262144;
const RELEASE_FIELD_MAX_BYTES = 128;
const RELEASE_BODY_MAX_BYTES = 10000;
const UPDATE_LOCK_TTL = 45;
const UPDATE_CACHE_TTL = 1200;
const UPDATE_ERROR_TTL = 60;
const UPLOAD_DIR = '/www/luci-static/foxhound/resources/upload';
const WEB_PREFIX = '/luci-static/foxhound/resources/upload';
const PALETTE_DIR = '/www/luci-static/foxhound/resources/css/palette';
const PALETTE_ID_MAX_LEN = 64;
const MAX_IMAGE_SIZE = 4194304;
const TMP_LOGO = '/tmp/foxhound-logo.tmp';
const TMP_LOGIN_LOGO = '/tmp/foxhound-login-logo.tmp';
const TMP_BG_MAIN = '/tmp/foxhound-bg-main.tmp';
const TMP_BG_LOGIN = '/tmp/foxhound-bg-login.tmp';
const CPU_HISTORY_LEN = 24;
const CPU_SPARK_MIN_INTERVAL = 5;
const CPU_MIN_DELTA_JIFFIES = 10;
const RELEASE_URL_PREFIX = 'https://github.com/fullband7/openwrt-theme-foxhound/releases/download/';

let seq = 0;

function is_digits(v) {
	return type(v) == 'string' && match(v, /^[0-9]+$/) != null;
}

function read_trimmed(path) {
	let data = readfile(path);
	return data == null ? null : trim(data);
}

function run_fixed(cmd, max_bytes) {
	let proc = popen(cmd);
	if (!proc)
		return { out: '', code: -1 };
	let out = proc.read(max_bytes) || '';
	let code = proc.close();
	return { out: out, code: code };
}

function ensure_state_dir() {
	let st = lstat(STATE_DIR);
	if (!st) {
		mkdir(STATE_DIR, 0o700);
		st = lstat(STATE_DIR);
	}
	if (!st || st.type != 'directory')
		return false;
	let self = stat('/proc/self');
	if (self && st.uid != self.uid)
		return false;
	chmod(STATE_DIR, 0o700);
	return true;
}

function write_atomic(path, content) {
	let tmp = path + '.tmp.' + time() + '.' + (++seq);
	if (writefile(tmp, content) != length(content)) {
		unlink(tmp);
		return false;
	}
	chmod(tmp, 0o600);
	if (!rename(tmp, path)) {
		unlink(tmp);
		return false;
	}
	return true;
}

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

function is_directory(path) {
	let st = stat(path);
	return !!st && st.type == 'directory';
}

function is_file(path) {
	let st = stat(path);
	return !!st && st.type == 'file';
}

function read_temp_c(path) {
	let raw = read_trimmed(path);
	if (raw == null || !match(raw, /^-?[0-9]+$/))
		return null;
	let milli = int(raw);
	if (milli == 0 || milli <= -40000 || milli >= 150000)
		return null;
	return milli / 1000;
}

function sensor_key(v) {
	return replace(lc(v), /-/g, '_');
}

function sensor_category(key, is_wifi) {
	if (is_wifi || match(key, /^(ath|mt76|mt79|iwlwifi|wcn36|rtw|brcmf)|wifi|wlan|wcss|radio/))
		return 'WiFi';
	if (match(key, /^(amdgpu|radeon|nouveau|i915|xe)$|gpu/))
		return 'GPU';
	if (match(key, /^(coretemp|k10temp|k8temp|zenpower|via_cputemp|x86_pkg_temp)$|cpu|soc|cluster|armada|bcm2/))
		return 'CPU';
	if (index([ 'nvme', 'drivetemp', 'mmc', 'sd' ], key) >= 0)
		return 'Disk';
	if (match(key, /phy|sfp|switch|mdio|r8169|^eth|_eth|^ig[bc]/))
		return 'Network';
	if (match(key, /^(acpitz|pch_)/))
		return 'System';
	if (match(key, /^(it8|nct|w83|f71|lm[0-9]|tmp[0-9]|emc|sch56|adt|dell_smm|thinkpad)/))
		return 'Board';
	return 'Sensor';
}

function read_chip_temps(dir) {
	let readings = [];
	for (let file in sorted_names(dir)) {
		let m = match(file, /^temp([0-9]+)_input$/);
		if (!m)
			continue;
		let value = read_temp_c(dir + '/' + file);
		if (value != null)
			push(readings, { id: int(m[1]), value: value, label: read_trimmed(dir + '/temp' + m[1] + '_label') || '' });
	}
	sort(readings, (a, b) => a.id - b.id);
	return readings;
}

function pick_cpu_temp(readings) {
	for (let pattern in [ /^Tdie$/, /^Package id/, /^Tctl$/ ])
		for (let reading in readings)
			if (match(reading.label, pattern))
				return reading;
	let best = readings[0];
	for (let reading in readings)
		if (reading.value > best.value)
			best = reading;
	return best;
}

function wifi_hwmon_names() {
	let names = {};
	for (let phy in sorted_names('/sys/class/ieee80211'))
		for (let hwmon in sorted_names('/sys/class/ieee80211/' + phy + '/hwmon'))
			names[hwmon] = true;
	return names;
}

function collect_hwmon() {
	let chips = [];
	let wifi = wifi_hwmon_names();
	for (let entry in sorted_names('/sys/class/hwmon')) {
		if (substr(entry, 0, 5) != 'hwmon')
			continue;
		let dir = '/sys/class/hwmon/' + entry;
		let name = read_trimmed(dir + '/name');
		if (name == null) {
			dir += '/device';
			name = read_trimmed(dir + '/name');
		}
		let readings = read_chip_temps(dir);
		if (!length(readings))
			continue;
		let key = sensor_key(name || entry);
		let category = sensor_category(key, wifi[entry] == true);
		if (category == 'CPU')
			readings = [ pick_cpu_temp(readings) ];
		push(chips, { key: key, category: category, readings: readings });
	}
	return chips;
}

function collect_thermal(chips) {
	let known = {};
	for (let chip in chips)
		known[chip.key] = true;
	for (let entry in sorted_names('/sys/class/thermal')) {
		if (substr(entry, 0, 12) != 'thermal_zone')
			continue;
		let dir = '/sys/class/thermal/' + entry;
		let key = sensor_key(read_trimmed(dir + '/type') || entry);
		if (known[key])
			continue;
		let value = read_temp_c(dir + '/temp');
		if (value != null)
			push(chips, { key: key, category: sensor_category(key, false), readings: [ { value: value, label: '' } ] });
	}
	return chips;
}

function rpc_temp() {
	let chips = collect_thermal(collect_hwmon());
	let has_coretemp = length(filter(chips, (c) => c.key == 'coretemp')) > 0;
	for (let category in [ 'CPU', 'System', 'Board', 'Sensor', 'GPU', 'Disk', 'Network', 'WiFi' ])
		for (let chip in chips) {
			if (chip.category != category || (has_coretemp && chip.key == 'x86_pkg_temp') || !length(chip.readings))
				continue;
			return { sensors: [ { label: category, value: chip.readings[0].value } ] };
		}
	return { sensors: [] };
}

function df_entry(path, cmd) {
	if (!is_directory(path))
		return null;
	let lines = split(trim(run_fixed(cmd, 4096).out), '\n');
	let fields = split(trim(lines[length(lines) - 1] || ''), /[ \t]+/);
	if (length(fields) < 4 || !is_digits(fields[1]) ||
	    !is_digits(fields[2]) || !is_digits(fields[3]))
		return null;
	return {
		total: int(fields[1]) * 1024,
		used: int(fields[2]) * 1024,
		free: int(fields[3]) * 1024
	};
}

function rpc_storage() {
	return {
		root: df_entry('/', 'df -kP / 2>/dev/null'),
		tmp: df_entry('/tmp', 'df -kP /tmp 2>/dev/null')
	};
}

function read_proc_stat_cpu() {
	let data = readfile('/proc/stat');
	if (data == null)
		return null;
	let fields = split(trim(split(data, '\n')[0] || ''), /[ \t]+/);
	if (length(fields) < 9 || fields[0] != 'cpu')
		return null;
	let values = [];
	for (let i = 1; i <= 8; i++)
		push(values, is_digits(fields[i]) ? int(fields[i]) : 0);
	return {
		idle: values[3] + values[4],
		total: values[0] + values[1] + values[2] + values[3] +
			values[4] + values[5] + values[6] + values[7]
	};
}

function read_cpu_cores() {
	let cores_file = STATE_DIR + '/cpu_cores';
	let cached = read_trimmed(cores_file);
	if (is_digits(cached) && int(cached) > 0)
		return int(cached);
	let count = 0;
	let cpuinfo = readfile('/proc/cpuinfo') || '';
	for (let line in split(cpuinfo, '\n')) {
		if (substr(line, 0, 9) == 'processor')
			count++;
	}
	if (count <= 0)
		count = 1;
	write_atomic(cores_file, count + '\n');
	return count;
}

function read_cpu_loadavg() {
	let fields = split(trim(readfile('/proc/loadavg') || ''), /[ \t]+/);
	let values = [];
	for (let i = 0; i < 3; i++) {
		let v = fields[i] || '';
		push(values, match(v, /^[0-9.]+$/) ? v : '0.00');
	}
	return join(' ', values);
}

function load_cpu_state(path) {
	let data = readfile(path);
	if (data == null)
		return null;
	let lines = split(data, '\n');
	if (!is_digits(trim(lines[0] || '')) || !is_digits(trim(lines[1] || '')))
		return null;
	let usage = trim(lines[2] || '');
	return {
		idle: int(trim(lines[0])),
		total: int(trim(lines[1])),
		usage: is_digits(usage) ? int(usage) : 0
	};
}

function append_cpu_history(path, value, now) {
	let existing = [];
	let last_ts = 0;
	let data = readfile(path);
	if (data != null) {
		let lines = split(data, '\n');
		let csv = trim(lines[0] || '');
		let ts = trim(lines[1] || '');
		if (match(csv, /^[0-9]+(,[0-9]+)*$/)) {
			for (let item in split(csv, ','))
				push(existing, int(item));
		}
		if (is_digits(ts))
			last_ts = int(ts);
	}
	if (length(existing) == 0) {
		for (let i = 0; i < CPU_HISTORY_LEN; i++)
			push(existing, value);
		last_ts = now;
	}
	else if (now - last_ts >= CPU_SPARK_MIN_INTERVAL) {
		push(existing, value);
		while (length(existing) > CPU_HISTORY_LEN)
			shift(existing);
		last_ts = now;
	}
	write_atomic(path, join(',', existing) + '\n' + last_ts + '\n');
	return existing;
}

function rpc_cpu() {
	let loadavg = read_cpu_loadavg();
	if (!ensure_state_dir())
		return { usage: null, cores: 1, loadavg: loadavg, history: [] };
	let cores = read_cpu_cores();
	let current = read_proc_stat_cpu();
	if (!current)
		return { usage: null, cores: cores, loadavg: loadavg, history: [] };
	let state_file = STATE_DIR + '/cpu_state';
	let prev = load_cpu_state(state_file);
	if (!prev) {
		write_atomic(state_file, current.idle + '\n' + current.total + '\n0\n');
		return { usage: null, cores: cores, loadavg: loadavg, history: [] };
	}
	let usage = prev.usage;
	let cur_idle = current.idle;
	let cur_total = current.total;
	if (cur_total > prev.total && cur_total - prev.total >= CPU_MIN_DELTA_JIFFIES) {
		let d_total = cur_total - prev.total;
		let d_idle = cur_idle - prev.idle;
		usage = d_total > 0 ? (100 * (d_total - d_idle)) / d_total : 0;
	}
	else {
		cur_idle = prev.idle;
		cur_total = prev.total;
	}
	if (usage < 0)
		usage = 0;
	if (usage > 100)
		usage = 100;
	write_atomic(state_file, cur_idle + '\n' + cur_total + '\n' + usage + '\n');
	let history = append_cpu_history(STATE_DIR + '/cpu_history', usage, time());
	return { usage: usage, cores: cores, loadavg: loadavg, history: history };
}

function rpc_internet() {
	let status = 'Checking';
	if (ensure_state_dir()) {
		let status_file = STATE_DIR + '/internet_status';
		let st = stat(status_file);
		let now = time();
		if (!st || now - st.mtime > INTERNET_TTL) {
			task(() => {
				let result = run_fixed('ping -c 1 -W 1 -q 1.1.1.1 >/dev/null 2>&1', 1024);
				write_atomic(status_file, (result.code == 0 ? 'Online' : 'Offline') + '\n');
				return null;
			}, () => {});
		}
		let line = read_trimmed(status_file);
		if (line == 'Online' || line == 'Offline')
			status = line;
	}
	return { status: status };
}

function has_uci_config(name) {
	return is_file('/etc/config/' + name);
}

function process_cmdline_contains(needle) {
	for (let entry in lsdir('/proc') || []) {
		if (!is_digits(entry))
			continue;
		let cmdline = readfile('/proc/' + entry + '/cmdline', 4096);
		if (cmdline != null && index(cmdline, needle) >= 0)
			return true;
	}
	return false;
}

function process_comm_equals(name) {
	for (let entry in lsdir('/proc') || []) {
		if (!is_digits(entry))
			continue;
		if (read_trimmed('/proc/' + entry + '/comm') == name)
			return true;
	}
	return false;
}

function check_passwall2() {
	let result = { installed: false, active: false };
	if (!has_uci_config('passwall2'))
		return result;
	result.installed = true;
	if (cursor().get('passwall2', '@global[0]', 'enabled') != '1')
		return result;
	result.active = process_cmdline_contains('passwall2');
	return result;
}

function check_openvpn() {
	let result = { installed: false, active: false };
	if (!has_uci_config('openvpn'))
		return result;
	result.installed = true;
	result.active = process_comm_equals('openvpn');
	return result;
}

function cap_utf8(v, max_bytes) {
	if (type(v) != 'string')
		return '';
	if (length(v) <= max_bytes)
		return v;
	let out = '';
	let i = 0;
	while (i < length(v)) {
		let b = ord(v, i);
		let size = 1;
		if ((b & 0xe0) == 0xc0)
			size = 2;
		else if ((b & 0xf0) == 0xe0)
			size = 3;
		else if ((b & 0xf8) == 0xf0)
			size = 4;
		if (length(out) + size > max_bytes || i + size > length(v))
			break;
		out += substr(v, i, size);
		i += size;
	}
	return out;
}

function sanitize_geo(v) {
	if (type(v) != 'string')
		return '';
	let out = '';
	for (let i = 0; i < length(v) && length(out) < 256; i++) {
		let b = ord(v, i);
		if (b < 32 || b == 127 || b == 92 || b == 60 || b == 62 ||
		    b == 34 || b == 39)
			continue;
		out += substr(v, i, 1);
	}
	return cap_utf8(out, 64);
}

function is_valid_ip(v) {
	return type(v) == 'string' && length(v) >= 1 && length(v) <= 45 &&
		match(v, /^[0-9A-Fa-f:.]+$/) != null;
}

function load_geoip_cache(path, pkg) {
	let geo = { ip: '', country: '', city: '', expires: 0 };
	let data = readfile(path, 4096);
	if (data == null)
		return geo;
	let lines = split(data, '\n');
	if (length(lines) < 5 || lines[0] != pkg || !is_digits(lines[1]))
		return geo;
	if (lines[2] != '' && !is_valid_ip(lines[2]))
		return geo;
	if (index(lines[3], '"') >= 0 || index(lines[3], '\\') >= 0 ||
	    index(lines[4], '"') >= 0 || index(lines[4], '\\') >= 0)
		return geo;
	geo.expires = int(lines[1]);
	geo.ip = lines[2];
	geo.country = sanitize_geo(lines[3]);
	geo.city = sanitize_geo(lines[4]);
	return geo;
}

function fetch_geoip_async(pkg, cache_file, gen, previous) {
	let ttl = previous.ip ? VPN_GEOIP_TTL : VPN_GEOIP_SETTLE_TTL;
	let raw = run_fixed("uclient-fetch -q -O- --timeout=6 --header='Accept: application/json' 'https://ifconfig.co/json' 2>/dev/null", VPN_GEOIP_MAX_BYTES).out;
	let ip = '';
	let country = '';
	let city = '';
	let parsed = null;
	if (raw) {
		try {
			parsed = json(raw);
		}
		catch (e) {
			parsed = null;
		}
	}
	if (type(parsed) == 'object' && is_valid_ip(parsed.ip)) {
		ip = parsed.ip;
		country = sanitize_geo(parsed.country_iso);
		city = sanitize_geo(parsed.city);
	}
	else {
		ip = previous.ip;
		country = previous.country;
		city = previous.city;
		ttl = VPN_GEOIP_RETRY_TTL;
	}
	let state_line = read_trimmed(STATE_DIR + '/vpn_active_state') || '';
	let parts = split(state_line, ':');
	if (parts[length(parts) - 1] != gen)
		return;
	write_atomic(cache_file, pkg + '\n' + (time() + ttl) + '\n' + ip + '\n' + country + '\n' + city + '\n');
}

function vpn_reply(vpn, now) {
	let geo = { ip: '', country: '', city: '', expires: 0 };
	if (ensure_state_dir()) {
		let state_file = STATE_DIR + '/vpn_active_state';
		let current_state = vpn.package + ':' + (vpn.active ? '1' : '0');
		let state_line = read_trimmed(state_file) || '';
		let split_at = rindex(state_line, ':');
		let previous_state = split_at >= 0 ? substr(state_line, 0, split_at) : '';
		let gen = split_at >= 0 ? substr(state_line, split_at + 1) : '';
		if (previous_state != current_state || !gen) {
			gen = now + '.' + (++seq);
			unlink(STATE_DIR + '/vpn_geoip_cache');
			write_atomic(state_file, current_state + ':' + gen);
		}
		if (vpn.active) {
			let cache_file = STATE_DIR + '/vpn_geoip_cache';
			geo = load_geoip_cache(cache_file, vpn.package);
			if (!(now < geo.expires && geo.expires - now <= VPN_GEOIP_TTL)) {
				let lock_dir = cache_file + '.lock';
				let lock_st = stat(lock_dir);
				if (lock_st && now - lock_st.mtime > VPN_GEOIP_LOCK_TTL)
					rmdir(lock_dir);
				if (mkdir(lock_dir, 0o700)) {
					let previous = geo;
					let started = task(() => {
						try {
							fetch_geoip_async(vpn.package, cache_file, gen, previous);
						}
						catch (e) {
						}
						rmdir(lock_dir);
						return null;
					}, () => {});
					if (!started)
						rmdir(lock_dir);
				}
			}
		}
	}
	return {
		package: vpn.package,
		label: vpn.label,
		active: vpn.active,
		ip: geo.ip,
		country_iso: geo.country,
		city: geo.city
	};
}

function select_vpn_finish(pw2, wg, request, now) {
	let vpn = { package: '', label: '', active: false };
	if (wg.active) {
		vpn = { package: 'wireguard', label: 'WireGuard', active: true };
		request.reply(vpn_reply(vpn, now));
		return;
	}
	let ovpn = check_openvpn();
	if (ovpn.active)
		vpn = { package: 'openvpn', label: 'OpenVPN', active: true };
	else if (pw2.installed)
		vpn = { package: 'passwall2', label: 'PassWall 2', active: false };
	else if (wg.installed)
		vpn = { package: 'wireguard', label: 'WireGuard', active: false };
	else if (ovpn.installed)
		vpn = { package: 'openvpn', label: 'OpenVPN', active: false };
	request.reply(vpn_reply(vpn, now));
}

function rpc_vpn_status(request) {
	let now = time();
	let pw2 = check_passwall2();
	if (pw2.active)
		return vpn_reply({ package: 'passwall2', label: 'PassWall 2', active: true }, now);
	if (!has_uci_config('network')) {
		let ovpn = check_openvpn();
		let vpn = { package: '', label: '', active: false };
		if (ovpn.active)
			vpn = { package: 'openvpn', label: 'OpenVPN', active: true };
		else if (pw2.installed)
			vpn = { package: 'passwall2', label: 'PassWall 2', active: false };
		else if (ovpn.installed)
			vpn = { package: 'openvpn', label: 'OpenVPN', active: false };
		return vpn_reply(vpn, now);
	}
	return ubus.defer('network.interface', 'dump', {}, (code, reply) => {
		let wg = { installed: false, active: false };
		if (code == 0 && type(reply) == 'object' && type(reply.interface) == 'array') {
			for (let iface in reply.interface) {
				if (type(iface) == 'object' && iface.proto == 'wireguard') {
					wg.installed = true;
					if (iface.up == true)
						wg.active = true;
				}
			}
		}
		select_vpn_finish(pw2, wg, request, now);
	});
}

function normalize_mac(v) {
	if (type(v) != 'string')
		return null;
	let mac = uc(v);
	return match(mac, /^([0-9A-F]{2}:){5}[0-9A-F]{2}$/) != null ? mac : null;
}

function is_valid_lan_ip(v) {
	if (type(v) != 'string')
		return false;
	let parts = split(v, '.');
	if (length(parts) != 4)
		return false;
	for (let p in parts) {
		if (!is_digits(p) || length(p) < 1 || length(p) > 3 || int(p) > 255)
			return false;
	}
	return true;
}

function lan_has_default_route(iface) {
	for (let route in iface.route ?? []) {
		if (type(route) == 'object' && route.target == '0.0.0.0' && route.mask == 0)
			return true;
	}
	return false;
}

function lan_devices(reply) {
	let devices = [];
	if (type(reply) == 'object' && type(reply.interface) == 'array') {
		for (let iface in reply.interface) {
			if (type(iface) != 'object' || !iface.up)
				continue;
			let dev = iface.l3_device ?? iface.device;
			if (type(dev) != 'string' || dev == '' || dev == 'lo' || index(devices, dev) >= 0)
				continue;
			if (iface.interface == 'lan' ||
			    (length(iface['ipv4-address'] ?? []) > 0 && !lan_has_default_route(iface)))
				push(devices, dev);
		}
	}
	return length(devices) > 0 ? devices : [ 'br-lan' ];
}

function static_host_names() {
	let by_mac = {};
	let by_ip = {};
	cursor().foreach('dhcp', 'host', (section) => {
		let name = cap_utf8(section.name, 64);
		if (name == '')
			return;
		let macs = type(section.mac) == 'array' ? section.mac : split(section.mac ?? '', /[ \t]+/);
		for (let item in macs) {
			let mac = normalize_mac(item);
			if (mac != null)
				by_mac[mac] = name;
		}
		if (type(section.ip) == 'string')
			by_ip[section.ip] = name;
	});
	return { by_mac: by_mac, by_ip: by_ip };
}

function parse_arp_clients(devices) {
	let clients = [];
	let data = readfile('/proc/net/arp', 262144);
	if (data == null)
		return clients;
	let names = static_host_names();
	let seen = {};
	for (let line in split(data, '\n')) {
		let fields = split(trim(line), /[ \t]+/);
		if (length(fields) < 6 || fields[0] == 'IP')
			continue;
		if ((hex(fields[2]) & 2) == 0 || index(devices, fields[5]) < 0)
			continue;
		let mac = normalize_mac(fields[3]);
		if (mac == null || seen[mac] || !is_valid_lan_ip(fields[0]))
			continue;
		seen[mac] = true;
		push(clients, {
			hostname: names.by_mac[mac] ?? names.by_ip[fields[0]] ?? null,
			ip: fields[0],
			mac: mac
		});
	}
	return clients;
}

function rpc_lan_clients(request) {
	return ubus.defer('network.interface', 'dump', {}, (code, reply) => {
		request.reply({ clients: parse_arp_clients(lan_devices(code == 0 ? reply : null)) });
	}) ?? { clients: parse_arp_clients(lan_devices(null)) };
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

function get_pkg_manager() {
	return run_fixed('command -v apk >/dev/null 2>&1', 1024).code == 0 ? 'apk' : 'opkg';
}

function get_current_version(pkg_mgr) {
	let out = '';
	if (pkg_mgr == 'apk')
		out = run_fixed('apk list --installed luci-theme-foxhound 2>/dev/null', 65536).out;
	else
		out = run_fixed('opkg list-installed luci-theme-foxhound 2>/dev/null', 65536).out;
	for (let line in split(out, '\n')) {
		let m = null;
		if (pkg_mgr == 'apk')
			m = match(line, /^luci-theme-foxhound-([0-9][0-9.]*(-r[0-9]+)?)/);
		else
			m = match(line, /^luci-theme-foxhound[ \t]*-[ \t]*([0-9][0-9.]*(-r?[0-9]+)?)/);
		if (m)
			return m[1];
	}
	return '';
}

function strip_v(v) {
	return replace(replace(v, /^[vV]/, ''), /[ \t\r\n]/g, '');
}

function is_release_url(v) {
	return type(v) == 'string' && length(v) <= 2048 &&
		substr(v, 0, length(RELEASE_URL_PREFIX)) == RELEASE_URL_PREFIX &&
		length(v) > length(RELEASE_URL_PREFIX) &&
		index(v, '..') < 0 &&
		match(v, /^[A-Za-z0-9._~:\/%+@=-]+$/) != null;
}

function parse_version(v) {
	let m = match(v, /^[vV]?([0-9]+(\.[0-9]+)*)(-[rR]?([0-9]+))?$/);
	if (!m)
		return null;
	return {
		nums: map(split(m[1], '.'), (n) => int(n)),
		rel: m[4] ? int(m[4]) : null
	};
}

function is_newer(latest, current) {
	let a = parse_version(latest);
	let b = parse_version(current);
	if (!a || !b)
		return strip_v(latest) != strip_v(current);
	for (let i = 0; i < length(a.nums) || i < length(b.nums); i++) {
		let x = a.nums[i] ?? 0;
		let y = b.nums[i] ?? 0;
		if (x != y)
			return x > y;
	}
	return a.rel != null && b.rel != null && a.rel > b.rel;
}

function release_version(tag, assets, pkg_ext) {
	for (let url in assets) {
		if (substr(url, -4) != '.' + pkg_ext)
			continue;
		let m = match(url, /\/luci-theme-foxhound[-_]([0-9][0-9.]*(-r?[0-9]+)?)[^\/]*$/);
		if (m)
			return replace(m[1], /\.$/, '');
	}
	return tag;
}

function fetch_release() {
	let raw = run_fixed("uclient-fetch -q -O- --timeout=15 --header='Accept: application/vnd.github+json' --user-agent='OpenWrt-LuCI-Updater/1.0' 'https://api.github.com/repos/fullband7/openwrt-theme-foxhound/releases/latest' 2>/dev/null", GITHUB_MAX_BYTES).out;
	if (!raw)
		return { error: 'Cannot reach GitHub API. Check internet connectivity.' };
	let release = null;
	try {
		release = json(raw);
	}
	catch (e) {
		release = null;
	}
	if (type(release) != 'object' || type(release.tag_name) != 'string' || !release.tag_name)
		return { error: 'GitHub API responded but release data could not be parsed.' };
	let assets = [];
	if (type(release.assets) == 'array') {
		for (let asset in release.assets) {
			if (type(asset) != 'object')
				continue;
			let url = asset.browser_download_url;
			if (is_release_url(url) && length(assets) < 64)
				push(assets, url);
		}
	}
	return {
		tag: cap_utf8(release.tag_name, RELEASE_FIELD_MAX_BYTES),
		name: cap_utf8(release.name, RELEASE_FIELD_MAX_BYTES),
		body: cap_utf8(release.body, RELEASE_BODY_MAX_BYTES),
		assets: assets
	};
}

function start_update_fetch(result_file, lock_dir) {
	if (!mkdir(lock_dir, 0o700))
		return false;
	unlink(result_file);
	let started = task(() => {
		try {
			write_atomic(result_file, sprintf('%J', fetch_release()));
		}
		catch (e) {
		}
		rmdir(lock_dir);
		return null;
	}, () => {});
	if (!started)
		rmdir(lock_dir);
	return !!started;
}

function update_error(msg) {
	let pkg_mgr = get_pkg_manager();
	return {
		error: msg,
		update_available: false,
		current_version: get_current_version(pkg_mgr) || 'unknown',
		pkg_manager: pkg_mgr
	};
}

function rpc_check_update(args) {
	if (!ensure_state_dir())
		return update_error('Temporary state directory is unavailable.');
	let result_file = STATE_DIR + '/update_cache.json';
	let lock_dir = STATE_DIR + '/update.lock';
	let lock_st = stat(lock_dir);
	if (lock_st && time() - lock_st.mtime > UPDATE_LOCK_TTL) {
		rmdir(lock_dir);
		lock_st = null;
	}
	if (lock_st)
		return { pending: true };
	let st = stat(result_file);
	let result = null;
	if (args.force != true && st) {
		try {
			result = json(readfile(result_file, 1048576) || '');
		}
		catch (e) {
			result = null;
		}
	}
	let ttl = result?.error ? UPDATE_ERROR_TTL : UPDATE_CACHE_TTL;
	let age = st ? time() - st.mtime : 0;
	if (type(result) != 'object' || age < 0 || age >= ttl) {
		if (!start_update_fetch(result_file, lock_dir))
			return update_error('Could not start the update check.');
		return { pending: true };
	}
	if (result.error)
		return update_error(result.error);
	let pkg_mgr = get_pkg_manager();
	let pkg_ext = pkg_mgr == 'apk' ? 'apk' : 'ipk';
	let current_ver = get_current_version(pkg_mgr) || 'unknown';
	let latest_ver = release_version(result.tag, result.assets, pkg_ext);
	let download_url = filter(result.assets, (url) => substr(url, -4) == '.' + pkg_ext)[0] ?? '';
	return {
		current_version: current_ver,
		latest_version: latest_ver,
		release_title: result.name || result.tag,
		release_notes: result.body,
		assets: result.assets,
		download_url: download_url,
		update_available: is_newer(latest_ver, current_ver),
		pkg_manager: pkg_mgr,
		next_check: ttl - age
	};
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
	foxhound: {
		temp: { call: (request) => rpc_temp() },
		storage: { call: (request) => rpc_storage() },
		cpu: { call: (request) => rpc_cpu() },
		internet: { call: (request) => rpc_internet() },
		vpn_status: { call: (request) => rpc_vpn_status(request) },
		lan_clients: { call: (request) => rpc_lan_clients(request) },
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
		check_update: {
			args: { force: false },
			call: (request) => rpc_check_update(request.args)
		},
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
