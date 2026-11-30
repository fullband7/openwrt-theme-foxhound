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
        link.href = link.href.replace(/[^\/]+\.css$/, mode + ".css");
    }
    window.fhApplyTheme = apply;
    window.addEventListener("storage", function(e){ if (e.key === STORAGE_KEY) apply(); });
    window.addEventListener("pageshow", function(e){ if (e.persisted) apply(); });
    apply();
})();
