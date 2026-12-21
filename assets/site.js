/* Eli — Photography. Small and plain: the top line, the group row, the
   lightbox and the contact form. Every piece is guarded, so a page without
   it does not throw. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- top line gets its hairline once the page moves ---------- */
  var top = document.querySelector(".top");
  if (top) {
    var onScroll = function () { top.classList.toggle("is-scrolled", window.scrollY > 4); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- the numbered group row ---------- */
  var filters = $("filters");
  if (filters) {
    var buttons = filters.querySelectorAll("button");
    var hangs = document.querySelectorAll(".hang[data-group]");
    var apply = function (which) {
      buttons.forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.dataset.filter === which));
      });
      hangs.forEach(function (h) {
        h.hidden = !(which === "all" || h.dataset.group === which);
      });
    };
    filters.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      apply(b.dataset.filter);
      if (history.replaceState) {
        history.replaceState(null, "", b.dataset.filter === "all" ? location.pathname : "#" + b.dataset.filter);
      }
    });
    var start = location.hash.slice(1);
    if (start && filters.querySelector('[data-filter="' + start + '"]')) apply(start);
  }

  /* ---------- lightbox: the frame taken off the wall ---------- */
  var lb = $("lightbox");
  if (lb) {
    var tag = $("lbTag");
    var img = document.createElement("img");   /* made here so the page never ships an empty img */
    img.className = "lb__img";
    $("lbFig").insertBefore(img, tag);
    var list = [], index = 0, opener = null;

    var visible = function () {
      return Array.prototype.filter.call(document.querySelectorAll("[data-lb]"), function (f) {
        return f.offsetParent !== null;
      });
    };

    var text = function (node, sel) {
      var el = node.querySelector(sel);
      return el ? el.textContent.trim() : "";
    };

    var esc = function (s) {
      return s.replace(/[&<>"]/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
      });
    };

    var show = function (i) {
      if (!list.length) return;
      index = (i + list.length) % list.length;
      var f = list[index], src = f.querySelector("img");
      img.src = src.currentSrc || src.src;
      img.alt = src.alt;
      var no = text(f, ".frame__no");
      var line = text(f, "[data-line]");
      var cut = text(f, "[data-cut]");
      var html = '<p class="lb__line">' + (no ? '<span class="n">' + esc(no) + "</span>" : "")
        + "<span>" + esc(line) + "</span></p>";
      if (cut) html += "<p>" + esc(cut) + "</p>";
      if (f.dataset.track) {
        var song = esc(f.dataset.artist) + " — " + esc(f.dataset.track);
        html += '<p class="lb__song">listening: ' + (f.dataset.songUrl
          ? '<a href="' + esc(f.dataset.songUrl) + '" target="_blank" rel="noopener">' + song + "</a>"
          : song) + "</p>";
      }
      tag.innerHTML = html;
      var single = list.length < 2;
      $("lbPrev").hidden = single;
      $("lbNext").hidden = single;
    };

    var open = function (fig) {
      list = visible();
      opener = fig.querySelector("button") || fig;
      lb.hidden = false;
      document.documentElement.style.overflow = "hidden";
      show(Math.max(0, list.indexOf(fig)));
      $("lbClose").focus();
    };

    var close = function () {
      lb.hidden = true;
      document.documentElement.style.overflow = "";
      img.removeAttribute("src");
      if (opener) opener.focus({ preventScroll: true });
    };

    document.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-lb] .frame__open");
      if (btn) open(btn.closest("[data-lb]"));
    });
    $("lbClose").addEventListener("click", close);
    $("lbPrev").addEventListener("click", function () { show(index - 1); });
    $("lbNext").addEventListener("click", function () { show(index + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });

    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") show(index - 1);
      else if (e.key === "ArrowRight") show(index + 1);
      else if (e.key === "Tab") {          /* keep focus inside the viewer */
        var f = Array.prototype.filter.call(lb.querySelectorAll("button, a[href]"), function (el) {
          return !el.hidden && el.offsetParent !== null;
        });
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    /* swipe on phones */
    var x0 = null;
    lb.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }

  /* ---------- contact form (no backend: opens the mail app) ---------- */
  var form = $("form");
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = this.elements;
    var name = f.name.value.trim(), email = f.email.value.trim(), message = f.message.value.trim();
    window.location.href = "mailto:trintigon@gmail.com"
      + "?subject=" + encodeURIComponent("Enquiry from " + name)
      + "&body=" + encodeURIComponent(message + "\n\n" + name + " — " + email);
    var note = $("note");
    if (note) note.textContent = "opening your mail app…";
  });

})();
