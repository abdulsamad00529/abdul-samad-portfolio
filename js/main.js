// ================================================================
// MAIN.JS - nav behavior, mobile menu, scroll reveal, active link
// ================================================================
(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- sticky nav shrink/blur on scroll ---- */
  var nav = document.querySelector(".site-nav");
  function onScroll() {
    if (!nav) return;
    if (window.scrollY > 24) nav.classList.add("scrolled");
    else nav.classList.remove("scrolled");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---- mobile menu toggle ---- */
  var toggle = document.querySelector(".nav-toggle");
  var mobileMenu = document.querySelector(".mobile-menu");
  var lockedScrollY = 0;

  function lockBodyScroll() {
    // plain overflow:hidden doesn't reliably stop background scroll/bounce
    // on iOS Safari, so pin the body in place and restore the position after
    lockedScrollY = window.scrollY;
    document.body.style.position = "fixed";
    document.body.style.top = "-" + lockedScrollY + "px";
    document.body.style.left = "0";
    document.body.style.right = "0";
  }
  function unlockBodyScroll() {
    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.left = "";
    document.body.style.right = "";
    window.scrollTo(0, lockedScrollY);
  }

  if (toggle && mobileMenu) {
    toggle.addEventListener("click", function () {
      var isOpen = mobileMenu.classList.toggle("open");
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      if (isOpen) lockBodyScroll(); else unlockBodyScroll();
    });
    mobileMenu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        mobileMenu.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        unlockBodyScroll();
      });
    });
  }

  /* ---- active nav link (based on current page) ---- */
  var current = (location.pathname.split("/").pop() || "index.html");
  document.querySelectorAll(".nav-links a, .mobile-menu a").forEach(function (a) {
    var href = a.getAttribute("href");
    if (href === current || (current === "" && href === "index.html")) {
      a.classList.add("active");
    }
  });

  /* ---- scroll reveal via IntersectionObserver ---- */
  var revealEls = document.querySelectorAll(".reveal, .stagger, .stagger-side");
  if (reducedMotion) {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  } else if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---- current year in footer ---- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---- subtle 3D tilt on cards that opt in, with a cursor-tracking glass glare ---- */
  if (!reducedMotion && window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".tilt-card").forEach(function (card) {
      card.style.perspective = "800px";
      var glare = document.createElement("div");
      glare.className = "tilt-glare";
      card.appendChild(glare);
      card.addEventListener("mousemove", function (e) {
        var rect = card.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width - 0.5;
        var py = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = "rotateY(" + (px * 6) + "deg) rotateX(" + (py * -6) + "deg) translateY(-6px)";
        glare.style.setProperty("--gx", ((px + 0.5) * 100) + "%");
        glare.style.setProperty("--gy", ((py + 0.5) * 100) + "%");
      });
      card.addEventListener("mouseleave", function () {
        card.style.transform = "";
      });
    });
  }

  /* ---- hero cursor-following spotlight ---- */
  var heroSection = document.getElementById("hero");
  if (heroSection && !reducedMotion && window.matchMedia("(hover: hover)").matches) {
    heroSection.addEventListener("mousemove", function (e) {
      var rect = heroSection.getBoundingClientRect();
      var mx = ((e.clientX - rect.left) / rect.width) * 100;
      var my = ((e.clientY - rect.top) / rect.height) * 100;
      heroSection.style.setProperty("--mx", mx + "%");
      heroSection.style.setProperty("--my", my + "%");
    });
  }

  /* ---- magnetic pull on opted-in buttons ---- */
  if (!reducedMotion && window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".btn-magnetic").forEach(function (btn) {
      btn.addEventListener("mousemove", function (e) {
        var rect = btn.getBoundingClientRect();
        var mx = (e.clientX - rect.left - rect.width / 2) * 0.25;
        var my = (e.clientY - rect.top - rect.height / 2) * 0.35;
        btn.style.transform = "translate(" + mx + "px, " + my + "px)";
      });
      btn.addEventListener("mouseleave", function () {
        btn.style.transform = "";
      });
    });
  }

  /* ---- animated neural-network hero (canvas, no image or library required) ---- */
  var engineCanvas = document.getElementById("hero3dCanvas");
  var engineBox = document.getElementById("hero3dBox");
  if (engineCanvas && engineBox) {
    var ctx = engineCanvas.getContext("2d");
    var points = [];
    var frame = 0;
    var width = 0, height = 0, dpr = 1;
    var raf = 0;
    var pointer = { x: 0.5, y: 0.5 };
    function resizeEngine() {
      var rect = engineBox.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      engineCanvas.width = Math.round(width * dpr);
      engineCanvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      points = [];
      var count = Math.max(34, Math.min(62, Math.round(width / 5.7)));
      for (var i = 0; i < count; i++) {
        var angle = Math.random() * Math.PI * 2;
        var radius = Math.sqrt(Math.random()) * Math.min(width, height) * 0.39;
        points.push({
          x: width / 2 + Math.cos(angle) * radius,
          y: height / 2 + Math.sin(angle) * radius,
          ox: width / 2 + Math.cos(angle) * radius,
          oy: height / 2 + Math.sin(angle) * radius,
          phase: Math.random() * Math.PI * 2,
          size: Math.random() * 1.5 + 0.65
        });
      }
    }
    function drawEngine() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      var cx = width / 2, cy = height / 2;
      var t = reducedMotion ? 0 : frame * 0.006;
      var reach = width * 0.19;
      for (var i = 0; i < points.length; i++) {
        var p = points[i];
        var drift = reducedMotion ? 0 : Math.sin(t + p.phase) * 5;
        p.x = p.ox + drift + (pointer.x - .5) * 12;
        p.y = p.oy + Math.cos(t * .8 + p.phase) * 5 + (pointer.y - .5) * 12;
        for (var j = i + 1; j < points.length; j++) {
          var q = points[j];
          var dx = p.x - q.x, dy = p.y - q.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < reach) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = "rgba(111,143,255," + ((1 - dist / reach) * .25) + ")";
            ctx.lineWidth = .7; ctx.stroke();
          }
        }
      }
      // central intelligence core
      var pulse = reducedMotion ? 1 : 1 + Math.sin(t * 1.6) * .045;
      var radius = width * .115 * pulse;
      var glow = ctx.createRadialGradient(cx, cy, 1, cx, cy, radius * 2.7);
      glow.addColorStop(0, "rgba(111,145,255,.25)");
      glow.addColorStop(.55, "rgba(69,101,220,.10)");
      glow.addColorStop(1, "rgba(69,101,220,0)");
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, radius * 2.7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(19,31,65,.9)"; ctx.fill();
      ctx.strokeStyle = "rgba(139,165,255,.75)"; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, radius * .68, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(139,165,255,.22)"; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, radius * .24, 0, Math.PI * 2);
      ctx.fillStyle = "#91aaff"; ctx.shadowColor = "#7897ff"; ctx.shadowBlur = 22; ctx.fill(); ctx.shadowBlur = 0;
      // orbiting signal nodes
      for (var k = 0; k < 3; k++) {
        var a = t * (k % 2 ? -.28 : .22) + k * 2.1;
        var orbit = radius * (1.55 + k * .23);
        var nx = cx + Math.cos(a) * orbit, ny = cy + Math.sin(a) * orbit;
        ctx.beginPath(); ctx.arc(nx, ny, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = k === 1 ? "#b1c2ff" : "#698bff"; ctx.fill();
      }
      points.forEach(function(p) {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(164,185,255,.78)"; ctx.fill();
      });
      frame++;
      if (!reducedMotion) raf = requestAnimationFrame(drawEngine);
    }
    resizeEngine();
    drawEngine();
    if ("ResizeObserver" in window) new ResizeObserver(resizeEngine).observe(engineBox);
    else window.addEventListener("resize", resizeEngine, { passive: true });
    if (!reducedMotion && window.matchMedia("(hover:hover)").matches) {
      engineBox.addEventListener("mousemove", function(e) {
        var r = engineBox.getBoundingClientRect();
        pointer.x = (e.clientX - r.left) / r.width;
        pointer.y = (e.clientY - r.top) / r.height;
      });
      engineBox.addEventListener("mouseleave", function() { pointer.x = .5; pointer.y = .5; });
    }
    document.addEventListener("visibilitychange", function() {
      if (document.hidden) cancelAnimationFrame(raf);
      else if (!reducedMotion) { cancelAnimationFrame(raf); raf = requestAnimationFrame(drawEngine); }
    });
  }

  /* ---- keyboard escape closes mobile menu ---- */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && mobileMenu && mobileMenu.classList.contains("open")) {
      mobileMenu.classList.remove("open");
      if (toggle) toggle.setAttribute("aria-expanded", "false");
      unlockBodyScroll();
    }
  });
})();
