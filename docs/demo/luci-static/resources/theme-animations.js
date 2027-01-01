(function(){
    "use strict";
    var STORAGE_KEY = "foxhound_animations";
    var MODE_KEY = "foxhound_theme_mode";
    var EFFECTS = ["waves", "birds", "net", "rings"];
    var BASE = "luci-static/foxhound-animated/";

    function read(){
        var saved;
        try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch (e) {}
        saved = saved || {};
        return {
            effect: EFFECTS.indexOf(saved.effect) < 0 ? "none" : saved.effect,
            dashboard: saved.dashboard !== false,
            login: saved.login !== false
        };
    }

    function signature(){
        var config = read();
        var mode;
        if (config.effect === "none" || !config.dashboard) return "";
        try { mode = localStorage.getItem(MODE_KEY); } catch (e) {}
        return config.effect + ":" + (mode || "dark");
    }

    function createScript(name){
        var script = document.createElement("script");
        script.src = BASE + name;
        script.async = false;
        return script;
    }

    function start(effect){
        var veil = document.createElement("style");
        veil.id = "fh-animations-veil";
        veil.textContent = "html body:before{background-image:none!important}";
        document.head.appendChild(veil);

        var loader = createScript("loader.js");
        loader.setAttribute("data-effect", effect);
        loader.setAttribute("data-overlay", "");
        loader.onerror = function(){
            veil.remove();
            document.documentElement.setAttribute("data-fh-animations", "load-failed");
        };

        document.head.appendChild(createScript("three.min.js"));
        document.head.appendChild(createScript("vanta." + effect + ".min.js"));
        document.head.appendChild(loader);
        window.addEventListener("load", function(){
            if (window.fhAnimationsStart) window.fhAnimationsStart();
        });
    }

    function element(tag, attributes, children){
        var node = document.createElement(tag);
        Object.keys(attributes || {}).forEach(function(name){
            if (attributes[name] != null) node.setAttribute(name, attributes[name]);
        });
        [].concat(children || []).forEach(function(child){ node.append(child); });
        return node;
    }

    var ui = {
        showModal: function(title, children, className){
            var modal = document.querySelector("#modal_overlay .modal");
            if (!modal) return;
            modal.className = "modal" + (className ? " " + className : "");
            modal.replaceChildren(element("h4", null, [title]));
            modal.append.apply(modal, children);
            document.body.classList.add("modal-overlay-active");
        },
        hideModal: function(){
            document.body.classList.remove("modal-overlay-active");
        }
    };

    var methods = {
        list: function(){
            var config = read();
            return {
                effects: EFFECTS.map(function(id){
                    return { id: id, label: id.charAt(0).toUpperCase() + id.slice(1) };
                }),
                current: config.effect,
                dashboard: config.dashboard,
                login: config.login
            };
        },
        set: function(effect, dashboard, login){
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify({ effect: effect, dashboard: dashboard, login: login }));
            } catch (e) {
                return { success: false };
            }
            return { success: true };
        }
    };

    var rpc = {
        declare: function(spec){
            return function(){
                return Promise.resolve(methods[spec.method].apply(null, arguments));
            };
        }
    };

    function mountSettings(){
        var select = document.getElementById("fh-animations-select");
        if (!select) return;
        var config = read();
        select.setAttribute("data-current", config.effect);
        select.setAttribute("data-dashboard", config.dashboard ? "1" : "0");
        window._ = window._ || function(text){ return text; };
        window.E = window.E || element;
        window.L = window.L || {
            require: function(name){ return Promise.resolve(name === "ui" ? ui : rpc); }
        };
        document.head.appendChild(createScript("settings.js"));
    }

    var loaded = signature();
    function sync(){
        if (signature() !== loaded) window.location.reload();
    }
    window.addEventListener("storage", function(e){ if (e.key === STORAGE_KEY || e.key === MODE_KEY) sync(); });
    window.addEventListener("pageshow", function(e){ if (e.persisted) sync(); });
    document.addEventListener("DOMContentLoaded", mountSettings);
    if (loaded) start(read().effect);
})();
