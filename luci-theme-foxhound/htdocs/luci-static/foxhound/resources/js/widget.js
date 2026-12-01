(function() {
    "use strict";
    var Ee = "http://www.w3.org/2000/svg",
        Q = 4e3,
        Pe = 12e3,
        Y = 2 * Math.PI * 44,
        $ = 160,
        _ = 42,
        Te = 24,
        ee = "fh_dash_snapshot_v1",
        re = "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022",
        te = 15,
        Me = 8e3,
        E = 1e4,
        D = 1e4,
        Re = 2e3,
        ke = [4, 7, 10, 13],
        ze = ["Hostname", "IP Address", "MAC", "Signal"],
        Be = [/^br-/, /^ifb/, /^gre/, /^tun/, /^wg/, /^phy/, /^sit/, /^gretap/, /^ip6tnl/, /^tunl/, /^mon\./, /^wlan/, /^wifi/, /^hwsim/, /^imq/, /^teql/, /^docker/, /^veth/, /^erspan/],
        Le = /^[A-Za-z0-9_.:-]{1,32}$/,
        Fe = /^([0-9A-F]{2}:){5}[0-9A-F]{2}$/,
        De = /^[0-9A-Fa-f:.]{2,45}$/,
        H = "var(--card-success)",
        O = "var(--card-warning)",
        ne = "var(--card-danger)",
        ae = "var(--primary-color-high)",
        Ie = {
            padding: "20px",
            textAlign: "center",
            color: "#999",
            fontSize: "16px"
        },
        ie = null,
        P = !1,
        J = [],
        p = {},
        h = null,
        d = null,
        G = null,
        j = 0,
        C = {
            base: null,
            at: 0,
            text: ""
        };

    function m(e) {
        return document.getElementById(e)
    }

    function oe() {
        return window.performance && performance.now ? performance.now() : Date.now()
    }

    function N(e) {
        return e == null
    }

    function T(e) {
        return e !== null && typeof e == "object" && !Array.isArray(e)
    }

    function u(e) {
        return T(e) ? e : {}
    }

    function M(e) {
        return Array.isArray(e) ? e : []
    }

    function le(e, r) {
        return Object.prototype.hasOwnProperty.call(e, r) ? e[r] : void 0
    }

    function g(e, r) {
        if (N(e) || e === "") return r;
        var t = Number(e);
        return isFinite(t) ? t : r
    }

    function se(e, r, t) {
        return Math.min(t, Math.max(r, e))
    }

    function w(e, r) {
        return typeof e != "string" ? "" : e.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, r || 64)
    }

    function ue(e) {
        if (typeof e != "string") return null;
        var r = e.toUpperCase();
        return Fe.test(r) ? r : null
    }

    function ce(e) {
        return typeof e == "string" && De.test(e)
    }

    function W(e) {
        return typeof e == "string" && Le.test(e)
    }

    function Ve(e, r) {
        return W(e) ? e : W(r) ? r : ""
    }

    function R(e) {
        var r = Number(e);
        if (!isFinite(r) || r <= 0) return "0 B";
        var t = Math.min(4, Math.floor(Math.log(r) / Math.log(1024)));
        return parseFloat((r / Math.pow(1024, t)).toFixed(1)) + " " + ["B", "KB", "MB", "GB", "TB"][t]
    }

    function _e(e) {
        var r = Math.max(0, Math.floor(e)),
            t = Math.floor(r / 86400),
            n = Math.floor(r % 86400 / 3600),
            a = Math.floor(r % 3600 / 60),
            i = r % 60;
        return (t > 0 ? t + " day " : "") + n + "h " + a + "m " + i + "s"
    }

    function He(e, r) {
        Object.keys(r).forEach(function(t) {
            e.style[t] = r[t]
        })
    }

    function X(e, r) {
        if (!(N(r) || r === !1)) {
            if (Array.isArray(r)) {
                r.forEach(function(t) {
                    X(e, t)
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
            N(i) || (a === "className" ? n.className = i : a === "style" ? He(n, i) : n.setAttribute(a, String(i)))
        }), X(n, t), n
    }

    function k(e, r) {
        var t = document.createElementNS(Ee, e);
        return Object.keys(r || {}).forEach(function(n) {
            t.setAttribute(n, String(r[n]))
        }), t
    }

    function Oe(e) {
        for (; e.firstChild;) e.removeChild(e.firstChild)
    }

    function y(e, r) {
        Oe(e), X(e, r)
    }

    function I(e, r) {
        return o("div", {
            style: r || Ie
        }, e)
    }

    function fe(e, r) {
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

    function v(e, r, t) {
        return fe(Promise.resolve().then(function() {
            return ie[e].apply(null, r)
        }), Q).then(function(n) {
            return n === void 0 ? t : n
        }, function(n) {
            return console.error("[foxhound] " + e + ":", n), t
        })
    }

    function Ge(e) {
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
            vpnStatus: e.declare({
                object: "foxhound",
                method: "vpn_status"
            })
        }
    }

    function A(e) {
        var r = null,
            t = !1,
            n = !1;

        function a(s) {
            clearTimeout(r), r = null, n && (r = setTimeout(l, s))
        }

        function i(s) {
            a(typeof s == "number" && s > 0 ? s : e.interval)
        }

        function l() {
            if (r = null, !!n) {
                if (t) {
                    a(e.interval);
                    return
                }
                t = !0;
                var s = Promise.resolve().then(e.load),
                    c = function() {
                        t = !1
                    };
                s.then(c, c), fe(s, e.timeout || Q).then(function(f) {
                    return e.apply(f)
                }).catch(function(f) {
                    return console.error("[foxhound] " + e.name + ":", f), e.onError ? e.onError(f) : void 0
                }).then(i, function() {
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
            }
        }
    }

    function Z() {
        var e = !P && !document.hidden;
        J.forEach(function(r) {
            e ? r.resume() : r.pause()
        })
    }

    function V(e, r) {
        p[e] = r;
        try {
            sessionStorage.setItem(ee, JSON.stringify(p))
        } catch {
            return
        }
    }

    function je() {
        try {
            var e = sessionStorage.getItem(ee);
            p = e ? u(JSON.parse(e)) : {}
        } catch {
            p = {}
        }
        typeof p.uptime == "number" && de(p.uptime), T(p.memory) && xe(p.memory), T(p.cpu) && be(p.cpu), Array.isArray(p.temp) && Se(p.temp), T(p.storage) && Ne(p.storage)
    }

    function de(e) {
        C.base = e, C.at = oe(), pe()
    }

    function pe() {
        var e = m("uptime-value");
        if (!(!e || C.base === null)) {
            var r = _e(C.base + (oe() - C.at) / 1e3);
            r !== C.text && (C.text = r, e.textContent = r)
        }
    }

    function We(e) {
        var r = m("model-value");
        r && (r.textContent = e || "Unknown")
    }

    function ve() {
        var e = k("circle", {
            class: "ring-progress",
            cx: 52,
            cy: 52,
            r: 44
        });
        e.style.strokeDasharray = String(Y), e.style.strokeDashoffset = String(Y);
        var r = k("svg", {
            class: "ring",
            viewBox: "0 0 104 104"
        });
        r.appendChild(k("circle", {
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

    function me(e, r, t) {
        e.progress.style.strokeDashoffset = String(Y * (1 - r / 100)), t && (e.progress.style.stroke = t)
    }

    function z(e, r) {
        return o("div", {
            className: "stat-row"
        }, [o("span", {
            className: "k"
        }, e), r])
    }

    function B(e) {
        return o("span", {
            className: "v"
        }, e)
    }

    function U(e, r) {
        return o("span", null, [o("i", {
            className: "sw",
            style: {
                background: e
            }
        }), r])
    }

    function ge(e) {
        if (N(e)) return null;
        var r = Number(e);
        return isFinite(r) ? Math.round(se(r, 0, 100)) : null
    }

    function Ue(e) {
        return M(e).map(ge).filter(function(r) {
            return r !== null
        }).slice(-Te)
    }

    function Ke(e) {
        return e < 50 ? H : e < 80 ? O : ne
    }

    function qe(e) {
        var r = e.length;
        if (r < 2) return [];
        var t = $ / (r - 1),
            n = Math.min.apply(null, e),
            a = Math.max.apply(null, e),
            i = a - n,
            l = i < 14 ? (14 - i) / 2 : i * .15;
        n = Math.max(0, n - l), a = Math.min(100, a + l), a - n < 1 && (a = Math.min(100, n + 1));
        var s = a - n;
        return e.map(function(c, f) {
            return {
                x: f * t,
                y: _ - 3 - 36 * se((c - n) / s, 0, 1)
            }
        })
    }

    function x(e) {
        return e.toFixed(2)
    }

    function he(e) {
        if (e.length === 0) return "";
        for (var r = "M" + x(e[0].x) + "," + x(e[0].y), t = 0; t < e.length - 1; t++) {
            var n = e[t - 1] || e[t],
                a = e[t],
                i = e[t + 1],
                l = e[t + 2] || i;
            r += "C" + x(a.x + (i.x - n.x) / 6) + "," + x(a.y + (i.y - n.y) / 6) + "," + x(i.x - (l.x - a.x) / 6) + "," + x(i.y - (l.y - a.y) / 6) + "," + x(i.x) + "," + x(i.y)
        }
        return r
    }

    function Ye(e) {
        return e.length === 0 ? "" : he(e) + "L" + x($) + "," + x(_) + "L0," + x(_) + "Z"
    }

    function $e() {
        var e = ve(),
            r = B("0.00 0.00 0.00"),
            t = B("?"),
            n = k("path", {
                class: "cpu-spark-fill"
            }),
            a = k("path", {
                class: "cpu-spark-line"
            }),
            i = k("svg", {
                class: "cpu-spark",
                viewBox: "0 0 " + $ + " " + _,
                preserveAspectRatio: "none",
                "aria-hidden": "true"
            });
        i.appendChild(n), i.appendChild(a);
        var l = o("div", {
            className: "stat-rows"
        }, [z("Load Average", r), z("Cores", t)]);
        return {
            root: o("div", {
                className: "stat-split"
            }, [e.wrap, o("div", null, [l, i])]),
            ring: e,
            loadValue: r,
            coreValue: t,
            fillPath: n,
            linePath: a
        }
    }

    function be(e) {
        var r = m("cpu-widget");
        if (r) {
            (!h || h.root.parentNode !== r) && (h = $e(), y(r, h.root));
            var t = ge(e.usage),
                n = t === null ? null : Ke(t);
            h.ring.pct.textContent = t === null ? "0%" : t + "%", me(h.ring, t || 0, n), h.loadValue.textContent = typeof e.loadavg == "string" && e.loadavg ? e.loadavg : "0.00 0.00 0.00", h.coreValue.textContent = N(e.cores) ? "?" : String(e.cores);
            var a = qe(Ue(e.history));
            h.linePath.setAttribute("d", he(a)), h.fillPath.setAttribute("d", Ye(a)), n && (h.linePath.style.stroke = n, h.fillPath.style.fill = n)
        }
    }

    function ye(e, r) {
        if (typeof e != "string") return null;
        var t = e.match(new RegExp("^" + r + ":\\s+(\\d+)\\s*kB", "m"));
        return t ? parseInt(t[1], 10) * 1024 : null
    }

    function Je(e, r) {
        var t = u(e.memory),
            n = g(t.free, 0),
            a = g(t.buffered, 0),
            i = ye(r, "Cached") || 0,
            l = ye(r, "MemAvailable"),
            s = l !== null ? l : n + a + i;
        return {
            total: g(t.total, 0),
            free: n,
            buffered: a,
            cached: i,
            available: s,
            bufferedSupported: a > 0
        }
    }

    function Xe(e) {
        return e < 60 ? H : e < 85 ? O : ne
    }

    function Ze() {
        var e = ve(),
            r = B("0 B"),
            t = B("0 B"),
            n = B("0 B"),
            a = B("0 B"),
            i = z("Buffered", t),
            l = o("i", {
                style: {
                    width: "0%",
                    background: H
                }
            }),
            s = o("i", {
                style: {
                    width: "0%",
                    background: O
                }
            }),
            c = o("i", {
                style: {
                    width: "0%",
                    background: ae
                }
            }),
            f = U(O, "Buffered"),
            b = o("div", {
                className: "stat-rows"
            }, [z("Available", a), z("Used", r), i, z("Cached", n)]),
            S = o("div", {
                className: "meter-stack"
            }, [l, s, c]),
            F = o("div", {
                className: "legend"
            }, [U(H, "Used"), f, U(ae, "Cached"), U("var(--dashboard-progress-track)", "Available")]);
        return {
            root: o("div", {
                className: "stat-split"
            }, [e.wrap, o("div", null, [b, S, F])]),
            ring: e,
            usedValue: r,
            bufferedValue: t,
            cachedValue: n,
            availableValue: a,
            bufferedRow: i,
            bufferedLegend: f,
            barUsed: l,
            barBuffered: s,
            barCached: c
        }
    }

    function xe(e) {
        var r = m("memory-widget");
        if (r) {
            (!d || d.root.parentNode !== r) && (d = Ze(), y(r, d.root));
            var t = g(e.total, 0),
                n = g(e.buffered, 0),
                a = g(e.cached, 0),
                i = g(e.available, 0),
                l = Math.max(0, t - i),
                s = t > 0 ? Math.round(l / t * 100) : 0,
                c = function(b) {
                    return t > 0 ? Math.min(100, b / t * 100) : 0
                },
                f = e.bufferedSupported === !0;
            me(d.ring, s, Xe(s)), d.ring.pct.textContent = s + "%", d.usedValue.textContent = R(l), d.bufferedValue.textContent = R(n), d.cachedValue.textContent = R(a), d.availableValue.textContent = R(i), d.bufferedRow.style.display = f ? "" : "none", d.bufferedLegend.style.display = f ? "" : "none", d.barUsed.style.width = c(l) + "%", d.barBuffered.style.width = c(n) + "%", d.barCached.style.width = c(a) + "%"
        }
    }

    function we(e, r, t) {
        var n = g(r.total, 0),
            a = g(r.used, 0),
            i = n > 0 ? Math.floor(a / n * 100) : 0;
        return o("tr", {
            className: "tr"
        }, [o("td", {
            className: "td left",
            width: "33%"
        }, e), o("td", {
            className: "td left"
        }, [o("div", {
            className: "cbi-progressbar",
            title: i + "%"
        }, [o("div", {
            style: {
                width: i + "%",
                background: t
            }
        }, i + "%")]), o("small", null, R(a) + " / " + R(n))])])
    }

    function Ne(e) {
        var r = m("storage-widget");
        if (r) {
            var t = [];
            T(e.root) && t.push(we("Disk space", e.root, "linear-gradient(90deg, #FF9800, #FFC107)")), T(e.tmp) && t.push(we("Temp space", e.tmp, "linear-gradient(90deg, #2196F3, #64B5F6)")), y(r, o("table", {
                className: "table"
            }, t))
        }
    }

    function Se(e) {
        var r = m("temp-widget");
        if (r) {
            var t = u(e[0]),
                n = g(t.value, NaN);
            if (!isFinite(n)) {
                y(r, I("Sensor unavailable"));
                return
            }
            var a = n < 70 ? "" : n < 90 ? " is-hot" : " is-crit",
                i = n < 70 ? "Normal" : n < 90 ? "Hot" : "Critical",
                l = (w(t.label, 16) || "CPU") + " Temp",
                s = se(n, 0, 100);
            y(r, o("div", {
                className: "temp-card" + a
            }, [o("div", {
                className: "temp-head"
            }, [o("span", {
                className: "temp-label"
            }, l), o("span", {
                className: "temp-status"
            }, o("span", {
                className: "temp-status-text"
            }, i))]), o("div", {
                className: "temp-value"
            }, [o("span", {
                className: "temp-num"
            }, n), o("span", {
                className: "temp-unit"
            }, "\xB0C")]), o("div", {
                className: "temp-meter",
                role: "meter",
                "aria-label": l,
                "aria-valuemin": 0,
                "aria-valuemax": 100,
                "aria-valuenow": s,
                "aria-valuetext": n + "\xB0C, " + i
            }, o("span", {
                className: "temp-meter-fill",
                style: {
                    width: s + "%"
                }
            }))]))
        }
    }

    function Qe(e) {
        var r = new Map,
            t = [],
            n = u(e);
        return Object.keys(n).forEach(function(a) {
            var i = u(n[a]),
                l = u(i.config);
            M(i.interfaces).forEach(function(s) {
                var c = u(s),
                    f = u(c.config),
                    b = Ve(c.ifname, f.ifname);
                if (!(!b || r.has(b))) {
                    var S = {
                        ifname: b,
                        radioDisabled: !!i.disabled,
                        ifaceDisabled: !!f.disabled,
                        ssid: w(f.ssid, 64) || b,
                        radioConfig: l
                    };
                    r.set(b, S), t.push(S)
                }
            })
        }), {
            byName: r,
            list: t
        }
    }

    function er(e) {
        var r = new Map;
        return M(u(e).dhcp_leases).forEach(function(t) {
            var n = u(t),
                a = ue(n.macaddr);
            if (a) {
                var i = typeof n.hostname == "string" && n.hostname !== "*" ? w(n.hostname, 64) : "";
                r.set(a, {
                    ip: ce(n.ipaddr) ? n.ipaddr : null,
                    hostname: i || null
                })
            }
        }), r
    }

    function rr(e, r) {
        var t = g(e, 0);
        if (t > 0) return t < 2500 ? "2.4GHz" : t < 5925 ? "5GHz" : "6GHz";
        var n = typeof r.band == "string" ? r.band.toLowerCase() : "";
        if (n === "2g") return "2.4GHz";
        if (n === "5g") return "5GHz";
        if (n === "6g") return "6GHz";
        var a = typeof r.hwmode == "string" ? r.hwmode.toLowerCase() : "";
        return /[bg]/.test(a) ? "2.4GHz" : a.indexOf("a") !== -1 ? "5GHz" : null
    }

    function tr(e, r, t, n, a) {
        var i = !!(n.up || n.carrier),
            l = !!(r.ssid || r.bssid || r.channel),
            s = typeof r.ssid == "string" ? r.ssid : "",
            c = s && s !== "unknown" && w(s, 64) || e.ssid;
        return {
            iface: e.ifname,
            ssid: c,
            carrier: !e.radioDisabled && !e.ifaceDisabled && (i || l),
            band: rr(r.frequency, e.radioConfig),
            clients: M(t.results).map(function(f) {
                var b = u(f),
                    S = ue(b.mac),
                    F = S ? a.get(S) : void 0;
                return {
                    mac: S,
                    signal: g(b.signal, null),
                    ip: F ? F.ip : null,
                    hostname: F ? F.hostname : null
                }
            })
        }
    }

    function nr(e, r) {
        return Object.keys(e).filter(function(t) {
            return t !== "lo" && W(t) && !r.has(t) && !Be.some(function(n) {
                return n.test(t)
            })
        }).sort().map(function(t) {
            var n = u(le(e, t)),
                a = String(N(n.speed) ? "" : n.speed).match(/^(-?\d+)[HF]?$/i),
                i = a ? parseInt(a[1], 10) : 0;
            return {
                name: t,
                carrier: !!n.carrier,
                speed: i > 0 ? i : null
            }
        })
    }

    function Ce(e) {
        return e === "2.4GHz" ? 0 : e === "5GHz" ? 1 : e === "6GHz" ? 2 : 3
    }

    function ar(e) {
        return e.map(function(r, t) {
            return {
                entry: r,
                index: t
            }
        }).sort(function(r, t) {
            return Ce(r.entry.band) - Ce(t.entry.band) || r.index - t.index
        }).map(function(r) {
            return r.entry
        })
    }

    function ir() {
        return Promise.all([v("wirelessStatus", [], null), v("iwinfoDevices", [], null), v("deviceStatus", [], null), v("dhcpLeases", [], null)]).then(function(e) {
            var r = Qe(e[0]),
                t = u(e[2]),
                n = er(e[3]),
                a = [],
                i = new Set;
            return M(u(e[1]).devices).concat(Array.from(r.byName.keys())).forEach(function(l) {
                W(l) && !i.has(l) && (i.add(l), a.push(l))
            }), Promise.all(a.map(function(l) {
                return Promise.all([v("iwinfoInfo", [l], null), v("iwinfoAssoclist", [l], null)]).then(function(s) {
                    var c = r.byName.get(l) || {
                        ifname: l,
                        radioDisabled: !1,
                        ifaceDisabled: !1,
                        ssid: l,
                        radioConfig: {}
                    };
                    return tr(c, u(s[0]), u(s[1]), u(le(t, l)), n)
                })
            })).then(function(l) {
                return {
                    radios: ar(l),
                    ports: nr(t, i)
                }
            })
        })
    }

    function or(e) {
        var r = e.carrier,
            t = "";
        r && e.speed && (t = e.speed >= 1e3 ? (e.speed / 1e3).toFixed(1) + " Gbps" : e.speed + " Mbps");
        var n = o("div", {
            style: {
                background: r ? "var(--net-port-active-bg)" : "var(--net-port-inactive-bg)",
                border: "1px solid " + (r ? "var(--net-port-active-border)" : "var(--net-port-inactive-border)"),
                borderRadius: "12px",
                padding: "16px",
                textAlign: "center",
                minWidth: "100px",
                flex: "1"
            }
        }, [o("div", {
            style: {
                fontSize: "10px",
                textTransform: "uppercase",
                color: "var(--net-port-label-color)",
                letterSpacing: "0.5px",
                marginBottom: "6px"
            }
        }, /wan/i.test(e.name) ? "WAN" : "LAN"), o("div", {
            style: {
                fontSize: "16px",
                color: "var(--net-port-name-color)",
                fontWeight: "700",
                marginBottom: "6px"
            }
        }, e.name), o("div", {
            style: {
                fontSize: "12px",
                color: r ? "var(--net-port-active-status-color)" : "var(--net-port-inactive-status-color)",
                fontWeight: "500"
            }
        }, r ? "\u25CF Online" : "\u25CB No Link")]);
        return t && n.appendChild(o("div", {
            style: {
                fontSize: "11px",
                color: "var(--net-port-speed-color)",
                marginTop: "4px"
            }
        }, t)), n
    }

    function lr(e) {
        var r = m("network-widget");
        if (r) {
            if (e.length === 0) {
                y(r, I("No Ethernet ports found", {
                    fontSize: "16px",
                    color: "var(--net-port-empty-color)"
                }));
                return
            }
            y(r, o("div", {
                style: {
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "12px"
                }
            }, e.map(or)))
        }
    }

    function sr(e) {
        var r = e.carrier;
        return o("div", {
            style: {
                background: r ? "var(--wifi-radio-active-bg)" : "var(--wifi-radio-inactive-bg)",
                border: "1px solid " + (r ? "var(--wifi-radio-active-border)" : "var(--wifi-radio-inactive-border)"),
                borderRadius: "10px",
                lineHeight: "1.5",
                padding: "14px 18px",
                textAlign: "center",
                minWidth: "120px",
                flex: "1"
            }
        }, [o("div", {
            style: {
                fontSize: "16px",
                textTransform: "uppercase",
                color: "var(--wifi-radio-label-color)",
                letterSpacing: "0.5px",
                marginBottom: "6px"
            }
        }, "WiFi"), o("div", {
            style: {
                fontSize: "25px",
                color: "var(--wifi-radio-name-color)",
                fontWeight: "700",
                marginBottom: "6px"
            }
        }, e.band || "Radio"), o("div", {
            style: {
                fontSize: "17px",
                color: r ? "var(--wifi-radio-active-color)" : "var(--wifi-radio-inactive-color)",
                fontWeight: "500"
            }
        }, r ? "\u25CF Active" : "\u25CB Down")])
    }

    function ur(e) {
        return e === "2.4GHz" ? {
            bg: "var(--wifi-band-24-bg)",
            fg: "var(--wifi-band-24-color)"
        } : e === "5GHz" ? {
            bg: "var(--wifi-band-5-bg)",
            fg: "var(--wifi-band-5-color)"
        } : e === "6GHz" ? {
            bg: "var(--wifi-band-6-bg)",
            fg: "var(--wifi-band-6-color)"
        } : {
            bg: "var(--wifi-band-default-bg)",
            fg: "var(--wifi-band-default-color)"
        }
    }

    function fr(e) {
        if (e === null) return "var(--wifi-client-signal-poor)";
        if (e <= -80) return "rgb(244,67,54)";
        if (e >= -60) return "rgb(76,175,80)";
        var r, t, n;
        e < -70 ? (r = [244, 67, 54], t = [255, 152, 0], n = (e + 80) / 10) : (r = [255, 152, 0], t = [76, 175, 80], n = (e + 70) / 10);
        var a = r.map(function(i, l) {
            return Math.round(i + (t[l] - i) * n)
        });
        return "rgb(" + a.join(",") + ")"
    }

    function dr(e) {
        return e === null ? 0 : e >= -60 ? 4 : e >= -70 ? 3 : e >= -80 ? 2 : e >= -90 ? 1 : 0
    }

    function pr() {
        return o("tr", {
            className: "tr",
            style: {
                borderBottom: "1px solid var(--wifi-client-table-header-border)"
            }
        }, ze.map(function(e) {
            return o("th", {
                style: {
                    color: "var(--wifi-client-table-header-color)",
                    fontSize: "14px",
                    padding: "6px"
                }
            }, e)
        }))
    }

    function vr(e) {
        var r = e.signal,
            t = fr(r),
            n = dr(r),
            a = ke.map(function(i, l) {
                return o("div", {
                    style: {
                        width: "3px",
                        height: i + "px",
                        borderRadius: "1px",
                        background: l < n ? t : "var(--wifi-client-row-border)"
                    }
                })
            });
        return o("tr", {
            className: "tr",
            style: {
                borderBottom: "1px solid var(--wifi-client-row-border)"
            }
        }, [o("td", {
            style: {
                color: "var(--wifi-client-hostname-color)",
                fontSize: "14px",
                padding: "6px"
            }
        }, e.hostname || "-"), o("td", {
            style: {
                color: "var(--wifi-client-ip-color)",
                fontSize: "14px",
                padding: "6px"
            }
        }, e.ip || "-"), o("td", {
            style: {
                color: "var(--wifi-client-mac-color)",
                fontSize: "14px",
                padding: "6px",
                fontFamily: "monospace"
            }
        }, e.mac || "-"), o("td", {
            style: {
                paddingLeft: "16px"
            }
        }, o("div", {
            title: (N(e.signal) ? "?" : e.signal) + " dBm",
            style: {
                display: "inline-flex",
                alignItems: "flex-end",
                gap: "2px",
                height: "14px"
            }
        }, a))])
    }

    function mr(e) {
        var r = ur(e.band),
            t = o("table", {
                className: "table"
            }, [pr()].concat(e.clients.map(vr)));
        return o("div", {
            style: {
                background: "var(--wifi-client-group-bg)",
                borderRadius: "12px",
                padding: "16px",
                marginBottom: "16px"
            }
        }, [o("div", {
            style: {
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "12px"
            }
        }, [o("span", {
            style: {
                background: "var(--wifi-client-ssid-bg)",
                color: "var(--wifi-client-ssid-color)",
                padding: "4px 10px",
                borderRadius: "6px",
                fontSize: "12px",
                fontWeight: "700"
            }
        }, e.ssid || e.iface), o("span", {
            style: {
                background: r.bg,
                color: r.fg,
                padding: "4px 10px",
                borderRadius: "6px",
                fontSize: "12px",
                fontWeight: "700",
                marginRight: "4px"
            }
        }, e.band || "Radio"), o("span", {
            style: {
                color: "var(--wifi-client-count-color)",
                fontSize: "11px"
            }
        }, "\u{1F465} " + e.clients.length + " clients")]), o("div", {
            style: {
                overflowX: "auto",
                textAlign: "left"
            }
        }, t)])
    }

    function gr(e) {
        var r = m("wireless-widget");
        if (r) {
            if (e.length === 0) {
                y(r, I("No wireless radios found", {
                    padding: "20px",
                    textAlign: "center",
                    color: "var(--wifi-radio-empty-color)",
                    fontSize: "16px"
                }));
                return
            }
            var t = e.filter(function(a) {
                    return a.clients.length > 0
                }).map(mr),
                n = [o("div", {
                    style: {
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "12px",
                        marginBottom: "20px"
                    }
                }, e.map(sr))];
            t.length > 0 ? n.push(t) : n.push(I("No connected clients", {
                padding: "20px",
                textAlign: "center",
                color: "var(--wifi-client-empty-color)",
                fontSize: "16px"
            })), y(r, n)
        }
    }

    function K(e, r) {
        var t = m("vpn-widget");
        !t || e === G || (G = e, y(t, I(r)))
    }

    function q(e, r) {
        return o("tr", {
            className: "tr"
        }, [o("td", {
            className: "td left",
            width: "33%"
        }, e), o("td", {
            className: "td left"
        }, r)])
    }

    function hr(e) {
        var r = o("span", {
                style: {
                    fontFamily: "monospace"
                }
            }, re),
            t = o("a", {
                href: "#",
                style: {
                    color: "#26C6DA",
                    marginLeft: "10px",
                    fontSize: "13px",
                    textDecoration: "none",
                    outline: "none",
                    cursor: "pointer"
                }
            }, "Show"),
            n = !1;
        return t.addEventListener("click", function(a) {
            a.preventDefault(), n = !n, r.textContent = n ? e : re, t.textContent = n ? "Hide" : "Show"
        }), o("span", null, [r, t])
    }

    function br(e) {
        var r = m("vpn-widget");
        r && y(r, o("table", {
            className: "table"
        }, [q("Status", o("span", {
            style: {
                color: "#4CAF50",
                fontWeight: "700"
            }
        }, "Active")), q("Client", e.client), q("Location", e.location), q("IP Address", e.ip ? hr(e.ip) : e.loading ? "Loading..." : "-")]))
    }

    function yr(e) {
        var r = w(e.package, 32),
            t = w(e.label, 40);
        if (!r) return K("none", "No VPN Detected"), E;
        if (e.active !== !0) return K("off", "No Active Profile"), E;
        var n = ce(e.ip) ? e.ip : "";
        j = n ? 0 : Math.min(j + 1, te + 1);
        var a = !n && j <= te,
            i = w(e.country_iso, 8).toUpperCase(),
            l = w(e.city, 64),
            s = i && l ? i + " - " + l : i || l || (a ? "Loading..." : "-"),
            c = JSON.stringify([r, t, n, i, l, a]);
        return c !== G && (G = c, br({
            client: t || r,
            ip: n,
            location: s,
            loading: a
        })), a ? Math.min(1e3 * Math.pow(2, j - 1), Me) : E
    }

    function xr(e) {
        var r = m("internet-value");
        if (!r) return D;
        var t = u(e).status;
        return t === "Online" ? (r.textContent = "Online", r.style.color = "#00b386", D) : t === "Offline" ? (r.textContent = "Offline", r.style.color = "#F44336", D) : (r.textContent = "Checking...", r.style.color = "var(--internet-status-color)", Re)
    }

    function wr() {
        return [A({
            name: "system",
            delay: 0,
            interval: 2e3,
            load: function() {
                return Promise.all([v("systemInfo", [], null), v("fileRead", ["/proc/meminfo"], null)]).then(function(e) {
                    var r = u(e[1]);
                    return {
                        info: u(e[0]),
                        meminfo: typeof r.data == "string" ? r.data : ""
                    }
                })
            },
            apply: function(e) {
                var r = g(e.info.uptime, null);
                r !== null && r >= 0 && (de(r), V("uptime", r));
                var t = Je(e.info, e.meminfo);
                t.total > 0 && (xe(t), V("memory", t))
            }
        }), A({
            name: "cpu",
            delay: 150,
            interval: 2e3,
            load: function() {
                return v("cpu", [], null)
            },
            apply: function(e) {
                e && (be(e), V("cpu", e))
            }
        }), A({
            name: "temp",
            delay: 300,
            interval: 5e3,
            load: function() {
                return v("temp", [], null)
            },
            apply: function(e) {
                if (e) {
                    var r = M(u(e).sensors);
                    Se(r), V("temp", r)
                }
            }
        }), A({
            name: "storage",
            delay: 450,
            interval: 15e3,
            load: function() {
                return v("storage", [], null)
            },
            apply: function(e) {
                e && (Ne(u(e)), V("storage", u(e)))
            }
        }), A({
            name: "network",
            delay: 600,
            interval: 6e3,
            timeout: Pe,
            load: ir,
            apply: function(e) {
                gr(e.radios), lr(e.ports)
            }
        }), A({
            name: "vpn",
            delay: 750,
            interval: E,
            load: function() {
                return v("vpnStatus", [], null)
            },
            apply: function(e) {
                return e ? yr(e) : (K("error", "Unable to load VPN status"), E)
            },
            onError: function() {
                return K("error", "Unable to load VPN status"), E
            }
        }), A({
            name: "internet",
            delay: 900,
            interval: D,
            load: function() {
                return v("internet", [], null)
            },
            apply: function(e) {
                return e ? xr(e) : D
            }
        })]
    }

    function Nr() {
        var e = m("fhDashToggle"),
            r = m("fhDashIndicatorLabel");
        e && e.addEventListener("click", function() {
            P = !P, e.classList.toggle("paused", P), e.setAttribute("aria-pressed", String(P)), r && (r.textContent = P ? "Paused" : "Refreshing"), Z()
        })
    }
    var Ae = !1;

    function Sr() {
        Ae || !window.L || typeof L.require != "function" || (Ae = !0, L.require("rpc").then(function(e) {
            ie = Ge(e), je(), Nr(), v("board", [], null).then(function(r) {
                We(r && typeof r.model == "string" ? w(r.model, 80) : "")
            }), J = wr(), J.forEach(function(r) {
                r.start()
            }), setInterval(pe, 1e3), document.addEventListener("visibilitychange", Z), Z()
        }).catch(function(e) {
            console.error("[foxhound] rpc init failed:", e)
        }))
    }
    window.addEventListener("load", Sr)
})();