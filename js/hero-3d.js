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

    // faint outer shell for parallax depth, counter-rotates slower than
    // the main icosahedron so the two read as separate layers in space
    var outerGeometry = new THREE.IcosahedronGeometry(2.15, 0);
    var outerEdges = new THREE.EdgesGeometry(outerGeometry);
    var outerMaterial = new THREE.LineBasicMaterial({
      color: 0x4d6bfe, transparent: true, opacity: 0.12
    });
    var outerShell = new THREE.LineSegments(outerEdges, outerMaterial);
    scene.add(outerShell);

    // soft glowing core: a camera-facing radial-gradient sprite, standing
    // in for a light source so the scene reads as lit rather than flat
    var glowCanvas = document.createElement("canvas");
    glowCanvas.width = glowCanvas.height = 128;
    var gctx = glowCanvas.getContext("2d");
    var grad = gctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, "rgba(143,164,255,0.55)");
    grad.addColorStop(1, "rgba(143,164,255,0)");
    gctx.fillStyle = grad;
    gctx.fillRect(0, 0, 128, 128);
    var glowTexture = new THREE.CanvasTexture(glowCanvas);
    var glowMaterial = new THREE.SpriteMaterial({
      map: glowTexture, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    });
    var glowSprite = new THREE.Sprite(glowMaterial);
    glowSprite.scale.set(2.2, 2.2, 1);
    scene.add(glowSprite);

    // sparse ambient particles drifting in a loose shell around the
    // network, using the same glow texture for soft, unlit points
    var particleCount = 36;
    var particlePositions = new Float32Array(particleCount * 3);
    for (var p = 0; p < particleCount; p++) {
      var r = 2.0 + Math.random() * 1.1;
      var theta = Math.random() * Math.PI * 2;
      var phi = Math.acos(Math.random() * 2 - 1);
      particlePositions[p * 3] = r * Math.sin(phi) * Math.cos(theta);
      particlePositions[p * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      particlePositions[p * 3 + 2] = r * Math.cos(phi);
    }
    var particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
    var particleMaterial = new THREE.PointsMaterial({
      map: glowTexture, size: 0.18, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending, color: 0x4d6bfe, opacity: 0.7
    });
    var particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    var autoSpin = 0.4;
    var targetTiltX = 0.3, currentTiltX = 0.3;
    var targetParallaxY = 0, currentParallaxY = 0;
    var scrollTilt = 0;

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

    // scroll-linked tilt: the network tips further forward as the hero
    // scrolls past, so the 3D object visibly responds to the page itself
    var heroSection = document.getElementById("hero");
    window.addEventListener("scroll", function () {
      if (!heroSection) return;
      var heroHeight = heroSection.offsetHeight || 1;
      var progress = Math.min(Math.max(window.scrollY / heroHeight, 0), 1);
      scrollTilt = progress * 0.5;
    }, { passive: true });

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
    var t = 0;
    function tick() {
      if (!running) return;
      t += 0.01;
      currentTiltX += (targetTiltX - currentTiltX) * 0.04;
      currentParallaxY += (targetParallaxY - currentParallaxY) * 0.04;
      autoSpin = (autoSpin + 0.0022) % (Math.PI * 2);
      group.rotation.x = currentTiltX + scrollTilt;
      group.rotation.y = autoSpin + currentParallaxY;
      outerShell.rotation.x = -autoSpin * 0.4;
      outerShell.rotation.y = autoSpin * 0.6;
      particles.rotation.y = autoSpin * 0.3;
      glowSprite.scale.setScalar(2.2 + Math.sin(t) * 0.08); // gentle breathing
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
