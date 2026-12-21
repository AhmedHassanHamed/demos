/* مذاكرة — تطبيق واحد، بياناتك على جهازك، بدون خادم */
(function () {
  'use strict';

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
  var COLORS = ['#0E6B54', '#1F6FB2', '#8A5CF6', '#C2410C', '#0F766E', '#B45309', '#9D174D', '#4D7C0F'];
  var memory = null;

  function blank() {
    return {
      v: 1,
      created: todayStr(),
      subjects: [],
      name: '',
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
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }
  function applyTheme() {
    var pref = state.theme || 'auto';
    var dark = pref === 'dark' || (pref === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    var meta = document.querySelector('meta[name=theme-color]');
    if (meta) meta.setAttribute('content', dark ? '#0B1211' : '#0E6B54');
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

  function subjectOptions(sel) {
    return state.subjects.map(function (s) {
      return '<option value="' + s.id + '"' + (s.id === sel ? ' selected' : '') + '>' + esc(s.name) + '</option>';
    }).join('');
  }

  function onboardingHTML() {
    return '<section class="card onboard">' +
      '<h1>ابدأ خطتك في دقيقة</h1>' +
      '<p>اكتب موادك وتاريخ امتحان كل مادة، وحدد ساعات المذاكرة في اليوم. بعد كده الخطة تتظبط لوحدها كل يوم، ولو تأخرت بتتوزع من جديد.</p>' +
      '<div class="quick">' +
      ['رياضيات', 'فيزياء', 'كيمياء', 'أحياء', 'لغة عربية', 'لغة إنجليزية', 'تربية دينية', 'تاريخ'].map(function (n) {
        return '<button class="qbtn" type="button" data-act="quick" data-name="' + n + '">+ ' + n + '</button>';
      }).join('') +
      '</div>' +
      '<div class="draft-head"><span>اسم المادة</span><span>تاريخ الامتحان</span><span></span></div>' +
      '<div id="draftRows">' + draftRowsHTML() + '</div>' +
      '<div class="row" style="margin-top:10px">' +
      '<button class="btn sm" type="button" data-act="addrow">+ مادة تانية</button>' +
      '</div>' +
      '<div class="hours-row"><label class="label" for="hoursRange">ساعاتك في اليوم</label>' +
      '<input type="range" id="hoursRange" min="1" max="8" step="0.5" value="' + state.dailyHours + '">' +
      '<span class="hours-val" id="hoursVal">' + minsLabel(state.dailyHours * 60) + '</span></div>' +
      '<div class="row" style="margin-top:18px"><button class="btn primary" type="button" data-act="build">ابنِ خطتي</button></div>' +
      '<p class="tiny" style="margin-top:12px">مش لازم كل المواد من الأول — تقدر تضيف مادة وتعدل أي تاريخ في أي وقت.</p>' +
      '</section>';
  }

  function draftRowsHTML() {
    return draft.map(function (r) {
      return '<div class="srow" data-row="' + r.id + '">' +
        '<input type="text" placeholder="اسم المادة" value="' + esc(r.name) + '" data-draft-name="' + r.id + '">' +
        '<input type="date" value="' + esc(r.exam) + '" data-draft-date="' + r.id + '" aria-label="تاريخ الامتحان">' +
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

  function settingsHTML() {
    var rows = state.subjects.map(function (s) {
      return '<div class="subj-edit" data-sid="' + s.id + '">' +
        '<input type="text" value="' + esc(s.name) + '" data-edit-name="' + s.id + '" aria-label="اسم المادة">' +
        '<input type="date" value="' + esc(s.exam || '') + '" data-edit-date="' + s.id + '" aria-label="تاريخ الامتحان">' +
        '<button class="del" type="button" data-act="delSubject" data-id="' + s.id + '" aria-label="حذف المادة">' +
        '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg></button>' +
        '</div>';
    }).join('');
    return '<details class="card settings" id="setBox"><summary>إعدادات الخطة</summary><div class="settings-body">' +
      '<div class="field"><label for="nameInput">اسمك في الترتيب (اختياري)</label>' +
      '<input type="text" id="nameInput" value="' + esc(state.name || '') + '" placeholder="اكتب اسمك زي ما تحب يظهر" maxlength="28">' +
      '<p class="tiny">بيظهر في صفحة الترتيب بس، ومش بيتبعت لأي حد.</p></div>' +
      '<div class="field"><label for="hoursInput">ساعات المذاكرة في اليوم</label>' +
      '<input type="number" id="hoursInput" min="0.5" max="12" step="0.5" value="' + state.dailyHours + '" inputmode="decimal">' +
      '<p class="tiny">كل ما تزوّد الساعات، الجلسات بتطول. لو قللتها الخطة بتضغط نفسها.</p></div>' +
      '<div class="field"><span class="label">موادك وامتحاناتك</span>' + (rows || '<p class="tiny">مفيش مواد.</p>') + '</div>' +
      '<form class="srow" id="addSubjForm">' +
      '<input type="text" id="newSubjName" placeholder="مادة جديدة" aria-label="مادة جديدة">' +
      '<input type="date" id="newSubjDate" aria-label="تاريخ الامتحان">' +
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

  function footerHTML() {
    return '<div class="foot"><span>بياناتك على جهازك، بدون تسجيل ولا سيرفر.</span>' +
      '<span>اتعمل بواسطة <a href="https://ahmedhassanhamed.github.io/AhmedHassanHamed/" target="_blank" rel="noopener">أحمد حسن</a></span></div>';
  }

  function bindPlan() {
    var hours = $('#hoursRange');
    if (hours) {
      hours.addEventListener('input', function () {
        state.dailyHours = parseFloat(hours.value) || 3;
        $('#hoursVal').textContent = minsLabel(state.dailyHours * 60);
        save();
      });
      hours.addEventListener('change', function () { render(); });
    }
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
        var s = subjectById(inp.getAttribute('data-edit-date'));
        if (s) { s.exam = inp.value; save(); render(); }
      });
    });
    var ni = $('#nameInput');
    if (ni) ni.addEventListener('change', function () { state.name = ni.value.trim(); save(); render(); });
    var hi = $('#hoursInput');
    if (hi) hi.addEventListener('change', function () {
      state.dailyHours = clamp(parseFloat(hi.value) || 3, 0.5, 12); save(); render();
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
    return out.concat(state.custom.map(function (q) { return { id: q.id, s: q.s, c: q.c, q: q.q, o: q.o, a: q.a, w: q.w }; }));
  }
  function quizSubjects() {
    var out = SUBJECT_KEYS.map(function (k) { return { id: k.id, name: k.name, color: k.color }; });
    state.custom.forEach(function (q) {
      if (!out.some(function (o) { return o.id === q.s; })) out.push({ id: q.s, name: q.sn || q.s, color: COLORS[out.length % COLORS.length] });
    });
    return out;
  }
  function qsBySubject(sid) { return allQuestions().filter(function (q) { return q.s === sid; }); }
  function chaptersOf(sid) {
    var map = {}, order = [];
    qsBySubject(sid).forEach(function (q) {
      if (!map[q.c]) { map[q.c] = 0; order.push(q.c); }
      map[q.c]++;
    });
    return order.map(function (c) { return { name: c, count: map[c] }; });
  }
  function lastResult(sid) {
    var rs = (state.results || []).filter(function (r) { return r.sid === sid; });
    return rs.length ? rs[rs.length - 1] : null;
  }

  function quizHTML() {
    if (quiz && quiz.done) return quizResultHTML();
    if (quiz && quiz.list) return quizRunHTML();
    var subs = quizSubjects();
    var html = '<section class="block" style="margin-top:6px"><div class="block-head"><h2>بنك الأسئلة</h2><span class="muted">' + allQuestions().length + ' ' + ar(allQuestions().length, 'سؤال', 'سؤالين', 'أسئلة', 'سؤالًا') + '</span></div>';
    html += '<div class="note" style="margin-top:0;margin-bottom:12px">' +
      '<svg viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 8.2v.2m0 3.2v4.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>' +
      '<div><b>الأسئلة اللي هنا عيّنة توضيحية</b><span>' + BANK.length + ' سؤال في مادتين، عشان تشوف الشكل والنتيجة. ضيف أسئلة منهجك بنفسك من تحت، وبتتحفظ على جهازك.</span></div></div>';

    html += '<div class="stagger" style="display:flex;flex-direction:column;gap:10px">';
    subs.forEach(function (s) {
      var list = qsBySubject(s.id);
      var chs = chaptersOf(s.id);
      var lr = lastResult(s.id);
      html += '<div class="card subj-card"><h3><i style="--c:' + s.color + '"></i>' + esc(s.name) +
        '<span class="muted" style="font-weight:500;font-size:.76rem">' + list.length + ' ' + ar(list.length, 'سؤال', 'سؤالين', 'أسئلة', 'سؤالًا') + '</span></h3>';
      if (lr) html += '<p class="tiny">آخر نتيجة: ' + lr.correct + ' من ' + lr.total + ' (' + Math.round(lr.correct / lr.total * 100) + '%)</p>';
      html += '<div class="chapters">' + chs.map(function (c) {
        return '<button class="chbtn" type="button" data-act="startQuiz" data-sid="' + s.id + '" data-ch="' + esc(c.name) + '">' + esc(c.name) + ' <span>' + c.count + '</span></button>';
      }).join('') + '</div>';
      html += '<div class="row"><button class="btn sm primary" type="button" data-act="startQuiz" data-sid="' + s.id + '">ابدأ اختبار كامل</button>' +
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
      '<div class="field"><label for="qChap">الفصل / الوحدة</label><input type="text" id="qChap" placeholder="مثال: الباب الأول" required></div></div>' +
      '<div class="field"><label for="qText">نص السؤال</label><textarea id="qText" rows="2" required></textarea></div>' +
      '<div class="grid2"><div class="field"><label for="o1">الاختيار 1</label><input type="text" id="o1" required></div>' +
      '<div class="field"><label for="o2">الاختيار 2</label><input type="text" id="o2" required></div>' +
      '<div class="field"><label for="o3">الاختيار 3</label><input type="text" id="o3" required></div>' +
      '<div class="field"><label for="o4">الاختيار 4</label><input type="text" id="o4" required></div></div>' +
      '<div class="field"><label for="qCorrect">الإجابة الصحيحة</label><select id="qCorrect"><option value="0">الاختيار 1</option><option value="1">الاختيار 2</option><option value="2">الاختيار 3</option><option value="3">الاختيار 4</option></select></div>' +
      '<div class="field"><label for="qWhy">شرح قصير (اختياري)</label><input type="text" id="qWhy" placeholder="ليه دي الإجابة الصح؟"></div>' +
      '<div class="row"><button class="btn primary" type="submit">احفظ السؤال</button>' +
      '<button class="btn ghost" type="button" data-act="importQ">استيراد JSON</button></div>' +
      '</form></details>';
  }

  function quizRunHTML() {
    var q = quiz.list[quiz.i];
    var ans = quiz.answers[quiz.i];
    var sub = quizSubjects().filter(function (s) { return s.id === quiz.sid; })[0] || { name: '', color: COLORS[0] };
    var pct = Math.round((quiz.i + 1) / quiz.list.length * 100);
    return '<section class="card qcard">' +
      '<div class="qtop"><span class="qmeta">' + esc(sub.name) + ' · ' + esc(q.c) + '</span>' +
      '<span class="qmeta">سؤال ' + (quiz.i + 1) + ' من ' + quiz.list.length + '</span></div>' +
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
    var list = qsBySubject(sid).filter(function (q) {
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
    render();
  }

  /* ============ materials ============ */
  var matFilter = 'all';
  var TYPES = { note: 'ملخص', memo: 'مذكرة', video: 'فيديو', exam: 'امتحان' };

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

  function bindQuiz() {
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
  function boardRows() {
    var B = window.MZKBackend;
    if (!board.rows || !B) return null;
    return B.merge(board.rows.filter(function (r) { return !r.me; }), myEntry());
  }

  function rankHTML() {
    var B = window.MZKBackend || { isLive: false };
    var rows = boardRows();
    if (!rows && !board.loading) loadBoard();
    var me = rows ? rows.filter(function (r) { return r.me; })[0] : null;

    var html = '<section class="block" style="margin-top:6px">' +
      '<div class="block-head"><h2>الترتيب</h2><span class="muted">' + (B.isLive ? 'بيانات حقيقية' : 'عيّنة توضيحية') + '</span></div>';

    html += '<div class="seg">' +
      '<button type="button" data-period="week" aria-pressed="' + (board.period === 'week') + '">هذا الأسبوع</button>' +
      '<button type="button" data-period="total" aria-pressed="' + (board.period === 'total') + '">كل الوقت</button>' +
      '</div>';

    /* my standing */
    html += '<div class="me-card">' +
      '<div class="me-rank"><span>مركزك</span><b>' + (me ? '#' + me.rank : '—') + '</b></div>' +
      '<div class="me-stats">' +
      '<div><b>' + (state.xp || 0) + '</b><span>نقطة</span></div>' +
      '<div><b>' + ((state.streak && state.streak.count) || 0) + '</b><span>أيام متواصلة</span></div>' +
      '<div><b>' + levelInfo().level + '</b><span>المستوى</span></div>' +
      '</div></div>';

    if (!rows) {
      html += '<div class="board-skel">' + new Array(6).join('<span></span>') + '</div>';
    } else {
      html += '<div class="board"><div class="bhead"><span></span><span></span><span>الطالب</span><span>النقاط</span><span>أيام</span></div><div class="stagger">' + rows.map(function (r) {
        var top = r.rank <= 3 ? ' top top-' + r.rank : '';
        return '<div class="brow' + (r.me ? ' is-me' : '') + top + '">' +
          '<span class="brank">' + r.rank + '</span>' +
          '<span class="bavatar" aria-hidden="true">' + esc(r.name.trim().charAt(0)) + '</span>' +
          '<span class="bname">' + esc(r.name) + (r.me && r.name !== 'أنت' ? ' <em>أنت</em>' : '') + '</span>' +
          '<span class="bpts">' + r.points + '<i>نقطة</i></span>' +
          '<span class="bstreak">' + r.streak + '</span>' +
          '</div>';
      }).join('') + '</div></div>';
    }

    html += '<div class="note">' +
      '<svg viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 8.2v.2m0 3.2v4.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>' +
      '<div><b>الترتيب ده على جهازك</b><span>الأسماء والأرقام اللي فوق عيّنة توضيحية مش طلبة حقيقيين، ونقاطك محسوبة من شغلك على الجهاز ده. الترتيب بين الطلبة فعليًا محتاج سيرفر، والكود متجهّز يتوصل بيه بعدين من غير ما يتغيّر شكل الصفحة.</span></div></div>';

    html += '<div class="note"><svg viewBox="0 0 24 24" width="18" height="18"><path d="m12 3 2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.3l6-.8L12 3Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>' +
      '<div><b>إزاي بتجمع نقاط</b><span>٤ نقاط لكل جلسة تخلّصها، ٤ لكل إجابة صح في بنك الأسئلة، و٨ لما تكمّل اختبار. اليوم اللي فيه نشاط بيزيد السلسلة.</span></div></div>';

    html += footerHTML() + '</section>';
    return html;
  }

  function bindRank() {
    $$('#view [data-period]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.getAttribute('data-period');
        if (p === board.period) return;
        board.period = p;
        board.rows = null;
        render();
        loadBoard();
      });
    });
  }
  /* ============ router ============ */
  var view = 'plan';

  function render() {
    var open = $$('#view details[open]').map(function (d) { return d.id; }).filter(Boolean);
    var el = $('#view');
    el.innerHTML = view === 'plan' ? planHTML() : view === 'quiz' ? quizHTML() : view === 'rank' ? rankHTML() : matHTML();
    open.forEach(function (id) { var d = document.getElementById(id); if (d) d.open = true; });
    $$('.tab').forEach(function (t) {
      if (t.getAttribute('data-view') === view) t.setAttribute('aria-current', 'page');
      else t.removeAttribute('aria-current');
    });
    paintStats();
    if (view === 'plan') bindPlan();
    if (view === 'quiz') bindQuiz();
    if (view === 'materials') bindMat();
    if (view === 'rank') bindRank();
  }

  function go(v) {
    view = v;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ============ actions ============ */
  document.addEventListener('click', function (e) {
    var tab = e.target.closest('.tab');
    if (tab) { go(tab.getAttribute('data-view')); return; }

    var b = e.target.closest('[data-act]');
    if (!b) return;
    var act = b.getAttribute('data-act');

    if (act === 'tick') {
      var key = b.getAttribute('data-key');
      if (state.done[key]) delete state.done[key];
      else {
        state.done[key] = { min: parseInt(b.getAttribute('data-min'), 10) || 0, at: Date.now() };
        addXp(4);
        touchStreak();
      }
      save();
      render();
      return;
    }
    if (act === 'quick') {
      var nm = b.getAttribute('data-name');
      var empty = draft.filter(function (r) { return !r.name && !r.exam; })[0];
      if (empty) empty.name = nm; else draft.push({ id: uid(), name: nm, exam: '' });
      render();
      setTimeout(function () { var f = $('#draftRows'); if (f) f.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 40);
      return;
    }
    if (act === 'addrow') { draft.push({ id: uid(), name: '', exam: '' }); render(); return; }
    if (act === 'delrow') {
      var id = b.getAttribute('data-id');
      if (draft.length > 1) draft = draft.filter(function (r) { return r.id !== id; });
      else draft = [{ id: uid(), name: '', exam: '' }];
      render();
      return;
    }
    if (act === 'build') {
      var rows = draft.filter(function (r) { return r.name.trim() && r.exam; });
      if (!rows.length) { toast('اكتب مادة وتاريخ امتحانها الأول'); return; }
      state.subjects = rows.map(function (r, i) {
        return { id: uid(), name: r.name.trim(), exam: r.exam, color: COLORS[i % COLORS.length] };
      });
      state.created = todayStr();
      state.activeDays = {};
      state.activeDays[todayStr()] = 1;
      save();
      toast('خطتك جاهزة');
      render();
      return;
    }
    if (act === 'openSettings') {
      var box = $('#setBox');
      if (box) { box.open = true; box.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      return;
    }
    if (act === 'delSubject') {
      var sid = b.getAttribute('data-id');
      var sub = subjectById(sid);
      if (sub && confirm('تحذف ' + sub.name + '؟ الجلسات المسجلة بتاعتها هتتشال من الخطة.')) {
        state.subjects = state.subjects.filter(function (s) { return s.id !== sid; });
        save(); render();
      }
      return;
    }
    if (act === 'export') {
      var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'muzakara-' + todayStr() + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      toast('اتنزّلت نسخة');
      return;
    }
    if (act === 'import') {
      var inp = document.createElement('input');
      inp.type = 'file'; inp.accept = 'application/json,.json';
      inp.addEventListener('change', function () {
        var f = inp.files && inp.files[0];
        if (!f) return;
        var rd = new FileReader();
        rd.onload = function () {
          try {
            var data = JSON.parse(rd.result);
            if (!data || !Array.isArray(data.subjects)) throw new Error('bad');
            state = data; save(); render(); toast('تم الاستيراد');
          } catch (err) { toast('الملف مش صالح'); }
        };
        rd.readAsText(f);
      });
      inp.click();
      return;
    }
    if (act === 'reset') {
      if (confirm('هتتشال كل بياناتك من الجهاز (الخطة، النتائج، الملخصات). متأكد؟')) {
        state = blank(); save(); quiz = null; draft = [{ id: uid(), name: '', exam: '' }];
        render(); toast('اتمسحت البيانات');
      }
      return;
    }
    if (act === 'startQuiz') { startQuiz(b.getAttribute('data-sid'), b.getAttribute('data-ch') || '', null); return; }
    if (act === 'retryWrong') {
      var s = b.getAttribute('data-sid');
      var lr = lastResult(s);
      if (lr && lr.wrong && lr.wrong.length) startQuiz(s, '', lr.wrong);
      else toast('مفيش أسئلة غلط محفوظة');
      return;
    }
    if (act === 'retryWrongNow') {
      var ids = quiz.result.wrong.map(function (w) { return w.id; });
      startQuiz(quiz.sid, '', ids);
      return;
    }
    if (act === 'quizHome') { quiz = null; render(); return; }
    if (act === 'pickOpt') {
      quiz.answers[quiz.i] = parseInt(b.getAttribute('data-i'), 10);
      render();
      return;
    }
    if (act === 'nextQ') {
      if (quiz.answers[quiz.i] == null) { toast('اختار إجابة'); return; }
      if (quiz.i === quiz.list.length - 1) { finishQuiz(); return; }
      quiz.i++; render();
      return;
    }
    if (act === 'prevQ') { if (quiz.i > 0) { quiz.i--; render(); } return; }
    if (act === 'skipQ') {
      if (quiz.i === quiz.list.length - 1) { finishQuiz(); return; }
      quiz.i++; render();
      return;
    }
    if (act === 'matFilter') { matFilter = b.getAttribute('data-f'); render(); return; }
    if (act === 'delMat') {
      var mid = b.getAttribute('data-id');
      state.materials = state.materials.filter(function (m) { return m.id !== mid; });
      save(); render(); return;
    }
    if (act === 'importQ') {
      var txt = prompt('الصق الأسئلة بصيغة JSON:\n[{"subject":"كيمياء","chapter":"الباب 1","q":"السؤال","options":["أ","ب","ج","د"],"a":0,"why":"الشرح"}]');
      if (!txt) return;
      try {
        var arr = JSON.parse(txt);
        if (!Array.isArray(arr)) throw new Error('not array');
        var added = 0;
        arr.forEach(function (it) {
          if (!it || !it.q || !Array.isArray(it.options) || it.options.length < 2) return;
          var name = String(it.subject || it.s || 'عام');
          var known = quizSubjects().filter(function (s) { return s.name.trim() === name.trim(); })[0];
          var sid = known ? known.id : 'c_' + name.replace(/\s+/g, '-');
          state.custom.push({
            id: 'c' + uid(), s: sid, sn: known ? known.name : name,
            c: String(it.chapter || it.c || 'عام'), q: String(it.q),
            o: it.options.slice(0, 4).map(String), a: clamp(parseInt(it.a, 10) || 0, 0, 3), w: String(it.why || '')
          });
          added++;
        });
        save(); render(); toast('اتضاف ' + added + ' سؤال');
      } catch (err) { toast('الصيغة مش مظبوطة'); }
      return;
    }
  });

  /* theme */
  document.getElementById('themeBtn').addEventListener('click', function () {
    var order = ['auto', 'light', 'dark'];
    state.theme = order[(order.indexOf(state.theme || 'auto') + 1) % 3];
    save(); applyTheme();
    toast(state.theme === 'auto' ? 'المظهر حسب النظام' : state.theme === 'dark' ? 'مظهر غامق' : 'مظهر فاتح');
  });
  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var onScheme = function () { if ((state.theme || 'auto') === 'auto') applyTheme(); };
    if (mq.addEventListener) mq.addEventListener('change', onScheme);
    else if (mq.addListener) mq.addListener(onScheme);
  }

  /* init */
  if (!state.activeDays) state.activeDays = {};
  if (!state.activeDays[todayStr()]) { state.activeDays[todayStr()] = 1; save(); }
  applyTheme();
  render();
})();
