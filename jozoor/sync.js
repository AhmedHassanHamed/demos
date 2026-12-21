/* ===== ربط المتجر بنظام المشتل عن طريق قاعدة البيانات (Supabase) =====
   المنتجات والأسعار والكميات بتتقري من الداتابيز، والطلب بيتسجل فيها الأول
   وبعدها بيتفتح واتساب. لو النت فصل، الطلب بيتحفظ ويتبعت أول ما يرجع. */
(function () {
  'use strict';

  var SB_URL = 'https://onyafowdxqsfszzjxqbk.supabase.co';
  var SB_KEY = 'sb_publishable_8pKrfP5xe1DRe-Yz_l9Gug_iFe5DnqH';
  var KEY = 'nursery_demo_v3';
  var PENDING = 'jz_pending_orders';
  var PULL_MS = 20000;
  var AR = '٠١٢٣٤٥٦٧٨٩';

  var _db = null, _frame = null, pulling = false;

  function db() {
    if (!_db && window.supabase && window.supabase.createClient) {
      _db = window.supabase.createClient(SB_URL, SB_KEY, {
        auth: { persistSession: false, autoRefreshToken: false }
      });
    }
    return _db;
  }

  function frameWin() {
    if (!_frame) {
      _frame = document.createElement('iframe');
      _frame.setAttribute('aria-hidden', 'true');
      _frame.style.cssText = 'position:fixed;width:0;height:0;border:0;left:-9999px;top:-9999px';
      _frame.src = 'about:blank';
      document.body.appendChild(_frame);
    }
    return _frame.contentWindow;
  }
  function write(obj) {
    var s = JSON.stringify(obj);
    try { frameWin().localStorage.setItem(KEY, s); return; } catch (e) {}
    try { localStorage.setItem(KEY, s); } catch (e2) {}
  }
  function readLocal() {
    try { return JSON.parse(localStorage.getItem(KEY) || 'null') || {}; } catch (e) { return {}; }
  }

  function pull() {
    var c = db();
    if (!c || pulling) return;
    pulling = true;
    c.from('jz_store_products').select('name,size,price,qty,img,imgs,type').then(function (res) {
      pulling = false;
      if (res.error || !res.data) return;
      var cur = readLocal();
      var blob = {
        products: res.data.map(function (r) {
          return {
            name: r.name, size: r.size, price: parseInt(r.price, 10) || 0,
            qty: (r.qty === null || r.qty === undefined) ? null : (parseInt(r.qty, 10) || 0),
            img: r.img || '', imgs: r.imgs || [], type: r.type || ''
          };
        }),
        orders: cur.orders || [],
        deleted: cur.deleted || [],
        deletedSizes: cur.deletedSizes || [],
        productImgs: cur.productImgs || {},
        user: cur.user || null
      };
      write(blob);
    }, function () { pulling = false; });
  }

  function nowAr() {
    var d = new Date(), h = d.getHours(), m = d.getMinutes();
    var p = h < 12 ? 'ص' : 'م';
    h = h % 12 || 12;
    return 'اليوم ' + String(h).replace(/[0-9]/g, function (x) { return AR[+x]; }) + ':' +
      ('0' + m).slice(-2).replace(/[0-9]/g, function (x) { return AR[+x]; }) + ' ' + p;
  }

  function queue(order) {
    try {
      var q = JSON.parse(localStorage.getItem(PENDING) || '[]');
      q.push(order);
      localStorage.setItem(PENDING, JSON.stringify(q));
    } catch (e) {}
  }

  function flushQueue() {
    var c = db();
    if (!c) return;
    var q = [];
    try { q = JSON.parse(localStorage.getItem(PENDING) || '[]'); } catch (e) { q = []; }
    if (!q.length) return;
    var rest = [];
    var next = function (i) {
      if (i >= q.length) {
        try { localStorage.setItem(PENDING, JSON.stringify(rest)); } catch (e) {}
        if (rest.length === 0) pull();
        return;
      }
      c.rpc('jz_place_order', q[i]).then(function (res) {
        if (res.error || !res.data) rest.push(q[i]);
        next(i + 1);
      }, function () { rest.push(q[i]); next(i + 1); });
    };
    next(0);
  }

  function place(items, total) {
    return {
      p_items: items,
      p_customer: 'طلب من المتجر',
      p_phone: '',
      p_pay: 'واتساب',
      p_date: nowAr()
    };
  }

  function hookButton() {
    var btn = document.getElementById('waOrder');
    if (!btn || btn.getAttribute('data-jz') === '1') return;
    var clone = btn.cloneNode(true);
    clone.setAttribute('data-jz', '1');
    btn.parentNode.replaceChild(clone, btn);

    clone.addEventListener('click', function (ev) {
      ev.preventDefault();
      if (typeof cartQty !== 'function' || !cartQty()) {
        if (typeof toast === 'function') toast('اختار نبتة الأول');
        return;
      }
      var items = cartLines().map(function (l) {
        return { name: (l.p.sys || l.p.name) + ' — ' + l.s.size, qty: l.q, price: l.s.price };
      });
      var text = orderText();
      var url = 'https://wa.me/' + BRAND.whatsapp + '?text=' + encodeURIComponent(text);

      var win = null;
      try { win = window.open('', '_blank'); } catch (e) { win = null; }
      function go(msg) {
        if (msg && typeof toast === 'function') toast(msg);
        if (win && !win.closed) { try { win.location.href = url; return; } catch (e) {} }
        window.open(url, '_blank', 'noopener');
      }

      var c = db();
      var payload = place(items);
      if (!c) { queue(payload); go('الطلب محفوظ — هيتبعت للنظام لما النت يرجع'); return; }

      c.rpc('jz_place_order', payload).then(function (res) {
        if (res.error || !res.data) {
          queue(payload);
          go('الطلب محفوظ — هيتبعت للنظام لما النت يرجع');
          return;
        }
        var d = res.data;
        go(d.status === 'جديد' ? 'الطلب اتسجل في النظام ✓' : 'الطلب اتسجل — محتاج تأكيد التوفر');
        setTimeout(pull, 800);
      }, function () {
        queue(payload);
        go('الطلب محفوظ — هيتبعت للنظام لما النت يرجع');
      });
    });
  }

  function subscribe() {
    var c = db();
    if (!c || !c.channel) return;
    c.channel('jz-store')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'jz_products' }, function () {
        setTimeout(pull, 500);
      })
      .subscribe();
  }

  function init() {
    var c = db();
    if (!c) return;
    pull();
    flushQueue();
    hookButton();
    subscribe();
    window.addEventListener('online', function () { pull(); flushQueue(); });
    setInterval(function () { pull(); }, PULL_MS);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
