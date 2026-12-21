/* ===== مزامنة نظام المشتل مع قاعدة البيانات (Supabase) =====
   الداتابيز هي المصدر، وlocalStorage كاش بيشتغل لو النت فصل.
   الملف ده مش بيلمس شكل الصفحة ولا منطقها — بيعتمد على تخزينها المحلي نفسه. */
(function () {
  'use strict';

  var SB_URL = 'https://onyafowdxqsfszzjxqbk.supabase.co';
  var SB_KEY = 'sb_publishable_8pKrfP5xe1DRe-Yz_l9Gug_iFe5DnqH';
  var PASS = '1234';
  var KEY = 'nursery_demo_v3';
  var PUSH_DELAY = 600;
  var PULL_MS = 20000;

  var _db = null, _frame = null;
  var snapP = {}, snapO = {}, snapLog = {}, known = {}, snapMeta = '';
  var pushing = false, pending = false, pushTimer = null, pullTimer = null, lastPushAt = 0;
  var synced = false, knownOrders = {};

  function db() {
    if (!_db && window.supabase && window.supabase.createClient) {
      _db = window.supabase.createClient(SB_URL, SB_KEY, {
        auth: { persistSession: false, autoRefreshToken: false }
      });
    }
    return _db;
  }

  function read() {
    try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; }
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

  /* الكتابة من إطار مخفي عشان الصفحة تستقبل حدث التحديث اللي هي مبنية عليه */
  function write(obj) {
    var s = JSON.stringify(obj);
    try { frameWin().localStorage.setItem(KEY, s); return true; } catch (e) {}
    try { localStorage.setItem(KEY, s); return true; } catch (e2) {}
    return false;
  }

  function rowOf(p, imgs) {
    var im = (imgs && imgs[p.name] && imgs[p.name].imgs) || p.imgs || [];
    return {
      id: p.id, name: p.name, latin: p.latin || '', type: p.type || '', size: p.size || '',
      qty: parseInt(p.qty, 10) || 0, price: parseInt(p.price, 10) || 0, cost: parseInt(p.cost, 10) || 0,
      barcode: p.barcode || '', addedDaysAgo: parseInt(p.addedDaysAgo, 10) || 0,
      img: p.img || '', imgs: im
    };
  }
  function orderOf(o) {
    return {
      id: o.id, customer: o.customer || '', phone: o.phone || '', date: o.date || '',
      items: o.items || [], total: parseInt(o.total, 10) || 0, status: o.status || 'جديد',
      pay: o.pay || '', seen: !!o.seen, deducted: !!o.deducted, deductedItems: o.deductedItems || []
    };
  }
  function logOf(l) {
    return {
      id: l.id, b: l.b || 'init', name: l.name || '', recorded: parseInt(l.recorded, 10) || 0,
      counted: parseInt(l.counted, 10) || 0, diff: parseInt(l.diff, 10) || 0,
      reason: l.reason || '', note: l.note || '', at: parseInt(l.at, 10) || 0
    };
  }
  function metaOf(raw) {
    return {
      deleted: raw.deleted || [], deletedSizes: raw.deletedSizes || [],
      productImgs: raw.productImgs || {}, stockBatch: raw.stockBatch || null,
      guideSeen: !!raw.guideSeen, workers: raw.workers || []
    };
  }
  function norm(raw) {
    if (!raw) return '';
    return JSON.stringify({
      products: (raw.products || []).filter(function (p) { return p && p.id; }).map(function (p) { return rowOf(p, raw.productImgs); }),
      orders: (raw.orders || []).filter(function (o) { return o && o.id; }).map(orderOf),
      log: (raw.log || []).map(logOf),
      meta: metaOf(raw)
    });
  }

  function schedule(ms) {
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(push, ms);
  }

  function collect() {
    var raw = read();
    if (!raw || !raw.products) return null;
    var payload = { products: [], orders: [], log: [], deletedIds: [], meta: null };
    var seen = {};

    raw.products.forEach(function (p) {
      if (!p || !p.id) return;
      seen[p.id] = 1;
      known[p.id] = 1;
      var row = rowOf(p, raw.productImgs);
      var j = JSON.stringify(row);
      if (snapP[p.id] !== j) { payload.products.push(row); snapP[p.id] = j; }
    });
    Object.keys(known).forEach(function (id) {
      if (!seen[id]) { payload.deletedIds.push(id); delete snapP[id]; delete known[id]; }
    });

    var seenO = {};
    (raw.orders || []).forEach(function (o) {
      if (!o || !o.id) return;
      seenO[o.id] = 1;
      knownOrders[o.id] = 1;
      var row = orderOf(o);
      var j = JSON.stringify(row);
      if (snapO[o.id] !== j) { payload.orders.push(row); snapO[o.id] = j; }
    });
    payload.removedOrders = Object.keys(knownOrders).filter(function (id) {
      if (seenO[id]) return false;
      delete knownOrders[id]; delete snapO[id];
      return true;
    });

    (raw.log || []).forEach(function (l) {
      var k = (l.id || '') + '|' + (l.b || 'init') + '|' + (l.at || 0);
      if (snapLog[k]) return;
      payload.log.push(logOf(l));
      snapLog[k] = 1;
    });

    var meta = metaOf(raw);
    var mj = JSON.stringify(meta);
    if (mj !== snapMeta) { payload.meta = meta; snapMeta = mj; }

    if (!payload.products.length && !payload.orders.length && !payload.log.length &&
        !payload.deletedIds.length && !payload.meta && !payload.removedOrders.length) return null;
    return payload;
  }

  function push() {
    var c = db();
    if (!c) return;
    if (!synced) { pending = true; return; }
    if (pushing) { pending = true; return; }
    var payload = collect();
    if (!payload) return;
    pushing = true;
    var done = function (ok) {
      pushing = false;
      lastPushAt = Date.now();
      if (!ok) { snapP = {}; snapO = {}; snapLog = {}; snapMeta = ''; schedule(8000); return; }
      if (pending) { pending = false; schedule(300); }
    };
    /* طلب اتشال من النظام = إلغاء: الكمية ترجع في الداتابيز وتتسجل الحركة */
    var cancels = payload.removedOrders || [];
    delete payload.removedOrders;
    var empty = !payload.products.length && !payload.orders.length && !payload.log.length &&
                !payload.deletedIds.length && !payload.meta;

    var sendState = function () {
      if (empty) { done(true); return; }
      c.rpc('jz_push_state', { p_pass: PASS, p_data: payload }).then(function (res) {
        done(!res.error);
      }, function () { done(false); });
    };

    if (!cancels.length) { sendState(); return; }
    var i = 0;
    var nextCancel = function () {
      if (i >= cancels.length) { sendState(); return; }
      var id = cancels[i++];
      c.rpc('jz_cancel_order', { p_pass: PASS, p_order_id: id }).then(function () {
        nextCancel();
      }, function () { nextCancel(); });
    };
    nextCancel();
  }

  function apply(d) {
    var cur = read() || {};
    var meta = d.meta || {};
    var next = {
      products: (d.products || []).map(function (r) {
        return {
          id: r.id, name: r.name, latin: r.latin || '', type: r.type || '', size: r.size || '',
          qty: parseInt(r.qty, 10) || 0, price: parseInt(r.price, 10) || 0, cost: parseInt(r.cost, 10) || 0,
          barcode: r.barcode || '', addedDaysAgo: parseInt(r.addedDaysAgo, 10) || 0,
          img: r.img || '', imgs: r.imgs || []
        };
      }),
      orders: (d.orders || []).map(function (o) {
        return {
          id: o.id, customer: o.customer || '', phone: o.phone || '', date: o.date || '',
          items: o.items || [], total: parseInt(o.total, 10) || 0, status: o.status || 'جديد',
          pay: o.pay || '', seen: !!o.seen, deducted: !!o.deducted, deductedItems: o.deductedItems || []
        };
      }),
      log: (d.log || []).map(function (l) {
        return {
          id: l.id, b: l.b || 'init', name: l.name || '', recorded: parseInt(l.recorded, 10) || 0,
          counted: parseInt(l.counted, 10) || 0, diff: parseInt(l.diff, 10) || 0,
          reason: l.reason || '', note: l.note || '', at: parseInt(l.at, 10) || 0
        };
      }),
      workers: meta.workers || cur.workers || [],
      user: cur.user || null,
      deleted: meta.deleted || [],
      deletedSizes: meta.deletedSizes || [],
      productImgs: meta.productImgs || {},
      guideSeen: !!meta.guideSeen,
      stockBatch: meta.stockBatch || null
    };

    if (norm(next) === norm(cur)) return false;

    snapP = {}; snapO = {}; snapLog = {}; known = {}; knownOrders = {};
    next.products.forEach(function (p) { known[p.id] = 1; snapP[p.id] = JSON.stringify(rowOf(p, next.productImgs)); });
    next.orders.forEach(function (o) { knownOrders[o.id] = 1; snapO[o.id] = JSON.stringify(orderOf(o)); });
    next.log.forEach(function (l) { snapLog[(l.id || '') + '|' + (l.b || 'init') + '|' + (l.at || 0)] = 1; });
    snapMeta = JSON.stringify(metaOf(next));

    write(next);
    return true;
  }

  function pull(first) {
    var c = db();
    if (!c) return;
    if (!first && Date.now() - lastPushAt < 1500) return;
    c.rpc('jz_pull', { p_pass: PASS }).then(function (res) {
      if (res.error || !res.data) return;
      var d = res.data;
      if (!d.products || !d.products.length) {
        if (first) {
          snapP = {}; snapO = {}; snapLog = {}; known = {}; knownOrders = {}; snapMeta = '';
          synced = true;
          push();
        }
        return;
      }
      synced = true;
      apply(d);
      if (pending) { pending = false; schedule(300); }
    }, function () {});
  }

  function schedulePull() {
    if (pullTimer) clearTimeout(pullTimer);
    pullTimer = setTimeout(function () { pull(false); }, 700);
  }

  function subscribe() {
    var c = db();
    if (!c || !c.channel) return;
    var ch = c.channel('jz-nursery');
    ['jz_products', 'jz_orders'].forEach(function (t) {
      ch = ch.on('postgres_changes', { event: '*', schema: 'public', table: t }, schedulePull);
    });
    ch.subscribe();
  }

  function init() {
    var c = db();
    if (!c) return;
    pull(true);
    subscribe();
    window.addEventListener('online', function () { pull(false); schedule(500); });
    setInterval(function () { if (!pushing) pull(false); }, PULL_MS);
  }

  /* اعتراض حفظ النظام عشان نبعته للداتابيز */
  var origSet = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) {
    var r = origSet.apply(this, arguments);
    try { if (k === KEY && this === window.localStorage) schedule(PUSH_DELAY); } catch (e) {}
    return r;
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
