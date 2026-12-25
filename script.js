/* =====================================================================
   DHANYASHREE N — PORTFOLIO INTERACTIONS
   ===================================================================== */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- tiny helpers ---------- */
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  /* ==================================================================
     LOADER
     ================================================================== */
  function initLoader() {
    var loader = $("#loader");
    if (!loader) return;

    if (reduceMotion) {
      loader.classList.add("is-done");
      document.documentElement.classList.remove("no-js");
      return;
    }

    var pct = 0;
    var pctEl = $("#loaderPct");
    var iv = setInterval(function () {
      pct += Math.random() * 14 + 4;
      if (pct >= 100) {
        pct = 100;
        clearInterval(iv);
        setTimeout(function () {
          loader.classList.add("is-done");
          revealHero();
        }, 260);
      }
      if (pctEl) pctEl.textContent = String(Math.floor(pct)).padStart(2, "0");
    }, 90);

    // safety: never trap the user behind the loader
    setTimeout(function () {
      loader.classList.add("is-done");
      revealHero();
    }, 4000);
  }

  function revealHero() {
    $$(".hero [data-reveal]").forEach(function (el) {
      el.classList.add("is-in");
    });
  }

  /* ==================================================================
     REVEAL ON SCROLL
     ================================================================== */
  function initReveal() {
    var els = $$("[data-reveal]");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e, i) {
        if (e.isIntersecting) {
          var el = e.target;
          var delay = parseInt(el.dataset.delay || "0", 10);
          setTimeout(function () { el.classList.add("is-in"); }, delay);
          io.unobserve(el);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ==================================================================
     SCROLL PROGRESS + NAV STATE + TIMELINE DRAW
     ================================================================== */
  function initScrollFx() {
    var bar = $("#scrollBar");
    var nav = $("#nav");
    var timeline = $(".timeline");
    var drawn = false;

    function onScroll() {
      var st = window.scrollY;
      var docH = document.documentElement.scrollHeight - window.innerHeight;
      if (bar && docH > 0) bar.style.width = (st / docH * 100) + "%";
      if (nav) nav.classList.toggle("is-scrolled", st > 30);

      if (!drawn && timeline && st + window.innerHeight > timeline.offsetTop + 120) {
        drawn = true;
        timeline.classList.add("is-drawn");
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ==================================================================
     CUSTOM CURSOR (desktop only)
     ================================================================== */
  function initCursor() {
    if (!finePointer || reduceMotion) return;
    var cursor = $("#cursor");
    if (!cursor) return;

    var mx = window.innerWidth / 2, my = window.innerHeight / 2;
    var rx = mx, ry = my;
    var shown = false;

    window.addEventListener("mousemove", function (e) {
      mx = e.clientX; my = e.clientY;
      if (!shown) { cursor.classList.add("is-on"); shown = true; }
      var dot = $(".cursor__dot", cursor);
      if (dot) dot.style.transform = "translate(" + mx + "px," + my + "px)";
    });

    window.addEventListener("mouseleave", function () { cursor.classList.remove("is-on"); });

    (function loop() {
      rx = lerp(rx, mx, 0.18);
      ry = lerp(ry, my, 0.18);
      var ring = $("#cursorRing", cursor);
      if (ring) ring.style.transform = "translate(" + rx + "px," + ry + "px)";
      requestAnimationFrame(loop);
    })();

    // hover states on interactive elements
    document.addEventListener("mouseover", function (e) {
      var t = e.target.closest("a, button, [data-cursor='link']");
      cursor.classList.toggle("is-hover", !!t);
    });
    document.addEventListener("mouseout", function (e) {
      if (e.target.closest("a, button, [data-cursor='link']")) {
        cursor.classList.remove("is-hover");
      }
    });
  }

  /* ==================================================================
     MAGNETIC BUTTONS
     ================================================================== */
  function initMagnetic() {
    if (!finePointer || reduceMotion) return;
    var magnets = $$(".magnetic");
    magnets.forEach(function (el) {
      var strength = 0.35;
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        var x = e.clientX - (r.left + r.width / 2);
        var y = e.clientY - (r.top + r.height / 2);
        el.style.transform = "translate(" + (x * strength) + "px," + (y * strength) + "px)";
      });
      el.addEventListener("mouseleave", function () {
        el.style.transform = "";
      });
    });
  }

  /* ==================================================================
     TYPING ROLE INDICATOR
     ================================================================== */
  function initTyped() {
    var el = $("#typed");
    if (!el || reduceMotion) {
      if (el) el.textContent = "AI/ML Engineer";
      return;
    }
    var roles = ["AI/ML Engineer", "Data Enthusiast", "LLM Developer"];
    var i = 0, ci = 0, deleting = false;

    function tick() {
      var word = roles[i];
      if (!deleting) {
        el.textContent = word.slice(0, ++ci);
        if (ci === word.length) { deleting = true; return setTimeout(tick, 1800); }
      } else {
        el.textContent = word.slice(0, --ci);
        if (ci === 0) { deleting = false; i = (i + 1) % roles.length; }
      }
      setTimeout(tick, deleting ? 35 : 80);
    }
    tick();
  }

  /* ==================================================================
     STATS COUNT-UP
     ================================================================== */
  function initCounters() {
    var nums = $$(".stat__num");
    if (!nums.length) return;

    function run(el) {
      var target = parseFloat(el.dataset.count);
      var decimals = parseInt(el.dataset.decimals || "0", 10);
      var suffix = el.dataset.suffix || "";
      if (reduceMotion) {
        el.textContent = target.toFixed(decimals) + suffix;
        return;
      }
      var dur = 1500, start = null;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (target * eased).toFixed(decimals) + suffix;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    if (!("IntersectionObserver" in window)) { nums.forEach(run); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { run(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { io.observe(n); });
  }

  /* ==================================================================
     SKILLS FILTERING
     ================================================================== */
  function initSkills() {
    var tabs = $$(".skill-tab");
    var chips = $$(".chip");
    if (!tabs.length || !chips.length) return;

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (t) {
          t.classList.remove("is-active");
          t.setAttribute("aria-selected", "false");
        });
        tab.classList.add("is-active");
        tab.setAttribute("aria-selected", "true");

        var f = tab.dataset.filter;
        var visible = 0;
        chips.forEach(function (chip) {
          var show = f === "all" || chip.dataset.cat === f;
          chip.classList.toggle("is-hidden", !show);
          if (show) {
            chip.style.animation = "none";
            chip.offsetHeight; // reflow
            chip.style.animation = "";
            visible++;
          }
        });
        // stagger the freshly shown chips
        var shown = chips.filter(function (c) { return !c.classList.contains("is-hidden"); });
        shown.forEach(function (c, i) { c.style.animationDelay = (i * 35) + "ms"; });
      });
    });
  }

  /* ==================================================================
     PROJECT CASE-STUDY TOGGLES
     ================================================================== */
  function initCases() {
    var toggles = $$(".proj__toggle");
    toggles.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var panel = $("#" + btn.dataset.case);
        if (!panel) return;
        var open = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", String(!open));
        panel.classList.toggle("is-open", !open);
        panel.setAttribute("aria-hidden", String(open));
        btn.firstChild.textContent = open ? "View case study " : "Close case study ";
      });
    });
  }

  /* ==================================================================
     MOBILE MENU
     ================================================================== */
  function initMobileMenu() {
    var burger = $("#burger");
    var menu = $("#mobileMenu");
    if (!burger || !menu) return;

    function setOpen(open) {
      burger.setAttribute("aria-expanded", String(open));
      menu.classList.toggle("is-open", open);
      menu.setAttribute("aria-hidden", String(!open));
      document.body.style.overflow = open ? "hidden" : "";
    }
    burger.addEventListener("click", function () {
      setOpen(burger.getAttribute("aria-expanded") !== "true");
    });
    $$("a", menu).forEach(function (a) {
      a.addEventListener("click", function () { setOpen(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && burger.getAttribute("aria-expanded") === "true") setOpen(false);
    });
  }

  /* ==================================================================
     HERO NEURAL NETWORK CANVAS
     ================================================================== */
  function initNeural() {
    var canvas = $("#neural");
    if (!canvas || reduceMotion) return;
    var ctx = canvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var nodes = [], mouse = { x: -9999, y: -9999 };
    var raf = null, running = false;

    function resize() {
      var w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.max(26, Math.min(64, Math.round(w * h / 26000)));
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.32,
          vy: (Math.random() - 0.5) * 0.32,
          r: Math.random() * 2 + 1.2,
          lime: Math.random() > 0.62
        });
      }
    }

    function draw() {
      var w = canvas.clientWidth, h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);
      var LINK = 150;

      // links
      for (var i = 0; i < nodes.length; i++) {
        var a = nodes[i];
        for (var j = i + 1; j < nodes.length; j++) {
          var b = nodes[j];
          var dx = a.x - b.x, dy = a.y - b.y;
          var d = Math.sqrt(dx * dx + dy * dy);
          if (d < LINK) {
            var o = (1 - d / LINK) * 0.4;
            ctx.strokeStyle = a.lime || b.lime
              ? "rgba(199,255,77," + o + ")"
              : "rgba(185,164,255," + (o * 0.8) + ")";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        // link to pointer
        var mdx = a.x - mouse.x, mdy = a.y - mouse.y;
        var md = Math.sqrt(mdx * mdx + mdy * mdy);
        if (md < 190) {
          ctx.strokeStyle = "rgba(199,255,77," + ((1 - md / 190) * 0.55) + ")";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }

      // nodes
      for (var k = 0; k < nodes.length; k++) {
        var n = nodes[k];
        n.x += n.vx; n.y += n.vy;

        // mouse repulsion
        var dx2 = n.x - mouse.x, dy2 = n.y - mouse.y;
        var d2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);
        if (d2 < 140 && d2 > 0) {
          n.x += (dx2 / d2) * 1.6;
          n.y += (dy2 / d2) * 1.6;
        }

        // wrap around edges
        if (n.x < -10) n.x = w + 10;
        if (n.x > w + 10) n.x = -10;
        if (n.y < -10) n.y = h + 10;
        if (n.y > h + 10) n.y = -10;

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = n.lime ? "rgba(199,255,77,0.9)" : "rgba(185,164,255,0.75)";
        ctx.fill();
      }

      raf = requestAnimationFrame(draw);
    }

    function start() {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(draw);
    }
    function stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
    }

    resize();
    start();

    window.addEventListener("resize", resize);
    canvas.addEventListener("mousemove", function (e) {
      var r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    });
    canvas.addEventListener("mouseleave", function () { mouse.x = -9999; mouse.y = -9999; });

    // pause when hero is off-screen (performance)
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { en.isIntersecting ? start() : stop(); });
      }, { threshold: 0 });
      io.observe(canvas);
    }
  }

  /* ==================================================================
     SUBTLE PARALLAX
     ================================================================== */
  function initParallax() {
    if (reduceMotion) return;
    var glows = $$(".bg-glow");
    var tagline = $(".tagline");
    var heroInner = $(".hero__inner");
    var last = window.scrollY;
    var ticking = false;

    function update() {
      var st = window.scrollY;
      // `translate` composes with the CSS keyframe transforms on the glows
      if (glows[0]) glows[0].style.translate = "0 " + (st * 0.10) + "px";
      if (glows[1]) glows[1].style.translate = "0 " + (st * -0.08) + "px";
      if (tagline && st < window.innerHeight * 1.2) {
        tagline.style.translate = "0 " + (st * -0.04) + "px";
      }
      if (heroInner && st < window.innerHeight) {
        heroInner.style.translate = "0 " + (st * -0.035) + "px";
      }
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    update();
  }

  /* ==================================================================
     "NOW EXPLORING" ROTATING CHIP (Gen-Z micro-detail)
     ================================================================== */
  function initNowChip() {
    var chip = $("#nowChip");
    if (!chip || reduceMotion) return;
    var items = ["now exploring · LangGraph", "now exploring · PyTorch", "now exploring · Next.js", "now building · LLM tooling"];
    var i = 0;
    function render() {
      chip.textContent = "// " + items[i];
      i = (i + 1) % items.length;
    }
    render();
    setInterval(render, 2600);
  }

  /* ==================================================================
     ACTIVE NAV LINK ON SCROLL
     ================================================================== */
  function initActiveNav() {
    var links = $$(".nav__links a");
    if (!links.length || !("IntersectionObserver" in window)) return;
    var map = {};
    links.forEach(function (l) {
      var id = l.getAttribute("href");
      var sec = id && id.charAt(0) === "#" ? $(id) : null;
      if (sec) map[id] = { link: l, sec: sec };
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var id = "#" + e.target.id;
        var item = map[id];
        if (!item) return;
        if (e.isIntersecting) {
          links.forEach(function (l) { l.classList.remove("is-active"); });
          item.link.classList.add("is-active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(function (id) { io.observe(map[id].sec); });
  }

  /* ==================================================================
     BOOT
     ================================================================== */
  document.documentElement.classList.remove("no-js");
  document.documentElement.classList.add("js");

  function boot() {
    initLoader();
    initReveal();
    initScrollFx();
    initCursor();
    initMagnetic();
    initTyped();
    initCounters();
    initSkills();
    initCases();
    initMobileMenu();
    initNeural();
    initParallax();
    initNowChip();
    initActiveNav();
    var yearEl = $("#year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
