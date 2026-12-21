/* مذاكرة — تطبيق واحد، بياناتك على جهازك، بدون خادم */
(function () {
  'use strict';

  /* نسخة الملف — بتتحدّث أوتوماتيك من tools/bump.py */
  var BUILD = '87f70773a0';

  /* ============ helpers ============ */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var DAY = 86400000;
  function pad(n) { return String(n).padStart(2, '0'); }
  function dstr(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function todayStr() { return dstr(new Date()); }
  function parseD(s) { var a = String(s).split('-').map(Number); return new Date(a[0], a[1] - 1, a[2]); }
  function addDays(s, n) { var d = parseD(s); d.setDate(d.getDate() + n); return dstr(d); }
  function diffDays(a, b) { return Math.round((parseD(b) - parseD(a)) / DAY); }
  var AR_LONG = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });
  var AR_MD = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long' });
  var AR_FULL = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
  var AR_WD = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long' });
  function ar(n, one, two, few, many) {
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return few;
    return many;
  }
  function minsLabel(m) {
    m = Math.round(m);
    if (m < 60) return m + ' ' + ar(m, 'دقيقة', 'دقيقتين', 'دقائق', 'دقيقة');
    var h = Math.floor(m / 60), r = m % 60;
    var out = h + ' ' + ar(h, 'ساعة', 'ساعتين', 'ساعات', 'ساعة');
    if (r) out += ' و' + r + ' ' + ar(r, 'دقيقة', 'دقيقتين', 'دقائق', 'دقيقة');
    return out;
  }
  function daysLeftLabel(n) {
    if (n < 0) return 'انتهى';
    if (n === 0) return 'النهاردة';
    if (n === 1) return 'باقي يوم';
    if (n === 2) return 'باقي يومين';
    if (n <= 10) return 'باقي ' + n + ' أيام';
    return 'باقي ' + n + ' يومًا';
  }
  function uid() { return Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ============ storage ============ */
  var KEY = 'muzakara.v1';
  var COLORS = ['#8C3A46', '#B0863C', '#6E4E86', '#3F7A6E', '#A85A2E', '#7A4B6B', '#5C6E8C', '#9A6A3A'];
  var memory = null;

  function blank() {
    return {
      v: 1,
      created: todayStr(),
      subjects: [],
      name: '',
      branch: '',
      dailyHours: 3,
      done: {},
      xp: 0,
      streak: { count: 0, last: null },
      activeDays: {},
      custom: [],
      results: [],
      materials: [],
      theme: 'auto'
    };
  }
  function load() {
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { raw = null; }
    if (!raw && memory) return memory;
    if (!raw) return blank();
    try {
      var s = JSON.parse(raw);
      var base = blank();
      for (var k in base) if (!(k in s)) s[k] = base[k];
      if (!Array.isArray(s.subjects)) s.subjects = [];
      return s;
    } catch (e) { return blank(); }
  }
  var state = load();
  (function captureRef() {
    try {
      var m = location.search.match(/[?&]ref=([A-Za-z0-9]+)/);
      if (m && m[1]) { state.refCode = m[1].toLowerCase(); save(); }
    } catch (e) { /* ignore */ }
  })();

  function save() {
    memory = state;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private mode */ }
  }

  /* ============ question bank (sample) ============ */
  /* عيّنة توضيحية صغيرة — الطالب يضيف أسئلته من الشاشة نفسها */
  var SUBJECT_KEYS = [
    { id: 'math', name: 'رياضيات', color: '#1F6FB2' },
    { id: 'physics', name: 'فيزياء', color: '#8A5CF6' }
  ];
  var BANK = [
    { s: 'math', c: 'الجبر', q: 'ما حل المعادلة 2س + 6 = 14؟', o: ['2', '4', '7', '10'], a: 1, w: '2س = 8 إذن س = 4.' },
    { s: 'math', c: 'الجبر', q: 'إذا كانت س − 3 > 5، فما أصغر قيمة صحيحة ممكنة لـ س؟', o: ['6', '7', '8', '9'], a: 3, w: 'س > 8، وأصغر عدد صحيح أكبر من 8 هو 9.' },
    { s: 'math', c: 'الجبر', q: 'ما قيمة لوغاريتم 100 للأساس 10؟', o: ['1', '2', '10', '100'], a: 1, w: '10² = 100، إذن اللوغاريتم = 2.' },
    { s: 'math', c: 'الجبر', q: 'المتتابعة الحسابية 3، 7، 11، … ما حدها العاشر؟', o: ['36', '39', '40', '43'], a: 1, w: 'ح₁ = 3، د = 4، إذن ح₁₀ = 3 + 9×4 = 39.' },
    { s: 'math', c: 'الهندسة', q: 'مجموع قياسات زوايا أي مثلث يساوي:', o: ['90°', '180°', '270°', '360°'], a: 1, w: 'مجموع زوايا المثلث 180 درجة في الهندسة الإقليدية.' },
    { s: 'math', c: 'الهندسة', q: 'في مثلث قائم، طول الوتر 5 سم وأحد الضلعين 3 سم. ما طول الضلع الثالث؟', o: ['2 سم', '4 سم', '8 سم', '√34 سم'], a: 1, w: 'من نظرية فيثاغورس: 5² − 3² = 16، والجذر = 4.' },
    { s: 'math', c: 'الهندسة', q: 'مساحة دائرة نصف قطرها 7 سم (باعتبار π = 22/7) تساوي:', o: ['44 سم²', '49 سم²', '154 سم²', '308 سم²'], a: 2, w: 'المساحة = π نق² = 22/7 × 49 = 154 سم².' },
    { s: 'math', c: 'الهندسة', q: 'ما ميل المستقيم المار بالنقطتين (1، 2) و(3، 6)؟', o: ['1', '2', '3', '4'], a: 1, w: 'الميل = (6 − 2) ÷ (3 − 1) = 2.' },
    { s: 'math', c: 'حساب المثلثات', q: 'ما قيمة جا 30°؟', o: ['0.5', '0.707', '0.866', '1'], a: 0, w: 'جا 30° = ½ = 0.5.' },
    { s: 'math', c: 'التفاضل', q: 'ما مشتقة الدالة د(س) = س²؟', o: ['س', '2س', 'س² ÷ 2', '2'], a: 1, w: 'مشتقة س² بالنسبة لـ س = 2س.' },
    { s: 'physics', c: 'الميكانيكا', q: 'ما وحدة قياس القوة في النظام الدولي؟', o: ['الجول', 'النيوتن', 'الواط', 'الأمبير'], a: 1, w: 'القوة تُقاس بالنيوتن (كجم·م/ث²).' },
    { s: 'physics', c: 'الميكانيكا', q: '«الجسم الساكن يبقى ساكنًا ما لم تؤثر عليه قوة محصلة» — هذا نص قانون نيوتن:', o: ['الأول', 'الثاني', 'الثالث', 'الجذب العام'], a: 0, w: 'قانون نيوتن الأول هو قانون القصور الذاتي.' },
    { s: 'physics', c: 'الميكانيكا', q: 'التسارع يساوي:', o: ['تغير السرعة ÷ الزمن', 'السرعة × الزمن', 'المسافة ÷ الزمن', 'القوة × المسافة'], a: 0, w: 'التسارع = معدل تغير السرعة بالنسبة للزمن.' },
    { s: 'physics', c: 'الميكانيكا', q: 'الوزن يساوي:', o: ['الكتلة × عجلة الجاذبية', 'الكتلة ÷ الحجم', 'الكتلة × السرعة', 'القوة × المسافة'], a: 0, w: 'الوزن = الكتلة × عجلة الجاذبية الأرضية (تقريبًا 9.8 م/ث²).' },
    { s: 'physics', c: 'الميكانيكا', q: 'الطاقة الحركية لجسم تساوي:', o: ['½ ك ع²', 'ك ع', '½ ك ع', 'ك ع²'], a: 0, w: 'طاقة الحركة = ½ × الكتلة × مربع السرعة.' },
    { s: 'physics', c: 'الميكانيكا', q: 'الضغط يساوي:', o: ['القوة × المساحة', 'القوة ÷ المساحة', 'المساحة ÷ القوة', 'القوة ÷ الزمن'], a: 1, w: 'الضغط = القوة العمودية ÷ المساحة.' },
    { s: 'physics', c: 'الكهرباء', q: 'الجهاز المستخدم لقياس شدة التيار الكهربي هو:', o: ['الفولتميتر', 'الأميتر', 'الأوميتر', 'الترمومتر'], a: 1, w: 'الأميتر يقيس شدة التيار، ويُوصل على التوالي.' },
    { s: 'physics', c: 'الكهرباء', q: 'تُقاس المقاومة الكهربية بوحدة:', o: ['الفولت', 'الأمبير', 'الأوم', 'الواط'], a: 2, w: 'المقاومة تُقاس بالأوم (Ω).' },
    { s: 'physics', c: 'الكهرباء', q: 'وحدة قياس القدرة الكهربية هي:', o: ['الجول', 'الواط', 'الكولوم', 'الأوم'], a: 1, w: 'القدرة تُقاس بالواط = جول/ثانية.' },
    { s: 'physics', c: 'الضوء والموجات', q: 'سرعة الضوء في الفراغ تقريبًا:', o: ['3 × 10⁶ م/ث', '3 × 10⁸ م/ث', '3 × 10⁵ م/ث', '3 × 10¹⁰ م/ث'], a: 1, w: 'سرعة الضوء في الفراغ ≈ 300,000 كم/ث = 3 × 10⁸ م/ث.' }
  ];

  /* ============ plan engine ============ */
  function subjectById(id) {
    for (var i = 0; i < state.subjects.length; i++) if (state.subjects[i].id === id) return state.subjects[i];
    return null;
  }
  function colorOf(s) { return (s && s.color) || COLORS[0]; }
  function activeOn(date) {
    return state.subjects.filter(function (s) { return s.exam && s.exam >= date; });
  }
  function urgency(date, s) {
    var dl = Math.max(diffDays(date, s.exam), 0);
    return 1 / Math.pow(dl + 1, 1.15);
  }
  function allocate(date, debt) {
    var act = activeOn(date);
    if (!act.length) return {};
    var total = Math.round(state.dailyHours * 60);
    var items = act.map(function (s) {
      var boost = 1;
      if (debt && debt[s.id]) boost += Math.min(debt[s.id] / Math.max(total, 60), 1.1);
      return { s: s, w: urgency(date, s) * boost };
    });
    var sum = items.reduce(function (a, b) { return a + b.w; }, 0) || 1;
    var minPer = total >= act.length * 20 ? 20 : 10;
    var alloc = {}, rest = Math.max(total - minPer * act.length, 0);
    items.forEach(function (it) { alloc[it.s.id] = minPer; });
    items.forEach(function (it) { alloc[it.s.id] += Math.round(rest * it.w / sum / 5) * 5; });
    var drift = total - Object.keys(alloc).reduce(function (a, k) { return a + alloc[k]; }, 0);
    if (drift !== 0) {
      var big = items.slice().sort(function (a, b) { return b.w - a.w; })[0].s.id;
      alloc[big] = Math.max(0, alloc[big] + drift);
    }
    return alloc;
  }
  function doneMinutes(date, sid) {
    var sum = 0, pre = date + '|' + sid + '|';
    for (var k in state.done) {
      if (k.indexOf(pre) === 0 && state.done[k] && state.done[k].min) sum += state.done[k].min;
    }
    return sum;
  }
  function debts() {
    var out = {}, today = todayStr(), d = state.created || today, guard = 0;
    var active = state.activeDays || {};
    while (d < today && guard++ < 500) {
      if (active[d]) {
        var alloc = allocate(d, null);
        for (var sid in alloc) {
          var miss = Math.max(0, alloc[sid] - doneMinutes(d, sid));
          if (miss > 0) out[sid] = (out[sid] || 0) + miss;
        }
      }
      d = addDays(d, 1);
    }
    for (var k in out) out[k] = Math.min(out[k], 600);
    return out;
  }
  function splitBlocks(m) {
    if (m <= 50) return m > 0 ? [m] : [];
    var n = Math.ceil(m / 50), each = Math.round(m / n / 5) * 5;
    var blocks = [], left = m;
    for (var i = 0; i < n; i++) {
      var b = (i === n - 1) ? left : Math.min(each, left - 5 * (n - 1 - i));
      if (b > 0) { blocks.push(b); left -= b; }
    }
    return blocks;
  }
  function sessionsFor(date) {
    var debt = date >= todayStr() ? debts() : null;
    var alloc = allocate(date, debt);
    var order = Object.keys(alloc).sort(function (a, b) {
      return (alloc[b] - alloc[a]) || (state.subjects.findIndex(function (s) { return s.id === a; }) - state.subjects.findIndex(function (s) { return s.id === b; }));
    });
    var blocks = {};
    order.forEach(function (sid) { blocks[sid] = splitBlocks(alloc[sid]); });
    var maxLen = Math.max.apply(null, [0].concat(order.map(function (sid) { return blocks[sid].length; })));
    var out = [];
    for (var i = 0; i < maxLen; i++) {
      order.forEach(function (sid) {
        if (blocks[sid][i]) {
          out.push({ key: date + '|' + sid + '|' + i, sid: sid, minutes: blocks[sid][i], n: i + 1 });
        }
      });
    }
    return out;
  }
  function dayTotal(date) {
    return sessionsFor(date).reduce(function (a, s) { return a + s.minutes; }, 0);
  }

  /* ============ progress ============ */
  function xpFloor(l) { return 80 * (l - 1) * l / 2; }
  function levelInfo() {
    var l = 1;
    while (state.xp >= xpFloor(l + 1) && l < 99) l++;
    var cur = xpFloor(l), next = xpFloor(l + 1);
    return { level: l, pct: next > cur ? Math.round((state.xp - cur) / (next - cur) * 100) : 100, next: next };
  }
  function addXp(n) {
    state.xp = Math.max(0, (state.xp || 0) + n);
    save();
    paintStats();
    syncScore();
  }
  function syncScore() {
    var B = window.MZKBackend;
    if (B && typeof B.submit === 'function') {
      try { B.submit({ name: 'أنت', points: state.xp || 0, streak: (state.streak && state.streak.count) || 0 }); } catch (e) { /* offline */ }
    }
  }
  function touchStreak() {
    var t = todayStr(), y = addDays(t, -1), s = state.streak || { count: 0, last: null };
    if (s.last === t) return;
    s.count = s.last === y ? (s.count || 0) + 1 : 1;
    s.last = t;
    state.streak = s;
    save();
    paintStats(true);
  }

  /* ============ chrome ============ */
  function paintStats(pulse) {
    var s = state.streak || { count: 0 };
    $('#streakNum').textContent = s.last === todayStr() ? (s.count || 0) : (s.last === addDays(todayStr(), -1) ? (s.count || 0) : 0);
    var li = levelInfo();
    $('#levelNum').textContent = li.level;
    $('#levelChip').title = 'مستوى ' + li.level + ' · ' + state.xp + ' نقطة';
    if (pulse) {
      $('#streakChip').classList.remove('pulse');
      $('#levelChip').classList.remove('pulse');
      void $('#streakChip').offsetWidth;
      $('#streakChip').classList.add('pulse');
    }
  }
  var toastTimer = null;
  function toast(msg) {
    var t = $('#toast');
    t.innerHTML = '<span>' + esc(msg) + '</span>';
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }
  function applyTheme() {
    var pref = state.theme || 'auto';
    var dark = pref === 'dark' || (pref === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    if (typeof window.applyBrand === 'function') window.applyBrand(dark ? 'dark' : 'light');
    var meta = document.querySelector('meta[name=theme-color]');
    if (meta) meta.setAttribute('content', dark ? '#140F10' : '#6E1F2E');
  }
  /* ============ plan view ============ */
  var draft = [{ id: uid(), name: '', exam: '' }];

  function ringSVG(pct, size, stroke) {
    size = size || 78; stroke = stroke || 7;
    var r = (size - stroke) / 2, c = 2 * Math.PI * r;
    var off = c * (1 - clamp(pct, 0, 100) / 100);
    return '<svg viewBox="0 0 ' + size + ' ' + size + '" width="100%" height="100%">' +
      '<circle class="bgc" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke-width="' + stroke + '"/>' +
      '<circle class="fgc" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke-width="' + stroke +
      '" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/>' +
      '</svg>';
  }

  function normName(x) {
    return String(x || '').replace(/[\u064B-\u0652\u0670]/g, '')
      .replace(/[\u0623\u0625\u0622]/g, '\u0627').replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647')
      .replace(/[^\u0621-\u064A0-9a-zA-Z]/g, '').toLowerCase();
  }
  function subjectIdFor(name) {
    var CUR = window.CURRICULUM; if (!CUR) return '';
    var n = normName(name).replace(/^\u0627\u0644/, ''); if (!n) return '';
    var all = CUR.branches.science.subjects.concat(CUR.branches.arts.subjects);
    for (var i = 0; i < all.length; i++) {
      var cand = normName(all[i].name);
      if (cand === normName(name) || cand.replace(/^\u0627\u0644/, '') === n) return all[i].id;
    }
    return '';
  }
  function subjectOptions(sel) {
    return state.subjects.map(function (s) {
      return '<option value="' + s.id + '"' + (s.id === sel ? ' selected' : '') + '>' + esc(s.name) + '</option>';
    }).join('');
  }

  function onboardingHTML() {
    return '<section class="card onboard">' +
      '<h1>ابدأ خطتك في دقيقة</h1>' +
      '<p>اكتب موادك وتاريخ امتحان كل مادة، وحدد ساعات المذاكرة في اليوم. بعد كده الخطة تتظبط لوحدها كل يوم، ولو تأخرت بتتوزع من جديد.</p>' +
      '<div class="branch-pick">' +
      '<button type="button" class="branch' + (state.branch === 'science' ? ' on' : '') + '" data-act="branch" data-b="science">' +
      '<b>علمي</b><span>رياضيات · فيزياء · كيمياء · أحياء</span></button>' +
      '<button type="button" class="branch' + (state.branch === 'arts' ? ' on' : '') + '" data-act="branch" data-b="arts">' +
      '<b>أدبي</b><span>تاريخ · جغرافيا · فلسفة · منطق</span></button>' +
      '</div>' +
      '<div class="quick">' +
      quickSubjects().map(function (n) {
        return '<button class="qbtn" type="button" data-act="quick" data-name="' + n + '">+ ' + n + '</button>';
      }).join('') +
      '</div>' +
      '<div class="draft-head"><span>اسم المادة</span><span>تاريخ الامتحان</span><span></span></div>' +
      '<div id="draftRows">' + draftRowsHTML() + '</div>' +
      '<div class="row" style="margin-top:10px">' +
      '<button class="btn sm" type="button" data-act="addrow">+ مادة تانية</button>' +
      '</div>' +
      '<div class="hours-row"><span class="label">ساعاتك في اليوم</span>' +
      hoursStepper('plan') +
      '<span class="hours-val" id="hoursVal">' + minsLabel(state.dailyHours * 60) + '</span></div>' +
      '<div class="row" style="margin-top:18px"><button class="btn primary" type="button" data-act="build">ابنِ خطتي</button></div>' +
      '<p class="tiny" style="margin-top:12px">مش لازم كل المواد من الأول — تقدر تضيف مادة وتعدل أي تاريخ في أي وقت.</p>' +
      '</section>';
  }

  function quickSubjects() {
    if (window.CURRICULUM) {
      return window.CURRICULUM.subjects(state.branch || 'science').slice(0, 8).map(function (x) { return x.name; });
    }
    return ['رياضيات', 'فيزياء', 'كيمياء', 'أحياء', 'لغة عربية', 'لغة إنجليزية', 'تربية دينية', 'تاريخ'];
  }

  function draftRowsHTML() {
    return draft.map(function (r) {
      return '<div class="srow" data-row="' + r.id + '">' +
        '<input type="text" placeholder="اسم المادة" value="' + esc(r.name) + '" data-draft-name="' + r.id + '">' +
        '<div class="dfield"><input type="date" lang="ar-EG" value="' + esc(r.exam) + '" data-draft-date="' + r.id + '" aria-label="تاريخ الامتحان (يوم/شهر/سنة)">' +
        '<span class="decho">' + (r.exam ? arDate(r.exam) : 'يوم / شهر / سنة') + '</span></div>' +
        '<button class="del" type="button" data-act="delrow" data-id="' + r.id + '" aria-label="حذف">' +
        '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>' +
        '</button></div>';
    }).join('');
  }

  function planHTML() {
    if (!state.subjects.length) return onboardingHTML();
    var today = todayStr();
    var sessions = sessionsFor(today);
    var planned = sessions.reduce(function (a, s) { return a + s.minutes; }, 0);
    var doneMin = sessions.filter(function (s) { return state.done[s.key]; }).reduce(function (a, s) { return a + s.minutes; }, 0);
    var doneCount = sessions.filter(function (s) { return state.done[s.key]; }).length;
    var pct = planned ? Math.round(doneMin / planned * 100) : 0;
    var debt = debts();
    var debtTotal = 0, debtNames = [], overloaded = false;
    Object.keys(debt).forEach(function (sid) {
      if (debt[sid] >= 10) {
        debtTotal += debt[sid];
        var s = subjectById(sid);
        if (s) {
          debtNames.push(s.name);
          var cap = Math.round(state.dailyHours * 60) * (Math.max(diffDays(today, s.exam), 0) + 1);
          if (debt[sid] > cap * 0.6) overloaded = true;
        }
      }
    });
    var exams = state.subjects.filter(function (s) { return s.exam; }).sort(function (a, b) { return a.exam.localeCompare(b.exam); });

    var html = '<section class="hero">' +
      '<div class="hero-top"><div>' +
      '<p class="hero-date">' + AR_LONG.format(new Date()) + '</p>' +
      '<h1>' + (planned && doneMin >= planned ? 'خلصت هدف النهاردة' : 'خطة النهاردة') + '</h1>' +
      '<p class="hero-sub">' + (planned ? minsLabel(doneMin) + ' من ' + minsLabel(planned) + ' · ' + doneCount + ' من ' + sessions.length + ' ' + ar(sessions.length, 'جلسة', 'جلستين', 'جلسات', 'جلسة') : 'مفيش مواد لسه') + '</p>' +
      '</div>' +
      '<div class="ring" title="هدف النهاردة: ' + minsLabel(planned) + '">' + ringSVG(pct) + '<span class="pct">' + pct + '%</span></div>' +
      '</div>' +
      '<div class="hero-exams">' +
      (exams.length ? exams.map(function (s) {
        var dl = diffDays(today, s.exam);
        if (dl < 0) return '';
        return '<span class="epill' + (dl <= 3 ? ' soon' : '') + '"><i style="background:' + colorOf(s) + '"></i>' + esc(s.name) + ' · ' + daysLeftLabel(dl) + '</span>';
      }).join('') : '<span class="epill">حدد تاريخ امتحاناتك من الإعدادات</span>') +
      '</div></section>';

    if (debtTotal >= 10) {
      html += '<div class="note warn">' +
        '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 8v5m0 3.5v.5M10.3 4.2 3.4 17a2 2 0 0 0 1.8 3h13.6a2 2 0 0 0 1.8-3L13.7 4.2a2 2 0 0 0-3.4 0Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        (overloaded
          ? '<div><b>الوقت اللي فات أكبر من اللي فاضل</b><span>متأخر ' + minsLabel(debtTotal) + (debtNames.length ? ' في ' + esc(debtNames.join(' و ')) : '') + ' — الخطة هتضغط نفسها، ولو تقدر تزوّد ساعاتك شوية اضغط هنا.</span>' +
            '<button class="btn sm" type="button" data-act="openSettings" style="margin-top:8px">عدّل ساعاتك</button></div>'
          : '<div><b>الخطة عدّلت نفسها</b><span>متأخر ' + minsLabel(debtTotal) + (debtNames.length ? ' في ' + esc(debtNames.join(' و ')) : '') + ' — الوقت ده اتوزع على الأيام اللي جاية.</span></div>') +
        '</div>';
    }

    html += '<section class="block"><div class="block-head"><h2>جلسات النهاردة</h2><span class="muted">' + (sessions.length ? sessions.length + ' ' + ar(sessions.length, 'جلسة', 'جلستين', 'جلسات', 'جلسة') + ' · ' + minsLabel(planned) : '') + '</span></div>';
    if (!sessions.length) {
      html += '<div class="empty"><b>مفيش جلسات النهاردة</b><p>كل امتحاناتك عدّت، أو لسه مضفتش مواد. ضيف مادة من الإعدادات تحت.</p></div>';
    } else {
      html += '<div class="sessions stagger">' + sessions.map(function (s) {
        var sub = subjectById(s.sid) || { name: 'مادة', color: COLORS[0] };
        var done = !!state.done[s.key];
        return '<button class="session' + (done ? ' is-done' : '') + '" type="button" data-act="tick" data-key="' + s.key + '" data-min="' + s.minutes + '" aria-pressed="' + done + '">' +
          '<span class="tick"><svg viewBox="0 0 24 24"><path d="M5 12.5 10 17.5 19 7"/></svg></span>' +
          '<span class="s-main"><b>' + esc(sub.name) + '</b><small>جلسة ' + s.n + '</small></span>' +
          '<span class="minutes">' + minsLabel(s.minutes) + '</span>' +
          '<span class="dot" style="--c:' + colorOf(sub) + '"></span>' +
          '</button>';
      }).join('') + '</div>';
    }
    html += '</section>';

    /* week */
    var days = '';
    for (var i = 1; i <= 6; i++) {
      var d = addDays(today, i);
      var list = sessionsFor(d);
      var tot = list.reduce(function (a, s) { return a + s.minutes; }, 0);
      var chips = list.map(function (s) {
        var sub = subjectById(s.sid) || { name: 'مادة', color: COLORS[0] };
        return '<span class="mchip"><i style="--c:' + colorOf(sub) + '"></i>' + esc(sub.name) + ' ' + s.minutes + 'د</span>';
      }).join('');
      days += '<div class="day"><div class="day-head"><b>' + AR_WD.format(parseD(d)) + ' ' + AR_MD.format(parseD(d)) + '</b>' +
        '<span>' + (tot ? minsLabel(tot) : '—') + '</span></div>' +
        (chips ? '<div class="day-chips">' + chips + '</div>' : '<p class="day-empty">مفيش جلسات</p>') + '</div>';
    }
    html += '<details class="card week" id="weekBox"><summary>خطة الأسبوع <span class="muted">6 أيام جاية</span></summary><div class="days">' + days + '</div></details>';

    /* settings */
    html += settingsHTML();
    html += footerHTML();
    return html;
  }

  /* ============ الاشتراكات (بنية مقفولة) ============ */
  var subs = { enabled: false, loaded: false, plans: null, mine: null };

  function loadSubs() {
    if (!db() || subs.loaded) return;
    db().subsState().then(function (r) {
      subs.loaded = true;
      subs.enabled = !!(r && !r.error && r.enabled);
      if (!subs.enabled) return;
      db().plans().then(function (pl) {
        subs.plans = (!pl || pl.error) ? [] : pl;
        if (me && api && api.session && api.session.token) {
          db().planMe(api.session.token).then(function (pm) {
            subs.mine = (pm && !pm.error) ? pm : null;
            if (view === 'profile' || view === 'admin') render();
          });
        }
        if (view === 'profile' || view === 'admin') render();
      });
    });
  }

  function planName(id) {
    var list = subs.plans || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].name;
    return id === 'free' ? 'مجاني' : id;
  }
  function examLimitReached() {
    if (!subs.enabled || !subs.mine) return false;
    var f = subs.mine.features || {};
    var lim = typeof f.exams_per_day === 'number' ? f.exams_per_day : 3;
    if (lim < 0) return false;
    var today = new Date().toISOString().slice(0, 10);
    var c = 0;
    (state.results || []).forEach(function (r) { if ((r.at || '').slice(0, 10) === today) c++; });
    return c >= lim;
  }
  function plansHTML() {
    if (!subs.enabled || !subs.plans || !subs.plans.length) return '';
    var mineId = (subs.mine && subs.mine.plan) || 'free';
    return '<details class="card" id="plansBox"><summary>الباقات</summary><div class="settings-body">' +
      '<p class="tiny">الباقات لسه مش مفعّلة للدفع. لو حبيت باقة، كلّم الإدارة وهي بتتفعّل لك يدويًا.</p>' +
      subs.plans.map(function (p) {
        var f = p.features || {};
        var feats = [];
        if (typeof f.exams_per_day === 'number') feats.push(f.exams_per_day < 0 ? 'امتحانات بلا حد يومي' : f.exams_per_day + ' امتحانات في اليوم');
        if (f.full_summaries) feats.push('كل الملخصات');
        if (f.chat) feats.push('الشات');
        if (f.no_ads) feats.push('من غير إعلانات');
        return '<div class="plan-row"><b>' + esc(p.name) + '</b>' +
          '<span class="muted">' + (p.price > 0 ? p.price + ' ' + esc(p.currency || 'EGP') + ' / ' + p.period_days + ' يوم' : 'مجاني') + '</span>' +
          (mineId === p.id ? '<span class="badge">باقتك الحالية</span>' : '') +
          (feats.length ? '<small>' + esc(feats.join(' · ')) + '</small>' : '') + '</div>';
      }).join('') + '</div></details>';
  }

  function settingsHTML() {
    var rows = state.subjects.map(function (s) {
      return '<div class="subj-edit" data-sid="' + s.id + '">' +
        '<input type="text" value="' + esc(s.name) + '" data-edit-name="' + s.id + '" aria-label="اسم المادة">' +
        '<div class="dfield"><input type="date" lang="ar-EG" value="' + esc(s.exam || '') + '" data-edit-date="' + s.id + '" aria-label="تاريخ الامتحان (يوم/شهر/سنة)">' +
        '<span class="decho">' + (s.exam ? arDate(s.exam) : 'يوم / شهر / سنة') + '</span></div>' +
        '<button class="del" type="button" data-act="delSubject" data-id="' + s.id + '" aria-label="حذف المادة">' +
        '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg></button>' +
        '</div>';
    }).join('');
    return '<details class="card settings" id="setBox"><summary>إعدادات الخطة</summary><div class="settings-body">' +
      '<div class="field"><label for="nameInput">اسمك في الترتيب (اختياري)</label>' +
      '<input type="text" id="nameInput" value="' + esc(state.name || '') + '" placeholder="اكتب اسمك زي ما تحب يظهر" maxlength="28">' +
      '<p class="tiny">بيظهر في صفحة الترتيب بس، ومش بيتبعت لأي حد.</p></div>' +
      '<div class="field"><span class="label">ساعات المذاكرة في اليوم</span>' +
      hoursStepper('set') +
      '<p class="tiny">من نص ساعة لـ١٢ ساعة، بخطوات نص ساعة. كل ما تزوّد الساعات، الجلسات بتطول.</p></div>' +
      '<div class="field"><span class="label">موادك وامتحاناتك</span>' + (rows || '<p class="tiny">مفيش مواد.</p>') + '</div>' +
      '<form class="srow" id="addSubjForm">' +
      '<input type="text" id="newSubjName" placeholder="مادة جديدة" aria-label="مادة جديدة">' +
      '<div class="dfield"><input type="date" id="newSubjDate" lang="ar-EG" aria-label="تاريخ الامتحان (يوم/شهر/سنة)">' +
      '<span class="decho" id="newDateEcho">يوم / شهر / سنة</span></div>' +
      '<button class="del" type="submit" aria-label="إضافة" style="color:var(--accent)">' +
      '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg></button>' +
      '</form>' +
      '<div class="row" style="border-top:1px solid var(--line);padding-top:14px">' +
      '<button class="btn sm" type="button" data-act="export">تصدير نسخة</button>' +
      '<button class="btn sm" type="button" data-act="import">استيراد نسخة</button>' +
      '<button class="btn sm danger" type="button" data-act="reset">مسح البيانات</button>' +
      '</div>' +
      '<p class="tiny">كل حاجة محفوظة على جهازك بس. لو غيّرت الموبايل، صدّر نسخة واستوردها.</p>' +
      '</div></details>';
  }

  /* ============ قواعد المنصة ============ */
  var RULES_DEFAULT = [
    'احترام الآخرين: كل واحد هنا طالب زيك، والكلام الحلو بيخلي المكان يستاهل.',
    'ممنوع السب أو السخرية أو التنمر على أي حد، حتى لو على سبيل الهزار.',
    'ممنوع نشر أرقام تليفون أو إيميلات أو أي بيانات شخصية لنفسك أو لغيرك.',
    'ممنوع الغش أو نشر إجابات امتحانات حقيقية أو تسريبات.',
    'حساب واحد لكل طالب، وما ينفعش تفتح حساب باسم حد تاني.',
    'المشرف له حق يشيل أي محتوى أو يوقف أي عضو بيخالف القواعد دي.'
  ];
  function rulesList() {
    var custom = (window.__rules && window.__rules.value) || '';
    if (!custom.trim()) return RULES_DEFAULT;
    return custom.split('\n').map(function (x) { return x.replace(/^[-•*\d.\s]+/, '').trim(); }).filter(Boolean);
  }
  function rulesHTML() {
    var items = rulesList();
    var html = '<section class="block" style="margin-top:6px"><div class="block-head"><h2>قواعد المنصة</h2><span class="muted">قصيرة وواضحة</span></div>';
    html += '<div class="card rules-card"><ol class="rules-list">' + items.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol>' +
      '<p class="tiny">أي مخالفة بتتعامل معاها الإدارة، والمشرف يقدر يشيل المحتوى أو يوقف العضو. الأسئلة والملخصات اللي على الموقع للتدريب والمراجعة.</p></div>';
    html += footerHTML() + '</section>';
    return html;
  }

  function footerHTML() {
    return '<div class="foot"><span>بياناتك على جهازك، ولو سجّلت بتتزامن مع حسابك.</span>' +
      '<span><a href="#" data-act="rules">قواعد المنصة</a> · <a href="#" data-act="about">عن الموقع</a> · تم تطوير بواسطة <a href="https://ahmedhassanhamed.github.io/AhmedHassanHamed/" target="_blank" rel="noopener">أحمد حسن</a></span></div>';
  }



  function arDate(iso) {
    if (!iso) return '';
    try {
      var d = new Date(iso + 'T00:00:00');
      if (isNaN(d.getTime())) return '';
      return AR_FULL.format(d);
    } catch (e) { return ''; }
  }

  function hoursStepper(where) {
    var v = Number(state.dailyHours) || 3;
    return '<div class="stepper" data-where="' + where + '">' +
      '<button class="step-btn" type="button" data-act="hours" data-d="-0.5" aria-label="أنقص نص ساعة">−</button>' +
      '<input class="step-num" type="number" id="' + (where === 'set' ? 'hoursInput' : 'hoursInputPlan') + '" ' +
      'min="0.5" max="12" step="0.5" value="' + v + '" inputmode="decimal" aria-label="ساعات المذاكرة في اليوم">' +
      '<button class="step-btn" type="button" data-act="hours" data-d="0.5" aria-label="زوّد نص ساعة">+</button>' +
      '</div>';
  }

  function setHours(v, silent) {
    state.dailyHours = clamp(Math.round((Number(v) || 3) * 2) / 2, 0.5, 12);
    save();
    var planInp = document.getElementById('hoursInputPlan');
    var setInp = document.getElementById('hoursInput');
    if (planInp) planInp.value = state.dailyHours;
    if (setInp) setInp.value = state.dailyHours;
    var lbl = document.getElementById('hoursVal');
    if (lbl) lbl.textContent = minsLabel(state.dailyHours * 60);
    if (!silent) render();
  }

  function bindPlan() {
    $$('[data-draft-name]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        var r = draft.find(function (x) { return x.id === inp.getAttribute('data-draft-name'); });
        if (r) r.name = inp.value;
      });
    });
    $$('[data-draft-date]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        var r = draft.find(function (x) { return x.id === inp.getAttribute('data-draft-date'); });
        if (r) r.exam = inp.value;
        var f = inp.parentNode, e = f && f.querySelector ? f.querySelector('.decho') : null;
        if (e) e.textContent = inp.value ? arDate(inp.value) : 'يوم / شهر / سنة';
      });
    });
    $$('[data-edit-name]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        var s = subjectById(inp.getAttribute('data-edit-name'));
        if (s && inp.value.trim()) { s.name = inp.value.trim(); save(); render(); }
      });
    });
    $$('[data-edit-date]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        var sb = subjectById(inp.getAttribute('data-edit-date'));
        if (sb) { sb.exam = inp.value; save(); }
        var f = inp.parentNode, e = f && f.querySelector ? f.querySelector('.decho') : null;
        if (e) e.textContent = inp.value ? arDate(inp.value) : 'يوم / شهر / سنة';
        render();
      });
    });
    var ni = $('#nameInput');
    if (ni) ni.addEventListener('change', function () { state.name = ni.value.trim(); save(); render(); });
    ['hoursInput', 'hoursInputPlan'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('change', function () { setHours(el.value); });
      el.addEventListener('blur', function () { setHours(el.value, true); });
    });
    var nd = document.getElementById('newSubjDate');
    if (nd) nd.addEventListener('change', function () {
      var e2 = document.getElementById('newDateEcho');
      if (e2) e2.textContent = nd.value ? arDate(nd.value) : 'يوم / شهر / سنة';
    });
    var af = $('#addSubjForm');
    if (af) af.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('#newSubjName').value.trim(), date = $('#newSubjDate').value;
      if (!name) { toast('اكتب اسم المادة'); return; }
      state.subjects.push({ id: uid(), name: name, exam: date, color: COLORS[state.subjects.length % COLORS.length] });
      save(); toast('اتضافت ' + name); render();
    });
  }
  /* ============ quiz ============ */
  var quiz = null; /* {sid, chapter, list, i, answers[]} */

  function allQuestions() {
    var out = BANK.map(function (q, i) { return { id: 'b' + i, s: q.s, c: q.c, q: q.q, o: q.o, a: q.a, w: q.w, seed: true }; });
    out = out.concat(state.custom.map(function (q) { return { id: q.id, s: q.s, c: q.c, q: q.q, o: q.o, a: q.a, w: q.w }; }));
    /* أسئلة المنهج اللي جاية من السيرفر (المشرف بيضيفها) */
    return out.concat(remoteQuestions());
  }
  /* مادة السؤال ممكن تكون مربوطة بشعبة: «النحو — أدبي». طالب العلمي مش لازم يشوف أسئلة الأدبي */
  function branchAllowed(name) {
    var br = state.branch;
    if (!br) return true;
    var s = String(name || '');
    if (s.indexOf(' — ') < 0) return true;
    var tail = s.split(' — ').pop().trim();
    if (tail !== 'علمي' && tail !== 'أدبي') return true;
    return (br === 'arts' ? 'أدبي' : 'علمي') === tail;
  }
  function quizSubjects() {
    var out = SUBJECT_KEYS.map(function (k) { return { id: k.id, name: k.name, color: k.color }; });
    /* كل مادة ليها أسئلة (محلية أو من السيرفر) بتظهر ككارت، حتى لو مش في العيّنة */
    allQuestions().forEach(function (q) {
      if (!out.some(function (o) { return o.id === q.s; })) {
        out.push({ id: q.s, name: q.sn || q.s, color: COLORS[out.length % COLORS.length] });
      }
    });
    return out.filter(function (s) { return branchAllowed(s.name); });
  }
  function qsBySubject(sid) { return allQuestions().filter(function (q) { return q.s === sid; }); }
  function diffOf(q) { return (q && (q.d === 'سهل' || q.d === 'متوسط' || q.d === 'صعب')) ? q.d : 'متوسط'; }
  function qsFiltered(sid) {
    var list = qsBySubject(sid);
    if (impOnly) list = list.filter(function (q) { return isImp(q); });
    if (diffFilter !== 'all') list = list.filter(function (q) { return diffOf(q) === diffFilter; });
    return list;
  }
  function diffChip(q) {
    var d = diffOf(q);
    var cls = d === 'سهل' ? 'easy' : (d === 'صعب' ? 'hard' : 'mid');
    return '<span class="dchip ' + cls + '">' + d + '</span>';
  }
  function shuffleArr(a) {
    var x = a.slice();
    for (var i = x.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = x[i]; x[i] = x[j]; x[j] = t; }
    return x;
  }
  function balancedList(sid) {
    var base = qsBySubject(sid).filter(function (q) { if (impOnly) return isImp(q); return true; });
    var by = { 'سهل': [], 'متوسط': [], 'صعب': [] };
    base.forEach(function (q) { by[diffOf(q)].push(q); });
    var want = { 'سهل': 4, 'متوسط': 4, 'صعب': 3 };
    var out = [];
    ['سهل', 'متوسط', 'صعب'].forEach(function (k) { out = out.concat(shuffleArr(by[k]).slice(0, want[k])); });
    if (!out.length) out = shuffleArr(base).slice(0, 10);
    return shuffleArr(out);
  }
  function chaptersOf(sid) {
    var map = {}, order = [], impm = {};
    qsFiltered(sid).forEach(function (q) {
      if (!map[q.c]) { map[q.c] = 0; order.push(q.c); }
      map[q.c]++;
      if (isImp(q)) impm[q.c] = (impm[q.c] || 0) + 1;
    });
    return order.map(function (c) { return { name: c, count: map[c], imp: impm[c] || 0 }; });
  }
  function lastResult(sid) {
    var rs = (state.results || []).filter(function (r) { return r.sid === sid; });
    return rs.length ? rs[rs.length - 1] : null;
  }

  /* ============ امتحانات سنوات سابقة ============ */
  var quizTab = 'bank';
  var impOnly = false;
  var diffFilter = 'all';
  var examRun = null;   /* {exam, i, answers, endsAt, timer} */
  var examRes = null;

  function examsList() {
    var srv = (window.__exams && window.__exams.exams) || [];
    if (srv.length) return srv;
    /* نموذج تجريبي بيظهر بس لما مفيش امتحانات حقيقية على السيرفر */
    return [{
      id: 'demo', demo: true, subject: 'الفقه الحنفي — علمي', year: 'نموذج تجريبي',
      title: 'امتحان تجريبي — ٥ أسئلة', duration: 5, marks: 5,
      questions: [
        { q: 'من أول كتاب البيوع إلى نهاية باب البيع الفاسد مقرر في:', o: ['الفصل الدراسي الأول', 'الفصل الدراسي الثاني', 'مش في المقرر', 'مراجعة بس'], a: 0, why: 'الخطة الرسمية بتحطه في الفصل الدراسي الأول.' },
        { q: 'كتاب الشركة وما يتعلق بها من أحكام مقرر في:', o: ['الفصل الدراسي الأول', 'الفصل الدراسي الثاني', 'مش في المقرر', 'اختياري'], a: 1, why: 'الخطة الرسمية بتحطه في الفصل الدراسي الثاني.' },
        { q: '«كتاب الإجارة إلى نهاية الكتاب» من مقرر:', o: ['الفصل الدراسي الأول', 'الفصل الدراسي الثاني', 'مش في المقرر', 'مراجعة بس'], a: 0, why: 'من مقرر الفصل الدراسي الأول.' },
        { q: '«كتاب الجنايات حتى نهايته» من مقرر:', o: ['الفصل الدراسي الأول', 'الفصل الدراسي الثاني', 'مش في المقرر', 'اختياري'], a: 1, why: 'من مقرر الفصل الدراسي الثاني.' },
        { q: '«من أول كتاب المضاربة إلى نهاية كتاب الغصب» من مقرر:', o: ['الفصل الدراسي الأول', 'الفصل الدراسي الثاني', 'مش في المقرر', 'مراجعة بس'], a: 1, why: 'من مقرر الفصل الدراسي الثاني.' }
      ]
    }];
  }

  function quizTabsHTML() {
    return '<div class="seg" style="margin-bottom:12px">' +
      '<button type="button" data-act="quizTab" data-t="bank" aria-pressed="' + (quizTab === 'bank') + '">بنك الأسئلة</button>' +
      '<button type="button" data-act="quizTab" data-t="exams" aria-pressed="' + (quizTab === 'exams') + '">امتحانات سنوات سابقة</button>' +
      '</div>' +
      '<div class="seg imp-seg" style="margin-bottom:10px">' +
      '<button type="button" data-act="toggleImp" aria-pressed="' + (impOnly ? 'true' : 'false') + '">★ المهم بس</button>' +
      '</div>' +
      '<div class="seg diff-seg" style="margin-bottom:12px">' +
      [['all', 'كل المستويات'], ['سهل', 'سهل'], ['متوسط', 'متوسط'], ['صعب', 'صعب']].map(function (p) {
        return '<button type="button" data-act="diffFilter" data-d="' + p[0] + '" aria-pressed="' + (diffFilter === p[0] ? 'true' : 'false') + '">' + p[1] + '</button>';
      }).join('') +
      '</div>';
  }

  function impCardHTML() {
    if (quiz || examRun || examRes) return '';
    if (importantCache.items === null && !importantCache.loading) loadImportant();
    var impN = importantCache.items ? importantCache.items.length : 0;
    if (!impN) return '';
    return '<div class="card imp-card"><div class="imp-top"><b>الأسئلة المهمة</b><span class="muted">' + impN + ' سؤال</span></div>' +
      '<p class="tiny">الأسئلة اللي الكتاب أوضح إنها أساسية في الباب — مراجعة سريعة قبل الامتحان.</p>' +
      '<button class="btn sm primary" type="button" data-act="importantQuiz">ابدأ مراجعة المهم</button></div>';
  }

  function examsHTML() {
    var list = examsList();
    var html = '<section class="block" style="margin-top:6px"><div class="block-head"><h2>امتحانات سنوات سابقة</h2><span class="muted">' + list.length + ' امتحان</span></div>';
    html += quizTabsHTML();
    html += impCardHTML();
    html += '<div class="note" style="margin-top:0;margin-bottom:12px"><div><b>حلّ ورقة كاملة في وقتها</b><span>الامتحان بيشتغل بمؤقّت زي اللجنة، ومفيش تصحيح قبل التسليم. في الآخر بتشوف درجتك وتصحيح كل سؤال، والنقاط بتتضاف على حسابك.</span></div></div>';
    html += '<div class="stagger" style="display:flex;flex-direction:column;gap:10px">';
    list.forEach(function (e) {
      var n = (e.questions || []).length;
      html += '<div class="card subj-card"><h3><i style="--c:' + COLORS[0] + '"></i>' + esc(e.subject) +
        '<span class="muted" style="font-weight:500;font-size:.76rem">' + esc(e.year) + '</span></h3>' +
        '<p class="tiny">' + n + ' سؤال · ' + (e.duration || 60) + ' دقيقة' + (examTrainable(e) ? ' · <b>تدريبي (من غير تصحيح آلي)</b>' : (e.marks ? ' · الدرجة من ' + e.marks : '')) + '</p>' +
        '<div class="row"><button class="btn sm primary" type="button" data-act="startExam" data-id="' + esc(e.id) + '">ابدأ الامتحان</button></div></div>';
    });
    html += '</div>';
    html += footerHTML() + '</section>';
    return html;
  }

  function fmtClock(ms) {
    if (ms < 0) ms = 0;
    var s = Math.floor(ms / 1000), m = Math.floor(s / 60);
    s = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  function isChoice(q) { return q && q.o && q.o.length >= 2; }
  function isGraded(q) { return isChoice(q) && typeof q.a === 'number' && q.a >= 0; }
  function examTrainable(e) { return (e.questions || []).every(function (q) { return !isGraded(q); }); }

  function examRunHTML() {
    var e = examRun.exam, q = e.questions[examRun.i], ans = examRun.answers[examRun.i];
    var pct = Math.round((examRun.i + 1) / e.questions.length * 100);
    return '<section class="card qcard">' +
      '<div class="qtop"><span class="qmeta">' + esc(e.subject) + ' · ' + esc(e.year) + '</span>' +
      '<span class="qmeta" id="examTimer">' + fmtClock(examRun.endsAt - Date.now()) + '</span></div>' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="qtop" style="margin-top:8px"><span class="qmeta">سؤال ' + (examRun.i + 1) + ' من ' + e.questions.length + '</span>' +
      '<span class="qmeta">' + (e.marks ? 'الدرجة ' + e.marks : '') + '</span></div>' +
      '<p class="qtext">' + esc(q.q || q.text) + '</p>' +
      (isChoice(q)
        ? '<div class="opts">' + q.o.map(function (o, i) {
            return '<button class="opt" type="button" data-act="examPick" data-i="' + i + '" aria-pressed="' + (ans === i) + '">' +
              '<span class="k">' + ['أ', 'ب', 'ج', 'د'][i] + '</span><span>' + esc(o) + '</span></button>';
          }).join('') + '</div>'
        : '<div class="field"><label for="examEssay">إجابتك</label>' +
          '<textarea id="examEssay" rows="6" placeholder="اكتب إجابتك هنا…">' + esc(typeof ans === 'string' ? ans : '') + '</textarea>' +
          '<p class="tiny">' + (isGraded(q) ? '' : 'السؤال ده مقالي ومفيش إجابة نموذجية منشورة، فهيتسلم من غير تصحيح آلي.') + '</p></div>') +
      '<div class="row" style="margin-top:14px">' +
      (examRun.i > 0 ? '<button class="btn ghost sm" type="button" data-act="examPrev">السابق</button>' : '') +
      (examRun.i < e.questions.length - 1
        ? '<button class="btn primary sm" type="button" data-act="examNext">التالي</button>'
        : '<button class="btn primary sm" type="button" data-act="examSubmit">سلّم الامتحان</button>') +
      '<button class="btn ghost sm" type="button" data-act="examQuit">خروج</button></div>' +
      '</section>';
  }

  function examResultHTML() {
    var e = examRes.exam;
    var r = examRes;
    if (r.training) {
      var htmlT = '<section class="card result"><h2>اتسلّم الامتحان</h2>' +
        '<p class="sub">' + esc(e.subject) + ' · ' + esc(e.year) + ' · جاوبت ' + r.answered + ' من ' + e.questions.length + '</p></section>' +
        '<div class="note" style="margin-top:12px"><div><b>الإجابة النموذجية مش منشورة</b><span>الورقة دي اتنشرت من غير نموذج إجابة رسمي، فمفيش تصحيح آلي ولا نقاط. راجع إجاباتك تحت، وقارنها بكتابك أو مع مدرسك.</span></div></div>';
      htmlT += '<div class="stagger" style="display:flex;flex-direction:column;gap:10px;margin-top:14px">';
      e.questions.forEach(function (q, i) {
        var a = r.answers[i];
        htmlT += '<div class="card"><p class="tiny" style="margin-bottom:6px">سؤال ' + (i + 1) + (q.n ? ' · ' + esc(q.n) : '') + '</p>' +
          '<b style="font-size:.92rem">' + esc(q.q || q.text) + '</b>' +
          '<p class="tiny" style="margin-top:8px">إجابتك: ' + (a === null || a === undefined || a === '' ? '—' : (isChoice(q) ? esc(q.o[a]) : esc(String(a)))) + '</p>' +
          (typeof q.answer === 'string' && q.answer
            ? '<div class="note" style="margin-top:8px"><div><b>' + (q.official ? 'إجابة رسمية' : (q.proposed ? 'إجابة مقترحة' : 'الإجابة')) + '</b><span>' + esc(q.answer) + '</span></div></div>'
            : '') + '</div>';
      });
      htmlT += '</div><div class="row" style="margin-top:14px"><button class="btn primary" type="button" data-act="quizTab" data-t="exams">رجوع للامتحانات</button></div>';
      return '<section class="block" style="margin-top:6px">' + htmlT + footerHTML() + '</section>';
    }
    var pct = r.graded ? Math.round(r.correct / r.graded * 100) : 0;
    var html = '<section class="card result">' +
      '<div class="ring" style="margin:0 auto"><svg viewBox="0 0 100 100" width="96" height="96"><circle cx="50" cy="50" r="42" fill="none" stroke="rgba(0,0,0,.08)" stroke-width="10"/><circle cx="50" cy="50" r="42" fill="none" stroke="var(--accent)" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + (264 * pct / 100) + ' 264"/></svg><b>' + pct + '%</b></div>' +
      '<h2>' + r.correct + ' من ' + r.graded + '</h2>' +
      '<p class="sub">' + esc(e.subject) + ' · ' + esc(e.year) + ' · +' + r.xp + ' نقطة</p></section>';
    html += '<div class="stagger" style="display:flex;flex-direction:column;gap:10px;margin-top:14px">';
    e.questions.forEach(function (q, i) {
      var ok = isGraded(q) && r.answers[i] === q.a;
      html += '<div class="card"><p class="tiny" style="margin-bottom:6px">' + (!isGraded(q) ? '— مش متصحح' : (ok ? '✔ صح' : '✕ غلط')) + ' · سؤال ' + (i + 1) + '</p>' +
        '<b style="font-size:.92rem">' + esc(q.q || q.text) + '</b>' +
        '<p class="tiny" style="margin-top:8px">إجابتك: ' + esc(isChoice(q) ? (q.o[r.answers[i]] || '—') : (r.answers[i] || '—')) + '</p>' +
        (!ok ? '<p class="tiny">الصح: ' + esc(q.o[q.a]) + '</p>' : '') +
        (q.why ? '<p class="tiny" style="margin-top:6px">' + esc(q.why) + '</p>' : '') + '</div>';
    });
    html += '</div><div class="row" style="margin-top:14px"><button class="btn primary" type="button" data-act="quizTab" data-t="exams">رجوع للامتحانات</button></div>';
    return '<section class="block" style="margin-top:6px">' + html + footerHTML() + '</section>';
  }

  function stopExamTimer() {
    if (examRun && examRun.timer) { clearInterval(examRun.timer); examRun.timer = null; }
  }

  function startExam(id) {
    var e = examsList().filter(function (x) { return String(x.id) === String(id); })[0];
    if (!e || !e.questions || !e.questions.length) { toast('الامتحان ده لسه مفيش أسئلة'); return; }
    stopExamTimer();
    examRes = null;
    examRun = {
      exam: e, i: 0,
      answers: e.questions.map(function () { return null; }),
      endsAt: Date.now() + (e.duration || 60) * 60000,
      timer: null
    };
    examRun.timer = setInterval(function () {
      var el = $('#examTimer');
      if (el) el.textContent = fmtClock(examRun.endsAt - Date.now());
      if (Date.now() > examRun.endsAt) { clearInterval(examRun.timer); submitExam(true); }
    }, 1000);
    render();
  }

  function saveEssay() {
    var ta = $('#examEssay');
    if (ta && examRun) examRun.answers[examRun.i] = ta.value;
  }

  function submitExam(auto) {
    if (!examRun) return;
    saveEssay();
    stopExamTimer();
    var e = examRun.exam, correct = 0, graded = 0, answered = 0;
    e.questions.forEach(function (q, i) {
      var a = examRun.answers[i];
      if (a !== null && a !== undefined && a !== '') answered++;
      if (isGraded(q)) { graded++; if (a === q.a) correct++; }
    });
    var xp = graded ? correct * 12 : 0;
    examRes = { correct: correct, total: graded, graded: graded, answered: answered, answers: examRun.answers.slice(), xp: xp, exam: e, training: graded === 0 };
    if (me && window.TanwirDB && graded) {
      window.TanwirDB.submit(e.subject, 'امتحان ' + e.year, graded, correct).then(function () {});
    }
    examRun = null;
    if (auto) toast('خلص الوقت — اتسلّم الامتحان');
    render();
  }

  function quizHTML() {
    if (quiz && quiz.done) return quizResultHTML();
    if (quiz && quiz.list) return quizRunHTML();
    var subs = quizSubjects();
    if (examRun) return examRunHTML();
    if (examRes) return examResultHTML();
    if (quizTab === 'exams') return examsHTML();
    var html = '<section class="block" style="margin-top:6px"><div class="block-head"><h2>بنك الأسئلة</h2><span class="muted">' + allQuestions().length + ' ' + ar(allQuestions().length, 'سؤال', 'سؤالين', 'أسئلة', 'سؤالًا') + '</span></div>';
    html += quizTabsHTML();
    html += impCardHTML();
    html += '<div class="note" style="margin-top:0;margin-bottom:12px">' +
      '<svg viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 8.2v.2m0 3.2v4.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>' +
      '<div><b>بنك الأسئلة بيتحدّث من المنهج</b><span>الأسئلة اللي هنا من فهرس المنهج الرسمي + عيّنة توضيحية (' + BANK.length + ' سؤال) عشان تشوف الشكل والنتيجة. تقدر تضيف أسئلتك من تحت، وبتتحفظ على جهازك.</span></div></div>';

    html += '<div class="stagger" style="display:flex;flex-direction:column;gap:10px">';
    subs.forEach(function (s) {
      var list = qsFiltered(s.id);
      if (!list.length) return;
      var chs = chaptersOf(s.id);
      var lr = lastResult(s.id);
      html += '<div class="card subj-card"><h3><i style="--c:' + s.color + '"></i>' + esc(s.name) +
        '<span class="muted" style="font-weight:500;font-size:.76rem">' + list.length + ' ' + ar(list.length, 'سؤال', 'سؤالين', 'أسئلة', 'سؤالًا') + '</span></h3>';
      if (lr) html += '<p class="tiny">آخر نتيجة: ' + lr.correct + ' من ' + lr.total + ' (' + Math.round(lr.correct / lr.total * 100) + '%)</p>';
      html += '<div class="chapters">' + chs.map(function (c) {
        return '<button class="chbtn" type="button" data-act="startQuiz" data-sid="' + s.id + '" data-ch="' + esc(c.name) + '">' + esc(c.name) + ' <span>' + c.count + '</span>' + (c.imp ? ' <span class="chimp">★' + c.imp + '</span>' : '') + '</button>';
      }).join('') + '</div>';
      html += '<div class="row"><button class="btn sm primary" type="button" data-act="startQuiz" data-sid="' + s.id + '">' +
        (diffFilter === 'all' ? 'ابدأ اختبار كامل' : 'اختبار ' + diffFilter) + '</button>' +
        '<button class="btn sm" type="button" data-act="balancedQuiz" data-sid="' + s.id + '">امتحان متوازن</button>' +
        (lr && lr.wrong && lr.wrong.length ? '<button class="btn sm" type="button" data-act="retryWrong" data-sid="' + s.id + '">أعد اللي غلطت فيه</button>' : '') +
        '</div></div>';
    });
    html += '</div>';

    html += addQuestionHTML();
    html += footerHTML();
    return html;
  }

  function addQuestionHTML() {
    var subs = quizSubjects();
    return '<details class="add-box" id="qAddBox"><summary>' +
      '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>' +
      'ضيف أسئلة لمنهجك</summary>' +
      '<form class="add-form card" id="qForm">' +
      '<div class="grid2"><div class="field"><label for="qSubj">المادة</label>' +
      '<input type="text" id="qSubj" list="subjList" placeholder="مثال: كيمياء" required>' +
      '<datalist id="subjList">' + subs.map(function (s) { return '<option value="' + esc(s.name) + '">'; }).join('') + '</datalist></div>' +
      '<div class="field"><label for="qChap">الفصل / الوحدة</label><input type="text" id="qChap" list="chapList" placeholder="مثال: الباب الأول" required></div></div>' + chapterDatalist() +
      '<div class="field"><label for="qText">نص السؤال</label><textarea id="qText" rows="2" required></textarea></div>' +
      '<div class="grid2"><div class="field"><label for="o1">الاختيار 1</label><input type="text" id="o1" required></div>' +
      '<div class="field"><label for="o2">الاختيار 2</label><input type="text" id="o2" required></div>' +
      '<div class="field"><label for="o3">الاختيار 3</label><input type="text" id="o3" required></div>' +
      '<div class="field"><label for="o4">الاختيار 4</label><input type="text" id="o4" required></div></div>' +
      '<div class="field"><label for="qCorrect">الإجابة الصحيحة</label><select id="qCorrect"><option value="0">الاختيار 1</option><option value="1">الاختيار 2</option><option value="2">الاختيار 3</option><option value="3">الاختيار 4</option></select></div>' +
      '<div class="field"><label for="qWhy">شرح قصير (اختياري)</label><input type="text" id="qWhy" placeholder="ليه دي الإجابة الصح؟"></div>' +
      '<div class="row"><button class="btn primary" type="submit">احفظ السؤال</button></div>' +
      '</form></details>' + bulkHTML('local');
  }

  function quizRunHTML() {
    var q = quiz.list[quiz.i];
    var ans = quiz.answers[quiz.i];
    var sub = quizSubjects().filter(function (s) { return s.id === quiz.sid; })[0] || { name: '', color: COLORS[0] };
    var pct = Math.round((quiz.i + 1) / quiz.list.length * 100);
    return '<section class="card qcard">' +
      '<div class="qtop"><span class="qmeta">' + esc(sub.name) + ' · ' + esc(q.c) + '</span>' +
      '<span class="qmeta">' + diffChip(q) + (isImp(q) ? ' <b class="imp-badge">★ مهم</b>' : '') + ' · سؤال ' + (quiz.i + 1) + ' من ' + quiz.list.length + '</span></div>' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
      '<p class="qtext">' + esc(q.q) + '</p>' +
      '<div class="opts">' + q.o.map(function (o, i) {
        return '<button class="opt" type="button" data-act="pickOpt" data-i="' + i + '" aria-pressed="' + (ans === i) + '">' +
          '<span class="k">' + ['أ', 'ب', 'ج', 'د'][i] + '</span><span>' + esc(o) + '</span></button>';
      }).join('') + '</div>' +
      '<div class="qnav"><button class="btn ghost sm" type="button" data-act="prevQ"' + (quiz.i === 0 ? ' disabled' : '') + '>السابق</button>' +
      '<div class="row">' +
      '<button class="btn ghost sm" type="button" data-act="skipQ">تخطي</button>' +
      '<button class="btn primary sm" type="button" data-act="nextQ"' + (ans == null ? ' disabled' : '') + '>' +
      (quiz.i === quiz.list.length - 1 ? 'اعرض النتيجة' : 'التالي') + '</button></div></div>' +
      '</section>' + '<p class="tiny" style="text-align:center;margin-top:12px">الإجابة مش هتظهر غير في الآخر — زي الامتحان.</p>';
  }

  function quizResultHTML() {
    var r = quiz.result;
    var pct = Math.round(r.correct / r.total * 100);
    var subs = quizSubjects().filter(function (s) { return s.id === quiz.sid; })[0] || { name: '' };
    var html = '<section class="card result">' +
      '<div class="score-ring">' + ringSVG(pct, 132, 10) + '<div class="val"><b>' + r.correct + '/' + r.total + '</b><span>' + pct + '%</span></div></div>' +
      '<h2>' + (pct >= 80 ? 'شغل ممتاز' : pct >= 50 ? 'كويس، في تحسين' : 'محتاج مراجعة') + '</h2>' +
      '<p class="sub">' + esc(subs.name) + (quiz.chapter ? ' · ' + esc(quiz.chapter) : '') + ' · +' + r.xp + ' نقطة</p>';

    var chs = r.chapters;
    var names = Object.keys(chs);
    if (names.length) {
      html += '<div class="weak"><h3>نقاط الضعف</h3>' + names.map(function (n) {
        var c = chs[n], p = Math.round(c.correct / c.total * 100);
        var cls = p >= 80 ? '' : p >= 50 ? 'low' : 'bad';
        return '<div class="wrow ' + cls + '"><b>' + esc(n) + ' <span class="muted">' + c.correct + '/' + c.total + '</span></b>' +
          '<span class="wbar"><i style="width:' + p + '%"></i></span></div>';
      }).join('') + '</div>';
    }

    if (r.wrong.length) {
      html += '<div class="review"><h3 style="font-size:.86rem;font-weight:700;margin:18px 0 8px;color:var(--ink-2)">راجع اللي غلطت فيه</h3>' +
        r.wrong.map(function (w) {
          return '<div class="rev"><p class="rq">' + esc(w.q) + '</p>' +
            '<p class="ra bad"><b>إجابتك:</b><span>' + esc(w.your == null ? 'بدون إجابة' : w.your) + '</span></p>' +
            '<p class="ra"><b>الصح:</b><span>' + esc(w.right) + '</span></p>' +
            (w.why ? '<p class="why">' + esc(w.why) + '</p>' : '') + '</div>';
        }).join('') + '</div>';
    } else {
      html += '<p class="note" style="justify-content:center;margin-top:16px">كل الإجابات صح. جرّب فصل تاني أو ضيف أسئلة أصعب.</p>';
    }

    html += '<div class="row" style="margin-top:20px;justify-content:center">' +
      (r.wrong.length ? '<button class="btn" type="button" data-act="retryWrongNow">أعد اللي غلطت فيه</button>' : '') +
      '<button class="btn primary" type="button" data-act="quizHome">رجوع للأسئلة</button></div></section>' + footerHTML();
    return html;
  }

  function startQuiz(sid, chapter, onlyIds) {
    if (examLimitReached()) { toast('وصلت لحد الامتحانات في باقتك النهاردة'); return; }
    var list = qsBySubject(sid).filter(function (q) {
      if (impOnly && !onlyIds && !isImp(q)) return false;
      if (diffFilter !== 'all' && !onlyIds && diffOf(q) !== diffFilter) return false;
      if (chapter && q.c !== chapter) return false;
      if (onlyIds && onlyIds.indexOf(q.id) < 0) return false;
      return true;
    });
    if (!list.length) { toast('مفيش أسئلة هنا لسه'); return; }
    quiz = { sid: sid, chapter: chapter || '', list: list, i: 0, answers: list.map(function () { return null; }), done: false, result: null };
    render();
  }

  function finishQuiz() {
    var r = { at: Date.now(), sid: quiz.sid, total: quiz.list.length, correct: 0, chapters: {}, wrong: [], xp: 0 };
    quiz.list.forEach(function (q, i) {
      var ok = quiz.answers[i] === q.a;
      if (!r.chapters[q.c]) r.chapters[q.c] = { correct: 0, total: 0 };
      r.chapters[q.c].total++;
      if (ok) { r.correct++; r.chapters[q.c].correct++; }
      else r.wrong.push({ q: q.q, your: quiz.answers[i] == null ? null : q.o[quiz.answers[i]], right: q.o[q.a], why: q.w, id: q.id });
    });
    r.xp = r.correct * 4 + 8;
    quiz.done = true;
    quiz.result = r;
    state.results = (state.results || []).concat([{ at: r.at, sid: r.sid, correct: r.correct, total: r.total, wrong: r.wrong.map(function (w) { return w.id; }) }]).slice(-12);
    addXp(r.xp);
    touchStreak();
    save();
    if (window.TanwirDB) {
      var subName = (quizSubjects().filter(function (x) { return x.id === quiz.sid; })[0] || {}).name || '';
      var items = quiz.list.map(function (q, i) { return { id: q.id, a: quiz.answers[i] }; });
      window.TanwirDB.submit(subName, quiz.chapter || '', r.total, r.correct, items).then(function (res) {
        if (res && !res.offline && !res.error) refreshMe();
      });
    }
    render();
  }

  /* ============ ratings ============ */
  var ratingsCache = { key: null, data: null, loading: false, myStars: 0 };

  function starsHTML(avg, size) {
    var full = Math.round(avg || 0);
    var out = '';
    for (var i = 1; i <= 5; i++) {
      out += '<span class="star' + (i <= full ? ' on' : '') + '"' + (size ? ' style="font-size:' + size + '"' : '') + '>★</span>';
    }
    return '<span class="stars">' + out + '</span>';
  }
  function loadRatings(subject) {
    var key = subject || '';
    if (ratingsCache.key === key && (ratingsCache.data || ratingsCache.loading)) return;
    ratingsCache.key = key; ratingsCache.loading = true;
    db().ratings(subject || null).then(function (r) {
      ratingsCache.loading = false;
      if (r && !r.offline && !r.error) { ratingsCache.data = r; if (view === 'materials') render(); }
    });
  }
  function ratingsHTML(subject) {
    var subj = subject || '';
    loadRatings(subj);
    var d = ratingsCache.data || { avg: 0, n: 0, items: [] };
    var items = (d.items || []).slice(0, 3);
    var html = '<div class="card ratings">' +
      '<div class="rate-head"><div><b>تقييم ' + (subj ? esc(subj) : 'الموقع') + '</b>' +
      '<small>' + (d.n ? starsHTML(d.avg) + ' ' + d.avg + ' من 5 · ' + d.n + ' تقييم' : 'لسه مفيش تقييم') + '</small></div></div>';
    if (items.length) {
      html += '<div class="rate-list">' + items.map(function (r) {
        return '<div class="rate-item"><div><b>' + esc(r.name) + '</b> ' + starsHTML(r.stars, '13px') + '</div>' +
          (r.comment ? '<p>' + esc(r.comment) + '</p>' : '') + '</div>';
      }).join('') + '</div>';
    }
    if (me) {
      html += '<form id="rateForm" class="rate-form" data-subject="' + esc(subj) + '">' +
        '<div class="rate-pick">' + [1,2,3,4,5].map(function (n) {
          return '<button type="button" class="star-btn" data-act="pickStar" data-n="' + n + '" aria-pressed="false">★</button>';
        }).join('') + '</div>' +
        '<input type="text" id="rateComment" maxlength="280" placeholder="تعليق قصير (اختياري)">' +
        '<button class="btn sm primary" type="submit">أرسل التقييم</button></form>';
    } else {
      html += '<p class="tiny">التقييم للحسابات — <a href="#" data-act="goProfile">سجّل دخولك</a> عشان تقيّم.</p>';
    }
    html += '</div>';
    return html;
  }

  /* ============ materials ============ */
  var matFilter = 'all';
  var TYPES = { note: 'ملخص', memo: 'مذكرة', video: 'فيديو', exam: 'امتحان' };

  /* فهرس المنهج: الأبواب والدروس (بيتعبّى من curriculum.js) */
  function chapterDatalist() {
    var CUR = window.CURRICULUM; if (!CUR) return '';
    var seen = {}, names = [];
    (CUR.branches.science.subjects.concat(CUR.branches.arts.subjects)).forEach(function (s) {
      (s.chapters || []).forEach(function (ch) { if (ch && ch.title && !seen[ch.title]) { seen[ch.title] = 1; names.push(ch.title); } });
    });
    if (!names.length) return '';
    return '<datalist id="chapList">' + names.map(function (n) { return '<option value="' + esc(n) + '"></option>'; }).join('') + '</datalist>';
  }

  function indexHTML(filter) {
    var CUR = window.CURRICULUM; if (!CUR) return '';
    var subs = state.subjects || [];
    function withCh(s) { var c = CUR.find(s.id); return (c && c.chapters && c.chapters.length) ? c : null; }
    var picked = filter !== 'all' ? subs.filter(function (s) { return s.id === filter; }) : subs;
    function chaptersFromTopics(s) {
      var items = (topicsCache.items || []).filter(function (t) { return t.subject === s.name; });
      if (!items.length) return null;
      var order = [], map = {};
      items.forEach(function (t) {
        var k = t.chapter || 'موضوعات';
        if (!map[k]) { map[k] = { n: order.length + 1, title: k, lessons: [] }; order.push(map[k]); }
        map[k].lessons.push(topicTitle(t.topic));
      });
      return order;
    }
    var cards = picked.map(function (s) {
      var c = withCh(s);
      if (!c) {
        var chs = chaptersFromTopics(s);
        if (chs) c = { id: s.id, name: s.name, chapters: chs };
      }
      return { s: s, c: c };
    }).filter(function (x) { return x.c; });
    if (!cards.length) {
      if (filter !== 'all') return '';
      return '<div class="note idx-note"><div><b>الفهرس قيد المراجعة</b><span>هنكتب أبواب ودروس كل كتاب من فهرس الكتاب الرسمي نفسه، مش تخمين. لحد ساعتها بتضيف الملخصات والأسئلة بإيدك.</span></div></div>';
    }
    var nCards = cards.length === 1 ? 'مادة واحدة' : cards.length === 2 ? 'مادتين' : cards.length + ' مواد';
    var html = '<div class="idx"><div class="idx-head"><b>فهرس المنهج</b><span>' + nCards + '</span></div>';
    cards.forEach(function (x) {
      html += '<details class="idx-sub"' + (cards.length === 1 ? ' open' : '') + '><summary><b>' + esc(x.s.name) + '<span class="muted">' + (x.s.periods ? x.s.periods + ' حصة/أسبوع · ' : '') + (x.c.chapters.length === 1 ? 'باب واحد' : x.c.chapters.length === 2 ? 'بابين' : x.c.chapters.length + ' أبواب') + '</span></summary><ol class="idx-list">';
      x.c.chapters.forEach(function (ch) {
        html += '<li><b>' + esc(ch.title) + '</b>' + (ch.lessons && ch.lessons.length ? '<div class="idx-lessons">' + ch.lessons.map(function (l) { return '<span>' + esc(l) + '</span>'; }).join('') + '</div>' : '') + '</li>';
      });
      html += '</ol></details>';
    });
    return html + '</div>';
  }

  function matHTML() {
    var list = (state.materials || []).slice().sort(function (a, b) { return b.at - a.at; });
    if (matFilter !== 'all') list = list.filter(function (m) { return m.sid === matFilter; });
    var html = '<section class="block" style="margin-top:6px"><div class="block-head"><h2>الملخصات والمذكرات</h2><span class="muted">' + (state.materials || []).length + ' ' + ar((state.materials || []).length, 'عنصر', 'عنصرين', 'عناصر', 'عنصرًا') + '</span></div>';

    var subs = state.subjects;
    if (subs.length) {
      html += '<div class="seg"><button type="button" data-act="matFilter" data-f="all" aria-pressed="' + (matFilter === 'all') + '">الكل</button>' +
        subs.map(function (s) {
          return '<button type="button" data-act="matFilter" data-f="' + s.id + '" aria-pressed="' + (matFilter === s.id) + '">' + esc(s.name) + '</button>';
        }).join('') + '</div>';
    }

    if (topicsCache.items === null && !topicsCache.loading) loadTopics(matFilter);
    html += indexHTML(matFilter);
    html += topicsHTML(matFilter);
    if (!list.length) {
      html += '<div class="empty">' +
        '<svg viewBox="0 0 24 24" width="30" height="30"><path d="M6 3.8h7.6L19 9.2v11a1.8 1.8 0 0 1-1.8 1.8H6a1.8 1.8 0 0 1-1.8-1.8V5.6A1.8 1.8 0 0 1 6 3.8Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M13.3 3.9v5.4h5.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>' +
        '<b>لسه مفيش ملخصات</b><p>ضيف لينك أي ملخص أو مذكرة أو فيديو شرح، وكل حاجة تبقى في مكان واحد بدل ما تلف في الجروب.</p></div>';
    } else {
      html += '<div class="mat-list stagger">' + list.map(function (m) {
        var sub = subjectById(m.sid);
        var t = m.type || 'note';
        return '<div class="mat"><span class="micon">' +
          '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M6 3.8h7.6L19 9.2v11a1.8 1.8 0 0 1-1.8 1.8H6a1.8 1.8 0 0 1-1.8-1.8V5.6A1.8 1.8 0 0 1 6 3.8Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M13.3 3.9v5.4h5.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>' +
          '</span><span class="mbody"><b>' + esc(m.title) + '</b><small>' + esc(sub ? sub.name : 'عام') + ' · <span class="tag ' + (t === 'video' ? 'video' : t === 'exam' ? 'exam' : '') + '">' + (TYPES[t] || 'ملخص') + '</span></small></span>' +
          '<span class="mact"><a href="' + esc(m.url) + '" target="_blank" rel="noopener" aria-label="فتح">' +
          '<svg viewBox="0 0 24 24" width="17" height="17"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 19V8a1.5 1.5 0 0 1 1.5-1.5H10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></a>' +
          '<button type="button" data-act="delMat" data-id="' + m.id + '" aria-label="حذف">' +
          '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M5 7h14M9.5 7V5.2h5V7M7 7l.8 12.2a1.5 1.5 0 0 0 1.5 1.3h5.4a1.5 1.5 0 0 0 1.5-1.3L17 7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button></span></div>';
      }).join('') + '</div>';
    }

    html += ratingsHTML(matFilter === 'all' ? '' : ((subjectById(matFilter) || {}).name || ''));
    html += '<details class="add-box" id="matAddBox"><summary>' +
      '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>ضيف ملخص أو لينك</summary>' +
      '<form class="add-form card" id="matForm">' +
      '<div class="field"><label for="mTitle">العنوان</label><input type="text" id="mTitle" placeholder="مثال: ملخص الباب الأول" required></div>' +
      '<div class="grid2"><div class="field"><label for="mSubj">المادة</label><select id="mSubj">' + subjectOptions('') + '<option value="none">عام</option></select></div>' +
      '<div class="field"><label for="mType">النوع</label><select id="mType"><option value="note">ملخص</option><option value="memo">مذكرة</option><option value="video">فيديو</option><option value="exam">امتحان سابق</option></select></div></div>' +
      '<div class="field"><label for="mUrl">اللينك</label><input type="url" id="mUrl" placeholder="https://…" inputmode="url" required></div>' +
      '<div class="row"><button class="btn primary" type="submit">احفظ</button></div>' +
      '<p class="tiny">اللينك بيتحفظ على جهازك بس — لو بعتّه لحد تاني، هيحتاج يضيفه عنده.</p>' +
      '</form></details>' + footerHTML();
    return html;
  }

  /* ---------- استيراد أسئلة دفعة واحدة ---------- */
  function bulkTemplateJSON() {
    return JSON.stringify([
      { subject: 'الفيزياء', chapter: 'الباب الأول', q: 'اكتب نص السؤال هنا', options: ['اختيار 1', 'اختيار 2', 'اختيار 3', 'اختيار 4'], correct: 0, why: 'شرح قصير ليه دي الإجابة الصح' },
      { subject: 'الكيمياء', chapter: 'الباب الثاني', q: 'سؤال تاني', options: ['أ', 'ب', 'ج', 'د'], correct: 'B' }
    ], null, 2);
  }
  function downloadBulkTemplate() {
    var blob = new Blob([bulkTemplateJSON()], { type: 'application/json;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'tanwir-questions-template.json';
    document.body.appendChild(a); a.click(); a.remove();
    toast('اتنزّل النموذج');
  }
  function resolveSubject(raw) {
    var name = String(raw || '').trim();
    if (!name) return null;
    var CUR = window.CURRICULUM;
    var id = '';
    if (CUR && CUR.find && CUR.find(name)) id = name;
    if (!id) id = subjectIdFor(name);
    var display = name;
    if (id && CUR && CUR.find) { var found = CUR.find(id); if (found) display = found.name; }
    return { id: id || ('c_' + name.replace(/\s+/g, '-')), name: display };
  }
  function parseBulk(text) {
    var arr;
    try { arr = JSON.parse(text); } catch (e) { return { error: 'النص مش JSON صالح. اتأكد من الأقواس والفواصل.' }; }
    if (!Array.isArray(arr)) arr = arr && arr.questions;
    if (!Array.isArray(arr)) return { error: 'لازم يكون مصفوفة أسئلة [ { ... }, { ... } ].' };
    var items = [], bad = [];
    arr.forEach(function (it, i) {
      if (!it || typeof it !== 'object') { bad.push(i + 1); return; }
      var subj = resolveSubject(it.subject || it.s);
      var q = String(it.q || it.question || '').trim();
      var opts = (it.options || it.o || []).map(function (o) { return String(o).trim(); });
      var correct = (it.correct != null) ? it.correct : it.a;
      if (typeof correct === 'string') {
        var m = correct.trim().toUpperCase();
        var map = { A: 0, B: 1, C: 2, D: 3, '1': 0, '2': 1, '3': 2, '4': 3 };
        correct = map[m];
      }
      correct = parseInt(correct, 10);
      var chap = String(it.chapter || it.c || '').trim();
      var why = String(it.why || it.w || '').trim();
      if (!subj || !q || opts.length < 4 || opts.slice(0, 4).some(function (o) { return !o; }) || !(correct >= 0 && correct < 4)) { bad.push(i + 1); return; }
      items.push({ sid: subj.id, subject: subj.name, chapter: chap || 'عام', q: q, options: opts.slice(0, 4), correct: correct, why: why });
    });
    return { items: items, bad: bad };
  }
  var bulkState = { mode: '', html: '', open: false };
  function bulkHTML(mode) {
    var id = mode === 'admin' ? 'bulkBoxA' : 'bulkBoxL';
    var keep = bulkState.open && bulkState.mode === mode;
    return '<details class="add-box bulk" id="' + id + '"' + (keep ? ' open' : '') + '><summary>' +
      '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 3.5v11m0 0 4-4m-4 4-4-4M5 20h14" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      'استيراد أسئلة دفعة واحدة (JSON)</summary>' +
      '<form class="add-form card" data-bulk="' + mode + '">' +
      '<p class="tiny">الصق مصفوفة JSON أو ارفع ملف .json. لكل سؤال: subject (اسم المادة) · chapter · q · options (٤ اختيارات) · correct (0-3 أو A-D) · why (اختياري).</p>' +
      '<textarea name="bulkText" placeholder=\'[{"subject":"الفيزياء","chapter":"الباب الأول","q":"نص السؤال","options":["أ","ب","ج","د"],"correct":0}]\'></textarea>' +
      '<div class="row"><input type="file" name="bulkFile" accept=".json,application/json">' +
      '<button class="btn ghost" type="button" data-act="bulkTpl">نزّل نموذج</button>' +
      '<button class="btn primary" type="submit">استورد</button></div>' +
      '<div class="bulk-sum"' + (keep && bulkState.html ? '' : ' hidden') + '>' + (keep ? bulkState.html : '') + '</div>' +
      '</form></details>';
  }
  function bulkSummary(ok, bad, total, extra) {
    var txt = 'اتضاف <b>' + ok + '</b> سؤال من ' + total + '.';
    if (bad && bad.length) txt += ' <span class="bad">اتخطى ' + bad.length + ' (سؤال رقم ' + bad.slice(0, 8).join('، ') + ')</span>.';
    if (extra) txt += ' ' + extra;
    return txt;
  }
  function runBulk(form) {
    var mode = form.getAttribute('data-bulk');
    var ta = form.querySelector('[name=bulkText]');
    var sum = form.querySelector('.bulk-sum');
    var parsed = parseBulk(ta.value || '');
    if (parsed.error) { sum.hidden = false; sum.innerHTML = '<span class="bad">' + esc(parsed.error) + '</span>'; return; }
    if (!parsed.items.length) { sum.hidden = false; sum.innerHTML = '<span class="bad">مفيش سؤال صالح في النص.</span>'; return; }
    if (mode === 'admin') {
      sum.hidden = false; sum.textContent = 'بيتحفظ… (' + parsed.items.length + ')';
      var ok = 0, fail = 0;
      var chain = Promise.resolve();
      parsed.items.forEach(function (it) {
        chain = chain.then(function () {
          return db().saveQuestion({ subject: it.subject, chapter: it.chapter, q: it.q, options: it.options, correct: it.correct, why: it.why })
            .then(function (r) { if (r && !r.offline && !r.error) ok++; else fail++; })
            .catch(function () { fail++; });
        });
      });
      chain.then(function () {
        bulkState = { mode: 'admin', html: bulkSummary(ok, parsed.bad, parsed.items.length, fail ? 'وفشل ' + fail + ' في الحفظ.' : ''), open: true };
        admin.loaded = false; loadAdmin(); refreshContent();
        if (ok) toast('اتضاف ' + ok + ' سؤال');
      });
      return;
    }
    var added = 0;
    parsed.items.forEach(function (it) {
      state.custom.push({ id: 'c' + uid(), s: it.sid, sn: it.subject, c: it.chapter, q: it.q, o: it.options, a: it.correct, w: it.why });
      added++;
    });
    save();
    bulkState = { mode: 'local', html: bulkSummary(added, parsed.bad, parsed.items.length, 'محفوظة على جهازك.'), open: true };
    toast('اتضاف ' + added + ' سؤال');
    render();
  }
  function bindBulk() {
    $$('form[data-bulk]').forEach(function (f) {
      f.addEventListener('submit', function (e) { e.preventDefault(); runBulk(f); });
      var file = f.querySelector('input[type=file]');
      if (file) file.addEventListener('change', function () {
        var fx = file.files && file.files[0];
        if (!fx) return;
        var rd = new FileReader();
        rd.onload = function () { f.querySelector('[name=bulkText]').value = String(rd.result || ''); };
        rd.readAsText(fx, 'utf-8');
      });
    });
  }

  function bindQuiz() {
    bindBulk();
    var f = $('#qForm');
    if (f) f.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('#qSubj').value.trim(), chap = $('#qChap').value.trim(), text = $('#qText').value.trim();
      var opts = [$('#o1').value.trim(), $('#o2').value.trim(), $('#o3').value.trim(), $('#o4').value.trim()];
      if (!name || !chap || !text || opts.some(function (o) { return !o; })) { toast('كمّل السؤال والاختيارات'); return; }
      var known = quizSubjects().filter(function (s) { return s.name.trim() === name; })[0];
      var sid = known ? known.id : 'c_' + name.replace(/\s+/g, '-');
      state.custom.push({ id: 'c' + uid(), s: sid, sn: known ? known.name : name, c: chap, q: text, o: opts, a: parseInt($('#qCorrect').value, 10) || 0, w: $('#qWhy').value.trim() });
      save(); toast('اتحفظ السؤال'); render();
    });
  }

  function bindMat() {
    var rf = $('#rateForm');
    if (rf) rf.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!ratingsCache.myStars) { toast('اختار عدد النجوم الأول'); return; }
      db().rate(rf.getAttribute('data-subject'), null, ratingsCache.myStars, $('#rateComment').value.trim()).then(function (r) {
        if (!r || r.offline || r.error) { toast('مش قادر أبعت التقييم دلوقتي'); return; }
        toast('شكرًا على تقييمك');
        ratingsCache.data = null; ratingsCache.key = null; ratingsCache.myStars = 0;
        render();
      });
    });
    var f = $('#matForm');
    if (f) f.addEventListener('submit', function (e) {
      e.preventDefault();
      var title = $('#mTitle').value.trim(), url = $('#mUrl').value.trim();
      var sid = $('#mSubj').value;
      if (!title || !url) { toast('كمّل العنوان واللينك'); return; }
      if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
      state.materials.push({ id: uid(), title: title, url: url, sid: sid === 'none' ? '' : sid, type: $('#mType').value, at: Date.now() });
      save(); toast('اتضاف'); render();
    });
  }

  /* ============ leaderboard ============ */
  var board = { period: 'week', rows: null, loading: false, error: null };

  function myEntry() {
    return {
      id: 'me',
      name: (state.name && state.name.trim()) || 'أنت',
      points: state.xp || 0,
      streak: (state.streak && state.streak.count) || 0,
      me: true
    };
  }
  function loadBoard() {
    if (board.loading) return;
    var B = window.MZKBackend;
    if (!B) return;
    board.loading = true;
    board.error = null;
    B.leaderboard(board.period).then(function (rows) {
      board.rows = rows;
      board.loading = false;
      if (view === 'rank') render();
    }).catch(function (err) {
      board.loading = false;
      board.error = 'مش قادر أحمّل الترتيب دلوقتي';
      if (view === 'rank') render();
    });
  }
  function loadBoard2() {
    if (board2.loading || !db()) return;
    board2.loading = true;
    db().board(board2.period).then(function (rows) {
      board2.loading = false;
      if (!rows || rows.offline) { board2.offline = true; board2.error = 'مش قادر أوصل للسيرفر دلوقتي — الترتيب هيظهر لما النت يرجع.'; }
      else if (rows.error) { board2.error = 'حصل خطأ في تحميل الترتيب.'; }
      else { board2.rows = rows; board2.offline = false; board2.error = ''; }
      if (view === 'rank') render();
    });
  }

  function rankHTML() {
    if (!me) {
      return '<section class="block" style="margin-top:6px"><div class="block-head"><h2>الترتيب</h2><span class="muted">أسبوعي وكلي</span></div>' +
        '<div class="empty"><b>الترتيب محتاج حساب</b><p>سجّل باسم مستخدم وكلمة سر بسيطة، ونقاطك تتحسب من نتايج الاختبارات وتظهر على أي جهاز.</p>' +
        '<button class="btn primary" type="button" data-act="goProfile" style="margin-top:14px">تسجيل الدخول / حساب جديد</button></div>' +
        '<div class="note"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 3 4 6.5v5c0 5 3.4 8.4 8 9.5 4.6-1.1 8-4.5 8-9.5v-5L12 3Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>' +
        '<div><b>مين في الترتيب</b><span>الطلبة اللي عملوا حساب بس. الزائر بيذاكر عادي، بس مبيظهرش في الترتيب.</span></div></div>' +
        footerHTML() + '</section>';
    }
    if (!board2.rows && !board2.loading) loadBoard2();
    var rows = board2.rows || [];
    var myRank = 0;
    rows.forEach(function (r, i) { if (r.username === me.username) myRank = i + 1; });

    var html = '<section class="block" style="margin-top:6px"><div class="block-head"><h2>الترتيب</h2>' +
      '<span class="muted">' + (board2.offline ? 'غير متصل' : rows.length + ' طالب') + '</span></div>' +
      '<div class="seg">' +
      '<button type="button" data-period="week" aria-pressed="' + (board2.period === 'week') + '">هذا الأسبوع</button>' +
      '<button type="button" data-period="total" aria-pressed="' + (board2.period === 'total') + '">كل الوقت</button>' +
      '</div>';

    html += '<div class="me-card"><div class="me-rank"><span>مركزك</span><b>' + (myRank ? '#' + myRank : '—') + '</b></div>' +
      '<div class="me-stats"><div><b>' + (me.total || 0) + '</b><span>إجمالي</span></div>' +
      '<div><b>' + (me.week || 0) + '</b><span>هذا الأسبوع</span></div>' +
      '<div><b>' + levelInfo().level + '</b><span>المستوى</span></div></div></div>';

    if (board2.error) {
      html += '<div class="note warn"><div><b>الترتيب مش متاح</b><span>' + esc(board2.error) + '</span>' +
        '<button class="btn sm" type="button" data-act="reloadBoard" style="margin-top:8px">جرّب تاني</button></div></div>';
    } else if (!rows.length) {
      html += '<div class="board-skel">' + new Array(5).join('<span></span>') + '</div>';
    } else {
      html += '<div class="board"><div class="bhead"><span></span><span></span><span>الطالب</span><span>النقاط</span><span>أيام</span></div><div class="stagger">' +
        rows.map(function (r, i) {
          var rank = i + 1;
          var top = rank <= 3 ? ' top top-' + rank : '';
          var isMe = r.username === me.username;
          var b = badgeOf(r.joined, r.points);
          var days = r.joined ? Math.max(0, Math.floor((Date.now() - new Date(r.joined).getTime()) / 86400000)) : 0;
          return '<div class="brow' + (isMe ? ' is-me' : '') + top + '">' +
            '<span class="brank">' + rank + '</span>' +
            avatarHTML({ display_name: r.display_name, avatar_url: r.avatar_url }, 'bavatar') +
            '<span class="bname">' + esc(r.display_name) + ' <span class="badge ' + b.k + '">' + b.t + '</span>' + (isMe ? ' <em>أنت</em>' : '') + '</span>' +
            '<span class="bpts">' + r.points + '<i>نقطة</i></span>' +
            '<span class="bstreak">' + days + '</span>' +
            '</div>';
        }).join('') + '</div></div>';
    }

    html += '<div class="note"><svg viewBox="0 0 24 24" width="18" height="18"><path d="m12 3 2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.3l6-.8L12 3Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>' +
      '<div><b>إزاي بتجمع نقاط</b><span>٤ نقاط لكل إجابة صح + ٨ لإكمال الاختبار، وبتتحسب على السيرفر من نتيجة الاختبار نفسه.</span></div></div>' +
      footerHTML() + '</section>';
    return html;
  }

  function bindRank() {
    $$('#view [data-period]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.getAttribute('data-period');
        if (p === board2.period) return;
        board2.period = p;
        board2.rows = null;
        render();
        loadBoard2();
      });
    });
  }


  /* ============ assistant (بحث محلي في محتوى الموقع) ============ */
  var chat = [];

  /* مرادفات المواد — عشان «فيزيا» و«فيزياء» و«الفيزياء» يوصلوا لنفس المادة */
  var SUBJ_ALIAS = {
    'فيزيا': 'physics', 'فيزياء': 'physics', 'فزياء': 'physics',
    'كيميا': 'chemistry', 'كيمياء': 'chemistry', 'كيمستري': 'chemistry',
    'احياء': 'biology', 'احيا': 'biology', 'بايولوجي': 'biology',
    'رياضه': 'math-pure', 'رياضيات': 'math-pure', 'ماث': 'math-pure', 'جبر': 'math-pure', 'هندسه': 'math-pure', 'تفاضل': 'math-pure', 'تكامل': 'math-pure', 'مثلثات': 'math-pure',
    'تطبيقات': 'math-app', 'استاتيكا': 'math-app', 'ديناميكا': 'math-app', 'ميكانيكا': 'math-app',
    'نحو': 'nahw', 'صرف': 'sarf', 'بلاغه': 'balagha', 'ادب': 'adab', 'نصوص': 'adab', 'مطالعه': 'mutalaa', 'انشاء': 'mutalaa', 'عروض': 'arud', 'قافيه': 'arud',
    'فقه': 'fiqh', 'حديث': 'fiqh', 'تفسير': 'tafsir', 'توحيد': 'tawhid', 'فرق': 'firaq',
    'منطق': 'mantiq', 'تاريخ': 'history', 'جغرافيا': 'geography', 'جغرافيه': 'geography', 'فلسفه': 'philosophy',
    'مواطنه': 'citizenship', 'انجليزي': 'english', 'انجليزيه': 'english', 'فرنساوي': 'french', 'فرنسي': 'french'
  };

  function normAr(t) {
    return String(t || '')
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
      .replace(/\u0649/g, '\u064A')
      .replace(/\u0629/g, '\u0647')
      .replace(/[^\u0621-\u064A0-9a-zA-Z\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }
  function bareWord(w) { return w.replace(/^\u0627\u0644/, ''); }
  function tokens(t) {
    return normAr(t).split(' ').map(bareWord).filter(function (w) { return w.length > 2; });
  }
  function hasAny(q, list) {
    for (var i = 0; i < list.length; i++) if (q.indexOf(list[i]) >= 0) return true;
    return false;
  }

  function remoteMaterials() { return (window.__content && window.__content.materials) || []; }
  function remoteQuestions() {
    return ((window.__content && window.__content.questions) || []).map(function (q) {
      return { id: q.id, s: q.subject, c: q.chapter, q: q.q, o: q.options, a: q.a, w: q.why, d: q.difficulty || 'متوسط', remote: true };
    }).filter(function (q) { return branchAllowed(q.s); });
  }
  function subNameOf(sid) {
    var list = quizSubjects();
    for (var i = 0; i < list.length; i++) if (list[i].id === sid) return list[i].name;
    return sid;
  }
  function curriculumSubject(sid) {
    return (window.CURRICULUM && window.CURRICULUM.find) ? window.CURRICULUM.find(sid) : null;
  }
  function subjectFromText(q) {
    var keys = Object.keys(SUBJ_ALIAS);
    for (var i = 0; i < keys.length; i++) {
      if (q.indexOf(normAr(keys[i])) >= 0) return SUBJ_ALIAS[keys[i]];
    }
    var all = [];
    if (window.CURRICULUM) all = window.CURRICULUM.branches.science.subjects.concat(window.CURRICULUM.branches.arts.subjects);
    for (var j = 0; j < all.length; j++) {
      var n = normAr(all[j].name);
      if (n && q.indexOf(n) >= 0) return all[j].id;
    }
    return '';
  }

  function planAnswer() {
    var today = todayStr();
    var list = sessionsFor(today);
    if (!list.length) return {
      text: 'لسه مفيش خطة للنهاردة. افتح تبويب الخطة، اكتب موادك وتواريخ امتحاناتك، واضغط «ابنِ الخطة» — وأنا أحسبلك كل يوم تذاكر إيه.',
      chips: [{ t: 'افتح الخطة', go: 'plan' }]
    };
    var bySub = {}, order = [];
    list.forEach(function (s) {
      if (bySub[s.sid] == null) { bySub[s.sid] = 0; order.push(s.sid); }
      bySub[s.sid] += s.minutes;
    });
    var done = list.filter(function (s) { return state.done && state.done[s.key]; }).length;
    var txt = 'خطة النهاردة: ' + order.map(function (sid) {
      var sub = subjectById(sid);
      return (sub ? sub.name : 'مادة') + ' ' + minsLabel(bySub[sid]);
    }).join('، ') + '.';
    txt += '\nخلصت ' + done + ' من ' + list.length + ' جلسة.';
    var exams = state.subjects.filter(function (s) { return s.exam && s.exam >= today; })
      .sort(function (a, b) { return a.exam.localeCompare(b.exam); }).slice(0, 3)
      .map(function (s) { return s.name + ': ' + daysLeftLabel(diffDays(today, s.exam)); });
    if (exams.length) txt += '\nالأقرب: ' + exams.join(' · ');
    return { text: txt, chips: [{ t: 'افتح الخطة', go: 'plan' }, 'خطة الأسبوع', 'إيه أضعف مادة عندي؟'] };
  }

  function subjectAnswer(sid, name) {
    var mats = (state.materials || []).filter(function (m) { return m.sid === sid; })
      .concat(remoteMaterials().filter(function (m) { return normAr(m.subject) === normAr(name); }));
    var qs = allQuestions().filter(function (q) { return normAr(subNameOf(q.s)) === normAr(name); })
      .concat(remoteQuestions().filter(function (q) { return normAr(q.s) === normAr(name); }));
    var chs = (curriculumSubject(sid) || {}).chapters || [];
    var out = ['مادة ' + name + ': عندنا ' + qs.length + ' سؤال و' + mats.length + ' ملخص/مذكرة.'];
    if (chs.length) out.push('أبوابها: ' + chs.slice(0, 4).map(function (c) { return c.title; }).join(' · '));
    if (mats.length) out.push('أقرب حاجة: ' + mats.slice(0, 3).map(function (m) { return m.title; }).join(' · '));
    else out.push('مفيش ملخصات مضافة للمادة دي لسه — تقدر تضيف لينك من تبويب الملخصات.');
    var chips = [];
    if (qs.length) chips.push({ t: 'اختبرني في ' + name, quiz: sid });
    chips.push({ t: 'أسئلة ' + name, quiz: sid });
    chips.push({ t: 'ملخصات ' + name, go: 'materials' });
    return { text: out.join('\n'), chips: chips };
  }

  function quizAnswer(sid) {
    if (sid) {
      var name = subNameOf(sid) || (curriculumSubject(sid) || {}).name || 'المادة';
      var n = allQuestions().filter(function (q) { return normAr(subNameOf(q.s)) === normAr(name); }).length;
      if (!n) return { text: 'مفيش أسئلة في ' + name + ' لسه. تقدر تضيف سؤالك من تبويب الأسئلة، أو تبدأ بمادة تانية.', chips: [{ t: 'افتح بنك الأسئلة', go: 'quiz' }] };
      return { text: 'عندنا ' + n + ' سؤال في ' + name + '. الاختبار بيوريك نتيجتك وأضعف الأبواب، وكل إجابة صح بتزيد نقاطك.', chips: [{ t: 'ابدأ اختبار ' + name, quiz: sid }] };
    }
    var total = allQuestions().length;
    var subs = quizSubjects();
    return {
      text: 'بنك الأسئلة فيه ' + total + ' سؤال في ' + subs.length + ' مادة: ' + subs.map(function (s) { return s.name; }).join(' · ') + '.\nتقدر تختبر مادة كاملة أو باب معين، وتشوف اللي غلطت فيه بعد كده.',
      chips: [{ t: 'افتح بنك الأسئلة', go: 'quiz' }]
    };
  }

  function materialsAnswer(sid) {
    var all = (state.materials || []).concat(remoteMaterials());
    if (sid) {
      var name = subNameOf(sid) || (curriculumSubject(sid) || {}).name || '';
      var mine = all.filter(function (m) { return normAr(m.subject || '') === normAr(name) || m.sid === sid; });
      if (!mine.length) return { text: 'مفيش ملخصات في ' + name + ' لسه. تقدر تضيف أول لينك من تبويب الملخصات، والمشرف بيضيف لكل الطلبة.', chips: [{ t: 'افتح الملخصات', go: 'materials' }] };
      return { text: 'ملخصات ' + name + ': ' + mine.map(function (m) { return m.title; }).join(' · '), chips: [{ t: 'افتح الملخصات', go: 'materials' }] };
    }
    if (!all.length) return { text: 'مفيش ملخصات مضافة لسه. تقدر تضيف أول لينك من تبويب الملخصات، والمشرف يقدر يضيف ملخصات لكل مادة.', chips: [{ t: 'افتح الملخصات', go: 'materials' }] };
    return { text: 'عندنا ' + all.length + ' عنصر: ' + all.slice(0, 5).map(function (m) { return m.title; }).join(' · '), chips: [{ t: 'افتح الملخصات', go: 'materials' }] };
  }

  function curriculumAnswer(sid) {
    if (!window.CURRICULUM) return { text: 'فهرس المنهج لسه بيتجهز.' };
    if (sid) {
      var s = curriculumSubject(sid);
      var chs = (s && s.chapters) || [];
      if (!chs.length) return {
        text: 'فهرس ' + ((s && s.name) || 'المادة') + ' قيد المراجعة — بنكتب الأبواب والدروس من فهرس الكتاب الرسمي نفسه، مش تخمين. أول ما يتضاف هيظهر هنا وفي تبويب الملخصات.',
        chips: [{ t: 'افتح الملخصات', go: 'materials' }]
      };
      var txt = 'أبواب ' + s.name + ' (' + chs.length + '):\n' + chs.map(function (c, i) { return (i + 1) + '. ' + c.title + (c.lessons && c.lessons.length ? ' — ' + c.lessons.length + ' درس' : ''); }).join('\n');
      return { text: txt, chips: [{ t: 'ملخصات ' + s.name, go: 'materials' }, { t: 'أسئلة ' + s.name, quiz: sid }] };
    }
    var ready = [];
    var all = window.CURRICULUM.branches.science.subjects.concat(window.CURRICULUM.branches.arts.subjects);
    all.forEach(function (x) { if (x.chapters && x.chapters.length && ready.indexOf(x.name) < 0) ready.push(x.name); });
    if (!ready.length) return { text: 'فهرس المنهج قيد المراجعة لكل المواد. بنكتب الأبواب والدروس من فهرس الكتاب الرسمي، مش من الذاكرة. الملخصات والأسئلة شغالة عادي من غير الفهرس.', chips: [{ t: 'افتح الملخصات', go: 'materials' }] };
    return { text: 'المواد اللي فهرسها جاهز: ' + ready.join(' · '), chips: [{ t: 'افتح الملخصات', go: 'materials' }] };
  }

  function rankAnswer() {
    var pts = (me && me.points_total) || 0;
    var txt = me
      ? 'نقاطك ' + pts + '. الترتيب فيه لوحة أسبوعية ولوحة كل الوقت — كل إجابة صح في اختبار بتزود نقاطك، والزائر مش بيدخل الترتيب.'
      : 'الترتيب محتاج حساب: سجّل من البروفايل، وبعدها نقاطك بتتجمع من الاختبارات وتظهر في اللوحة الأسبوعية ولوحة كل الوقت.';
    return { text: txt, chips: [{ t: 'افتح الترتيب', go: 'rank' }, 'إزاي أجيب نقاط؟'] };
  }

  function helpAnswer() {
    return {
      text: 'أنا مساعد تنوير، بجاوب من محتوى الموقع نفسه:\n• خطتك وجلسات النهاردة\n• الملخصات وأبواب المنهج\n• بنك الأسئلة ونتايجك\n• الترتيب والنقاط\nاسألني باسم مادة أو باب، ولو مفيش عندي حاجة هقولك بصراحة.',
      chips: ['خطتي النهاردة', 'الملخصات', 'أسئلة الفيزياء', 'إيه أضعف مادة عندي؟']
    };
  }

  function weakestAnswer() {
    var res = (state.results || []).slice();
    if (!res.length) return { text: 'لسه معملتش أي اختبار، فمعنديش بيانات أقولك أضعف مادة. ابدأ اختبار صغير وأنا أحسبها.', chips: [{ t: 'افتح بنك الأسئلة', go: 'quiz' }] };
    var bySid = {};
    res.forEach(function (r) {
      var cur = bySid[r.sid] || { c: 0, t: 0 };
      cur.c += r.correct; cur.t += r.total; bySid[r.sid] = cur;
    });
    var rows = Object.keys(bySid).map(function (sid) {
      var x = bySid[sid];
      return { sid: sid, name: subNameOf(sid) || sid, pct: Math.round(x.c / x.t * 100) };
    }).sort(function (a, b) { return a.pct - b.pct; });
    var worst = rows[0];
    var txt = 'أضعف مادة عندك: ' + worst.name + ' (' + worst.pct + '%).' + (rows[1] ? ' بعدها ' + rows[1].name + ' (' + rows[1].pct + '%).' : '');
    var chips = [{ t: 'اختبرني في ' + worst.name, quiz: worst.sid }];
    return { text: txt, chips: chips };
  }

  function searchPool() {
    var pool = [];
    allQuestions().forEach(function (x) { pool.push({ kind: 'q', t: x.q + ' ' + (x.c || ''), label: x.q, ref: x }); });
    remoteQuestions().forEach(function (x) { pool.push({ kind: 'q', t: x.q + ' ' + (x.c || ''), label: x.q, ref: x }); });
    (state.materials || []).forEach(function (m) { pool.push({ kind: 'm', t: m.title + ' ' + (m.subject || ''), label: m.title, ref: m }); });
    remoteMaterials().forEach(function (m) { pool.push({ kind: 'm', t: m.title + ' ' + (m.subject || ''), label: m.title, ref: m }); });
    if (window.CURRICULUM) {
      window.CURRICULUM.branches.science.subjects.concat(window.CURRICULUM.branches.arts.subjects).forEach(function (s) {
        (s.chapters || []).forEach(function (c) {
          pool.push({ kind: 'ch', t: c.title + ' ' + s.name + ' ' + (c.lessons || []).join(' '), label: c.title + ' — ' + s.name, ref: { sid: s.id, title: c.title } });
        });
      });
    }
    return pool;
  }

  function searchAnswer(q) {
    var toks = tokens(q);
    if (!toks.length) return null;
    var pool = searchPool();
    var scored = pool.map(function (item) {
      var words = normAr(item.t).split(' ').map(bareWord);
      var hit = 0, strong = 0;
      toks.forEach(function (t) {
        for (var i = 0; i < words.length; i++) {
          if (words[i] === t) { strong += 1; hit = 1; break; }
          if (words[i].indexOf(t) === 0 && t.length > 2) { strong += 0.6; hit = 1; break; }
          if (words[i].indexOf(t) > 0) { hit = 1; break; }
        }
      });
      return { item: item, score: hit ? (strong + hit) / toks.length : 0 };
    }).filter(function (x) { return x.score >= 0.45; }).sort(function (a, b) { return b.score - a.score; });
    if (!scored.length) return null;
    var top = scored[0].item;
    if (top.kind === 'q') {
      var qq = top.ref;
      return { text: 'لقيت سؤال قريب:\n' + qq.q + '\nالإجابة: ' + qq.o[qq.a] + (qq.w ? '\nليه: ' + qq.w : ''), chips: [{ t: 'افتح بنك الأسئلة', go: 'quiz' }] };
    }
    if (top.kind === 'ch') {
      return { text: 'الباب ده في ' + top.ref.title + '، ومادة ' + (top.ref.sid ? (curriculumSubject(top.ref.sid) || {}).name || '' : '') + '.', chips: [{ t: 'افتح الملخصات', go: 'materials' }] };
    }
    var m = top.ref;
    return { text: 'لقيت ملخص قريب: ' + m.title + (m.subject ? ' (' + m.subject + ')' : '') + '.', link: m.url, chips: [{ t: 'افتح الملخصات', go: 'materials' }] };
  }


  /* ============ إجابات معرفية عامة (من غير إنترنت) ============ */
  var GENERAL_KB = [
    { k: ['نيوتن التاني', 'نيوتن الثاني', 'قانون نيوتن', 'القوه المحصله', 'f=ma', 'قوه وحركه', 'العجله'],
      title: 'قانون نيوتن التاني',
      body: 'القوة المحصلة = الكتلة × العجلة، يعني F = m × a.\n• لو القوة زادت والكتلة ثابتة → العجلة تزيد.\n• لو الكتلة زادت والقوة ثابتة → العجلة تقل.\nالوحدة: نيوتن (كجم·م/ث²).',
      ex: 'مثال: جسم كتلته ٤ كجم وعليه قوة محصلة ١٢ نيوتن → العجلة = ١٢ ÷ ٤ = ٣ م/ث².' },
    { k: ['معادله من الدرجه التانيه', 'معادلة تربيعيه', 'الدرجه الثانيه', 'اكس تربيع', 'ax2', 'المميز'],
      title: 'حل معادلة من الدرجة التانية',
      body: 'الصورة: a x² + b x + c = 0 (a ≠ 0).\n١) احسب المميز: Δ = b² − 4ac.\n٢) لو Δ > 0 → جذرين حقيقيين، Δ = 0 → جذر واحد مكرر، Δ < 0 → مفيش جذور حقيقية.\n٣) القانون: x = (−b ± √Δ) ÷ 2a.',
      ex: 'مثال: x² − 5x + 6 = 0 → Δ = 25 − 24 = 1 → x = (5 ± 1) ÷ 2 → x = 3 أو x = 2.' },
    { k: ['الكتله الموليه', 'المول', 'عدد افوجادرو', 'الحساب الكيميائي'],
      title: 'المول والكتلة المولية',
      body: 'المول = 6.022 × 10²³ جزيء (عدد أفوجادرو).\nعدد المولات = الكتلة ÷ الكتلة المولية.\nكتلة المادة = عدد المولات × الكتلة المولية.',
      ex: 'مثال: ٣٦ جم ماء (H₂O كتلته المولية ١٨) → عدد المولات = ٣٦ ÷ ١٨ = ٢ مول.' },
    { k: ['اعراب', 'المبتدا والخبر', 'كان واخواتها', 'ان واخواتها', 'النحو'],
      title: 'خطوات الإعراب',
      body: '١) حدد نوع الكلمة (اسم/فعل/حرف).\n٢) حدد موقعها: مبتدأ، خبر، فاعل، مفعول به، مضاف إليه…\n٣) اذكر العلامة: الرفع (ضمة/واو/ألف)، النصب (فتحة/ياء/كسرة)، الجر (كسرة/ياء/فتحة).\n٤) كان وأخواتها ترفع الاسم وتنصب الخبر، وإنّ وأخواتها تنصب الاسم وترفع الخبر.',
      ex: 'مثال: «كان الطالبُ مجتهدًا» → الطالبُ: اسم كان مرفوع بالضمة، مجتهدًا: خبر كان منصوب بالفتحة.' },
    { k: ['قانون اوم', 'اوم', 'فرق الجهد', 'المقاومه الكهربيه', 'شده التيار'],
      title: 'قانون أوم',
      body: 'فرق الجهد = شدة التيار × المقاومة، يعني V = I × R.\n• لو المقاومة زادت والتيار ثابت → فرق الجهد يزيد.\n• لو فرق الجهد زاد والمقاومة ثابتة → التيار يزيد.\nالوحدات: فولت (V)، أمبير (A)، أوم (Ω).',
      ex: 'مثال: مقاومة ٥ أوم وشدة التيار ٢ أمبير → فرق الجهد = ٥ × ٢ = ١٠ فولت.' },
    { k: ['القانون العام للغازات', 'الغازات', 'قانون بويل', 'شارل', 'pv = nrt'],
      title: 'القانون العام للغازات',
      body: 'P V = n R T\n• P: الضغط (باسكال)، V: الحجم (م³)، n: عدد المولات، T: الحرارة المطلقة (كلفن).\n• R = 8.31 جول/مول·كلفن.\n• الحرارة بالكلفن = الدرجة المئوية + ٢٧٣.',
      ex: 'مثال: مول واحد من غاز عند ٣٠٠ كلفن وحجم ٠٫٠٢ م³ → P = (١ × ٨٫٣١ × ٣٠٠) ÷ ٠٫٠٢ ≈ ١٢٤٦٥٠ باسكال.' }
  ];

  function mathQuadratic(raw) {
    var t = String(raw || '').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
    var m = t.match(/(-?\d+(?:\.\d+)?)\s*[xX]\s*(?:\^?2|²)\s*([+-]\s*\d+(?:\.\d+)?)\s*[xX]\s*([+-]\s*\d+(?:\.\d+)?)\s*=\s*0/);
    if (!m) return null;
    var a = parseFloat(m[1]), b = parseFloat(m[2].replace(/\s/g, '')), c = parseFloat(m[3].replace(/\s/g, ''));
    if (!a) return null;
    var d = b * b - 4 * a * c;
    var head = 'المعادلة: ' + a + 'x² ' + (b >= 0 ? '+ ' + b : '− ' + Math.abs(b)) + 'x ' + (c >= 0 ? '+ ' + c : '− ' + Math.abs(c)) + ' = 0\n';
    var steps = 'المميز Δ = b² − 4ac = ' + (b * b) + ' − ' + (4 * a * c) + ' = ' + d + '\n';
    if (d < 0) return { text: head + steps + 'النتيجة: Δ سالب → مفيش جذور حقيقية.' };
    var sq = Math.sqrt(d);
    var x1 = (-b + sq) / (2 * a), x2 = (-b - sq) / (2 * a);
    var res = (Math.abs(d) < 1e-9)
      ? 'النتيجة: جذر واحد مكرر x = ' + round2(x1)
      : 'النتيجة: x₁ = ' + round2(x1) + ' و x₂ = ' + round2(x2);
    return { text: head + steps + 'x = (−b ± √Δ) ÷ 2a = (' + (-b) + ' ± ' + round2(sq) + ') ÷ ' + (2 * a) + '\n' + res };
  }
  function round2(n) { return Math.round(n * 100) / 100; }

  function conceptAnswer(raw) {
    var q = normAr(raw);
    var quad = mathQuadratic(raw);
    if (quad && (hasAny(q, ['درجه التانيه', 'تربيعيه', 'حل', 'احل', 'جذور', 'معادله']))) return { text: quad.text, chips: ['أسئلة الرياضيات', 'الملخصات'] };
    for (var i = 0; i < GENERAL_KB.length; i++) {
      var item = GENERAL_KB[i];
      for (var j = 0; j < item.k.length; j++) {
        if (q.indexOf(normAr(item.k[j])) >= 0) {
          return {
            text: item.title + '\n' + item.body + '\n\n' + item.ex + '\n\n(ده شرح عام من برّه المنصة — مش من كتاب المقرر.)',
            chips: ['الملخصات', 'أسئلة ' + (subjectFromText(q) ? subNameOf(subjectFromText(q)) : 'الفيزياء')]
          };
        }
      }
    }
    return null;
  }

  function noResultAnswer(raw) {
    return {
      text: 'مش لاقي ده في محتوى تنوير، ومش هخترع إجابة.\nأقدر أساعدك في:\n• خطتك وجلسات النهاردة\n• ملخصات وأبواب المنهج\n• أسئلة ونتايج\n• وقوانين أساسية (نيوتن، المول، حل معادلة من الدرجة التانية، خطوات الإعراب)',
      chips: ['خطتي النهاردة', 'الملخصات', 'أسئلة الرياضيات', 'فهرس المنهج']
    };
  }

  var RUDE = ['غبي', 'غبيه', 'احمق', 'حمار', 'كلب', 'خرا', 'زفت', 'تفو', 'قذر', 'حقير', 'عبيط', 'اهبل', 'بضان', 'شرموط', 'كسمك', 'يلعن'];
  function assistAnswer(raw) {
    var q = normAr(raw);
    if (!q) return { text: 'اكتب سؤالك الأول.' };
    var rude = RUDE.some(function (w) { return q.indexOf(normAr(w)) >= 0; });
    if (rude) {
      return {
        text: 'أنا هنا أساعدك في مذاكرتك، ومش هرد على الكلام ده.\nلو فيه حاجة في المنهج أو الخطة أو الأسئلة، اسألني وأنا معاك.',
        chips: ['خطتي النهاردة', 'الملخصات', 'فهرس المنهج']
      };
    }
    var sid = subjectFromText(q);

    var concept = conceptAnswer(raw);
    if (concept) return concept;
    if (hasAny(q, ['مساعده', 'بتعمل ايه', 'تقدر تعمل', 'ازاي استخدم', 'ازاى استخدم', 'الموقع ده', 'انت مين'])) return helpAnswer();
    if (hasAny(q, ['اضعف', 'ضعيف', 'محتاج اراجع', 'اراجع ايه'])) return weakestAnswer();
    if (hasAny(q, ['فهرس', 'ابواب', 'باب', 'دروس', 'منهج', 'وحدات', 'مقرر'])) return curriculumAnswer(sid);
    if (hasAny(q, ['ترتيب', 'نقاط', 'درجات', 'مستوي', 'لوحه', 'الاول', 'ليدر'])) return rankAnswer();
    if (hasAny(q, ['ملخص', 'ملخصات', 'مذكره', 'مذكرات', 'فيديو', 'شرح', 'نوت', 'pdf'])) return materialsAnswer(sid);
    if (hasAny(q, ['سؤال', 'اسئله', 'اختبار', 'امتحن', 'كويز', 'تدريب', 'بنك'])) {
      if (sid) return quizAnswer(sid);
      return quizAnswer('');
    }
    if (hasAny(q, ['خطه', 'خطط', 'خطتي', 'الاسبوع', 'اسبوع', 'النهارده', 'امتحان', 'امتحانات', 'مذاكره', 'ذاكر', 'مراجعه', 'وقت'])) return planAnswer();
    if (sid) return subjectAnswer(sid, (curriculumSubject(sid) || {}).name || subNameOf(sid));
    var r = searchAnswer(raw);
    if (r) return r;
    return noResultAnswer(raw);
  }

  function chipHTML(c) {
    if (typeof c === 'string') return '<button type="button" data-act="ask" data-q="' + esc(c) + '">' + esc(c) + '</button>';
    if (c.quiz) return '<button type="button" data-act="askQuiz" data-sid="' + esc(c.quiz) + '">' + esc(c.t) + '</button>';
    if (c.go) return '<button type="button" data-act="askGo" data-v="' + esc(c.go) + '">' + esc(c.t) + '</button>';
    return '<button type="button" data-act="ask" data-q="' + esc(c.t) + '">' + esc(c.t) + '</button>';
  }

  function assistantHTML() {
    if (!chat.length) {
      chat = [{
        who: 'bot',
        text: 'أهلاً، أنا مساعد تنوير. بجاوب من محتوى الموقع نفسه: خطتك، الملخصات وأبواب المنهج، بنك الأسئلة، والترتيب.',
        chips: ['خطتي النهاردة', 'الملخصات', 'أسئلة الفيزياء', 'فهرس المنهج']
      }];
    }
    var html = '<section class="block" style="margin-top:6px"><div class="block-head"><h2>المساعد</h2><span class="muted">من محتوى الموقع</span></div>';
    html += '<div class="chat">' + chat.map(function (m) {
      var bot = m.who !== 'me';
      return '<div class="msg ' + (bot ? 'bot' : 'me') + '">' +
        (bot ? '<span class="who" aria-hidden="true">ن</span>' : '') +
        '<div class="bubble">' + esc(m.text).replace(/\n/g, '<br>') +
        (m.link ? '<a class="mlink" href="' + esc(m.link) + '" target="_blank" rel="noopener">افتح اللينك</a>' : '') + '</div>' +
        (m.chips && m.chips.length ? '<div class="mchips">' + m.chips.map(chipHTML).join('') + '</div>' : '') +
        '</div>';
    }).join('') + '</div>';
    html += '<form class="ask-form" id="askForm"><input type="text" id="askInput" placeholder="اسأل عن مادة أو باب أو خطتك…" autocomplete="off" aria-label="سؤالك للمساعد"><button class="btn primary" type="submit" aria-label="اسأل">اسأل</button></form>';
    html += '<p class="tiny" style="margin-top:10px">المساعد محلي: بيدور في ملخصاتك وأسئلتك وخطتك وأبواب المنهج. مش بيرد من الإنترنت، ولو ملقاش إجابة بيقولك بصراحة.</p>';
    html += footerHTML() + '</section>';
    return html;
  }

  function ask(q) {
    if (!q || !q.trim()) return;
    chat.push({ who: 'me', text: q.trim() });
    var a = assistAnswer(q);
    chat.push({ who: 'bot', text: a.text, chips: a.chips, link: a.link });
    render();
    setTimeout(function () { var box = $('.chat'); if (box) box.scrollTop = box.scrollHeight; }, 30);
  }

  function bindAssistant() {
    var f = $('#askForm');
    if (f) f.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = $('#askInput').value;
      $('#askInput').value = '';
      ask(v);
    });
  }

  /* ============ about ============ */
  function aboutHTML() {
    var flags = (window.BRAND && window.BRAND.flags) || {};
    return '<section class="block" style="margin-top:6px">' +
      '<div class="card about-hero">' +
      '<div class="about-mark">' + (window.BRAND ? window.BRAND.logo : '') + '</div>' +
      '<h1>' + (window.BRAND ? window.BRAND.name : 'تنوير') + '</h1>' +
      '<p class="muted">' + (window.BRAND ? window.BRAND.tagline : '') + ' · ' + (window.CURRICULUM ? window.CURRICULUM.year : '') + '</p>' +
      '<p style="margin-top:12px">منصة مجانية لطلبة تانية ثانوي الأزهري (علمي وأدبي): خطة مذاكرة تتعدل لوحدها، ملخصات على أبواب المنهج، وبنك أسئلة بنمط الامتحان، وترتيب بين الطلبة.</p>' +
      '</div>' +
      '<div class="card dev-card"><span class="dev-avatar">أ</span>' +
      '<div><b>أحمد حسن</b><small>تصميم وتطوير</small></div>' +
      '<a class="btn sm" href="https://ahmedhassanhamed.github.io/AhmedHassanHamed/" target="_blank" rel="noopener">البورتفوليو</a></div>' +
      (flags.showStudentCount ? '<div id="studentCount" class="note"><div><b>عدد الطلبة</b><span>…</span></div></div>' : '') +
      '<div id="studentCount"></div>' +
      '<div class="note"><div><b>عن المحتوى</b><span>الأسئلة والملخصات بيضيفها المشرف، ومبنية على المنهج المقرر. لو لقيت سؤال غلط كلّم المشرف.</span></div></div>' +
      footerHTML() + '</section>';
  }

  /* ============ auth / profile ============ */
  var me = null;
  var authTab = 'login';
  var authBusy = false;
  var board2 = { period: 'week', rows: null, loading: false, offline: false, error: '' };

  function db() { return window.TanwirDB; }

  function refreshMe() {
    if (!db() || !db().session) { me = null; return Promise.resolve(null); }
    return db().me().then(function (r) {
      if (r && !r.offline && !r.error) {
        me = r;
        if (!me.role) me.role = me.admin ? ROLES.ADMIN : ROLES.STUDENT;
        db().role().then(function (rr) {
          if (rr && rr.role) {
            me.role = rr.role;
            if (view === 'profile' || view === 'rank' || view === 'admin') render();
          }
        });
        if (view === 'profile' || view === 'rank' || view === 'admin') render();
      } else if (r && r.offline) {
        me = me || db().session;
      }
      return me;
    });
  }

  /* الأدوار: مالك > مشرف > عضو. المالك خارج الترتيب تمامًا. */
  var ROLES = { OWNER: 'owner', ADMIN: 'admin', STUDENT: 'student' };
  function roleOf(u) {
    if (!u) return ROLES.STUDENT;
    if (u.role) return u.role;
    return u.admin ? ROLES.ADMIN : ROLES.STUDENT;
  }
  function isStaff(u) { var r = roleOf(u); return r === ROLES.OWNER || r === ROLES.ADMIN; }
  function isOwner(u) { return roleOf(u) === ROLES.OWNER; }
  function roleBadge(role) {
    if (role === ROLES.OWNER) return '<span class="badge owner">المالك</span>';
    if (role === ROLES.ADMIN) return '<span class="badge admin">مشرف</span>';
    return '';
  }

  function avatarHTML(u, cls) {
    var url = u && u.avatar_url;
    var name = ((u && (u.display_name || u.display)) || '؟').trim();
    var letter = esc(name.charAt(0) || '؟');
    if (url) return '<span class="' + (cls || 'av') + '"><img src="' + esc(url) + '" alt="" loading="lazy" decoding="async"></span>';
    return '<span class="' + (cls || 'av') + '">' + letter + '</span>';
  }

  function timeOf(iso) {
    try {
      var d = new Date(iso);
      return d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    } catch (e) { return ''; }
  }

  function badgeOf(joined, points) {
    var days = joined ? Math.floor((Date.now() - new Date(joined).getTime()) / 86400000) : 0;
    if (points >= 800) return { k: 'veteran', t: 'عضو متميز' };
    if (days >= 90) return { k: 'veteran', t: 'عضو قديم' };
    if (days < 14) return { k: 'new', t: 'عضو جديد' };
    return { k: 'active', t: 'عضو نشيط' };
  }
  function badgeHTML(joined, points, admin, role) {
    var b = badgeOf(joined, points);
    var r = role || (admin ? ROLES.ADMIN : ROLES.STUDENT);
    return roleBadge(r) + '<span class="badge ' + b.k + '">' + b.t + '</span>';
  }

  function profileHTML() {
    if (!subs.loaded) loadSubs();
    var html = '<section class="block" style="margin-top:6px"><div class="block-head"><h2>حسابك</h2>' +
      '<span class="muted">' + (me ? '@' + esc(me.username) : 'زائر') + '</span></div>';

    if (me) {
      var b = badgeOf(me.joined, me.total);
      html += '<div class="card me-profile">' +
        '<div class="me-top">' +
        '<button class="av-edit" type="button" data-act="avatarPick" aria-label="تغيير صورتك" title="تغيير صورتك">' +
        avatarHTML(me, 'big-avatar') + '<span class="av-badge">صورة</span></button>' +
        '<div class="me-id"><b>' + esc(me.display) + '</b><small>@' + esc(me.username) + ' · ' +
        (me.branch === 'arts' ? 'أدبي' : 'علمي') + '</small></div>' + badgeHTML(me.joined, me.total, me.admin, me.role) + '</div>' +
        '<div class="me-grid">' +
        '<div><b>' + (me.total || 0) + '</b><span>إجمالي النقاط</span></div>' +
        '<div><b>' + (me.week || 0) + '</b><span>هذا الأسبوع</span></div>' +
        '<div><b>' + levelInfo().level + '</b><span>المستوى</span></div>' +
        '</div>' +
        '<p class="tiny">' + (me.joined ? 'معانا من ' + AR_MD.format(new Date(me.joined)) : '') + '</p>' +
        '<div class="row" style="margin-top:12px">' +
        (isStaff(me) ? '<button class="btn sm primary" type="button" data-act="goAdmin">افتح لوحة التحكم</button>' : '') +
        '<button class="btn sm danger" type="button" data-act="logout">خروج</button>' +
        '</div></div>';
      if (isStaff(me)) {
        html += '<div class="note"><div><b>' + (isOwner(me) ? 'أنت مالك الموقع' : 'أنت مشرف الموقع') + '</b><span>من لوحة التحكم بتضيف أسئلة وملخصات وامتحانات، وتشوف الطلبة والإحصائيات.</span></div></div>';
      } else {
        html += '<div class="card admin-claim">' +
          '<b>كود المشرف</b>' +
          '<p class="tiny">لو معاك كود من صاحب الموقع، اكتبه هنا واضغط «تفعيل لوحة التحكم». الكود بيتكتب مرة واحدة بس على حسابك.</p>' +
          '<form id="claimForm" class="claim-form">' +
          '<div class="field"><label for="adminCode">كود المشرف</label>' +
          '<input type="text" id="adminCode" placeholder="TANWIR-XXXXXXX" autocomplete="off" spellcheck="false" dir="ltr"></div>' +
          '<button class="btn primary" type="submit">تفعيل لوحة التحكم</button>' +
          '</form>' +
          '<p class="tiny" id="claimMsg"></p></div>';
      }
      html += '<div class="note"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 3 4 6.5v5c0 5 3.4 8.4 8 9.5 4.6-1.1 8-4.5 8-9.5v-5L12 3Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>' +
        '<div><b>حسابك محفوظ على السيرفر</b><span>نقاطك وترتيبك بيظهروا على أي جهاز تدخل منه. اسم المستخدم وكلمة السر بس — مفيش إيميل ولا بيانات شخصية.</span></div></div>';
    } else {
      html += '<div class="card auth-card">' +
        '<div class="seg auth-seg">' +
        '<button type="button" data-act="authTab" data-t="login" aria-pressed="' + (authTab === 'login') + '">دخول</button>' +
        '<button type="button" data-act="authTab" data-t="signup" aria-pressed="' + (authTab === 'signup') + '">حساب جديد</button>' +
        '</div>';
      if (authTab === 'login') {
        html += '<form id="loginForm" class="auth-form">' +
          '<div class="field"><label for="lUser">اسم المستخدم</label><input type="text" id="lUser" autocomplete="username" required></div>' +
          '<div class="field"><label for="lPass">كلمة السر</label><input type="password" id="lPass" autocomplete="current-password" required></div>' +
          '<button class="btn primary" type="submit">دخول</button>' +
          '<p class="tiny" id="authMsg"></p></form>';
      } else {
        html += '<form id="signupForm" class="auth-form">' +
          '<div class="field"><label for="sName">اسمك (زي ما يظهر في الترتيب)</label><input type="text" id="sName" maxlength="32" required></div>' +
          '<div class="field"><label for="sUser">اسم المستخدم (إنجليزي أو أرقام)</label><input type="text" id="sUser" maxlength="24" pattern="[A-Za-z0-9_.]+" required></div>' +
          '<div class="field"><label>الشعبة</label><div class="row">' +
          '<button type="button" class="chip-btn' + (state.branch === 'arts' ? ' on' : '') + '" data-act="signBranch" data-b="arts">أدبي</button>' +
          '<button type="button" class="chip-btn' + (state.branch !== 'arts' ? ' on' : '') + '" data-act="signBranch" data-b="science">علمي</button></div></div>' +
          '<div class="field"><label for="sPass">كلمة السر (6 حروف/أرقام على الأقل)</label><input type="password" id="sPass" minlength="6" autocomplete="new-password" required></div>' +
          '<div class="field"><label for="sRef">كود دعوة (اختياري)</label><input type="text" id="sRef" maxlength="12" dir="ltr" placeholder="من صاحبك" value="' + esc(state.refCode || '') + '"></div>' +
          '<button class="btn primary" type="submit">اعمل حساب</button>' +
          '<p class="tiny" id="authMsg"></p></form>';
      }
      html += '<p class="tiny" style="text-align:center;margin-top:10px">أو <a href="#" data-act="guest">كمّل كزائر</a> — كل حاجة بتشتغل، بس الترتيب بيحتاج حساب.</p></div>';
    }
    if (me) { loadInvite(); html += inviteCardHTML(); }
    html += plansHTML();
    html += footerHTML() + '</section>';
    return html;
  }

  function inviteCardHTML() {
    var d = inviteData;
    var html = '<div class="card invite-card"><b>لينك دعوتك</b>' +
      '<p class="tiny">ابعت اللينك لصاحبك. لما يعمل حساب وخلّص أول امتحان كامل، بتاخد نقاط مرة واحدة لكل صاحب (بحد أقصى ٣ في الأسبوع).</p>';
    if (!d) { html += '<p class="tiny">بنحمّل بيانات الدعوة…</p></div>'; return html; }
    if (d.err) { html += '<p class="tiny">الدعوات مش متاحة دلوقتي.</p></div>'; return html; }
    html += '<div class="invite-row"><input id="inviteLink" readonly dir="ltr" value="' + esc(inviteLink(d.code)) + '">' +
      '<button class="btn sm primary" type="button" data-act="copyInvite">انسخ اللينك</button></div>' +
      '<div class="me-grid">' +
      '<div><b>' + (d.joined || 0) + '</b><span>دخلوا من لينكك</span></div>' +
      '<div><b>' + (d.verified || 0) + '</b><span>اتأكدوا</span></div>' +
      '<div><b>' + (d.points || 0) + '</b><span>نقاط من الدعوات</span></div>' +
      '</div>' +
      '<p class="tiny">محسوب الأسبوع ده: ' + (d.weekly_counted || 0) + ' من ' + (d.weekly_cap || 3) + '</p></div>';
    return html;
  }

  function bindProfile() {
    var cf = $('#claimForm');
    if (cf) cf.addEventListener('submit', function (e) {
      e.preventDefault();
      var code = ($('#adminCode').value || '').trim();
      var msg = $('#claimMsg');
      if (!code) { if (msg) msg.textContent = 'اكتب الكود الأول.'; return; }
      if (msg) msg.textContent = 'بيتأكد من الكود…';
      db().claimAdmin(code).then(function (r) {
        if (r && r.ok) {
          toast('بقيت مشرف');
          refreshMe();
          go('admin');
        } else if (msg) {
          msg.textContent = 'الكود مش مظبوط. اتأكد منه وجرب تاني.';
        }
      });
    });
    var lf = $('#loginForm');
    if (lf) lf.addEventListener('submit', function (e) {
      e.preventDefault();
      if (authBusy) return;
      authBusy = true;
      var u = $('#lUser').value.trim(), p = $('#lPass').value;
      var msg = $('#authMsg'); if (msg) msg.textContent = 'بنسجّل دخول…';
      db().login(u, p).then(function (r) {
        authBusy = false;
        if (!r || r.offline) { if (msg) msg.textContent = 'مش قادر أوصل للسيرفر دلوقتي — جرّب تاني بعد شوية.'; return; }
        if (r.error === 'no_user' || r.error === 'bad_pass') { if (msg) msg.textContent = 'اسم المستخدم أو كلمة السر غلط.'; return; }
        if (r.error) { if (msg) msg.textContent = 'حصل خطأ: ' + r.error; return; }
        me = r; refreshMe(); toast('أهلاً ' + (r.display || '')); go('plan');
      });
    });
    var sf = $('#signupForm');
    if (sf) sf.addEventListener('submit', function (e) {
      e.preventDefault();
      if (authBusy) return;
      var name = $('#sName').value.trim(), u = $('#sUser').value.trim(), p = $('#sPass').value;
      var msg = $('#authMsg');
      if (!/^[A-Za-z0-9_.]{3,24}$/.test(u)) { if (msg) msg.textContent = 'اسم المستخدم بحروف إنجليزية أو أرقام (3 حروف على الأقل).'; return; }
      if (p.length < 6) { if (msg) msg.textContent = 'كلمة السر 6 حروف على الأقل.'; return; }
      authBusy = true;
      if (msg) msg.textContent = 'بنعمل الحساب…';
      var refc = (($('#sRef') && $('#sRef').value) || '').trim();
      db().signup2(u, p, name, state.branch === 'arts' ? 'arts' : 'science', refc, deviceHash()).then(function (r) {
        authBusy = false;
        if (!r || r.offline) { if (msg) msg.textContent = 'مش قادر أوصل للسيرفر دلوقتي — جرّب تاني.'; return; }
        if (r.error === 'taken') { if (msg) msg.textContent = 'اسم المستخدم ده متاخد، جرّب غيره.'; return; }
        if (r.error) { if (msg) msg.textContent = 'حصل خطأ: ' + r.error; return; }
        me = r; refreshMe(); toast('تم إنشاء حسابك'); go('plan');
      });
    });
  }

  /* ============ admin ============ */
  var admin = { users: null, questions: 0, materials: 0, error: '', loaded: false, tab: 's', stats: null, ratings: null, chat: null, chat_open: true };
