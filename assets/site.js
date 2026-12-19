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
  var closeMenu = function () {
    document.body.classList.remove("menu-open");
    burger.setAttribute("aria-expanded", "false");
  };
  burger.addEventListener("click", function () {
    /* hand the panel the burger's centre so it opens from the button
       rather than wiping in from an edge that means nothing */
    var r = burger.getBoundingClientRect();
    nav.style.setProperty("--ox", (r.left + r.width / 2) + "px");
    nav.style.setProperty("--oy", (r.top + r.height / 2) + "px");
    var open = document.body.classList.toggle("menu-open");
    burger.setAttribute("aria-expanded", String(open));
  });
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
