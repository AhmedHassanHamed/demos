/* دار — سكربت مشترك */
(function () {
  "use strict";

  var DATA = window.DAR || { units: [], project: {} };
  var UNITS = DATA.units;
  var KEY = "dar_demo_bookings_v1";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- أدوات ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function fmtPrice(n) { return Number(n).toLocaleString("en-US") + " ر.س"; }
  function fmtArea(n) { return n + " م²"; }
  function statusText(s) { return s === "available" ? "متاحة" : s === "reserved" ? "محجوزة" : "مبيعة"; }
  function unitById(id) { for (var i = 0; i < UNITS.length; i++) { if (UNITS[i].id === id) return UNITS[i]; } return null; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]; }); }

  var ICO = {
    area: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6"/></svg>',
    bed: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18v-7h18v7M3 18h18M6 11V8h5v3M13 11V8h5v3"/></svg>',
    bath: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-3zM7 12V6a2 2 0 0 1 3.6-1.2"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>',
    wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.7A7.9 7.9 0 0 1 8.3 18.6L4 20l1.5-4.1A7.9 7.9 0 1 1 20 11.7z"/><path d="M9.2 9.1c.4 2 2 3.6 4 4l1-1.1 1.8.8"/></svg>'
  };

  /* ---------- كروت الوحدات ---------- */
  function cardHTML(u) {
    var reserved = u.status !== "available";
    return '' +
      '<article class="unit-card reveal' + (reserved ? ' is-reserved' : '') + '">' +
        '<a class="unit-media" href="unit.html?id=' + u.id + '" aria-label="تفاصيل ' + esc(u.type) + ' ' + esc(u.code) + '">' +
          '<img src="' + u.img + '" alt="' + esc(u.type + " في " + u.district) + '" loading="lazy">' +
          '<span class="badge ' + (reserved ? 'badge-res' : 'badge-ok') + '">' + statusText(u.status) + '</span>' +
          '<span class="unit-code">' + esc(u.code) + '</span>' +
        '</a>' +
        '<div class="unit-body">' +
          '<div class="unit-top">' +
            '<h3><a href="unit.html?id=' + u.id + '">' + esc(u.type) + ' — ' + esc(u.district) + '</a></h3>' +
            '<p class="unit-price">' + fmtPrice(u.price) + '</p>' +
          '</div>' +
          '<ul class="unit-specs">' +
            '<li>' + ICO.area + '<span>' + fmtArea(u.area) + '</span></li>' +
            '<li>' + ICO.bed + '<span>' + u.rooms + ' غرف</span></li>' +
            '<li>' + ICO.bath + '<span>' + u.baths + ' حمام</span></li>' +
            '<li>' + ICO.pin + '<span>' + esc(u.district) + '</span></li>' +
          '</ul>' +
          '<div class="unit-foot">' +
            '<a class="link-arrow" href="unit.html?id=' + u.id + '">التفاصيل والمعاينة</a>' +
            '<span class="unit-plot">رقم القطعة ' + esc(u.plot) + '</span>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  /* ---------- الصفحة الرئيسية: وحدات مختارة ---------- */
  var featured = $("#featuredUnits");
  if (featured) {
    var picks = UNITS.filter(function (u) { return u.status === "available"; }).slice(0, 3);
    featured.innerHTML = picks.map(cardHTML).join("");
  }

  /* ---------- صفحة الوحدات: الفلاتر ---------- */
  var grid = $("#unitsGrid");
  if (grid) {
    var state = { district: "", type: "", rooms: "", area: "", price: "", only: true, sort: "price-asc" };

    function match(u) {
      if (state.only && u.status !== "available") return false;
      if (state.district && u.district !== state.district) return false;
      if (state.type && u.type !== state.type) return false;
      if (state.rooms === "5" ? u.rooms < 5 : (state.rooms && u.rooms !== Number(state.rooms))) return false;
      if (state.area) {
        var a = state.area.split("-").map(Number);
        if (u.area < a[0] || u.area > a[1]) return false;
      }
      if (state.price) {
        var p = state.price.split("-").map(Number);
        if (u.price < p[0] || u.price > p[1]) return false;
      }
      return true;
    }

    function render() {
      var list = UNITS.filter(match);
      if (state.sort === "price-asc") list.sort(function (a, b) { return a.price - b.price; });
      if (state.sort === "price-desc") list.sort(function (a, b) { return b.price - a.price; });
      if (state.sort === "area-desc") list.sort(function (a, b) { return b.area - a.area; });
      grid.innerHTML = list.length
        ? list.map(cardHTML).join("")
        : '<div class="empty"><b>لا توجد وحدات مطابقة</b><p>جرّب توسيع نطاق المساحة أو السعر.</p><button class="btn btn-ghost" type="button" id="resetFilters">إعادة ضبط الفلاتر</button></div>';
      var count = $("#resultCount");
      if (count) count.textContent = list.length + " وحدة";
      var reset = $("#resetFilters");
      if (reset) reset.addEventListener("click", function () { resetFilters(); });
      observeReveals();
    }

    function resetFilters() {
      state = { district: "", type: "", rooms: "", area: "", price: "", only: true, sort: "price-asc" };
      $$("[data-filter]").forEach(function (el) { el.value = ""; });
      $$("[data-rooms]").forEach(function (el) { el.classList.toggle("is-on", el.dataset.rooms === ""); });
      var only = $("#onlyAvailable"); if (only) only.checked = true;
      var sort = $("#sortSel"); if (sort) sort.value = "price-asc";
      render();
    }

    $$("[data-filter]").forEach(function (el) {
      el.addEventListener("change", function () { state[el.dataset.filter] = el.value; render(); });
    });
    $$("[data-rooms]").forEach(function (el) {
      el.addEventListener("click", function () {
        state.rooms = el.dataset.rooms;
        $$("[data-rooms]").forEach(function (b) { b.classList.toggle("is-on", b === el); });
        render();
      });
    });
    var only = $("#onlyAvailable");
    if (only) only.addEventListener("change", function () { state.only = only.checked; render(); });
    var sortSel = $("#sortSel");
    if (sortSel) sortSel.addEventListener("change", function () { state.sort = sortSel.value; render(); });
    var clear = $("#clearFilters");
    if (clear) clear.addEventListener("click", resetFilters);

    render();
  }

  /* ---------- صفحة تفاصيل الوحدة ---------- */
  var detail = $("#unitDetail");
  if (detail) {
    var id = new URLSearchParams(location.search).get("id");
    var u = unitById(id) || UNITS[0];
    document.title = u.type + " " + u.code + " — " + u.district + " | دار";
    var reserved = u.status !== "available";
    var mapSrc = "https://www.openstreetmap.org/export/embed.html?bbox=" +
      (u.lng - 0.012) + "," + (u.lat - 0.008) + "," + (u.lng + 0.012) + "," + (u.lat + 0.008) +
      "&layer=mapnik&marker=" + u.lat + "," + u.lng;

    detail.innerHTML = '' +
      '<div class="wrap detail-grid">' +
        '<div class="detail-main">' +
          '<nav class="crumbs"><a href="index.html">الرئيسية</a><span>/</span><a href="units.html">الوحدات</a><span>/</span><b>' + esc(u.code) + '</b></nav>' +
          '<div class="gallery">' +
            '<figure class="gallery-main"><img id="galleryMain" src="' + u.gallery[0] + '" alt="' + esc(u.type + " في " + u.district) + '"></figure>' +
            '<div class="gallery-thumbs">' + u.gallery.map(function (src, i) {
              return '<button type="button" class="thumb' + (i === 0 ? ' is-on' : '') + '" data-src="' + src + '" aria-label="صورة ' + (i + 1) + '"><img src="' + src + '" alt=""></button>';
            }).join("") + '</div>' +
          '</div>' +
          '<div class="detail-head">' +
            '<div>' +
              '<span class="badge ' + (reserved ? 'badge-res' : 'badge-ok') + '">' + statusText(u.status) + '</span>' +
              '<h1>' + esc(u.type) + ' في ' + esc(u.district) + '</h1>' +
              '<p class="detail-sub">' + esc(u.summary) + '</p>' +
            '</div>' +
          '</div>' +
          '<section class="detail-block">' +
            '<h2>المواصفات</h2>' +
            '<table class="spec-table">' +
              '<tr><th>المساحة</th><td>' + fmtArea(u.area) + '</td><th>عدد الغرف</th><td>' + u.rooms + ' غرف</td></tr>' +
              '<tr><th>الحمامات</th><td>' + u.baths + '</td><th>الدور</th><td>' + esc(u.floor) + '</td></tr>' +
              '<tr><th>النوع</th><td>' + esc(u.type) + '</td><th>الحي</th><td>' + esc(u.district) + '</td></tr>' +
              '<tr><th>رقم الوحدة</th><td>' + esc(u.code) + '</td><th>رقم القطعة</th><td>' + esc(u.plot) + '</td></tr>' +
              '<tr><th>التسليم</th><td>' + esc(u.delivery) + '</td><th>السعر</th><td>' + fmtPrice(u.price) + '</td></tr>' +
            '</table>' +
          '</section>' +
          '<section class="detail-block">' +
            '<h2>ما يميّز الوحدة</h2>' +
            '<ul class="ticks ticks-cols">' + u.features.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join("") + '</ul>' +
          '</section>' +
          '<section class="detail-block">' +
            '<h2>الموقع</h2>' +
            '<p class="detail-note">' + esc(u.district) + '، الرياض — الموقع تقريبي على الخريطة.</p>' +
            '<div class="map-wrap"><iframe title="خريطة موقع الوحدة" src="' + mapSrc + '" loading="lazy"></iframe></div>' +
          '</section>' +
        '</div>' +
        '<aside class="detail-side">' +
          '<div class="book-card">' +
            '<p class="book-price">' + fmtPrice(u.price) + '</p>' +
            '<p class="book-meta">' + fmtArea(u.area) + ' · ' + u.rooms + ' غرف · ' + esc(u.district) + '</p>' +
            (reserved
              ? '<p class="book-state">هذه الوحدة محجوزة حاليًا — تقدر تسأل عن بديل قريب.</p>' +
                '<a class="btn btn-ghost btn-block" href="units.html">شوف وحدات متاحة</a>'
              : '<button class="btn btn-gold btn-block" type="button" data-book="' + u.id + '">احجز معاينة</button>' +
                '<a class="btn btn-wa btn-block" href="https://wa.me/' + DATA.project.whatsapp + '?text=' + encodeURIComponent("استفسار عن " + u.type + " " + u.code + " في " + u.district) + '" target="_blank" rel="noopener">' + ICO.wa + 'استفسار واتساب</a>') +
            '<ul class="book-list">' +
              '<li>معاينة مع مسؤول المشروع</li>' +
              '<li>تأكيد الموعد قبل الزيارة</li>' +
              '<li>بدون أي رسوم على المعاينة</li>' +
            '</ul>' +
          '</div>' +
        '</aside>' +
      '</div>';

    $$(".thumb").forEach(function (btn) {
      btn.addEventListener("click", function () {
        $("#galleryMain").src = btn.dataset.src;
        $$(".thumb").forEach(function (b) { b.classList.toggle("is-on", b === btn); });
      });
    });
  }

  /* ---------- حجز المعاينة ---------- */
  var modal = document.createElement("div");
  modal.className = "modal";
  modal.id = "bookModal";
  modal.setAttribute("hidden", "");
  modal.innerHTML = '' +
    '<div class="modal-back" data-close></div>' +
    '<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="bookTitle">' +
      '<button class="modal-x" type="button" data-close aria-label="إغلاق">×</button>' +
      '<h3 id="bookTitle">احجز معاينة</h3>' +
      '<p class="modal-sub">اختر الوحدة والوقت المناسب، وبنأكد لك الموعد.</p>' +
      '<form id="bookForm" novalidate>' +
        '<div class="field"><label for="bName">الاسم</label><input id="bName" name="name" autocomplete="name" required></div>' +
        '<div class="field"><label for="bPhone">رقم الجوال</label><input id="bPhone" name="phone" inputmode="tel" placeholder="05XXXXXXXX" autocomplete="tel" required></div>' +
        '<div class="field"><label for="bUnit">الوحدة</label><select id="bUnit" name="unit"></select></div>' +
        '<div class="field-row">' +
          '<div class="field"><label for="bDate">التاريخ</label><input id="bDate" type="date" name="date" required></div>' +
          '<div class="field"><label for="bTime">الوقت</label><select id="bTime" name="time"></select></div>' +
        '</div>' +
        '<div class="field"><label for="bNote">ملاحظة (اختياري)</label><textarea id="bNote" name="note" rows="2"></textarea></div>' +
        '<p class="form-err" id="formErr" role="alert"></p>' +
        '<button class="btn btn-gold btn-block" type="submit">تأكيد طلب المعاينة</button>' +
        '<p class="form-hint">في النسخة التجريبية تُحفظ البيانات على جهازك فقط.</p>' +
      '</form>' +
      '<div class="book-ok" id="bookOk" hidden>' +
        '<div class="ok-mark" aria-hidden="true">✓</div>' +
        '<h4>تم تسجيل طلب المعاينة</h4>' +
        '<p class="ok-ref">رقم الطلب <b id="okRef"></b></p>' +
        '<p class="ok-sum" id="okSum"></p>' +
        '<div class="ok-actions">' +
          '<a class="btn btn-ink" href="bookings.html">لوحة الحجوزات</a>' +
          '<button class="btn btn-ghost" type="button" data-close>إغلاق</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  document.body.appendChild(modal);

  var form = $("#bookForm");
  var unitSel = $("#bUnit");
  var timeSel = $("#bTime");
  var dateInput = $("#bDate");

  if (unitSel) {
    unitSel.innerHTML = UNITS.map(function (u) {
      return '<option value="' + u.id + '"' + (u.status !== "available" ? " disabled" : "") + '>' + esc(u.type + " " + u.code + " — " + u.district + " — " + fmtArea(u.area)) + (u.status !== "available" ? " (محجوزة)" : "") + '</option>';
    }).join("");
  }
  if (timeSel) {
    timeSel.innerHTML = (DATA.project.visitTimes || []).map(function (t) { return '<option>' + t + '</option>'; }).join("");
  }
  if (dateInput) {
    var today = new Date();
    var iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    dateInput.min = iso;
    dateInput.value = iso;
  }

  function openModal(unitId) {
    modal.removeAttribute("hidden");
    document.body.classList.add("no-scroll");
    $("#bookForm").hidden = false;
    $("#bookOk").hidden = true;
    $("#formErr").textContent = "";
    if (unitId && unitSel) unitSel.value = unitId;
    if (dateInput && !dateInput.value) dateInput.value = dateInput.min;
    setTimeout(function () { $("#bName").focus(); }, 60);
  }
  function closeModal() {
    modal.setAttribute("hidden", "");
    document.body.classList.remove("no-scroll");
  }

  document.addEventListener("click", function (e) {
    var trigger = e.target.closest("[data-book]");
    if (trigger) { e.preventDefault(); openModal(trigger.getAttribute("data-book") || ""); return; }
    if (e.target.closest("[data-close]")) { e.preventDefault(); closeModal(); }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });

  function getBookings() {
    try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (err) { return []; }
  }
  function saveBookings(list) { localStorage.setItem(KEY, JSON.stringify(list)); }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = $("#bName").value.trim();
      var phone = $("#bPhone").value.replace(/[\s-]/g, "");
      var err = $("#formErr");
      if (name.length < 3) { err.textContent = "اكتب الاسم كامل."; return; }
      if (!/^(\+?966|0)?5\d{8}$/.test(phone)) { err.textContent = "رقم الجوال غير صحيح — مثال: 0551234567"; return; }
      err.textContent = "";
      var u = unitById(unitSel.value);
      var ref = "DR-" + String(Math.floor(1000 + Math.random() * 9000));
      var rec = {
        ref: ref, name: name, phone: phone, unitId: u.id,
        unit: u.type + " " + u.code + " — " + u.district,
        date: $("#bDate").value, time: $("#bTime").value,
        note: $("#bNote").value.trim(), created: new Date().toISOString()
      };
      var list = getBookings();
      list.unshift(rec);
      saveBookings(list);
      $("#okRef").textContent = ref;
      $("#okSum").textContent = rec.unit + " · " + rec.date + " · " + rec.time;
      $("#bookForm").hidden = true;
      $("#bookOk").hidden = false;
      form.reset();
    });
  }

  /* ---------- لوحة الحجوزات ---------- */
  var bList = $("#bookingsList");
  if (bList) {
    function renderBookings() {
      var list = getBookings();
      $("#bCount").textContent = list.length;
      if (!list.length) {
        bList.innerHTML = '<div class="empty"><b>لا توجد حجوزات بعد</b><p>أي طلب معاينة من الموقع هيظهر هنا على طول.</p><a class="btn btn-ghost" href="units.html">تصفّح الوحدات</a></div>';
        return;
      }
      bList.innerHTML = list.map(function (r) {
        return '<article class="booking-row">' +
          '<div class="bk-main"><b>' + esc(r.name) + '</b><span class="bk-ref">' + esc(r.ref) + '</span></div>' +
          '<div class="bk-cell"><i>الوحدة</i><span>' + esc(r.unit) + '</span></div>' +
          '<div class="bk-cell"><i>الموعد</i><span>' + esc(r.date) + ' — ' + esc(r.time) + '</span></div>' +
          '<div class="bk-cell"><i>الجوال</i><a href="tel:' + esc(r.phone) + '">' + esc(r.phone) + '</a></div>' +
          (r.note ? '<div class="bk-cell bk-note"><i>ملاحظة</i><span>' + esc(r.note) + '</span></div>' : '') +
          '<button class="bk-del" type="button" data-del="' + esc(r.ref) + '" aria-label="حذف الحجز">حذف</button>' +
        '</article>';
      }).join("");
    }
    renderBookings();
    bList.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-del]");
      if (!btn) return;
      saveBookings(getBookings().filter(function (r) { return r.ref !== btn.dataset.del; }));
      renderBookings();
    });
    var clearAll = $("#clearBookings");
    if (clearAll) clearAll.addEventListener("click", function () {
      if (confirm("مسح كل الحجوزات؟")) { saveBookings([]); renderBookings(); }
    });
    var exp = $("#exportBookings");
    if (exp) exp.addEventListener("click", function () {
      var rows = [["رقم الطلب", "الاسم", "الجوال", "الوحدة", "التاريخ", "الوقت", "ملاحظة"]];
      getBookings().forEach(function (r) { rows.push([r.ref, r.name, r.phone, r.unit, r.date, r.time, r.note || ""]); });
      var csv = "\ufeff" + rows.map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(","); }).join("\n");
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      a.download = "dar-bookings.csv";
      a.click();
      URL.revokeObjectURL(a.href);
    });
  }

  /* ---------- الهيدر والقائمة ---------- */
  var head = $("#siteHead");
  var toggle = $("#navToggle");
  if (head) {
    var onScroll = function () { head.classList.toggle("is-stuck", window.scrollY > 40); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }
  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("#nav a").forEach(function (a) { a.addEventListener("click", function () { document.body.classList.remove("nav-open"); }); });
  }

  /* ---------- حركات الظهور ---------- */
  var io = null;
  function observeReveals() {
    if (reduce) { $$(".reveal").forEach(function (el) { el.classList.add("in"); }); return; }
    if (!("IntersectionObserver" in window)) { $$(".reveal").forEach(function (el) { el.classList.add("in"); }); return; }
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    }
    $$(".reveal:not(.in)").forEach(function (el) { io.observe(el); });
  }
  observeReveals();
  setTimeout(function () {
    $$(".reveal:not(.in)").forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("in");
    });
  }, 900);

  /* ---------- عدّاد الأرقام ---------- */
  var counters = $$("[data-count]");
  if (counters.length && !reduce) {
    var cIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, target = Number(el.dataset.count), start = performance.now(), dur = 1100;
        function tick(now) {
          var p = Math.min((now - start) / dur, 1);
          el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        cIo.unobserve(el);
      });
    }, { threshold: 0.5 });
    counters.forEach(function (c) { cIo.observe(c); });
  }

  var year = $("#year"); if (year) year.textContent = new Date().getFullYear();
})();
