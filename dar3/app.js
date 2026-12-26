/* دار — متجر الوحدات السكنية: منطق المتجر والسلة والطلبات ولوحة التحكم */
(function () {
  "use strict";

  var BASE = window.DAR || { units: [], project: {} };
  var PROJECT = BASE.project || {};
  var KEY_UNITS = "dar_units_v1";
  var KEY_CART = "dar_cart_v1";
  var KEY_ORDERS = "dar_orders_v1";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function money(n) { return Number(n).toLocaleString("en-US") + " ر.س"; }
  function area(n) { return n + " م²"; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]; }); }
  function read(k, fb) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? fb : v; } catch (e) { return fb; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  function getUnits() { var l = read(KEY_UNITS, null); return (l && l.length ? l : BASE.units).slice(); }
  function saveUnits(list) { write(KEY_UNITS, list); }
  function unitById(id) { var u = getUnits().filter(function (x) { return x.id === id; }); return u.length ? u[0] : null; }
  function statusText(s) { return s === "available" ? "متاح" : s === "reserved" ? "محجوز" : "مباع"; }

  /* ---------- السلة ---------- */
  function getCart() { return read(KEY_CART, []); }
  function saveCart(ids) { write(KEY_CART, ids); paintCart(); }
  function addToCart(id) {
    var c = getCart();
    if (c.indexOf(id) === -1) c.push(id);
    saveCart(c);
    toast("تمت إضافة الوحدة إلى السلة");
  }
  function removeFromCart(id) { saveCart(getCart().filter(function (x) { return x !== id; })); }
  function cartUnits() { return getCart().map(unitById).filter(Boolean); }
  function cartTotal() { return cartUnits().reduce(function (s, u) { return s + Number(u.price || 0); }, 0); }
  function paintCart() {
    var n = getCart().length;
    $$("[data-cart-count]").forEach(function (el) { el.textContent = n; el.classList.toggle("is-empty", n === 0); });
  }

  function toast(msg) {
    var t = $("#toast");
    if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add("is-on");
    clearTimeout(t._tm);
    t._tm = setTimeout(function () { t.classList.remove("is-on"); }, 2200);
  }

  var ICO = {
    area: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6"/></svg>',
    bed: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18v-7h18v7M3 18h18M6 11V8h5v3M13 11V8h5v3"/></svg>',
    bath: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-3zM7 12V6a2 2 0 0 1 3.6-1.2"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>',
    wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.7A7.9 7.9 0 0 1 8.3 18.6L4 20l1.5-4.1A7.9 7.9 0 1 1 20 11.7z"/><path d="M9.2 9.1c.4 2 2 3.6 4 4l1-1.1 1.8.8"/></svg>',
    cart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h2l2 10h10l2-7H7"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/></svg>'
  };

  /* ---------- كارت الوحدة ---------- */
  function cardHTML(u) {
    var off = u.status !== "available";
    var inCart = getCart().indexOf(u.id) !== -1;
    return '' +
      '<article class="unit-card reveal' + (off ? ' is-reserved' : '') + '">' +
        '<a class="unit-media" href="unit.html?id=' + u.id + '">' +
          '<img src="' + u.img + '" alt="' + esc(u.type + " في " + u.district) + '" loading="lazy">' +
          '<span class="badge ' + (off ? 'badge-res' : 'badge-ok') + '">' + statusText(u.status) + '</span>' +
          '<span class="unit-code">' + esc(u.code) + '</span>' +
        '</a>' +
        '<div class="unit-body">' +
          '<div class="unit-top"><h3><a href="unit.html?id=' + u.id + '">' + esc(u.type) + ' — ' + esc(u.district) + '</a></h3>' +
            '<p class="unit-price">' + money(u.price) + '</p></div>' +
          '<ul class="unit-specs">' +
            '<li>' + ICO.area + '<span>' + area(u.area) + '</span></li>' +
            '<li>' + ICO.bed + '<span>' + u.rooms + ' غرف</span></li>' +
            '<li>' + ICO.bath + '<span>' + u.baths + ' حمام</span></li>' +
            '<li>' + ICO.pin + '<span>' + esc(u.district) + '</span></li>' +
          '</ul>' +
          '<div class="unit-foot">' +
            (off
              ? '<span class="sold-note">غير متاح للحجز حاليًا</span>'
              : (inCart
                  ? '<a class="btn btn-ink btn-sm" href="cart.html">في السلة — أكمل</a>'
                  : '<button class="btn btn-gold btn-sm" type="button" data-add="' + u.id + '">أضف إلى السلة</button>')) +
            '<a class="link-arrow" href="unit.html?id=' + u.id + '">التفاصيل</a>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function paintCards(container, list) {
    container.innerHTML = list.length ? list.map(cardHTML).join("") :
      '<div class="empty"><b>لا توجد وحدات مطابقة</b><p>جرّب توسيع نطاق المساحة أو السعر.</p></div>';
    observeReveals();
  }

  /* ---------- الرئيسية ---------- */
  var featured = $("#featuredUnits");
  if (featured) {
    paintCards(featured, getUnits().filter(function (u) { return u.status === "available"; }).slice(0, 3));
  }

  /* ---------- صفحة الوحدات ---------- */
  var grid = $("#unitsGrid");
  if (grid) {
    var state = { q: "", district: "", type: "", rooms: "", area: "", price: "", only: true, sort: "price-asc" };
    function match(u) {
      if (state.only && u.status !== "available") return false;
      if (state.district && u.district !== state.district) return false;
      if (state.type && u.type !== state.type) return false;
      if (state.rooms === "5" ? u.rooms < 5 : (state.rooms && u.rooms !== Number(state.rooms))) return false;
      if (state.area) { var a = state.area.split("-").map(Number); if (u.area < a[0] || u.area > a[1]) return false; }
      if (state.price) { var p = state.price.split("-").map(Number); if (u.price < p[0] || u.price > p[1]) return false; }
      if (state.q) {
        var hay = (u.type + " " + u.code + " " + u.district + " " + u.plot + " " + u.summary).toLowerCase();
        if (hay.indexOf(state.q.toLowerCase()) === -1) return false;
      }
      return true;
    }
    function render() {
      var list = getUnits().filter(match);
      if (state.sort === "price-asc") list.sort(function (a, b) { return a.price - b.price; });
      if (state.sort === "price-desc") list.sort(function (a, b) { return b.price - a.price; });
      if (state.sort === "area-desc") list.sort(function (a, b) { return b.area - a.area; });
      paintCards(grid, list);
      var c = $("#resultCount"); if (c) c.textContent = list.length + " وحدة";
    }
    function resetAll() {
      state = { q: "", district: "", type: "", rooms: "", area: "", price: "", only: true, sort: "price-asc" };
      $$("[data-filter]").forEach(function (el) { el.value = ""; });
      $$("[data-rooms]").forEach(function (el) { el.classList.toggle("is-on", el.dataset.rooms === ""); });
      var o = $("#onlyAvailable"); if (o) o.checked = true;
      var s = $("#sortSel"); if (s) s.value = "price-asc";
      var q = $("#searchInput"); if (q) q.value = "";
      render();
    }
    $$("[data-filter]").forEach(function (el) { el.addEventListener("change", function () { state[el.dataset.filter] = el.value; render(); }); });
    $$("[data-rooms]").forEach(function (el) {
      el.addEventListener("click", function () {
        state.rooms = el.dataset.rooms;
        $$("[data-rooms]").forEach(function (b) { b.classList.toggle("is-on", b === el); });
        render();
      });
    });
    var only = $("#onlyAvailable"); if (only) only.addEventListener("change", function () { state.only = only.checked; render(); });
    var sortSel = $("#sortSel"); if (sortSel) sortSel.addEventListener("change", function () { state.sort = sortSel.value; render(); });
    var clear = $("#clearFilters"); if (clear) clear.addEventListener("click", resetAll);
    var search = $("#searchInput");
    if (search) search.addEventListener("input", function () { state.q = search.value.trim(); render(); });
    render();
  }

  /* ---------- صفحة الوحدة ---------- */
  var detail = $("#unitDetail");
  if (detail) {
    var uid = new URLSearchParams(location.search).get("id");
    var u = unitById(uid) || getUnits()[0];
    if (!u) { detail.innerHTML = '<div class="wrap" style="padding:140px 20px"><h1>الوحدة غير موجودة</h1><a class="btn btn-gold" href="units.html">كل الوحدات</a></div>'; }
    else {
      document.title = u.type + " " + u.code + " — " + u.district + " — دار";
      var off = u.status !== "available";
      var mapSrc = "https://www.openstreetmap.org/export/embed.html?bbox=" + (u.lng - 0.012) + "," + (u.lat - 0.008) + "," + (u.lng + 0.012) + "," + (u.lat + 0.008) + "&layer=mapnik&marker=" + u.lat + "," + u.lng;
      detail.innerHTML = '' +
        '<div class="wrap detail-grid">' +
          '<div class="detail-main">' +
            '<nav class="crumbs"><a href="index.html">الرئيسية</a><span>/</span><a href="units.html">الوحدات</a><span>/</span><b>' + esc(u.code) + '</b></nav>' +
            '<div class="gallery"><figure class="gallery-main"><img id="galleryMain" src="' + u.gallery[0] + '" alt="' + esc(u.type + " في " + u.district) + '"></figure>' +
              '<div class="gallery-thumbs">' + u.gallery.map(function (s, i) {
                return '<button type="button" class="thumb' + (i === 0 ? " is-on" : "") + '" data-src="' + s + '"><img src="' + s + '" alt=""></button>';
              }).join("") + '</div></div>' +
            '<div class="detail-head"><div><span class="badge ' + (off ? "badge-res" : "badge-ok") + '">' + statusText(u.status) + '</span>' +
              '<h1>' + esc(u.type) + ' في ' + esc(u.district) + '</h1><p class="detail-sub">' + esc(u.summary) + '</p></div></div>' +
            '<section class="detail-block"><h2>المواصفات</h2><table class="spec-table">' +
              '<tr><th>المساحة</th><td>' + area(u.area) + '</td><th>عدد الغرف</th><td>' + u.rooms + ' غرف</td></tr>' +
              '<tr><th>الحمامات</th><td>' + u.baths + '</td><th>الدور</th><td>' + esc(u.floor) + '</td></tr>' +
              '<tr><th>النوع</th><td>' + esc(u.type) + '</td><th>الحي</th><td>' + esc(u.district) + '</td></tr>' +
              '<tr><th>رقم الوحدة</th><td>' + esc(u.code) + '</td><th>رقم القطعة</th><td>' + esc(u.plot) + '</td></tr>' +
              '<tr><th>التسليم</th><td>' + esc(u.delivery) + '</td><th>السعر</th><td>' + money(u.price) + '</td></tr>' +
            '</table></section>' +
            '<section class="detail-block"><h2>ما يميّز الوحدة</h2><ul class="ticks ticks-cols">' +
              (u.features || []).map(function (f) { return '<li>' + esc(f) + '</li>'; }).join("") + '</ul></section>' +
            '<section class="detail-block"><h2>الموقع</h2><p class="detail-note">' + esc(u.district) + '، الرياض — الموقع تقريبي على الخريطة.</p>' +
              '<div class="map-wrap"><iframe title="خريطة الموقع" src="' + mapSrc + '" loading="lazy"></iframe></div></section>' +
          '</div>' +
          '<aside class="detail-side"><div class="book-card">' +
            '<p class="book-price">' + money(u.price) + '</p>' +
            '<p class="book-meta">' + area(u.area) + ' · ' + u.rooms + ' غرف · ' + esc(u.district) + '</p>' +
            (off
              ? '<p class="book-state">هذه الوحدة محجوزة حاليًا — تقدر تسأل عن بديل قريب.</p><a class="btn btn-ghost btn-block" href="units.html">شوف وحدات متاحة</a>'
              : '<button class="btn btn-gold btn-block" type="button" data-add="' + u.id + '">أضف إلى السلة</button>' +
                '<a class="btn btn-ink btn-block" href="cart.html">إتمام الحجز</a>' +
                '<a class="btn btn-wa btn-block" href="https://wa.me/' + PROJECT.whatsapp + '?text=' + encodeURIComponent("استفسار عن " + u.type + " " + u.code + " في " + u.district) + '" target="_blank" rel="noopener">' + ICO.wa + 'استفسار واتساب</a>') +
            '<ul class="book-list"><li>معاينة مع مسؤول المشروع</li><li>تأكيد الموعد قبل الزيارة</li><li>بدون أي رسوم على المعاينة</li></ul>' +
          '</div></aside>' +
        '</div>';
      $$(".thumb").forEach(function (b) {
        b.addEventListener("click", function () {
          $("#galleryMain").src = b.dataset.src;
          $$(".thumb").forEach(function (x) { x.classList.toggle("is-on", x === b); });
        });
      });
    }
  }

  /* ---------- السلة وإتمام الطلب ---------- */
  var cartBox = $("#cartItems");
  if (cartBox) {
    var checkoutStep = 1;
    function renderCart() {
      var items = cartUnits();
      if (!items.length) {
        cartBox.innerHTML = '<div class="empty"><b>السلة فاضية</b><p>أضف وحدة من صفحة الوحدات وكمّل حجزك من هنا.</p><a class="btn btn-gold" href="units.html">تصفّح الوحدات</a></div>';
        var form = $("#checkoutForm"); if (form) form.closest(".checkout").classList.add("is-hidden");
        var sum = $("#cartSummary"); if (sum) sum.classList.add("is-hidden");
        return;
      }
      cartBox.innerHTML = items.map(function (u) {
        return '<article class="cart-row">' +
          '<a class="cart-thumb" href="unit.html?id=' + u.id + '"><img src="' + u.img + '" alt=""></a>' +
          '<div class="cart-info"><b>' + esc(u.type) + ' ' + esc(u.code) + '</b><span>' + esc(u.district) + ' · ' + area(u.area) + ' · ' + u.rooms + ' غرف</span></div>' +
          '<div class="cart-price">' + money(u.price) + '</div>' +
          '<button class="cart-del" type="button" data-remove="' + u.id + '">إزالة</button>' +
        '</article>';
      }).join("");
      var total = cartTotal();
      var tEl = $("#cartTotal"); if (tEl) tEl.textContent = money(total);
      var cEl = $("#cartCountLine"); if (cEl) cEl.textContent = items.length + " وحدة";
      var dEl = $("#depositNote");
      if (dEl) dEl.textContent = "العربون الاختياري: " + money(Math.round(total * 0.05));
    }
    renderCart();
    cartBox.addEventListener("click", function (e) {
      var b = e.target.closest("[data-remove]");
      if (b) { removeFromCart(b.dataset.remove); renderCart(); }
    });

    var form = $("#checkoutForm");
    if (form) {
      var dateEl = $("#cDate");
      var today = new Date();
      var iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
      if (dateEl) { dateEl.min = iso; dateEl.value = iso; }
      var timeEl = $("#cTime");
      if (timeEl) timeEl.innerHTML = (PROJECT.visitTimes || []).map(function (t) { return "<option>" + t + "</option>"; }).join("");

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var err = $("#checkoutErr");
        var name = $("#cName").value.trim();
        var phone = $("#cPhone").value.replace(/[\s-]/g, "");
        if (!cartUnits().length) { err.textContent = "السلة فاضية."; return; }
        if (name.length < 3) { err.textContent = "اكتب الاسم كامل."; return; }
        if (!/^(\+?966|0)?5\d{8}$/.test(phone)) { err.textContent = "رقم الجوال غير صحيح — مثال: 0551234567"; return; }
        err.textContent = "";
        var items = cartUnits();
        var ref = "DR-" + String(Math.floor(1000 + Math.random() * 9000));
        var order = {
          ref: ref, name: name, phone: phone,
          contact: $("#cContact").value,
          date: $("#cDate").value, time: $("#cTime").value,
          note: $("#cNote").value.trim(),
          deposit: $("#cDeposit").checked ? "5%" : "none",
          units: items.map(function (u) { return { id: u.id, code: u.code, type: u.type, district: u.district, price: u.price }; }),
          total: items.reduce(function (s, u) { return s + Number(u.price); }, 0),
          status: "new", created: new Date().toISOString()
        };
        var orders = read(KEY_ORDERS, []); orders.unshift(order); write(KEY_ORDERS, orders);
        saveCart([]);
        $("#checkoutForm").closest(".checkout").classList.add("is-hidden");
        var ok = $("#orderOk");
        ok.hidden = false;
        $("#okRef").textContent = ref;
        $("#okSum").textContent = items.map(function (u) { return u.type + " " + u.code; }).join(" · ") + " — " + money(order.total);
        var msg = "طلب حجز مبدئي\nرقم الطلب: " + ref + "\nالاسم: " + name +
          "\nالوحدات: " + items.map(function (u) { return u.type + " " + u.code + " (" + u.district + ")"; }).join(" / ") +
          "\nالإجمالي: " + money(order.total) +
          "\nالموعد المفضل: " + order.date + " — " + order.time +
          (order.deposit === "5%" ? "\nعربون اختياري: 5%" : "") +
          (order.note ? "\nملاحظة: " + order.note : "");
        $("#okWa").href = "https://wa.me/" + PROJECT.whatsapp + "?text=" + encodeURIComponent(msg);
        window.scrollTo({ top: ok.getBoundingClientRect().top + window.scrollY - 100, behavior: reduce ? "auto" : "smooth" });
      });
    }
  }

  /* ---------- لوحة التحكم ---------- */
  var adminUnits = $("#adminUnits");
  if (adminUnits) {
    var editingId = null;

    function renderAdminUnits() {
      var list = getUnits();
      adminUnits.innerHTML = list.map(function (u) {
        return '<tr>' +
          '<td><b>' + esc(u.code) + '</b><span class="muted">' + esc(u.type) + '</span></td>' +
          '<td>' + esc(u.district) + '</td>' +
          '<td>' + area(u.area) + '</td>' +
          '<td>' + u.rooms + '</td>' +
          '<td>' + money(u.price) + '</td>' +
          '<td><span class="pill ' + (u.status === "available" ? "pill-ok" : u.status === "reserved" ? "pill-res" : "pill-off") + '">' + statusText(u.status) + '</span></td>' +
          '<td class="row-actions">' +
            '<button class="mini" type="button" data-edit="' + u.id + '">تعديل</button>' +
            '<button class="mini" type="button" data-toggle="' + u.id + '">' + (u.status === "available" ? "حجز" : "إتاحة") + '</button>' +
            '<button class="mini mini-danger" type="button" data-del="' + u.id + '">حذف</button>' +
          '</td>' +
        '</tr>';
      }).join("");
    }
    renderAdminUnits();

    adminUnits.addEventListener("click", function (e) {
      var ed = e.target.closest("[data-edit]");
      var tg = e.target.closest("[data-toggle]");
      var dl = e.target.closest("[data-del]");
      if (ed) { openUnitForm(ed.dataset.edit); }
      if (tg) {
        var list = getUnits().map(function (u) {
          if (u.id === tg.dataset.toggle) u.status = u.status === "available" ? "reserved" : "available";
          return u;
        });
        saveUnits(list); renderAdminUnits(); toast("تم تحديث حالة الوحدة");
      }
      if (dl) {
        if (!confirm("حذف الوحدة نهائيًا؟")) return;
        saveUnits(getUnits().filter(function (u) { return u.id !== dl.dataset.del; }));
        renderAdminUnits(); toast("تم حذف الوحدة");
      }
    });

    var formWrap = $("#unitForm");
    function openUnitForm(id) {
      editingId = id || null;
      var u = id ? unitById(id) : { code: "", plot: "", type: "شقة", district: "الملقا", area: 140, rooms: 3, baths: 2, floor: "الدور الأول", price: 800000, status: "available", delivery: "جاهزة للتسليم", img: "living.jpg", gallery: ["living.jpg"], summary: "", features: [], lat: 24.793, lng: 46.612 };
      $("#uTitle").textContent = id ? "تعديل وحدة" : "إضافة وحدة";
      $("#uCode").value = u.code; $("#uPlot").value = u.plot || "";
      $("#uType").value = u.type; $("#uDistrict").value = u.district;
      $("#uArea").value = u.area; $("#uRooms").value = u.rooms; $("#uBaths").value = u.baths;
      $("#uFloor").value = u.floor; $("#uPrice").value = u.price; $("#uStatus").value = u.status;
      $("#uDelivery").value = u.delivery || ""; $("#uImg").value = u.img;
      $("#uSummary").value = u.summary || "";
      formWrap.classList.remove("is-hidden");
      formWrap.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    }
    $("#addUnit").addEventListener("click", function () { openUnitForm(null); });
    $("#uCancel").addEventListener("click", function () { formWrap.classList.add("is-hidden"); });

    $("#unitFormEl").addEventListener("submit", function (e) {
      e.preventDefault();
      var list = getUnits();
      var data = {
        code: $("#uCode").value.trim(), plot: $("#uPlot").value.trim(),
        type: $("#uType").value, district: $("#uDistrict").value,
        area: Number($("#uArea").value), rooms: Number($("#uRooms").value), baths: Number($("#uBaths").value),
        floor: $("#uFloor").value.trim(), price: Number($("#uPrice").value), status: $("#uStatus").value,
        delivery: $("#uDelivery").value.trim(), img: $("#uImg").value,
        summary: $("#uSummary").value.trim()
      };
      if (!data.code || !data.area || !data.price) { alert("رقم الوحدة والمساحة والسعر مطلوبين."); return; }
      if (editingId) {
        list = list.map(function (u) { return u.id === editingId ? Object.assign({}, u, data) : u; });
      } else {
        data.id = "u" + Date.now().toString(36);
        data.gallery = [data.img, "living.jpg", "kitchen.jpg", "bedroom.jpg"];
        data.features = data.features || ["موقف خاص", "مصعد", "قريبة من الخدمات"];
        data.lat = 24.79; data.lng = 46.62;
        list.push(data);
      }
      saveUnits(list); renderAdminUnits(); formWrap.classList.add("is-hidden"); toast(editingId ? "تم تعديل الوحدة" : "تمت إضافة الوحدة");
    });

    /* الحجوزات */
    var adminOrders = $("#adminOrders");
    function renderAdminOrders() {
      var list = read(KEY_ORDERS, []);
      $("#ordersCount").textContent = list.length;
      if (!list.length) { adminOrders.innerHTML = '<tr><td colspan="6" class="muted" style="text-align:center;padding:30px">لا توجد حجوزات بعد</td></tr>'; return; }
      adminOrders.innerHTML = list.map(function (o) {
        return '<tr>' +
          '<td><b>' + esc(o.ref) + '</b><span class="muted">' + (o.created || "").slice(0, 10) + '</span></td>' +
          '<td>' + esc(o.name) + '<span class="muted">' + esc(o.phone) + '</span></td>' +
          '<td>' + (o.units || []).map(function (u) { return esc(u.type + " " + u.code); }).join("<br>") + '</td>' +
          '<td>' + esc(o.date) + '<span class="muted">' + esc(o.time) + '</span></td>' +
          '<td>' + money(o.total) + (o.deposit === "5%" ? '<span class="muted">عربون <span dir="ltr">5%</span></span>' : '') + '</td>' +
          '<td class="row-actions"><a class="mini" href="https://wa.me/' + esc(o.phone.replace(/^0/, "966")) + '" target="_blank" rel="noopener">واتساب</a>' +
            '<button class="mini mini-danger" type="button" data-dorder="' + esc(o.ref) + '">حذف</button></td>' +
        '</tr>';
      }).join("");
    }
    renderAdminOrders();
    adminOrders.addEventListener("click", function (e) {
      var d = e.target.closest("[data-dorder]");
      if (d) {
        write(KEY_ORDERS, read(KEY_ORDERS, []).filter(function (o) { return o.ref !== d.dataset.dorder; }));
        renderAdminOrders(); toast("تم حذف الطلب");
      }
    });
    var exp = $("#exportOrders");
    if (exp) exp.addEventListener("click", function () {
      var rows = [["رقم الطلب", "الاسم", "الجوال", "الوحدات", "التاريخ", "الوقت", "الإجمالي", "العربون", "ملاحظة"]];
      read(KEY_ORDERS, []).forEach(function (o) {
        rows.push([o.ref, o.name, o.phone, (o.units || []).map(function (u) { return u.type + " " + u.code; }).join(" / "), o.date, o.time, o.total, o.deposit, o.note || ""]);
      });
      var csv = "\ufeff" + rows.map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(","); }).join("\n");
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      a.download = "dar-orders.csv"; a.click(); URL.revokeObjectURL(a.href);
    });
    var reset = $("#resetDemo");
    if (reset) reset.addEventListener("click", function () {
      if (!confirm("إرجاع الوحدات والطلبات إلى البيانات الأصلية؟")) return;
      localStorage.removeItem(KEY_UNITS); localStorage.removeItem(KEY_ORDERS); localStorage.removeItem(KEY_CART);
      renderAdminUnits(); renderAdminOrders(); paintCart(); toast("تمت إعادة الضبط");
    });

    $$("[data-tab]").forEach(function (b) {
      b.addEventListener("click", function () {
        $$("[data-tab]").forEach(function (x) { x.classList.toggle("is-on", x === b); });
        $$("[data-pane]").forEach(function (p) { p.classList.toggle("is-hidden", p.id !== b.dataset.tab); });
      });
    });
  }

  /* ---------- إضافة للسلة من أي صفحة ---------- */
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-add]");
    if (!b) return;
    e.preventDefault();
    addToCart(b.dataset.add);
    var u = unitById(b.dataset.add);
    if (u && b.classList.contains("btn-sm")) {
      b.outerHTML = '<a class="btn btn-ink btn-sm" href="cart.html">في السلة — أكمل</a>';
    }
  });

  /* ---------- الهيدر والقائمة ---------- */
  var head = $("#siteHead");
  if (head) {
    var onScroll = function () { head.classList.toggle("is-stuck", window.scrollY > 40); };
    onScroll(); window.addEventListener("scroll", onScroll, { passive: true });
  }
  var toggle = $("#navToggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("#nav a").forEach(function (a) { a.addEventListener("click", function () { document.body.classList.remove("nav-open"); }); });
  }

  /* ---------- حركات ---------- */
  var io = null;
  function observeReveals() {
    if (reduce || !("IntersectionObserver" in window)) { $$(".reveal").forEach(function (el) { el.classList.add("in"); }); return; }
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    }
    $$(".reveal:not(.in)").forEach(function (el) { io.observe(el); });
  }
  observeReveals();
  setTimeout(function () {
    $$(".reveal:not(.in)").forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("in"); });
  }, 900);

  var counters = $$("[data-count]");
  if (counters.length && !reduce && "IntersectionObserver" in window) {
    var cIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, target = Number(el.dataset.count), start = performance.now(), dur = 1100;
        function tick(now) {
          var p = Math.min((now - start) / dur, 1);
          el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + (el.dataset.suffix || "");
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick); cIo.unobserve(el);
      });
    }, { threshold: 0.5 });
    counters.forEach(function (c) { cIo.observe(c); });
  }

  paintCart();
  window.DAR_STORE = { getUnits: getUnits, saveUnits: saveUnits, cartUnits: cartUnits, money: money };
})();
