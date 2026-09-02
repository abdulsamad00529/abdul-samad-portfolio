// ================================================================
// HERO-3D.JS: interactive WebGL node network in the hero visual.
// Loaded as a module only on index.html. Fails silently and leaves
// the static SVG mark (already in the DOM) visible if WebGL is
// unavailable, the CDN can't be reached, or the user prefers
// reduced motion. The page never depends on this succeeding.
// ================================================================

(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canHover = window.matchMedia("(hover: hover)").matches;

  function supportsWebGL() {
    try {
      var c = document.createElement("canvas");
      return !!(window.WebGLRenderingContext &&
        (c.getContext("webgl") || c.getContext("experimental-webgl")));
    } catch (e) {
      return false;
    }
  }

  var box = document.getElementById("hero3dBox");
  var canvas = document.getElementById("hero3dCanvas");
  var fallback = document.getElementById("hero3dFallback");
  if (!box || !canvas || !fallback) return;

  // Reduced motion: keep the flat, static SVG mark. No WebGL needed.
  if (reducedMotion || !supportsWebGL()) return;

  // Small phones: the static mark is crisp and cheap; skip the WebGL
  // scene under 480px wide to protect battery and avoid jank on
  // entry-level devices.
  if (window.innerWidth < 480) return;

  import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js")
    .then(function (THREE) { initScene(THREE); })
    .catch(function () {
      // CDN unreachable or blocked: static SVG mark stays exactly as it was.
    });

  function initScene(THREE) {
    var width = box.clientWidth;
    var height = box.clientHeight;
    if (!width || !height) return;

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    } catch (e) {
      return; // context creation failed on this GPU/driver, stay on the fallback image
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.z = 4.6;

    // Icosahedron wireframe + glowing node points at each vertex, echoing
    // the hexagonal chip/circuit motif used in the site's SVG mark.
    var group = new THREE.Group();

    var geometry = new THREE.IcosahedronGeometry(1.5, 0);
    var edges = new THREE.EdgesGeometry(geometry);
    var lineMaterial = new THREE.LineBasicMaterial({
      color: 0x4d6bfe, transparent: true, opacity: 0.55
    });
    group.add(new THREE.LineSegments(edges, lineMaterial));

    var nodeGeometry = new THREE.SphereGeometry(0.045, 12, 12);
    var nodeMaterial = new THREE.MeshBasicMaterial({ color: 0x8fa4ff });
    var positions = geometry.attributes.position;
    var seen = {};
    for (var i = 0; i < positions.count; i++) {
      var x = positions.getX(i), y = positions.getY(i), z = positions.getZ(i);
      var key = x.toFixed(2) + "," + y.toFixed(2) + "," + z.toFixed(2);
      if (seen[key]) continue;
      seen[key] = true;
      var node = new THREE.Mesh(nodeGeometry, nodeMaterial);
      node.position.set(x, y, z);
      group.add(node);
    }

    group.rotation.x = 0.3;
    scene.add(group);

    var autoSpin = 0.4;
    var targetTiltX = 0.3, currentTiltX = 0.3;
    var targetParallaxY = 0, currentParallaxY = 0;

    if (canHover) {
      box.addEventListener("mousemove", function (e) {
        var rect = box.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width - 0.5;
        var py = (e.clientY - rect.top) / rect.height - 0.5;
        targetParallaxY = px * 0.7;
        targetTiltX = 0.3 - py * 0.5;
      });
      box.addEventListener("mouseleave", function () {
        targetTiltX = 0.3; targetParallaxY = 0;
      });
    }

    var running = true;
    document.addEventListener("visibilitychange", function () {
      var wasRunning = running;
      running = document.visibilityState === "visible";
      if (running && !wasRunning) requestAnimationFrame(tick);
    });

    if ("ResizeObserver" in window) {
      var ro = new ResizeObserver(function () {
        var w = box.clientWidth, h = box.clientHeight;
        if (!w || !h) return;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      });
      ro.observe(box);
    }

    var firstFrame = true;
    function tick() {
      if (!running) return;
      currentTiltX += (targetTiltX - currentTiltX) * 0.04;
      currentParallaxY += (targetParallaxY - currentParallaxY) * 0.04;
      autoSpin = (autoSpin + 0.0022) % (Math.PI * 2);
      group.rotation.x = currentTiltX;
      group.rotation.y = autoSpin + currentParallaxY;
      renderer.render(scene, camera);
      if (firstFrame) {
        firstFrame = false;
        canvas.style.opacity = "1";
        fallback.style.opacity = "0";
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
})();
