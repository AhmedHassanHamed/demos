/* تنوير — boost.js
   طبقة تحفيز وبث فوري. ملف مستقل تمامًا: مفيش أي تعديل على app.js ولا على الداتابيز،
   ومفيش أي تغيير في دوال الإرسال أو الاستقبال — بنلفّها ونضيف واجهة على الشاشة بس.

   اللي بيعمله:
   ١) بث فوري: أول ما حد يبعت رسالة، التابات المفتوحة تعرف في نفس اللحظة
      (نفس قناة Supabase Realtime اللي المنصة فاتحاها للحضور). البولينج القديم بيفضل شبكة أمان.
   ٢) تحدي الأسبوع + أقرب منافس في صفحة الترتيب.
   ٣) دعوة أصحابك بأزرار مشاركة (واتساب/تليجرام/نسخ) في صفحة الترتيب والحساب.
   ٤) عدّاد غير المقروء في عنوان التاب.
*/
(function () {
  'use strict';
  if (window.__boost) return;
  window.__boost = true;

  var AR = '٠١٢٣٤٥٦٧٨٩';
  function arN(n) { return String(n == null ? 0 : n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function arCount(n, one, two, few, many) {
    n = Number(n) || 0;
    if (n === 0) return 'مفيش';
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return arN(n) + ' ' + few;
    return arN(n) + ' ' + many;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function DB() { return window.TanwirDB || null; }
  function loggedIn() { var d = DB(); return !!(d && d.session && d.session.token); }
  function hashView() { return String(location.hash || '').replace(/^#\/?/, '').split('?')[0]; }

  /* ============================================================
     ١) البث الفوري
     ============================================================ */
  var RTX = { sock: null, lastPoke: 0, sent: 0 };

  function rt() { return window.__rt || null; }

  function attachSocket() {
    var r = rt();
    if (!r || !r.ws || r.ws === RTX.sock) return;
    RTX.sock = r.ws;
    try { r.ws.addEventListener('message', onFrame); } catch (e) {}
  }

  /* المنصة نفسها بتقرأ الرسايل كل ٤ ثواني وهي فاتحة، وكل ٢٥ ثانية وهي في الخلفية.
     هنا بنخليها تقرا في نفس اللحظة: نطلب منها تحديث بحاجة هي بتعملها أصلاً لما
     التاب يرجع للشاشة (visibilitychange). مفيش أي دالة داخلية بتتنادى من بره. */
  function poke() {
    var now = Date.now();
    if (now - RTX.lastPoke < 2500) return;
    RTX.lastPoke = now;
    try { document.dispatchEvent(new Event('visibilitychange')); } catch (e) {}
  }

  function onFrame(ev) {
    var m;
    try { m = JSON.parse(ev.data); } catch (e) { return; }
    var name = m && m.event, pl = m && m.payload;
    if (!(name === 'msg' || (name === 'broadcast' && pl && pl.event === 'msg'))) return;
    RTX.sent++;
    var d = (name === 'msg' ? pl : (pl && pl.payload)) || {};
    var v = hashView();
    var looking = (d.k === 'dm')
      ? (v === 'chat' && document.querySelector('.conv-open .chat-msgs, .conv-open [data-dm]') && !document.hidden)
      : (v === 'chat' && !document.hidden);
    if (!looking && d.n) showToast('رسالة جديدة من ' + d.n);
    poke();
  }

  function myName() {
    var d = DB();
    if (!d || !d.session) return '';
    var s = d.session;
    return s.display || s.display_name || s.username || '';
  }

  function broadcast(kind, id, to) {
    var r = rt();
    if (!r || !r.ws || r.ws.readyState !== 1) return;
    r.ref = (r.ref || 0) + 1;
    var frame = {
      topic: r.topic, event: 'broadcast', ref: String(r.ref),
      payload: {
        type: 'broadcast', event: 'msg',
        payload: { k: kind, id: id || 0, to: to || null, n: myName(), at: Date.now() }
      }
    };
    try { r.ws.send(JSON.stringify(frame)); } catch (e) {}
  }

  /* بنلفّ الإرسال مرة واحدة بس، والنداء الأصلي زي ما هو */
  function wrapSends() {
    var d = DB();
    if (!d || d.__boostWrapped) return;
    d.__boostWrapped = true;
    ['chatSend', 'dmSend'].forEach(function (fn) {
      var orig = d[fn];
      if (typeof orig !== 'function') return;
      d[fn] = function () {
        var args = Array.prototype.slice.call(arguments);
        var peer = fn === 'dmSend' ? args[0] : null;
        var out = orig.apply(d, args);
        try {
          Promise.resolve(out).then(function (r) {
            if (!r || r.error || r.offline) return;
            broadcast(fn === 'dmSend' ? 'dm' : 'chat', r.id || r.message_id || 0, peer);
          }).catch(function () {});
        } catch (e) {}
        return out;
      };
    });
  }

  /* الإرسال في المنصة مش دايمًا بيروح على الدالة اللي على الكائن — ساعات بيبقى مرجع محفوظ،
     فبنمسك الطلب نفسه من fetch: أي نداء ناجح لـtanwir_chat_send أو tanwir_dm_send بنبثّه فورًا. */
  function wrapFetch() {
    if (window.__boostFetch || typeof window.fetch !== 'function') return;
    window.__boostFetch = true;
    var orig = window.fetch;
    window.fetch = function (input, init) {
      var url = '';
      try { url = typeof input === 'string' ? input : ((input && input.url) || ''); } catch (e) {}
      var isChat = url.indexOf('tanwir_chat_send') >= 0;
      var isDm = url.indexOf('tanwir_dm_send') >= 0;
      var out = orig.apply(this, arguments);
      if (!isChat && !isDm) return out;
      try {
        out.then(function (r) {
          if (!r || !r.ok) return;
          var peer = null;
          try { var b = JSON.parse((init && init.body) || '{}'); peer = b.p_to || null; } catch (e) {}
          broadcast(isDm ? 'dm' : 'chat', 0, peer);
        }).catch(function () {});
      } catch (e) {}
      return out;
    };
  }

  setInterval(function () { attachSocket(); wrapSends(); }, 1500);
  wrapFetch();
  document.addEventListener('DOMContentLoaded', function () { attachSocket(); wrapSends(); });

  /* ============================================================
     إزالة تبويب «ليلة الامتحان» من الواجهة والتنقل
     (التبويب بيتضاف من الكود بالجافاسكريبت للحساب المالك/الإدارة،
      فبنشيله من الشاشة ومن العنوان — مفيش أي لمس للمحتوى أو الداتا)
     ============================================================ */
  (function hideExamNight() {
    try {
      var st = document.createElement('style');
      st.id = 'boostHideExamNight';
      st.textContent = '#enTabBtn{display:none!important}';
      document.head.appendChild(st);
    } catch (e) {}
    function kill() {
      var b = document.getElementById('enTabBtn');
      if (b && b.parentNode) b.parentNode.removeChild(b);
      if (/^#\/?examnight/.test(location.hash || '')) {
        try { location.replace(location.pathname + location.search + '#/plan'); } catch (e) {}
      }
    }
    try { new MutationObserver(kill).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
    window.addEventListener('hashchange', kill);
    setInterval(kill, 1200);
  })();

  /* ============================================================
     ٤) عدّاد غير المقروء في عنوان التاب
     ============================================================ */
  var BASE_TITLE = document.title;
  function paintTitle() {
    var n = 0;
    ['.ubadge', '.notif-dot'].forEach(function (sel) {
      var el = $(sel);
      if (!el) return;
      var t = String(el.textContent || '').trim();
      if (!t || el.style.display === 'none' || el.hidden) return;
      n += parseInt(t.replace(/[^\d]/g, ''), 10) || 1;
    });
    var want = n ? '(' + n + '+) ' + BASE_TITLE : BASE_TITLE;
    if (document.title !== want) document.title = want;
  }
  setInterval(paintTitle, 2500);

  /* ============================================================
     ٢ + ٣) تحدي الأسبوع / أقرب منافس / دعوة
     ============================================================ */
  /* ===== تنبيه خفيف للرسالة الجديدة ===== */
  var toastEl = null, toastTimer = null;
  function showToast(text) {
    try {
      if (!toastEl) {
        toastEl = document.createElement('div');
        toastEl.id = 'boostToast';
        toastEl.style.cssText = 'position:fixed;inset-inline:12px;bottom:84px;z-index:9999;display:flex;justify-content:center;pointer-events:none';
        document.body.appendChild(toastEl);
      }
      toastEl.innerHTML = '<span style="background:var(--accent,#6E1F2E);color:#fff;padding:10px 16px;border-radius:999px;' +
        'font-family:var(--font,system-ui);font-size:.82rem;box-shadow:0 8px 24px -10px rgba(0,0,0,.5);max-width:92%;text-align:center">' +
        esc(text) + '</span>';
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { if (toastEl) toastEl.innerHTML = ''; }, 3500);
    } catch (e) {}
  }

  /* ===== الشات: متصل الآن + ابعت تحدي ===== */
  var CHALLENGE_TEXT = 'جرّب تحدي ٦٠ ثانية معايا على تنوير — أسرع إجابات صح في دقيقة: ';

  function onlineNames() {
    var r = rt();
    if (!r || !r.online) return [];
    return Object.keys(r.online).map(function (k) { return r.online[k]; }).filter(Boolean);
  }

  function injectChat(view) {
    /* شريط المتصلين */
    var head = view.querySelector('.chat-block .block-head');
    if (head && !head.querySelector('.boost-online')) {
      var names = onlineNames();
      var chip = document.createElement('span');
      chip.className = 'boost-online';
      chip.style.cssText = 'font-size:.72rem;color:var(--muted);background:var(--surface-2);border:1px solid var(--line);' +
        'padding:3px 9px;border-radius:999px;margin-inline-start:8px;white-space:nowrap';
      chip.textContent = names.length ? '● ' + arN(names.length) + ' متصل' : '● مفيش حد تاني';
      chip.title = names.join('، ');
      head.appendChild(chip);
    }
    /* زرار «ابعت تحدي» جنب مربع الكتابة */
    var inp = document.getElementById('chatInput');
    if (inp && !document.getElementById('boostChalBtn')) {
      var host = inp.parentNode;
      var b = document.createElement('button');
      b.type = 'button';
      b.id = 'boostChalBtn';
      b.className = 'btn sm ghost';
      b.style.cssText = 'margin-inline-start:6px;white-space:nowrap;flex:0 0 auto';
      b.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="vertical-align:-3px;margin-inline-end:5px">' +
        '<circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="1.7"/>' +
        '<circle cx="12" cy="12" r="4.5" fill="none" stroke="currentColor" stroke-width="1.7"/>' +
        '<circle cx="12" cy="12" r="1.3" fill="currentColor"/></svg>تحدي';
      b.title = 'ابعت تحدي ٦٠ ثانية لصاحبك';
      b.addEventListener('click', function (ev) {
        ev.preventDefault();
        var d = DB();
        if (!d || !d.session) return;
        var txt = CHALLENGE_TEXT + location.origin + location.pathname + '#/games';
        var peer = null;
        try {
          var m = String(location.hash || '').match(/[?&]p=([^&]+)/);
          if (m) peer = decodeURIComponent(m[1]);
        } catch (e) {}
        var call = peer && d.dmSend ? d.dmSend(peer, txt) : d.chatSend(txt);
        Promise.resolve(call).then(function (r) {
          if (r && !r.error && !r.offline) showToast('اتبعت التحدي');
          else showToast('مش قادر أبعت دلوقتي');
        }).catch(function () { showToast('مش قادر أبعت دلوقتي'); });
      });
      host.appendChild(b);
    }
  }

  /* ===== لينك التحدي جوّه الرسالة: بيتحوّل لزرار قابل للضغط ===== */
  var CHAL_OPEN = '#/games?c=60';

  function chalAnchor() {
    var a = document.createElement('a');
    a.className = 'boost-chal-link';
    a.href = CHAL_OPEN;
    a.textContent = 'افتح تحدي ٦٠ ثانية';
    a.addEventListener('click', function () { try { sessionStorage.setItem('boostChal', '60'); } catch (e) {} });
    return a;
  }

  function linkify(root) {
    if (!root || !root.querySelectorAll) return;
    var RE = /(https?:\/\/[^\s<>"'\u0600-\u06FF]+|#\/[a-zA-Z]+(?:\?[^\s<>"']*)?)/;
    var nodes = [];
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = w.nextNode())) {
      var v = n.nodeValue;
      if (!v || v.indexOf('/') < 0) continue;
      var p = n.parentNode;
      if (!p) continue;
      if (p.tagName === 'A') continue;
      if (p.className && String(p.className).indexOf('boost-') >= 0) continue;
      nodes.push(n);
    }
    nodes.forEach(function (t) {
      var v = t.nodeValue;
      var frag = document.createDocumentFragment();
      var rest = v, guard = 0;
      while (rest && guard++ < 6) {
        var m = rest.match(RE);
        if (!m) break;
        var before = rest.slice(0, m.index);
        if (before) frag.appendChild(document.createTextNode(before));
        var url = m[1];
        var after = rest.slice(m.index + url.length);
        if (url.indexOf('/games') >= 0) {
          frag.appendChild(chalAnchor());
        } else {
          var a = document.createElement('a');
          a.className = 'boost-link';
          a.textContent = url;
          if (url.charAt(0) === '#') a.href = url;
          else { a.href = url; a.target = '_blank'; a.rel = 'noopener'; }
          frag.appendChild(a);
        }
        rest = after.replace(/^[\s:：]+/, '');
      }
      if (rest) frag.appendChild(document.createTextNode(rest));
      if (frag.childNodes.length) t.parentNode.replaceChild(frag, t);
    });
  }

  var lk = { root: null, obs: null, at: 0 };
  function watchChat(view) {
    var box = view.querySelector('.chat-msgs') || view.querySelector('.conv-open');
    if (!box) return;
    linkify(box);
    if (lk.root === box && lk.obs) return;
    lk.root = box;
    try { if (lk.obs) lk.obs.disconnect(); } catch (e) {}
    lk.obs = new MutationObserver(function () {
      var now = Date.now();
      if (now - lk.at < 300) return;
      lk.at = now;
      try { linkify(lk.root); } catch (e) {}
    });
    try { lk.obs.observe(box, { childList: true, subtree: true }); } catch (e) {}
  }

  /* لو اللينك اتفتح على #/games?c=60 نبدأ تحدي الدقيقة على طول */
  function autoStartChallenge() {
    var want = false;
    try { want = sessionStorage.getItem('boostChal') === '60'; } catch (e) {}
    if (!want && /[?&]c=60/.test(String(location.hash || ''))) want = true;
    if (!want) return;
    var tries = 0;
    var t = setInterval(function () {
      var btn = document.querySelector('[data-act="game60go"]');
      if (!btn) {
        var cards = document.querySelectorAll('.game-card');
        for (var i = 0; i < cards.length; i++) {
          if (/تحدي\s*60/.test(cards[i].textContent || '')) { btn = cards[i].querySelector('button'); break; }
        }
      }
      if (btn) {
        try { btn.click(); } catch (e) {}
        try { sessionStorage.removeItem('boostChal'); } catch (e) {}
        clearInterval(t);
        return;
      }
      if (++tries > 25) clearInterval(t);
    }, 300);
  }

  var TIERS = [100, 300, 600];
  /* مفتاح publishable (نفس اللي في المنصة، مش سر) — بنستخدمه لنداء ترتيب الألعاب */
  var SB_URL = 'https://onyafowdxqsfszzjxqbk.supabase.co';
  var SB_KEY = 'sb_publishable_8pKrfP5xe1DRe-Yz_l9Gug_iFe5DnqH';
  var gb = { week: null, all: null, at: 0 };

  function gameBoard(period) {
    return fetch(SB_URL + '/rest/v1/rpc/tanwir_game_board', {
      method: 'POST',
      headers: { 'apikey': SB_KEY, 'Authorization': 'Bearer ' + SB_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_period: period || 'all' })
    }).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; });
  }

  function gameBoardCard() {
    var rows = (gb.week && gb.week.length) ? gb.week : (gb.all || []);
    var weekly = !!(gb.week && gb.week.length);
    var head = '<div class="bg-top"><b>أكثر اللاعبين' + (weekly ? ' الأسبوع ده' : '') + '</b>' +
      '<span>' + (rows.length ? 'من كل جولة في الألعاب — الترتيب بيتحسب من السيرفر' : 'لسه محدش لعب — كن أول واحد') + '</span></div>';
    if (!rows.length) {
      return '<div class="card boost-games boost-gb">' + head +
        '<div class="boost-share"><a class="btn sm primary" href="#/games">ابدأ جولة</a></div></div>';
    }
    var me = (DB().session && DB().session.username) || '';
    var list = rows.slice(0, 5).map(function (r, i) {
      var n = weekly ? (r.recent_plays || 0) : (r.plays || 0);
      var medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : String(i + 1);
      var rounds = n === 1 ? 'جولة واحدة' : n === 2 ? 'جولتين' : (arN(n) + ' ' + (n <= 10 ? 'جولات' : 'جولة'));
      return '<div class="gb-row' + (r.username === me ? ' is-me' : '') + '">' +
        '<span class="gb-rank">' + medal + '</span>' +
        '<span class="gb-name">' + esc(r.display_name || r.username) + (r.username === me ? ' <em>أنت</em>' : '') + '</span>' +
        '<span class="gb-n">' + rounds + '</span></div>';
    }).join('');
    return '<div class="card boost-games boost-gb">' + head + '<div class="gb-list">' + list + '</div>' +
      '<p class="tiny">اللعب مش بياخد نقاط الترتيب — النقاط من المراحل. بس اللعب بيرفع مزاجك قبل المذاكرة.</p></div>';
  }

  var data = { stats: null, board: null, invite: null, at: 0, busy: false, failed: false };

  function weekLeft() {
    /* الأسبوع عندنا بيقفل آخر الجمعة */
    var d = new Date().getDay(); /* 0=الأحد … 5=الجمعة */
    return (5 - d + 7) % 7;
  }

  function loadData(cb) {
    if (!loggedIn()) { cb(); return; }
    var d = DB();
    var jobs = [];
    if (!data.stats && d.myStats) jobs.push(Promise.resolve(d.myStats()).then(function (r) { if (r && !r.error && !r.offline) data.stats = r; }).catch(function () {}));
    if (!data.board && d.board) jobs.push(Promise.resolve(d.board('week')).then(function (r) { if (Array.isArray(r)) data.board = r; }).catch(function () {}));
    if (!data.invite && d.invite) jobs.push(Promise.resolve(d.invite()).then(function (r) { if (r && !r.error && !r.offline) data.invite = r; }).catch(function () {}));
    if (!jobs.length) { cb(); return; }
    if (data.busy) { cb(); return; }
    data.busy = true;
    Promise.all(jobs).then(function () { data.busy = false; data.at = Date.now(); cb(); }, function () { data.busy = false; cb(); });
  }

  function weekPoints() {
    if (data.stats && data.stats.week != null) return Number(data.stats.week) || 0;
    return 0;
  }

  function challengeCard() {
    var pts = weekPoints();
    var hit = 0;
    TIERS.forEach(function (t) { if (pts >= t) hit++; });
    var done = hit >= TIERS.length;
    var next = done ? TIERS[TIERS.length - 1] : TIERS[hit];
    var prev = hit ? TIERS[hit - 1] : 0;
    var pct = done ? 100 : Math.max(0, Math.min(100, Math.round((pts - prev) / Math.max(1, next - prev) * 100)));
    var left = weekLeft();
    var when = left === 0 ? 'آخر يوم — النهاردة الجمعة' : 'باقي ' + arN(left) + ' ' + (left === 1 ? 'يوم' : left === 2 ? 'يومين' : 'أيام');
    var line = done
      ? 'وصلت لأعلى هدف الأسبوع — كمّل فوق كده عشان تفضل رقم ١'
      : 'فاضل ' + arN(Math.max(0, next - pts)) + ' نقطة توصل ' + arN(next);
    return '<div class="card boost-chal">' +
      '<div class="bc-head"><span class="bc-tag">تحدي الأسبوع</span><span class="bc-when">' + when + '</span></div>' +
      '<div class="bc-goal"><b>' + arN(pts) + ' نقطة</b><span>' + line + '</span></div>' +
      '<div class="bar bc-bar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="bc-steps">' + TIERS.map(function (t) {
        return '<span class="bc-step' + (pts >= t ? ' on' : '') + '">' + (pts >= t ? '✓ ' : '') + arN(t) + '</span>';
      }).join('') + '</div>' +
      '<p class="tiny bc-note">اللي يوصل ٣٠٠ نقطة في الأسبوع بياخد شارة «أسبوع قوي»، واللي يفضل رقم ١ آخر الجمعة بياخد «الأول أسبوعيًا».</p>' +
      '<div class="bc-actions"><a class="btn sm" href="#/games">العب تحدي ٦٠ ثانية</a>' +
      '<a class="btn sm ghost" href="#/stages">كمّل مرحلة</a></div>' +
      '</div>';
  }

  function rivalCard() {
    var rows = data.board || [];
    if (!rows.length) return '';
    var user = (DB().session && DB().session.username) || '';
    var idx = -1, i;
    for (i = 0; i < rows.length; i++) { if (rows[i] && rows[i].username === user) { idx = i; break; } }
    if (idx < 0) return '';
    var mine = rows[idx];
    if (idx === 0) {
      var second = rows[1];
      if (!second) return '';
      return '<div class="card boost-rival"><div class="br-top"><span class="br-ico">👑</span><div>' +
        '<b>إنت رقم ١ في ترتيب الأسبوع</b>' +
        '<span>فاضل ' + arN(Math.max(0, (mine.points || 0) - (second.points || 0))) + ' نقطة قبل ' + esc(second.display_name || second.username) + ' — شدّ حيلك لحد آخر الجمعة.</span>' +
        '</div></div></div>';
    }
    var up = rows[idx - 1];
    var gap = Math.max(0, (up.points || 0) - (mine.points || 0));
    return '<div class="card boost-rival"><div class="br-top"><span class="br-ico">🎯</span><div>' +
      '<b>أقرب واحد قدامك: ' + esc(up.display_name || up.username) + '</b>' +
      '<span>فاضل ' + arN(gap) + ' ' + (gap === 1 ? 'نقطة' : gap === 2 ? 'نقطتين' : (gap <= 10 ? 'نقاط' : 'نقطة')) + ' تعدّيه. مرحلة واحدة بتعدّي كتير.</span>' +
      '</div></div><div class="br-pts"><span>أنت <b>' + arN(mine.points || 0) + '</b></span>' +
      '<span>' + esc(up.display_name || up.username) + ' <b>' + arN(up.points || 0) + '</b></span></div></div>';
  }

  function shareRow(code) {
    var link = location.origin + location.pathname + '?ref=' + encodeURIComponent(code);
    var txt = 'تعالى ذاكر معايا على تنوير — منصة تانية ثانوي الأزهري: خطة وملخصات وبنك أسئلة وترتيب. سجّل من اللينك: ' + link;
    return '<div class="boost-share">' +
      '<a class="btn sm primary" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(txt) + '">واتساب</a>' +
      '<a class="btn sm" target="_blank" rel="noopener" href="https://t.me/share/url?url=' + encodeURIComponent(link) + '&text=' + encodeURIComponent('تعالى ذاكر معايا على تنوير') + '">تليجرام</a>' +
      '<button class="btn sm ghost" type="button" data-boost="copy" data-link="' + esc(link) + '">انسخ اللينك</button></div>';
  }

  function inviteCard() {
    var d = data.invite;
    if (!d || !d.code) return '';
    return '<div class="card boost-inv"><div class="bi-head"><b>جيب صاحبك وخدوا نقاط</b>' +
      '<span>' + arCount(d.verified, 'صاحب واحد اتأكد من لينكك', 'صاحبين اتأكدوا من لينكك', 'أصحاب اتأكدوا من لينكك', 'صاحب اتأكد من لينكك') + ' · ' + arN(d.points || 0) + ' نقطة من الدعوات</span></div>' +
      shareRow(d.code) +
      '<p class="tiny">صاحبك بيكسب نقاط أول امتحان كامل يخلّصه، وإنت بتاخد نقاط مرة واحدة لكل صاحب (بحد أقصى ٣ في الأسبوع).</p></div>';
  }

  function copyText(t) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t);
    } catch (e) {}
    try {
      var ta = document.createElement('textarea');
      ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
    } catch (e) {}
    return Promise.resolve();
  }

  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('[data-boost="copy"]');
    if (!b) return;
    e.preventDefault();
    copyText(b.getAttribute('data-link') || '');
    var old = b.textContent;
    b.textContent = 'اتنسخ ✓';
    setTimeout(function () { b.textContent = old; }, 1600);
  }, true);

  /* ===== الحقن في صفحة الترتيب ===== */
  function injectRank(view) {
    if (view.querySelector('.boost-rank')) return;
    var meCard = view.querySelector('.me-card');
    if (!meCard) return;
    var box = document.createElement('div');
    box.className = 'boost-rank';
    box.innerHTML = challengeCard() + rivalCard() + inviteCard();
    meCard.parentNode.insertBefore(box, meCard.nextSibling);
  }

  /* ===== أزرار المشاركة في كارت الدعوة بصفحة الحساب ===== */
  function injectProfile(view) {
    var card = view.querySelector('.invite-card');
    if (!card || card.querySelector('.boost-share')) return;
    var input = card.querySelector('#inviteLink');
    var val = input && input.value ? input.value : '';
    var m = val.match(/[?&]ref=([A-Za-z0-9]+)/);
    if (!m) return;
    card.insertAdjacentHTML('beforeend', shareRow(m[1]));
  }

  var GAMES_GOAL = 5;
  function myWeekPlays() {
    var me = (DB() && DB().session && DB().session.username) || '';
    if (!me || !gb.week) return null;
    for (var i = 0; i < gb.week.length; i++) {
      if (gb.week[i].username === me) return { plays: gb.week[i].recent_plays || 0, rank: i + 1 };
    }
    return { plays: 0, rank: 0 };
  }

  function weeklyGameCard() {
    var me = myWeekPlays();
    var plays = me ? me.plays : 0;
    var done = plays >= GAMES_GOAL;
    var pct = Math.min(100, Math.round(plays / GAMES_GOAL * 100));
    var top = (gb.week && gb.week[0]) ? gb.week[0] : null;
    var myname = (DB() && DB().session && DB().session.username) || '';
    var head = '<div class="bg-top"><b>تحدي الألعاب الأسبوعي</b><span>' +
      (done ? 'خلصته — برافو عليك' : 'العب ' + arN(GAMES_GOAL) + ' جولات الأسبوع ده') + '</span></div>';
    var bar = loggedIn()
      ? '<div class="boost-goal"><div class="boost-goal-bar"><i style="width:' + pct + '%"></i></div>' +
        '<span class="boost-goal-n">' + arN(plays) + ' من ' + arN(GAMES_GOAL) + '</span></div>'
      : '';
    var line = '';
    if (me && me.rank) {
      line = '<p class="tiny">أنت رقم ' + arN(me.rank) + ' في ترتيب الألعاب الأسبوع ده' +
        (top && top.username !== myname ? ' — وبطل الأسبوع دلوقتي: ' + esc(top.display_name || top.username) : '') + '.</p>';
    } else if (top) {
      line = '<p class="tiny">بطل الأسبوع دلوقتي: ' + esc(top.display_name || top.username) + ' — تلحقوا؟</p>';
    }
    var cta = loggedIn()
      ? '<button class="btn sm primary" data-boost-go="1" type="button">ابدأ تحدي ٦٠ ثانية</button>' +
        '<a class="btn sm ghost" href="#/rank">تحدي الأسبوع بالنقاط</a>'
      : '<a class="btn sm primary" href="#/profile">سجّل دخول وابدأ</a>';
    return '<div class="card boost-games boost-goal-card">' + head + bar + line +
      '<div class="boost-share">' + cta + '</div></div>';
  }

  function wireGoal(root) {
    var b = root.querySelector('[data-boost-go]');
    if (!b || b.__wired) return;
    b.__wired = true;
    b.addEventListener('click', function () {
      var t = document.querySelector('[data-act="game60go"]');
      if (t) { try { t.click(); } catch (e) {} }
    });
  }

  function injectGames(view) {
    if (view.querySelector('.boost-games')) return;
    var sec = view.querySelector('section') || view;
    if (!gb.week && !gb.all) {
      Promise.all([gameBoard('week'), gameBoard('all')]).then(function (r) {
        gb.week = r[0] || []; gb.all = r[1] || []; gb.at = Date.now();
        var w = document.querySelector('.boost-gb-wrap');
        if (w) { try { w.innerHTML = gameBoardCard(); } catch (e) {} }
        var g2 = document.querySelector('.boost-goal-wrap');
        if (g2) { try { g2.innerHTML = weeklyGameCard(); wireGoal(g2); } catch (e) {} }
      });
    }
    var pts = loggedIn() ? weekPoints() : 0;
    var left = weekLeft();
    var box = document.createElement('div');
    box.className = 'card boost-games';
    box.innerHTML = '<div class="bg-top"><b>اللعب بيفتح المزاج للمذاكرة</b>' +
      '<span>' + (pts ? 'عندك ' + arN(pts) + ' نقطة الأسبوع ده' : 'ابدأ بجولة سريعة') + ' · ' +
      (left === 0 ? 'آخر يوم للتحدي' : 'باقي ' + arN(left) + ' أيام على آخر الأسبوع') + '</span></div>' +
      '<p class="tiny">جرب «تحدي ٦٠ ثانية» أو «تحدي ١ ضد ١» مع صاحبك — وبعدها ابعتله نتيجتك على واتساب.</p>' +
      '<div class="boost-share"><a class="btn sm" href="#/rank">شوف ترتيبك</a>' +
      '<a class="btn sm ghost" target="_blank" rel="noopener" href="https://wa.me/?text=' +
      encodeURIComponent('بذاكر على تنوير وفيه ألعاب تحدي حلوة — تعالى نتنافس: ' + location.origin + location.pathname) + '">ابعت لصاحبك</a></div>';
    var first = sec.firstElementChild;
    var goalBox = document.createElement('div');
    goalBox.className = 'boost-goal-wrap';
    goalBox.innerHTML = weeklyGameCard();
    sec.insertBefore(goalBox, first || null);
    try { wireGoal(goalBox); } catch (e) {}
    sec.insertBefore(box, goalBox.nextSibling);
    var boardBox = document.createElement('div');
    boardBox.className = 'boost-gb-wrap';
    boardBox.innerHTML = gameBoardCard();
    sec.insertBefore(boardBox, box.nextSibling);
  }

  var busy = false;
  function tick() {
    if (busy) return;
    var view = document.getElementById('view');
    if (!view) return;
    var v = hashView();
    if (v !== 'rank' && v !== 'profile' && v !== 'games' && v !== 'chat') return;
    if (!loggedIn() && v !== 'games') return;
    if (v === 'chat') { try { injectChat(view); } catch (e) {} try { watchChat(view); } catch (e) {} return; }
    busy = true;
    var need = (v === 'rank' || v === 'games') && (!data.stats || Date.now() - data.at > 120000);
    var run = function () {
      busy = false;
      try {
        if (v === 'rank') injectRank(view);
        else if (v === 'profile') injectProfile(view);
        else { injectGames(view); try { autoStartChallenge(); } catch (e) {} }
      } catch (e) {}
    };
    if (need) loadData(run); else run();
  }

  function start() {
    var view = document.getElementById('view');
    if (!view) { setTimeout(start, 400); return; }
    new MutationObserver(function () { setTimeout(tick, 50); }).observe(view, { childList: true });
    window.addEventListener('hashchange', function () { setTimeout(tick, 120); setTimeout(autoStartChallenge, 320); });
    setTimeout(tick, 900);
    setTimeout(autoStartChallenge, 1200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
