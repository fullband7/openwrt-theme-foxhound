(function(){
    "use strict";
    var STORAGE_KEY = "foxhound_theme_mode";
    var MODES = ["dark", "light", "tailwind"];
    function apply(){
        var link = document.getElementById("fh-theme-css");
        if (!link) return;
        var mode;
        try { mode = localStorage.getItem(STORAGE_KEY); } catch (e) {}
        if (MODES.indexOf(mode) < 0) mode = MODES[0];
        var href = link.href.replace(/[^\/]+\.css$/, mode + ".css");
        if (link.href !== href) link.href = href;
        var extra = document.querySelectorAll("link[data-fh-palette]");
        for (var i = 0; i < extra.length; i++) {
            extra[i].media = extra[i].getAttribute("data-fh-palette") === mode ? "all" : "not all";
        }
    }
    window.fhApplyTheme = apply;
    window.addEventListener("storage", function(e){ if (e.key === STORAGE_KEY) apply(); });
    window.addEventListener("pageshow", function(e){ if (e.persisted) apply(); });
    apply();
    document.addEventListener("DOMContentLoaded", apply);

    var MAKEFILE_URL = "https://raw.githubusercontent.com/fullband7/openwrt-theme-foxhound/main/luci-theme-foxhound/Makefile";
    var VERSION_KEY = "foxhound_version";
    function paintVersion(){
        var version = window.foxhoundVersion;
        if (!version) return;
        var els = document.querySelectorAll("[data-fh-version]");
        for (var i = 0; i < els.length; i++) els[i].textContent = "v" + version;
    }
    try { window.foxhoundVersion = localStorage.getItem(VERSION_KEY) || ""; } catch (e) {}
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", paintVersion);
    else paintVersion();
    fetch(MAKEFILE_URL)
        .then(function(res){ return res.ok ? res.text() : ""; })
        .then(function(text){
            var match = /^PKG_VERSION:=\s*(\d+(?:\.\d+)*)\s*$/m.exec(text);
            if (!match) return;
            window.foxhoundVersion = match[1];
            try { localStorage.setItem(VERSION_KEY, match[1]); } catch (e) {}
            paintVersion();
        })
        .catch(function(){});
})();
