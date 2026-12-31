(function() {
    "use strict";
    const d = ".menu",
        n = [
            ["Status", "menu-status"],
            ["System", "menu-system"],
            ["Network", "menu-network"],
            ["Services", "menu-services"],
            ["Statistics", "menu-statistics"],
            ["VPN", "menu-vpn"]
        ];

    function m(i) {
        (i || document).querySelectorAll(d).forEach(r => {
            const a = (r.textContent || "").trim();
            for (const [u, w] of n) a.includes(u) && r.classList.add(w)
        })
    }
    const l = new WeakSet;

    function g(i, r, s) {
        const a = i.querySelector(":scope > a.menu"),
            u = i.querySelector(":scope > .dropdown-menu"),
            h = r && u ? (s != null ? s : u.scrollHeight) : 0;
        if (u && h > 0) u.style.setProperty("--fh-sub-h", h + "px");
        i.classList.toggle("open", r), a && a.setAttribute("aria-expanded", r ? "true" : "false")
    }

    function f(i, r) {
        r.querySelectorAll("li.dropdown.open").forEach(a => {
            a !== i && g(a, !1)
        })
    }

    function c() {
        const i = document.getElementById("topmenu");
        !i || l.has(i) || (l.add(i), i.addEventListener("click", r => {
            const a = r.target.closest("a.menu");
            if (!a || !i.contains(a)) return;
            const u = a.closest("li.dropdown");
            if (!u) return;
            r.preventDefault();
            const w = u.classList.contains("open"),
                m = !w ? u.querySelector(":scope > .dropdown-menu") : null,
                s = m ? m.scrollHeight : 0;
            f(u, i), g(u, !w, s)
        }, !0))
    }

    function h() {
        const i = document.getElementById("topmenu");
        if (!i || i.dataset.fhReady || !i.children.length) return;
        i.dataset.fhReady = "1";
        i.querySelectorAll("li.dropdown.open").forEach(r => g(r, !1));
        i.querySelectorAll(":scope > li.dropdown > a.menu").forEach(r => r.setAttribute("aria-expanded", "false"));
        requestAnimationFrame(() => requestAnimationFrame(() => i.classList.add("fh-menu-ready")))
    }

    function v() {
        const i = document.getElementById("menuToggle"),
            r = document.getElementById("sideMenu"),
            a = document.getElementById("menuOverlay"),
            u = document.getElementById("closeMenu");
        if (!r || !a) return;
        const w = x => {
            r.classList.toggle("active", x), a.classList.toggle("active", x), document.body.classList.toggle("fh-nav-open", x), i && i.setAttribute("aria-expanded", x ? "true" : "false")
        };
        const closeMenus = () => {
            const x = document.getElementById("topmenu");
            x && x.querySelectorAll("li.dropdown.open").forEach(y => g(y, !1))
        };
        w(!1);
        i && (i.onclick = () => w(!r.classList.contains("active"))), a.onclick = () => w(!1), u && (u.onclick = () => w(!1));
        document.addEventListener("click", x => {
            r.classList.contains("active") && !r.contains(x.target) && !(i && i.contains(x.target)) && w(!1);
            const y = document.getElementById("topmenu");
            y && !y.contains(x.target) && closeMenus()
        });
        window.addEventListener("pageshow", () => {
            w(!1);
            closeMenus()
        });
        document.addEventListener("keydown", x => {
            x.key === "Escape" && r.classList.contains("active") && (w(!1), i && i.focus())
        })
    }
    const e = `${d}, #topmenu, #sideMenu`;

    function t(i) {
        for (const r of i.addedNodes)
            if (r.nodeType === 1 && (r.matches(e) || r.querySelector(e))) return !0;
        return !1
    }

    function o() {
        const i = new MutationObserver(u => {
                u.some(t) && (m(document), c(), h())
            }),
            r = document.getElementById("topmenu"),
            a = document.getElementById("sideMenu");
        r && i.observe(r, {
            childList: !0,
            subtree: !0
        }), a && i.observe(a, {
            childList: !0,
            subtree: !0
        }), !r && !a && i.observe(document.body, {
            childList: !0,
            subtree: !0
        })
    }
    let s = !1;

    function p() {
        s || (s = !0, m(document), c(), h(), v(), o())
    }
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", p) : p()
})(), (function() {
    "use strict";
    if (window.PWModal) return;

    function d(e) {
        if (!e) return null;
        var t = getComputedStyle(e),
            o = t.backgroundImage,
            s = t.backgroundColor;
        return o !== "none" || !/rgba\([^,]+,[^,]+,[^,]+,\s*0\)/.test(s) && s !== "transparent" ? t.background : null
    }
    var n = {
        scrollX: 0,
        scrollY: 0,
        locked: !1,
        maskParent: null,
        maskNextSibling: null,
        modalParent: null,
        modalNextSibling: null
    };

    function m() {
        return {
            x: window.scrollX || window.pageXOffset || document.documentElement.scrollLeft || document.body.scrollLeft || 0,
            y: window.scrollY || window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0
        }
    }

    function l(e) {
        if (e) {
            var t = document.getElementById("modal-mask");
            if (t) {
                if (!n.locked) {
                    var o = m();
                    n.scrollX = o.x, n.scrollY = o.y, n.maskParent = t.parentNode, n.maskNextSibling = t.nextSibling, n.modalParent = e.parentNode, n.modalNextSibling = e.nextSibling, n.locked = !0, document.addEventListener("wheel", v, {
                        passive: !1
                    }), document.addEventListener("touchmove", v, {
                        passive: !1
                    })
                }
                document.body.appendChild(t), document.body.appendChild(e), e.style.background = d(document.querySelector(".cbi-section")) || d(document.body) || "", t.style.display = "block", e.style.display = "block", document.body.classList.add("modal-open"), window.scrollTo({
                    left: n.scrollX,
                    top: n.scrollY,
                    behavior: "instant"
                })
            }
        }
    }

    function f(e) {
        var t = document.getElementById("modal-mask");
        if (e && (e.style.display = "none"), t && (t.style.display = "none"), document.body.classList.remove("modal-open"), !!n.locked) {
            var o = n.scrollX,
                s = n.scrollY;
            n.modalParent && (n.modalNextSibling && n.modalNextSibling.parentNode === n.modalParent ? n.modalParent.insertBefore(e, n.modalNextSibling) : n.modalParent.appendChild(e)), n.maskParent && t && (n.maskNextSibling && n.maskNextSibling.parentNode === n.maskParent ? n.maskParent.insertBefore(t, n.maskNextSibling) : n.maskParent.appendChild(t)), n.locked = !1, document.removeEventListener("wheel", v), document.removeEventListener("touchmove", v), requestAnimationFrame(function() {
                window.scrollTo({
                    left: o,
                    top: s,
                    behavior: "instant"
                }), requestAnimationFrame(function() {
                    window.scrollTo({
                        left: o,
                        top: s,
                        behavior: "instant"
                    })
                })
            })
        }
    }

    function c(e) {
        if (!n.locked) return !1;
        for (var t = e; t && t.nodeType === 1 && t !== document.body;) {
            if (getComputedStyle(t).pointerEvents !== "none") return !1;
            t = t.parentNode
        }
        return !0
    }
    var v = function(e) {
        c(e.target) && e.preventDefault()
    };
    window.PWModal = {
        open: l,
        close: f,
        getScrollPosition: m,
        getBg: d
    }
})(), (function() {
    "use strict";

    function d(m) {
        var l = document.getElementById(m);
        if (!(!l || l.__pwWatched)) {
            l.__pwWatched = !0;
            var f = getComputedStyle(l).display !== "none";
            new MutationObserver(function() {
                var c = getComputedStyle(l).display !== "none";
                c !== f && (f = c, c ? window.PWModal.open(l) : window.PWModal.close(l))
            }).observe(l, {
                attributes: !0,
                attributeFilter: ["style"]
            })
        }
    }

    function n() {
        d("add_link_div"), d("reassign_group_div"), d("set_node_div")
    }
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", n) : n()
})(), (function() {
    "use strict";
    var d = new WeakSet;

    function n(e) {
        if (!d.has(e)) {
            d.add(e);
            var t = (function(o) {
                return ((o.querySelector(":scope > strong") || o).textContent || "").trim().toLowerCase()
            })(e);
            t && (t.indexOf("this device") !== -1 ? e.classList.add("this-device") : t.indexOf("wan") !== -1 ? e.classList.add("zone-wan") : t.indexOf("lan") !== -1 && e.classList.add("zone-lan"))
        }
    }

    function m(e) {
        e.querySelectorAll(".zonebadge").forEach(n)
    }

    function l(e) {
        return e.nodeType === 1 && (e.matches(".zonebadge") || !!e.querySelector(".zonebadge"))
    }

    function f() {
        var e = document.getElementById("maincontent") || document.body;
        m(e), new MutationObserver(function(t) {
            (function(o) {
                for (var s = 0; s < o.length; s++)
                    for (var p = o[s].addedNodes, i = 0; i < p.length; i++)
                        if (l(p[i])) return !0;
                return !1
            })(t) && m(e)
        }).observe(e, {
            childList: !0,
            subtree: !0
        })
    }
    var c = !1;

    function v() {
        c || (c = !0, f())
    }
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", v) : v()
})(), (function() {
    "use strict";
    var d = null;

    function n(e, t, o) {
        return Math.min(Math.max(e, t), o)
    }

    function m() {
        d && d.classList.remove("pw-anchor-row"), d = null
    }

    function l(e) {
        var t = d && document.body.contains(d) ? d : null;
        if (e.classList.remove("pw-arrow-up", "pw-arrow-down"), e.style.left = "", e.style.top = "", e.style.removeProperty("--pw-arrow-left"), !!t) {
            var o = 12,
                s = t.getBoundingClientRect(),
                p = e.getBoundingClientRect(),
                i = n((window.innerWidth - p.width) / 2, o, window.innerWidth - p.width - o),
                r = s.top - p.height - o,
                a = "pw-arrow-down";
            if (r < o) {
                var u = s.bottom + o;
                u + p.height <= window.innerHeight - o ? (r = u, a = "pw-arrow-up") : r = n(r, o, window.innerHeight - p.height - o)
            }
            var w = n(s.left + s.width / 2 - i, 20, Math.max(20, p.width - 20));
            e.style.left = i + "px", e.style.top = r + "px", e.style.setProperty("--pw-arrow-left", w + "px"), e.classList.add(a), t.classList.add("pw-anchor-row")
        }
    }

    function f(e) {
        var t = e.target.closest('input[id^="apply_"]');
        t && (d = t.closest(".tr") || t)
    }

    function c() {
        var e = document.getElementById("set_node_div");
        e && getComputedStyle(e).display !== "none" && l(e)
    }

    function v() {
        var e = document.getElementById("set_node_div");
        if (!(!e || e.__pwAnchorWatched)) {
            e.__pwAnchorWatched = !0;
            var t = getComputedStyle(e).display !== "none";
            new MutationObserver(function() {
                var o = getComputedStyle(e).display !== "none";
                o !== t && (t = o, o ? l(e) : m())
            }).observe(e, {
                attributes: !0,
                attributeFilter: ["style"]
            })
        }
    }
    document.addEventListener("click", f, !0), window.addEventListener("resize", c), window.addEventListener("orientationchange", c), document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", v) : v()
})(), (function() {
    "use strict";
    var t = ".table .th, .table .td";

    function e(t) {
        var e = t.style;
        e.width && e.removeProperty("width"), e.minWidth && e.removeProperty("min-width")
    }

    function r(r) {
        if (1 === r.nodeType) {
            r.matches(t) && e(r);
            for (var d = r.querySelectorAll(t), n = 0; n < d.length; n++) e(d[n])
        }
    }

    function d(d) {
        for (var n = 0; n < d.length; n++) {
            var o = d[n];
            if ("attributes" === o.type) o.target.matches(t) && e(o.target);
            else
                for (var a = 0; a < o.addedNodes.length; a++) r(o.addedNodes[a])
        }
    }
    var n = !1;

    function o() {
        n || (n = !0, r(document.body), new MutationObserver(d).observe(document.body, {
            childList: !0,
            subtree: !0,
            attributes: !0,
            attributeFilter: ["style"]
        }))
    }
    "loading" === document.readyState ? document.addEventListener("DOMContentLoaded", o) : o()
})();