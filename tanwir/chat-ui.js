/* تنوير — chat-ui.js
   طبقة واجهة للشات (عام + خاص). ملف مستقل تمامًا:
   مفيش أي تعديل على app.js، ومفيش أي تغيير في دوال الإرسال/الاستقبال أو البيانات —
   بنلفّها ونضيف حالة على الشاشة بس، والنداء الأصلي زي ما هو.

   اللي بيعمله:
   ١) تجميع الرسايل المتتالية لنفس الشخص (الأفاتار والاسم مرة واحدة).
   ٢) حالة إرسال: فقاعة «بيتبعت…» وفشل مع زرار إعادة محاولة.
   ٣) كيبورد الآيفون: مربع الكتابة يفضل ظاهر فوق الكيبورد.
   ٤) عدّاد الحروف لحد ٤٠٠.

   ملاحظة: التمرير (حفظ مكان القراءة) بيتحل في app.js — مفيش أي منطق تمرير هنا.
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

  var st = { list: null, pending: [], seq: 0, busy: false, hooked: false };
  /* تمرير: بنمسك أول رسالة ظاهرة ونرجّعها مكانها بعد أي إعادة رسم */
  var sc = { el: null, id: null, off: 0, pinned: true, userAt: 0 };

  /* ============ مدد الرسايل الصوتية ============ */
  /* app.js بيرسم الليست من أول وجديد كل جلب، فكل رسالة صوتية بترجع «0:00»
     لحد الرسمة الكاملة اللي بعدها (٣٢ ثانية). بنحفظ المدة ونرجّعها فورًا. */
  var vdur = {};
  function fmtDur(sec) {
    sec = Math.max(0, Math.round(sec || 0));
    return Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2);
  }
  function hydrateVoices() {
    var list = document.querySelectorAll('.voice');
    for (var i = 0; i < list.length; i++) {
      (function (v) {
        var src = v.getAttribute('data-src') || '';
        var t = v.querySelector('.v-time');
        if (!t || !src) return;
        if (vdur[src]) {
          if (!v.classList.contains('playing') && t.textContent !== vdur[src]) t.textContent = vdur[src];
          return;
        }
        var a = new Audio();
        a.preload = 'metadata';
        a.src = src;
        a.addEventListener('loadedmetadata', function () {
          if (!isFinite(a.duration) || !a.duration) return;
          vdur[src] = fmtDur(a.duration);
          var tt = v.querySelector('.v-time');
          if (tt && !v.classList.contains('playing')) tt.textContent = vdur[src];
        });
      })(list[i]);
    }
  }

  /* ============ ترتيب الرسايل ============ */
  /* لو السيرفر رجّع رسالة بترتيب مش تصاعدي (فرق توقيت مثلًا) بنرتّبها في مكانها. */
  function orderRows(list) {
    var rows = $$('.chat-msg[data-id]', list);
    var prev = 0, bad = false;
    for (var i = 0; i < rows.length; i++) {
      var id = parseInt(rows[i].getAttribute('data-id'), 10);
      if (!id) continue;
      if (id < prev) { bad = true; break; }
      prev = id;
    }
    if (!bad) return;
    var arr = rows.slice().sort(function (a, b) {
      return (parseInt(a.getAttribute('data-id'), 10) || 0) - (parseInt(b.getAttribute('data-id'), 10) || 0);
    });
    for (var j = 0; j < arr.length; j++) list.appendChild(arr[j]);
  }

  /* ============ تثبيت مكان القراءة ============ */
  function maxTop(l) { return l.scrollHeight - l.clientHeight; }
  function atBottom(l) { return (maxTop(l) - l.scrollTop) < 80; }

  function capture(l) {
    var lt = l.getBoundingClientRect().top;
    var rows = l.querySelectorAll('.chat-msg[data-id]');
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i].getBoundingClientRect();
      if (r.bottom > lt + 6) {
        sc.id = rows[i].getAttribute('data-id');
        sc.off = Math.round(r.top - lt);
        return;
      }
    }
  }
  function restore(l) {
    if (!l) return;
    if (sc.pinned) {
      if ((maxTop(l) - l.scrollTop) > 2) { l.style.scrollBehavior = 'auto'; l.scrollTop = l.scrollHeight; }
      return;
    }
    if (!sc.id) { capture(l); return; }
    var el = l.querySelector('.chat-msg[data-id="' + sc.id + '"]');
    if (!el) { capture(l); return; }
    var d = (el.getBoundingClientRect().top - l.getBoundingClientRect().top) - sc.off;
    if (Math.abs(d) > 1) { l.style.scrollBehavior = 'auto'; l.scrollTop += d; }
  }
  function bindScroll(l) {
    if (!l || l === sc.el) return;
    sc.el = l;
    if (!sc.id) sc.pinned = atBottom(l);
    l.addEventListener('scroll', function () {
      var user = (Date.now() - sc.userAt) < 350;
      if (user) sc.pinned = atBottom(l);
      /* أي تمرير وإحنا مش في آخر الشات = المستخدم بيقرا — نحدّث المرساة */
      if (!sc.pinned && !atBottom(l)) capture(l);
    }, { passive: true });
  }
  ['wheel', 'touchstart', 'touchmove', 'pointerdown', 'keydown'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      var l = st.list;
      if (!l || !e.target || !l.contains(e.target)) return;
      sc.userAt = Date.now();
    }, { passive: true, capture: true });
  });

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
      /* شبكة أمان: الرسالة اتقبلت من السيرفر — لو المربع لسه فيه نفس النص امسحه */
      var inp2 = document.getElementById(kind === 'dm' ? 'dmInput' : 'chatInput');
      if (inp2 && String(inp2.value || '').trim() === it.body.trim()) { inp2.value = ''; inp2.style.height = ''; }
      renderPending();
      setTimeout(settle, 1500);
      setTimeout(settle, 4000);
    }, function () { it.status = 'failed'; renderPending(); });
  }
  function track(kind, body, promise, retryFn) {
    /* المرفقات والرسايل الصوتية بتيجي بنص فاضي — مش هنعمل فقاعة فاضية */
    if (!String(body || '').trim()) return;
    var it = { id: 'p' + (++st.seq), kind: kind, body: String(body || ''), status: 'pending', retry: retryFn };
    st.pending.push(it);
    renderPending();
    Promise.resolve(promise).then(function (r) {
      if (!r || r.offline || (r && r.error && r.error !== 'empty')) {
        it.status = 'failed';
        /* app.js بيرجّع النص في المربع عند الفشل — بنفضّيه عشان الرسالة تبقى في فقاعة واحدة بزرار إعادة */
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
      var isDm = (name === 'dmSend');
      var kind = isDm ? 'dm' : 'chat';
      T[name] = function () {
        var args = Array.prototype.slice.call(arguments);
        /* dmSend(peer, body, file, replyTo) — النص هو الوسيط التاني مش الأول */
        var body = isDm ? args[1] : args[0];
        var p = orig.apply(this, args);
        track(kind, body, p, function () { return orig.apply(T, args); });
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

  /* ============ شريط «مفيش نت» ============ */
  function offlineBar() {
    var el = document.getElementById('chatOffline');
    var off = (navigator.onLine === false);
    var form = document.querySelector('.chat-form');
    if (!off || !form) { if (el) el.remove(); return; }
    if (el) return;
    el = document.createElement('div');
    el.id = 'chatOffline';
    el.className = 'chat-offline';
    el.textContent = 'مفيش نت — الرسايل مش هتتبعت دلوقتي. أول ما الشبكة ترجع جرّب تاني.';
    if (form.parentNode) form.parentNode.insertBefore(el, form);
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
        if (!document.body.classList.contains('chat-full')) {
          root.removeProperty('--chat-vh');
          root.removeProperty('--chat-vv-top');
          return;
        }
        root.setProperty('--chat-vh', Math.round(vv.height) + 'px');
        root.setProperty('--chat-vv-top', Math.round(vv.offsetTop) + 'px');
        /* لو كان واقف في آخر الشات، يفضل في آخره بعد ما الكيبورد يفتح */
        var l = st.list;
        if (l && nearBottom(l)) l.scrollTop = l.scrollHeight;
      });
    }
    vv.addEventListener('resize', apply);
    vv.addEventListener('scroll', apply);
  }

  /* ============ قايمة المحادثات + عدّاد غير المقروء ============ */
  function toNum(s) {
    var t = String(s || '').replace(/[\u0660-\u0669]/g, function (d) { return String(AR.indexOf(d)); });
    var m = t.match(/\d+/);
    return m ? parseInt(m[0], 10) : 0;
  }
  function enhanceThreads() {
    var list = document.querySelector('.conv-list');
    if (!list) return;
    var rows = list.querySelectorAll('.arow');
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i], has = false;
      var spans = r.querySelectorAll('span');
      for (var j = 0; j < spans.length; j++) {
        var bg = spans[j].style && spans[j].style.background;
        if (bg && /B3261E|179,\s*38,\s*30/i.test(bg)) { has = true; break; }
      }
      if (r.classList.contains('unread') !== has) r.classList.toggle('unread', has);
    }
  }

  /* رقم الرسايل الجديدة في عنوان التاب — بيبان لو التاب في الخلفية */
  var BASE_TITLE = document.title;
  function paintTitle() {
    var n = 0;
    var b = document.querySelector('#chatBtn .ubadge');
    if (b) n = toNum(b.textContent);
    var t = n > 0 ? '(' + ar(n) + ') ' + BASE_TITLE : BASE_TITLE;
    if (document.title !== t) document.title = t;
  }

  /* ============ حالة «مفيش محادثات»: نص صادق بدل ما يقول مفيش طلبة ============ */
  function fixThreadsEmpty() {
    var p = document.querySelector('.conv-list p.tiny');
    if (!p || p.getAttribute('data-fixed')) return;
    var t = (p.textContent || '').trim();
    if (t.indexOf('لسه مفيش محادثات') !== 0) return;
    p.setAttribute('data-fixed', '1');
    var T = window.TanwirDB;
    if (!T || !T.dmThreads) return;
    T.dmThreads().then(function (r) {
      if (r && r.error) { p.textContent = 'مش قادر أجيب المحادثات دلوقتي — جرّب تحديث الصفحة.'; return; }
      var rows = Array.isArray(r) ? r.filter(function (x) { return x && x.peer; }) : [];
      if (rows.length) p.textContent = 'فيه محادثات مش ظاهرة — حدّث الصفحة عشان تظهر.';
      else p.textContent = 'لسه مفيش محادثات ليك. افتح بروفايل أي زميل من الشات العام وابدأ محادثة معاه.';
    }).catch(function () { p.textContent = 'مش قادر أجيب المحادثات دلوقتي — جرّب تحديث الصفحة.'; });
  }

  /* ============ تمييز كلمة البحث ============ */
  function highlightSearch() {
    var body = document.getElementById('csearchBody');
    if (!body) return;
    var inp = document.getElementById('chatSearchIn');
    var q = inp ? String(inp.value || '').trim() : '';
    if (q.length < 2) return;
    var spans = body.querySelectorAll('.csearch-item span');
    for (var i = 0; i < spans.length; i++) {
      var el = spans[i];
      if (el.getAttribute('data-hq') === q) continue;
      var txt = el.textContent || '';
      var low = txt.toLowerCase(), ql = q.toLowerCase();
      var idx = low.indexOf(ql);
      el.setAttribute('data-hq', q);
      if (idx < 0) continue;
      var frag = document.createDocumentFragment();
      var pos = 0;
      while (idx >= 0) {
        frag.appendChild(document.createTextNode(txt.slice(pos, idx)));
        var mk = document.createElement('mark');
        mk.className = 'csh';
        mk.textContent = txt.slice(idx, idx + q.length);
        frag.appendChild(mk);
        pos = idx + q.length;
        idx = low.indexOf(ql, pos);
      }
      frag.appendChild(document.createTextNode(txt.slice(pos)));
      el.textContent = '';
      el.appendChild(frag);
    }
  }

  /* ============ التشغيل ============ */
  function enhance() {
    if (st.busy) return;
    st.busy = true;
    try {
      /* حاجات القايمة والعنوان لازم تشتغل حتى لو مفيش شات مفتوح */
      try { enhanceThreads(); } catch (e1) {}
      try { fixThreadsEmpty(); } catch (e4) {}
      try { highlightSearch(); } catch (e2) {}
      try { paintTitle(); } catch (e3) {}
      try { offlineBar(); } catch (e6) {}
      var list = document.getElementById('chatList') || document.getElementById('dmList');
      if (list) {
        st.list = list;
        bindScroll(list);
        orderRows(list);
        group(list);
        hydrateVoices();
        renderPending();
        settle();
        restore(list);
      }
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

    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('.jump-down') || t.closest('.chat-form .sendbtn')) { sc.pinned = true; sc.id = null; }
    }, true);

    document.addEventListener('submit', function (e) {
      var f = e.target;
      if (!f || (f.id !== 'chatForm' && f.id !== 'dmForm')) return;
      setTimeout(schedule, 0);
    }, true);

    new MutationObserver(function () {
      /* بنرجّع المكان فورًا جوه الـmicrotask — قبل ما المتصفح يرسم —
         عشان مفيش رفة وانت بتقرا ورسالة جديدة وصلت. */
      try {
        var l = st.list;
        if (l && l.isConnected && !sc.pinned && sc.id && atBottom(l) && (maxTop(l) - l.scrollTop) > 2) restore(l);
      } catch (e0) {}
      schedule();
    }).observe(document.body, { childList: true, subtree: true });
    schedule();

    var tries = 0;
    (function waitDb() {
      if (window.TanwirDB && window.TanwirDB.chatSend) { hookSend(); return; }
      if (++tries > 400) return;
      setTimeout(waitDb, 50);
    })();

    window.addEventListener('hashchange', schedule);
    window.addEventListener('online', function () { try { offlineBar(); } catch (e) {} });
    window.addEventListener('offline', function () { try { offlineBar(); } catch (e) {} });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
