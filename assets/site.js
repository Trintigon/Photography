/* Shared by index.html and biweekly.html. The two pages do not carry the same
   furniture, so anything page-specific is guarded rather than assumed. */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Tell CSS that JS is running, so it can hold images back until they
     have actually decoded. Without this class they are simply visible. */
  document.documentElement.classList.add("js");

  /* ---------- images arrive rather than snap ---------- */
  var fade = function (img) { img.classList.add("is-loaded"); };
  Array.prototype.forEach.call(document.querySelectorAll(".tile img, .band img"), function (img) {
    if (img.complete && img.naturalWidth) fade(img);
    else {
      img.addEventListener("load", function () { fade(img); }, { once: true });
      img.addEventListener("error", function () { fade(img); }, { once: true });
    }
  });

  /* ---------- header state ---------- */
  var header = $("header");
  var onScroll = function () {
    header.classList.toggle("is-stuck", window.scrollY > 40);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- mobile menu ---------- */
  var burger = $("burger");
  var nav = $("nav");
  /* whatever sits behind an open menu or photo is taken out of reach */
  var setInert = function (selector, on) {
    Array.prototype.forEach.call(document.querySelectorAll(selector), function (el) {
      el.inert = on;
    });
  };
  var closeMenu = function () {
    document.body.classList.remove("menu-open");
    burger.setAttribute("aria-expanded", "false");
    setInert("main, .footer, .skip", false);
  };
  burger.addEventListener("click", function () {
    /* hand the panel the burger's centre so it opens from the button
       rather than wiping in from an edge that means nothing */
    var r = burger.getBoundingClientRect();
    nav.style.setProperty("--ox", (r.left + r.width / 2) + "px");
    nav.style.setProperty("--oy", (r.top + r.height / 2) + "px");
    var open = document.body.classList.toggle("menu-open");
    burger.setAttribute("aria-expanded", String(open));
    setInert("main, .footer, .skip", open);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && document.body.classList.contains("menu-open")) {
      closeMenu();
      burger.focus();
    }
  });
  var wide = window.matchMedia("(min-width:1041px)");
  if (wide.addEventListener) wide.addEventListener("change", closeMenu);
  nav.addEventListener("click", function (e) {
    if (e.target.tagName === "A") closeMenu();
  });

  /* ---------- scroll reveal ---------- */
  var revealables = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: "0px 0px -6% 0px" });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- genie scroll (home strip only) ----------
     The row bends into a tunnel as the section crosses the viewport and
     flattens again on the way out. Everything is a pure function of
     scroll position, so scrolling back up plays it backwards exactly and
     no scroll event is ever intercepted or cancelled. */
  var genie = $("genie"), genieRow = $("genieRow");
  if (genie && genieRow && !still) {
    var cards = Array.prototype.slice.call(genieRow.querySelectorAll(".genie__card"));
    var centres = [], halfSpan = 1, frame = 0;

    /* Cache each card's UNTRANSFORMED centre, measured from .genie's own
       padding box (it is position:relative, so it is the offsetParent).
       Reading a live rect here would feed the transform back into its own
       input and oscillate. */
    var narrow = window.matchMedia("(max-width:760px)");

    var measure = function () {
      /* One shared height, derived so the row fills the space exactly
         instead of overflowing it — six frames at a fixed height came to
         well over twice the viewport. On a phone the row is meant to
         overflow and snap, so the CSS height stands. */
      if (narrow.matches) {
        genie.style.removeProperty("--gh");
      } else {
        var sumAr = 0;
        for (var j = 0; j < cards.length; j++) {
          sumAr += parseFloat(getComputedStyle(cards[j]).getPropertyValue("--ar")) || 1.5;
        }
        var gap = parseFloat(getComputedStyle(genieRow).columnGap) || 0;
        var avail = genie.clientWidth - gap * (cards.length - 1);
        var cap = Math.min(window.innerHeight * 0.58, 520);
        if (sumAr > 0 && avail > 0) {
          genie.style.setProperty("--gh", Math.max(120, Math.min(cap, avail / sumAr)) + "px");
        }
      }
      centres = cards.map(function (c) { return c.offsetLeft + c.offsetWidth / 2; });
      halfSpan = Math.max(1, Math.min(genieRow.scrollWidth, genie.clientWidth) / 2);
    };

    var draw = function () {
      frame = 0;
      var box = genie.getBoundingClientRect();
      var vh = window.innerHeight || document.documentElement.clientHeight;

      /* 0 as the section's top meets the bottom of the viewport, peak as it
         reaches mid-screen, 1 as it settles against the top. Measured over
         one viewport rather than the section's full pass, so the arc always
         finishes inside the scroll the page actually has — otherwise the row
         comes to rest mid-bend at the end of a short document. */
      var p = (vh - box.top) / vh;
      p = p < 0 ? 0 : p > 1 ? 1 : p;
      genie.style.setProperty("--bend", Math.sin(p * Math.PI).toFixed(4));

      /* The flat card sits wherever the visible span is centred — the middle
         of the row on a desktop, the middle of the screen on a phone, which
         is why this is measured against the scroll position and not the index. */
      var visCentre = genie.scrollLeft + genie.clientWidth / 2 - (genieRow.offsetLeft || 0);
      for (var i = 0; i < cards.length; i++) {
        var u = (centres[i] - visCentre) / halfSpan;
        u = u < -1.25 ? -1.25 : u > 1.25 ? 1.25 : u;
        cards[i].style.setProperty("--u", u.toFixed(4));
        cards[i].style.setProperty("--u2", (u * u).toFixed(4));
      }
    };

    var schedule = function () { if (!frame) frame = requestAnimationFrame(draw); };
    var remeasure = function () { measure(); schedule(); };

    measure();
    draw();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", remeasure, { passive: true });
    genie.addEventListener("scroll", schedule, { passive: true });   /* the phone strip */
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);
    Array.prototype.forEach.call(genieRow.querySelectorAll("img"), function (img) {
      if (!img.complete) img.addEventListener("load", remeasure, { once: true });
    });
  }

  /* ---------- gallery filtering (front page only) ---------- */
  var grids = Array.prototype.slice.call(document.querySelectorAll(".grid"));
  var tiles = Array.prototype.slice.call(document.querySelectorAll(".tile"));
  var filters = $("filters");
  if (filters) {
    /* One indicator that travels between the labels, rather than four
       that fade independently. It is decoration, so it is built here
       and never ships in the markup. */
    var bar = document.createElement("span");
    bar.className = "filters__bar";
    bar.setAttribute("aria-hidden", "true");
    filters.appendChild(bar);

    var moveBar = function (btn) {
      if (!btn) { bar.style.opacity = "0"; return; }
      var a = filters.getBoundingClientRect(), b = btn.getBoundingClientRect();
      bar.style.opacity = "1";
      bar.style.width = "1px";
      bar.style.transform = "translateX(" + (b.left - a.left) + "px) scaleX(" + b.width + ")";
    };
    var sync = function () { moveBar(filters.querySelector("button.is-active")); };

    /* No transition on the first placement, or it slides in from zero. */
    bar.style.transition = "none";
    requestAnimationFrame(function () {
      sync();
      requestAnimationFrame(function () { bar.style.transition = ""; });
    });
    window.addEventListener("resize", sync, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(sync);

    filters.addEventListener("click", function (e) {
      var btn = e.target.closest("button");
      if (!btn) return;
      var cat = btn.dataset.filter;

      Array.prototype.forEach.call(this.querySelectorAll("button"), function (b) {
        b.classList.toggle("is-active", b === btn);
      });
      moveBar(btn);

      grids.forEach(function (grid) {
        grid.classList.toggle("is-hidden", cat !== "all" && grid.dataset.group !== cat);
      });
    });
  }

  /* ---------- lightbox ---------- */
  var lb = $("lightbox");
  var lbImg = $("lbImg");
  var lbCount = $("lbCount");
  var lbCap = $("lbCap");
  var index = 0;
  var BEHIND = ".skip, .header, main, .footer";

  var visible = function () {
    return tiles.filter(function (t) {
      var g = t.closest(".grid");
      return !(g && g.classList.contains("is-hidden"));
    });
  };

  /* The frame you clicked is where the big one comes from, and where it
     goes back to. Measure both boxes, put the open image back on top of
     the thumbnail, then let it travel. Uniform scale only, so the
     photograph never distorts on the way. */
  var origin = null;
  var flying = 0;

  var rectOf = function (tile) {
    var img = tile && tile.querySelector("img");
    return img ? img.getBoundingClientRect() : null;
  };

  var between = function (from, to) {
    if (!from || !to || !from.width || !to.width) return null;
    var s = from.width / to.width;
    return "translate(" +
      ((from.left + from.width / 2) - (to.left + to.width / 2)) + "px," +
      ((from.top + from.height / 2) - (to.top + to.height / 2)) + "px) scale(" + s + ")";
  };

  var onscreen = function (r) {
    return r && r.width && r.bottom > 0 && r.top < window.innerHeight;
  };

  var show = function (i) {
    var list = visible();
    if (!list.length) return;
    index = (i + list.length) % list.length;
    origin = list[index];
    var src = origin.querySelector("img");
    lbImg.src = src.src;
    lbImg.alt = src.alt;
    var fc = origin.querySelector("figcaption");
    lbCap.innerHTML = fc ? fc.innerHTML : "";
    lbCount.textContent = ("0" + (index + 1)).slice(-2) + " / " + ("0" + list.length).slice(-2);
  };

  var open = function (tile) {
    show(visible().indexOf(tile));
    var fly = function () {
      lb.classList.add("is-open");
      document.body.classList.add("lb-open");
      document.body.style.overflow = "hidden";
      setInert(BEHIND, true);
      /* a frame later, once the viewer is visible enough to take focus */
      window.setTimeout(function () {
        if (lb.classList.contains("is-open")) $("lbClose").focus({ preventScroll: true });
      }, 50);
      if (still) return;
      var t = between(rectOf(tile), lbImg.getBoundingClientRect());
      if (!t) return;
      lbImg.style.transition = "none";
      lbImg.style.transform = t;
      void lbImg.offsetWidth;                     /* flush before releasing */
      lbImg.style.transition = "";
      lbImg.style.transform = "";
    };
    /* the box is only right once the file has a natural size */
    if (lbImg.complete && lbImg.naturalWidth) fly();
    else lbImg.addEventListener("load", fly, { once: true });
  };

  var settle = function () {
    lb.classList.remove("is-open");
    document.body.classList.remove("lb-open");
    document.body.style.overflow = "";
    lbImg.style.transition = "";
    lbImg.style.transform = "";
    lb.style.transitionDuration = "";
    flying = 0;
    setInert(BEHIND, false);
    if (origin) origin.focus({ preventScroll: true });
  };

  var close = function () {
    if (flying) return;
    var back = rectOf(origin);
    var t = still ? null : (onscreen(back) ? between(back, lbImg.getBoundingClientRect()) : null);
    if (!t) return settle();
    /* backdrop fades over the same span, so the two read as one gesture */
    flying = 1;
    lb.style.transitionDuration = "420ms";
    lb.classList.remove("is-open");
    lbImg.style.transform = t;
    window.setTimeout(settle, 440);
  };

  tiles.forEach(function (tile) {
    tile.addEventListener("click", function () { open(tile); });
    tile.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(tile); }
    });
  });

  $("lbClose").addEventListener("click", close);
  $("lbPrev").addEventListener("click", function () { show(index - 1); });
  $("lbNext").addEventListener("click", function () { show(index + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) close(); });

  document.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("is-open")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(index - 1);
    if (e.key === "ArrowRight") show(index + 1);
  });

  /* ---------- contact form, front page only (no backend: opens mail client) ---------- */
  var form = $("form");
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = this.elements;
    var name = f.name.value.trim();
    var email = f.email.value.trim();
    var message = f.message.value.trim();

    window.location.href =
      "mailto:trintigon@gmail.com" +
      "?subject=" + encodeURIComponent("Enquiry from " + name) +
      "&body=" + encodeURIComponent(message + "\n\n" + name + " — " + email);

    $("note").textContent = "Opening your mail app…";
  });

  /* ---------- footer year ---------- */
  $("year").textContent = new Date().getFullYear();
})();
