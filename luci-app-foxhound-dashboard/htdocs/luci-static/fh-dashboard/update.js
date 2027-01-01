Promise.all([L.require("ui"), L.require("rpc")]).then((libs) => {
	"use strict";
	const [ui, rpc] = libs;
	const INTERVAL = 20 * 60 * 1000;
	const call = rpc.declare({ object: "fh_dashboard", method: "check_update" });
	const dismiss = rpc.declare({ object: "fh_dashboard", method: "dismiss_update", params: ["version"], reject: true });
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
