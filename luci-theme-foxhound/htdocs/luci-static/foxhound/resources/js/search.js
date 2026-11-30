"use strict";
(function() {
    function I(t) {
        document.readyState !== "loading" ? t() : document.addEventListener("DOMContentLoaded", t)
    }

    function x(t, n) {
        var u;
        return function() {
            var m = this,
                f = arguments;
            clearTimeout(u), u = setTimeout(function() {
                t.apply(m, f)
            }, n)
        }
    }

    function y(t, n, u) {
        var m = t.toLowerCase().indexOf(n.toLowerCase());
        if (m === -1) {
            u.appendChild(document.createTextNode(t));
            return
        }
        u.appendChild(document.createTextNode(t.slice(0, m)));
        var f = document.createElement("mark");
        f.textContent = t.substr(m, n.length);
        u.appendChild(f);
        u.appendChild(document.createTextNode(t.slice(m + n.length)))
    }
    I(function() {
        var t = document.getElementById("fhSearchInput"),
            n = document.getElementById("fhSearchResults"),
            u = document.getElementById("fhSearchClear"),
            m = document.getElementById("fhSearch");
        if (!t || !n || !m || typeof L > "u") return;
        var f = null,
            E = [],
            s = -1;

        function w() {
            return f || (f = L.require("ui").then(function(e) {
                return e.menu.load().then(function(r) {
                    var i = [];

                    function l(d, a, c, o) {
                        var S = e.menu.getChildren(d);
                        S.forEach(function(h) {
                            var b = a ? a + "/" + h.name : h.name,
                                g = h.title ? _(h.title) : null;
                            o > 0 && g && i.push({
                                title: g,
                                trail: c,
                                url: L.url(b)
                            });
                            var T = o > 0 && c ? c + " \u203A " + g : o > 0 ? g : "";
                            l(h, b, T, o + 1)
                        })
                    }
                    return l(r, "", "", 0), i
                })
            }).catch(function() {
                return []
            }), f)
        }

        function p() {
            n.hidden = !0, n.textContent = "", s = -1, E = []
        }

        function C(e) {
            var r = n.querySelectorAll(".fh-search-item");
            r.forEach(function(i) {
                i.classList.remove("active")
            }), e >= 0 && r[e] && (r[e].classList.add("active"), r[e].scrollIntoView({
                block: "nearest"
            })), s = e
        }

        function M(e, r) {
            if (n.textContent = "", E = e, s = -1, !e.length) {
                var i = document.createElement("div");
                i.className = "fh-search-empty", i.textContent = _("No matching settings found"), n.appendChild(i), n.hidden = !1;
                return
            }
            e.forEach(function(l, d) {
                var a = document.createElement("a");
                a.href = l.url, a.className = "fh-search-item", a.setAttribute("role", "option"), a.dataset.index = d;
                var c = document.createElement("span");
                if (c.className = "fh-search-item-title", y(l.title, r, c), a.appendChild(c), l.trail) {
                    var o = document.createElement("span");
                    o.className = "fh-search-item-path", o.textContent = l.trail, a.appendChild(o)
                }
                a.addEventListener("mouseenter", function() {
                    C(d)
                }), n.appendChild(a)
            }), n.hidden = !1
        }
        var k = x(function() {
            var e = t.value.trim();
            if (u.hidden = e.length === 0, !e) {
                p();
                return
            }
            w().then(function(r) {
                for (var i = e.toLowerCase(), l = [], d = [], a = 0; a < r.length; a++) {
                    var c = r[a];
                    c.title.toLowerCase().indexOf(i) !== -1 ? l.push(c) : c.trail && c.trail.toLowerCase().indexOf(i) !== -1 && d.push(c)
                }
                M(l.concat(d).slice(0, 8), e)
            })
        }, 150);
        t.addEventListener("input", k), t.addEventListener("focus", function() {
            t.value.trim() && k()
        }), t.addEventListener("keydown", function(e) {
            var r = n.querySelectorAll(".fh-search-item");
            switch (e.key) {
                case "ArrowDown":
                    if (!r.length) return;
                    e.preventDefault(), C(Math.min(s + 1, r.length - 1));
                    break;
                case "ArrowUp":
                    if (!r.length) return;
                    e.preventDefault(), C(Math.max(s - 1, 0));
                    break;
                case "Enter":
                    var i = E[s >= 0 ? s : 0];
                    i && (e.preventDefault(), window.location.href = i.url);
                    break;
                case "Escape":
                    p(), t.blur();
                    break
            }
        }), u.addEventListener("click", function() {
            t.value = "", u.hidden = !0, p(), t.focus()
        }), document.addEventListener("click", function(e) {
            m.contains(e.target) || p()
        }), "requestIdleCallback" in window ? requestIdleCallback(w) : setTimeout(w, 1200)
    })
})();