/* مذاكرة — تطبيق واحد، بياناتك على جهازك، بدون خادم */
(function () {
  'use strict';

  /* نسخة الملف — بتتحدّث أوتوماتيك من tools/bump.py */
  var BUILD = '87f70773a0';

  /* ============ helpers ============ */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var DAY = 86400000;
  function pad(n) { return String(n).padStart(2, '0'); }
  function dstr(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function todayStr() { return dstr(new Date()); }
  function parseD(s) { var a = String(s).split('-').map(Number); return new Date(a[0], a[1] - 1, a[2]); }
  function addDays(s, n) { var d = parseD(s); d.setDate(d.getDate() + n); return dstr(d); }
  function diffDays(a, b) { return Math.round((parseD(b) - parseD(a)) / DAY); }
  var AR_LONG = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });
  var AR_MD = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long' });
  var AR_FULL = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
  var AR_WD = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long' });
  function ar(n, one, two, few, many) {
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return few;
    return many;
  }
  function minsLabel(m) {
    m = Math.round(m);
    if (m < 60) return m + ' ' + ar(m, 'دقيقة', 'دقيقتين', 'دقائق', 'دقيقة');
    var h = Math.floor(m / 60), r = m % 60;
    var out = h + ' ' + ar(h, 'ساعة', 'ساعتين', 'ساعات', 'ساعة');
    if (r) out += ' و' + r + ' ' + ar(r, 'دقيقة', 'دقيقتين', 'دقائق', 'دقيقة');
    return out;
  }
  function daysLeftLabel(n) {
    if (n < 0) return 'انتهى';
    if (n === 0) return 'النهاردة';
    if (n === 1) return 'باقي يوم';
    if (n === 2) return 'باقي يومين';
    if (n <= 10) return 'باقي ' + n + ' أيام';
    return 'باقي ' + n + ' يومًا';
  }
  function uid() { return Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ============ storage ============ */
  var KEY = 'muzakara.v1';
  var COLORS = ['#8C3A46', '#B0863C', '#6E4E86', '#3F7A6E', '#A85A2E', '#7A4B6B', '#5C6E8C', '#9A6A3A'];
  var memory = null;

  function blank() {
    return {
      v: 1,
      created: todayStr(),
      subjects: [],
      name: '',
      branch: '',
      dailyHours: 3,
      done: {},
      xp: 0,
      streak: { count: 0, last: null },
      activeDays: {},
      custom: [],
      results: [],
      materials: [],
      theme: 'auto'
    };
  }
  function load() {
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { raw = null; }
    if (!raw && memory) return memory;
    if (!raw) return blank();
    try {
      var s = JSON.parse(raw);
      var base = blank();
      for (var k in base) if (!(k in s)) s[k] = base[k];
      if (!Array.isArray(s.subjects)) s.subjects = [];
      return s;
    } catch (e) { return blank(); }
  }
  var state = load();
  (function captureRef() {
    try {
      var m = location.search.match(/[?&]ref=([A-Za-z0-9]+)/);
      if (m && m[1]) { state.refCode = m[1].toLowerCase(); save(); }
    } catch (e) { /* ignore */ }
  })();

  function save() {
    memory = state;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private mode */ }
  }

  /* ============ question bank (sample) ============ */
  /* عيّنة توضيحية صغيرة — الطالب يضيف أسئلته من الشاشة نفسها */
  var SUBJECT_KEYS = [
    { id: 'math', name: 'رياضيات', color: '#1F6FB2' },
    { id: 'physics', name: 'فيزياء', color: '#8A5CF6' }
  ];
  var BANK = [
    { s: 'math', c: 'الجبر', q: 'ما حل المعادلة 2س + 6 = 14؟', o: ['2', '4', '7', '10'], a: 1, w: '2س = 8 إذن س = 4.' },
    { s: 'math', c: 'الجبر', q: 'إذا كانت س − 3 > 5، فما أصغر قيمة صحيحة ممكنة لـ س؟', o: ['6', '7', '8', '9'], a: 3, w: 'س > 8، وأصغر عدد صحيح أكبر من 8 هو 9.' },
    { s: 'math', c: 'الجبر', q: 'ما قيمة لوغاريتم 100 للأساس 10؟', o: ['1', '2', '10', '100'], a: 1, w: '10² = 100، إذن اللوغاريتم = 2.' },
    { s: 'math', c: 'الجبر', q: 'المتتابعة الحسابية 3، 7، 11، … ما حدها العاشر؟', o: ['36', '39', '40', '43'], a: 1, w: 'ح₁ = 3، د = 4، إذن ح₁₀ = 3 + 9×4 = 39.' },
    { s: 'math', c: 'الهندسة', q: 'مجموع قياسات زوايا أي مثلث يساوي:', o: ['90°', '180°', '270°', '360°'], a: 1, w: 'مجموع زوايا المثلث 180 درجة في الهندسة الإقليدية.' },
    { s: 'math', c: 'الهندسة', q: 'في مثلث قائم، طول الوتر 5 سم وأحد الضلعين 3 سم. ما طول الضلع الثالث؟', o: ['2 سم', '4 سم', '8 سم', '√34 سم'], a: 1, w: 'من نظرية فيثاغورس: 5² − 3² = 16، والجذر = 4.' },
    { s: 'math', c: 'الهندسة', q: 'مساحة دائرة نصف قطرها 7 سم (باعتبار π = 22/7) تساوي:', o: ['44 سم²', '49 سم²', '154 سم²', '308 سم²'], a: 2, w: 'المساحة = π نق² = 22/7 × 49 = 154 سم².' },
    { s: 'math', c: 'الهندسة', q: 'ما ميل المستقيم المار بالنقطتين (1، 2) و(3، 6)؟', o: ['1', '2', '3', '4'], a: 1, w: 'الميل = (6 − 2) ÷ (3 − 1) = 2.' },
    { s: 'math', c: 'حساب المثلثات', q: 'ما قيمة جا 30°؟', o: ['0.5', '0.707', '0.866', '1'], a: 0, w: 'جا 30° = ½ = 0.5.' },
    { s: 'math', c: 'التفاضل', q: 'ما مشتقة الدالة د(س) = س²؟', o: ['س', '2س', 'س² ÷ 2', '2'], a: 1, w: 'مشتقة س² بالنسبة لـ س = 2س.' },
    { s: 'physics', c: 'الميكانيكا', q: 'ما وحدة قياس القوة في النظام الدولي؟', o: ['الجول', 'النيوتن', 'الواط', 'الأمبير'], a: 1, w: 'القوة تُقاس بالنيوتن (كجم·م/ث²).' },
    { s: 'physics', c: 'الميكانيكا', q: '«الجسم الساكن يبقى ساكنًا ما لم تؤثر عليه قوة محصلة» — هذا نص قانون نيوتن:', o: ['الأول', 'الثاني', 'الثالث', 'الجذب العام'], a: 0, w: 'قانون نيوتن الأول هو قانون القصور الذاتي.' },
    { s: 'physics', c: 'الميكانيكا', q: 'التسارع يساوي:', o: ['تغير السرعة ÷ الزمن', 'السرعة × الزمن', 'المسافة ÷ الزمن', 'القوة × المسافة'], a: 0, w: 'التسارع = معدل تغير السرعة بالنسبة للزمن.' },
    { s: 'physics', c: 'الميكانيكا', q: 'الوزن يساوي:', o: ['الكتلة × عجلة الجاذبية', 'الكتلة ÷ الحجم', 'الكتلة × السرعة', 'القوة × المسافة'], a: 0, w: 'الوزن = الكتلة × عجلة الجاذبية الأرضية (تقريبًا 9.8 م/ث²).' },
    { s: 'physics', c: 'الميكانيكا', q: 'الطاقة الحركية لجسم تساوي:', o: ['½ ك ع²', 'ك ع', '½ ك ع', 'ك ع²'], a: 0, w: 'طاقة الحركة = ½ × الكتلة × مربع السرعة.' },
    { s: 'physics', c: 'الميكانيكا', q: 'الضغط يساوي:', o: ['القوة × المساحة', 'القوة ÷ المساحة', 'المساحة ÷ القوة', 'القوة ÷ الزمن'], a: 1, w: 'الضغط = القوة العمودية ÷ المساحة.' },
    { s: 'physics', c: 'الكهرباء', q: 'الجهاز المستخدم لقياس شدة التيار الكهربي هو:', o: ['الفولتميتر', 'الأميتر', 'الأوميتر', 'الترمومتر'], a: 1, w: 'الأميتر يقيس شدة التيار، ويُوصل على التوالي.' },
    { s: 'physics', c: 'الكهرباء', q: 'تُقاس المقاومة الكهربية بوحدة:', o: ['الفولت', 'الأمبير', 'الأوم', 'الواط'], a: 2, w: 'المقاومة تُقاس بالأوم (Ω).' },
    { s: 'physics', c: 'الكهرباء', q: 'وحدة قياس القدرة الكهربية هي:', o: ['الجول', 'الواط', 'الكولوم', 'الأوم'], a: 1, w: 'القدرة تُقاس بالواط = جول/ثانية.' },
    { s: 'physics', c: 'الضوء والموجات', q: 'سرعة الضوء في الفراغ تقريبًا:', o: ['3 × 10⁶ م/ث', '3 × 10⁸ م/ث', '3 × 10⁵ م/ث', '3 × 10¹⁰ م/ث'], a: 1, w: 'سرعة الضوء في الفراغ ≈ 300,000 كم/ث = 3 × 10⁸ م/ث.' }
  ];

  /* ============ plan engine ============ */
  function subjectById(id) {
    for (var i = 0; i < state.subjects.length; i++) if (state.subjects[i].id === id) return state.subjects[i];
    return null;
  }
  function colorOf(s) { return (s && s.color) || COLORS[0]; }
  function activeOn(date) {
    return state.subjects.filter(function (s) { return s.exam && s.exam >= date; });
  }
  function urgency(date, s) {
    var dl = Math.max(diffDays(date, s.exam), 0);
    return 1 / Math.pow(dl + 1, 1.15);
  }
  function allocate(date, debt) {
    var act = activeOn(date);
    if (!act.length) return {};
    var total = Math.round(state.dailyHours * 60);
    var items = act.map(function (s) {
      var boost = 1;
      if (debt && debt[s.id]) boost += Math.min(debt[s.id] / Math.max(total, 60), 1.1);
      return { s: s, w: urgency(date, s) * boost };
    });
    var sum = items.reduce(function (a, b) { return a + b.w; }, 0) || 1;
    var minPer = total >= act.length * 20 ? 20 : 10;
    var alloc = {}, rest = Math.max(total - minPer * act.length, 0);
    items.forEach(function (it) { alloc[it.s.id] = minPer; });
    items.forEach(function (it) { alloc[it.s.id] += Math.round(rest * it.w / sum / 5) * 5; });
    var drift = total - Object.keys(alloc).reduce(function (a, k) { return a + alloc[k]; }, 0);
    if (drift !== 0) {
      var big = items.slice().sort(function (a, b) { return b.w - a.w; })[0].s.id;
      alloc[big] = Math.max(0, alloc[big] + drift);
    }
    return alloc;
  }
  function doneMinutes(date, sid) {
    var sum = 0, pre = date + '|' + sid + '|';
    for (var k in state.done) {
      if (k.indexOf(pre) === 0 && state.done[k] && state.done[k].min) sum += state.done[k].min;
    }
    return sum;
  }
  function debts() {
    var out = {}, today = todayStr(), d = state.created || today, guard = 0;
    var active = state.activeDays || {};
    while (d < today && guard++ < 500) {
      if (active[d]) {
        var alloc = allocate(d, null);
        for (var sid in alloc) {
          var miss = Math.max(0, alloc[sid] - doneMinutes(d, sid));
          if (miss > 0) out[sid] = (out[sid] || 0) + miss;
        }
      }
      d = addDays(d, 1);
    }
    for (var k in out) out[k] = Math.min(out[k], 600);
    return out;
  }
  function splitBlocks(m) {
    if (m <= 50) return m > 0 ? [m] : [];
    var n = Math.ceil(m / 50), each = Math.round(m / n / 5) * 5;
    var blocks = [], left = m;
    for (var i = 0; i < n; i++) {
      var b = (i === n - 1) ? left : Math.min(each, left - 5 * (n - 1 - i));
      if (b > 0) { blocks.push(b); left -= b; }
    }
    return blocks;
  }
  function sessionsFor(date) {
    var debt = date >= todayStr() ? debts() : null;
    var alloc = allocate(date, debt);
    var order = Object.keys(alloc).sort(function (a, b) {
      return (alloc[b] - alloc[a]) || (state.subjects.findIndex(function (s) { return s.id === a; }) - state.subjects.findIndex(function (s) { return s.id === b; }));
    });
    var blocks = {};
    order.forEach(function (sid) { blocks[sid] = splitBlocks(alloc[sid]); });
    var maxLen = Math.max.apply(null, [0].concat(order.map(function (sid) { return blocks[sid].length; })));
    var out = [];
    for (var i = 0; i < maxLen; i++) {
      order.forEach(function (sid) {
        if (blocks[sid][i]) {
          out.push({ key: date + '|' + sid + '|' + i, sid: sid, minutes: blocks[sid][i], n: i + 1 });
        }
      });
    }
    return out;
  }
  function dayTotal(date) {
    return sessionsFor(date).reduce(function (a, s) { return a + s.minutes; }, 0);
  }

  /* ============ progress ============ */
  function xpFloor(l) { return 80 * (l - 1) * l / 2; }
  function levelInfo() {
    var l = 1;
    while (state.xp >= xpFloor(l + 1) && l < 99) l++;
    var cur = xpFloor(l), next = xpFloor(l + 1);
    return { level: l, pct: next > cur ? Math.round((state.xp - cur) / (next - cur) * 100) : 100, next: next };
  }
  function addXp(n) {
    state.xp = Math.max(0, (state.xp || 0) + n);
    save();
    paintStats();
    syncScore();
  }
  function syncScore() {
    var B = window.MZKBackend;
    if (B && typeof B.submit === 'function') {
      try { B.submit({ name: 'أنت', points: state.xp || 0, streak: (state.streak && state.streak.count) || 0 }); } catch (e) { /* offline */ }
    }
  }
  function touchStreak() {
    var t = todayStr(), y = addDays(t, -1), s = state.streak || { count: 0, last: null };
    if (s.last === t) return;
    s.count = s.last === y ? (s.count || 0) + 1 : 1;
    s.last = t;
    state.streak = s;
    save();
    paintStats(true);
  }

  /* ============ chrome ============ */
  function paintStats(pulse) {
    var s = state.streak || { count: 0 };
    $('#streakNum').textContent = s.last === todayStr() ? (s.count || 0) : (s.last === addDays(todayStr(), -1) ? (s.count || 0) : 0);
    var li = levelInfo();
    $('#levelNum').textContent = li.level;
    $('#levelChip').title = 'مستوى ' + li.level + ' · ' + state.xp + ' نقطة';
    if (pulse) {
      $('#streakChip').classList.remove('pulse');
      $('#levelChip').classList.remove('pulse');
      void $('#streakChip').offsetWidth;
      $('#streakChip').classList.add('pulse');
    }
  }
  var toastTimer = null;
  function toast(msg) {
    var t = $('#toast');
    t.innerHTML = '<span>' + esc(msg) + '</span>';
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }
  function applyTheme() {
    var pref = state.theme || 'auto';
    var dark = pref === 'dark' || (pref === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    if (typeof window.applyBrand === 'function') window.applyBrand(dark ? 'dark' : 'light');
    var meta = document.querySelector('meta[name=theme-color]');
    if (meta) meta.setAttribute('content', dark ? '#140F10' : '#6E1F2E');
  }
  /* ============ plan view ============ */
  var draft = [{ id: uid(), name: '', exam: '' }];

  function ringSVG(pct, size, stroke) {
    size = size || 78; stroke = stroke || 7;
    var r = (size - stroke) / 2, c = 2 * Math.PI * r;
    var off = c * (1 - clamp(pct, 0, 100) / 100);
    return '<svg viewBox="0 0 ' + size + ' ' + size + '" width="100%" height="100%">' +
      '<circle class="bgc" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke-width="' + stroke + '"/>' +
      '<circle class="fgc" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke-width="' + stroke +
      '" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/>' +
      '</svg>';
  }

  function normName(x) {
    return String(x || '').replace(/[\u064B-\u0652\u0670]/g, '')
      .replace(/[\u0623\u0625\u0622]/g, '\u0627').replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647')
      .replace(/[^\u0621-\u064A0-9a-zA-Z]/g, '').toLowerCase();
  }
  function subjectIdFor(name) {
    var CUR = window.CURRICULUM; if (!CUR) return '';
    var n = normName(name).replace(/^\u0627\u0644/, ''); if (!n) return '';
    var all = CUR.branches.science.subjects.concat(CUR.branches.arts.subjects);
    for (var i = 0; i < all.length; i++) {
      var cand = normName(all[i].name);
      if (cand === normName(name) || cand.replace(/^\u0627\u0644/, '') === n) return all[i].id;
    }
    return '';
  }
  function subjectOptions(sel) {
    return state.subjects.map(function (s) {
      return '<option value="' + s.id + '"' + (s.id === sel ? ' selected' : '') + '>' + esc(s.name) + '</option>';
    }).join('');
  }

  function onboardingHTML() {
    return '<section class="card onboard">' +
      '<h1>ابدأ خطتك في دقيقة</h1>' +
      '<p>اكتب موادك وتاريخ امتحان كل مادة، وحدد ساعات المذاكرة في اليوم. بعد كده الخطة تتظبط لوحدها كل يوم، ولو تأخرت بتتوزع من جديد.</p>' +
      '<div class="branch-pick">' +
      '<button type="button" class="branch' + (state.branch === 'science' ? ' on' : '') + '" data-act="branch" data-b="science">' +
      '<b>علمي</b><span>رياضيات · فيزياء · كيمياء · أحياء</span></button>' +
      '<button type="button" class="branch' + (state.branch === 'arts' ? ' on' : '') + '" data-act="branch" data-b="arts">' +
      '<b>أدبي</b><span>تاريخ · جغرافيا · فلسفة · منطق</span></button>' +
      '</div>' +
      '<div class="quick">' +
      quickSubjects().map(function (n) {
        return '<button class="qbtn" type="button" data-act="quick" data-name="' + n + '">+ ' + n + '</button>';
      }).join('') +
      '</div>' +
      '<div class="draft-head"><span>اسم المادة</span><span>تاريخ الامتحان</span><span></span></div>' +
      '<div id="draftRows">' + draftRowsHTML() + '</div>' +
      '<div class="row" style="margin-top:10px">' +
      '<button class="btn sm" type="button" data-act="addrow">+ مادة تانية</button>' +
      '</div>' +
      '<div class="hours-row"><span class="label">ساعاتك في اليوم</span>' +
      hoursStepper('plan') +
      '<span class="hours-val" id="hoursVal">' + minsLabel(state.dailyHours * 60) + '</span></div>' +
      '<div class="row" style="margin-top:18px"><button class="btn primary" type="button" data-act="build">ابنِ خطتي</button></div>' +
      '<p class="tiny" style="margin-top:12px">مش لازم كل المواد من الأول — تقدر تضيف مادة وتعدل أي تاريخ في أي وقت.</p>' +
      '</section>';
  }

  function quickSubjects() {
    if (window.CURRICULUM) {
      return window.CURRICULUM.subjects(state.branch || 'science').slice(0, 8).map(function (x) { return x.name; });
    }
    return ['رياضيات', 'فيزياء', 'كيمياء', 'أحياء', 'لغة عربية', 'لغة إنجليزية', 'تربية دينية', 'تاريخ'];
  }

  function draftRowsHTML() {
    return draft.map(function (r) {
      return '<div class="srow" data-row="' + r.id + '">' +
        '<input type="text" placeholder="اسم المادة" value="' + esc(r.name) + '" data-draft-name="' + r.id + '">' +
        '<div class="dfield"><input type="date" lang="ar-EG" value="' + esc(r.exam) + '" data-draft-date="' + r.id + '" aria-label="تاريخ الامتحان (يوم/شهر/سنة)">' +
        '<span class="decho">' + (r.exam ? arDate(r.exam) : 'يوم / شهر / سنة') + '</span></div>' +
        '<button class="del" type="button" data-act="delrow" data-id="' + r.id + '" aria-label="حذف">' +
        '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>' +
        '</button></div>';
    }).join('');
  }

  function planHTML() {
    if (!state.subjects.length) return onboardingHTML();
    var today = todayStr();
    var sessions = sessionsFor(today);
    var planned = sessions.reduce(function (a, s) { return a + s.minutes; }, 0);
    var doneMin = sessions.filter(function (s) { return state.done[s.key]; }).reduce(function (a, s) { return a + s.minutes; }, 0);
    var doneCount = sessions.filter(function (s) { return state.done[s.key]; }).length;
    var pct = planned ? Math.round(doneMin / planned * 100) : 0;
    var debt = debts();
    var debtTotal = 0, debtNames = [], overloaded = false;
    Object.keys(debt).forEach(function (sid) {
      if (debt[sid] >= 10) {
        debtTotal += debt[sid];
        var s = subjectById(sid);
        if (s) {
          debtNames.push(s.name);
          var cap = Math.round(state.dailyHours * 60) * (Math.max(diffDays(today, s.exam), 0) + 1);
          if (debt[sid] > cap * 0.6) overloaded = true;
        }
      }
    });
    var exams = state.subjects.filter(function (s) { return s.exam; }).sort(function (a, b) { return a.exam.localeCompare(b.exam); });

    var html = '<section class="hero">' +
      '<div class="hero-top"><div>' +
      '<p class="hero-date">' + AR_LONG.format(new Date()) + '</p>' +
      '<h1>' + (planned && doneMin >= planned ? 'خلصت هدف النهاردة' : 'خطة النهاردة') + '</h1>' +
      '<p class="hero-sub">' + (planned ? minsLabel(doneMin) + ' من ' + minsLabel(planned) + ' · ' + doneCount + ' من ' + sessions.length + ' ' + ar(sessions.length, 'جلسة', 'جلستين', 'جلسات', 'جلسة') : 'مفيش مواد لسه') + '</p>' +
      '</div>' +
      '<div class="ring" title="هدف النهاردة: ' + minsLabel(planned) + '">' + ringSVG(pct) + '<span class="pct">' + pct + '%</span></div>' +
      '</div>' +
      '<div class="hero-exams">' +
      (exams.length ? exams.map(function (s) {
        var dl = diffDays(today, s.exam);
        if (dl < 0) return '';
        return '<span class="epill' + (dl <= 3 ? ' soon' : '') + '"><i style="background:' + colorOf(s) + '"></i>' + esc(s.name) + ' · ' + daysLeftLabel(dl) + '</span>';
      }).join('') : '<span class="epill">حدد تاريخ امتحاناتك من الإعدادات</span>') +
      '</div></section>';

    if (debtTotal >= 10) {
      html += '<div class="note warn">' +
        '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 8v5m0 3.5v.5M10.3 4.2 3.4 17a2 2 0 0 0 1.8 3h13.6a2 2 0 0 0 1.8-3L13.7 4.2a2 2 0 0 0-3.4 0Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        (overloaded
          ? '<div><b>الوقت اللي فات أكبر من اللي فاضل</b><span>متأخر ' + minsLabel(debtTotal) + (debtNames.length ? ' في ' + esc(debtNames.join(' و ')) : '') + ' — الخطة هتضغط نفسها، ولو تقدر تزوّد ساعاتك شوية اضغط هنا.</span>' +
            '<button class="btn sm" type="button" data-act="openSettings" style="margin-top:8px">عدّل ساعاتك</button></div>'
          : '<div><b>الخطة عدّلت نفسها</b><span>متأخر ' + minsLabel(debtTotal) + (debtNames.length ? ' في ' + esc(debtNames.join(' و ')) : '') + ' — الوقت ده اتوزع على الأيام اللي جاية.</span></div>') +
        '</div>';
    }

    html += '<section class="block"><div class="block-head"><h2>جلسات النهاردة</h2><span class="muted">' + (sessions.length ? sessions.length + ' ' + ar(sessions.length, 'جلسة', 'جلستين', 'جلسات', 'جلسة') + ' · ' + minsLabel(planned) : '') + '</span></div>';
    if (!sessions.length) {
      html += '<div class="empty"><b>مفيش جلسات النهاردة</b><p>كل امتحاناتك عدّت، أو لسه مضفتش مواد. ضيف مادة من الإعدادات تحت.</p></div>';
    } else {
      html += '<div class="sessions stagger">' + sessions.map(function (s) {
        var sub = subjectById(s.sid) || { name: 'مادة', color: COLORS[0] };
        var done = !!state.done[s.key];
        return '<button class="session' + (done ? ' is-done' : '') + '" type="button" data-act="tick" data-key="' + s.key + '" data-min="' + s.minutes + '" aria-pressed="' + done + '">' +
          '<span class="tick"><svg viewBox="0 0 24 24"><path d="M5 12.5 10 17.5 19 7"/></svg></span>' +
          '<span class="s-main"><b>' + esc(sub.name) + '</b><small>جلسة ' + s.n + '</small></span>' +
          '<span class="minutes">' + minsLabel(s.minutes) + '</span>' +
          '<span class="dot" style="--c:' + colorOf(sub) + '"></span>' +
          '</button>';
      }).join('') + '</div>';
    }
    html += '</section>';

    /* week */
    var days = '';
    for (var i = 1; i <= 6; i++) {
      var d = addDays(today, i);
      var list = sessionsFor(d);
      var tot = list.reduce(function (a, s) { return a + s.minutes; }, 0);
      var chips = list.map(function (s) {
        var sub = subjectById(s.sid) || { name: 'مادة', color: COLORS[0] };
        return '<span class="mchip"><i style="--c:' + colorOf(sub) + '"></i>' + esc(sub.name) + ' ' + s.minutes + 'د</span>';
      }).join('');
      days += '<div class="day"><div class="day-head"><b>' + AR_WD.format(parseD(d)) + ' ' + AR_MD.format(parseD(d)) + '</b>' +
        '<span>' + (tot ? minsLabel(tot) : '—') + '</span></div>' +
        (chips ? '<div class="day-chips">' + chips + '</div>' : '<p class="day-empty">مفيش جلسات</p>') + '</div>';
    }
    html += '<details class="card week" id="weekBox"><summary>خطة الأسبوع <span class="muted">6 أيام جاية</span></summary><div class="days">' + days + '</div></details>';

    /* settings */
    html += settingsHTML();
    html += footerHTML();
    return html;
  }

  /* ============ الاشتراكات (بنية مقفولة) ============ */
  var subs = { enabled: false, loaded: false, plans: null, mine: null };

  function loadSubs() {
    if (!db() || subs.loaded) return;
    db().subsState().then(function (r) {
      subs.loaded = true;
      subs.enabled = !!(r && !r.error && r.enabled);
      if (!subs.enabled) return;
      db().plans().then(function (pl) {
        subs.plans = (!pl || pl.error) ? [] : pl;
        if (me && api && api.session && api.session.token) {
          db().planMe(api.session.token).then(function (pm) {
            subs.mine = (pm && !pm.error) ? pm : null;
            if (view === 'profile' || view === 'admin') render();
          });
        }
        if (view === 'profile' || view === 'admin') render();
      });
    });
  }

  function planName(id) {
    var list = subs.plans || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].name;
    return id === 'free' ? 'مجاني' : id;
  }
  function examLimitReached() {
    if (!subs.enabled || !subs.mine) return false;
    var f = subs.mine.features || {};
    var lim = typeof f.exams_per_day === 'number' ? f.exams_per_day : 3;
    if (lim < 0) return false;
    var today = new Date().toISOString().slice(0, 10);
    var c = 0;
    (state.results || []).forEach(function (r) { if ((r.at || '').slice(0, 10) === today) c++; });
    return c >= lim;
  }
  function plansHTML() {
    if (!subs.enabled || !subs.plans || !subs.plans.length) return '';
    var mineId = (subs.mine && subs.mine.plan) || 'free';
    return '<details class="card" id="plansBox"><summary>الباقات</summary><div class="settings-body">' +
      '<p class="tiny">الباقات لسه مش مفعّلة للدفع. لو حبيت باقة، كلّم الإدارة وهي بتتفعّل لك يدويًا.</p>' +
      subs.plans.map(function (p) {
        var f = p.features || {};
        var feats = [];
        if (typeof f.exams_per_day === 'number') feats.push(f.exams_per_day < 0 ? 'امتحانات بلا حد يومي' : f.exams_per_day + ' امتحانات في اليوم');
        if (f.full_summaries) feats.push('كل الملخصات');
        if (f.chat) feats.push('الشات');
        if (f.no_ads) feats.push('من غير إعلانات');
        return '<div class="plan-row"><b>' + esc(p.name) + '</b>' +
          '<span class="muted">' + (p.price > 0 ? p.price + ' ' + esc(p.currency || 'EGP') + ' / ' + p.period_days + ' يوم' : 'مجاني') + '</span>' +
          (mineId === p.id ? '<span class="badge">باقتك الحالية</span>' : '') +
          (feats.length ? '<small>' + esc(feats.join(' · ')) + '</small>' : '') + '</div>';
      }).join('') + '</div></details>';
  }

  function settingsHTML() {
    var rows = state.subjects.map(function (s) {
      return '<div class="subj-edit" data-sid="' + s.id + '">' +
        '<input type="text" value="' + esc(s.name) + '" data-edit-name="' + s.id + '" aria-label="اسم المادة">' +
        '<div class="dfield"><input type="date" lang="ar-EG" value="' + esc(s.exam || '') + '" data-edit-date="' + s.id + '" aria-label="تاريخ الامتحان (يوم/شهر/سنة)">' +
        '<span class="decho">' + (s.exam ? arDate(s.exam) : 'يوم / شهر / سنة') + '</span></div>' +
        '<button class="del" type="button" data-act="delSubject" data-id="' + s.id + '" aria-label="حذف المادة">' +
        '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg></button>' +
        '</div>';
    }).join('');
    return '<details class="card settings" id="setBox"><summary>إعدادات الخطة</summary><div class="settings-body">' +
      '<div class="field"><label for="nameInput">اسمك في الترتيب (اختياري)</label>' +
      '<input type="text" id="nameInput" value="' + esc(state.name || '') + '" placeholder="اكتب اسمك زي ما تحب يظهر" maxlength="28">' +
      '<p class="tiny">بيظهر في صفحة الترتيب بس، ومش بيتبعت لأي حد.</p></div>' +
      '<div class="field"><span class="label">ساعات المذاكرة في اليوم</span>' +
      hoursStepper('set') +
      '<p class="tiny">من نص ساعة لـ١٢ ساعة، بخطوات نص ساعة. كل ما تزوّد الساعات، الجلسات بتطول.</p></div>' +
      '<div class="field"><span class="label">موادك وامتحاناتك</span>' + (rows || '<p class="tiny">مفيش مواد.</p>') + '</div>' +
      '<form class="srow" id="addSubjForm">' +
      '<input type="text" id="newSubjName" placeholder="مادة جديدة" aria-label="مادة جديدة">' +
      '<div class="dfield"><input type="date" id="newSubjDate" lang="ar-EG" aria-label="تاريخ الامتحان (يوم/شهر/سنة)">' +
      '<span class="decho" id="newDateEcho">يوم / شهر / سنة</span></div>' +
      '<button class="del" type="submit" aria-label="إضافة" style="color:var(--accent)">' +
      '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg></button>' +
      '</form>' +
      '<div class="row" style="border-top:1px solid var(--line);padding-top:14px">' +
      '<button class="btn sm" type="button" data-act="export">تصدير نسخة</button>' +
      '<button class="btn sm" type="button" data-act="import">استيراد نسخة</button>' +
      '<button class="btn sm danger" type="button" data-act="reset">مسح البيانات</button>' +
      '</div>' +
      '<p class="tiny">كل حاجة محفوظة على جهازك بس. لو غيّرت الموبايل، صدّر نسخة واستوردها.</p>' +
      '</div></details>';
  }

  /* ============ قواعد المنصة ============ */
  var RULES_DEFAULT = [
    'احترام الآخرين: كل واحد هنا طالب زيك، والكلام الحلو بيخلي المكان يستاهل.',
    'ممنوع السب أو السخرية أو التنمر على أي حد، حتى لو على سبيل الهزار.',
    'ممنوع نشر أرقام تليفون أو إيميلات أو أي بيانات شخصية لنفسك أو لغيرك.',
    'ممنوع الغش أو نشر إجابات امتحانات حقيقية أو تسريبات.',
    'حساب واحد لكل طالب، وما ينفعش تفتح حساب باسم حد تاني.',
    'المشرف له حق يشيل أي محتوى أو يوقف أي عضو بيخالف القواعد دي.'
  ];
  function rulesList() {
    var custom = (window.__rules && window.__rules.value) || '';
    if (!custom.trim()) return RULES_DEFAULT;
    return custom.split('\n').map(function (x) { return x.replace(/^[-•*\d.\s]+/, '').trim(); }).filter(Boolean);
  }
  function rulesHTML() {
    var items = rulesList();
    var html = '<section class="block" style="margin-top:6px"><div class="block-head"><h2>قواعد المنصة</h2><span class="muted">قصيرة وواضحة</span></div>';
    html += '<div class="card rules-card"><ol class="rules-list">' + items.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol>' +
      '<p class="tiny">أي مخالفة بتتعامل معاها الإدارة، والمشرف يقدر يشيل المحتوى أو يوقف العضو. الأسئلة والملخصات اللي على الموقع للتدريب والمراجعة.</p></div>';
    html += footerHTML() + '</section>';
    return html;
  }

  function footerHTML() {
    return '<div class="foot"><span>بياناتك على جهازك، ولو سجّلت بتتزامن مع حسابك.</span>' +
      '<span><a href="#" data-act="rules">قواعد المنصة</a> · <a href="#" data-act="about">عن الموقع</a> · تم تطوير بواسطة <a href="https://ahmedhassanhamed.github.io/AhmedHassanHamed/" target="_blank" rel="noopener">أحمد حسن</a></span></div>';
  }



  function arDate(iso) {
    if (!iso) return '';
    try {
      var d = new Date(iso + 'T00:00:00');
      if (isNaN(d.getTime())) return '';
      return AR_FULL.format(d);
    } catch (e) { return ''; }
  }

  function hoursStepper(where) {
    var v = Number(state.dailyHours) || 3;
    return '<div class="stepper" data-where="' + where + '">' +
      '<button class="step-btn" type="button" data-act="hours" data-d="-0.5" aria-label="أنقص نص ساعة">−</button>' +
      '<input class="step-num" type="number" id="' + (where === 'set' ? 'hoursInput' : 'hoursInputPlan') + '" ' +
      'min="0.5" max="12" step="0.5" value="' + v + '" inputmode="decimal" aria-label="ساعات المذاكرة في اليوم">' +
      '<button class="step-btn" type="button" data-act="hours" data-d="0.5" aria-label="زوّد نص ساعة">+</button>' +
      '</div>';
  }

  function setHours(v, silent) {
    state.dailyHours = clamp(Math.round((Number(v) || 3) * 2) / 2, 0.5, 12);
    save();
    var planInp = document.getElementById('hoursInputPlan');
    var setInp = document.getElementById('hoursInput');
    if (planInp) planInp.value = state.dailyHours;
    if (setInp) setInp.value = state.dailyHours;
    var lbl = document.getElementById('hoursVal');
    if (lbl) lbl.textContent = minsLabel(state.dailyHours * 60);
    if (!silent) render();
  }

  function bindPlan() {
    $$('[data-draft-name]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        var r = draft.find(function (x) { return x.id === inp.getAttribute('data-draft-name'); });
        if (r) r.name = inp.value;
      });
    });
    $$('[data-draft-date]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        var r = draft.find(function (x) { return x.id === inp.getAttribute('data-draft-date'); });
        if (r) r.exam = inp.value;
        var f = inp.parentNode, e = f && f.querySelector ? f.querySelector('.decho') : null;
        if (e) e.textContent = inp.value ? arDate(inp.value) : 'يوم / شهر / سنة';
      });
    });
    $$('[data-edit-name]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        var s = subjectById(inp.getAttribute('data-edit-name'));
        if (s && inp.value.trim()) { s.name = inp.value.trim(); save(); render(); }
      });
    });
    $$('[data-edit-date]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        var sb = subjectById(inp.getAttribute('data-edit-date'));
        if (sb) { sb.exam = inp.value; save(); }
        var f = inp.parentNode, e = f && f.querySelector ? f.querySelector('.decho') : null;
        if (e) e.textContent = inp.value ? arDate(inp.value) : 'يوم / شهر / سنة';
        render();
      });
    });
    var ni = $('#nameInput');
    if (ni) ni.addEventListener('change', function () { state.name = ni.value.trim(); save(); render(); });
    ['hoursInput', 'hoursInputPlan'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('change', function () { setHours(el.value); });
      el.addEventListener('blur', function () { setHours(el.value, true); });
    });
    var nd = document.getElementById('newSubjDate');
    if (nd) nd.addEventListener('change', function () {
      var e2 = document.getElementById('newDateEcho');
      if (e2) e2.textContent = nd.value ? arDate(nd.value) : 'يوم / شهر / سنة';
    });
    var af = $('#addSubjForm');
    if (af) af.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('#newSubjName').value.trim(), date = $('#newSubjDate').value;
      if (!name) { toast('اكتب اسم المادة'); return; }
      state.subjects.push({ id: uid(), name: name, exam: date, color: COLORS[state.subjects.length % COLORS.length] });
      save(); toast('اتضافت ' + name); render();
    });
  }
  /* ============ quiz ============ */
  var quiz = null; /* {sid, chapter, list, i, answers[]} */

  function allQuestions() {
    var out = BANK.map(function (q, i) { return { id: 'b' + i, s: q.s, c: q.c, q: q.q, o: q.o, a: q.a, w: q.w, seed: true }; });
    out = out.concat(state.custom.map(function (q) { return { id: q.id, s: q.s, c: q.c, q: q.q, o: q.o, a: q.a, w: q.w }; }));
    /* أسئلة المنهج اللي جاية من السيرفر (المشرف بيضيفها) */
    return out.concat(remoteQuestions());
  }
  /* مادة السؤال ممكن تكون مربوطة بشعبة: «النحو — أدبي». طالب العلمي مش لازم يشوف أسئلة الأدبي */
  function branchAllowed(name) {
    var br = state.branch;
    if (!br) return true;
    var s = String(name || '');
    if (s.indexOf(' — ') < 0) return true;
    var tail = s.split(' — ').pop().trim();
    if (tail !== 'علمي' && tail !== 'أدبي') return true;
    return (br === 'arts' ? 'أدبي' : 'علمي') === tail;
  }
  function quizSubjects() {
    var out = SUBJECT_KEYS.map(function (k) { return { id: k.id, name: k.name, color: k.color }; });
    /* كل مادة ليها أسئلة (محلية أو من السيرفر) بتظهر ككارت، حتى لو مش في العيّنة */
    allQuestions().forEach(function (q) {
      if (!out.some(function (o) { return o.id === q.s; })) {
        out.push({ id: q.s, name: q.sn || q.s, color: COLORS[out.length % COLORS.length] });
      }
    });
    return out.filter(function (s) { return branchAllowed(s.name); });
  }
  function qsBySubject(sid) { return allQuestions().filter(function (q) { return q.s === sid; }); }
  function diffOf(q) { return (q && (q.d === 'سهل' || q.d === 'متوسط' || q.d === 'صعب')) ? q.d : 'متوسط'; }
  function qsFiltered(sid) {
    var list = qsBySubject(sid);
    if (impOnly) list = list.filter(function (q) { return isImp(q); });
    if (diffFilter !== 'all') list = list.filter(function (q) { return diffOf(q) === diffFilter; });
    return list;
  }
  function diffChip(q) {
    var d = diffOf(q);
    var cls = d === 'سهل' ? 'easy' : (d === 'صعب' ? 'hard' : 'mid');
    return '<span class="dchip ' + cls + '">' + d + '</span>';
  }
  function shuffleArr(a) {
    var x = a.slice();
    for (var i = x.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = x[i]; x[i] = x[j]; x[j] = t; }
    return x;
  }
  function balancedList(sid) {
    var base = qsBySubject(sid).filter(function (q) { if (impOnly) return isImp(q); return true; });
    var by = { 'سهل': [], 'متوسط': [], 'صعب': [] };
    base.forEach(function (q) { by[diffOf(q)].push(q); });
    var want = { 'سهل': 4, 'متوسط': 4, 'صعب': 3 };
    var out = [];
    ['سهل', 'متوسط', 'صعب'].forEach(function (k) { out = out.concat(shuffleArr(by[k]).slice(0, want[k])); });
    if (!out.length) out = shuffleArr(base).slice(0, 10);
    return shuffleArr(out);
  }
  function chaptersOf(sid) {
    var map = {}, order = [], impm = {};
    qsFiltered(sid).forEach(function (q) {
      if (!map[q.c]) { map[q.c] = 0; order.push(q.c); }
      map[q.c]++;
      if (isImp(q)) impm[q.c] = (impm[q.c] || 0) + 1;
    });
    return order.map(function (c) { return { name: c, count: map[c], imp: impm[c] || 0 }; });
  }
  function lastResult(sid) {
    var rs = (state.results || []).filter(function (r) { return r.sid === sid; });
    return rs.length ? rs[rs.length - 1] : null;
  }

  /* ============ امتحانات سنوات سابقة ============ */
  var quizTab = 'bank';
  var impOnly = false;
  var diffFilter = 'all';
  var examRun = null;   /* {exam, i, answers, endsAt, timer} */
  var examRes = null;

  function examsList() {
    var srv = (window.__exams && window.__exams.exams) || [];
    if (srv.length) return srv;
    /* نموذج تجريبي بيظهر بس لما مفيش امتحانات حقيقية على السيرفر */
    return [{
      id: 'demo', demo: true, subject: 'الفقه الحنفي — علمي', year: 'نموذج تجريبي',
      title: 'امتحان تجريبي — ٥ أسئلة', duration: 5, marks: 5,
      questions: [
        { q: 'من أول كتاب البيوع إلى نهاية باب البيع الفاسد مقرر في:', o: ['الفصل الدراسي الأول', 'الفصل الدراسي الثاني', 'مش في المقرر', 'مراجعة بس'], a: 0, why: 'الخطة الرسمية بتحطه في الفصل الدراسي الأول.' },
        { q: 'كتاب الشركة وما يتعلق بها من أحكام مقرر في:', o: ['الفصل الدراسي الأول', 'الفصل الدراسي الثاني', 'مش في المقرر', 'اختياري'], a: 1, why: 'الخطة الرسمية بتحطه في الفصل الدراسي الثاني.' },
        { q: '«كتاب الإجارة إلى نهاية الكتاب» من مقرر:', o: ['الفصل الدراسي الأول', 'الفصل الدراسي الثاني', 'مش في المقرر', 'مراجعة بس'], a: 0, why: 'من مقرر الفصل الدراسي الأول.' },
        { q: '«كتاب الجنايات حتى نهايته» من مقرر:', o: ['الفصل الدراسي الأول', 'الفصل الدراسي الثاني', 'مش في المقرر', 'اختياري'], a: 1, why: 'من مقرر الفصل الدراسي الثاني.' },
        { q: '«من أول كتاب المضاربة إلى نهاية كتاب الغصب» من مقرر:', o: ['الفصل الدراسي الأول', 'الفصل الدراسي الثاني', 'مش في المقرر', 'مراجعة بس'], a: 1, why: 'من مقرر الفصل الدراسي الثاني.' }
      ]
    }];
  }

  function quizTabsHTML() {
    return '<div class="seg" style="margin-bottom:12px">' +
      '<button type="button" data-act="quizTab" data-t="bank" aria-pressed="' + (quizTab === 'bank') + '">بنك الأسئلة</button>' +
      '<button type="button" data-act="quizTab" data-t="exams" aria-pressed="' + (quizTab === 'exams') + '">امتحانات سنوات سابقة</button>' +
      '</div>' +
      '<div class="seg imp-seg" style="margin-bottom:10px">' +
      '<button type="button" data-act="toggleImp" aria-pressed="' + (impOnly ? 'true' : 'false') + '">★ المهم بس</button>' +
      '</div>' +
      '<div class="seg diff-seg" style="margin-bottom:12px">' +
      [['all', 'كل المستويات'], ['سهل', 'سهل'], ['متوسط', 'متوسط'], ['صعب', 'صعب']].map(function (p) {
        return '<button type="button" data-act="diffFilter" data-d="' + p[0] + '" aria-pressed="' + (diffFilter === p[0] ? 'true' : 'false') + '">' + p[1] + '</button>';
      }).join('') +
      '</div>';
  }

  function impCardHTML() {
    if (quiz || examRun || examRes) return '';
    if (importantCache.items === null && !importantCache.loading) loadImportant();
    var impN = importantCache.items ? importantCache.items.length : 0;
    if (!impN) return '';
    return '<div class="card imp-card"><div class="imp-top"><b>الأسئلة المهمة</b><span class="muted">' + impN + ' سؤال</span></div>' +
      '<p class="tiny">الأسئلة اللي الكتاب أوضح إنها أساسية في الباب — مراجعة سريعة قبل الامتحان.</p>' +
      '<button class="btn sm primary" type="button" data-act="importantQuiz">ابدأ مراجعة المهم</button></div>';
  }

  function examsHTML() {
    var list = examsList();
    var html = '<section class="block" style="margin-top:6px"><div class="block-head"><h2>امتحانات سنوات سابقة</h2><span class="muted">' + list.length + ' امتحان</span></div>';
    html += quizTabsHTML();
    html += impCardHTML();
    html += '<div class="note" style="margin-top:0;margin-bottom:12px"><div><b>حلّ ورقة كاملة في وقتها</b><span>الامتحان بيشتغل بمؤقّت زي اللجنة، ومفيش تصحيح قبل التسليم. في الآخر بتشوف درجتك وتصحيح كل سؤال، والنقاط بتتضاف على حسابك.</span></div></div>';
    html += '<div class="stagger" style="display:flex;flex-direction:column;gap:10px">';
    list.forEach(function (e) {
      var n = (e.questions || []).length;
      html += '<div class="card subj-card"><h3><i style="--c:' + COLORS[0] + '"></i>' + esc(e.subject) +
        '<span class="muted" style="font-weight:500;font-size:.76rem">' + esc(e.year) + '</span></h3>' +
        '<p class="tiny">' + n + ' سؤال · ' + (e.duration || 60) + ' دقيقة' + (examTrainable(e) ? ' · <b>تدريبي (من غير تصحيح آلي)</b>' : (e.marks ? ' · الدرجة من ' + e.marks : '')) + '</p>' +
        '<div class="row"><button class="btn sm primary" type="button" data-act="startExam" data-id="' + esc(e.id) + '">ابدأ الامتحان</button></div></div>';
    });
    html += '</div>';
    html += footerHTML() + '</section>';
    return html;
  }

  function fmtClock(ms) {
    if (ms < 0) ms = 0;
    var s = Math.floor(ms / 1000), m = Math.floor(s / 60);
    s = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  function isChoice(q) { return q && q.o && q.o.length >= 2; }
  function isGraded(q) { return isChoice(q) && typeof q.a === 'number' && q.a >= 0; }
  function examTrainable(e) { return (e.questions || []).every(function (q) { return !isGraded(q); }); }

  function examRunHTML() {
    var e = examRun.exam, q = e.questions[examRun.i], ans = examRun.answers[examRun.i];
    var pct = Math.round((examRun.i + 1) / e.questions.length * 100);
    return '<section class="card qcard">' +
      '<div class="qtop"><span class="qmeta">' + esc(e.subject) + ' · ' + esc(e.year) + '</span>' +
      '<span class="qmeta" id="examTimer">' + fmtClock(examRun.endsAt - Date.now()) + '</span></div>' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="qtop" style="margin-top:8px"><span class="qmeta">سؤال ' + (examRun.i + 1) + ' من ' + e.questions.length + '</span>' +
      '<span class="qmeta">' + (e.marks ? 'الدرجة ' + e.marks : '') + '</span></div>' +
      '<p class="qtext">' + esc(q.q || q.text) + '</p>' +
      (isChoice(q)
        ? '<div class="opts">' + q.o.map(function (o, i) {
            return '<button class="opt" type="button" data-act="examPick" data-i="' + i + '" aria-pressed="' + (ans === i) + '">' +
              '<span class="k">' + ['أ', 'ب', 'ج', 'د'][i] + '</span><span>' + esc(o) + '</span></button>';
          }).join('') + '</div>'
        : '<div class="field"><label for="examEssay">إجابتك</label>' +
          '<textarea id="examEssay" rows="6" placeholder="اكتب إجابتك هنا…">' + esc(typeof ans === 'string' ? ans : '') + '</textarea>' +
          '<p class="tiny">' + (isGraded(q) ? '' : 'السؤال ده مقالي ومفيش إجابة نموذجية منشورة، فهيتسلم من غير تصحيح آلي.') + '</p></div>') +
      '<div class="row" style="margin-top:14px">' +
      (examRun.i > 0 ? '<button class="btn ghost sm" type="button" data-act="examPrev">السابق</button>' : '') +
      (examRun.i < e.questions.length - 1
        ? '<button class="btn primary sm" type="button" data-act="examNext">التالي</button>'
        : '<button class="btn primary sm" type="button" data-act="examSubmit">سلّم الامتحان</button>') +
      '<button class="btn ghost sm" type="button" data-act="examQuit">خروج</button></div>' +
      '</section>';
  }

  function examResultHTML() {
    var e = examRes.exam;
    var r = examRes;
    if (r.training) {
      var htmlT = '<section class="card result"><h2>اتسلّم الامتحان</h2>' +
        '<p class="sub">' + esc(e.subject) + ' · ' + esc(e.year) + ' · جاوبت ' + r.answered + ' من ' + e.questions.length + '</p></section>' +
        '<div class="note" style="margin-top:12px"><div><b>الإجابة النموذجية مش منشورة</b><span>الورقة دي اتنشرت من غير نموذج إجابة رسمي، فمفيش تصحيح آلي ولا نقاط. راجع إجاباتك تحت، وقارنها بكتابك أو مع مدرسك.</span></div></div>';
      htmlT += '<div class="stagger" style="display:flex;flex-direction:column;gap:10px;margin-top:14px">';
      e.questions.forEach(function (q, i) {
        var a = r.answers[i];
        htmlT += '<div class="card"><p class="tiny" style="margin-bottom:6px">سؤال ' + (i + 1) + (q.n ? ' · ' + esc(q.n) : '') + '</p>' +
          '<b style="font-size:.92rem">' + esc(q.q || q.text) + '</b>' +
          '<p class="tiny" style="margin-top:8px">إجابتك: ' + (a === null || a === undefined || a === '' ? '—' : (isChoice(q) ? esc(q.o[a]) : esc(String(a)))) + '</p>' +
          (typeof q.answer === 'string' && q.answer
            ? '<div class="note" style="margin-top:8px"><div><b>' + (q.official ? 'إجابة رسمية' : (q.proposed ? 'إجابة مقترحة' : 'الإجابة')) + '</b><span>' + esc(q.answer) + '</span></div></div>'
            : '') + '</div>';
      });
      htmlT += '</div><div class="row" style="margin-top:14px"><button class="btn primary" type="button" data-act="quizTab" data-t="exams">رجوع للامتحانات</button></div>';
      return '<section class="block" style="margin-top:6px">' + htmlT + footerHTML() + '</section>';
    }
    var pct = r.graded ? Math.round(r.correct / r.graded * 100) : 0;
    var html = '<section class="card result">' +
      '<div class="ring" style="margin:0 auto"><svg viewBox="0 0 100 100" width="96" height="96"><circle cx="50" cy="50" r="42" fill="none" stroke="rgba(0,0,0,.08)" stroke-width="10"/><circle cx="50" cy="50" r="42" fill="none" stroke="var(--accent)" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + (264 * pct / 100) + ' 264"/></svg><b>' + pct + '%</b></div>' +
      '<h2>' + r.correct + ' من ' + r.graded + '</h2>' +
      '<p class="sub">' + esc(e.subject) + ' · ' + esc(e.year) + ' · +' + r.xp + ' نقطة</p></section>';
    html += '<div class="stagger" style="display:flex;flex-direction:column;gap:10px;margin-top:14px">';
    e.questions.forEach(function (q, i) {
      var ok = isGraded(q) && r.answers[i] === q.a;
      html += '<div class="card"><p class="tiny" style="margin-bottom:6px">' + (!isGraded(q) ? '— مش متصحح' : (ok ? '✔ صح' : '✕ غلط')) + ' · سؤال ' + (i + 1) + '</p>' +
        '<b style="font-size:.92rem">' + esc(q.q || q.text) + '</b>' +
        '<p class="tiny" style="margin-top:8px">إجابتك: ' + esc(isChoice(q) ? (q.o[r.answers[i]] || '—') : (r.answers[i] || '—')) + '</p>' +
        (!ok ? '<p class="tiny">الصح: ' + esc(q.o[q.a]) + '</p>' : '') +
        (q.why ? '<p class="tiny" style="margin-top:6px">' + esc(q.why) + '</p>' : '') + '</div>';
    });
    html += '</div><div class="row" style="margin-top:14px"><button class="btn primary" type="button" data-act="quizTab" data-t="exams">رجوع للامتحانات</button></div>';
    return '<section class="block" style="margin-top:6px">' + html + footerHTML() + '</section>';
  }

  function stopExamTimer() {
    if (examRun && examRun.timer) { clearInterval(examRun.timer); examRun.timer = null; }
  }

  function startExam(id) {
    var e = examsList().filter(function (x) { return String(x.id) === String(id); })[0];
    if (!e || !e.questions || !e.questions.length) { toast('الامتحان ده لسه مفيش أسئلة'); return; }
    stopExamTimer();
    examRes = null;
    examRun = {
      exam: e, i: 0,
      answers: e.questions.map(function () { return null; }),
      endsAt: Date.now() + (e.duration || 60) * 60000,
      timer: null
    };
    examRun.timer = setInterval(function () {
      var el = $('#examTimer');
      if (el) el.textContent = fmtClock(examRun.endsAt - Date.now());
      if (Date.now() > examRun.endsAt) { clearInterval(examRun.timer); submitExam(true); }
    }, 1000);
    render();
  }

  function saveEssay() {
    var ta = $('#examEssay');
    if (ta && examRun) examRun.answers[examRun.i] = ta.value;
  }

  function submitExam(auto) {
    if (!examRun) return;
    saveEssay();
    stopExamTimer();
    var e = examRun.exam, correct = 0, graded = 0, answered = 0;
    e.questions.forEach(function (q, i) {
      var a = examRun.answers[i];
      if (a !== null && a !== undefined && a !== '') answered++;
      if (isGraded(q)) { graded++; if (a === q.a) correct++; }
    });
    var xp = graded ? correct * 12 : 0;
    examRes = { correct: correct, total: graded, graded: graded, answered: answered, answers: examRun.answers.slice(), xp: xp, exam: e, training: graded === 0 };
    if (me && window.TanwirDB && graded) {
      window.TanwirDB.submit(e.subject, 'امتحان ' + e.year, graded, correct).then(function () {});
    }
    examRun = null;
    if (auto) toast('خلص الوقت — اتسلّم الامتحان');
    render();
  }

  function quizHTML() {
    if (quiz && quiz.done) return quizResultHTML();
    if (quiz && quiz.list) return quizRunHTML();
    var subs = quizSubjects();
    if (examRun) return examRunHTML();
    if (examRes) return examResultHTML();
    if (quizTab === 'exams') return examsHTML();
    var html = '<section class="block" style="margin-top:6px"><div class="block-head"><h2>بنك الأسئلة</h2><span class="muted">' + allQuestions().length + ' ' + ar(allQuestions().length, 'سؤال', 'سؤالين', 'أسئلة', 'سؤالًا') + '</span></div>';
    html += quizTabsHTML();
    html += impCardHTML();
    html += '<div class="note" style="margin-top:0;margin-bottom:12px">' +
      '<svg viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 8.2v.2m0 3.2v4.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>' +
      '<div><b>بنك الأسئلة بيتحدّث من المنهج</b><span>الأسئلة اللي هنا من فهرس المنهج الرسمي + عيّنة توضيحية (' + BANK.length + ' سؤال) عشان تشوف الشكل والنتيجة. تقدر تضيف أسئلتك من تحت، وبتتحفظ على جهازك.</span></div></div>';

    html += '<div class="stagger" style="display:flex;flex-direction:column;gap:10px">';
    subs.forEach(function (s) {
      var list = qsFiltered(s.id);
      if (!list.length) return;
      var chs = chaptersOf(s.id);
      var lr = lastResult(s.id);
      html += '<div class="card subj-card"><h3><i style="--c:' + s.color + '"></i>' + esc(s.name) +
        '<span class="muted" style="font-weight:500;font-size:.76rem">' + list.length + ' ' + ar(list.length, 'سؤال', 'سؤالين', 'أسئلة', 'سؤالًا') + '</span></h3>';
      if (lr) html += '<p class="tiny">آخر نتيجة: ' + lr.correct + ' من ' + lr.total + ' (' + Math.round(lr.correct / lr.total * 100) + '%)</p>';
      html += '<div class="chapters">' + chs.map(function (c) {
        return '<button class="chbtn" type="button" data-act="startQuiz" data-sid="' + s.id + '" data-ch="' + esc(c.name) + '">' + esc(c.name) + ' <span>' + c.count + '</span>' + (c.imp ? ' <span class="chimp">★' + c.imp + '</span>' : '') + '</button>';
      }).join('') + '</div>';
      html += '<div class="row"><button class="btn sm primary" type="button" data-act="startQuiz" data-sid="' + s.id + '">' +
        (diffFilter === 'all' ? 'ابدأ اختبار كامل' : 'اختبار ' + diffFilter) + '</button>' +
        '<button class="btn sm" type="button" data-act="balancedQuiz" data-sid="' + s.id + '">امتحان متوازن</button>' +
        (lr && lr.wrong && lr.wrong.length ? '<button class="btn sm" type="button" data-act="retryWrong" data-sid="' + s.id + '">أعد اللي غلطت فيه</button>' : '') +
        '</div></div>';
    });
    html += '</div>';

    html += addQuestionHTML();
    html += footerHTML();
    return html;
  }

  function addQuestionHTML() {
    var subs = quizSubjects();
    return '<details class="add-box" id="qAddBox"><summary>' +
      '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>' +
      'ضيف أسئلة لمنهجك</summary>' +
      '<form class="add-form card" id="qForm">' +
      '<div class="grid2"><div class="field"><label for="qSubj">المادة</label>' +
      '<input type="text" id="qSubj" list="subjList" placeholder="مثال: كيمياء" required>' +
      '<datalist id="subjList">' + subs.map(function (s) { return '<option value="' + esc(s.name) + '">'; }).join('') + '</datalist></div>' +
      '<div class="field"><label for="qChap">الفصل / الوحدة</label><input type="text" id="qChap" list="chapList" placeholder="مثال: الباب الأول" required></div></div>' + chapterDatalist() +
      '<div class="field"><label for="qText">نص السؤال</label><textarea id="qText" rows="2" required></textarea></div>' +
      '<div class="grid2"><div class="field"><label for="o1">الاختيار 1</label><input type="text" id="o1" required></div>' +
      '<div class="field"><label for="o2">الاختيار 2</label><input type="text" id="o2" required></div>' +
      '<div class="field"><label for="o3">الاختيار 3</label><input type="text" id="o3" required></div>' +
      '<div class="field"><label for="o4">الاختيار 4</label><input type="text" id="o4" required></div></div>' +
      '<div class="field"><label for="qCorrect">الإجابة الصحيحة</label><select id="qCorrect"><option value="0">الاختيار 1</option><option value="1">الاختيار 2</option><option value="2">الاختيار 3</option><option value="3">الاختيار 4</option></select></div>' +
      '<div class="field"><label for="qWhy">شرح قصير (اختياري)</label><input type="text" id="qWhy" placeholder="ليه دي الإجابة الصح؟"></div>' +
      '<div class="row"><button class="btn primary" type="submit">احفظ السؤال</button></div>' +
      '</form></details>' + bulkHTML('local');
  }

  function quizRunHTML() {
    var q = quiz.list[quiz.i];
    var ans = quiz.answers[quiz.i];
    var sub = quizSubjects().filter(function (s) { return s.id === quiz.sid; })[0] || { name: '', color: COLORS[0] };
    var pct = Math.round((quiz.i + 1) / quiz.list.length * 100);
    return '<section class="card qcard">' +
      '<div class="qtop"><span class="qmeta">' + esc(sub.name) + ' · ' + esc(q.c) + '</span>' +
      '<span class="qmeta">' + diffChip(q) + (isImp(q) ? ' <b class="imp-badge">★ مهم</b>' : '') + ' · سؤال ' + (quiz.i + 1) + ' من ' + quiz.list.length + '</span></div>' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
      '<p class="qtext">' + esc(q.q) + '</p>' +
      '<div class="opts">' + q.o.map(function (o, i) {
        return '<button class="opt" type="button" data-act="pickOpt" data-i="' + i + '" aria-pressed="' + (ans === i) + '">' +
          '<span class="k">' + ['أ', 'ب', 'ج', 'د'][i] + '</span><span>' + esc(o) + '</span></button>';
      }).join('') + '</div>' +
      '<div class="qnav"><button class="btn ghost sm" type="button" data-act="prevQ"' + (quiz.i === 0 ? ' disabled' : '') + '>السابق</button>' +
      '<div class="row">' +
      '<button class="btn ghost sm" type="button" data-act="skipQ">تخطي</button>' +
      '<button class="btn primary sm" type="button" data-act="nextQ"' + (ans == null ? ' disabled' : '') + '>' +
      (quiz.i === quiz.list.length - 1 ? 'اعرض النتيجة' : 'التالي') + '</button></div></div>' +
      '</section>' + '<p class="tiny" style="text-align:center;margin-top:12px">الإجابة مش هتظهر غير في الآخر — زي الامتحان.</p>';
  }

  function quizResultHTML() {
    var r = quiz.result;
    var pct = Math.round(r.correct / r.total * 100);
    var subs = quizSubjects().filter(function (s) { return s.id === quiz.sid; })[0] || { name: '' };
    var html = '<section class="card result">' +
      '<div class="score-ring">' + ringSVG(pct, 132, 10) + '<div class="val"><b>' + r.correct + '/' + r.total + '</b><span>' + pct + '%</span></div></div>' +
      '<h2>' + (pct >= 80 ? 'شغل ممتاز' : pct >= 50 ? 'كويس، في تحسين' : 'محتاج مراجعة') + '</h2>' +
      '<p class="sub">' + esc(subs.name) + (quiz.chapter ? ' · ' + esc(quiz.chapter) : '') + ' · +' + r.xp + ' نقطة</p>';

    var chs = r.chapters;
    var names = Object.keys(chs);
    if (names.length) {
      html += '<div class="weak"><h3>نقاط الضعف</h3>' + names.map(function (n) {
        var c = chs[n], p = Math.round(c.correct / c.total * 100);
        var cls = p >= 80 ? '' : p >= 50 ? 'low' : 'bad';
        return '<div class="wrow ' + cls + '"><b>' + esc(n) + ' <span class="muted">' + c.correct + '/' + c.total + '</span></b>' +
          '<span class="wbar"><i style="width:' + p + '%"></i></span></div>';
      }).join('') + '</div>';
    }

    if (r.wrong.length) {
      html += '<div class="review"><h3 style="font-size:.86rem;font-weight:700;margin:18px 0 8px;color:var(--ink-2)">راجع اللي غلطت فيه</h3>' +
        r.wrong.map(function (w) {
          return '<div class="rev"><p class="rq">' + esc(w.q) + '</p>' +
            '<p class="ra bad"><b>إجابتك:</b><span>' + esc(w.your == null ? 'بدون إجابة' : w.your) + '</span></p>' +
            '<p class="ra"><b>الصح:</b><span>' + esc(w.right) + '</span></p>' +
            (w.why ? '<p class="why">' + esc(w.why) + '</p>' : '') + '</div>';
        }).join('') + '</div>';
    } else {
      html += '<p class="note" style="justify-content:center;margin-top:16px">كل الإجابات صح. جرّب فصل تاني أو ضيف أسئلة أصعب.</p>';
    }

    html += '<div class="row" style="margin-top:20px;justify-content:center">' +
      (r.wrong.length ? '<button class="btn" type="button" data-act="retryWrongNow">أعد اللي غلطت فيه</button>' : '') +
      '<button class="btn primary" type="button" data-act="quizHome">رجوع للأسئلة</button></div></section>' + footerHTML();
    return html;
  }

  function startQuiz(sid, chapter, onlyIds) {
    if (examLimitReached()) { toast('وصلت لحد الامتحانات في باقتك النهاردة'); return; }
    var list = qsBySubject(sid).filter(function (q) {
      if (impOnly && !onlyIds && !isImp(q)) return false;
      if (diffFilter !== 'all' && !onlyIds && diffOf(q) !== diffFilter) return false;
      if (chapter && q.c !== chapter) return false;
      if (onlyIds && onlyIds.indexOf(q.id) < 0) return false;
      return true;
    });
    if (!list.length) { toast('مفيش أسئلة هنا لسه'); return; }
    quiz = { sid: sid, chapter: chapter || '', list: list, i: 0, answers: list.map(function () { return null; }), done: false, result: null };
    render();
  }

  function finishQuiz() {
    var r = { at: Date.now(), sid: quiz.sid, total: quiz.list.length, correct: 0, chapters: {}, wrong: [], xp: 0 };
    quiz.list.forEach(function (q, i) {
      var ok = quiz.answers[i] === q.a;
      if (!r.chapters[q.c]) r.chapters[q.c] = { correct: 0, total: 0 };
      r.chapters[q.c].total++;
      if (ok) { r.correct++; r.chapters[q.c].correct++; }
      else r.wrong.push({ q: q.q, your: quiz.answers[i] == null ? null : q.o[quiz.answers[i]], right: q.o[q.a], why: q.w, id: q.id });
    });
    r.xp = r.correct * 4 + 8;
    quiz.done = true;
    quiz.result = r;
    state.results = (state.results || []).concat([{ at: r.at, sid: r.sid, correct: r.correct, total: r.total, wrong: r.wrong.map(function (w) { return w.id; }) }]).slice(-12);
    addXp(r.xp);
    touchStreak();
    save();
    if (window.TanwirDB) {
      var subName = (quizSubjects().filter(function (x) { return x.id === quiz.sid; })[0] || {}).name || '';
      var items = quiz.list.map(function (q, i) { return { id: q.id, a: quiz.answers[i] }; });
      window.TanwirDB.submit(subName, quiz.chapter || '', r.total, r.correct, items).then(function (res) {
        if (res && !res.offline && !res.error) refreshMe();
      });
    }
    render();
  }

  /* ============ ratings ============ */
  var ratingsCache = { key: null, data: null, loading: false, myStars: 0 };

  function starsHTML(avg, size) {
    var full = Math.round(avg || 0);
    var out = '';
    for (var i = 1; i <= 5; i++) {
      out += '<span class="star' + (i <= full ? ' on' : '') + '"' + (size ? ' style="font-size:' + size + '"' : '') + '>★</span>';
    }
    return '<span class="stars">' + out + '</span>';
  }
  function loadRatings(subject) {
    var key = subject || '';
    if (ratingsCache.key === key && (ratingsCache.data || ratingsCache.loading)) return;
    ratingsCache.key = key; ratingsCache.loading = true;
    db().ratings(subject || null).then(function (r) {
      ratingsCache.loading = false;
      if (r && !r.offline && !r.error) { ratingsCache.data = r; if (view === 'materials') render(); }
    });
  }
  function ratingsHTML(subject) {
    var subj = subject || '';
    loadRatings(subj);
    var d = ratingsCache.data || { avg: 0, n: 0, items: [] };
    var items = (d.items || []).slice(0, 3);
    var html = '<div class="card ratings">' +
      '<div class="rate-head"><div><b>تقييم ' + (subj ? esc(subj) : 'الموقع') + '</b>' +
      '<small>' + (d.n ? starsHTML(d.avg) + ' ' + d.avg + ' من 5 · ' + d.n + ' تقييم' : 'لسه مفيش تقييم') + '</small></div></div>';
    if (items.length) {
      html += '<div class="rate-list">' + items.map(function (r) {
        return '<div class="rate-item"><div><b>' + esc(r.name) + '</b> ' + starsHTML(r.stars, '13px') + '</div>' +
          (r.comment ? '<p>' + esc(r.comment) + '</p>' : '') + '</div>';
      }).join('') + '</div>';
    }
    if (me) {
      html += '<form id="rateForm" class="rate-form" data-subject="' + esc(subj) + '">' +
        '<div class="rate-pick">' + [1,2,3,4,5].map(function (n) {
          return '<button type="button" class="star-btn" data-act="pickStar" data-n="' + n + '" aria-pressed="false">★</button>';
        }).join('') + '</div>' +
        '<input type="text" id="rateComment" maxlength="280" placeholder="تعليق قصير (اختياري)">' +
        '<button class="btn sm primary" type="submit">أرسل التقييم</button></form>';
    } else {
      html += '<p class="tiny">التقييم للحسابات — <a href="#" data-act="goProfile">سجّل دخولك</a> عشان تقيّم.</p>';
    }
    html += '</div>';
    return html;
  }

  /* ============ materials ============ */
  var matFilter = 'all';
  var TYPES = { note: 'ملخص', memo: 'مذكرة', video: 'فيديو', exam: 'امتحان' };

  /* فهرس المنهج: الأبواب والدروس (بيتعبّى من curriculum.js) */
  function chapterDatalist() {
    var CUR = window.CURRICULUM; if (!CUR) return '';
    var seen = {}, names = [];
    (CUR.branches.science.subjects.concat(CUR.branches.arts.subjects)).forEach(function (s) {
      (s.chapters || []).forEach(function (ch) { if (ch && ch.title && !seen[ch.title]) { seen[ch.title] = 1; names.push(ch.title); } });
    });
    if (!names.length) return '';
    return '<datalist id="chapList">' + names.map(function (n) { return '<option value="' + esc(n) + '"></option>'; }).join('') + '</datalist>';
  }

  function indexHTML(filter) {
    var CUR = window.CURRICULUM; if (!CUR) return '';
    var subs = state.subjects || [];
    function withCh(s) { var c = CUR.find(s.id); return (c && c.chapters && c.chapters.length) ? c : null; }
    var picked = filter !== 'all' ? subs.filter(function (s) { return s.id === filter; }) : subs;
    function chaptersFromTopics(s) {
      var items = (topicsCache.items || []).filter(function (t) { return t.subject === s.name; });
      if (!items.length) return null;
      var order = [], map = {};
      items.forEach(function (t) {
        var k = t.chapter || 'موضوعات';
        if (!map[k]) { map[k] = { n: order.length + 1, title: k, lessons: [] }; order.push(map[k]); }
        map[k].lessons.push(topicTitle(t.topic));
      });
      return order;
    }
    var cards = picked.map(function (s) {
      var c = withCh(s);
      if (!c) {
        var chs = chaptersFromTopics(s);
        if (chs) c = { id: s.id, name: s.name, chapters: chs };
      }
      return { s: s, c: c };
    }).filter(function (x) { return x.c; });
    if (!cards.length) {
      if (filter !== 'all') return '';
      return '<div class="note idx-note"><div><b>الفهرس قيد المراجعة</b><span>هنكتب أبواب ودروس كل كتاب من فهرس الكتاب الرسمي نفسه، مش تخمين. لحد ساعتها بتضيف الملخصات والأسئلة بإيدك.</span></div></div>';
    }
    var nCards = cards.length === 1 ? 'مادة واحدة' : cards.length === 2 ? 'مادتين' : cards.length + ' مواد';
    var html = '<div class="idx"><div class="idx-head"><b>فهرس المنهج</b><span>' + nCards + '</span></div>';
    cards.forEach(function (x) {
      html += '<details class="idx-sub"' + (cards.length === 1 ? ' open' : '') + '><summary><b>' + esc(x.s.name) + '<span class="muted">' + (x.s.periods ? x.s.periods + ' حصة/أسبوع · ' : '') + (x.c.chapters.length === 1 ? 'باب واحد' : x.c.chapters.length === 2 ? 'بابين' : x.c.chapters.length + ' أبواب') + '</span></summary><ol class="idx-list">';
      x.c.chapters.forEach(function (ch) {
        html += '<li><b>' + esc(ch.title) + '</b>' + (ch.lessons && ch.lessons.length ? '<div class="idx-lessons">' + ch.lessons.map(function (l) { return '<span>' + esc(l) + '</span>'; }).join('') + '</div>' : '') + '</li>';
      });
      html += '</ol></details>';
    });
    return html + '</div>';
  }

  function matHTML() {
    var list = (state.materials || []).slice().sort(function (a, b) { return b.at - a.at; });
    if (matFilter !== 'all') list = list.filter(function (m) { return m.sid === matFilter; });
    var html = '<section class="block" style="margin-top:6px"><div class="block-head"><h2>الملخصات والمذكرات</h2><span class="muted">' + (state.materials || []).length + ' ' + ar((state.materials || []).length, 'عنصر', 'عنصرين', 'عناصر', 'عنصرًا') + '</span></div>';

    var subs = state.subjects;
    if (subs.length) {
      html += '<div class="seg"><button type="button" data-act="matFilter" data-f="all" aria-pressed="' + (matFilter === 'all') + '">الكل</button>' +
        subs.map(function (s) {
          return '<button type="button" data-act="matFilter" data-f="' + s.id + '" aria-pressed="' + (matFilter === s.id) + '">' + esc(s.name) + '</button>';
        }).join('') + '</div>';
    }

    if (topicsCache.items === null && !topicsCache.loading) loadTopics(matFilter);
    html += indexHTML(matFilter);
    html += topicsHTML(matFilter);
    if (!list.length) {
      html += '<div class="empty">' +
        '<svg viewBox="0 0 24 24" width="30" height="30"><path d="M6 3.8h7.6L19 9.2v11a1.8 1.8 0 0 1-1.8 1.8H6a1.8 1.8 0 0 1-1.8-1.8V5.6A1.8 1.8 0 0 1 6 3.8Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M13.3 3.9v5.4h5.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>' +
        '<b>لسه مفيش ملخصات</b><p>ضيف لينك أي ملخص أو مذكرة أو فيديو شرح، وكل حاجة تبقى في مكان واحد بدل ما تلف في الجروب.</p></div>';
    } else {
      html += '<div class="mat-list stagger">' + list.map(function (m) {
        var sub = subjectById(m.sid);
        var t = m.type || 'note';
        return '<div class="mat"><span class="micon">' +
          '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M6 3.8h7.6L19 9.2v11a1.8 1.8 0 0 1-1.8 1.8H6a1.8 1.8 0 0 1-1.8-1.8V5.6A1.8 1.8 0 0 1 6 3.8Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M13.3 3.9v5.4h5.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>' +
          '</span><span class="mbody"><b>' + esc(m.title) + '</b><small>' + esc(sub ? sub.name : 'عام') + ' · <span class="tag ' + (t === 'video' ? 'video' : t === 'exam' ? 'exam' : '') + '">' + (TYPES[t] || 'ملخص') + '</span></small></span>' +
          '<span class="mact"><a href="' + esc(m.url) + '" target="_blank" rel="noopener" aria-label="فتح">' +
          '<svg viewBox="0 0 24 24" width="17" height="17"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 19V8a1.5 1.5 0 0 1 1.5-1.5H10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></a>' +
          '<button type="button" data-act="delMat" data-id="' + m.id + '" aria-label="حذف">' +
          '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M5 7h14M9.5 7V5.2h5V7M7 7l.8 12.2a1.5 1.5 0 0 0 1.5 1.3h5.4a1.5 1.5 0 0 0 1.5-1.3L17 7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button></span></div>';
      }).join('') + '</div>';
    }

    html += ratingsHTML(matFilter === 'all' ? '' : ((subjectById(matFilter) || {}).name || ''));
    html += '<details class="add-box" id="matAddBox"><summary>' +
      '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>ضيف ملخص أو لينك</summary>' +
      '<form class="add-form card" id="matForm">' +
      '<div class="field"><label for="mTitle">العنوان</label><input type="text" id="mTitle" placeholder="مثال: ملخص الباب الأول" required></div>' +
      '<div class="grid2"><div class="field"><label for="mSubj">المادة</label><select id="mSubj">' + subjectOptions('') + '<option value="none">عام</option></select></div>' +
      '<div class="field"><label for="mType">النوع</label><select id="mType"><option value="note">ملخص</option><option value="memo">مذكرة</option><option value="video">فيديو</option><option value="exam">امتحان سابق</option></select></div></div>' +
      '<div class="field"><label for="mUrl">اللينك</label><input type="url" id="mUrl" placeholder="https://…" inputmode="url" required></div>' +
      '<div class="row"><button class="btn primary" type="submit">احفظ</button></div>' +
      '<p class="tiny">اللينك بيتحفظ على جهازك بس — لو بعتّه لحد تاني، هيحتاج يضيفه عنده.</p>' +
      '</form></details>' + footerHTML();
    return html;
  }

  /* ---------- استيراد أسئلة دفعة واحدة ---------- */
  function bulkTemplateJSON() {
    return JSON.stringify([
      { subject: 'الفيزياء', chapter: 'الباب الأول', q: 'اكتب نص السؤال هنا', options: ['اختيار 1', 'اختيار 2', 'اختيار 3', 'اختيار 4'], correct: 0, why: 'شرح قصير ليه دي الإجابة الصح' },
      { subject: 'الكيمياء', chapter: 'الباب الثاني', q: 'سؤال تاني', options: ['أ', 'ب', 'ج', 'د'], correct: 'B' }
    ], null, 2);
  }
  function downloadBulkTemplate() {
    var blob = new Blob([bulkTemplateJSON()], { type: 'application/json;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'tanwir-questions-template.json';
    document.body.appendChild(a); a.click(); a.remove();
    toast('اتنزّل النموذج');
  }
  function resolveSubject(raw) {
    var name = String(raw || '').trim();
    if (!name) return null;
    var CUR = window.CURRICULUM;
    var id = '';
    if (CUR && CUR.find && CUR.find(name)) id = name;
    if (!id) id = subjectIdFor(name);
    var display = name;
    if (id && CUR && CUR.find) { var found = CUR.find(id); if (found) display = found.name; }
    return { id: id || ('c_' + name.replace(/\s+/g, '-')), name: display };
  }
  function parseBulk(text) {
    var arr;
    try { arr = JSON.parse(text); } catch (e) { return { error: 'النص مش JSON صالح. اتأكد من الأقواس والفواصل.' }; }
    if (!Array.isArray(arr)) arr = arr && arr.questions;
    if (!Array.isArray(arr)) return { error: 'لازم يكون مصفوفة أسئلة [ { ... }, { ... } ].' };
    var items = [], bad = [];
    arr.forEach(function (it, i) {
      if (!it || typeof it !== 'object') { bad.push(i + 1); return; }
      var subj = resolveSubject(it.subject || it.s);
      var q = String(it.q || it.question || '').trim();
      var opts = (it.options || it.o || []).map(function (o) { return String(o).trim(); });
      var correct = (it.correct != null) ? it.correct : it.a;
      if (typeof correct === 'string') {
        var m = correct.trim().toUpperCase();
        var map = { A: 0, B: 1, C: 2, D: 3, '1': 0, '2': 1, '3': 2, '4': 3 };
        correct = map[m];
      }
      correct = parseInt(correct, 10);
      var chap = String(it.chapter || it.c || '').trim();
      var why = String(it.why || it.w || '').trim();
      if (!subj || !q || opts.length < 4 || opts.slice(0, 4).some(function (o) { return !o; }) || !(correct >= 0 && correct < 4)) { bad.push(i + 1); return; }
      items.push({ sid: subj.id, subject: subj.name, chapter: chap || 'عام', q: q, options: opts.slice(0, 4), correct: correct, why: why });
    });
    return { items: items, bad: bad };
  }
  var bulkState = { mode: '', html: '', open: false };
  function bulkHTML(mode) {
    var id = mode === 'admin' ? 'bulkBoxA' : 'bulkBoxL';
    var keep = bulkState.open && bulkState.mode === mode;
    return '<details class="add-box bulk" id="' + id + '"' + (keep ? ' open' : '') + '><summary>' +
      '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 3.5v11m0 0 4-4m-4 4-4-4M5 20h14" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      'استيراد أسئلة دفعة واحدة (JSON)</summary>' +
      '<form class="add-form card" data-bulk="' + mode + '">' +
      '<p class="tiny">الصق مصفوفة JSON أو ارفع ملف .json. لكل سؤال: subject (اسم المادة) · chapter · q · options (٤ اختيارات) · correct (0-3 أو A-D) · why (اختياري).</p>' +
      '<textarea name="bulkText" placeholder=\'[{"subject":"الفيزياء","chapter":"الباب الأول","q":"نص السؤال","options":["أ","ب","ج","د"],"correct":0}]\'></textarea>' +
      '<div class="row"><input type="file" name="bulkFile" accept=".json,application/json">' +
      '<button class="btn ghost" type="button" data-act="bulkTpl">نزّل نموذج</button>' +
      '<button class="btn primary" type="submit">استورد</button></div>' +
      '<div class="bulk-sum"' + (keep && bulkState.html ? '' : ' hidden') + '>' + (keep ? bulkState.html : '') + '</div>' +
      '</form></details>';
  }
  function bulkSummary(ok, bad, total, extra) {
    var txt = 'اتضاف <b>' + ok + '</b> سؤال من ' + total + '.';
    if (bad && bad.length) txt += ' <span class="bad">اتخطى ' + bad.length + ' (سؤال رقم ' + bad.slice(0, 8).join('، ') + ')</span>.';
    if (extra) txt += ' ' + extra;
    return txt;
  }
  function runBulk(form) {
    var mode = form.getAttribute('data-bulk');
    var ta = form.querySelector('[name=bulkText]');
    var sum = form.querySelector('.bulk-sum');
    var parsed = parseBulk(ta.value || '');
    if (parsed.error) { sum.hidden = false; sum.innerHTML = '<span class="bad">' + esc(parsed.error) + '</span>'; return; }
    if (!parsed.items.length) { sum.hidden = false; sum.innerHTML = '<span class="bad">مفيش سؤال صالح في النص.</span>'; return; }
    if (mode === 'admin') {
      sum.hidden = false; sum.textContent = 'بيتحفظ… (' + parsed.items.length + ')';
      var ok = 0, fail = 0;
      var chain = Promise.resolve();
      parsed.items.forEach(function (it) {
        chain = chain.then(function () {
          return db().saveQuestion({ subject: it.subject, chapter: it.chapter, q: it.q, options: it.options, correct: it.correct, why: it.why })
            .then(function (r) { if (r && !r.offline && !r.error) ok++; else fail++; })
            .catch(function () { fail++; });
        });
      });
      chain.then(function () {
        bulkState = { mode: 'admin', html: bulkSummary(ok, parsed.bad, parsed.items.length, fail ? 'وفشل ' + fail + ' في الحفظ.' : ''), open: true };
        admin.loaded = false; loadAdmin(); refreshContent();
        if (ok) toast('اتضاف ' + ok + ' سؤال');
      });
      return;
    }
    var added = 0;
    parsed.items.forEach(function (it) {
      state.custom.push({ id: 'c' + uid(), s: it.sid, sn: it.subject, c: it.chapter, q: it.q, o: it.options, a: it.correct, w: it.why });
      added++;
    });
    save();
    bulkState = { mode: 'local', html: bulkSummary(added, parsed.bad, parsed.items.length, 'محفوظة على جهازك.'), open: true };
    toast('اتضاف ' + added + ' سؤال');
    render();
  }
  function bindBulk() {
    $$('form[data-bulk]').forEach(function (f) {
      f.addEventListener('submit', function (e) { e.preventDefault(); runBulk(f); });
      var file = f.querySelector('input[type=file]');
      if (file) file.addEventListener('change', function () {
        var fx = file.files && file.files[0];
        if (!fx) return;
        var rd = new FileReader();
        rd.onload = function () { f.querySelector('[name=bulkText]').value = String(rd.result || ''); };
        rd.readAsText(fx, 'utf-8');
      });
    });
  }

  function bindQuiz() {
    bindBulk();
    var f = $('#qForm');
    if (f) f.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('#qSubj').value.trim(), chap = $('#qChap').value.trim(), text = $('#qText').value.trim();
      var opts = [$('#o1').value.trim(), $('#o2').value.trim(), $('#o3').value.trim(), $('#o4').value.trim()];
      if (!name || !chap || !text || opts.some(function (o) { return !o; })) { toast('كمّل السؤال والاختيارات'); return; }
      var known = quizSubjects().filter(function (s) { return s.name.trim() === name; })[0];
      var sid = known ? known.id : 'c_' + name.replace(/\s+/g, '-');
      state.custom.push({ id: 'c' + uid(), s: sid, sn: known ? known.name : name, c: chap, q: text, o: opts, a: parseInt($('#qCorrect').value, 10) || 0, w: $('#qWhy').value.trim() });
      save(); toast('اتحفظ السؤال'); render();
    });
  }

  function bindMat() {
    var rf = $('#rateForm');
    if (rf) rf.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!ratingsCache.myStars) { toast('اختار عدد النجوم الأول'); return; }
      db().rate(rf.getAttribute('data-subject'), null, ratingsCache.myStars, $('#rateComment').value.trim()).then(function (r) {
        if (!r || r.offline || r.error) { toast('مش قادر أبعت التقييم دلوقتي'); return; }
        toast('شكرًا على تقييمك');
        ratingsCache.data = null; ratingsCache.key = null; ratingsCache.myStars = 0;
        render();
      });
    });
    var f = $('#matForm');
    if (f) f.addEventListener('submit', function (e) {
      e.preventDefault();
      var title = $('#mTitle').value.trim(), url = $('#mUrl').value.trim();
      var sid = $('#mSubj').value;
      if (!title || !url) { toast('كمّل العنوان واللينك'); return; }
      if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
      state.materials.push({ id: uid(), title: title, url: url, sid: sid === 'none' ? '' : sid, type: $('#mType').value, at: Date.now() });
      save(); toast('اتضاف'); render();
    });
  }

  /* ============ leaderboard ============ */
  var board = { period: 'week', rows: null, loading: false, error: null };

  function myEntry() {
    return {
      id: 'me',
      name: (state.name && state.name.trim()) || 'أنت',
      points: state.xp || 0,
      streak: (state.streak && state.streak.count) || 0,
      me: true
    };
  }
  function loadBoard() {
    if (board.loading) return;
    var B = window.MZKBackend;
    if (!B) return;
    board.loading = true;
    board.error = null;
    B.leaderboard(board.period).then(function (rows) {
      board.rows = rows;
      board.loading = false;
      if (view === 'rank') render();
    }).catch(function (err) {
      board.loading = false;
      board.error = 'مش قادر أحمّل الترتيب دلوقتي';
      if (view === 'rank') render();
    });
  }
  function loadBoard2() {
    if (board2.loading || !db()) return;
    board2.loading = true;
    db().board(board2.period).then(function (rows) {
      board2.loading = false;
      if (!rows || rows.offline) { board2.offline = true; board2.error = 'مش قادر أوصل للسيرفر دلوقتي — الترتيب هيظهر لما النت يرجع.'; }
      else if (rows.error) { board2.error = 'حصل خطأ في تحميل الترتيب.'; }
      else { board2.rows = rows; board2.offline = false; board2.error = ''; }
      if (view === 'rank') render();
    });
  }

  function rankHTML() {
    if (!me) {
      return '<section class="block" style="margin-top:6px"><div class="block-head"><h2>الترتيب</h2><span class="muted">أسبوعي وكلي</span></div>' +
        '<div class="empty"><b>الترتيب محتاج حساب</b><p>سجّل باسم مستخدم وكلمة سر بسيطة، ونقاطك تتحسب من نتايج الاختبارات وتظهر على أي جهاز.</p>' +
        '<button class="btn primary" type="button" data-act="goProfile" style="margin-top:14px">تسجيل الدخول / حساب جديد</button></div>' +
        '<div class="note"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 3 4 6.5v5c0 5 3.4 8.4 8 9.5 4.6-1.1 8-4.5 8-9.5v-5L12 3Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>' +
        '<div><b>مين في الترتيب</b><span>الطلبة اللي عملوا حساب بس. الزائر بيذاكر عادي، بس مبيظهرش في الترتيب.</span></div></div>' +
        footerHTML() + '</section>';
    }
    if (!board2.rows && !board2.loading) loadBoard2();
    var rows = board2.rows || [];
    var myRank = 0;
    rows.forEach(function (r, i) { if (r.username === me.username) myRank = i + 1; });

    var html = '<section class="block" style="margin-top:6px"><div class="block-head"><h2>الترتيب</h2>' +
      '<span class="muted">' + (board2.offline ? 'غير متصل' : rows.length + ' طالب') + '</span></div>' +
      '<div class="seg">' +
      '<button type="button" data-period="week" aria-pressed="' + (board2.period === 'week') + '">هذا الأسبوع</button>' +
      '<button type="button" data-period="total" aria-pressed="' + (board2.period === 'total') + '">كل الوقت</button>' +
      '</div>';

    html += '<div class="me-card"><div class="me-rank"><span>مركزك</span><b>' + (myRank ? '#' + myRank : '—') + '</b></div>' +
      '<div class="me-stats"><div><b>' + (me.total || 0) + '</b><span>إجمالي</span></div>' +
      '<div><b>' + (me.week || 0) + '</b><span>هذا الأسبوع</span></div>' +
      '<div><b>' + levelInfo().level + '</b><span>المستوى</span></div></div></div>';

    if (board2.error) {
      html += '<div class="note warn"><div><b>الترتيب مش متاح</b><span>' + esc(board2.error) + '</span>' +
        '<button class="btn sm" type="button" data-act="reloadBoard" style="margin-top:8px">جرّب تاني</button></div></div>';
    } else if (!rows.length) {
      html += '<div class="board-skel">' + new Array(5).join('<span></span>') + '</div>';
    } else {
      html += '<div class="board"><div class="bhead"><span></span><span></span><span>الطالب</span><span>النقاط</span><span>أيام</span></div><div class="stagger">' +
        rows.map(function (r, i) {
          var rank = i + 1;
          var top = rank <= 3 ? ' top top-' + rank : '';
          var isMe = r.username === me.username;
          var b = badgeOf(r.joined, r.points);
          var days = r.joined ? Math.max(0, Math.floor((Date.now() - new Date(r.joined).getTime()) / 86400000)) : 0;
          return '<div class="brow' + (isMe ? ' is-me' : '') + top + '">' +
            '<span class="brank">' + rank + '</span>' +
            avatarHTML({ display_name: r.display_name, avatar_url: r.avatar_url }, 'bavatar') +
            '<span class="bname">' + esc(r.display_name) + ' <span class="badge ' + b.k + '">' + b.t + '</span>' + (isMe ? ' <em>أنت</em>' : '') + '</span>' +
            '<span class="bpts">' + r.points + '<i>نقطة</i></span>' +
            '<span class="bstreak">' + days + '</span>' +
            '</div>';
        }).join('') + '</div></div>';
    }

    html += '<div class="note"><svg viewBox="0 0 24 24" width="18" height="18"><path d="m12 3 2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.3l6-.8L12 3Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>' +
      '<div><b>إزاي بتجمع نقاط</b><span>٤ نقاط لكل إجابة صح + ٨ لإكمال الاختبار، وبتتحسب على السيرفر من نتيجة الاختبار نفسه.</span></div></div>' +
      footerHTML() + '</section>';
    return html;
  }

  function bindRank() {
    $$('#view [data-period]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.getAttribute('data-period');
        if (p === board2.period) return;
        board2.period = p;
        board2.rows = null;
        render();
        loadBoard2();
      });
    });
  }


  /* ============ assistant (بحث محلي في محتوى الموقع) ============ */
  var chat = [];

  /* مرادفات المواد — عشان «فيزيا» و«فيزياء» و«الفيزياء» يوصلوا لنفس المادة */
  var SUBJ_ALIAS = {
    'فيزيا': 'physics', 'فيزياء': 'physics', 'فزياء': 'physics',
    'كيميا': 'chemistry', 'كيمياء': 'chemistry', 'كيمستري': 'chemistry',
    'احياء': 'biology', 'احيا': 'biology', 'بايولوجي': 'biology',
    'رياضه': 'math-pure', 'رياضيات': 'math-pure', 'ماث': 'math-pure', 'جبر': 'math-pure', 'هندسه': 'math-pure', 'تفاضل': 'math-pure', 'تكامل': 'math-pure', 'مثلثات': 'math-pure',
    'تطبيقات': 'math-app', 'استاتيكا': 'math-app', 'ديناميكا': 'math-app', 'ميكانيكا': 'math-app',
    'نحو': 'nahw', 'صرف': 'sarf', 'بلاغه': 'balagha', 'ادب': 'adab', 'نصوص': 'adab', 'مطالعه': 'mutalaa', 'انشاء': 'mutalaa', 'عروض': 'arud', 'قافيه': 'arud',
    'فقه': 'fiqh', 'حديث': 'fiqh', 'تفسير': 'tafsir', 'توحيد': 'tawhid', 'فرق': 'firaq',
    'منطق': 'mantiq', 'تاريخ': 'history', 'جغرافيا': 'geography', 'جغرافيه': 'geography', 'فلسفه': 'philosophy',
    'مواطنه': 'citizenship', 'انجليزي': 'english', 'انجليزيه': 'english', 'فرنساوي': 'french', 'فرنسي': 'french'
  };

  function normAr(t) {
    return String(t || '')
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
      .replace(/\u0649/g, '\u064A')
      .replace(/\u0629/g, '\u0647')
      .replace(/[^\u0621-\u064A0-9a-zA-Z\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }
  function bareWord(w) { return w.replace(/^\u0627\u0644/, ''); }
  function tokens(t) {
    return normAr(t).split(' ').map(bareWord).filter(function (w) { return w.length > 2; });
  }
  function hasAny(q, list) {
    for (var i = 0; i < list.length; i++) if (q.indexOf(list[i]) >= 0) return true;
    return false;
  }

  function remoteMaterials() { return (window.__content && window.__content.materials) || []; }
  function remoteQuestions() {
    return ((window.__content && window.__content.questions) || []).map(function (q) {
      return { id: q.id, s: q.subject, c: q.chapter, q: q.q, o: q.options, a: q.a, w: q.why, d: q.difficulty || 'متوسط', remote: true };
    }).filter(function (q) { return branchAllowed(q.s); });
  }
  function subNameOf(sid) {
    var list = quizSubjects();
    for (var i = 0; i < list.length; i++) if (list[i].id === sid) return list[i].name;
    return sid;
  }
  function curriculumSubject(sid) {
    return (window.CURRICULUM && window.CURRICULUM.find) ? window.CURRICULUM.find(sid) : null;
  }
  function subjectFromText(q) {
    var keys = Object.keys(SUBJ_ALIAS);
    for (var i = 0; i < keys.length; i++) {
      if (q.indexOf(normAr(keys[i])) >= 0) return SUBJ_ALIAS[keys[i]];
    }
    var all = [];
    if (window.CURRICULUM) all = window.CURRICULUM.branches.science.subjects.concat(window.CURRICULUM.branches.arts.subjects);
    for (var j = 0; j < all.length; j++) {
      var n = normAr(all[j].name);
      if (n && q.indexOf(n) >= 0) return all[j].id;
    }
    return '';
  }

  function planAnswer() {
    var today = todayStr();
    var list = sessionsFor(today);
    if (!list.length) return {
      text: 'لسه مفيش خطة للنهاردة. افتح تبويب الخطة، اكتب موادك وتواريخ امتحاناتك، واضغط «ابنِ الخطة» — وأنا أحسبلك كل يوم تذاكر إيه.',
      chips: [{ t: 'افتح الخطة', go: 'plan' }]
    };
    var bySub = {}, order = [];
    list.forEach(function (s) {
      if (bySub[s.sid] == null) { bySub[s.sid] = 0; order.push(s.sid); }
      bySub[s.sid] += s.minutes;
    });
    var done = list.filter(function (s) { return state.done && state.done[s.key]; }).length;
    var txt = 'خطة النهاردة: ' + order.map(function (sid) {
      var sub = subjectById(sid);
      return (sub ? sub.name : 'مادة') + ' ' + minsLabel(bySub[sid]);
    }).join('، ') + '.';
    txt += '\nخلصت ' + done + ' من ' + list.length + ' جلسة.';
    var exams = state.subjects.filter(function (s) { return s.exam && s.exam >= today; })
      .sort(function (a, b) { return a.exam.localeCompare(b.exam); }).slice(0, 3)
      .map(function (s) { return s.name + ': ' + daysLeftLabel(diffDays(today, s.exam)); });
    if (exams.length) txt += '\nالأقرب: ' + exams.join(' · ');
    return { text: txt, chips: [{ t: 'افتح الخطة', go: 'plan' }, 'خطة الأسبوع', 'إيه أضعف مادة عندي؟'] };
  }

  function subjectAnswer(sid, name) {
    var mats = (state.materials || []).filter(function (m) { return m.sid === sid; })
      .concat(remoteMaterials().filter(function (m) { return normAr(m.subject) === normAr(name); }));
    var qs = allQuestions().filter(function (q) { return normAr(subNameOf(q.s)) === normAr(name); })
      .concat(remoteQuestions().filter(function (q) { return normAr(q.s) === normAr(name); }));
    var chs = (curriculumSubject(sid) || {}).chapters || [];
    var out = ['مادة ' + name + ': عندنا ' + qs.length + ' سؤال و' + mats.length + ' ملخص/مذكرة.'];
    if (chs.length) out.push('أبوابها: ' + chs.slice(0, 4).map(function (c) { return c.title; }).join(' · '));
    if (mats.length) out.push('أقرب حاجة: ' + mats.slice(0, 3).map(function (m) { return m.title; }).join(' · '));
    else out.push('مفيش ملخصات مضافة للمادة دي لسه — تقدر تضيف لينك من تبويب الملخصات.');
    var chips = [];
    if (qs.length) chips.push({ t: 'اختبرني في ' + name, quiz: sid });
    chips.push({ t: 'أسئلة ' + name, quiz: sid });
    chips.push({ t: 'ملخصات ' + name, go: 'materials' });
    return { text: out.join('\n'), chips: chips };
  }

  function quizAnswer(sid) {
    if (sid) {
      var name = subNameOf(sid) || (curriculumSubject(sid) || {}).name || 'المادة';
      var n = allQuestions().filter(function (q) { return normAr(subNameOf(q.s)) === normAr(name); }).length;
      if (!n) return { text: 'مفيش أسئلة في ' + name + ' لسه. تقدر تضيف سؤالك من تبويب الأسئلة، أو تبدأ بمادة تانية.', chips: [{ t: 'افتح بنك الأسئلة', go: 'quiz' }] };
      return { text: 'عندنا ' + n + ' سؤال في ' + name + '. الاختبار بيوريك نتيجتك وأضعف الأبواب، وكل إجابة صح بتزيد نقاطك.', chips: [{ t: 'ابدأ اختبار ' + name, quiz: sid }] };
    }
    var total = allQuestions().length;
    var subs = quizSubjects();
    return {
      text: 'بنك الأسئلة فيه ' + total + ' سؤال في ' + subs.length + ' مادة: ' + subs.map(function (s) { return s.name; }).join(' · ') + '.\nتقدر تختبر مادة كاملة أو باب معين، وتشوف اللي غلطت فيه بعد كده.',
      chips: [{ t: 'افتح بنك الأسئلة', go: 'quiz' }]
    };
  }

  function materialsAnswer(sid) {
    var all = (state.materials || []).concat(remoteMaterials());
    if (sid) {
      var name = subNameOf(sid) || (curriculumSubject(sid) || {}).name || '';
      var mine = all.filter(function (m) { return normAr(m.subject || '') === normAr(name) || m.sid === sid; });
      if (!mine.length) return { text: 'مفيش ملخصات في ' + name + ' لسه. تقدر تضيف أول لينك من تبويب الملخصات، والمشرف بيضيف لكل الطلبة.', chips: [{ t: 'افتح الملخصات', go: 'materials' }] };
      return { text: 'ملخصات ' + name + ': ' + mine.map(function (m) { return m.title; }).join(' · '), chips: [{ t: 'افتح الملخصات', go: 'materials' }] };
    }
    if (!all.length) return { text: 'مفيش ملخصات مضافة لسه. تقدر تضيف أول لينك من تبويب الملخصات، والمشرف يقدر يضيف ملخصات لكل مادة.', chips: [{ t: 'افتح الملخصات', go: 'materials' }] };
    return { text: 'عندنا ' + all.length + ' عنصر: ' + all.slice(0, 5).map(function (m) { return m.title; }).join(' · '), chips: [{ t: 'افتح الملخصات', go: 'materials' }] };
  }

  function curriculumAnswer(sid) {
    if (!window.CURRICULUM) return { text: 'فهرس المنهج لسه بيتجهز.' };
    if (sid) {
      var s = curriculumSubject(sid);
      var chs = (s && s.chapters) || [];
      if (!chs.length) return {
        text: 'فهرس ' + ((s && s.name) || 'المادة') + ' قيد المراجعة — بنكتب الأبواب والدروس من فهرس الكتاب الرسمي نفسه، مش تخمين. أول ما يتضاف هيظهر هنا وفي تبويب الملخصات.',
        chips: [{ t: 'افتح الملخصات', go: 'materials' }]
      };
      var txt = 'أبواب ' + s.name + ' (' + chs.length + '):\n' + chs.map(function (c, i) { return (i + 1) + '. ' + c.title + (c.lessons && c.lessons.length ? ' — ' + c.lessons.length + ' درس' : ''); }).join('\n');
      return { text: txt, chips: [{ t: 'ملخصات ' + s.name, go: 'materials' }, { t: 'أسئلة ' + s.name, quiz: sid }] };
    }
    var ready = [];
    var all = window.CURRICULUM.branches.science.subjects.concat(window.CURRICULUM.branches.arts.subjects);
    all.forEach(function (x) { if (x.chapters && x.chapters.length && ready.indexOf(x.name) < 0) ready.push(x.name); });
    if (!ready.length) return { text: 'فهرس المنهج قيد المراجعة لكل المواد. بنكتب الأبواب والدروس من فهرس الكتاب الرسمي، مش من الذاكرة. الملخصات والأسئلة شغالة عادي من غير الفهرس.', chips: [{ t: 'افتح الملخصات', go: 'materials' }] };
    return { text: 'المواد اللي فهرسها جاهز: ' + ready.join(' · '), chips: [{ t: 'افتح الملخصات', go: 'materials' }] };
  }

  function rankAnswer() {
    var pts = (me && me.points_total) || 0;
    var txt = me
      ? 'نقاطك ' + pts + '. الترتيب فيه لوحة أسبوعية ولوحة كل الوقت — كل إجابة صح في اختبار بتزود نقاطك، والزائر مش بيدخل الترتيب.'
      : 'الترتيب محتاج حساب: سجّل من البروفايل، وبعدها نقاطك بتتجمع من الاختبارات وتظهر في اللوحة الأسبوعية ولوحة كل الوقت.';
    return { text: txt, chips: [{ t: 'افتح الترتيب', go: 'rank' }, 'إزاي أجيب نقاط؟'] };
  }

  function helpAnswer() {
    return {
      text: 'أنا مساعد تنوير، بجاوب من محتوى الموقع نفسه:\n• خطتك وجلسات النهاردة\n• الملخصات وأبواب المنهج\n• بنك الأسئلة ونتايجك\n• الترتيب والنقاط\nاسألني باسم مادة أو باب، ولو مفيش عندي حاجة هقولك بصراحة.',
      chips: ['خطتي النهاردة', 'الملخصات', 'أسئلة الفيزياء', 'إيه أضعف مادة عندي؟']
    };
  }

  function weakestAnswer() {
    var res = (state.results || []).slice();
    if (!res.length) return { text: 'لسه معملتش أي اختبار، فمعنديش بيانات أقولك أضعف مادة. ابدأ اختبار صغير وأنا أحسبها.', chips: [{ t: 'افتح بنك الأسئلة', go: 'quiz' }] };
    var bySid = {};
    res.forEach(function (r) {
      var cur = bySid[r.sid] || { c: 0, t: 0 };
      cur.c += r.correct; cur.t += r.total; bySid[r.sid] = cur;
    });
    var rows = Object.keys(bySid).map(function (sid) {
      var x = bySid[sid];
      return { sid: sid, name: subNameOf(sid) || sid, pct: Math.round(x.c / x.t * 100) };
    }).sort(function (a, b) { return a.pct - b.pct; });
    var worst = rows[0];
    var txt = 'أضعف مادة عندك: ' + worst.name + ' (' + worst.pct + '%).' + (rows[1] ? ' بعدها ' + rows[1].name + ' (' + rows[1].pct + '%).' : '');
    var chips = [{ t: 'اختبرني في ' + worst.name, quiz: worst.sid }];
    return { text: txt, chips: chips };
  }

  function searchPool() {
    var pool = [];
    allQuestions().forEach(function (x) { pool.push({ kind: 'q', t: x.q + ' ' + (x.c || ''), label: x.q, ref: x }); });
    remoteQuestions().forEach(function (x) { pool.push({ kind: 'q', t: x.q + ' ' + (x.c || ''), label: x.q, ref: x }); });
    (state.materials || []).forEach(function (m) { pool.push({ kind: 'm', t: m.title + ' ' + (m.subject || ''), label: m.title, ref: m }); });
    remoteMaterials().forEach(function (m) { pool.push({ kind: 'm', t: m.title + ' ' + (m.subject || ''), label: m.title, ref: m }); });
    if (window.CURRICULUM) {
      window.CURRICULUM.branches.science.subjects.concat(window.CURRICULUM.branches.arts.subjects).forEach(function (s) {
        (s.chapters || []).forEach(function (c) {
          pool.push({ kind: 'ch', t: c.title + ' ' + s.name + ' ' + (c.lessons || []).join(' '), label: c.title + ' — ' + s.name, ref: { sid: s.id, title: c.title } });
        });
      });
    }
    return pool;
  }

  function searchAnswer(q) {
    var toks = tokens(q);
    if (!toks.length) return null;
    var pool = searchPool();
    var scored = pool.map(function (item) {
      var words = normAr(item.t).split(' ').map(bareWord);
      var hit = 0, strong = 0;
      toks.forEach(function (t) {
        for (var i = 0; i < words.length; i++) {
          if (words[i] === t) { strong += 1; hit = 1; break; }
          if (words[i].indexOf(t) === 0 && t.length > 2) { strong += 0.6; hit = 1; break; }
          if (words[i].indexOf(t) > 0) { hit = 1; break; }
        }
      });
      return { item: item, score: hit ? (strong + hit) / toks.length : 0 };
    }).filter(function (x) { return x.score >= 0.45; }).sort(function (a, b) { return b.score - a.score; });
    if (!scored.length) return null;
    var top = scored[0].item;
    if (top.kind === 'q') {
      var qq = top.ref;
      return { text: 'لقيت سؤال قريب:\n' + qq.q + '\nالإجابة: ' + qq.o[qq.a] + (qq.w ? '\nليه: ' + qq.w : ''), chips: [{ t: 'افتح بنك الأسئلة', go: 'quiz' }] };
    }
    if (top.kind === 'ch') {
      return { text: 'الباب ده في ' + top.ref.title + '، ومادة ' + (top.ref.sid ? (curriculumSubject(top.ref.sid) || {}).name || '' : '') + '.', chips: [{ t: 'افتح الملخصات', go: 'materials' }] };
    }
    var m = top.ref;
    return { text: 'لقيت ملخص قريب: ' + m.title + (m.subject ? ' (' + m.subject + ')' : '') + '.', link: m.url, chips: [{ t: 'افتح الملخصات', go: 'materials' }] };
  }


  /* ============ إجابات معرفية عامة (من غير إنترنت) ============ */
  var GENERAL_KB = [
    { k: ['نيوتن التاني', 'نيوتن الثاني', 'قانون نيوتن', 'القوه المحصله', 'f=ma', 'قوه وحركه', 'العجله'],
      title: 'قانون نيوتن التاني',
      body: 'القوة المحصلة = الكتلة × العجلة، يعني F = m × a.\n• لو القوة زادت والكتلة ثابتة → العجلة تزيد.\n• لو الكتلة زادت والقوة ثابتة → العجلة تقل.\nالوحدة: نيوتن (كجم·م/ث²).',
      ex: 'مثال: جسم كتلته ٤ كجم وعليه قوة محصلة ١٢ نيوتن → العجلة = ١٢ ÷ ٤ = ٣ م/ث².' },
    { k: ['معادله من الدرجه التانيه', 'معادلة تربيعيه', 'الدرجه الثانيه', 'اكس تربيع', 'ax2', 'المميز'],
      title: 'حل معادلة من الدرجة التانية',
      body: 'الصورة: a x² + b x + c = 0 (a ≠ 0).\n١) احسب المميز: Δ = b² − 4ac.\n٢) لو Δ > 0 → جذرين حقيقيين، Δ = 0 → جذر واحد مكرر، Δ < 0 → مفيش جذور حقيقية.\n٣) القانون: x = (−b ± √Δ) ÷ 2a.',
      ex: 'مثال: x² − 5x + 6 = 0 → Δ = 25 − 24 = 1 → x = (5 ± 1) ÷ 2 → x = 3 أو x = 2.' },
    { k: ['الكتله الموليه', 'المول', 'عدد افوجادرو', 'الحساب الكيميائي'],
      title: 'المول والكتلة المولية',
      body: 'المول = 6.022 × 10²³ جزيء (عدد أفوجادرو).\nعدد المولات = الكتلة ÷ الكتلة المولية.\nكتلة المادة = عدد المولات × الكتلة المولية.',
      ex: 'مثال: ٣٦ جم ماء (H₂O كتلته المولية ١٨) → عدد المولات = ٣٦ ÷ ١٨ = ٢ مول.' },
    { k: ['اعراب', 'المبتدا والخبر', 'كان واخواتها', 'ان واخواتها', 'النحو'],
      title: 'خطوات الإعراب',
      body: '١) حدد نوع الكلمة (اسم/فعل/حرف).\n٢) حدد موقعها: مبتدأ، خبر، فاعل، مفعول به، مضاف إليه…\n٣) اذكر العلامة: الرفع (ضمة/واو/ألف)، النصب (فتحة/ياء/كسرة)، الجر (كسرة/ياء/فتحة).\n٤) كان وأخواتها ترفع الاسم وتنصب الخبر، وإنّ وأخواتها تنصب الاسم وترفع الخبر.',
      ex: 'مثال: «كان الطالبُ مجتهدًا» → الطالبُ: اسم كان مرفوع بالضمة، مجتهدًا: خبر كان منصوب بالفتحة.' },
    { k: ['قانون اوم', 'اوم', 'فرق الجهد', 'المقاومه الكهربيه', 'شده التيار'],
      title: 'قانون أوم',
      body: 'فرق الجهد = شدة التيار × المقاومة، يعني V = I × R.\n• لو المقاومة زادت والتيار ثابت → فرق الجهد يزيد.\n• لو فرق الجهد زاد والمقاومة ثابتة → التيار يزيد.\nالوحدات: فولت (V)، أمبير (A)، أوم (Ω).',
      ex: 'مثال: مقاومة ٥ أوم وشدة التيار ٢ أمبير → فرق الجهد = ٥ × ٢ = ١٠ فولت.' },
    { k: ['القانون العام للغازات', 'الغازات', 'قانون بويل', 'شارل', 'pv = nrt'],
      title: 'القانون العام للغازات',
      body: 'P V = n R T\n• P: الضغط (باسكال)، V: الحجم (م³)، n: عدد المولات، T: الحرارة المطلقة (كلفن).\n• R = 8.31 جول/مول·كلفن.\n• الحرارة بالكلفن = الدرجة المئوية + ٢٧٣.',
      ex: 'مثال: مول واحد من غاز عند ٣٠٠ كلفن وحجم ٠٫٠٢ م³ → P = (١ × ٨٫٣١ × ٣٠٠) ÷ ٠٫٠٢ ≈ ١٢٤٦٥٠ باسكال.' }
  ];

  function mathQuadratic(raw) {
    var t = String(raw || '').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
    var m = t.match(/(-?\d+(?:\.\d+)?)\s*[xX]\s*(?:\^?2|²)\s*([+-]\s*\d+(?:\.\d+)?)\s*[xX]\s*([+-]\s*\d+(?:\.\d+)?)\s*=\s*0/);
    if (!m) return null;
    var a = parseFloat(m[1]), b = parseFloat(m[2].replace(/\s/g, '')), c = parseFloat(m[3].replace(/\s/g, ''));
    if (!a) return null;
    var d = b * b - 4 * a * c;
    var head = 'المعادلة: ' + a + 'x² ' + (b >= 0 ? '+ ' + b : '− ' + Math.abs(b)) + 'x ' + (c >= 0 ? '+ ' + c : '− ' + Math.abs(c)) + ' = 0\n';
    var steps = 'المميز Δ = b² − 4ac = ' + (b * b) + ' − ' + (4 * a * c) + ' = ' + d + '\n';
    if (d < 0) return { text: head + steps + 'النتيجة: Δ سالب → مفيش جذور حقيقية.' };
    var sq = Math.sqrt(d);
    var x1 = (-b + sq) / (2 * a), x2 = (-b - sq) / (2 * a);
    var res = (Math.abs(d) < 1e-9)
      ? 'النتيجة: جذر واحد مكرر x = ' + round2(x1)
      : 'النتيجة: x₁ = ' + round2(x1) + ' و x₂ = ' + round2(x2);
    return { text: head + steps + 'x = (−b ± √Δ) ÷ 2a = (' + (-b) + ' ± ' + round2(sq) + ') ÷ ' + (2 * a) + '\n' + res };
  }
  function round2(n) { return Math.round(n * 100) / 100; }

  function conceptAnswer(raw) {
    var q = normAr(raw);
    var quad = mathQuadratic(raw);
    if (quad && (hasAny(q, ['درجه التانيه', 'تربيعيه', 'حل', 'احل', 'جذور', 'معادله']))) return { text: quad.text, chips: ['أسئلة الرياضيات', 'الملخصات'] };
    for (var i = 0; i < GENERAL_KB.length; i++) {
      var item = GENERAL_KB[i];
      for (var j = 0; j < item.k.length; j++) {
        if (q.indexOf(normAr(item.k[j])) >= 0) {
          return {
            text: item.title + '\n' + item.body + '\n\n' + item.ex + '\n\n(ده شرح عام من برّه المنصة — مش من كتاب المقرر.)',
            chips: ['الملخصات', 'أسئلة ' + (subjectFromText(q) ? subNameOf(subjectFromText(q)) : 'الفيزياء')]
          };
        }
      }
    }
    return null;
  }

  function noResultAnswer(raw) {
    return {
      text: 'مش لاقي ده في محتوى تنوير، ومش هخترع إجابة.\nأقدر أساعدك في:\n• خطتك وجلسات النهاردة\n• ملخصات وأبواب المنهج\n• أسئلة ونتايج\n• وقوانين أساسية (نيوتن، المول، حل معادلة من الدرجة التانية، خطوات الإعراب)',
      chips: ['خطتي النهاردة', 'الملخصات', 'أسئلة الرياضيات', 'فهرس المنهج']
    };
  }

  var RUDE = ['غبي', 'غبيه', 'احمق', 'حمار', 'كلب', 'خرا', 'زفت', 'تفو', 'قذر', 'حقير', 'عبيط', 'اهبل', 'بضان', 'شرموط', 'كسمك', 'يلعن'];
  function assistAnswer(raw) {
    var q = normAr(raw);
    if (!q) return { text: 'اكتب سؤالك الأول.' };
    var rude = RUDE.some(function (w) { return q.indexOf(normAr(w)) >= 0; });
    if (rude) {
      return {
        text: 'أنا هنا أساعدك في مذاكرتك، ومش هرد على الكلام ده.\nلو فيه حاجة في المنهج أو الخطة أو الأسئلة، اسألني وأنا معاك.',
        chips: ['خطتي النهاردة', 'الملخصات', 'فهرس المنهج']
      };
    }
    var sid = subjectFromText(q);

    var concept = conceptAnswer(raw);
    if (concept) return concept;
    if (hasAny(q, ['مساعده', 'بتعمل ايه', 'تقدر تعمل', 'ازاي استخدم', 'ازاى استخدم', 'الموقع ده', 'انت مين'])) return helpAnswer();
    if (hasAny(q, ['اضعف', 'ضعيف', 'محتاج اراجع', 'اراجع ايه'])) return weakestAnswer();
    if (hasAny(q, ['فهرس', 'ابواب', 'باب', 'دروس', 'منهج', 'وحدات', 'مقرر'])) return curriculumAnswer(sid);
    if (hasAny(q, ['ترتيب', 'نقاط', 'درجات', 'مستوي', 'لوحه', 'الاول', 'ليدر'])) return rankAnswer();
    if (hasAny(q, ['ملخص', 'ملخصات', 'مذكره', 'مذكرات', 'فيديو', 'شرح', 'نوت', 'pdf'])) return materialsAnswer(sid);
    if (hasAny(q, ['سؤال', 'اسئله', 'اختبار', 'امتحن', 'كويز', 'تدريب', 'بنك'])) {
      if (sid) return quizAnswer(sid);
      return quizAnswer('');
    }
    if (hasAny(q, ['خطه', 'خطط', 'خطتي', 'الاسبوع', 'اسبوع', 'النهارده', 'امتحان', 'امتحانات', 'مذاكره', 'ذاكر', 'مراجعه', 'وقت'])) return planAnswer();
    if (sid) return subjectAnswer(sid, (curriculumSubject(sid) || {}).name || subNameOf(sid));
    var r = searchAnswer(raw);
    if (r) return r;
    return noResultAnswer(raw);
  }

  function chipHTML(c) {
    if (typeof c === 'string') return '<button type="button" data-act="ask" data-q="' + esc(c) + '">' + esc(c) + '</button>';
    if (c.quiz) return '<button type="button" data-act="askQuiz" data-sid="' + esc(c.quiz) + '">' + esc(c.t) + '</button>';
    if (c.go) return '<button type="button" data-act="askGo" data-v="' + esc(c.go) + '">' + esc(c.t) + '</button>';
    return '<button type="button" data-act="ask" data-q="' + esc(c.t) + '">' + esc(c.t) + '</button>';
  }

  function assistantHTML() {
    if (!chat.length) {
      chat = [{
        who: 'bot',
        text: 'أهلاً، أنا مساعد تنوير. بجاوب من محتوى الموقع نفسه: خطتك، الملخصات وأبواب المنهج، بنك الأسئلة، والترتيب.',
        chips: ['خطتي النهاردة', 'الملخصات', 'أسئلة الفيزياء', 'فهرس المنهج']
      }];
    }
    var html = '<section class="block" style="margin-top:6px"><div class="block-head"><h2>المساعد</h2><span class="muted">من محتوى الموقع</span></div>';
    html += '<div class="chat">' + chat.map(function (m) {
      var bot = m.who !== 'me';
      return '<div class="msg ' + (bot ? 'bot' : 'me') + '">' +
        (bot ? '<span class="who" aria-hidden="true">ن</span>' : '') +
        '<div class="bubble">' + esc(m.text).replace(/\n/g, '<br>') +
        (m.link ? '<a class="mlink" href="' + esc(m.link) + '" target="_blank" rel="noopener">افتح اللينك</a>' : '') + '</div>' +
        (m.chips && m.chips.length ? '<div class="mchips">' + m.chips.map(chipHTML).join('') + '</div>' : '') +
        '</div>';
    }).join('') + '</div>';
    html += '<form class="ask-form" id="askForm"><input type="text" id="askInput" placeholder="اسأل عن مادة أو باب أو خطتك…" autocomplete="off" aria-label="سؤالك للمساعد"><button class="btn primary" type="submit" aria-label="اسأل">اسأل</button></form>';
    html += '<p class="tiny" style="margin-top:10px">المساعد محلي: بيدور في ملخصاتك وأسئلتك وخطتك وأبواب المنهج. مش بيرد من الإنترنت، ولو ملقاش إجابة بيقولك بصراحة.</p>';
    html += footerHTML() + '</section>';
    return html;
  }

  function ask(q) {
    if (!q || !q.trim()) return;
    chat.push({ who: 'me', text: q.trim() });
    var a = assistAnswer(q);
    chat.push({ who: 'bot', text: a.text, chips: a.chips, link: a.link });
    render();
    setTimeout(function () { var box = $('.chat'); if (box) box.scrollTop = box.scrollHeight; }, 30);
  }

  function bindAssistant() {
    var f = $('#askForm');
    if (f) f.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = $('#askInput').value;
      $('#askInput').value = '';
      ask(v);
    });
  }

  /* ============ about ============ */
  function aboutHTML() {
    var flags = (window.BRAND && window.BRAND.flags) || {};
    return '<section class="block" style="margin-top:6px">' +
      '<div class="card about-hero">' +
      '<div class="about-mark">' + (window.BRAND ? window.BRAND.logo : '') + '</div>' +
      '<h1>' + (window.BRAND ? window.BRAND.name : 'تنوير') + '</h1>' +
      '<p class="muted">' + (window.BRAND ? window.BRAND.tagline : '') + ' · ' + (window.CURRICULUM ? window.CURRICULUM.year : '') + '</p>' +
      '<p style="margin-top:12px">منصة مجانية لطلبة تانية ثانوي الأزهري (علمي وأدبي): خطة مذاكرة تتعدل لوحدها، ملخصات على أبواب المنهج، وبنك أسئلة بنمط الامتحان، وترتيب بين الطلبة.</p>' +
      '</div>' +
      '<div class="card dev-card"><span class="dev-avatar">أ</span>' +
      '<div><b>أحمد حسن</b><small>تصميم وتطوير</small></div>' +
      '<a class="btn sm" href="https://ahmedhassanhamed.github.io/AhmedHassanHamed/" target="_blank" rel="noopener">البورتفوليو</a></div>' +
      (flags.showStudentCount ? '<div id="studentCount" class="note"><div><b>عدد الطلبة</b><span>…</span></div></div>' : '') +
      '<div id="studentCount"></div>' +
      '<div class="note"><div><b>عن المحتوى</b><span>الأسئلة والملخصات بيضيفها المشرف، ومبنية على المنهج المقرر. لو لقيت سؤال غلط كلّم المشرف.</span></div></div>' +
      footerHTML() + '</section>';
  }

  /* ============ auth / profile ============ */
  var me = null;
  var authTab = 'login';
  var authBusy = false;
  var board2 = { period: 'week', rows: null, loading: false, offline: false, error: '' };

  function db() { return window.TanwirDB; }

  function refreshMe() {
    if (!db() || !db().session) { me = null; return Promise.resolve(null); }
    return db().me().then(function (r) {
      if (r && !r.offline && !r.error) {
        me = r;
        if (!me.role) me.role = me.admin ? ROLES.ADMIN : ROLES.STUDENT;
        db().role().then(function (rr) {
          if (rr && rr.role) {
            me.role = rr.role;
            if (view === 'profile' || view === 'rank' || view === 'admin') render();
          }
        });
        if (view === 'profile' || view === 'rank' || view === 'admin') render();
      } else if (r && r.offline) {
        me = me || db().session;
      }
      return me;
    });
  }

  /* الأدوار: مالك > مشرف > عضو. المالك خارج الترتيب تمامًا. */
  var ROLES = { OWNER: 'owner', ADMIN: 'admin', STUDENT: 'student' };
  function roleOf(u) {
    if (!u) return ROLES.STUDENT;
    if (u.role) return u.role;
    return u.admin ? ROLES.ADMIN : ROLES.STUDENT;
  }
  function isStaff(u) { var r = roleOf(u); return r === ROLES.OWNER || r === ROLES.ADMIN; }
  function isOwner(u) { return roleOf(u) === ROLES.OWNER; }
  function roleBadge(role) {
    if (role === ROLES.OWNER) return '<span class="badge owner">المالك</span>';
    if (role === ROLES.ADMIN) return '<span class="badge admin">مشرف</span>';
    return '';
  }

  function avatarHTML(u, cls) {
    var url = u && u.avatar_url;
    var name = ((u && (u.display_name || u.display)) || '؟').trim();
    var letter = esc(name.charAt(0) || '؟');
    if (url) return '<span class="' + (cls || 'av') + '"><img src="' + esc(url) + '" alt="" loading="lazy" decoding="async"></span>';
    return '<span class="' + (cls || 'av') + '">' + letter + '</span>';
  }

  function timeOf(iso) {
    try {
      var d = new Date(iso);
      return d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    } catch (e) { return ''; }
  }

  function badgeOf(joined, points) {
    var days = joined ? Math.floor((Date.now() - new Date(joined).getTime()) / 86400000) : 0;
    if (points >= 800) return { k: 'veteran', t: 'عضو متميز' };
    if (days >= 90) return { k: 'veteran', t: 'عضو قديم' };
    if (days < 14) return { k: 'new', t: 'عضو جديد' };
    return { k: 'active', t: 'عضو نشيط' };
  }
  function badgeHTML(joined, points, admin, role) {
    var b = badgeOf(joined, points);
    var r = role || (admin ? ROLES.ADMIN : ROLES.STUDENT);
    return roleBadge(r) + '<span class="badge ' + b.k + '">' + b.t + '</span>';
  }

  function profileHTML() {
    if (!subs.loaded) loadSubs();
    var html = '<section class="block" style="margin-top:6px"><div class="block-head"><h2>حسابك</h2>' +
      '<span class="muted">' + (me ? '@' + esc(me.username) : 'زائر') + '</span></div>';

    if (me) {
      var b = badgeOf(me.joined, me.total);
      html += '<div class="card me-profile">' +
        '<div class="me-top">' +
        '<button class="av-edit" type="button" data-act="avatarPick" aria-label="تغيير صورتك" title="تغيير صورتك">' +
        avatarHTML(me, 'big-avatar') + '<span class="av-badge">صورة</span></button>' +
        '<div class="me-id"><b>' + esc(me.display) + '</b><small>@' + esc(me.username) + ' · ' +
        (me.branch === 'arts' ? 'أدبي' : 'علمي') + '</small></div>' + badgeHTML(me.joined, me.total, me.admin, me.role) + '</div>' +
        '<div class="me-grid">' +
        '<div><b>' + (me.total || 0) + '</b><span>إجمالي النقاط</span></div>' +
        '<div><b>' + (me.week || 0) + '</b><span>هذا الأسبوع</span></div>' +
        '<div><b>' + levelInfo().level + '</b><span>المستوى</span></div>' +
        '</div>' +
        '<p class="tiny">' + (me.joined ? 'معانا من ' + AR_MD.format(new Date(me.joined)) : '') + '</p>' +
        '<div class="row" style="margin-top:12px">' +
        (isStaff(me) ? '<button class="btn sm primary" type="button" data-act="goAdmin">افتح لوحة التحكم</button>' : '') +
        '<button class="btn sm danger" type="button" data-act="logout">خروج</button>' +
        '</div></div>';
      if (isStaff(me)) {
        html += '<div class="note"><div><b>' + (isOwner(me) ? 'أنت مالك الموقع' : 'أنت مشرف الموقع') + '</b><span>من لوحة التحكم بتضيف أسئلة وملخصات وامتحانات، وتشوف الطلبة والإحصائيات.</span></div></div>';
      } else {
        html += '<div class="card admin-claim">' +
          '<b>كود المشرف</b>' +
          '<p class="tiny">لو معاك كود من صاحب الموقع، اكتبه هنا واضغط «تفعيل لوحة التحكم». الكود بيتكتب مرة واحدة بس على حسابك.</p>' +
          '<form id="claimForm" class="claim-form">' +
          '<div class="field"><label for="adminCode">كود المشرف</label>' +
          '<input type="text" id="adminCode" placeholder="TANWIR-XXXXXXX" autocomplete="off" spellcheck="false" dir="ltr"></div>' +
          '<button class="btn primary" type="submit">تفعيل لوحة التحكم</button>' +
          '</form>' +
          '<p class="tiny" id="claimMsg"></p></div>';
      }
      html += '<div class="note"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 3 4 6.5v5c0 5 3.4 8.4 8 9.5 4.6-1.1 8-4.5 8-9.5v-5L12 3Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>' +
        '<div><b>حسابك محفوظ على السيرفر</b><span>نقاطك وترتيبك بيظهروا على أي جهاز تدخل منه. اسم المستخدم وكلمة السر بس — مفيش إيميل ولا بيانات شخصية.</span></div></div>';
    } else {
      html += '<div class="card auth-card">' +
        '<div class="seg auth-seg">' +
        '<button type="button" data-act="authTab" data-t="login" aria-pressed="' + (authTab === 'login') + '">دخول</button>' +
        '<button type="button" data-act="authTab" data-t="signup" aria-pressed="' + (authTab === 'signup') + '">حساب جديد</button>' +
        '</div>';
      if (authTab === 'login') {
        html += '<form id="loginForm" class="auth-form">' +
          '<div class="field"><label for="lUser">اسم المستخدم</label><input type="text" id="lUser" autocomplete="username" required></div>' +
          '<div class="field"><label for="lPass">كلمة السر</label><input type="password" id="lPass" autocomplete="current-password" required></div>' +
          '<button class="btn primary" type="submit">دخول</button>' +
          '<p class="tiny" id="authMsg"></p></form>';
      } else {
        html += '<form id="signupForm" class="auth-form">' +
          '<div class="field"><label for="sName">اسمك (زي ما يظهر في الترتيب)</label><input type="text" id="sName" maxlength="32" required></div>' +
          '<div class="field"><label for="sUser">اسم المستخدم (إنجليزي أو أرقام)</label><input type="text" id="sUser" maxlength="24" pattern="[A-Za-z0-9_.]+" required></div>' +
          '<div class="field"><label>الشعبة</label><div class="row">' +
          '<button type="button" class="chip-btn' + (state.branch === 'arts' ? ' on' : '') + '" data-act="signBranch" data-b="arts">أدبي</button>' +
          '<button type="button" class="chip-btn' + (state.branch !== 'arts' ? ' on' : '') + '" data-act="signBranch" data-b="science">علمي</button></div></div>' +
          '<div class="field"><label for="sPass">كلمة السر (6 حروف/أرقام على الأقل)</label><input type="password" id="sPass" minlength="6" autocomplete="new-password" required></div>' +
          '<div class="field"><label for="sRef">كود دعوة (اختياري)</label><input type="text" id="sRef" maxlength="12" dir="ltr" placeholder="من صاحبك" value="' + esc(state.refCode || '') + '"></div>' +
          '<button class="btn primary" type="submit">اعمل حساب</button>' +
          '<p class="tiny" id="authMsg"></p></form>';
      }
      html += '<p class="tiny" style="text-align:center;margin-top:10px">أو <a href="#" data-act="guest">كمّل كزائر</a> — كل حاجة بتشتغل، بس الترتيب بيحتاج حساب.</p></div>';
    }
    if (me) { loadInvite(); html += inviteCardHTML(); }
    html += plansHTML();
    html += footerHTML() + '</section>';
    return html;
  }

  function inviteCardHTML() {
    var d = inviteData;
    var html = '<div class="card invite-card"><b>لينك دعوتك</b>' +
      '<p class="tiny">ابعت اللينك لصاحبك. لما يعمل حساب وخلّص أول امتحان كامل، بتاخد نقاط مرة واحدة لكل صاحب (بحد أقصى ٣ في الأسبوع).</p>';
    if (!d) { html += '<p class="tiny">بنحمّل بيانات الدعوة…</p></div>'; return html; }
    if (d.err) { html += '<p class="tiny">الدعوات مش متاحة دلوقتي.</p></div>'; return html; }
    html += '<div class="invite-row"><input id="inviteLink" readonly dir="ltr" value="' + esc(inviteLink(d.code)) + '">' +
      '<button class="btn sm primary" type="button" data-act="copyInvite">انسخ اللينك</button></div>' +
      '<div class="me-grid">' +
      '<div><b>' + (d.joined || 0) + '</b><span>دخلوا من لينكك</span></div>' +
      '<div><b>' + (d.verified || 0) + '</b><span>اتأكدوا</span></div>' +
      '<div><b>' + (d.points || 0) + '</b><span>نقاط من الدعوات</span></div>' +
      '</div>' +
      '<p class="tiny">محسوب الأسبوع ده: ' + (d.weekly_counted || 0) + ' من ' + (d.weekly_cap || 3) + '</p></div>';
    return html;
  }

  function bindProfile() {
    var cf = $('#claimForm');
    if (cf) cf.addEventListener('submit', function (e) {
      e.preventDefault();
      var code = ($('#adminCode').value || '').trim();
      var msg = $('#claimMsg');
      if (!code) { if (msg) msg.textContent = 'اكتب الكود الأول.'; return; }
      if (msg) msg.textContent = 'بيتأكد من الكود…';
      db().claimAdmin(code).then(function (r) {
        if (r && r.ok) {
          toast('بقيت مشرف');
          refreshMe();
          go('admin');
        } else if (msg) {
          msg.textContent = 'الكود مش مظبوط. اتأكد منه وجرب تاني.';
        }
      });
    });
    var lf = $('#loginForm');
    if (lf) lf.addEventListener('submit', function (e) {
      e.preventDefault();
      if (authBusy) return;
      authBusy = true;
      var u = $('#lUser').value.trim(), p = $('#lPass').value;
      var msg = $('#authMsg'); if (msg) msg.textContent = 'بنسجّل دخول…';
      db().login(u, p).then(function (r) {
        authBusy = false;
        if (!r || r.offline) { if (msg) msg.textContent = 'مش قادر أوصل للسيرفر دلوقتي — جرّب تاني بعد شوية.'; return; }
        if (r.error === 'no_user' || r.error === 'bad_pass') { if (msg) msg.textContent = 'اسم المستخدم أو كلمة السر غلط.'; return; }
        if (r.error) { if (msg) msg.textContent = 'حصل خطأ: ' + r.error; return; }
        me = r; refreshMe(); toast('أهلاً ' + (r.display || '')); go('plan');
      });
    });
    var sf = $('#signupForm');
    if (sf) sf.addEventListener('submit', function (e) {
      e.preventDefault();
      if (authBusy) return;
      var name = $('#sName').value.trim(), u = $('#sUser').value.trim(), p = $('#sPass').value;
      var msg = $('#authMsg');
      if (!/^[A-Za-z0-9_.]{3,24}$/.test(u)) { if (msg) msg.textContent = 'اسم المستخدم بحروف إنجليزية أو أرقام (3 حروف على الأقل).'; return; }
      if (p.length < 6) { if (msg) msg.textContent = 'كلمة السر 6 حروف على الأقل.'; return; }
      authBusy = true;
      if (msg) msg.textContent = 'بنعمل الحساب…';
      var refc = (($('#sRef') && $('#sRef').value) || '').trim();
      db().signup2(u, p, name, state.branch === 'arts' ? 'arts' : 'science', refc, deviceHash()).then(function (r) {
        authBusy = false;
        if (!r || r.offline) { if (msg) msg.textContent = 'مش قادر أوصل للسيرفر دلوقتي — جرّب تاني.'; return; }
        if (r.error === 'taken') { if (msg) msg.textContent = 'اسم المستخدم ده متاخد، جرّب غيره.'; return; }
        if (r.error) { if (msg) msg.textContent = 'حصل خطأ: ' + r.error; return; }
        me = r; refreshMe(); toast('تم إنشاء حسابك'); go('plan');
      });
    });
  }

  /* ============ admin ============ */
  var admin = { users: null, questions: 0, materials: 0, error: '', loaded: false, tab: 's', stats: null, ratings: null, chat: null, chat_open: true };
