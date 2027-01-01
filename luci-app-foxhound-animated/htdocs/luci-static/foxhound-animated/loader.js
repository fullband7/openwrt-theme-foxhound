(function () {
	'use strict';

	var script = document.currentScript;

	var RING_SHADES = {
		dark: [ 0x3a8fd6, 0x3089d8, 0x287dcd, 0x1f66a8, 0x254f78 ],
		light: [ 0x1d4ed8, 0x2563eb, 0x3b82f6, 0x60a5fa, 0x93c5fd ]
	};

	var RING_CENTER_X = 0.76;

	function placeRings(instance) {
		var camera = instance.camera;

		camera.clearViewOffset();

		var target = instance.width > instance.height ? RING_CENTER_X : 0.3;
		var shift = (target - instance.cont.position.clone().project(camera).x) / 2;

		camera.setViewOffset(1, 1, -shift, 0, 1, 1);
		camera.aspect = instance.width / instance.height;
		camera.updateProjectionMatrix();
	}

	function settleCamera(camera) {
		if (typeof camera.tx !== 'number' || typeof camera.ty !== 'number')
			return;

		camera.position.x = camera.tx;
		camera.position.y = camera.ty;
		camera.lookAt(new window.THREE.Vector3(0, 25, 7));
		camera.updateMatrixWorld();
	}

	function ringRadius(mesh) {
		mesh.geometry.computeBoundingBox();

		var box = mesh.geometry.boundingBox;

		return Math.max(-box.min.x, box.max.x, -box.min.y, box.max.y);
	}

	function styleRings(instance, light) {
		function layout() {
			instance.cont.position.x = window.innerWidth > 1024 ? -39 * instance.camera.aspect : 0;
			placeRings(instance);
		}

		var shades = light ? RING_SHADES.light : RING_SHADES.dark;
		var rings = instance.rings.slice().sort(function (a, b) {
			return ringRadius(a) - ringRadius(b);
		});

		rings.forEach(function (mesh, index) {
			var shade = shades[Math.floor(index * shades.length / rings.length)];
			var material = mesh.material;

			material.color.setHex(shade);
			material.emissive.setHex(shade);
			material.emissiveIntensity = light ? 0.12 : 0.16 + 0.14 * (index / rings.length);

			if (material.transparent)
				material.opacity = Math.min(0.85, Math.max(material.opacity, 0.3));
		});

		if (!light)
			instance.spot.intensity = 0.68;

		settleCamera(instance.camera);
		layout();
		window.addEventListener('resize', layout);
	}

	var EFFECTS = {
		waves: {
			name: 'WAVES',
			dark: { color: 0x0b2a4a, shininess: 35, waveHeight: 18, waveSpeed: 0.8, zoom: 0.85 },
			light: { color: 0x8aa9c9, shininess: 20, waveHeight: 14, waveSpeed: 0.8, zoom: 0.85 }
		},
		birds: {
			name: 'BIRDS',
			dark: { backgroundColor: 0x07111f, color1: 0x3f8cff, color2: 0xff3f81, birdSize: 1, wingSpan: 22, speedLimit: 4, separation: 60, alignment: 40, cohesion: 40, quantity: 4 },
			light: { backgroundColor: 0xdfe5ee, color1: 0x2563eb, color2: 0xdb2777, birdSize: 1, wingSpan: 22, speedLimit: 4, separation: 60, alignment: 40, cohesion: 40, quantity: 4 }
		},
		net: {
			name: 'NET',
			dark: { backgroundColor: 0x0d1724, color: 0x2f95f0, points: 10, maxDistance: 21, spacing: 16 },
			light: { backgroundColor: 0xe8eef8, color: 0x2563eb, points: 10, maxDistance: 21, spacing: 16 }
		},
		rings: {
			name: 'RINGS',
			dark: { backgroundColor: 0x0d1724, color: 0x287dcd },
			light: { backgroundColor: 0xe8eef8, color: 0x3b82f6 },
			decorate: styleRings
		}
	};

	function report(status) {
		document.documentElement.setAttribute('data-fh-animations', status);
		document.dispatchEvent(new CustomEvent('fh-animations-status'));
	}

	function fail(status, error) {
		var veil = document.getElementById('fh-animations-veil');

		if (veil)
			veil.remove();

		console.warn('fh_animations: ' + status, error || '');
		report(status);
	}

	function createHost() {
		var host = document.createElement('div');

		host.id = 'fh-animations-bg';
		host.setAttribute('aria-hidden', 'true');
		host.style.cssText = 'position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none';
		document.body.prepend(host);

		return host;
	}

	function pauseBehindModals(instance) {
		var paused = false;

		function sync() {
			var busy = document.body.classList.contains('modal-overlay-active') &&
				!document.querySelector('#modal_overlay .login');

			if (busy === paused)
				return;

			paused = busy;

			if (busy)
				window.cancelAnimationFrame(instance.req);
			else
				instance.animationLoop();
		}

		new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: [ 'class' ] });
		sync();
	}

	function start() {
		var id = script && script.getAttribute('data-effect');

		if (!Object.prototype.hasOwnProperty.call(EFFECTS, id))
			return;

		var effect = EFFECTS[id];

		if (!window.THREE || !window.VANTA || !window.VANTA[effect.name])
			return fail('load-failed');

		var host = createHost();
		var instance;

		try {
			var light = window.getComputedStyle(document.documentElement).colorScheme === 'light';
			var ratio = Math.max(1, window.devicePixelRatio || 1);

			instance = window.VANTA[effect.name](Object.assign({
				el: host,
				mouseControls: false,
				touchControls: false,
				gyroControls: false,
				forceAnimate: true,
				minHeight: 200,
				minWidth: 200,
				scale: ratio,
				scaleMobile: ratio
			}, light ? effect.light : effect.dark));

			if (!host.querySelector('canvas'))
				throw new Error('WebGL unavailable');

			if (effect.decorate)
				effect.decorate(instance, light);

			var paint = function () {
				instance.renderer.render(instance.scene, instance.camera);
			};

			paint();
			window.requestAnimationFrame(paint);

			if (script.hasAttribute('data-overlay')) {
				var overlay = document.createElement('div');

				overlay.id = 'bg-overlay';
				host.after(overlay);
			}

			pauseBehindModals(instance);
			report('running');
		}
		catch (error) {
			try {
				if (instance)
					instance.destroy();
			}
			catch (ignored) {
				instance = null;
			}

			host.remove();
			fail('start-failed', error);
		}
	}

	window.fhAnimationsStart = start;
})();
