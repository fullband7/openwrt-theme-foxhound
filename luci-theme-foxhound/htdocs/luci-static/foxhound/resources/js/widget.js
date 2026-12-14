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
        we = [4, 7, 10, 13],
        Ce = "color:var(--wifi-client-table-header-color); font-size:14px; padding:6px;",
        Ne = ["Hostname", "IP Address", "MAC", "Signal"],
        lt = ["Hostname", "IP Address", "MAC"],
        Ee = [/^br-/, /^ifb/, /^gre/, /^tun/, /^wg/, /^phy/, /^sit/, /^gretap/, /^ip6tnl/, /^tunl/, /^mon\./, /^wlan/, /^wifi/, /^hwsim/, /^imq/, /^teql/, /^docker/, /^veth/, /^erspan/],
        Ae = /^[A-Za-z0-9_.:-]{1,32}$/,
        Se = /^([0-9A-F]{2}:){5}[0-9A-F]{2}$/,
        Me = "padding:20px;text-align:center;color:var(--wifi-client-empty-color);",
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

    function K(e, r) {
        return o("div", {
            style: r || Me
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
            n = !1;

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

    function de(e, r, t) {
        var n = m(r.total, 0),
            a = m(r.used, 0),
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
            style: "width:" + i + "%; background: " + t + ";"
        }, i + "%")]), o("small", null, S(a) + " / " + S(n))])])
    }

    function pe(e) {
        var r = b("storage-widget");
        if (r) {
            var t = [];
            E(e.root) && t.push(de("Disk space", e.root, "linear-gradient(90deg, #FF9800, #FFC107)")), E(e.tmp) && t.push(de("Temp space", e.tmp, "linear-gradient(90deg, #2196F3, #64B5F6)")), x(r, o("table", {
                className: "table"
            }, t))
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

    function Je(e) {
        var r = e.carrier,
            t = "";
        r && e.speed && (t = e.speed >= 1e3 ? (e.speed / 1e3).toFixed(1) + " Gbps" : e.speed + " Mbps");
        var n = o("div", {
            style: "background: " + (r ? "rgba(76, 175, 80, 0.12)" : "rgba(255, 255, 255, 0.03)") + "; border: 1px solid " + (r ? "rgba(76, 175, 80, 0.5)" : "rgba(255, 255, 255, 0.08)") + "; border-radius: 12px; padding: 16px; text-align: center; min-width: 100px; flex: 1;"
        }, [o("div", {
            style: "font-size: 10px; text-transform: uppercase; color: #999; letter-spacing: 0.5px; margin-bottom: 6px;"
        }, /wan/i.test(e.name) ? "WAN" : "LAN"), o("div", {
            style: "font-size: 16px; color: #fff; font-weight: 700; margin-bottom: 6px;"
        }, e.name), o("div", {
            style: "font-size: 12px; color: " + (r ? "#4CAF50" : "#888") + "; font-weight: 500;"
        }, (r ? "\u25CF" : "\u25CB") + " " + (r ? "Online" : "No Link"))]);
        return t && n.appendChild(o("div", {
            style: "font-size: 11px; color: #aaa; margin-top: 4px;"
        }, t)), n
    }

    function Ze(e, t) {
        var r = b("network-widget");
        if (r) {
            var n = [];
            if (e.length === 0) {
                n.push(o("div", {
                    style: "color:#999;"
                }, "No Ethernet ports found"))
            } else {
                n.push(o("div", {
                    style: "display: flex; flex-wrap: wrap; gap: 12px;"
                }, e.map(Je)))
            }
            n.push(ct(t)), x(r, n)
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

    function rt() {
        return o("tr", {
            className: "tr",
            style: "border-bottom: 1px solid var(--wifi-client-table-header-border);"
        }, lt.map(function(e) {
            return o("th", {
                style: Ce
            }, e)
        }))
    }

    function st(e) {
        return o("tr", {
            className: "tr",
            style: "border-bottom: 1px solid var(--wifi-client-row-border);"
        }, [o("td", {
            style: "color:var(--wifi-client-hostname-color); font-size:14px; padding:6px;"
        }, e.hostname || "Unknown"), o("td", {
            style: "color:var(--wifi-client-ip-color); font-size:14px; padding:6px;"
        }, e.ip || "-"), o("td", {
            style: "color:var(--wifi-client-mac-color); font-size:14px; padding:6px; font-family:monospace;"
        }, e.mac || "-")])
    }

    function ct(e) {
        if (e == null) return K("Failed to load LAN clients");
        var t = A(u(e).clients);
        if (t.length === 0) return null;
        return o("div", {
            style: "background:var(--wifi-client-group-bg); border-radius: 12px; padding: 16px; margin-top: 16px;"
        }, [o("div", {
            style: "display: flex; align-items: center; gap: 12px; margin-bottom: 12px;"
        }, [o("span", {
            style: "background: #396264; color: #fff; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 700;"
        }, "LAN"), o("span", {
            style: "color: var(--wifi-client-count-color); font-size: 11px;"
        }, "\u{1F465} " + t.length + " clients")]), o("div", {
            style: "overflow-x: auto;text-align:left;"
        }, o("table", {
            className: "table"
        }, [rt()].concat(t.map(st))))])
    }

    function Qe(e) {
        var r = e.carrier;
        return o("div", {
            style: "background: " + (r ? "rgba(33, 150, 243, 0.12)" : "rgba(255, 255, 255, 0.03)") + "; border: 1px solid " + (r ? "rgba(33, 150, 243, 0.5)" : "rgba(255, 255, 255, 0.08)") + "; border-radius: 10px; line-height:1.5; padding: 14px 18px; text-align: center; min-width: 120px; flex: 1;"
        }, [o("div", {
            style: "font-size: 16px; text-transform: uppercase; color: #999; letter-spacing: 0.5px; margin-bottom: 6px;"
        }, "WiFi"), o("div", {
            style: "font-size: 25px; color: #fff; font-weight: 700; margin-bottom: 6px;"
        }, e.band || "Radio"), o("div", {
            style: "font-size: 17px; color: " + (r ? "#42A5F5" : "#888") + "; font-weight: 500;"
        }, (r ? "\u25CF" : "\u25CB") + " " + (r ? "Active" : "Down"))])
    }

    function Xe(e) {
        return e === "2.4GHz" ? {
            bg: "#edf0f1",
            fg: "#000"
        } : e === "5GHz" ? {
            bg: "#c62828",
            fg: "#fff"
        } : e === "6GHz" ? {
            bg: "#8000ff",
            fg: "#fff"
        } : {
            bg: "#546e7a",
            fg: "#fff"
        }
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

    function nr() {
        return o("tr", {
            className: "tr",
            style: "border-bottom: 1px solid var(--wifi-client-table-header-border);"
        }, Ne.map(function(e) {
            return o("th", {
                style: Ce
            }, e)
        }))
    }

    function ar(e) {
        var r = e.signal,
            t = rr(r),
            n = tr(r),
            a = we.map(function(i, s) {
                return o("div", {
                    style: "width:3px;height:" + i + "px;border-radius:1px;background:" + (s < n ? t : "var(--wifi-client-row-border)") + ";"
                })
            });
        return o("tr", {
            className: "tr",
            style: "border-bottom: 1px solid var(--wifi-client-row-border);"
        }, [o("td", {
            style: "color:var(--wifi-client-hostname-color); font-size:14px; padding:6px;"
        }, e.hostname || "-"), o("td", {
            style: "color:var(--wifi-client-ip-color); font-size:14px; padding:6px;"
        }, e.ip || "-"), o("td", {
            style: "color:var(--wifi-client-mac-color); font-size:14px; padding:6px; font-family:monospace;"
        }, e.mac || "-"), o("td", {
            style: "padding-left:16px;"
        }, o("div", {
            style: "display:inline-flex;align-items:flex-end;gap:2px;height:14px;",
            title: (w(e.signal) ? "?" : e.signal) + " dBm"
        }, a))])
    }

    function ir(e) {
        var r = Xe(e.band),
            t = o("table", {
                className: "table"
            }, [nr()].concat(e.clients.map(ar)));
        return o("div", {
            style: "background:var(--wifi-client-group-bg); border-radius: 12px; padding: 16px; margin-bottom: 16px;"
        }, [o("div", {
            style: "display: flex; align-items: center; gap: 12px; margin-bottom: 12px;"
        }, [o("span", {
            style: "background: var(--wifi-client-ssid-bg); color: var(--wifi-client-ssid-color); padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 700;"
        }, e.ssid || e.iface), o("span", {
            style: "background: " + r.bg + "; color: " + r.fg + "; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 700; margin-right: 4px;"
        }, e.band || "Radio"), o("span", {
            style: "color: var(--wifi-client-count-color); font-size: 11px;"
        }, "\u{1F465} " + e.clients.length + " clients")]), o("div", {
            style: "overflow-x: auto;text-align:left;"
        }, t)])
    }

    function or(e) {
        var r = b("wireless-widget");
        if (r) {
            if (e.length === 0) {
                x(r, K("No wireless radios found"));
                return
            }
            var t = e.filter(function(a) {
                    return a.clients.length > 0
                }).map(ir),
                n = [o("div", {
                    style: "display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 20px;"
                }, e.map(Qe))];
            t.length > 0 ? n.push(t) : n.push(K("No connected clients")), x(r, n)
        }
    }

    function sr(e) {
        var r = b("internet-value");
        if (!r) return D;
        var t = u(e).status || "Checking...";
        return r.textContent = t, r.style.color = t === "Online" ? "#00b386" : t === "Offline" ? "#F44336" : "#2693ff", t === "Online" || t === "Offline" ? D : xe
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
            }), j = lr(), j.forEach(function(r) {
                r.start()
            }), ae(), document.addEventListener("visibilitychange", W), W()
        }, function(e) {
            console.error("Error loading rpc module:", e)
        }))
    }
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", ge) : ge()
})();