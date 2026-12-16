/* ============================================================
   نبتة — منطق الصفحة (تصنيفات + سلة + رسالة واتساب)
   البيانات كلها من data/products.js
   ============================================================ */

(function () {
  "use strict";

  var CART_KEY = "nabta_cart_v1";
  var MAX_QTY = 300;
  var CAT_IMG = {
    indoor: "img/p-monstera.webp",
    outdoor: "img/p-jasmine.webp",
    succulent: "img/p-echeveria.webp",
    pots: "img/p-pots.webp",
  };

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- الحالة ---------- */
  var cart = loadCart();
  var activeCat = "all";

  function loadCart() {
    try {
      var raw = localStorage.getItem(CART_KEY);
      var obj = raw ? JSON.parse(raw) : {};
      var clean = {};
      Object.keys(obj).forEach(function (id) {
        if (productById(id) && obj[id] > 0) clean[id] = Math.min(MAX_QTY, Math.floor(obj[id]));
      });
      return clean;
    } catch (e) { return {}; }
  }
  function saveCart() {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {}
  }
  function productById(id) {
    for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return PRODUCTS[i];
    return null;
  }
  function cartCount() {
    return Object.keys(cart).reduce(function (n, id) { return n + cart[id]; }, 0);
  }
  function money(n) { return n + " " + STORE.currency; }

  /* ---------- التصنيفات ---------- */
  function renderCats() {
    var box = $("#cats");
    box.innerHTML = CATEGORIES.map(function (c) {
      var count = PRODUCTS.filter(function (p) { return p.cat === c.id; }).length;
      return (
        '<a class="cat reveal" href="#products" data-cat="' + c.id + '">' +
          '<img src="' + (CAT_IMG[c.id] || PRODUCTS[0].img) + '" alt="' + c.name + '" loading="lazy" width="760" height="570">' +
          '<div class="cat-body"><h3>' + c.name + "</h3><span>" + count + " أنواع</span></div>" +
        "</a>"
      );
    }).join("");

    $$(".cat", box).forEach(function (a) {
      a.addEventListener("click", function () {
        setFilter(a.getAttribute("data-cat"));
      });
    });
  }

  /* ---------- الفلاتر ---------- */
  function renderFilters() {
    var items = [{ id: "all", name: "الكل" }].concat(CATEGORIES);
    $("#filters").innerHTML = items.map(function (c) {
      return '<button class="chip" role="tab" data-cat="' + c.id + '" aria-selected="' +
        (activeCat === c.id) + '">' + c.name + "</button>";
    }).join("");
    $$(".chip", $("#filters")).forEach(function (b) {
      b.addEventListener("click", function () { setFilter(b.getAttribute("data-cat")); });
    });
  }

  function setFilter(id) {
    activeCat = id;
    $$(".chip").forEach(function (b) {
      b.setAttribute("aria-selected", String(b.getAttribute("data-cat") === id));
    });
    renderGrid();
  }

  /* ---------- شبكة المنتجات ---------- */
  function renderGrid() {
    var list = PRODUCTS.filter(function (p) { return activeCat === "all" || p.cat === activeCat; });
    $("#grid").innerHTML = list.map(function (p) {
      var meta = [p.size, p.water, p.light].filter(Boolean).join(" · ");
      var priceHtml = p.price
        ? '<span class="price">' + money(p.price) + "<small>" + STORE.priceNote + "</small></span>"
        : '<span class="price">' + STORE.priceFallback + "</span>";
      return (
        '<article class="card reveal">' +
          '<div class="card-media"><img src="' + p.img + '" alt="' + p.name + '" loading="lazy" width="760" height="950">' +
            '<span class="card-tag">' + catName(p.cat) + "</span></div>" +
          '<div class="card-body">' +
            "<h3>" + p.name + "</h3>" +
            '<span class="latin">' + p.latin + "</span>" +
            '<p class="card-blurb">' + p.blurb + "</p>" +
            (meta ? '<div class="card-meta">' + meta + "</div>" : "") +
            '<div class="card-foot">' + priceHtml +
              '<button class="add" type="button" data-add="' + p.id + '" aria-label="أضف ' + p.name + ' للسلة">' +
                '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>' +
                "أضف" +
              "</button>" +
            "</div>" +
          "</div>" +
        "</article>"
      );
    }).join("");
    observeReveals();
  }

  function catName(id) {
    for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].id === id) return CATEGORIES[i].name;
    return "";
  }

  /* ---------- السلة ---------- */
  function addToCart(id) {
    cart[id] = Math.min(MAX_QTY, (cart[id] || 0) + 1);
    saveCart();
    syncCartUI();
    toast("تمت الإضافة: " + productById(id).name);
  }

  function changeQty(id, delta) {
    cart[id] = (cart[id] || 0) + delta;
    if (cart[id] <= 0) delete cart[id];
    saveCart();
    syncCartUI();
  }

  function setQty(id, raw) {
    var s = String(raw).replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); });
    s = s.replace(/[^\d]/g, "");
    var n = parseInt(s, 10);
    if (!isFinite(n) || n <= 0) { removeItem(id); return; }
    cart[id] = Math.min(MAX_QTY, n);
    saveCart();
    syncCartUI();
  }

  function removeItem(id) {
    delete cart[id];
    saveCart();
    syncCartUI();
  }

  function renderCart() {
    var body = $("#cartBody");
    var ids = Object.keys(cart);
    if (!ids.length) {
      body.innerHTML = '<div class="cart-empty"><strong>السلة فاضية</strong>اختار نبات من اللي تحت، وبعدها ابعت السلة على واتساب في رسالة واحدة.</div>';
    } else {
      body.innerHTML = ids.map(function (id) {
        var p = productById(id);
        return (
          '<div class="ci">' +
            '<img src="' + p.img + '" alt="' + p.name + '" width="56" height="68" loading="lazy">' +
            '<div class="ci-info"><h3>' + p.name + "</h3><span>" + (p.price ? money(p.price) : STORE.priceFallback) + "</span></div>" +
            '<div class="ci-qty">' +
              '<button type="button" data-dec="' + id + '" aria-label="قلل ' + p.name + '">−</button>' +
              '<input class="ci-num" type="number" inputmode="numeric" pattern="[0-9]*" min="1" max="' + MAX_QTY + '" step="1" value="' + cart[id] + '" data-qty="' + id + '" aria-label="كمية ' + p.name + '">' +
              '<button type="button" data-inc="' + id + '" aria-label="زود ' + p.name + '">+</button>' +
            "</div>" +
            '<button class="ci-remove" type="button" data-del="' + id + '" aria-label="شيل ' + p.name + '">' +
              '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
            "</button>" +
          "</div>"
        );
      }).join("");
    }

    var totalEl = $("#cartTotal");
    var total = 0, priced = 0, qty = 0;
    ids.forEach(function (id) {
      qty += cart[id];
      var p = productById(id);
      if (p.price) { total += p.price * cart[id]; priced += cart[id]; }
    });
    if (!ids.length) {
      totalEl.innerHTML = "<span>مفيش حاجة في السلة</span>";
    } else if (priced === qty) {
      totalEl.innerHTML = "<span>الإجمالي المبدئي</span><b>" + money(total) + "</b>";
    } else {
      totalEl.innerHTML = "<span>" + qty + " قطعة في السلة</span><b>السعر على واتساب</b>";
    }

    $("#waOrder").disabled = !ids.length;
    $("#waOrder").style.opacity = ids.length ? "1" : ".5";

    $$("[data-inc]", body).forEach(function (b) { b.onclick = function () { changeQty(b.dataset.inc, 1); }; });
    $$("[data-dec]", body).forEach(function (b) { b.onclick = function () { changeQty(b.dataset.dec, -1); }; });
    $$("[data-del]", body).forEach(function (b) { b.onclick = function () { removeItem(b.dataset.del); }; });
    $$("[data-qty]", body).forEach(function (inp) {
      inp.addEventListener("change", function () { setQty(inp.dataset.qty, inp.value); });
      inp.addEventListener("keydown", function (e) {
        if (e.key === "Enter") { e.preventDefault(); setQty(inp.dataset.qty, inp.value); inp.blur(); }
      });
    });
  }

  function syncCartUI() {
    var n = cartCount();
    var badge = $("#cartCount");
    badge.textContent = n;
    badge.hidden = n === 0;

    renderCart();

    var bar = $("#mobileBar");
    if (n > 0) {
      bar.hidden = false;
      $("#mobileBarText").textContent = n + " قطعة في السلة";
    } else {
      bar.hidden = true;
    }
  }

  /* ---------- فتح/قفل السلة ---------- */
  function openCart() {
    $("#cart").classList.add("open");
    $("#cart").setAttribute("aria-hidden", "false");
    $("#cartBtn").setAttribute("aria-expanded", "true");
    $("#scrim").hidden = false;
    requestAnimationFrame(function () { $("#scrim").classList.add("show"); });
    document.body.style.overflow = "hidden";
    $("#cartClose").focus();
  }
  function closeCart() {
    $("#cart").classList.remove("open");
    $("#cart").setAttribute("aria-hidden", "true");
    $("#cartBtn").setAttribute("aria-expanded", "false");
    $("#scrim").classList.remove("show");
    setTimeout(function () { $("#scrim").hidden = true; }, 250);
    document.body.style.overflow = "";
  }

  /* ---------- واتساب ---------- */
  function waLink(text) {
    return "https://wa.me/" + STORE.phone + "?text=" + encodeURIComponent(text);
  }

  function orderMessage() {
    var lines = ["مرحبًا " + STORE.name + " 👋", "عايز أطلب من الصفحة:"];
    var ids = Object.keys(cart), total = 0, priced = 0, qty = 0;
    ids.forEach(function (id) {
      var p = productById(id);
      qty += cart[id];
      if (p.price) { total += p.price * cart[id]; priced += cart[id]; }
      lines.push("• " + p.name + " — " + cart[id] + (p.price ? " (" + money(p.price * cart[id]) + ")" : ""));
    });
    if (ids.length && priced === qty) {
      lines.push("", "الإجمالي المبدئي: " + money(total));
      lines.push("(الأسعار مبدئية وبتتأكد قبل الشحن)");
    }
    lines.push("", "ممكن تأكدولي السعر النهائي والتوصيل؟");
    return lines.join("\n");
  }

  function generalMessage() {
    return "مرحبًا " + STORE.name + " 👋\nعايز أعرف تفاصيل عن النباتات المتاحة والتوصيل.";
  }

  function goWhatsApp(text) {
    if (!STORE.phone || STORE.phone.indexOf("X") > -1) {
      toast("رقم واتساب المتجر لسه مش متحدد");
      return;
    }
    window.open(waLink(text), "_blank", "noopener");
  }

  /* ---------- توست ---------- */
  var toastTimer;
  function toast(msg) {
    var t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2200);
  }

  /* ---------- حركة الدخول ---------- */
  var io = null;
  function observeReveals() {
    if (!("IntersectionObserver" in window)) {
      $$(".reveal").forEach(function (el) { el.classList.add("in"); });
      return;
    }
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    }
    $$(".reveal:not(.in)").forEach(function (el) { io.observe(el); });
  }

  /* ---------- لايت بوكس الصور ---------- */
  function openLightbox(src, caption) {
    var lb = $("#lightbox");
    var img = $("#lightboxImg");
    img.src = src;
    img.alt = caption;
    $("#lightboxCap").textContent = caption;
    lb.hidden = false;
    lb.setAttribute("aria-hidden", "false");
    requestAnimationFrame(function () { lb.classList.add("open"); });
    document.body.style.overflow = "hidden";
    $("#lightboxClose").focus();
  }
  function closeLightbox() {
    var lb = $("#lightbox");
    lb.classList.remove("open");
    lb.setAttribute("aria-hidden", "true");
    setTimeout(function () { lb.hidden = true; $("#lightboxImg").src = ""; }, 220);
    document.body.style.overflow = "";
  }

  /* ---------- الفرع ---------- */
  function initLocation() {
    var addr = $("#locAddress"), hrs = $("#locHours"), btn = $("#locBtn");
    if (!addr) return;
    if (STORE.address) { addr.textContent = STORE.address; addr.removeAttribute("data-placeholder"); }
    if (STORE.hours) { hrs.textContent = STORE.hours; hrs.removeAttribute("data-placeholder"); }
    if (STORE.mapsUrl) {
      btn.href = STORE.mapsUrl;
      btn.target = "_blank";
      btn.rel = "noopener";
      btn.classList.remove("is-placeholder");
      var note = $(".loc-note"); if (note) note.hidden = true;
    } else {
      btn.classList.add("is-placeholder");
      btn.addEventListener("click", function (ev) {
        ev.preventDefault();
        toast("العنوان ولينك الخرائط لسه مش متحددين");
      });
    }
  }

  /* ---------- تشغيل ---------- */
  document.addEventListener("click", function (e) {
    var zoom = e.target.closest(".card-media img");
    if (zoom) { openLightbox(zoom.getAttribute("src"), zoom.getAttribute("alt")); return; }

    var add = e.target.closest("[data-add]");
    if (add) { addToCart(add.getAttribute("data-add")); return; }

    var wa = e.target.closest("[data-wa-general]");
    if (wa) { e.preventDefault(); goWhatsApp(generalMessage()); return; }
  });

  $("#cartBtn").addEventListener("click", openCart);
  $("#mobileBarBtn").addEventListener("click", openCart);
  $("#cartClose").addEventListener("click", closeCart);
  $("#scrim").addEventListener("click", closeCart);
  $("#waOrder").addEventListener("click", function () {
    if (!cartCount()) return;
    goWhatsApp(orderMessage());
  });
  $("#lightbox").addEventListener("click", function (e) {
    if (e.target === $("#lightbox") || e.target.closest("#lightboxClose")) closeLightbox();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (!$("#lightbox").hidden) { closeLightbox(); return; }
    if ($("#cart").classList.contains("open")) closeCart();
  });

  initLocation();
  renderCats();
  renderFilters();
  renderGrid();
  syncCartUI();
  observeReveals();
})();
