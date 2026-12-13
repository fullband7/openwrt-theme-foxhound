"use strict";
"require baseclass";
"require ui";
return baseclass.extend({
    __init__() {
        ui.menu.load().then(L.bind(this.render, this));
    },
    render(a) {
        let n = a,
            t = "";
        if ((this.renderModeMenu(a), this.pruneTaskbar(a), L.env.dispatchpath.length >= 3)) {
            for (let e = 0; e < 3 && n; e++)
                ((n = n.children[L.env.dispatchpath[e]]),
                    (t = t + (t ? "/" : "") + L.env.dispatchpath[e]));
            n && this.renderTabMenu(n, t);
        }
    },
    pruneTaskbar(a) {
        const n = document.querySelector(".taskbar");
        if (!n) return;
        (n.querySelectorAll("li[data-menu-path]").forEach((t) => {
            let e = a;
            for (const s of t.getAttribute("data-menu-path").split("/"))
                if (((e = e && e.children ? e.children[s] : null), !e || !e.satisfied)) break;
            (!e || !e.satisfied || !e.title) && t.remove();
        }),
            n.querySelector("li[data-menu-path]") || n.remove());
    },
    renderMainMenu(a, n, t) {
        const e = !t,
            s = e
                ? document.querySelector("#topmenu")
                : E("ul", { class: "dropdown-menu fh-submenu" }),
            r = ui.menu.getChildren(a);
        return r.length === 0 || t > 1
            ? E([])
            : (r.forEach((i) => {
                  const u = this.renderMainMenu(i, `${n}/${i.name}`, (t || 0) + 1),
                      m = !!u.firstElementChild,
                      h = e && m,
                      c = i.name === L.env.dispatchpath[(t || 0) + 1],
                      l = [e ? "fh-menu-item" : "fh-submenu-item"];
                  (h && l.push("dropdown", "fh-menu-item--dropdown"),
                      c &&
                          l.push("active", e ? "fh-menu-item--active" : "fh-submenu-item--active"));
                  const o = [e ? "fh-menu-link" : "fh-submenu-link"];
                  h && o.push("menu");
                  const d = m ? "#" : L.url(n, i.name),
                      f = E("li", { class: l.join(" ") }, [
                          E("a", { class: o.join(" "), href: d }, [_(i.title)]),
                          u,
                      ]);
                  s.appendChild(f);
              }),
              (s.style.display = ""),
              s);
    },
    renderTabMenu(a, n, t) {
        const e = document.querySelector("#tabmenu"),
            s = E("ul", { class: "tabs fh-tabmenu" }),
            r = ui.menu.getChildren(a);
        let i = null;
        return (
            r.forEach((u) => {
                const m = L.env.dispatchpath[3 + (t || 0)] === u.name,
                    h = [`tabmenu-item-${u.name}`, "fh-tabmenu-item"];
                (m && h.push("active", "fh-tabmenu-item--active"),
                    s.appendChild(
                        E("li", { class: h.join(" ") }, [
                            E("a", { class: "fh-tabmenu-link", href: L.url(n, u.name) }, [
                                _(u.title),
                            ]),
                        ]),
                    ),
                    m && (i = u));
            }),
            s.children.length === 0
                ? E([])
                : (e.appendChild(s),
                  (e.style.display = ""),
                  i && this.renderTabMenu(i, `${n}/${i.name}`, (t || 0) + 1),
                  s)
        );
    },
    renderModeMenu(a) {
        const n = document.querySelector("#modemenu");
        (ui.menu.getChildren(a).forEach((e, s) => {
            const r = L.env.requestpath.length ? e.name === L.env.requestpath[0] : s === 0,
                i = ["fh-modemenu-item"];
            (r && i.push("active", "fh-modemenu-item--active"),
                n.appendChild(
                    E("li", { class: i.join(" ") }, [
                        E("a", { class: "fh-modemenu-link", href: L.url(e.name) }, [_(e.title)]),
                    ]),
                ),
                r && this.renderMainMenu(e, e.name));
        }),
            n.children.length > 1 && (n.style.display = ""));
    },
});
