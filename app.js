/* RoadHelper: поиск, фильтры, прогресс шагов, офлайн */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
  };

  /* ---------- шаги и чек-листы ---------- */
  function refreshProgress() {
    var p = $("[data-progress]"); if (!p) return;
    var steps = $$("[data-step]"), done = steps.filter(function (s) { return s.classList.contains("done"); }).length;
    $("b", p).textContent = "Выполнено " + done + " из " + steps.length;
    $(".bar i", p).style.width = (steps.length ? Math.round(done * 100 / steps.length) : 0) + "%";
  }
  function bindChecks() {
    $$("input[type=checkbox][data-k]").forEach(function (cb) {
      var wrap = cb.closest(".st, .chk"); if (!wrap) return;
      var apply = function () { wrap.classList.toggle(wrap.classList.contains("st") ? "done" : "on", cb.checked); };
      cb.checked = store.get("rh:" + cb.dataset.k) === "1"; apply();
      cb.addEventListener("change", function () {
        store.set("rh:" + cb.dataset.k, cb.checked ? "1" : "0"); apply(); refreshProgress();
      });
    });
    var r = $("[data-reset]");
    if (r) r.addEventListener("click", function () {
      $$("[data-step] input").forEach(function (cb) { cb.checked = false; store.del("rh:" + cb.dataset.k); cb.closest(".st").classList.remove("done"); });
      refreshProgress();
    });
    refreshProgress();
  }

  /* ---------- оглавление раздела ---------- */
  function bindToc() {
    var links = $$(".toc a[href^='#']"); if (!links.length || !("IntersectionObserver" in window)) return;
    var map = {}; links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && map[e.target.id]) { links.forEach(function (l) { l.classList.remove("on"); }); map[e.target.id].classList.add("on"); }
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }

  /* ---------- печать ---------- */
  $$("[data-print]").forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); window.print(); }); });

  /* ---------- главная: фильтры ---------- */
  $$(".tab[data-f]").forEach(function (t) {
    t.addEventListener("click", function () {
      $$(".tab[data-f]").forEach(function (x) { x.classList.toggle("on", x === t); });
      $$(".card[data-g]").forEach(function (c) { c.hidden = !(t.dataset.f === "all" || c.dataset.g === t.dataset.f); });
    });
  });

  /* ---------- главная: поиск ---------- */
  var input = $("#q"), box = $("#results");
  if (input && box && window.RH_DATA) {
    var def = box.innerHTML;
    var syn = {
      "значок": "значки приборная панель лампочка индикатор", "лампочка": "значки приборная панель", "горит": "значки приборная панель",
      "стук": "звуки запахи подвеска колодки", "скрип": "звуки колодки тормоза", "гул": "звуки подшипник", "свист": "звуки ремень",
      "гарь": "запахи гарь дым", "запах": "запахи", "бензин": "запахи бензин утечка", "дым": "запахи дым",
      "не заводится": "аккумулятор прикурить", "заводится": "аккумулятор прикурить", "стартер": "аккумулятор", "прикурить": "аккумулятор прикурить", "сел аккумулятор": "аккумулятор",
      "прокол": "колесо шина домкрат", "шина": "колесо шина давление", "спустило": "колесо шина", "колесо": "колесо запаска домкрат",
      "пар": "перегрев антифриз", "кипит": "перегрев", "греется": "перегрев температура", "температура": "перегрев",
      "тормоз": "тормоза колодки отказ", "педаль": "тормоза", "дтп": "дтп авария европротокол", "авария": "дтп", "европротокол": "европротокол",
      "гололёд": "занос скользкая снег", "гололед": "занос скользкая", "занос": "занос скользкая", "туман": "погода туман", "дождь": "погода дождь",
      "масло": "жидкости масло", "антифриз": "жидкости антифриз перегрев", "омывайка": "жидкости омывайка", "жидкость": "жидкости",
      "аптечка": "багажник набор аптечка", "огнетушитель": "багажник набор", "знак": "знак аварийной остановки набор", "ремонт": "нельзя ремонтировать самостоятельно сервис"
    };
    var norm = function (s) { return s.toLowerCase().replace(/ё/g, "е"); };
    var data = window.RH_DATA.map(function (d) { d.xn = norm(d.x); return d; });
    var render = function (list) {
      if (!list.length) { box.innerHTML = '<div class="empty">Ничего не нашли. Попробуйте другое слово: «стук», «не заводится», «прокол».</div>'; return; }
      box.innerHTML = list.slice(0, 6).map(function (d, i) {
        var col = d.c === "now" ? "var(--pink)" : d.c === "fix" ? "var(--yellow)" : "var(--cyan)";
        return '<a class="row' + (i === 0 ? " hit" : "") + '" href="' + d.u + '"><span class="n">' + ("0" + d.n).slice(-2) + '</span><span class="dot" style="background:' + col + '"></span><b>' + d.t + "</b><small>" + d.g + "</small></a>";
      }).join("");
    };
    var run = function () {
      var q = norm(input.value.trim());
      if (!q) { box.innerHTML = def; return; }
      var stem = function (t) { return t.length > 6 ? t.slice(0, t.length - 2) : t; };
      var terms = q.split(/\s+/).filter(function (t) { return t.length > 2; }).map(stem), extra = [];
      Object.keys(syn).forEach(function (k) { if (q.indexOf(norm(k)) > -1) extra = extra.concat(syn[k].split(" ")); });
      extra = extra.map(function (t) { return stem(norm(t)); });
      var scored = data.map(function (d) {
        var s = 0, ti = norm(d.t);
        terms.forEach(function (t) { if (ti.indexOf(t) > -1) s += 4; if (d.xn.indexOf(t) > -1) s += 1; });
        extra.forEach(function (t) { if (t.length > 2) { if (ti.indexOf(t) > -1) s += 5; if (d.xn.indexOf(t) > -1) s += 2; } });
        return { d: d, s: s };
      }).filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.s - a.s; });
      render(scored.map(function (x) { return x.d; }));
    };
    input.addEventListener("input", run);
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { var a = $("a.row", box); if (a) { e.preventDefault(); location.href = a.getAttribute("href"); } }
    });
    $$(".chip[data-q]").forEach(function (c) { c.addEventListener("click", function () { input.value = c.dataset.q; run(); input.focus(); }); });
  }

  /* ---------- установка / офлайн ---------- */
  $$("[data-toggle]").forEach(function (b) {
    b.addEventListener("click", function () { var t = document.getElementById(b.dataset.toggle); if (t) t.hidden = !t.hidden; });
  });
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    navigator.serviceWorker.register("sw.js").then(function () {
      var s = $("#offstat"); if (s) navigator.serviceWorker.ready.then(function () { s.textContent = "✓ Страницы сохранены на этом устройстве: справочник откроется без интернета."; });
    }).catch(function () {});
  }
  bindChecks(); bindToc();
})();
