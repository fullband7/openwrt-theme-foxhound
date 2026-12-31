L.require("ui").then(() => {
	"use strict";
	const el = document.getElementById("vpn-widget");
	if (!el) return;
	const call = L.rpc.declare({ object: "foxhound", method: "vpn_status" });
	let ipShown = false;
	const eyeSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
	const eyeOffSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';
	const row = (label, value, cls) => {
		const d = document.createElement("div");
		d.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:12px;padding:4px 0";
		const a = document.createElement("span");
		a.className = "fh-vpn-row-label";
		a.textContent = label;
		const b = document.createElement("strong");
		b.className = cls ? "fh-vpn-row-value " + cls : "fh-vpn-row-value";
		b.textContent = value;
		d.append(a, b);
		return d;
	};
	const ipRow = (ip) => {
		const d = row(_("IP Address"), ip ? "" : "-");
		if (!ip) return d;
		const b = d.lastChild;
		b.classList.add("fh-vpn-ip-value");
		const wrap = document.createElement("span");
		wrap.className = "fh-vpn-ip";
		const btn = document.createElement("button");
		btn.type = "button";
		btn.className = "fh-vpn-ip-toggle";
		const sync = () => {
			b.textContent = ipShown ? ip : "********";
			btn.innerHTML = ipShown ? eyeOffSvg : eyeSvg;
			btn.setAttribute("aria-pressed", String(ipShown));
			const label = ipShown ? _("Hide IP address") : _("Show IP address");
			btn.setAttribute("aria-label", label);
			btn.title = label;
		};
		btn.addEventListener("click", () => { ipShown = !ipShown; sync(); });
		sync();
		wrap.append(btn, b);
		d.append(wrap);
		return d;
	};
	let regions = null;
	try {
		regions = new Intl.DisplayNames([(document.documentElement.lang || "en").replace("_", "-")], { type: "region" });
	} catch {}
	const location = (r) => [r.city, r.country_iso && (regions ? regions.of(r.country_iso) : r.country_iso)].filter(Boolean).join(", ");
	let last;
	const render = () => {
		if (document.hidden) return setTimeout(render, 3000);
		call().then((r) => {
			r = r || {};
			const state = JSON.stringify(r);
			if (state !== last) {
				last = state;
				const wait = r.pending ? _("Checking…") : "";
				el.textContent = "";
				el.append(
					row(_("Package"), r.label || "-"),
					row(_("Status"), r.active ? _("Active") : _("Inactive"), r.active ? "fh-vpn-active" : ""),
					wait ? row(_("IP Address"), wait) : ipRow(r.ip),
					row(_("Location"), wait || location(r) || "-")
				);
			}
			return r.pending ? 3000 : 30000;
		}).catch(() => {
			last = null;
			el.textContent = _("Failed to load VPN status.");
			return 30000;
		}).then((delay) => setTimeout(render, delay));
	};
	render();
});
Promise.all([L.require("ui"), L.require("rpc")]).then((libs) => {
	"use strict";
	const [ui, rpc] = libs;
	const INTERVAL = 20 * 60 * 1000;
	const call = rpc.declare({ object: "foxhound", method: "check_update" });
	const dismiss = rpc.declare({ object: "foxhound", method: "dismiss_update", params: ["version"], reject: true });
	const read = (tries) => call().then((r) => r && r.pending && tries > 0
		? new Promise((done) => setTimeout(done, 1500)).then(() => read(tries - 1))
		: r);
	let version, note;
	const failed = () => ui.addNotification(null, E("p", {}, [ _("Failed to save your choice.") ]), "danger");
	const skip = (target) => dismiss(target).then((r) => {
		if (!r || !r.success) return failed();
		note.remove();
	}).catch(failed);
	const show = (r) => {
		if (!r || !r.update_available || r.latest_version === version) return;
		version = r.latest_version;
		if (note) note.remove();
		note = ui.addNotification(_("Theme Update Available"), [
			E("p", {}, [ _("Version %s is available. Go to Software page and update lists.").format(version) ]),
			E("div", { class: "fh-update-actions" }, [
				E("a", {
					class: "btn cbi-button-action",
					href: L.url("admin/system/package-manager")
				}, [ _("Go to Software page") ]),
				E("button", {
					type: "button",
					class: "btn cbi-button-negative important",
					click: ui.createHandlerFn(null, skip, version)
				}, [ _("Skip This Version") ])
			])
		], "info", "fh-update");
	};
	const tick = () => read(40)
		.then((r) => {
			show(r);
			return r && r.next_check;
		})
		.catch(() => null)
		.then((next) => setTimeout(tick, next ? next * 1000 : INTERVAL));
	tick();
});
(function() {
    "use strict";
    var he = "http://www.w3.org/2000/svg",
        q = 4e3,
        be = 12e3,
        O = 2 * Math.PI * 44,
        _ = 160,
        z = 42,
        ye = 24,
        Y = "fh_dash_snapshot_v1",
        xe = 2e3,
        D = 1e4,
        Ne = ["Hostname", "IP Address", "MAC", "Signal"],
        Ee = [/^br-/, /^ifb/, /^gre/, /^tun/, /^wg/, /^phy/, /^sit/, /^gretap/, /^ip6tnl/, /^tunl/, /^mon\./, /^wlan/, /^wifi/, /^hwsim/, /^imq/, /^teql/, /^docker/, /^veth/, /^erspan/],
        Ae = /^[A-Za-z0-9_.:-]{1,32}$/,
        Se = /^([0-9A-F]{2}:){5}[0-9A-F]{2}$/,
        G = "var(--card-success)",
        V = "var(--card-warning)",
        $ = "var(--card-danger)",
        Te = "var(--primary-color-high)",
        J = null,
        N = !1,
        j = [],
        v = {},
        h = null,
        p = null,
        fhTemp = null,
        storageUI = null,
        networkUI = null,
        wirelessUI = null,
        Z = !1,
        C = {
            base: null,
            at: 0,
            text: ""
        };

    function b(e) {
        return document.getElementById(e)
    }

    function Q() {
        return window.performance && performance.now ? performance.now() : Date.now()
    }

    function w(e) {
        return e == null
    }

    function E(e) {
        return e !== null && typeof e == "object" && !Array.isArray(e)
    }

    function u(e) {
        return E(e) ? e : {}
    }

    function A(e) {
        return Array.isArray(e) ? e : []
    }

    function X(e, r) {
        return Object.prototype.hasOwnProperty.call(e, r) ? e[r] : void 0
    }

    function m(e, r) {
        if (w(e) || e === "") return r;
        var t = Number(e);
        return isFinite(t) ? t : r
    }

    function ee(e, r, t) {
        return Math.min(t, Math.max(r, e))
    }

    function H(e, r) {
        return typeof e != "string" ? "" : e.replace(/[\u0000-\u001F\u007F]/g, "").slice(0, r || 64)
    }

    function re(e) {
        if (typeof e != "string") return null;
        var r = e.toUpperCase();
        return Se.test(r) ? r : null
    }

    function I(e) {
        return typeof e == "string" && Ae.test(e)
    }

    function S(e) {
        var r = Number(e);
        if (!isFinite(r) || r <= 0) return "0 B";
        var t = Math.min(4, Math.floor(Math.log(r) / Math.log(1024)));
        return parseFloat((r / Math.pow(1024, t)).toFixed(1)) + " " + ["B", "KB", "MB", "GB", "TB"][t]
    }

    function Pe(e) {
        var r = Math.max(0, Math.floor(e)),
            t = Math.floor(r / 86400),
            n = Math.floor(r % 86400 / 3600),
            a = Math.floor(r % 3600 / 60),
            i = r % 60;
        return (t > 0 ? t + " day " : "") + n + "h " + a + "m " + i + "s"
    }

    function Re(e, r) {
        Object.keys(r).forEach(function(t) {
            e.style[t] = r[t]
        })
    }

    function U(e, r) {
        if (!(w(r) || r === !1)) {
            if (Array.isArray(r)) {
                r.forEach(function(t) {
                    U(e, t)
                });
                return
            }
            if (r instanceof Node) {
                e.appendChild(r);
                return
            }
            e.appendChild(document.createTextNode(String(r)))
        }
    }

    function o(e, r, t) {
        var n = document.createElement(e);
        return r && Object.keys(r).forEach(function(a) {
            var i = r[a];
            w(i) || (a === "className" ? n.className = i : a === "style" ? typeof i == "string" ? n.setAttribute("style", i) : Re(n, i) : n.setAttribute(a, String(i)))
        }), U(n, t), n
    }

    function M(e, r) {
        var t = document.createElementNS(he, e);
        return Object.keys(r || {}).forEach(function(n) {
            t.setAttribute(n, String(r[n]))
        }), t
    }

    function ke(e) {
        for (; e.firstChild;) e.removeChild(e.firstChild)
    }

    function x(e, r) {
        ke(e), U(e, r)
    }

    function setText(e, r) {
        var t = String(w(r) ? "" : r);
        e && e.textContent !== t && (e.textContent = t)
    }

    function syncOrder(e, r) {
        for (var t = 0; t < r.length; t++) {
            var n = e.children[t];
            n !== r[t] && e.insertBefore(r[t], n || null)
        }
    }

    function pruneMap(e, r) {
        e.forEach(function(t, n) {
            r.has(n) || (t.root.parentNode && t.root.parentNode.removeChild(t.root), e.delete(n))
        })
    }

    function K(e) {
        return o("div", {
            className: "fh-empty"
        }, e)
    }

    function te(e, r) {
        return new Promise(function(t, n) {
            var a = setTimeout(function() {
                n(new Error("timeout"))
            }, r);
            e.then(function(i) {
                clearTimeout(a), t(i)
            }, function(i) {
                clearTimeout(a), n(i)
            })
        })
    }

    function g(e, r, t) {
        return te(Promise.resolve().then(function() {
            return J[e].apply(null, r)
        }), q).then(function(n) {
            return n === void 0 ? t : n
        }, function(n) {
            return console.error("Error loading " + e + ":", n), t
        })
    }

    function Fe(e) {
        return {
            board: e.declare({
                object: "system",
                method: "board"
            }),
            systemInfo: e.declare({
                object: "system",
                method: "info"
            }),
            deviceStatus: e.declare({
                object: "network.device",
                method: "status"
            }),
            wirelessStatus: e.declare({
                object: "network.wireless",
                method: "status"
            }),
            iwinfoInfo: e.declare({
                object: "iwinfo",
                method: "info",
                params: ["device"]
            }),
            iwinfoAssoclist: e.declare({
                object: "iwinfo",
                method: "assoclist",
                params: ["device"]
            }),
            iwinfoDevices: e.declare({
                object: "iwinfo",
                method: "devices"
            }),
            dhcpLeases: e.declare({
                object: "luci-rpc",
                method: "getDHCPLeases"
            }),
            fileRead: e.declare({
                object: "file",
                method: "read",
                params: ["path"]
            }),
            temp: e.declare({
                object: "foxhound",
                method: "temp"
            }),
            storage: e.declare({
                object: "foxhound",
                method: "storage"
            }),
            cpu: e.declare({
                object: "foxhound",
                method: "cpu"
            }),
            internet: e.declare({
                object: "foxhound",
                method: "internet"
            }),
            lanClients: e.declare({
                object: "foxhound",
                method: "lan_clients"
            })
        }
    }

    function T(e) {
        var r = null,
            t = !1,
            n = !1,
            firstRun = !0,
            initialCallback = null;

        function finishInitialRun() {
            if (!firstRun) return;
            firstRun = !1;
            typeof initialCallback == "function" && initialCallback()
        }

        function a(l) {
            clearTimeout(r), r = null, n && (r = setTimeout(s, l))
        }

        function i(l) {
            a(typeof l == "number" && l > 0 ? l : e.interval)
        }

        function s() {
            if (r = null, !!n) {
                if (t) {
                    a(e.interval);
                    return
                }
                t = !0;
                var l = Promise.resolve().then(e.load),
                    c = function() {
                        t = !1
                    };
                l.then(c, c), te(l, e.timeout || q).then(function(f) {
                    return e.apply(f)
                }).catch(function(f) {
                    console.error("Error loading " + e.name + ":", f)
                }).then(function() {
                    finishInitialRun();
                    i()
                }, function() {
                    finishInitialRun();
                    i()
                })
            }
        }
        return {
            start: function() {
                n = !0, a(e.delay || 0)
            },
            pause: function() {
                n = !1, clearTimeout(r), r = null
            },
            resume: function() {
                n || (n = !0, a(0))
            },
            onInitialComplete: function(callback) {
                initialCallback = callback
            }
        }
    }

    function W() {
        var e = !N && !document.hidden;
        j.forEach(function(r) {
            e ? r.resume() : r.pause()
        })
    }

    function F(e, r) {
        v[e] = r;
        try {
            sessionStorage.setItem(Y, JSON.stringify(v))
        } catch {
            return
        }
    }

    function ze() {
        try {
            var e = sessionStorage.getItem(Y);
            v = e ? u(JSON.parse(e)) : {}
        } catch {
            v = {}
        }
        typeof v.uptime == "number" && ne(v.uptime), E(v.memory) && ce(v.memory), E(v.cpu) && ue(v.cpu), Array.isArray(v.temp) && ve(v.temp), E(v.storage) && pe(v.storage)
    }

    function ne(e) {
        C.base = e, C.at = Q(), ae()
    }

    function ae() {
        var e = b("uptime-value");
        if (e && C.base !== null) {
            var t = C.base + (Q() - C.at) / 1e3,
                r = Pe(t);
            r !== C.text && (C.text = r, e.textContent = r);
            clearTimeout(C.timer);
            C.timer = setTimeout(ae, Math.max(50, Math.ceil((Math.floor(t) + 1 - t) * 1e3)))
        }
    }

    function Le(e) {
        var r = b("model-value");
        r && e && (r.textContent = e)
    }

    function ie() {
        var e = M("circle", {
            class: "ring-progress",
            cx: 52,
            cy: 52,
            r: 44
        });
        e.style.strokeDasharray = String(O), e.style.strokeDashoffset = String(O);
        var r = M("svg", {
            class: "ring",
            viewBox: "0 0 104 104"
        });
        r.appendChild(M("circle", {
            class: "ring-track",
            cx: 52,
            cy: 52,
            r: 44
        })), r.appendChild(e);
        var t = o("b", null, "0%"),
            n = o("div", {
                className: "ring-label"
            }, [t, o("small", null, "Used")]);
        return {
            wrap: o("div", {
                className: "ring-wrap"
            }, [r, n]),
            progress: e,
            pct: t
        }
    }

    function oe(e, r, t) {
        e.progress.style.strokeDashoffset = String(O * (1 - r / 100)), t && (e.progress.style.stroke = t)
    }

    function P(e, r) {
        return o("div", {
            className: "stat-row"
        }, [o("span", {
            className: "k"
        }, e), r])
    }

    function R(e) {
        return o("span", {
            className: "v"
        }, e)
    }

    function B(e, r) {
        return o("span", null, [o("i", {
            className: "sw",
            style: "background:" + e + ";"
        }), r])
    }

    function se(e) {
        if (w(e)) return null;
        var r = Number(e);
        return isFinite(r) ? Math.round(ee(r, 0, 100)) : null
    }

    function De(e) {
        return A(e).map(se).filter(function(r) {
            return r !== null
        }).slice(-ye)
    }

    function He(e) {
        return e < 50 ? G : e < 80 ? V : $
    }

    function Ie(e) {
        var r = e.length;
        if (r < 2) return [];
        var t = _ / (r - 1),
            n = Math.min.apply(null, e),
            a = Math.max.apply(null, e),
            i = a - n,
            s = i < 14 ? (14 - i) / 2 : i * .15;
        n = Math.max(0, n - s), a = Math.min(100, a + s), a - n < 1 && (a = Math.min(100, n + 1));
        var l = a - n;
        return e.map(function(c, f) {
            return {
                x: f * t,
                y: z - 3 - 36 * ee((c - n) / l, 0, 1)
            }
        })
    }

    function y(e) {
        return e.toFixed(2)
    }

    function le(e) {
        if (e.length === 0) return "";
        for (var r = "M" + y(e[0].x) + "," + y(e[0].y), t = 0; t < e.length - 1; t++) {
            var n = e[t - 1] || e[t],
                a = e[t],
                i = e[t + 1],
                s = e[t + 2] || i;
            r += "C" + y(a.x + (i.x - n.x) / 6) + "," + y(a.y + (i.y - n.y) / 6) + "," + y(i.x - (s.x - a.x) / 6) + "," + y(i.y - (s.y - a.y) / 6) + "," + y(i.x) + "," + y(i.y)
        }
        return r
    }

    function Be(e) {
        return e.length === 0 ? "" : le(e) + "L" + y(_) + "," + y(z) + "L0," + y(z) + "Z"
    }

    function Oe() {
        var e = ie(),
            r = R("0.00 0.00 0.00"),
            t = R("?"),
            n = M("path", {
                class: "cpu-spark-fill"
            }),
            a = M("path", {
                class: "cpu-spark-line"
            }),
            i = M("svg", {
                class: "cpu-spark",
                viewBox: "0 0 " + _ + " " + z,
                preserveAspectRatio: "none",
                "aria-hidden": "true"
            });
        i.appendChild(n), i.appendChild(a);
        var s = o("div", {
            className: "stat-rows"
        }, [P("Load Average", r), P("Cores", t)]);
        return {
            root: o("div", {
                className: "stat-split"
            }, [e.wrap, o("div", null, [s, i])]),
            ring: e,
            loadValue: r,
            coreValue: t,
            fillPath: n,
            linePath: a
        }
    }

    function ue(e) {
        var r = b("cpu-widget");
        if (r) {
            (!h || h.root.parentNode !== r) && (h = Oe(), x(r, h.root));
            var t = se(e.usage),
                n = t === null ? null : He(t);
            h.ring.pct.textContent = t === null ? "0%" : t + "%", oe(h.ring, t || 0, n), h.loadValue.textContent = typeof e.loadavg == "string" && e.loadavg ? e.loadavg : "0.00 0.00 0.00", h.coreValue.textContent = w(e.cores) ? "?" : String(e.cores);
            var a = Ie(De(e.history));
            h.linePath.setAttribute("d", le(a)), h.fillPath.setAttribute("d", Be(a)), n && (h.linePath.style.stroke = n, h.fillPath.style.fill = n)
        }
    }

    function fe(e, r) {
        if (typeof e != "string") return null;
        var t = e.match(new RegExp("^" + r + ":\\s+(\\d+)\\s*kB", "m"));
        return t ? parseInt(t[1], 10) * 1024 : null
    }

    function _e(e, r) {
        var t = u(e.memory),
            n = m(t.free, 0),
            a = m(t.buffered, 0),
            i = fe(r, "Cached") || 0,
            s = fe(r, "MemAvailable"),
            l = s !== null ? s : n + a + i;
        return {
            total: m(t.total, 0),
            free: n,
            buffered: a,
            cached: i,
            available: l,
            bufferedSupported: a > 0
        }
    }

    function Ge(e) {
        return e < 60 ? G : e < 85 ? V : $
    }

    function Ve() {
        var e = ie(),
            r = R("0 B"),
            t = R("0 B"),
            n = R("0 B"),
            a = R("0 B"),
            i = P("Buffered", t),
            s = o("i", {
                style: "width:0%;background:var(--card-success);"
            }),
            l = o("i", {
                style: "width:0%;background:var(--card-warning);"
            }),
            c = o("i", {
                style: "width:0%;background:var(--primary-color-high);"
            }),
            f = B(V, "Buffered"),
            d = o("div", {
                className: "stat-rows"
            }, [P("Available", a), P("Used", r), i, P("Cached", n)]),
            k = o("div", {
                className: "meter-stack"
            }, [s, l, c]),
            fr = o("div", {
                className: "legend"
            }, [B(G, "Used"), f, B(Te, "Cached"), B("var(--dashboard-progress-track)", "Available")]);
        return {
            root: o("div", {
                className: "stat-split"
            }, [e.wrap, o("div", null, [d, k, fr])]),
            ring: e,
            usedValue: r,
            bufferedValue: t,
            cachedValue: n,
            availableValue: a,
            bufferedRow: i,
            bufferedLegend: f,
            barUsed: s,
            barBuffered: l,
            barCached: c
        }
    }

    function ce(e) {
        var r = b("memory-widget");
        if (r) {
            (!p || p.root.parentNode !== r) && (p = Ve(), x(r, p.root));
            var t = m(e.total, 0),
                n = m(e.free, 0),
                a = m(e.buffered, 0),
                i = m(e.cached, 0),
                s = m(e.available, n + a + i),
                l = Math.max(0, t - s),
                c = t > 0 ? Math.round(l / t * 100) : 0,
                f = function(k) {
                    return t > 0 ? Math.min(100, k / t * 100) : 0
                },
                d = e.bufferedSupported === !0;
            oe(p.ring, c, Ge(c)), p.ring.pct.textContent = c + "%", p.usedValue.textContent = S(l), p.bufferedValue.textContent = S(a), p.cachedValue.textContent = S(i), p.availableValue.textContent = S(s), p.bufferedRow.style.display = d ? "" : "none", p.bufferedLegend.style.display = d ? "" : "none", p.barUsed.style.width = f(l) + "%", p.barBuffered.style.width = d ? f(a) + "%" : "0%", p.barCached.style.width = f(i) + "%"
        }
    }

    function createStorageRow(e, r) {
        var t = o("tr", {
                className: "tr"
            }),
            n = o("td", {
                className: "td left",
                width: "33%"
            }, e),
            a = o("td", {
                className: "td left"
            }),
            i = o("div", {
                className: "cbi-progressbar"
            }),
            s = o("div"),
            l = o("small");
        return i.appendChild(s), a.append(i, l), t.append(n, a), {
            root: t,
            progress: i,
            bar: s,
            details: l,
            color: r
        }
    }

    function updateStorageRow(e, r) {
        if (!E(r)) {
            e.root.style.display = "none";
            return
        }
        var t = m(r.total, 0),
            n = m(r.used, 0),
            a = t > 0 ? ee(Math.floor(n / t * 100), 0, 100) : 0;
        e.root.style.display = "",
        e.progress.title = a + "%",
        e.bar.style.width = a + "%",
        e.bar.style.background = e.color,
        setText(e.bar, a + "%"),
        setText(e.details, S(n) + " / " + S(t))
    }

    function pe(e) {
        var r = b("storage-widget");
        if (r) {
            (!storageUI || storageUI.root.parentNode !== r) && (storageUI = function() {
                var t = createStorageRow("Disk space", "linear-gradient(90deg, #FF9800, #FFC107)"),
                    n = createStorageRow("Temp space", "linear-gradient(90deg, #2196F3, #64B5F6)"),
                    a = o("tbody", null, [t.root, n.root]),
                    i = o("table", {
                        className: "table"
                    }, a);
                return {
                    root: i,
                    disk: t,
                    temp: n
                }
            }(), x(r, storageUI.root)),
            updateStorageRow(storageUI.disk, u(e).root),
            updateStorageRow(storageUI.temp, u(e).tmp)
        }
    }

    function fhTempY(e) {
        return 180 - e / 100 * 152
    }

    function fhTempBuild() {
        var e = {},
            r = M("defs"),
            t = M("linearGradient", {
                id: "fh-temp-mercury",
                gradientUnits: "userSpaceOnUse",
                x1: 0,
                y1: 28,
                x2: 0,
                y2: 222
            }),
            n = M("g", {
                class: "temp-glow",
                fill: "url(#fh-temp-mercury)"
            }),
            a = [
                [100, 98, ""],
                [90, 88, " crit"],
                [70, 88, " hot"],
                [50, 98, ""],
                [25, 88, ""]
            ].map(function(i) {
                var l = fhTempY(i[0]);
                return M("line", {
                    class: "temp-tick" + i[2],
                    x1: 76,
                    x2: i[1],
                    y1: l,
                    y2: l
                })
            });
        return U(t, [M("stop", {
            class: "temp-stop-a",
            offset: 0
        }), M("stop", {
            class: "temp-stop-b",
            offset: 1
        })]), r.appendChild(t), e.fill = M("rect", {
            class: "temp-fill",
            x: 26,
            width: 20,
            rx: 10
        }), U(n, [e.fill, M("circle", {
            cx: 36,
            cy: 196,
            r: 24
        })]), e.mark = M("line", {
            class: "temp-mark",
            x1: 76,
            x2: 98
        }), e.svg = M("svg", {
            class: "temp-thermo",
            viewBox: "0 0 110 232",
            fill: "none",
            role: "meter",
            "aria-label": "CPU Temp",
            "aria-valuemin": 0,
            "aria-valuemax": 100
        }), U(e.svg, [r, M("path", {
            class: "temp-tube",
            d: "M16 168.5V22a20 20 0 0 1 40 0v146.5a34 34 0 1 1-40 0Z"
        }), n, a, e.mark]), e.num = o("span", {
            className: "temp-num"
        }), e.root = o("div", {
            className: "temp-card"
        }, [e.svg, o("span", {
            className: "temp-sep",
            "aria-hidden": "true"
        }), o("div", {
            className: "temp-info"
        }, [e.label = o("span", {
            className: "temp-label"
        }), o("div", {
            className: "temp-value"
        }, [e.num, o("span", {
            className: "temp-unit"
        }, "\xB0C")])])]), e
    }

    function ve(e) {
        var r = b("temp-widget");
        if (r) {
            var t = m(u(e[0]).value, NaN);
            if (!isFinite(t)) {
                fhTemp = null, x(r, K("Sensor unavailable"));
                return
            }
            var n = t < 70 ? "" : t < 90 ? " is-hot" : " is-crit",
                a = t < 70 ? "Normal" : t < 90 ? "Hot" : "Critical",
                i = ee(t, 0, 100),
                l = fhTempY(i),
                s = (H(u(e[0]).label, 32) || "CPU") + " Temp";
            (!fhTemp || fhTemp.root.parentNode !== r) && (fhTemp = fhTempBuild(), x(r, fhTemp.root)), fhTemp.label.textContent = s, fhTemp.svg.setAttribute("aria-label", s), fhTemp.root.className = "temp-card" + n, fhTemp.num.textContent = String(t), fhTemp.fill.setAttribute("y", l), fhTemp.fill.setAttribute("height", 200 - l), fhTemp.mark.setAttribute("y1", l + 8), fhTemp.mark.setAttribute("y2", l + 8), fhTemp.svg.setAttribute("aria-valuenow", i), fhTemp.svg.setAttribute("aria-valuetext", t + "\xB0C, " + a)
        }
    }

    function je(e) {
        var r = new Map,
            t = [],
            n = u(e);
        return Object.keys(n).forEach(function(a) {
            var i = u(n[a]),
                s = u(i.config);
            A(i.interfaces).forEach(function(l) {
                var c = u(l),
                    f = u(c.config),
                    d = I(c.ifname) ? c.ifname : I(f.ifname) ? f.ifname : "";
                if (!(!d || r.has(d))) {
                    var k = {
                        ifname: d,
                        radioDisabled: !!i.disabled,
                        ifaceDisabled: !!f.disabled,
                        ssid: f.ssid ? H(f.ssid, 64) : d,
                        radioConfig: s
                    };
                    r.set(d, k), t.push(k)
                }
            })
        }), {
            byName: r,
            list: t
        }
    }

    function Ue(e) {
        var r = new Map;
        return A(u(e).dhcp_leases).forEach(function(t) {
            var n = u(t),
                a = re(n.macaddr);
            a && r.set(a, {
                ip: n.ipaddr || null,
                name: n.hostname && n.hostname !== "*" ? H(n.hostname, 64) : null
            })
        }), r
    }

    function Ke(e, r, t) {
        var n = m(e, 0);
        if (n) {
            var a = n / 1e3;
            return a < 2.5 ? "2.4GHz" : a < 5.925 ? "5GHz" : "6GHz"
        }
        var i = typeof r.band == "string" ? r.band.toLowerCase() : "";
        if (i === "2g") return "2.4GHz";
        if (i === "5g") return "5GHz";
        if (i === "6g") return "6GHz";
        var s = typeof r.hwmode == "string" ? r.hwmode.toLowerCase() : "";
        if (s) {
            var l = s.indexOf("b") !== -1 || s.indexOf("g") !== -1;
            if (s.indexOf("a") !== -1 && !l) return "5GHz";
            if (l) return "2.4GHz"
        }
        return t || null
    }

    function We(e, r, t, n, a) {
        var i = !!(n.up || n.carrier),
            s = !!(r.ssid || r.bssid || r.channel);
        return {
            iface: e.ifname,
            ssid: r.ssid && r.ssid !== "unknown" ? H(r.ssid, 64) : e.ssid,
            carrier: !e.radioDisabled && !e.ifaceDisabled && (i || s),
            band: Ke(r.frequency, e.radioConfig, e.ifname),
            clients: A(t.results).map(function(l) {
                var c = u(l),
                    f = re(c.mac),
                    d = f ? a.get(f) : void 0;
                return {
                    mac: f,
                    signal: m(c.signal, null),
                    ip: d ? d.ip : null,
                    hostname: d ? d.name : null
                }
            })
        }
    }

    function qe(e, r) {
        return Object.keys(e).filter(function(t) {
            return t !== "lo" && I(t) && !r.has(t) && !Ee.some(function(n) {
                return n.test(t)
            })
        }).sort().map(function(t) {
            var n = u(X(e, t)),
                a = String(w(n.speed) ? "" : n.speed).match(/^(-?\d+)([HF])?$/i),
                i = a ? parseInt(a[1], 10) : 0;
            return {
                name: t,
                carrier: !!n.carrier,
                speed: i > 0 ? i : null
            }
        })
    }

    function me(e) {
        return e === "2.4GHz" ? 0 : e === "5GHz" ? 1 : e === "6GHz" ? 2 : 3
    }

    function Ye(e) {
        return e.map(function(r, t) {
            return {
                entry: r,
                index: t
            }
        }).sort(function(r, t) {
            return me(r.entry.band) - me(t.entry.band) || r.index - t.index
        }).map(function(r) {
            return r.entry
        })
    }

    function $e() {
        return Promise.all([g("wirelessStatus", [], null), g("iwinfoDevices", [], null), g("deviceStatus", [], null), g("dhcpLeases", [], null), g("lanClients", [], null)]).then(function(e) {
            var r = je(e[0]),
                t = u(e[2]),
                n = Ue(e[3]),
                a = [],
                i = new Set,
                l = e[4];
            return A(u(e[1]).devices).concat(Array.from(r.byName.keys())).forEach(function(s) {
                I(s) && !i.has(s) && (i.add(s), a.push(s))
            }), Promise.all(a.map(function(s) {
                return Promise.all([g("iwinfoInfo", [s], null), g("iwinfoAssoclist", [s], null)]).then(function(l) {
                    var c = r.byName.get(s) || {
                        ifname: s,
                        radioDisabled: !1,
                        ifaceDisabled: !1,
                        ssid: s,
                        radioConfig: {}
                    };
                    return We(c, u(l[0]), u(l[1]), u(X(t, s)), n)
                })
            })).then(function(s) {
                var c = Ye(s);
                return {
                    radios: c,
                    ports: qe(t, i),
                    lan: ot(l, c, n)
                }
            })
        })
    }

    function createPortEntry() {
        var e = o("div", {
                className: "fh-port"
            }),
            r = o("div", {
                className: "fh-port-kind"
            }),
            t = o("div", {
                className: "fh-port-name"
            }),
            n = o("div", {
                className: "fh-port-state"
            }),
            a = o("div", {
                className: "fh-port-speed"
            });
        return e.append(r, t, n, a), {
            root: e,
            kind: r,
            name: t,
            state: n,
            speed: a
        }
    }

    function updatePortEntry(e, r) {
        var t = I(r.name) ? r.name : "",
            n = !!r.carrier,
            a = m(r.speed, 0),
            i = a > 0 ? a >= 1e3 ? (a / 1e3).toFixed(1) + " Gbps" : a + " Mbps" : "";
        e.root.className = "fh-port" + (n ? " is-up" : ""),
        setText(e.kind, /wan/i.test(t) ? "WAN" : "LAN"),
        setText(e.name, t),
        setText(e.state, (n ? "●" : "○") + " " + (n ? "Online" : "No Link")),
        setText(e.speed, i),
        e.speed.style.display = i ? "" : "none"
    }

    function createLanEntry() {
        var e = o("tr", {
                className: "tr"
            }),
            r = o("td", {
                className: "td fh-c-host"
            }),
            t = o("td", {
                className: "td fh-c-ip"
            }),
            n = o("td", {
                className: "td fh-c-mac"
            });
        return e.append(r, t, n), {
            root: e,
            hostname: r,
            ip: t,
            mac: n
        }
    }

    function updateLanEntry(e, r) {
        setText(e.hostname, r.hostname || "Unknown"),
        setText(e.ip, r.ip || "-"),
        setText(e.mac, r.mac || "-")
    }

    function createNetworkUI() {
        var e = o("div", {
                className: "fh-tiles"
            }),
            r = K("No Ethernet ports found"),
            t = o("span", {
                className: "fh-chip fh-chip-lan"
            }, "LAN"),
            n = o("span", {
                className: "fh-clients-count"
            }),
            a = o("div", {
                className: "fh-clients-head"
            }, [t, n]),
            i = o("tr", {
                className: "tr"
            }, ["Hostname", "IP Address", "MAC"].map(function(d) {
                return o("th", {
                    className: "th"
                }, d)
            })),
            s = o("thead", null, i),
            l = o("tbody"),
            c = o("table", {
                className: "table fh-clients-table"
            }, [s, l]),
            f = o("div", {
                className: "fh-clients-scroll"
            }, c),
            d = o("div", {
                className: "fh-clients fh-clients-lan"
            }, [a, f]),
            k = K("Failed to load LAN clients"),
            h = o("div", {
                className: "fh-network-content"
            }, [r, e, d, k]);
        return {
            root: h,
            portsRoot: e,
            noPorts: r,
            ports: new Map,
            lanRoot: d,
            lanCount: n,
            lanBody: l,
            lanRows: new Map,
            lanError: k
        }
    }

    function Ze(e, t) {
        var r = b("network-widget");
        if (r) {
            (!networkUI || networkUI.root.parentNode !== r) && (networkUI = createNetworkUI(), x(r, networkUI.root));
            var n = A(e),
                a = new Map,
                i = [];
            n.forEach(function(s) {
                if (I(u(s).name)) {
                    var l = s.name,
                        c = networkUI.ports.get(l) || createPortEntry();
                    a.set(l, !0), updatePortEntry(c, s), networkUI.ports.set(l, c), i.push(c.root)
                }
            }),
            pruneMap(networkUI.ports, a),
            syncOrder(networkUI.portsRoot, i),
            networkUI.portsRoot.style.display = i.length ? "" : "none",
            networkUI.noPorts.style.display = i.length ? "none" : "",
            networkUI.lanError.style.display = "none";
            if (t == null) {
                networkUI.lanRoot.style.display = "none",
                networkUI.lanError.style.display = ""
            } else {
                var s = A(u(t).clients),
                    l = new Map,
                    c = [];
                s.forEach(function(f, d) {
                    var k = typeof u(f).mac == "string" && f.mac ? f.mac : "unknown-" + d,
                        h = networkUI.lanRows.get(k) || createLanEntry();
                    l.set(k, !0), updateLanEntry(h, f), networkUI.lanRows.set(k, h), c.push(h.root)
                }),
                pruneMap(networkUI.lanRows, l),
                syncOrder(networkUI.lanBody, c),
                networkUI.lanRoot.style.display = c.length ? "" : "none",
                setText(networkUI.lanCount, c.length + " clients")
            }
        }
    }

    function it(e) {
        var r = String(e).split(".");
        return r.length === 4 ? ((+r[0] * 256 + +r[1]) * 256 + +r[2]) * 256 + +r[3] : 0
    }

    function ut(e, r) {
        if (!!e.hostname != !!r.hostname) return e.hostname ? -1 : 1;
        return (e.hostname && r.hostname ? e.hostname.localeCompare(r.hostname) : 0) || it(e.ip) - it(r.ip)
    }

    function ot(e, r, t) {
        if (e == null) return null;
        var n = new Set;
        r.forEach(function(a) {
            a.clients.forEach(function(i) {
                i.mac && n.add(i.mac)
            })
        });
        return {
            clients: A(u(e).clients).map(function(a) {
                var i = u(a),
                    s = re(i.mac),
                    l = s ? t.get(s) : void 0;
                return {
                    mac: s,
                    ip: i.ip || null,
                    hostname: l && l.name ? l.name : H(i.hostname, 64) || null
                }
            }).filter(function(a) {
                return a.mac && !n.has(a.mac)
            }).sort(ut)
        }
    }

    function Xe(e) {
        return e === "2.4GHz" ? "fh-band-24" : e === "5GHz" ? "fh-band-5" : e === "6GHz" ? "fh-band-6" : "fh-band-x"
    }

    function rr(e) {
        if (e === null) return "#F44336";
        if (e <= -80) return "rgb(244,67,54)";
        if (e >= -60) return "rgb(76,175,80)";
        var r, t, n;
        e < -70 ? (r = [244, 67, 54], t = [255, 152, 0], n = (e + 80) / 10) : (r = [255, 152, 0], t = [76, 175, 80], n = (e + 70) / 10);
        var a = r.map(function(i, s) {
            return Math.round(i + (t[s] - i) * n)
        });
        return "rgb(" + a.join(",") + ")"
    }

    function tr(e) {
        return e === null ? 0 : e >= -60 ? 4 : e >= -70 ? 3 : e >= -80 ? 2 : e >= -90 ? 1 : 0
    }

    function createRadioEntry() {
        var e = o("div", {
                className: "fh-radio"
            }),
            r = o("div", {
                className: "fh-radio-kind"
            }, "WiFi"),
            t = o("div", {
                className: "fh-radio-band"
            }),
            n = o("div", {
                className: "fh-radio-state"
            });
        return e.append(r, t, n), {
            root: e,
            band: t,
            state: n
        }
    }

    function updateRadioEntry(e, r) {
        var t = !!r.carrier;
        e.root.className = "fh-radio" + (t ? " is-up" : ""),
        setText(e.band, r.band || "Radio"),
        setText(e.state, (t ? "●" : "○") + " " + (t ? "Active" : "Down"))
    }

    function createWirelessClientRow() {
        var e = o("tr", {
                className: "tr"
            }),
            r = o("td", {
                className: "td fh-c-host"
            }),
            t = o("td", {
                className: "td fh-c-ip"
            }),
            n = o("td", {
                className: "td fh-c-mac"
            }),
            a = o("td", {
                className: "td fh-c-sig"
            }),
            i = o("div", {
                className: "fh-signal"
            }),
            s = [];
        for (var l = 0; l < 4; l++) {
            var c = o("div");
            i.appendChild(c), s.push(c)
        }
        return a.appendChild(i), e.append(r, t, n, a), {
            root: e,
            hostname: r,
            ip: t,
            mac: n,
            signal: i,
            bars: s
        }
    }

    function updateWirelessClientRow(e, r) {
        var t = m(r.signal, null),
            n = rr(t),
            a = tr(t);
        setText(e.hostname, r.hostname || "-"),
        setText(e.ip, r.ip || "-"),
        setText(e.mac, r.mac || "-"),
        e.signal.style.setProperty("--fh-sig", n),
        e.signal.title = (w(t) ? "?" : t) + " dBm",
        e.bars.forEach(function(i, s) {
            i.classList.toggle("is-on", s < a)
        })
    }

    function createWirelessGroup() {
        var e = o("span", {
                className: "fh-chip fh-chip-ssid"
            }),
            r = o("span", {
                className: "fh-chip"
            }),
            t = o("span", {
                className: "fh-clients-count"
            }),
            n = o("div", {
                className: "fh-clients-head"
            }, [e, r, t]),
            a = o("tr", {
                className: "tr"
            }, Ne.map(function(i) {
                return o("th", {
                    className: "th"
                }, i)
            })),
            s = o("tbody"),
            l = o("table", {
                className: "table fh-clients-table"
            }, [o("thead", null, a), s]),
            c = o("div", {
                className: "fh-clients-scroll"
            }, l),
            f = o("div", {
                className: "fh-clients"
            }, [n, c]);
        return {
            root: f,
            ssid: e,
            band: r,
            count: t,
            body: s,
            rows: new Map
        }
    }

    function updateWirelessGroup(e, r) {
        var t = A(r.clients),
            n = new Map,
            a = [];
        e.band.className = "fh-chip " + Xe(r.band),
        setText(e.ssid, r.ssid || r.iface),
        setText(e.band, r.band || "Radio"),
        setText(e.count, t.length + " clients"),
        t.forEach(function(i, s) {
            var l = typeof u(i).mac == "string" && i.mac ? i.mac : "unknown-" + s,
                c = e.rows.get(l) || createWirelessClientRow();
            n.set(l, !0), updateWirelessClientRow(c, i), e.rows.set(l, c), a.push(c.root)
        }),
        pruneMap(e.rows, n),
        syncOrder(e.body, a)
    }

    function createWirelessUI() {
        var e = o("div", {
                className: "fh-tiles fh-tiles-radios"
            }),
            r = K("No wireless radios found"),
            t = o("div", {
                className: "fh-wireless-clients"
            }),
            n = K("No connected clients"),
            a = o("div", {
                className: "fh-wireless-content"
            }, [r, e, n, t]);
        return {
            root: a,
            noRadios: r,
            radiosRoot: e,
            radios: new Map,
            noClients: n,
            clientsRoot: t,
            groups: new Map
        }
    }

    function or(e) {
        var r = b("wireless-widget");
        if (r) {
            (!wirelessUI || wirelessUI.root.parentNode !== r) && (wirelessUI = createWirelessUI(), x(r, wirelessUI.root));
            var t = A(e),
                n = new Map,
                a = [];
            t.forEach(function(i) {
                if (I(u(i).iface)) {
                    var s = i.iface,
                        l = wirelessUI.radios.get(s) || createRadioEntry();
                    n.set(s, !0), updateRadioEntry(l, i), wirelessUI.radios.set(s, l), a.push(l.root)
                }
            }),
            pruneMap(wirelessUI.radios, n),
            syncOrder(wirelessUI.radiosRoot, a),
            wirelessUI.noRadios.style.display = a.length ? "none" : "",
            wirelessUI.radiosRoot.style.display = a.length ? "" : "none";
            var i = new Map,
                s = [];
            t.forEach(function(l) {
                if (I(u(l).iface) && A(u(l).clients).length > 0) {
                    var c = l.iface,
                        f = wirelessUI.groups.get(c) || createWirelessGroup();
                    i.set(c, !0), updateWirelessGroup(f, l), wirelessUI.groups.set(c, f), s.push(f.root)
                }
            }),
            pruneMap(wirelessUI.groups, i),
            syncOrder(wirelessUI.clientsRoot, s),
            wirelessUI.noClients.style.display = a.length && !s.length ? "" : "none",
            wirelessUI.clientsRoot.style.display = s.length ? "" : "none"
        }
    }

    function sr(e) {
        var r = b("internet-value");
        if (!r) return D;
        var t = u(e).status || "Checking...";
        return r.textContent = t, r.dataset.state = t === "Online" ? "online" : t === "Offline" ? "offline" : "checking", t === "Online" || t === "Offline" ? D : xe
    }

    function lr() {
        return [T({
            name: "system",
            delay: 0,
            interval: 2e3,
            load: function() {
                return Promise.all([g("systemInfo", [], null), g("fileRead", ["/proc/meminfo"], null)]).then(function(e) {
                    var r = u(e[1]);
                    return {
                        info: u(e[0]),
                        meminfo: typeof r.data == "string" ? r.data : ""
                    }
                })
            },
            apply: function(e) {
                var r = m(e.info.uptime, null);
                r !== null && r >= 0 && (ne(r), F("uptime", r));
                var t = _e(e.info, e.meminfo);
                t.total > 0 && (ce(t), F("memory", t))
            }
        }), T({
            name: "cpu",
            delay: 150,
            interval: 2e3,
            load: function() {
                return g("cpu", [], null)
            },
            apply: function(e) {
                e && (ue(e), F("cpu", e))
            }
        }), T({
            name: "temp",
            delay: 300,
            interval: 5e3,
            load: function() {
                return g("temp", [], null)
            },
            apply: function(e) {
                if (e) {
                    var r = A(u(e).sensors).slice(0, 1);
                    ve(r), F("temp", r)
                }
            }
        }), T({
            name: "storage",
            delay: 450,
            interval: 15e3,
            load: function() {
                return g("storage", [], null)
            },
            apply: function(e) {
                e && (pe(u(e)), F("storage", u(e)))
            }
        }), T({
            name: "network",
            delay: 600,
            interval: 6e3,
            timeout: be,
            load: $e,
            apply: function(e) {
                or(e.radios), Ze(e.ports, e.lan)
            }
        }), T({
            name: "internet",
            delay: 750,
            interval: D,
            load: function() {
                return g("internet", [], null)
            },
            apply: function(e) {
                return e ? sr(e) : D
            }
        })]
    }

    function ur() {
        var e = b("fhDashToggle"),
            r = b("fhDashIndicatorLabel");
        e && e.addEventListener("click", function() {
            N = !N, e.classList.toggle("paused", N), e.setAttribute("aria-pressed", String(N)), r && (r.textContent = N ? "Paused" : "Refreshing"), W()
        })
    }

    function ge() {
        Z || !window.L || typeof L.require != "function" || (Z = !0, L.require("rpc").then(function(e) {
            J = Fe(e), ze(), ur(), g("board", [], null).then(function(r) {
                Le(r && typeof r.model == "string" ? H(r.model, 80) : "")
            });
            j = lr();
            var pendingInitialRuns = j.length;
            var dashboard = document.querySelector(".dashboard");
            var onInitialRunComplete = function() {
                pendingInitialRuns--;
                if (pendingInitialRuns <= 0 && dashboard)
                    dashboard.classList.remove("fh-dashboard-initializing");
            };
            j.forEach(function(r) {
                r.onInitialComplete(onInitialRunComplete);
                r.start()
            });
            ae();
            document.addEventListener("visibilitychange", W);
            W()
        }, function(e) {
            var dashboard = document.querySelector(".dashboard");
            dashboard && dashboard.classList.remove("fh-dashboard-initializing");
            console.error("Error loading rpc module:", e)
        }))
    }
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", ge) : ge()
})();
