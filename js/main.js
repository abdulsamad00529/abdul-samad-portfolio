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

  /* ---- keyboard escape closes mobile menu ---- */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && mobileMenu && mobileMenu.classList.contains("open")) {
      mobileMenu.classList.remove("open");
      if (toggle) toggle.setAttribute("aria-expanded", "false");
      unlockBodyScroll();
    }
  });
})();
