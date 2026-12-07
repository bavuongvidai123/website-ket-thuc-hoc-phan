/* Hiệu ứng cho cả website: chuyển trang, hiện dần khi cuộn,
   thanh tiến trình, menu điện thoại, chữ tự gõ, ánh sáng theo chuột */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var curtain = document.querySelector(".curtain");

  /* ---------- 1. Mở trang: tấm màn trượt đi ---------- */
  var came = false;
  try { came = sessionStorage.getItem("vh-nav") === "1"; sessionStorage.removeItem("vh-nav"); } catch (e) {}
  if (curtain && came && !reduce) {
    curtain.className = "curtain cover";
    void curtain.offsetWidth;
    requestAnimationFrame(function () { curtain.className = "curtain leave"; });
    setTimeout(function () { curtain.className = "curtain"; }, 1200);
  }
  window.addEventListener("pageshow", function (e) {
    if (e.persisted && curtain) curtain.className = "curtain";
  });

  /* ---------- 2. Bấm link nội bộ: tấm màn phủ lên rồi mới chuyển trang ---------- */
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a");
    if (!a || !curtain) return;
    var href = a.getAttribute("href");
    if (!href || href.charAt(0) === "#" || a.target === "_blank" || a.hasAttribute("download")) return;
    if (/^(mailto:|tel:|https?:)/i.test(href)) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (a.href === location.href) { e.preventDefault(); return; }
    if (reduce) return;
    e.preventDefault();
    try { sessionStorage.setItem("vh-nav", "1"); } catch (err) {}
    curtain.className = "curtain enter";
    setTimeout(function () { location.href = a.href; }, 780);
  });

  /* ---------- 3. Menu trên điện thoại ---------- */
  var burger = document.querySelector(".burger");
  var menu = document.querySelector(".menu");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.textContent = open ? "✕" : "☰";
    });
  }

  /* ---------- 4. Thanh tiến trình cuộn ---------- */
  var bar = document.querySelector(".progress");
  function onScroll() {
    if (!bar) return;
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- 5. Hiện dần khi cuộn tới ---------- */
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("show"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("show"); });
  }

  /* ---------- 6. Ánh sáng cam đi theo chuột (trang chủ) ---------- */
  var hero = document.querySelector(".hero");
  if (hero && !reduce) {
    hero.addEventListener("mousemove", function (e) {
      var r = hero.getBoundingClientRect();
      hero.style.setProperty("--mx", e.clientX - r.left + "px");
      hero.style.setProperty("--my", e.clientY - r.top + "px");
    });
  }

  /* ---------- 7. Dòng chữ tự gõ (trang chủ) ---------- */
  var typed = document.querySelector(".typed");
  if (typed) {
    var words = (typed.getAttribute("data-words") || "").split("|");
    if (reduce || words.length < 2) {
      typed.textContent = words[0] || "";
    } else {
      var w = 0, c = 0, del = false;
      (function tick() {
        var word = words[w];
        c += del ? -1 : 1;
        typed.textContent = word.slice(0, c);
        var wait = del ? 28 : 55;
        if (!del && c === word.length) { del = true; wait = 1700; }
        else if (del && c === 0) { del = false; w = (w + 1) % words.length; wait = 350; }
        setTimeout(tick, wait);
      })();
    }
  }
})();
