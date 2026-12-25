/* تنوير — chat-ui.js
   طبقة واجهة للشات (عام + خاص). ملف مستقل تمامًا:
   مفيش أي تعديل على app.js، ومفيش أي تغيير في دوال الإرسال/الاستقبال أو البيانات —
   بنلفّها ونضيف حالة على الشاشة بس، والنداء الأصلي زي ما هو.
*/
(function () {
  'use strict';
  if (window.__chatUI) return;
  window.__chatUI = true;

  var MAX = 400;
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/\d/g, function (d) { return AR[+d]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function nearBottom(el, pad) { return !el || (el.scrollHeight - el.scrollTop - el.clientHeight) < (pad || 90); }
  function nowMs() { return Date.now(); }

  var st = {
    list: null, readingUp: false, readTop: 0, userAt: 0,
    pending: [], seq: 0, busy: false, hooked: false
  };

  /* ============ التمرير ============ */
  function bindList(list) {
    if (!list || list === st.list) return;
    var up = st.readingUp, top = st.readTop;
    st.list = list;
    if (up) { list.style.scrollBehavior = 'auto'; list.scrollTop = top; }
    else st.readTop = list.scrollTop;
    st.lastY = list.scrollTop;
    list.addEventListener('scroll', function () {
      var y = list.scrollTop;
      var dy = y - (st.lastY || 0);
      st.lastY = y;
      /* تمرير المستخدم = حركة صغيرة وقريبة من لمسة/عجلة.
         أي قفزة كبيرة دي حركة كود (زق لآخر الشات) — بنتجاهلها. */
      if (!(nowMs() - st.userAt < 200 && Math.abs(dy) < 600)) return;
      st.readingUp = !nearBottom(list);
      st.readTop = y;
    }, { passive: true });
  }
  ['wheel', 'touchstart', 'touchmove', 'pointerdown', 'keydown'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      var l = st.list;
      if (!l || !e.target || !l.contains(e.target)) return;
      st.userAt = nowMs();
    }, { passive: true, capture: true });
  });
  function keepPlace() {
    var l = st.list;
    if (!l || !st.readingUp) return;
    var max = l.scrollHeight - l.clientHeight;
    var atBottom = (max - l.scrollTop) < 90;
    /* بنصلّح بس القفزة اللي زقّتنا لآخر الشات — مش أي فرق بسيط */
    if (atBottom && st.readTop < max - 90) {
      l.style.scrollBehavior = 'auto';
      l.scrollTop = Math.min(st.readTop, max);
    }
  }
  function scrollBottom() {
    var l = st.list;
    if (!l) return;
    st.readingUp = false;
    l.style.scrollBehavior = 'auto';
    l.scrollTop = l.scrollHeight;
    st.readTop = l.scrollTop;
  }

  /* ============ التجميع ============ */
  function group(list) {
    var rows = $$('.chat-msg', list);
    var prev = null;
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      var nameEl = r.querySelector('.cm-name');
      var key = nameEl ? (nameEl.getAttribute('data-u') || nameEl.textContent || '') : '';
      var p = r.previousElementSibling;
      var adjacent = !!(p && p.classList && p.classList.contains('chat-msg'));
      var same = !!(adjacent && key && prev === key);
      if (r.classList.contains('same') !== same) r.classList.toggle('same', same);
      prev = key || null;
    }
  }

  /* ============ فقاعات الإرسال ============ */
  function listFor(kind) { return document.getElementById(kind === 'dm' ? 'dmList' : 'chatList'); }

  function bubbleEl(it) {
    var d = document.createElement('div');
    d.className = 'chat-msg mine pending';
    d.setAttribute('data-pending', it.id);
    d.innerHTML =
      '<span class="av sm" aria-hidden="true"></span>' +
      '<div class="cm-body"><div class="cm-top"><b class="cm-name">أنت</b></div>' +
      '<div class="bubble"><div class="bubble-in"><p dir="auto"></p>' +
      '<span class="cm-time"><span class="pd-state"></span></span></div></div></div>';
    $('p', d).textContent = it.body;
    paintState(d, it);
    return d;
  }
  function paintState(el, it) {
    el.classList.toggle('failed', it.status === 'failed');
    el.classList.toggle('pending', it.status !== 'failed');
    var s = $('.pd-state', el);
    if (!s) return;
    if (it.status === 'failed') {
      s.textContent = 'مبعتتش · ';
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pd-retry';
      b.textContent = 'جرّب تاني';
      b.addEventListener('click', function () { retry(it); });
      s.appendChild(b);
    } else {
      s.innerHTML = '<span class="pd-spin"></span> بيتبعت…';
    }
  }
  function renderPending() {
    for (var i = 0; i < st.pending.length; i++) {
      var it = st.pending[i];
      var l = listFor(it.kind);
      if (!l) continue;
      var existing = l.querySelector('[data-pending="' + it.id + '"]');
      if (!existing) l.appendChild(bubbleEl(it));
      else paintState(existing, it);
    }
  }
  function dropPending(it) {
    st.pending = st.pending.filter(function (x) { return x !== it; });
    $$('[data-pending="' + it.id + '"]').forEach(function (e) { e.remove(); });
  }
  function matchesRow(it) {
    var l = listFor(it.kind);
    if (!l) return false;
    var rows = $$('.chat-msg:not([data-pending])', l);
    var t = String(it.body || '').trim();
    for (var i = rows.length - 1; i >= 0; i--) {
      var p = rows[i].querySelector('.bubble-in p');
      if (p && p.textContent.trim() === t) return true;
    }
    return false;
  }
  function settle() {
    st.pending.slice().forEach(function (it) {
      if (it.status === 'ok' && matchesRow(it)) dropPending(it);
    });
  }
  function retry(it) {
    if (!it.retry || it.status === 'pending') return;
    it.status = 'pending';
    renderPending();
    Promise.resolve(it.retry()).then(function (r) {
      if (!r || r.offline || (r && r.error && r.error !== 'empty')) { it.status = 'failed'; renderPending(); return; }
      it.status = 'ok';
      renderPending();
      setTimeout(settle, 1500);
      setTimeout(settle, 4000);
    }, function () { it.status = 'failed'; renderPending(); });
  }
  function track(kind, body, promise, retryFn) {
    var it = { id: 'p' + (++st.seq), kind: kind, body: String(body || ''), status: 'pending', retry: retryFn };
    st.pending.push(it);
    renderPending();
    Promise.resolve(promise).then(function (r) {
      if (!r || r.offline || (r && r.error && r.error !== 'empty')) {
        it.status = 'failed';
        var inp = document.getElementById(kind === 'dm' ? 'dmInput' : 'chatInput');
        if (inp && String(inp.value || '').trim() === it.body.trim()) { inp.value = ''; inp.style.height = ''; }
        renderPending();
        return;
      }
      it.status = 'ok';
      renderPending();
      setTimeout(settle, 1500);
      setTimeout(settle, 4000);
    }, function () { it.status = 'failed'; renderPending(); });
  }

  /* ============ لفّ دالة الإرسال (من غير أي تغيير في سلوكها) ============ */
  function hookSend() {
    var T = window.TanwirDB;
    if (!T || st.hooked) return;
    st.hooked = true;
    ['chatSend', 'dmSend'].forEach(function (name) {
      var orig = T[name];
      if (typeof orig !== 'function') return;
      var kind = name === 'dmSend' ? 'dm' : 'chat';
      T[name] = function () {
        var args = Array.prototype.slice.call(arguments);
        var p = orig.apply(this, args);
        track(kind, args[0], p, function () { return orig.apply(T, args); });
        return p;
      };
    });
  }

  /* ============ عدّاد الحروف ============ */
  function counterFor(ta) {
    var form = ta.closest ? ta.closest('form') : null;
    if (!form) return null;
    var c = form.querySelector('.chat-counter');
    if (!c) {
      c = document.createElement('span');
      c.className = 'chat-counter';
      c.setAttribute('aria-live', 'polite');
      form.appendChild(c);
    }
    return c;
  }
  function updCounter(ta) {
    var c = counterFor(ta);
    if (!c) return;
    var n = (ta.value || '').length;
    if (n < MAX - 80) { c.classList.remove('show', 'full'); c.textContent = ''; return; }
    c.classList.add('show');
    c.classList.toggle('full', n >= MAX);
    c.textContent = n >= MAX ? 'وصلت للحد ' + ar(MAX) : ar(n) + ' / ' + ar(MAX);
  }

  /* ============ كيبورد الموبايل ============ */
  function bindViewport() {
    var vv = window.visualViewport;
    if (!vv) return;
    var raf = 0;
    function apply() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        var root = document.documentElement.style;
        var full = document.body.classList.contains('chat-full');
        if (!full) { root.removeProperty('--chat-vh'); root.removeProperty('--chat-vv-top'); return; }
        root.setProperty('--chat-vh', Math.round(vv.height) + 'px');
        root.setProperty('--chat-vv-top', Math.round(vv.offsetTop) + 'px');
        if (st.list && nearBottom(st.list)) scrollBottom();
      });
    }
    vv.addEventListener('resize', apply);
    vv.addEventListener('scroll', apply);
  }

  /* ============ التشغيل ============ */
  function enhance() {
    if (st.busy) return;
    st.busy = true;
    try {
      var list = document.getElementById('chatList') || document.getElementById('dmList');
      if (!list) return;
      bindList(list);
      group(list);
      renderPending();
      settle();
      keepPlace();
    } finally { st.busy = false; }
  }
  var rafId = 0;
  function schedule() {
    if (rafId) return;
    rafId = requestAnimationFrame(function () { rafId = 0; enhance(); });
  }

  function boot() {
    hookSend();
    bindViewport();

    document.addEventListener('input', function (e) {
      var t = e.target;
      if (t && (t.id === 'chatInput' || t.id === 'dmInput')) updCounter(t);
    }, true);

    document.addEventListener('submit', function (e) {
      var f = e.target;
      if (!f || (f.id !== 'chatForm' && f.id !== 'dmForm')) return;
      var inp = document.getElementById(f.id === 'dmForm' ? 'dmInput' : 'chatInput');
      if (inp && String(inp.value || '').trim()) st.readingUp = false;
      setTimeout(schedule, 0);
    }, true);

    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('.jump-down')) st.readingUp = false;
      if (t.closest('.chat-form .sendbtn')) st.readingUp = false;
    }, true);

    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    schedule();

    var tries = 0;
    (function waitDb() {
      if (window.TanwirDB && window.TanwirDB.chatSend) { hookSend(); return; }
      if (++tries > 400) return;
      setTimeout(waitDb, 50);
    })();

    window.addEventListener('hashchange', function () { st.list = null; schedule(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
