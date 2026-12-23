/* مذاكرة — تطبيق واحد، بياناتك على جهازك، بدون خادم */
(function () {
  'use strict';

  /* نسخة الملف — بتتحدّث أوتوماتيك من tools/bump.py */
  var BUILD = 'cb9019b95a';

  /* ============ helpers ============ */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  /* ============ أيقونات موحّدة (خط واحد، 24px، بتاخد اللون من الثيم) ============ */
  var ICO = {
    star: '<path d="m12 3.7 2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8L12 3.7Z"/>',
    pin: '<path d="M14.4 3.6a4.6 4.6 0 0 0-6.5 0l-.9.9 1.6 1.6-.7 3.6-2.4 2.4 7.3 7.3 2.4-2.4 3.6-.7 1.6 1.6.9-.9a4.6 4.6 0 0 0 0-6.5z"/><path d="m9.6 14.4-5 5"/>',
    reply: '<path d="M9 7.5 4.6 12 9 16.5"/><path d="M4.9 12h7.6a5.5 5.5 0 0 1 5.5 5.5V19"/>',
    heart: '<path d="M12 20s-7.4-4.4-7.4-9.3A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7.4 3.1C19.4 15.6 12 20 12 20Z"/>',
    check: '<path d="m5 12.5 4.7 4.7L19 7"/>',
    x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    lock: '<path d="M7 10.6h10a1.6 1.6 0 0 1 1.6 1.6v6.2A1.6 1.6 0 0 1 17 20H7a1.6 1.6 0 0 1-1.6-1.6v-6.2A1.6 1.6 0 0 1 7 10.6Z"/><path d="M8.6 10.6V8.4a3.4 3.4 0 0 1 6.8 0v2.2"/>',
    play: '<path d="M8.6 5.6v12.8L18.6 12z"/>',
    clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.6V12l3 1.8"/>',
    tiles: '<rect x="4" y="4" width="6.4" height="6.4" rx="1.6"/><rect x="13.6" y="4" width="6.4" height="6.4" rx="1.6"/><rect x="4" y="13.6" width="6.4" height="6.4" rx="1.6"/><rect x="13.6" y="13.6" width="6.4" height="6.4" rx="1.6"/>',
    duel: '<path d="M3.4 12h5.2M8.6 8.4 12.2 12l-3.6 3.6"/><path d="M20.6 12h-5.2M15.4 8.4 11.8 12l3.6 3.6"/>',
    tower: '<path d="M5 20h14M7.4 20v-4.4h9.2V20M8.8 15.6V11h6.4v4.6M10.2 11V6.6h3.6V11"/>',
    camera: '<path d="M4.6 8.8h3.1l1.3-2.1h6l1.3 2.1h3.1v9.4H4.6z"/><circle cx="12" cy="13.2" r="3"/>',
    image: '<rect x="3.8" y="5" width="16.4" height="14" rx="2.4"/><circle cx="8.9" cy="10.2" r="1.6"/><path d="m4.6 17.2 4.6-4.3 3.4 3.1 3-2.7 3.8 3.6"/>',
    file: '<path d="M6 3.8h7.6L19 9.2v11a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1Z"/><path d="M13.3 3.9v5.4h5.5"/>',
    book: '<path d="M4 19.5V7.2a2 2 0 0 1 1.4-1.9l6-1.8 6 1.8A2 2 0 0 1 20 7.2v12.3"/><path d="M4 19.5h16M8.5 19.5v-4.2M12 19.5v-6.4M15.5 19.5v-3.1"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3.2v3.4M16 3.2v3.4M3.6 10.4h16.8"/>',
    cap: '<path d="M12 4.6 3.4 8.6 12 12.6l8.6-4L12 4.6Z"/><path d="M7 10.6v4.2c0 1.4 2.2 2.4 5 2.4s5-1 5-2.4v-4.2"/>',
    target: '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="4.4"/><circle cx="12" cy="12" r="1"/>',
    flame: '<path d="M12 3.4c1.2 3.1-.6 4.6-1.9 6.1-1.1 1.3-1.7 2.5-1 4.1.6 1.4 2 2.1 3.4 1.9 2-.3 3.1-2 3.1-4.2 1.7 1.5 2.6 3.4 2.6 5.3 0 3.3-2.8 5.9-6.2 5.9S6 19.6 6 16.3c0-4 2.3-6.4 4.2-8.6C11.4 6.7 12 5.1 12 3.4Z"/>',
    medal: '<circle cx="12" cy="9.6" r="4.6"/><path d="M9.4 13.6 7.8 20.2l4.2-2 4.2 2-1.6-6.6"/>',
    trophy: '<path d="M7 4h10v4.5a5 5 0 0 1-10 0V4Z"/><path d="M7 5.5H4.6v1.2a3.2 3.2 0 0 0 2.6 3.1M17 5.5h2.4v1.2a3.2 3.2 0 0 1-2.6 3.1M12 13.5V17M8.5 20h7"/>',
    door: '<path d="M6 20V5.4a1.6 1.6 0 0 1 1.6-1.6h8.8A1.6 1.6 0 0 1 18 5.4V20"/><path d="M4.4 20h15.2M14.8 12.2h.1"/>',
    bolt: '<path d="m13.4 3.2-8 11h5.2l-1.2 6.6 8-11h-5.2l1.2-6.6Z"/>',
    arrowDown: '<path d="M12 5v13M6.8 12.8 12 18l5.2-5.2"/>',
    chevronDown: '<path d="m6.5 9.6 5.5 5.5 5.5-5.5"/>',
    search: '<circle cx="11" cy="11" r="6.4"/><path d="M15.8 15.8 21 21"/>',
    users: '<circle cx="9" cy="8.4" r="3.4"/><path d="M3.6 19.4c.5-3.2 2.8-5 5.4-5s4.9 1.8 5.4 5"/><path d="M15.4 5.6a3.2 3.2 0 0 1 0 6M17.6 19.4c-.2-1.6-.7-2.9-1.5-3.9 2 .2 3.5 1.9 3.9 3.9"/>',
    at: '<circle cx="12" cy="12" r="3.4"/><path d="M15.4 8.6v4.2a2.6 2.6 0 0 0 5.2 0V12a8.6 8.6 0 1 0-3.4 6.9"/>',
    send: '<path d="M4.4 11.6 19.6 5l-4.6 14.6-3.4-5.4-7.2-2.6Z"/>',
    attach: '<path d="M17.4 10.4 11 16.8a3.2 3.2 0 0 1-4.5-4.5l7-7a2.4 2.4 0 0 1 3.4 3.4l-7 7a1.2 1.2 0 0 1-1.7-1.7l6.4-6.4"/>',
    smile: '<circle cx="12" cy="12" r="8.4"/><path d="M8.8 14.2c.8 1.1 1.9 1.7 3.2 1.7s2.4-.6 3.2-1.7"/><circle cx="9.3" cy="9.6" r=".9"/><circle cx="14.7" cy="9.6" r=".9"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    settings: '<path d="M4 7.4h6.2M16.2 7.4H20M4 16.6h3.8M13.8 16.6H20"/><circle cx="13.2" cy="7.4" r="2.6"/><circle cx="10.8" cy="16.6" r="2.6"/>',
    bell: '<path d="M12 3.6a5.4 5.4 0 0 0-5.4 5.4c0 4-1.6 5.6-1.6 5.6h14s-1.6-1.6-1.6-5.6A5.4 5.4 0 0 0 12 3.6Z"/><path d="M10.3 18.4a1.8 1.8 0 0 0 3.4 0"/>',
    info: '<circle cx="12" cy="12" r="8.4"/><path d="M12 11v5.4M12 7.9v.2"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M15 6.6V5.5A2.5 2.5 0 0 0 12.5 3h-7A2.5 2.5 0 0 0 3 5.5v7A2.5 2.5 0 0 0 5.5 15h1.1"/>',
    share: '<path d="M14 4h6v6"/><path d="M20 4l-9.4 9.4"/><path d="M18 14v5.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 19.5v-11A1.5 1.5 0 0 1 5.5 7H11"/>',
    edit: '<path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17v3Z"/><path d="m14.6 6.6 2.8 2.8"/>',
    trash: '<path d="M5 7h14M9.5 7V5.2h5V7M7 7l.8 12.2a1.5 1.5 0 0 0 1.5 1.3h5.4a1.5 1.5 0 0 0 1.5-1.3L17 7"/><path d="M10.5 11v6M13.5 11v6"/>',
    dot: '<circle cx="12" cy="12" r="4.6" fill="currentColor" stroke="none"/>'
  };
  function ico(n, s) {
    var d = ICO[n];
    if (!d) return '';
    s = s || 20;
    return '<svg class="ico" viewBox="0 0 24 24" width="' + s + '" height="' + s +
      '" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + d + '</svg>';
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
      madhab: 'hanafi',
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
  /* عتبات المستويات على السيرفر (tanwir_level) — الرقم اللي بيظهر لازم يطابق الترتيب */
  var LEVEL_FLOOR = [0, 100, 250, 500, 900, 1400, 2000, 2800, 3800, 5000];
  function levelFromPoints(p) {
    p = Math.max(0, p || 0);
    var l = 1;
    for (var i = 1; i < LEVEL_FLOOR.length; i++) if (p >= LEVEL_FLOOR[i]) l = i + 1;
    return l;
  }
  /* النقاط المعروضة: من السيرفر لو فيه حساب مسجّل، وإلا نقاط الزائر المحلية */
  function myPoints() { return (me && me.total != null) ? (Number(me.total) || 0) : (state.xp || 0); }
  function levelInfo() {
    if (me) {
      var pts = myPoints(), lv = levelFromPoints(pts);
      var lo = LEVEL_FLOOR[lv - 1], hi = (LEVEL_FLOOR[lv] != null ? LEVEL_FLOOR[lv] : LEVEL_FLOOR[LEVEL_FLOOR.length - 1]);
      return { level: lv, pct: hi > lo ? Math.max(0, Math.min(100, Math.round((pts - lo) / (hi - lo) * 100))) : 100, next: hi, points: pts };
    }
    var l = 1;
    while (state.xp >= xpFloor(l + 1) && l < 99) l++;
    var cur = xpFloor(l), next = xpFloor(l + 1);
    return { level: l, pct: next > cur ? Math.round((state.xp - cur) / (next - cur) * 100) : 100, next: next, points: state.xp || 0 };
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
    var owner = !!(me && isTeamAcct(me));
    var oc = $('#ownerChip'), sc = $('#streakChip'), lc = $('#levelChip');
    if (oc) {
      oc.hidden = !owner;
      if (owner) {
        var isOwn = !!(me && roleOf(me) === ROLES.OWNER);
        oc.textContent = isOwn ? 'المالك' : 'فريق المنصة';
        oc.title = isOwn ? 'أنت مالك الموقع' : 'أنت من فريق المنصة';
      }
    }
    if (sc) sc.hidden = owner;
    if (lc) lc.hidden = owner;
    if (owner) return;
    var s = state.streak || { count: 0 };
    var streakVal = s.last === todayStr() ? (s.count || 0) : (s.last === addDays(todayStr(), -1) ? (s.count || 0) : 0);
    $('#streakNum').textContent = streakVal;
    /* قارئ الشاشة كان بيقرا رقم لوحده من غير ما يقول ده إيه */
    $('#streakChip').setAttribute('aria-label', 'أيام متواصلة: ' + streakVal);
    var li = levelInfo();
    $('#levelNum').textContent = li.level;
    $('#levelChip').title = 'مستوى ' + li.level + ' · ' + (li.points || 0) + ' نقطة';
    $('#levelChip').setAttribute('aria-label', 'مستواك: ' + li.level + ' · ' + (li.points || 0) + ' نقطة');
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
      '<button class="btn sm ghost" type="button" data-act="askGo" data-v="about" style="float:inline-start;margin-bottom:6px">إيه هي تنوير؟</button>' +
      '<h1>ابدأ خطتك في دقيقة</h1>' +
      '<p>اكتب موادك وتاريخ امتحان كل مادة، وحدد ساعات المذاكرة في اليوم. بعد كده الخطة تتظبط لوحدها كل يوم، ولو تأخرت بتتوزع من جديد.</p>' +
      '<div class="branch-pick">' +
      '<button type="button" class="branch' + (state.branch === 'science' ? ' on' : '') + '" data-act="branch" data-b="science">' +
      '<b>علمي</b><span>رياضيات · فيزياء · كيمياء</span></button>' +
      '<button type="button" class="branch' + (state.branch === 'arts' ? ' on' : '') + '" data-act="branch" data-b="arts">' +
      '<b>أدبي</b><span>منطق · عروض · جغرافيا</span></button>' +
      '</div>' +
      '<div class="quick">' +
      quickSubjects().map(function (s) {
        return '<button class="qbtn' + (s.soon ? ' soon' : '') + '" type="button" data-act="quick" data-name="' + esc(s.name) + '"' +
          (s.soon ? ' disabled title="المحتوى جاي قريب"' : '') + '>+ ' + esc(s.name) + (s.soon ? ' <i>قريبًا</i>' : '') + '</button>';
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

  /* ===== المذهب: الفقه مش مربوط بالشعبة، ومذهب الطالب بيظهر الأول ===== */
  var MADHAB_SUBJ = { hanafi: 'الفقه الحنفي', shafii: 'الفقه الشافعي', maliki: 'الفقه المالكي', hanbali: 'الفقه الحنبلي' };
  var MADHAB_NAME = { hanafi: 'حنفي', shafii: 'شافعي', maliki: 'مالكي', hanbali: 'حنبلي' };
  function madhabKey() { var m = state.madhab; return MADHAB_SUBJ[m] ? m : 'hanafi'; }
  function madhabFirstBy(list, key) {
    var want = MADHAB_SUBJ[madhabKey()];
    var arr = (list || []).slice();
    for (var i = 0; i < arr.length; i++) {
      if (String(key ? key(arr[i]) : arr[i] || '').trim() === want) {
        if (i > 0) { var it = arr.splice(i, 1)[0]; arr.unshift(it); }
        break;
      }
    }
    return arr;
  }
  function madhabFirst(list) { return madhabFirstBy(list, null); }
  /* الطالب يدرس فقه مذهبه بس — باقي المذاهب متخفى */
  var FIQH_SUBJECTS = ['الفقه الحنفي', 'الفقه الشافعي', 'الفقه المالكي', 'الفقه الحنبلي'];
  function madhabAllowed(name) {
    if (!MADHAB_SUBJ[state.madhab]) return true;   /* المذهب لسه مش معروف → منخبيش حاجة */
    var s = String(name || '').trim();
    if (FIQH_SUBJECTS.indexOf(s) < 0) return true;
    return s === MADHAB_SUBJ[state.madhab];
  }
  /* أسماء بديلة: اسم المادة في البنك ≠ اسمها في خطة الأزهر */
  var SUBJ_ALIAS_PLAN = { 'اللغة الفرنسية': 'اللغة الأجنبية الثانية' };
  /* المادة لازم تكون في خريطة منهج الطالب — أي مادة بره الخطة بتتشال من كل حاجة */
  function inCurriculum(name) {
    var map = window.__branchMap || {};
    if (!Object.keys(map).length) return true;   /* الخريطة لسه ما وصلتش → منمنعش حاجة */
    var s = String(name || '').trim();
    if (!s) return false;
    if (map[s]) return true;
    var alias = SUBJ_ALIAS_PLAN[s];
    if (alias && map[alias]) return true;
    if (s.indexOf(' — ') >= 0) {
      var parts = s.split(' — ');
      var tail = parts.pop().trim();
      var base = parts.join(' — ').trim();
      /* لاحقة الشعبة مسموحة، أي لاحقة تانية (زي «المستوى الرفيع») = مادة بره الخطة */
      if (tail === 'علمي' || tail === 'أدبي') return !!map[base] || !!(SUBJ_ALIAS_PLAN[base] && map[SUBJ_ALIAS_PLAN[base]]);
      return false;
    }
    return false;
  }
  function contentAllowed(name) { return inCurriculum(name) && branchAllowed(name) && madhabAllowed(name); }


  function quickSubjects() {
    /* كل مواد الفرع من خريطة المواد، واللي لسه ملهاش محتوى بيظهر «قريبًا» */
    var map = window.__branchMap || {};
    var has = {};
    allQuestions().forEach(function (q) { if (!q.seed && q.s) has[normAr(q.s)] = 1; });
    ((window.__content && window.__content.materials) || []).forEach(function (m) { if (m && m.subject) has[normAr(m.subject)] = 1; });
    var ready = [], soon = [];
    Object.keys(map).forEach(function (n) {
      if (!branchAllowed(n) || isHiddenSubject(n) || !madhabAllowed(n)) return;
      (has[normAr(n)] ? ready : soon).push({ name: n, soon: !has[normAr(n)] });
    });
    var all = ready.concat(soon);
    if (!all.length) {
      allQuestions().forEach(function (q) {
        if (!q.seed && branchAllowed(q.s) && !isHiddenSubject(q.s)) all.push({ name: q.s, soon: false });
      });
    }
    return madhabFirstBy(all, function (x) { return x.name; }).slice(0, 30);
  }

  /* ===== حقل تاريخ عربي: يوم / شهر / سنة ===== */
  var AR_MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  function dateField(opts) {
    var value = String(opts.value || '');
    var parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    var y0 = parts ? parseInt(parts[1], 10) : 0, m0 = parts ? parseInt(parts[2], 10) : 0, d0 = parts ? parseInt(parts[3], 10) : 0;
    var now = new Date();
    var yearStart = now.getFullYear(), years = [];
    for (var i = 0; i < 5; i++) years.push(yearStart + i);
    if (y0 && years.indexOf(y0) < 0) years.push(y0);
    years.sort();
    var hidden = '<input type="hidden"' + (opts.id ? ' id="' + opts.id + '"' : '') + (opts.attr ? ' ' + opts.attr + '="' + esc(opts.attrValue) + '"' : '') + ' value="' + esc(value) + '">';
    return '<div class="dfield ardate">' + hidden +
      '<span class="dpick">' +
      '<input type="date" class="date-one" value="' + esc(value) + '" min="2026-01-01" max="2032-12-31" aria-label="تاريخ الامتحان">' +
      '<span class="dpick-txt">' + (value ? arDate(value) : 'اختار التاريخ') + '</span>' +
      '</span>' +
      '<span class="decho" aria-hidden="true"></span></div>';
  }

  function bindDateFields() {
    if (window.__dateBound) return;
    window.__dateBound = true;
    document.addEventListener('change', function (e) {
      var one = e.target;
      if (one && one.classList && one.classList.contains('date-one')) {
        var w = one.closest('.ardate');
        var h = w && w.querySelector('input[type="hidden"]');
        if (!h) return;
        h.value = /^\d{4}-\d{2}-\d{2}$/.test(one.value) ? one.value : '';
        var pt = w.querySelector('.dpick-txt');
        if (pt) pt.textContent = h.value ? arDate(h.value) : 'اختار التاريخ';
        var ec = w.querySelector('.decho');
        if (ec) ec.textContent = '';
        h.dispatchEvent(new Event('change', { bubbles: true }));
        return;
      }
      var sel = e.target;
      if (!sel || !sel.classList || !sel.classList.contains('dpart')) return;
      var wrap = sel.closest('.ardate');
      if (!wrap) return;
      var hidden = wrap.querySelector('input[type="hidden"]');
      if (!hidden) return;
      var d = wrap.querySelector('[data-part="d"]').value;
      var m = wrap.querySelector('[data-part="m"]').value;
      var y = wrap.querySelector('[data-part="y"]').value;
      if (d && m && y) {
        var dim = new Date(parseInt(y, 10), parseInt(m, 10), 0).getDate();
        if (parseInt(d, 10) > dim) { d = String(dim); wrap.querySelector('[data-part="d"]').value = String(dim); }
        hidden.value = y + '-' + ('0' + m).slice(-2) + '-' + ('0' + d).slice(-2);
      } else {
        hidden.value = '';
      }
      var echo = wrap.querySelector('.decho');
      if (echo) echo.textContent = hidden.value ? arDate(hidden.value) : 'يوم / شهر / سنة';
      hidden.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

  function draftRowsHTML() {
    return draft.map(function (r) {
      return '<div class="srow" data-row="' + r.id + '">' +
        '<input type="text" autocomplete="off" placeholder="اسم المادة" value="' + esc(r.name) + '" data-draft-name="' + r.id + '">' +
        dateField({ value: r.exam, attr: 'data-draft-date', attrValue: r.id }) +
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
        var ses = (window.TanwirDB && TanwirDB.session) || null;
        if (me && ses && ses.token) {
          db().planMe(ses.token).then(function (pm) {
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
        '<input type="text" autocomplete="off" value="' + esc(s.name) + '" data-edit-name="' + s.id + '" aria-label="اسم المادة" placeholder="اسم المادة">' +
        dateField({ value: s.exam || '', attr: 'data-edit-date', attrValue: s.id }) +
        '<button class="del" type="button" data-act="delSubject" data-id="' + s.id + '" aria-label="حذف المادة">' +
        '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg></button>' +
        '</div>';
    }).join('');
    return '<details class="card settings" id="setBox"><summary>إعدادات الخطة</summary><div class="settings-body">' +
      '<div class="field"><label for="nameInput">اسمك في الترتيب (اختياري)</label>' +
      '<input type="text" id="nameInput" autocomplete="name" value="' + esc(state.name || '') + '" placeholder="اكتب اسمك زي ما تحب يظهر" maxlength="28">' +
      '<p class="tiny">بيظهر في صفحة الترتيب بس، ومش بيتبعت لأي حد.</p></div>' +
      '<div class="field"><span class="label">ساعات المذاكرة في اليوم</span>' +
      hoursStepper('set') +
      '<p class="tiny">من نص ساعة لـ١٢ ساعة، بخطوات نص ساعة. كل ما تزوّد الساعات، الجلسات بتطول.</p></div>' +
      '<div class="field"><span class="label">موادك وامتحاناتك</span>' + (rows || '<p class="tiny">مفيش مواد.</p>') + '</div>' +
      '<form class="srow" id="addSubjForm">' +
      '<input type="text" autocomplete="off" id="newSubjName" placeholder="مثال: الكيمياء" aria-label="مادة جديدة">' +
      dateField({ id: 'newSubjDate', value: '' }) +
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
  /* ===== قفل الألعاب: المالك يقدر يقفل قسم الألعاب وقت الامتحانات ===== */
  function gamesLocked() {
    if (isStaff(me)) return false;   /* المالك والمشرف بيلعبوا عادي */
    return !!(window.__games && window.__games.value === 'locked');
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
      '<span><a href="#" data-act="introOpen">إزاي تستخدم المنصة</a> · <a href="#" data-act="rules">قواعد المنصة</a> · <a href="#" data-act="goRatings">التقييمات</a> · <a href="#" data-act="about">عن المنصة</a> · تم تطوير بواسطة <a href="https://ahmedhassanhamed.github.io/AhmedHassanHamed/" target="_blank" rel="noopener">Ahmed Hassan</a></span></div>';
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
    bindDateFields();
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
    var remote = remoteQuestions();
    /* عيّنة البنك التوضيحية بتظهر بس لو مفيش محتوى حقيقي على السيرفر */
    var out = remote.length ? [] : BANK.map(function (q, i) { return { id: 'b' + i, s: q.s, c: q.c, q: q.q, o: q.o, a: q.a, w: q.w, seed: true }; });
    out = out.concat(state.custom.map(function (q) { return { id: q.id, s: q.s, c: q.c, q: q.q, o: q.o, a: q.a, w: q.w }; })
      .filter(function (q) { return contentAllowed(q.s); }));
    return out.concat(remote);
  }
  /* مادة السؤال ممكن تكون مربوطة بشعبة: «النحو — أدبي». طالب العلمي مش لازم يشوف أسئلة الأدبي */
  function branchAllowed(name) {
    var br = state.branch;
    if (!br) return true;
    var s = String(name || '').trim();
    var map = window.__branchMap || {};
    var b = map[s];
    if (b == null && SUBJ_ALIAS_PLAN[s]) b = map[SUBJ_ALIAS_PLAN[s]];
    if (b === 'both') return true;
    if (b === 'science' || b === 'arts') return b === br;
    /* احتياطي: لو الاسم نفسه فيه الشعبة */
    if (s.indexOf(' — ') >= 0) {
      var tail = s.split(' — ').pop().trim();
      if (tail === 'علمي' || tail === 'أدبي') return (br === 'arts' ? 'أدبي' : 'علمي') === tail;
    }
    return true;
  }

  function loadBranchMap() {
    if (!window.TanwirDB || !window.TanwirDB.branchMap) return;
    window.TanwirDB.branchMap().then(function (m) {
      if (m && typeof m === 'object') {
        window.__branchMap = m;
        if (view === 'quiz' || view === 'stages' || view === 'materials' || view === 'plan') render();
      }
    }).catch(function () {});
  }
  function quizSubjects() {
    var all = allQuestions();
    var real = all.filter(function (q) { return !q.seed; });
    /* العيّنة التوضيحية تظهر بس لو مفيش محتوى حقيقي — عشان مفيش مواد مكررة */
    var out = real.length ? [] : SUBJECT_KEYS.map(function (k) { return { id: k.id, name: k.name, color: k.color }; });
    /* كل مادة ليها أسئلة (محلية أو من السيرفر) بتظهر ككارت، حتى لو مش في العيّنة */
    (real.length ? real : all).forEach(function (q) {
      if (!contentAllowed(q.s)) return;
      if (!out.some(function (o) { return o.id === q.s; })) {
        out.push({ id: q.s, name: q.sn || q.s, color: COLORS[out.length % COLORS.length] });
      }
    });
    return madhabFirstBy(out.filter(function (s) { return contentAllowed(s.name); }), function (s) { return s.name; });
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
      '<button type="button" data-act="toggleImp" aria-pressed="' + (impOnly ? 'true' : 'false') + '">' + ico('star', 15) + ' المهم بس</button>' +
      '</div>' +
      '<div class="seg diff-seg" style="margin-bottom:12px">' +
      [['all', 'كل المستويات'], ['سهل', 'سهل'], ['متوسط', 'متوسط'], ['صعب', 'صعب']].map(function (p) {
        return '<button type="button" data-act="diffFilter" data-d="' + p[0] + '" aria-pressed="' + (diffFilter === p[0] ? 'true' : 'false') + '">' + p[1] + '</button>';
      }).join('') +
      '</div>';
  }

  function impVisible() {
    return (importantCache.items || []).filter(function (r) {
      var s = String((r && (r.subject || r.s)) || '').trim();
      if (!s) return true;
      return branchAllowed(s) && !isHiddenSubject(s);
    });
  }
  function impCardHTML() {
    if (quiz || examRun || examRes) return '';
    if (importantCache.items === null && !importantCache.loading) loadImportant();
    var impN = impVisible().length;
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

  /* ===== خلط ترتيب الخيارات =====
     الترتيب الأصلي للخيارات في بنك الأسئلة مش عشوائي (٨٥٪ من الإجابات كانت أول خيار)،
     فبنعرض الخيارات بترتيب مختلف لكل محاولة. اللي بيتخزن في الإجابة هو رقم الخيار
     الأصلي، فالتصحيح والمراجعة زي ما هما. الترتيب ثابت جوه المحاولة (seed محفوظ)
     عشان الـreload مايغيّرهوش، وبيتغير في محاولة جديدة. */
  function hashStr(str) {
    var h = 2166136261, i;
    for (i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return h >>> 0;
  }
  function runSeed(run) {
    if (!run) return 'x';
    if (!run.seed) run.seed = String(Date.now()) + '-' + Math.random().toString(36).slice(2, 8);
    return run.seed;
  }
  function rng32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function optOrder(q, seed) {
    var n = (q && q.o && q.o.length) || 0, arr = [], i;
    for (i = 0; i < n; i++) arr.push(i);
    if (n < 2) return arr;
    var rand = rng32(hashStr(String(seed || '') + '|' + String((q && q.id) || q.q || '')));
    for (i = n - 1; i > 0; i--) {
      var k = Math.floor(rand() * (i + 1)), t = arr[i];
      arr[i] = arr[k]; arr[k] = t;
    }
    return arr;
  }
  var OPT_LETTERS = ['أ', 'ب', 'ج', 'د', 'هـ', 'و'];
  function examTrainable(e) { return (e.questions || []).every(function (q) { return !isGraded(q); }); }

  var examAsk = null;

  function askAboutExamQ() {
    if (!examRun) return;
    var e = examRun.exam, q = e.questions[examRun.i], a = examRun.answers[examRun.i];
    var L = ['مادة: ' + (e.subject || '')];
    L.push('السؤال: ' + (q.q || q.text || ''));
    if (isChoice(q)) L.push('الخيارات: ' + q.o.map(function (o, i) { return ['أ', 'ب', 'ج', 'د'][i] + ') ' + o; }).join(' | '));
    var answered = (a !== undefined && a !== null && a !== '');
    if (answered && isGraded(q)) L.push('الإجابة الصح: ' + ['أ', 'ب', 'ج', 'د'][q.a] + ') ' + q.o[q.a]);
    L.push(answered ? 'اشرح في ٣ سطور ليه الإجابة دي صح وليه الباقي غلط.' : 'اشرح السؤال ده في ٣ سطور من غير ما تقول الإجابة الصح.');
    examAsk = { loading: true, text: '' };
    render();
    var done = function (r) { examAsk = { loading: false, text: (r && r.text) || 'مش قادر أجاوب دلوقتي، جرّب تاني.' }; render(); };
    if (window.TanwirDB && window.TanwirDB.ai) {
      window.TanwirDB.ai(L.join('\n'), asstContext(), { branch: state.branch || 'science', madhab: madhabKey() })
        .then(function (r) { done(r && r.ok && r.text ? { text: r.text } : null); });
    } else done(null);
  }

  function examRunHTML() {
    var e = examRun.exam, q = e.questions[examRun.i], ans = examRun.answers[examRun.i];
    var pct = Math.round((examRun.i + 1) / e.questions.length * 100);
    return '<section class="card qcard">' +
      '<div class="qtop"><span class="qmeta">' + esc(e.subject) + ' · ' + esc(e.year) + '</span>' +
      '<span class="qmeta" id="examTimer">' + fmtClock(examRun.endsAt - Date.now()) + '</span></div>' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="qtop" style="margin-top:8px"><span class="qmeta">سؤال ' + (examRun.i + 1) + ' من ' + e.questions.length + '</span>' +
      '<span class="qmeta">' + (e.marks ? 'الدرجة ' + e.marks : '') + '</span></div>' +
      '<p class="qtext" dir="auto">' + esc(q.q || q.text) + '</p>' +
      (pageLabel(q.page) ? '<p class="tiny qpage">' + esc(pageLabel(q.page)) + '</p>' : '') +
      (isChoice(q)
        ? '<div class="opts">' + optOrder(q, runSeed(examRun)).map(function (oi, pos) {
            return '<button class="opt" type="button" data-act="examPick" data-i="' + oi + '" aria-pressed="' + (ans === oi) + '">' +
              '<span class="k">' + OPT_LETTERS[pos] + '</span><span dir="auto">' + esc(q.o[oi]) + '</span></button>';
          }).join('') + '</div>'
        : '<div class="field"><label for="examEssay">إجابتك</label>' +
          '<textarea id="examEssay" rows="6" placeholder="اكتب إجابتك هنا…">' + esc(typeof ans === 'string' ? ans : '') + '</textarea>' +
          '<p class="tiny">' + (isGraded(q) ? '' : 'السؤال ده مقالي ومفيش إجابة نموذجية منشورة، فهيتسلم من غير تصحيح آلي.') + '</p></div>') +
      '<div class="row" style="margin-top:10px"><button class="btn ghost sm" type="button" data-act="askAboutQ">اسأل نورو عن السؤال ده</button></div>' +
      (examAsk ? '<div class="note"><div><b>نورو</b><span>' + (examAsk.loading ? 'بيفكر…' : esc(examAsk.text)) + '</span></div></div>' : '') +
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
      html += '<div class="card"><p class="tiny" style="margin-bottom:6px">' + (!isGraded(q) ? '— مش متصحح' : (ok ? ico('check', 14) + ' صح' : ico('x', 14) + ' غلط')) + ' · سؤال ' + (i + 1) + '</p>' +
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
    attemptLast = '';
    (function () {
      var _er = examRun, _id = String(e.id);
      if (!window.TanwirDB || !me) return;
      window.TanwirDB.attemptGet('exam', _id).then(function (a) {
        if (!a || a.offline || a.error || !a.payload || typeof a.payload !== 'object') return;
        var pl = a.payload;
        if (!pl.endsAt || pl.endsAt <= Date.now()) { clearAttempt('exam', _id); return; }
        if (Array.isArray(pl.answers) && pl.answers.length === _er.answers.length) _er.answers = pl.answers;
        if (typeof pl.i === 'number' && pl.i >= 0 && pl.i < _er.exam.questions.length) _er.i = pl.i;
        if (pl.seed) _er.seed = pl.seed;
        _er.endsAt = pl.endsAt;
        toast('رجعتك لنفس السؤال — الوقت المتبقي زي ما هو');
        render();
      });
    })();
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
      var eItems = e.questions.map(function (q, i) { return { id: q.id, a: examRun.answers[i] }; });
      window.TanwirDB.submit(e.subject, 'امتحان ' + e.year, graded, correct, eItems).then(function () {});
    }
    clearAttempt('exam', String(e.id));
    examRun = null;
    if (auto) toast('خلص الوقت — اتسلّم الامتحان');
    render();
  }

  /* ============ الألعاب ============ */
  var game = { mode: null, sid: '', list: [], i: 0, score: 0, streak: 0, best: 0, correct: 0, endsAt: 0, timer: null, done: false, left: 60 };

  function gameBestKey(m) { return 'tanwir.best.' + m + '.' + ((me && me.username) || 'guest'); }
  function gameBestGet(m) { try { return Number(localStorage.getItem(gameBestKey(m)) || 0); } catch (e) { return 0; } }
  function gameBestSet(m, v) { try { localStorage.setItem(gameBestKey(m), String(v)); } catch (e) {} }

  function gamePool(sid) {
    var all = [];
    quizSubjects().forEach(function (sub) {
      if (sid && sub.id !== sid) return;
      (qsBySubject(sub.id) || []).forEach(function (q) {
        if (q && q.o && q.o.length >= 2 && q.w) all.push(q);
      });
    });
    for (var i = all.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = all[i]; all[i] = all[j]; all[j] = t; }
    return all;
  }

  /* نسخة صور الألعاب — بتتغيّر لما الصور تتحدّث (اسم جديد = رفع نضيف على GitHub) */
  var ART_V = 'v3';

  function gamesHTML() {
    if (game.mode === '60') return game60HTML();
    if (game.mode === 'tf') return tfHTML();
    if (game.mode === 'match') return matchHTML();
    if (game.mode === 'chapter' || game.mode === 'fill' || game.mode === 'chain') return runHTML(game.mode);
    if (game.mode === 'tower') return towerHTML();
    if (game.mode === 'scramble') return scrambleHTML();
    if (game.mode === 'duel') return duelHTML();
    var cards = [
      { id: '60', name: 'تحدي ٦٠ ثانية', desc: 'أسرع إجابات صح في دقيقة. النقاط بتتضاعف مع كل إجابة صح على التوالي.' },
      { id: 'tf', name: 'صح ولا غلط', desc: '١٠ جملة سريعة — احكم على الإجابة في ثانية. تمرين خفيف بين المراحل.' },
      { id: 'match', name: 'طابِق', desc: '٦ أسئلة وإجاباتها مبعترين — وصّل كل سؤال بإجابته الصح بأسرع وقت.' },
      { id: 'duel', name: 'تحدي ١ ضد ١', desc: 'اتحدى زميل في مادة، ٧ أسئلة بنفس الترتيب للاتنين، والنتيجة بتتحفظ.' },
      { id: 'tower', name: 'برج', desc: 'كل إجابة صح بتطلع دور، وغلط بتنزلك. أحسن حاجة قبل الامتحان.' },
      { id: 'fill', name: 'كمّل الفراغ', desc: 'جملة ناقصة، وانت تختار الكلمة اللي تكمّلها من بين أربع.' },
      { id: 'scramble', name: 'حروف مبعثرة', desc: 'حروف مبعترة — رتّبها وطلّع المصطلح الصح.' },
      { id: 'chain', name: 'سلسلة', desc: '٥ أسئلة ورا بعض، كل واحد أصعب من اللي قبله.' },
      { id: 'chapter', name: 'تحدي الباب', desc: '٥ أسئلة من باب واحد بس — تركيز قبل الامتحان.' }
    ];
    var html = '<section class="block" style="margin-top:6px"><div class="block-head"><h2>ألعاب المذاكرة</h2>' +
      '<span class="muted">' + (me ? esc(me.display || 'طالب') : 'زائر') + '</span></div>';
    if (gamesLocked()) {
      return html + '<div class="card games-lock"><div class="gl-ico">' + ico('lock', 30) + '</div>' +
        '<b>الألعاب مقفولة مؤقتًا</b>' +
        '<p class="tiny">قفلنا الألعاب شوية عشان الوقت يروح للمذاكرة. أول ما تتفتح هتلاقيها هنا تاني — لحد ساعتها كمّل خطتك أو حل امتحان.</p>' +
        '<div class="row" style="gap:8px;margin-top:10px">' +
        '<button class="btn primary sm" type="button" data-act="askGo" data-v="plan">افتح الخطة</button>' +
        '<button class="btn ghost sm" type="button" data-act="askGo" data-v="quiz">امتحان</button>' +
        '</div></div>' + footerHTML() + '</section>';
    }
    var PRIMARY = ['60', 'duel', 'tower', 'chapter'];
    var acts = { '60': 'game60', tf: 'gameTf', match: 'gameMatch', chapter: 'gameChapter', fill: 'gameFill', chain: 'gameChain', tower: 'gameTower', scramble: 'gameScramble', duel: 'gameDuel' };
    function cardHTML(c) {
      var best = c.soon ? 0 : gameBestGet(c.id);
      var startAct = acts[c.id] || 'game60';
      return '<div class="card game-card' + (c.soon ? ' soon' : '') + '">' +
        '<div class="gc-art"><img src="game-' + c.id + '-' + ART_V + '.webp" width="640" height="360" alt="" loading="lazy" decoding="async"></div>' +
        '<div class="gc-body">' +
        '<b>' + c.name + (c.soon ? ' <span class="badge">قريبًا</span>' : '') + '</b>' +
        '<p class="tiny">' + c.desc + '</p>' +
        '<div class="gc-foot">' +
        (c.soon ? '' : (best ? '<span class="gc-best">أفضل نتيجة: ' + best + '</span>' : '<span class="gc-best muted">لسه ما لعبتش</span>')) +
        (c.soon ? '' : '<button class="btn primary sm" type="button" data-act="' + startAct + '">العب</button>') +
        '</div></div></div>';
    }
    var mainCards = cards.filter(function (c) { return PRIMARY.indexOf(c.id) >= 0; });
    var moreCards = cards.filter(function (c) { return PRIMARY.indexOf(c.id) < 0; });
    html += '<div class="cards game-cards">' + mainCards.map(cardHTML).join('') + '</div>';
    if (moreCards.length) {
      html += '<details class="more-games"><summary>ألعاب تانية <span class="tiny muted">(' + moreCards.length + ')</span></summary>' +
        '<div class="cards game-cards" style="margin-top:10px">' + moreCards.map(cardHTML).join('') + '</div></details>';
    }
    if (game.mode === 'pick') {
      html += '<div class="card"><b>اختار المادة</b><div class="quick" style="margin-top:8px">' +
        '<button class="qbtn" type="button" data-act="game60go" data-s="">كل المواد</button>' +
        quizSubjects().map(function (sub) {
          return '<button class="qbtn" type="button" data-act="game60go" data-s="' + esc(sub.id) + '">' + esc(sub.name) + '</button>';
        }).join('') + '</div></div>';
    }
    return html + footerHTML() + '</section>';
  }

  /* ============ تحدي ١ ضد ١ ============ */
  var duel = { list: null, loading: false, err: '', id: null, d: null, i: 0, ans: [], sent: false, res: null, newOpen: false, opp: '', oppName: '', q: '', subj: '', people: null };
  function duelSearch() {
    var q = String(duel.q || '').trim();
    if (q.length < 2) { duel.people = []; render(); return; }
    duel.searching = true;
    db().peopleSearch(q).then(function (r) {
      duel.searching = false;
      duel.people = (!r || r.offline || r.error || !Array.isArray(r)) ? [] : r;
      if (view === 'games' && game.mode === 'duel' && !duel.id) render();
    }).catch(function () { duel.searching = false; });
  }
  function duelLoad() {
    if (!db() || !db().duelList || !me) { duel.err = 'لازم تسجل دخول عشان تتحدى'; duel.list = []; return; }
    if (duel.loading) return;
    duel.loading = true;
    db().duelList().then(function (r) {
      duel.loading = false;
      if (!r || r.offline || r.error) { duel.err = 'مش قادر أجيب التحديات دلوقتي'; duel.list = duel.list || []; }
      else { duel.err = ''; duel.list = Array.isArray(r) ? r : []; }
      if (view === 'games' && game.mode === 'duel') render();
    }).catch(function () { duel.loading = false; });
  }
  function duelStatusText(d) {
    if (d.status === 'done') return 'خلص — ' + (d.winner ? ('كسب ' + (d.winner === me.username ? 'انت' : d.winner)) : 'تعادل');
    if (d.status === 'expired') return 'انتهت مدة التحدي';
    if (d.status === 'active') return 'شغال — واحد خلّص والتاني لسه';
    return 'مستني القبول';
  }
  function duelHTML() {
    if (duel.id) return duelPlayHTML();
    if (duel.list === null) { duelLoad(); }
    var html = '<section class="block" style="margin-top:6px"><div class="block-head"><h2>تحدي ١ ضد ١</h2>' +
      '<span class="muted">٧ أسئلة</span></div>';
    if (duel.err) html += '<div class="note warn"><div><b>مشكلة</b><span>' + esc(duel.err) + '</span></div></div>';
    if (!me) {
      return html + '<div class="card"><b>محتاج حساب</b><p class="tiny">التحدي بيتبعت لاسم مستخدم — سجّل دخولك الأول.</p>' +
        '<button class="btn primary sm" type="button" data-act="goProfile">تسجيل الدخول</button></div>' +
        '<button class="btn sm ghost" type="button" data-act="gameBack">رجوع للألعاب</button>' + footerHTML() + '</section>';
    }
    var people = duel.people || [];
    html += '<div class="card"><b>اتحدى زميل</b>' +
      '<div class="field" style="margin-top:8px"><label for="duelQ">اسم الطالب</label>' +
      '<input type="text" id="duelQ" autocomplete="off" placeholder="اكتب جزء من اسمه" value="' + esc(duel.q) + '"></div>' +
      (duel.oppName ? '<p class="tiny" style="margin:2px 0 6px">هتتحدى: <b>' + esc(duel.oppName) + '</b> <button class="linkish" type="button" data-act="duelClearPerson">تغيير</button></p>' : '') +
      (people.length
        ? '<div class="quick" id="duelPeople" style="margin:6px 0;max-height:200px;overflow:auto;display:none">' + people.map(function (x) {
            return '<button class="qbtn pick-row" type="button" data-act="duelPickPerson" data-u="' + esc(x.id) + '" data-n="' + esc(x.name) + '">' + esc(x.name) + '</button>';
          }).join('') + '</div>'
        : '<p class="tiny">بجيب أسماء الطلبة…</p>') +
      '<div class="field"><label for="duelSubj">المادة (اختياري)</label><select id="duelSubj"><option value="">كل المواد</option>' +
      quizSubjects().map(function (x) { return '<option value="' + esc(x.name) + '"' + (duel.subj === x.name ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') +
      '</select></div>' +
      '<button class="btn primary sm" type="button" data-act="duelCreate">ابعت التحدي</button></div>';
    var list = duel.list || [];
    if (duel.loading && !list.length) html += '<div class="card"><p class="tiny">بجيب التحديات…</p></div>';
    else if (!list.length) html += '<div class="card"><p class="tiny" style="margin:0">مفيش تحديات لسه — ابعت أول واحد.</p></div>';
    else {
      html += '<div class="card admin-list"><div class="arow"><b>تحدياتك</b><small>آخر ١٤ يوم</small></div>' +
        list.map(function (d) {
          var otherName = d.mine ? d.opponent : d.challenger;
          var who = d.mine ? ('انت ضد ' + otherName) : (otherName + ' ضدك');
          var canPlay = (d.status === 'pending' || d.status === 'active');
          var btn = canPlay ? '<button class="btn sm primary" type="button" data-act="duelPlay" data-id="' + esc(d.id) + '">' + (d.status === 'pending' && !d.mine ? 'اقبل والعب' : 'العب') + '</button>' : '';
          return '<div class="wrow"><b>' + esc(who) + ' <span class="muted">' + esc(d.subject || 'كل المواد') + '</span></b>' +
            '<span class="tiny">' + esc(duelStatusText(d)) + (d.status === 'done' ? ' · ' + (d.ch_score != null ? d.ch_score : '-') + '–' + (d.op_score != null ? d.op_score : '-') : '') + '</span>' + btn + '</div>';
        }).join('') + '</div>';
    }
    html += '<button class="btn sm ghost" type="button" data-act="gameBack" style="margin-top:10px">رجوع للألعاب</button>';
    return html + footerHTML() + '</section>';
  }
  function duelPlayHTML() {
    var d = duel.d;
    if (!d) return '<section class="block"><div class="card"><p class="tiny">بجيب التحدي…</p></div></section>';
    if (duel.res) {
      return '<section class="block" style="margin-top:6px"><div class="block-head"><h2>نتيجة التحدي</h2></div>' +
        '<div class="card game-end"><b style="font-size:1.4rem">' + duel.res.score + ' من ٧</b>' +
        '<p class="tiny">' + (duel.res.status === 'done' ? 'النتيجة النهائية اتسجلت — شوف التحديات.' : 'نتيجتك اتسجلت. مستني الطرف التاني يخلّص.') + '</p>' +
        '<button class="btn primary sm" type="button" data-act="duelBack">تمام</button></div>' + footerHTML() + '</section>';
    }
    var qs = d.questions || [];
    if (!qs.length) return '<section class="block"><div class="card"><p class="tiny">التحدي ده مش متاح.</p></div></section>';
    var i = duel.i, q = qs[i], picked = duel.ans[i];
    var html = '<section class="block" style="margin-top:6px"><div class="block-head"><h2>تحدي ' + esc(d.mine ? d.opponent : d.challenger) + '</h2>' +
      '<span class="muted">' + (i + 1) + ' من ' + qs.length + '</span></div>' +
      '<div class="card q-card"><p class="q-text">' + esc(q.q) + '</p><div class="opts">' +
      (q.options || []).map(function (o, oi) {
        return '<button class="opt' + (picked === oi ? ' picked' : '') + '" type="button" data-act="duelPick" data-i="' + oi + '"' + (picked != null ? ' disabled' : '') + ' dir="auto">' + esc(o) + '</button>';
      }).join('') + '</div>' +
      (picked != null ? '<button class="btn primary sm" type="button" data-act="duelNext" style="margin-top:10px">' + (i + 1 >= qs.length ? 'سلّم الإجابات' : 'التالي') + '</button>' : '') +
      '</div><button class="btn sm ghost" type="button" data-act="duelBack">خروج</button></section>';
    return html + footerHTML();
  }
  function duelOpen(id) {
    duel.id = id; duel.d = null; duel.i = 0; duel.ans = []; duel.res = null;
    render();
    db().duelGet(id).then(function (r) {
      if (!r || r.offline || r.error) { toast('مش قادر أفتح التحدي'); duel.id = null; render(); return; }
      duel.d = r;
      duel.ans = (r.my_answers && r.my_answers.length ? r.my_answers.slice() : []);
      if (r.status === 'done') { duel.res = { score: (r.ch_score != null && r.mine) ? r.ch_score : (r.op_score != null && !r.mine ? r.op_score : 0), status: 'done' }; }
      render();
    });
  }
  function duelSubmit() {
    if (!duel.id || !duel.d) return;
    var answers = duel.ans.slice(0, 7);
    db().duelSubmit(duel.id, answers).then(function (r) {
      if (!r || r.offline || r.error) { toast('مش قادر أسجّل الإجابات'); return; }
      duel.res = { score: r.score, status: r.status };
      render();
    });
  }

  function tfHTML() {
    if (game.done) {
      var bst = gameBestGet('tf');
      var isB = game.correct >= bst && game.correct > 0;
      if (isB) { gameBestSet('tf', game.correct); bst = game.correct; }
      return '<section class="block" style="margin-top:6px"><div class="block-head"><h2>صح ولا غلط</h2></div>' +
        '<div class="card game-end"><b style="font-size:1.4rem">' + game.correct + ' من ' + game.list.length + '</b>' +
        '<p class="tiny">أفضل نتيجة ليك: ' + bst + '</p>' +
        (isB ? '<p class="tiny" style="color:var(--gold)">أحسن من كل مرة 🎉</p>' : '') +
        '<div style="display:flex;gap:8px;margin-top:10px">' +
        '<button class="btn primary sm" type="button" data-act="gameTf">العب تاني</button>' +
        '<button class="btn sm ghost" type="button" data-act="gameBack">رجوع للألعاب</button></div></div></section>' + footerHTML();
    }
    var it = game.list[game.i];
    if (!it) { game.done = true; return tfHTML(); }
    var pk = game.pick;
    return '<section class="block" style="margin-top:6px"><div class="block-head"><h2>صح ولا غلط</h2>' +
      '<span class="muted">' + (game.i + 1) + ' من ' + game.list.length + '</span></div>' +
      '<div class="card tf-card">' +
      '<p class="tf-stem">' + esc(it.q) + '</p>' +
      '<div class="tf-claim">' + esc(it.text) + '</div>' +
      (pk ? '<p class="tf-res ' + (pk.ok ? 'ok' : 'no') + '">' + (pk.ok ? ico('check', 16) + ' صح' : ico('x', 16) + ' غلط — الإجابة الصح: ' + (it.right ? 'الجملة دي صح' : 'الجملة دي مش صح')) + '</p>'
        : '<div class="tf-btns">' +
          '<button class="btn primary tf-b" type="button" data-act="gameTfPick" data-v="1">' + ico('check', 18) + ' صح</button>' +
          '<button class="btn ghost tf-b" type="button" data-act="gameTfPick" data-v="0">' + ico('x', 18) + ' غلط</button>' +
          '</div>') +
      '</div>' +
      '<button class="btn sm ghost" type="button" data-act="gameBack" style="margin-top:8px">إلغاء</button></section>' + footerHTML();
  }

  function tfStart() {
    var pool = gamePool('');
    if (pool.length < 4) { toast('الأسئلة في المنهج لسه قليلة للعبة دي'); return; }
    var list = pool.slice(0, 10).map(function (q) {
      var pi = Math.floor(Math.random() * q.o.length);
      return { q: q.q, text: q.o[pi], right: pi === q.a };
    });
    game = { mode: 'tf', sid: '', list: list, i: 0, score: 0, streak: 0, correct: 0, done: false, pick: null };
    render();
  }

  function tfAnswer(v) {
    if (game.done || game.pick || !game.list[game.i]) return;
    var it = game.list[game.i];
    var ok = (v === it.right);
    if (ok) { game.correct++; game.score += 2; }
    game.pick = { ok: ok, right: it.right };
    render();
    setTimeout(function () {
      if (game.mode !== 'tf' || !game.pick) return;
      game.pick = null;
      game.i++;
      if (game.i >= game.list.length) {
        game.done = true;
        var b = gameBestGet('tf');
        if (game.correct > b) gameBestSet('tf', game.correct);
      }
      render();
    }, 900);
  }


  /* ===== طابِق: ٦ أزواج سؤال ↔ إجابة صحيحة ===== */
  function matchStart() {
    var pool = gamePool('');
    var chosen = [], seen = {};
    pool.forEach(function (q) {
      if (chosen.length >= 6) return;
      var ans = q.o && q.o[q.a];
      if (!ans || seen[q.q] || String(ans).length > 70 || String(q.q).length > 90) return;
      seen[q.q] = 1;
      chosen.push({ q: q.q, a: ans });
    });
    if (chosen.length < 4) { toast('الأسئلة في المنهج لسه قليلة للعبة دي'); return; }
    var order = chosen.map(function (x, i) { return i; });
    for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = order[i]; order[i] = order[j]; order[j] = t; }
    game = { mode: 'match', pairs: chosen.map(function (x, i) { return { i: i, q: x.q, a: x.a, done: false }; }),
      order: order, selQ: null, selA: null, matched: 0, wrong: 0, startedAt: Date.now(), done: false, pick: null };
    render();
  }

  function matchHTML() {
    if (game.done) {
      var secs = Math.max(1, Math.round((Date.now() - game.startedAt) / 1000));
      var bst = gameBestGet('match');
      var isB = !bst || secs < bst;
      if (isB) { gameBestSet('match', secs); bst = secs; }
      return '<section class="block" style="margin-top:6px"><div class="block-head"><h2>طابِق</h2></div>' +
        '<div class="card game-end"><b style="font-size:1.4rem">' + secs + ' ثانية</b>' +
        '<p class="tiny">' + game.wrong + ' محاولة غلط</p>' +
        '<p class="tiny">أسرع وقت ليك: ' + bst + ' ثانية</p>' +
        (isB ? '<p class="tiny" style="color:var(--gold)">أسرع مرة 🎉</p>' : '') +
        '<div style="display:flex;gap:8px;margin-top:10px">' +
        '<button class="btn primary sm" type="button" data-act="gameMatch">العب تاني</button>' +
        '<button class="btn sm ghost" type="button" data-act="gameBack">رجوع للألعاب</button></div></div></section>' + footerHTML();
    }
    var qs = game.pairs.map(function (p) {
      return '<button class="mt-q' + (p.done ? ' done' : '') + (game.selQ === p.i ? ' sel' : '') + '" type="button" data-act="mtPickQ" data-i="' + p.i + '"' + (p.done ? ' disabled' : '') + ' dir="auto">' + esc(p.q) + '</button>';
    }).join('');
    var as = game.order.map(function (idx) {
      var p = game.pairs[idx];
      return '<button class="mt-a' + (p.done ? ' done' : '') + (game.selA === idx ? ' sel' : '') + '" type="button" data-act="mtPickA" data-i="' + idx + '"' + (p.done ? ' disabled' : '') + ' dir="auto">' + esc(p.a) + '</button>';
    }).join('');
    return '<section class="block" style="margin-top:6px"><div class="block-head"><h2>طابِق</h2>' +
      '<span class="muted">' + game.matched + ' من ' + game.pairs.length + '</span></div>' +
      '<p class="tiny">دوس على السؤال وبعده على إجابته الصح.</p>' +
      '<div class="mt-grid"><div class="mt-col">' + qs + '</div><div class="mt-col">' + as + '</div></div>' +
      (game.pick === 'no' ? '<p class="tf-res no">' + ico('x', 16) + ' مش دي — جرّب تاني</p>' : '') +
      '<button class="btn sm ghost" type="button" data-act="gameBack" style="margin-top:10px">إلغاء</button></section>' + footerHTML();
  }

  function mtPickQ(i) { if (game.mode !== 'match') return; game.selQ = i; game.pick = null; render(); }
  function mtPickA(i) {
    if (game.mode !== 'match') return;
    if (game.selQ == null) { game.selA = i; render(); return; }
    if (i === game.selQ) {
      game.pairs[i].done = true;
      game.matched++;
      game.selQ = null; game.selA = null; game.pick = null;
      if (game.matched >= game.pairs.length) game.done = true;
      render();
    } else {
      game.wrong++;
      game.selA = i;
      game.pick = 'no';
      render();
      setTimeout(function () { if (game.mode === 'match') { game.pick = null; game.selQ = null; game.selA = null; render(); } }, 700);
    }
  }

  /* ===== تحدي الباب + كمّل الفراغ: ٥ أسئلة من نفس الباب ===== */
  function chapterGroups() {
    var pool = gamePool('');
    var by = {};
    pool.forEach(function (q) {
      var k = String(q.s || '') + '|' + String(q.c || '');
      (by[k] = by[k] || []).push(q);
    });
    return Object.keys(by).filter(function (k) { return by[k].length >= 5; }).map(function (k) { return by[k]; });
  }

  function chapterStart() {
    var groups = chapterGroups();
    if (!groups.length) { toast('الأسئلة في المنهج لسه قليلة للعبة دي'); return; }
    var g = groups[Math.floor(Math.random() * groups.length)];
    var list = g.slice(0, 5);
    game = { mode: 'chapter', list: list, i: 0, correct: 0, done: false, pick: null, chName: (list[0] && list[0].c) || 'الباب' };
    render();
  }

  function fillStart() {
    var pool = gamePool('').filter(function (q) { return q.o && q.o[q.a] && String(q.o[q.a]).length <= 40; });
    if (pool.length < 5) { toast('الأسئلة في المنهج لسه قليلة للعبة دي'); return; }
    game = { mode: 'fill', list: pool.slice(0, 8), i: 0, correct: 0, done: false, pick: null };
    render();
  }

  function runEndHTML(title, modeKey) {
    var bst = gameBestGet(modeKey);
    var isB = game.correct >= bst && game.correct > 0;
    if (isB) { gameBestSet(modeKey, game.correct); bst = game.correct; }
    return '<section class="block" style="margin-top:6px"><div class="block-head"><h2>' + title + '</h2></div>' +
      '<div class="card game-end"><b style="font-size:1.4rem">' + game.correct + ' من ' + game.list.length + '</b>' +
      '<p class="tiny">أفضل نتيجة ليك: ' + bst + '</p>' +
      (isB ? '<p class="tiny" style="color:var(--gold)">أحسن من كل مرة 🎉</p>' : '') +
      '<div style="display:flex;gap:8px;margin-top:10px">' +
      '<button class="btn primary sm" type="button" data-act="' + (modeKey === 'chapter' ? 'gameChapter' : modeKey === 'chain' ? 'gameChain' : 'gameFill') + '">العب تاني</button>' +
      '<button class="btn sm ghost" type="button" data-act="gameBack">رجوع للألعاب</button></div></div></section>' + footerHTML();
  }

  /* ===== حروف مبعثرة ===== */
  function scrambleStart() {
    var pool = gamePool('').filter(function (q) {
      var w = String((q.o || [])[q.a] || '').trim();
      return w.length >= 3 && w.length <= 14 && w.indexOf(' ') < 0;
    });
    if (pool.length < 5) { toast('الأسئلة في المنهج لسه قليلة للعبة دي'); return; }
    game = { mode: 'scramble', list: pool.slice(0, 8), i: 0, correct: 0, done: false, cur: null, pick: null };
    scLoad();
    render();
  }
  function scLoad() {
    var q = game.list[game.i];
    if (!q) { game.cur = null; return; }
    var w = String(q.o[q.a]).trim();
    var letters = w.split('').map(function (ch, idx) { return { ch: ch, i: idx }; });
    for (var i = letters.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = letters[i]; letters[i] = letters[j]; letters[j] = t; }
    game.cur = { word: w, letters: letters, picked: [], q: q };
    game.pick = null;
  }
  function scrambleHTML() {
    if (game.done) {
      var b = gameBestGet('scramble');
      var isB = game.correct >= b && game.correct > 0;
      if (isB) { gameBestSet('scramble', game.correct); b = game.correct; }
      return '<section class="block" style="margin-top:6px"><div class="block-head"><h2>حروف مبعثرة</h2></div>' +
        '<div class="card game-end"><b style="font-size:1.4rem">' + game.correct + ' من ' + game.list.length + '</b>' +
        '<p class="tiny">أفضل نتيجة ليك: ' + b + '</p>' +
        (isB ? '<p class="tiny" style="color:var(--gold)">أحسن من كل مرة 🎉</p>' : '') +
        '<div style="display:flex;gap:8px;margin-top:10px">' +
        '<button class="btn primary sm" type="button" data-act="gameScramble">العب تاني</button>' +
        '<button class="btn sm ghost" type="button" data-act="gameBack">رجوع للألعاب</button></div></div></section>' + footerHTML();
    }
    var c = game.cur;
    if (!c) { game.done = true; return scrambleHTML(); }
    var built = c.picked.map(function (p) { return c.letters[p].ch; }).join('');
    var slots = '';
    for (var k = 0; k < c.word.length; k++) slots += '<i class="' + (built[k] ? 'on' : '') + '">' + esc(built[k] || '') + '</i>';
    var chips = c.letters.map(function (L, idx) {
      var used = c.picked.indexOf(idx) >= 0;
      return '<button class="sc-ch' + (used ? ' used' : '') + '" type="button" data-act="scLetter" data-i="' + idx + '"' + (used ? ' disabled' : '') + '>' + esc(L.ch) + '</button>';
    }).join('');
    return '<section class="block" style="margin-top:6px"><div class="block-head"><h2>حروف مبعثرة</h2>' +
      '<span class="muted">' + (game.i + 1) + ' من ' + game.list.length + '</span></div>' +
      '<div class="card"><p class="tiny">' + esc(c.q.q) + '</p>' +
      '<div class="sc-slots">' + slots + '</div>' +
      '<div class="sc-chips">' + chips + '</div>' +
      (game.pick ? '<p class="tf-res ' + (game.pick.ok ? 'ok' : 'no') + '">' +
        (game.pick.ok ? ico('check', 16) + ' صح' : ico('x', 16) + ' غلط — الصح: ' + esc(c.word)) + '</p>'
        : '<div style="display:flex;gap:8px;margin-top:10px"><button class="btn sm ghost" type="button" data-act="scClear">مسح</button>' +
          '<button class="btn sm ghost" type="button" data-act="scSkip">تخطي</button></div>') +
      '</div>' +
      '<button class="btn sm ghost" type="button" data-act="gameBack" style="margin-top:8px">إلغاء</button></section>' + footerHTML();
  }
  function scLetter(i) {
    var c = game.cur;
    if (!c || game.pick || c.picked.indexOf(i) >= 0) return;
    c.picked.push(i);
    var built = c.picked.map(function (p) { return c.letters[p].ch; }).join('');
    if (built.length >= c.word.length) {
      var ok = built === c.word;
      if (ok) game.correct++;
      game.pick = { ok: ok };
      render();
      setTimeout(function () {
        if (!game.pick) return;
        game.pick = null; game.i++;
        if (game.i >= game.list.length) { game.done = true; var b = gameBestGet('scramble'); if (game.correct > b) gameBestSet('scramble', game.correct); }
        else scLoad();
        render();
      }, 950);
      return;
    }
    render();
  }
  function scClear() { if (game.cur) { game.cur.picked = []; render(); } }
  function scSkip() { game.i++; if (game.i >= game.list.length) game.done = true; else scLoad(); render(); }

  function chainStart() {
    var pool = gamePool('');
    if (pool.length < 5) { toast('الأسئلة في المنهج لسه قليلة للعبة دي'); return; }
    /* ترتيب تصاعدي بصعوبة تقديرية: طول السؤال + طول الاختيارات */
    var sorted = pool.slice().sort(function (a, b) {
      var la = String(a.q).length + (a.o || []).join('').length / 4;
      var lb = String(b.q).length + (b.o || []).join('').length / 4;
      return la - lb;
    });
    var step = Math.max(1, Math.floor(sorted.length / 5));
    var list = [];
    for (var i = 0; i < 5 && i * step < sorted.length; i++) list.push(sorted[i * step]);
    game = { mode: 'chain', list: list, i: 0, correct: 0, done: false, pick: null };
    render();
  }

  function towerStart() {
    var pool = gamePool('');
    if (pool.length < 8) { toast('الأسئلة في المنهج لسه قليلة للعبة دي'); return; }
    game = { mode: 'tower', list: pool.slice(0, 12), i: 0, correct: 0, floors: 0, best: 0, done: false, pick: null };
    render();
  }

  function towerHTML() {
    if (game.done) {
      var bt = gameBestGet('tower');
      var isB = game.floors > bt;
      if (isB) { gameBestSet('tower', game.floors); bt = game.floors; }
      return '<section class="block" style="margin-top:6px"><div class="block-head"><h2>برج</h2></div>' +
        '<div class="card game-end"><b style="font-size:1.4rem">' + game.floors + ' دور</b>' +
        '<p class="tiny">' + game.correct + ' إجابة صح من ' + game.list.length + '</p>' +
        '<p class="tiny">أعلى برج ليك: ' + bt + ' دور</p>' +
        (isB ? '<p class="tiny" style="color:var(--gold)">أعلى برج 🎉</p>' : '') +
        '<div style="display:flex;gap:8px;margin-top:10px">' +
        '<button class="btn primary sm" type="button" data-act="gameTower">العب تاني</button>' +
        '<button class="btn sm ghost" type="button" data-act="gameBack">رجوع للألعاب</button></div></div></section>' + footerHTML();
    }
    var q = game.list[game.i];
    if (!q) { game.done = true; return towerHTML(); }
    var pk = game.pick;
    var floors = '';
    for (var f = 0; f < Math.max(1, game.floors); f++) floors += '<i style="--f:' + f + '"></i>';
    var opts = q.o.map(function (o, oi) {
      var cls = 'qbtn';
      if (pk) { if (oi === q.a) cls += ' ok'; else if (oi === pk.chosen) cls += ' no'; }
      return '<button class="' + cls + '" type="button" data-act="gameRunPick" data-i="' + oi + '"' + (pk ? ' disabled' : '') + ' dir="auto">' + esc(o) + '</button>';
    }).join('');
    return '<section class="block" style="margin-top:6px"><div class="block-head"><h2>برج</h2>' +
      '<span class="muted">' + game.floors + ' دور</span></div>' +
      '<div class="twr">' + floors + '<b>' + (game.floors ? '' : '—') + '</b></div>' +
      '<div class="card"><p class="qtext" dir="auto">' + esc(q.q) + '</p><div class="opts">' + opts + '</div>' +
      (pk ? '<p class="tf-res ' + (pk.ok ? 'ok' : 'no') + '">' + (pk.ok ? ico('check', 16) + ' طلعت دور' : ico('x', 16) + ' نزلت دور') + '</p>' : '') + '</div>' +
      '<button class="btn sm ghost" type="button" data-act="gameBack" style="margin-top:8px">إلغاء</button></section>' + footerHTML();
  }

  function runHTML(mode) {
    var isFill = mode === 'fill';
    var title = isFill ? 'كمّل الفراغ' : (mode === 'chain' ? 'سلسلة' : 'تحدي الباب');
    if (game.done) return runEndHTML(title, mode);
    var q = game.list[game.i];
    if (!q) { game.done = true; return runEndHTML(title, mode); }
    var pk = game.pick;
    var opts = q.o.map(function (o, oi) {
      var cls = 'qbtn';
      if (pk) {
        if (oi === q.a) cls += ' ok';
        else if (oi === pk.chosen) cls += ' no';
      }
      return '<button class="' + cls + (isFill ? ' fill-chip' : '') + '" type="button" data-act="gameRunPick" data-i="' + oi + '"' + (pk ? ' disabled' : '') + ' dir="auto">' + esc(o) + '</button>';
    }).join('');
    return '<section class="block" style="margin-top:6px"><div class="block-head"><h2>' + title + '</h2>' +
      '<span class="muted">' + (game.i + 1) + ' من ' + game.list.length + '</span></div>' +
      (!isFill && game.chName ? '<p class="tiny">' + esc(game.chName) + '</p>' : '') +
      '<div class="card ' + (isFill ? 'fill-card' : '') + '">' +
      '<p class="' + (isFill ? 'fill-line' : 'qtext') + '" dir="auto">' + esc(q.q) + (isFill ? ' <span class="fill-blank">______</span>' : '') + '</p>' +
      '<div class="' + (isFill ? 'fill-chips' : 'opts') + '">' + opts + '</div>' +
      (pk ? '<p class="tf-res ' + (pk.ok ? 'ok' : 'no') + '">' + (pk.ok ? ico('check', 16) + ' صح' : ico('x', 16) + ' غلط — الصح: ' + esc(q.o[q.a])) + '</p>' : '') +
      '</div>' +
      '<button class="btn sm ghost" type="button" data-act="gameBack" style="margin-top:8px">إلغاء</button></section>' + footerHTML();
  }

  function runPick(oi) {
    if (game.pick || game.done || !game.list[game.i]) return;
    var q = game.list[game.i];
    var ok = oi === q.a;
    if (ok) game.correct++;
    if (game.mode === 'tower') { game.floors = Math.max(0, (game.floors || 0) + (ok ? 1 : -1)); }
    game.pick = { chosen: oi, ok: ok };
    render();
    setTimeout(function () {
      if (!game.pick) return;
      game.pick = null;
      game.i++;
      if (game.i >= game.list.length) { game.done = true; }
      render();
    }, 950);
  }

  function game60HTML() {
    if (game.done) {
      var best = gameBestGet('60');
      var isBest = game.score >= best && game.score > 0;
      if (isBest) { gameBestSet('60', game.score); best = game.score; }
      return '<section class="block" style="margin-top:6px"><div class="block-head"><h2>تحدي ٦٠ ثانية</h2></div>' +
        '<div class="card game-end"><b style="font-size:1.4rem">' + game.score + ' نقطة</b>' +
        '<p>' + game.correct + ' إجابة صح</p>' +
        '<p class="tiny">أفضل نتيجة ليك: ' + best + '</p>' +
        (isBest ? '<p class="tiny" style="color:var(--gold)">رقم قياسي جديد 🎉</p>' : '') +
        '<div style="display:flex;gap:8px;margin-top:10px">' +
        '<button class="btn primary sm" type="button" data-act="game60">العب تاني</button>' +
        '<button class="btn sm ghost" type="button" data-act="gameBack">رجوع للألعاب</button></div></div></section>' + footerHTML();
    }
    var q = game.list[game.i];
    if (!q) { game.done = true; return game60HTML(); }
    var left = Math.max(0, Math.ceil((game.endsAt - Date.now()) / 1000));
    return '<section class="block" style="margin-top:6px"><div class="block-head"><h2>تحدي ٦٠ ثانية</h2>' +
      '<span class="muted" id="g60t">' + left + 'ث</span></div>' +
      '<div class="card g60"><div class="g60-top"><span class="g60-score">' + game.score + '</span>' +
      '<span class="g60-streak">' + (game.streak > 1 ? '🔥 ' + game.streak + ' على التوالي' : '') + '</span></div>' +
      '<p class="g60-q">' + esc(q.q) + '</p>' +
      '<div class="g60-opts">' + q.o.map(function (o, idx) {
        return '<button class="g60-opt" type="button" data-act="gameAns" data-i="' + idx + '">' + esc(o) + '</button>';
      }).join('') + '</div></div>' +
      '<button class="btn sm ghost" type="button" data-act="gameBack" style="margin-top:8px">إلغاء</button></section>' + footerHTML();
  }

  function game60Start(sid) {
    var pool = gamePool(sid || '');
    if (!pool.length) { toast(sid ? 'الأسئلة في المادة دي لسه قليلة' : 'مفيش أسئلة كفاية لسه'); return; }
    game = { mode: '60', sid: sid || '', list: pool.slice(0, 60), i: 0, score: 0, streak: 0, best: 0,
      correct: 0, endsAt: Date.now() + 60000, timer: null, done: false, left: 60 };
    render();
    if (game.timer) clearInterval(game.timer);
    game.timer = setInterval(function () {
      var el = document.getElementById('g60t');
      var l = Math.max(0, Math.ceil((game.endsAt - Date.now()) / 1000));
      if (el) el.textContent = l + 'ث';
      if (l <= 0) { clearInterval(game.timer); game.timer = null; game.done = true; render(); }
    }, 500);
  }

  function game60Answer(idx) {
    if (game.done || !game.list[game.i]) return;
    var q = game.list[game.i];
    if (idx === q.a) {
      game.correct++;
      game.streak++;
      game.score += 10 + Math.min(20, (game.streak - 1) * 5);
    } else {
      game.streak = 0;
    }
    game.i++;
    if (game.i >= game.list.length) { game.done = true; if (game.timer) { clearInterval(game.timer); game.timer = null; } }
    render();
  }

  function game60Stop() {
    if (game.timer) { clearInterval(game.timer); game.timer = null; }
    game = { mode: null, sid: '', list: [], i: 0, score: 0, streak: 0, best: 0, correct: 0, endsAt: 0, timer: null, done: false, left: 60 };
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
      '<div><b>بنك الأسئلة بيتحدّث من المنهج</b><span>الأسئلة اللي هنا من كتب المقرر الرسمية ومن فهرس المنهج. تقدر تضيف أسئلتك من تحت، وبتتحفظ على جهازك.</span></div></div>';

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
        return '<button class="chbtn" type="button" data-act="startQuiz" data-sid="' + s.id + '" data-ch="' + esc(c.name) + '">' + esc(c.name) + ' <span>' + c.count + '</span>' + (c.imp ? ' <span class="chimp">' + ico('star', 12) + c.imp + '</span>' : '') + '</button>';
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
      '<input type="text" autocomplete="off" id="qSubj" list="subjList" placeholder="مثال: كيمياء" required>' +
      '<datalist id="subjList">' + subs.map(function (s) { return '<option value="' + esc(s.name) + '">'; }).join('') + '</datalist></div>' +
      '<div class="field"><label for="qChap">الفصل / الوحدة</label><input type="text" autocomplete="off" id="qChap" list="chapList" placeholder="مثال: الباب الأول" required></div></div>' + chapterDatalist() +
      '<div class="field"><label for="qText">نص السؤال</label><textarea id="qText" rows="2" placeholder="اكتب السؤال زي ما هو في الكتاب" required></textarea></div>' +
      '<div class="grid2"><div class="field"><label for="o1">الاختيار 1</label><input type="text" autocomplete="off" id="o1" placeholder="نص الاختيار الأول" required></div>' +
      '<div class="field"><label for="o2">الاختيار 2</label><input type="text" autocomplete="off" id="o2" placeholder="نص الاختيار التاني" required></div>' +
      '<div class="field"><label for="o3">الاختيار 3</label><input type="text" autocomplete="off" id="o3" placeholder="نص الاختيار التالت" required></div>' +
      '<div class="field"><label for="o4">الاختيار 4</label><input type="text" autocomplete="off" id="o4" placeholder="نص الاختيار الرابع" required></div></div>' +
      '<div class="field"><label for="qCorrect">الإجابة الصحيحة</label><select id="qCorrect"><option value="0">الاختيار 1</option><option value="1">الاختيار 2</option><option value="2">الاختيار 3</option><option value="3">الاختيار 4</option></select></div>' +
      '<div class="field"><label for="qWhy">شرح قصير (اختياري)</label><input type="text" autocomplete="off" id="qWhy" placeholder="ليه دي الإجابة الصح؟"></div>' +
      '<div class="row"><button class="btn primary" type="submit">احفظ السؤال</button></div>' +
      '</form></details>' + bulkHTML('local');
  }

  function quizRunHTML() {
    var q = quiz.list[quiz.i] || {};
    q.o = q.o || [];
    var ans = quiz.answers[quiz.i];
    var sub = quizSubjects().filter(function (s) { return s.id === quiz.sid; })[0] || { name: '', color: COLORS[0] };
    var pct = Math.round((quiz.i + 1) / quiz.list.length * 100);
    return '<section class="card qcard">' +
      '<div class="qtop"><span class="qmeta">' + esc(sub.name) + ' · ' + esc(q.c) + '</span>' +
      '<span class="qmeta">' + diffChip(q) + (isImp(q) ? ' <b class="imp-badge">' + ico('star', 13) + ' مهم</b>' : '') + ' · سؤال ' + (quiz.i + 1) + ' من ' + quiz.list.length + '</span></div>' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
      '<p class="qtext" dir="auto">' + esc(q.q) + '</p>' +
      '<div class="opts">' + optOrder(q, runSeed(quiz)).map(function (oi, pos) {
        return '<button class="opt" type="button" data-act="pickOpt" data-i="' + oi + '" aria-pressed="' + (ans === oi) + '" dir="auto">' +
          '<span class="k">' + OPT_LETTERS[pos] + '</span><span>' + esc(q.o[oi]) + '</span></button>';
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
      if (!q.o || !q.o.length) return false; /* الأسئلة المقالية بتتحل في المراحل، مش في الاختيار من متعدد */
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
      out += '<span class="star' + (i <= full ? ' on' : '') + '"' + (size ? ' style="font-size:' + size + '"' : '') + '>' + ico('star', 18) + '</span>';
    }
    return '<span class="stars">' + out + '</span>';
  }
  function loadRatings(subject) {
    var key = subject || '';
    if (ratingsCache.key === key && (ratingsCache.data || ratingsCache.loading)) return;
    ratingsCache.key = key; ratingsCache.loading = true;
    db().ratings(subject || null).then(function (r) {
      ratingsCache.loading = false;
      if (r && !r.offline && !r.error) { ratingsCache.data = r; if (view === 'materials' || view === 'ratings') render(); }
    });
  }
  function isOwnerMe() { return !!(me && (me.role === 'owner' || me.owner === true)); }
  function ratingReplyHTML(r) {
    return r && r.reply ? '<div class="rate-reply"><b>رد تنوير</b> ' + esc(r.reply) + '</div>' : '';
  }
  /* صفحة التقييمات العامة — للكل، حتى من غير تسجيل دخول */
  function ratingsPageHTML() {
    loadRatings('');
    var d = ratingsCache.data || { avg: 0, n: 0, items: [] };
    var items = d.items || [];
    var html = '<section class="block" style="margin-top:6px"><div class="block-head"><h2>تقييمات المنصة</h2>' +
      '<span class="muted">' + (d.n ? d.n + ' تقييم' : 'لسه مفيش') + '</span></div>';
    html += '<div class="card ratings"><div class="rate-head"><div><b>الموقع كله</b>' +
      '<small>' + (d.n ? starsHTML(d.avg) + ' ' + d.avg + ' من ٥' : 'لسه مفيش تقييم') + '</small></div></div>';
    html += items.length
      ? '<div class="rate-list rate-all">' + items.map(function (r) {
          return '<div class="rate-item"><div><b>' + esc(r.name || 'طالب') + '</b> ' + starsHTML(r.stars, '13px') +
            '<span class="rate-when">' + (r.at ? timeOf(r.at) : '') + '</span></div>' +
            (r.comment ? '<p>' + esc(r.comment) + '</p>' : '') + ratingReplyHTML(r) + '</div>';
        }).join('') + '</div>'
      : '<p class="tiny">لسه محدش قيّم — كن أول واحد.</p>';
    if (me && isOwnerMe()) {
      html += '<p class="tiny owner-note">ده حسابك كمالك: بتشوف التقييمات وترد وتمسح من لوحة التحكم، ومفيش تقييم من حسابك.</p>';
    } else if (me) {
      html += '<form id="rateForm" class="rate-form" data-subject="">' +
        '<div class="rate-pick">' + [1,2,3,4,5].map(function (n) {
          return '<button type="button" class="star-btn" data-act="pickStar" data-n="' + n + '" aria-pressed="false" aria-label="تقييم ' + n + ' من ٥">' + ico('star', 22) + '</button>';
        }).join('') + '</div>' +
        '<input type="text" autocomplete="off" id="rateComment" maxlength="280" placeholder="تعليق قصير (اختياري)">' +
        '<button class="btn sm primary" type="submit">أرسل التقييم</button></form>';
    } else {
      html += '<p class="tiny">عشان تسيب تقييمك <a href="#" data-act="goProfile">سجّل دخولك</a> — بس العرض متاح للكل.</p>';
    }
    html += '</div><button class="btn sm ghost" type="button" data-act="goProfile" style="margin-top:10px">رجوع</button></section>';
    return html + footerHTML();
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
          (r.comment ? '<p>' + esc(r.comment) + '</p>' : '') + ratingReplyHTML(r) + '</div>';
      }).join('') + '</div>';
    }
    if (me && isOwnerMe()) {
      html += '<p class="tiny owner-note">حساب المالك مبيقيّمش المنصة.</p>';
    } else if (me) {
      html += '<form id="rateForm" class="rate-form" data-subject="' + esc(subj) + '">' +
        '<div class="rate-pick">' + [1,2,3,4,5].map(function (n) {
          return '<button type="button" class="star-btn" data-act="pickStar" data-n="' + n + '" aria-pressed="false" aria-label="تقييم ' + n + ' من ٥">' + ico('star', 22) + '</button>';
        }).join('') + '</div>' +
        '<input type="text" autocomplete="off" id="rateComment" maxlength="280" placeholder="تعليق قصير (اختياري)">' +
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
    var all = picked.map(function (s) {
      var c = withCh(s);
      if (!c) {
        var chs = chaptersFromTopics(s);
        if (chs) c = { id: s.id, name: s.name, chapters: chs };
      }
      return { s: s, c: c };
    });
    var cards = all.filter(function (x) { return x.c; });
    var soon = all.filter(function (x) { return !x.c; });
    function soonHTML() {
      if (!soon.length) return '';
      return '<div class="soon-wrap"><div class="soon-head"><b>مواد قريبًا</b><span>' + (soon.length === 1 ? 'مادة واحدة' : soon.length + ' مواد') + '</span></div>' +
        soon.map(function (x) {
          return '<div class="soon-card"><b>' + esc(x.s.name) + '</b><span class="soon-pill">قريبًا</span>' +
            '<small>مفيش كتاب مقرر رسمي للمادة دي، فمش بنخترع محتوى. هنضيفها أول ما يبقى عندنا مصدر رسمي.</small></div>';
        }).join('') + '</div>';
    }
    if (!cards.length) {
      if (filter !== 'all') return soonHTML();
      return soonHTML() || '<div class="note idx-note"><div><b>الفهرس قيد المراجعة</b><span>هنكتب أبواب ودروس كل كتاب من فهرس الكتاب الرسمي نفسه، مش تخمين. لحد ساعتها بتضيف الملخصات والأسئلة بإيدك.</span></div></div>';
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
    return html + '</div>' + soonHTML();
  }

  function loadAdminMats() {
    if (!db() || !db().materialsPublic) return;
    if (admin.matsLoading) return;
    admin.matsLoading = true;
    db().materialsPublic().then(function (r) {
      admin.matsLoading = false;
      admin.mats = (r && !r.error && Object.prototype.toString.call(r) === '[object Array]') ? r : [];
      if (view === 'admin' && admin.tab === 'm') render();
    }).catch(function () { admin.matsLoading = false; });
  }

  function matHTML() {
    if (!matsFetched) loadMaterialsInto();
    var list = (state.materials || []).slice().sort(function (a, b) { return b.at - a.at; });
    var rlist = remoteMatList().sort(function (a, b) { return b.at - a.at; });
    if (matFilter !== 'all') {
      var selSub = subjectById(matFilter), selName = selSub ? normAr(selSub.name) : '';
      list = list.filter(function (m) { return m.sid === matFilter; });
      rlist = rlist.filter(function (m) { return selName && normAr(m.subjName) === selName; });
    }
    list = list.concat(rlist);
    var matTotal = list.length;
    var html = '<section class="block" style="margin-top:6px"><div class="block-head"><h2>الملخصات والمذكرات</h2><span class="muted">' + (matTotal ? matTotal + ' ' + ar(matTotal, 'عنصر', 'عنصرين', 'عناصر', 'عنصرًا') : 'لسه فاضي') + '</span></div>';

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
        var label = m.remote ? (m.subjName || 'عام') : (sub ? sub.name : 'عام');
        if (m.chapter) label += ' · ' + m.chapter;
        return '<div class="mat"><span class="micon">' +
          '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M6 3.8h7.6L19 9.2v11a1.8 1.8 0 0 1-1.8 1.8H6a1.8 1.8 0 0 1-1.8-1.8V5.6A1.8 1.8 0 0 1 6 3.8Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M13.3 3.9v5.4h5.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>' +
          '</span><span class="mbody"><b>' + esc(m.title) + '</b><small>' + esc(label) + ' · <span class="tag ' + (t === 'video' ? 'video' : t === 'exam' ? 'exam' : '') + '">' + (TYPES[t] || 'ملخص') + '</span></small></span>' +
          '<span class="mact"><a href="' + esc(m.url) + '" target="_blank" rel="noopener" aria-label="فتح">' +
          '<svg viewBox="0 0 24 24" width="17" height="17"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 19V8a1.5 1.5 0 0 1 1.5-1.5H10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></a>' +
          (m.remote ? '' : '<button type="button" data-act="delMat" data-id="' + m.id + '" aria-label="حذف">' +
          '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M5 7h14M9.5 7V5.2h5V7M7 7l.8 12.2a1.5 1.5 0 0 0 1.5 1.3h5.4a1.5 1.5 0 0 0 1.5-1.3L17 7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>') + '</span></div>';
      }).join('') + '</div>';
    }

    html += ratingsHTML(matFilter === 'all' ? '' : ((subjectById(matFilter) || {}).name || ''));
    html += '<details class="add-box" id="matAddBox"><summary>' +
      '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>ضيف ملخص أو لينك</summary>' +
      '<form class="add-form card" id="matForm">' +
      '<div class="field"><label for="mTitle">العنوان</label><input type="text" autocomplete="off" id="mTitle" placeholder="مثال: ملخص الباب الأول" required></div>' +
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

  /* ============ تثبيت التطبيق (PWA) ============ */
  var bip = null, installed = false;
  if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) installed = true;
  if (window.navigator && window.navigator.standalone) installed = true;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); bip = e; });
  window.addEventListener('appinstalled', function () { installed = true; bip = null; });

  function installCardHTML() {
    if (installed) return '';
    return '<div class="card install-card"><b>ثبّت تنوير على موبايلك</b>' +
      '<p class="tiny">هيفتح زي أي تطبيق، من غير شريط المتصفح، وأسرع في الفتح بعد كده.</p>' +
      '<button class="btn primary" type="button" data-act="installApp">ثبّت تنوير</button></div>';
  }

  /* ============ إشعارات الويب (Web Push) ============ */
  var VAPID_PUB = 'BHr3jpDodi_9VeK3RYaXaqcKz__IVq7rUFf6nj_MXRGC0pWrFLjF-UCnoBNzPnJYAmAtN2fiiaQj2yAjor0neNY';
  var PUSH_RPC = 'https://onyafowdxqsfszzjxqbk.supabase.co/rest/v1/rpc/';
  var PUSH_KEY = 'sb_publishable_8pKrfP5xe1DRe-Yz_l9Gug_iFe5DnqH';
  var pushState = { st: 'loading' };

  function pushSupported() { return ('serviceWorker' in navigator) && ('PushManager' in window) && ('Notification' in window); }
  function pushB64(s) {
    var pad = '='.repeat((4 - s.length % 4) % 4);
    var b = atob((s + pad).replace(/-/g, '+').replace(/_/g, '/'));
    var a = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
    return a;
  }
  function pushRpc(name, body) {
    var ses = (window.TanwirDB && window.TanwirDB.session) || null;
    if (!ses || !ses.token) return Promise.resolve({ error: 'no_session' });
    body.p_token = ses.token;
    return fetch(PUSH_RPC + name, {
      method: 'POST',
      headers: { 'apikey': PUSH_KEY, 'Authorization': 'Bearer ' + PUSH_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(function (r) { return r.json(); }).catch(function () { return { error: 'net' }; });
  }
  function refreshPushState() {
    if (!pushSupported()) { pushState.st = 'unsupported'; return Promise.resolve('unsupported'); }
    if (Notification.permission === 'denied') { pushState.st = 'denied'; return Promise.resolve('denied'); }
    return navigator.serviceWorker.ready.then(function (reg) {
      return reg.pushManager.getSubscription();
    }).then(function (sub) {
      pushState.st = sub ? 'on' : 'off';
      return pushState.st;
    }).catch(function () { pushState.st = 'off'; return 'off'; });
  }
  /* ===== تصحيح الاشتراك: لو مفتاح VAPID اتغيّر أو الاشتراك قديم، بنعمله من جديد ===== */
  function pushHeal() {
    if (!pushSupported() || Notification.permission !== 'granted') return Promise.resolve(false);
    return navigator.serviceWorker.ready.then(function (reg) {
      return reg.pushManager.getSubscription().then(function (sub) {
        var want = pushB64(VAPID_PUB), same = false;
        try {
          var have = sub && sub.options && sub.options.applicationServerKey;
          if (have) {
            var arr = new Uint8Array(have);
            same = arr.length === want.length;
            for (var i = 0; same && i < arr.length; i++) if (arr[i] !== want[i]) same = false;
          }
        } catch (e) { same = false; }
        if (sub && same) return sub;
        var drop = sub ? sub.unsubscribe().catch(function () {}) : Promise.resolve();
        return drop.then(function () {
          return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: want });
        });
      }).then(function (sub) {
        if (!sub || !sub.toJSON) return null;
        var j = sub.toJSON();
        /* بنعيد حفظ الاشتراك عند السيرفر كل مرة — عشان الجدول يفضل متزامن مع الجهاز */
        return pushRpc('tanwir_push_save', {
          p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth,
          p_ua: String(navigator.userAgent || '').slice(0, 180)
        }).then(function () { return sub; });
      });
    }).catch(function () { return null; });
  }

  /* ===== حاسة النت: على ٢G/٣G أو وضع توفير البيانات بنبطّئ النداءات ===== */
  function netSlow() {
    try {
      var c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      if (!c) return false;
      if (c.saveData) return true;
      var t = String(c.effectiveType || '');
      if (t === 'slow-2g' || t === '2g' || t === '3g') return true;
      if (typeof c.rtt === 'number' && c.rtt > 500) return true;
      return false;
    } catch (e) { return false; }
  }
  var NET = { slow: false, on: true };
  function netRefresh() {
    var slow = netSlow() || !navigator.onLine;
    if (slow !== NET.slow) { NET.slow = slow; try { if (view === 'chat') render(); } catch (e) {} }
    NET.on = navigator.onLine !== false;
  }
  netRefresh();
  try {
    var _conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (_conn && _conn.addEventListener) _conn.addEventListener('change', netRefresh);
  } catch (e) {}
  window.addEventListener('online', netRefresh);
  window.addEventListener('offline', netRefresh);

  /* ===== تفضيلات الإشعارات: دايمًا / ٧ص–١١م / مقفول (بتتحفظ على السيرفر) ===== */
  var notif = { v: 'always', loaded: false };
  function loadNotif() {
    if (notif.loaded || !me || !db() || !db().notifGet) return;
    db().notifGet().then(function (r) {
      if (!r || r.offline || r.error) return;
      notif.v = r.notif || 'always';
      notif.loaded = true;
      if (view === 'profile') render();
    }).catch(function () {});
  }
  function notifPickHTML() {
    var o = [['always', 'دايمًا'], ['day', '٧ص–١١م'], ['off', 'مقفول']];
    return '<div class="notif-pick"><span class="label">امتى توصلك الإشعارات؟</span>' +
      '<div class="seg notif-seg">' + o.map(function (x) {
        return '<button type="button" data-act="notifSet" data-v="' + x[0] + '" aria-pressed="' + (notif.v === x[0]) + '">' + x[1] + '</button>';
      }).join('') + '</div>' +
      '<p class="tiny">«مقفول» بيوقف الإشعارات مؤقتًا من غير ما تلغي تفعيلها. الاختيار بيتحفظ على حسابك.</p></div>';
  }
  function pushCardHTML() {
    if (!pushSupported()) return '';
    var s = pushState.st;
    if (s === 'on') {
      return '<div class="card"><b>الإشعارات مفعّلة ✓</b>' +
        '<p class="tiny">هنبعتلك إشعار بالاسم والنص أول ما حد يكتب في شات المنصة.</p>' +
        '<button class="btn sm ghost" type="button" data-act="pushOff">إيقاف الإشعارات</button></div>';
    }
    if (s === 'denied') return '<div class="card"><b>الإشعارات مقفولة من المتصفح</b>' +
      '<p class="tiny">افتح إعدادات الموقع في المتصفح واسمح بالإشعارات، وبعدين ارجع هنا.</p></div>';
    return '<div class="card"><b>فعّل إشعارات تنوير</b>' +
      '<p class="tiny">هنبعتلك إشعار بالاسم والنص أول ما حد يكتب في شات المنصة. على الآيفون لازم تثبّت تنوير على الشاشة الرئيسية الأول.</p>' +
      '<button class="btn primary" type="button" data-act="pushOn">فعّل الإشعارات</button></div>';
  }
  function pushEnable() {
    if (!pushSupported()) { toast('المتصفح ده مش بيدعم الإشعارات'); return; }
    Notification.requestPermission().then(function (perm) {
      if (perm !== 'granted') { toast('لازم تسمح بالإشعارات من المتصفح'); refreshPushState().then(function () { render(); }); return; }
      return navigator.serviceWorker.ready.then(function (reg) {
        return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: pushB64(VAPID_PUB) });
      }).then(function (sub) {
        var j = sub.toJSON();
        return pushRpc('tanwir_push_save', {
          p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth,
          p_ua: String(navigator.userAgent || '').slice(0, 180)
        });
      }).then(function (r) {
        if (r && r.ok) { toast('تم تفعيل الإشعارات ✓'); } else { toast('مش قادر أسجّل الاشتراك، جرّب تاني'); }
        return refreshPushState();
      }).then(function () { render(); });
    }).catch(function () { toast('حصل خطأ في تفعيل الإشعارات'); });
  }
  function pushDisable() {
    navigator.serviceWorker.ready.then(function (reg) {
      return reg.pushManager.getSubscription();
    }).then(function (sub) {
      if (!sub) { pushState.st = 'off'; render(); return; }
      var ep = sub.endpoint;
      return sub.unsubscribe().then(function () { return pushRpc('tanwir_push_off', { p_endpoint: ep }); });
    }).then(function () { pushState.st = 'off'; toast('اتوقفت الإشعارات'); render(); }).catch(function () { toast('حصل خطأ'); });
  }
  function updateBadge(n) {
    try {
      if (navigator.setAppBadge) { if (n > 0) navigator.setAppBadge(n); else navigator.clearAppBadge(); }
    } catch (e) {}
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
      else { board2.rows = rows; board2.offline = false; board2.error = ''; loadBadgeMap((rows || []).map(function (r) { return r.username; })); }
      if (view === 'rank') render();
    });
  }

  function owner2(u) { return !!(u && roleOf(u) === ROLES.OWNER); }

  function rankHTML() {
    var guest = !me;
    if (!board2.rows && !board2.loading) loadBoard2();
    var rows = board2.rows || [];
    if (me && rows.length) loadBadgeMap(rows.map(function (r) { return r.username; }));
    var myRank = 0;
    if (me) rows.forEach(function (r, i) { if (r.username === me.username) myRank = i + 1; });

    var html = '<section class="block" style="margin-top:6px"><div class="block-head"><h2>الترتيب</h2>' +
      '<span class="muted">' + (board2.offline ? 'غير متصل' : rows.length + ' طالب') + '</span></div>' +
      '<div class="seg">' +
      '<button type="button" data-period="week" aria-pressed="' + (board2.period === 'week') + '">هذا الأسبوع</button>' +
      '<button type="button" data-period="total" aria-pressed="' + (board2.period === 'total') + '">كل الوقت</button>' +
      '</div>';

    if (!(me && isTeamAcct(me))) {
      html += '<div class="pts-how"><b>إزاي تجيب نقاط</b>' +
        '<span>النقاط بتيجي من المراحل: ٣٠ نقطة أول مرة تعدّي مرحلة، و٤٠ لو متوسط، و٥٠ لو صعب. إعادة نفس المرحلة مبتديش نقاط.</span>' +
        '<span>الأسئلة المقالية بتتحسب كإنك جاوبت، والشات عليه حد يومي للنقاط.</span></div>';
    }
    var owner = !!(me && isTeamAcct(me));
    if (owner) {
      html += '<div class="note"><div><b>' + (roleOf(me) === ROLES.OWNER ? 'أنت المالك' : 'أنت من فريق المنصة') + '</b><span>حسابك إنت وحساب المالك بس مش داخلين في الترتيب، ومفيش نقاط أو مستويات بتتحسب ليكم. باقي الطلبة والمشرفين بيتنافسوا عادي.</span></div></div>';
    } else if (guest) {
      html += '<div class="note"><div><b>بتشوف الترتيب بس</b><span>سجّل حساب عشان نقاطك تتحسب وتظهر هنا.</span>' +
        '<button class="btn sm primary" type="button" data-act="goProfile" style="margin-top:8px">تسجيل الدخول / حساب جديد</button></div></div>';
    } else {
      html += '<div class="me-card"><div class="me-rank"><span>مركزك</span><b>' + (myRank ? '#' + myRank : '—') + '</b></div>' +
        '<div class="me-stats"><div><b>' + (me.total || 0) + '</b><span>إجمالي</span></div>' +
        '<div><b>' + (me.week || 0) + '</b><span>هذا الأسبوع</span></div>' +
        '<div><b>' + levelInfo().level + '</b><span>المستوى</span></div></div></div>';
    }

    if (board2.error) {
      html += '<div class="note warn"><div><b>الترتيب مش متاح</b><span>' + esc(board2.error) + '</span>' +
        '<button class="btn sm" type="button" data-act="reloadBoard" style="margin-top:8px">جرّب تاني</button></div></div>';
    } else if (!board2.rows) {
      html += '<div class="board-skel">' + new Array(5).join('<span></span>') + '</div>';
    } else if (!rows.length) {
      html += '<div class="empty"><b>مفيش طلبة في الترتيب لسه</b><p>أول ما حد يعمل حساب ويحل اختبار، اسمه هيظهر هنا.</p></div>';
    } else {
      html += '<div class="board"><div class="bhead"><span></span><span></span><span>الطالب</span><span>النقاط</span><span>المستوى</span></div><div class="stagger">' +
        rows.map(function (r, i) {
          var rank = i + 1;
          var top = rank <= 3 ? ' top top-' + rank : '';
          var isMe = !!me && r.username === me.username;
          var b = badgeOf(r.joined, r.points);
          return '<div class="brow' + (isMe ? ' is-me' : '') + top + '">' +
            '<span class="brank">' + rank + '</span>' +
            avatarHTML({ display_name: r.display_name, avatar_url: r.avatar_url }, 'bavatar' + (isMe ? myFrameClass() : '')) +
            '<span class="bname"' + (isMe ? myNameStyle() : '') + '>' + esc(displayOf({ display: r.display_name, username: r.username })) + badgeIconsFor(r.username, 2) + (isMe ? myPerkBadge() + myTitleChip() : '') + (isMe ? ' <em>أنت</em>' : '') + '</span>' +
            '<span class="bpts">' + r.points + '<i>نقطة</i></span>' +
            '<span class="bstreak">' + levelFromPoints(r.points || 0) + '</span>' +
            '</div>';
        }).join('') + '</div></div>';
    }

    if (!guest && !owner) {
      if (!gam.stats && !gam.loading) loadGam();
      html += levelCardHTML();
      html += badgesHTML();
      html += storeHTML();
    }
    if (!owner) html += '<p class="tiny" style="margin-top:10px">+٥٠ نقطة كمان لكل صاحب يدخل من لينكك ويتأكد. كل الحساب على السيرفر.</p>' +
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
  var asstChat = [];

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

  /* ===== المواد المخفية: تتشال من كل الشاشات بضغطة، من غير ما تتمس بياناتها ===== */
  function hiddenSubjects() { return (window.__hidden && window.__hidden.length) ? window.__hidden : []; }
  function isHiddenSubject(name) {
    var list = hiddenSubjects();
    if (!list.length) return false;
    var n = normAr(name);
    if (!n) return false;
    for (var i = 0; i < list.length; i++) if (normAr(list[i]) === n) return true;
    return false;
  }
  function loadHidden() {
    if (!window.TanwirDB) return;
    try {
      window.TanwirDB.hiddenSubjects().then(function (r) {
        var arr = Array.isArray(r) ? r : ((r && r.hidden) || []);
        if (!Array.isArray(arr)) return;
        window.__hidden = arr;
        topicsCache.items = null;
        if (view === 'quiz' || view === 'materials' || view === 'stages' || view === 'admin' || view === 'assistant' || view === 'plan') render();
      }).catch(function () {
        if (open) {
          panel.innerHTML = '<div class="notif-head"><b>الإشعارات</b><button type="button" id="notifClose" aria-label="إغلاق">×</button></div>' +
            '<div class="notif-empty">مش قادر أجيب الإشعارات دلوقتي.</div>';
        }
      });
    } catch (e) {}
  }

  function pageLabel(pg) {
    var v = String(pg || '').trim();
    if (!v) return '';
    if (/^[0-9\u0660-\u0669\u06F0-\u06F9\-–\s]+$/.test(v)) return 'ص ' + v;
    return v;
  }

  function remoteMaterials() {
    return ((window.__content && window.__content.materials) || []).filter(function (m) {
      return !isHiddenSubject(m.subject) && contentAllowed(m.subject);
    });
  }
  function remoteMatList() {
    return remoteMaterials().map(function (m) {
      return {
        id: 'r:' + m.id, title: m.title, url: m.url, sid: '', subjName: m.subject || '',
        chapter: m.chapter || '', type: m.type || 'note', at: m.at || 0, remote: true
      };
    });
  }
  var matsFetched = false;
  function loadMaterialsInto(force) {
    if (matsFetched && !force) return;
    if (!window.TanwirDB || !TanwirDB.materialsPublic) return;
    matsFetched = true;
    TanwirDB.materialsPublic().then(function (r) {
      if (r && !r.error && Object.prototype.toString.call(r) === '[object Array]') {
        window.__content = window.__content || {};
        window.__content.materials = r;
        if (window.__content.questions) writeContentCache(window.__content);
        if (view === 'materials' || view === 'quiz' || view === 'assistant') render();
      } else { matsFetched = false; }
    }).catch(function () { matsFetched = false; });
  }
  function remoteQuestions() {
    return ((window.__content && window.__content.questions) || []).map(function (q) {
      return { id: q.id, s: q.subject, c: q.chapter, q: q.q, o: q.options, a: q.a, w: q.why, d: q.difficulty || 'متوسط', remote: true };
    }).filter(function (q) { return contentAllowed(q.s) && !isHiddenSubject(q.s); });
  }
  function subNameOf(sid) {
    var list = quizSubjects();
    for (var i = 0; i < list.length; i++) if (list[i].id === sid) return list[i].name;
    return sid;
  }
  function curriculumSubject(sid) {
    return (window.CURRICULUM && window.CURRICULUM.find) ? window.CURRICULUM.find(sid) : null;
  }
  /* اقتراحات نورو ما تعرضش مادة مش في شعبة الطالب */
  function chipAllowed(c) {
    var t = typeof c === 'string' ? c : ((c && c.t) || '');
    var map = window.__branchMap || {};
    for (var name in map) { if (!branchAllowed(name) && t.indexOf(name) >= 0) return false; }
    return true;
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
    var qs = allQuestions().filter(function (q) { return normAr(subNameOf(q.s)) === normAr(name) || normAr(q.s) === normAr(name); });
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
    var pts = myPoints();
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
    var seenQ = {};
    allQuestions().forEach(function (x) {
      var k = String(x.id || x.q);
      if (seenQ[k]) return;
      seenQ[k] = 1;
      pool.push({ kind: 'q', t: x.q + ' ' + (x.c || ''), label: x.q, ref: x });
    });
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
  function greetAnswer() {
    var h = new Date().getHours();
    var when = h < 12 ? 'صباح الخير' : (h < 18 ? 'نهارك سعيد' : 'مساء الخير');
    return {
      text: when + ' يا بطل 👋\nأنا نورو، معاك خطوة بخطوة: أشرحلك أي حاجة في المنهج، أرتّبلك مذاكرتك، وأختبرك.\nإيه اللي مضايقك النهاردة؟',
      chips: ['خطتي النهاردة', 'اشرحلي البلاغة', 'اختبرني في الفيزياء', 'فهرس المنهج']
    };
  }

  function encourageAnswer() {
    var msgs = [
      'طبيعي تحس إنك مش قادر، كلنا بنوصل للنقطة دي. اللي بيفرق إنك تكمل نص ساعة كمان، مش يوم كامل.',
      'متقلقش، المذاكرة مش ماراثون. خد ١٠ دقايق بريك، وبعدين نبدأ بأصغر حاجة في خطتك.',
      'إنت وصلت لحد كويس أصلاً. خلّينا نعمل حاجة صغيرة دلوقتي ونحس إننا خلّصنا حاجة.'
    ];
    var pick = msgs[Math.floor(Math.random() * msgs.length)];
    return { text: pick + '\nتحب نبدأ بإيه؟', chips: ['خطتي النهاردة', 'أضعف مادة عندي', 'اختبرني في الفيزياء'] };
  }

  /* شرح من بنك الأسئلة: بيدور على أقرب سؤال ويشرح الإجابة والسبب */
  function explainFromBank(raw) {
    var q = normAr(raw);
    var words = tokens(q).filter(function (w) { return w.length > 3; });
    if (!words.length) return null;
    var best = null, bestScore = 0;
    var pool = allQuestions();
    for (var i = 0; i < pool.length; i++) {
      var it = pool[i];
      var hay = normAr(it.q + ' ' + (it.c || ''));
      var hayWords = hay.split(' ');
      var score = 0;
      for (var j = 0; j < words.length; j++) {
        var w = words[j];
        if (hay.indexOf(w) >= 0) { score += 2; continue; }
        /* مطابقة جذعية: أول ٤ أو ٥ حروف (اللوغاريتمات ↔ اللوغاريتمية) */
        var stem = w.length > 5 ? w.slice(0, 5) : w.slice(0, 4);
        for (var k = 0; k < hayWords.length; k++) {
          if (hayWords[k].length > 3 && hayWords[k].indexOf(stem) === 0) { score += 1; break; }
        }
      }
      if (score > bestScore) { bestScore = score; best = it; }
    }
    if (!best || bestScore < Math.min(2, words.length)) return null;
    var opts = (best.o || []).map(function (o, idx) { return (idx === best.a ? '✅ ' : '• ') + o; }).join('\n');
    var lines = ['سؤالك قريب من السؤال ده في ' + (subNameOf(best.s) || 'المنهج') + ':', '«' + best.q + '»'];
    if (opts) lines.push(opts);
    if (best.o && best.o[best.a]) lines.push('الإجابة الصح: ' + best.o[best.a] + '.');
    if (best.w) lines.push('وليه؟ ' + best.w);
    lines.push('الخطوات: ١) اقرأ السؤال وحدد المطلوب بالظبط. ٢) شوف القاعدة أو القانون اللي بيحكمه. ٣) طبّق خطوة بخطوة. ٤) راجع إجابتك على السؤال تاني.');
    lines.push('تحب أختبرك في الباب ده؟');
    return {
      text: lines.join('\n'),
      chips: best.s ? [{ t: 'اختبرني في ' + (subNameOf(best.s) || ''), quiz: best.s }] : ['اختبرني']
    };
  }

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

    if (hasAny(q, ['ازيك', 'ازايك', 'السلام عليكم', 'صباح الخير', 'مساء الخير', 'هاي', 'اهلا', 'هلا'])) return greetAnswer();
    if (hasAny(q, ['زهقت', 'مش قادر', 'تعبت', 'مضايق', 'مش فاهم حاجه', 'مش فاهم حاجة', 'محتاج تشجيع', 'محبط', 'يأس', 'مش عارف ابدأ', 'مش عارف ابدا'])) return encourageAnswer();

    var concept = conceptAnswer(raw);
    if (hasAny(q, ['اشرح', 'اشرحي', 'فسر', 'فسرلي', 'يعني ايه', 'يعني إيه', 'شرحلي', 'احل', 'حل المساله', 'حل المسألة', 'خطوات الحل', 'ازاي احل', 'ازاى احل'])) {
      var ex = explainFromBank(raw);
      if (ex) return ex;
      if (concept) return concept;
    }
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

  /* ===== وش المساعد: SVG خفيف على هوية المنصة ===== */
  function botAvatar(size, thinking) {
    var s = size || 26;
    return '<svg class="botav' + (thinking ? ' thinking' : '') + '" viewBox="0 0 40 40" width="' + s + '" height="' + s + '" role="img" aria-label="نورو" focusable="false">' +
      '<circle cx="20" cy="20" r="19" fill="#6E1F2E"/>' +
      '<circle cx="20" cy="20" r="18.1" fill="none" stroke="#C9A227" stroke-width="1.2" opacity=".75"/>' +
      '<g class="eyes">' +
      '<ellipse cx="14.6" cy="18.4" rx="3.2" ry="3.9" fill="#F3D27A"/>' +
      '<ellipse cx="25.4" cy="18.4" rx="3.2" ry="3.9" fill="#F3D27A"/>' +
      '<circle cx="15.1" cy="19.1" r="1.35" fill="#2A0E16"/>' +
      '<circle cx="25.9" cy="19.1" r="1.35" fill="#2A0E16"/>' +
      '</g>' +
      '<path class="smile" d="M15.2 26.6c1.7 1.9 8 1.9 9.6 0" stroke="#E9C86A" stroke-width="1.7" fill="none" stroke-linecap="round"/>' +
      '<path d="M31.8 7.6l1.05 2.7 2.7 1.05-2.7 1.05-1.05 2.7-1.05-2.7-2.7-1.05 2.7-1.05z" fill="#E9C86A"/>' +
      '</svg>';
  }

  /* تنسيق خفيف لردود نورو: بولد بسيط، نقاط، ومن غير رموز ماركداون أو LaTeX */
  function botText(t) {
    var v = String(t || '');
    v = v.replace(/\\\[|\\\]|\\\(|\\\)/g, '');
    v = v.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
    v = v.replace(/^#{1,4}\s*/gm, '');
    v = v.replace(/^\s*[-•]\s+/gm, '• ');
    v = v.replace(/\*(?=\S)/g, '');
    return esc(v).replace(/&lt;b&gt;/g, '<b>').replace(/&lt;\/b&gt;/g, '</b>').replace(/\n/g, '<br>');
  }

  function assistantHTML() {
    if (me) loadAsstHistory();
    if (!asstChat.length) {
      asstChat = [{
        who: 'bot',
        text: 'أهلاً! أنا نورو 🌟\nاسألني عن أي حاجة في المنهج، أو عن خطتك، أو خلّيني أختبرك.\nمش عارف تبدأ بإيه؟ دوس على أي مثال تحت.',
        chips: []
      }];
    }
    var html = '<section class="block" style="margin-top:6px"><div class="block-head"><h2 class="bothead">' + botAvatar(28) + '<span>نورو</span></h2><span class="muted">مساعدك الدراسي</span></div>';
    if (asstChat.length <= 1) {
      html += '<div class="asst-start"><b>تقدر تسألني زي ما بتسأل صاحبك</b>' +
        '<div class="mchips asst-ex">' +
        ['أذاكر إيه النهاردة؟', 'إزاي أجيب نقاط؟', 'اشرحلي القصر في البلاغة', 'اختبرني في الفقه', 'إزاي أضيف مادة في خطتي؟', 'إيه أهم حاجة أراجعها قبل الامتحان؟']
          .map(function (q) { return '<button type="button" data-act="ask" data-q="' + esc(q) + '">' + esc(q) + '</button>'; }).join('') +
        '</div></div>';
    }
    html += '<div class="chat">' + asstChat.map(function (m, i) {
      var bot = m.who !== 'me';
      return '<div class="msg ' + (bot ? 'bot' : 'me') + '" data-i="' + i + '" data-kind="bot">' +
        (bot ? '<span class="who" aria-hidden="true">' + botAvatar(26, m.typing) + '</span>' : '') +
        '<div class="bubble">' + (m.typing ? '<span class="typing"><i></i><i></i><i></i></span>' : (
          (m.reply ? '<div class="qt"><b>' + esc(m.reply.name || 'رسالة') + '</b><span>' + esc(m.reply.snippet || 'رسالة') + '</span></div>' : '') +
          (m.voice ? voiceBubbleHTML(m.voice, 0) : '') +
          ((m.file ? '<span class="asst-file">' + (m.file.image ? ico('image', 15) : ico('file', 15)) + ' ' + esc(m.file.name) + '</span>' : '') +
            (function () {
              var raw = String(m.text || '');
              var html2 = botText(raw);
              if (!bot || raw.length <= 340) return html2;
              var open = !!m.open;
              return '<div class="bot-long' + (open ? ' open' : '') + '" data-i="' + i + '">' + html2 + '</div>' +
                '<button class="more-btn" type="button" data-act="botMore" data-i="' + i + '">' + (open ? 'اقفل' : 'كمّل القراءة') + '</button>';
            })()))) +
        (m.link ? '<a class="mlink" href="' + esc(m.link) + '" target="_blank" rel="noopener">افتح اللينك</a>' : '') + '</div>' +
        (function () {
          var cs = (m.chips || []).filter(chipAllowed);
          return cs.length ? '<div class="mchips">' + cs.map(chipHTML).join('') + '</div>' : '';
        })() +
        '</div>';
    }).join('') + '</div>';
    html += replyBarHTML('bot') + '<form class="ask-form" id="askForm"><input type="text" id="askInput" placeholder="اكتب سؤالك لنورو…" autocomplete="off" aria-label="سؤالك للمساعد">' +
      '<button class="emoji-btn" type="button" data-act="emojiOpen" data-target="askInput" aria-label="إيموجي">' + '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.6"/><path d="M8.6 14.2a4.2 4.2 0 0 0 6.8 0"/><circle cx="9.2" cy="9.8" r=".9" fill="currentColor" stroke="none"/><circle cx="14.8" cy="9.8" r=".9" fill="currentColor" stroke="none"/></svg>' + '</button>' +
      '<button class="emoji-btn" type="button" data-act="asstAttach" aria-label="إرفاق ملف">' + '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11.5 12.3 19a4.6 4.6 0 0 1-6.5-6.5l7.4-7.4a3.1 3.1 0 0 1 4.4 4.4l-7.4 7.4a1.6 1.6 0 0 1-2.2-2.2l6.8-6.8"/></svg>' + '</button>' +
      '<input type="file" id="asstFile" accept="image/*,application/pdf,.txt,.doc,.docx" style="display:none">' +
      '<button class="emoji-btn" type="button" data-act="voiceStart" data-kind="bot" aria-label="رسالة صوتية">' + '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>' + '</button>' +
      '<button class="btn primary sendbtn" type="submit" aria-label="اسأل"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="transform:scaleX(-1)"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg></button></form>';
    html += '<p class="tiny" style="margin-top:10px">نورو بيجاوب من المنهج وبنك الأسئلة. لو مش متأكد بيقولك، ويرجعك للكتاب في المسائل الشرعية.</p>';
    html += footerHTML() + '</section>';
    return html;
  }

  function ask(q) {
    if (!q || !q.trim()) return;
    var text = q.trim();
    var rep = asstChat.reply || null;
    asstChat.reply = null;
    asstChat.push({ who: 'me', text: text, reply: rep });
    asstChat.push({ who: 'bot', typing: true, text: '' });
    render();
    setTimeout(function () { var box = $('.chat'); if (box) box.scrollTop = box.scrollHeight; }, 30);
    saveAsst('user', text);

    function finish(a) {
      for (var i = asstChat.length - 1; i >= 0; i--) if (asstChat[i].typing) { asstChat.splice(i, 1); break; }
      asstChat.push({ who: 'bot', text: a.text, chips: a.chips, link: a.link });
      saveAsst('bot', a.text);
      render();
      setTimeout(function () { var box = $('.chat'); if (box) box.scrollTop = box.scrollHeight; }, 30);
    }
    function local() { return assistAnswer(text); }

    if (window.TanwirDB && me && window.TanwirDB.ai) {
      window.TanwirDB.ai(text, asstContext(), { branch: state.branch || 'science', madhab: madhabKey() }).then(function (r) {
        if (r && r.ok && r.text) { finish({ text: r.text }); return; }
        if (r && r.error && r.error !== 'guest') { try { window.TanwirDB.logError('assistant', 'ai:' + r.error, (r.need || ''), ''); } catch (e) {} }
        var a = local();
        if (r && r.error === 'limit') a = { text: 'وصلت لحد رسايل نورو النهاردة (٣٠ رسالة). مش مشكلة — هرد عليك من محتوى المنصة:\n' + a.text, chips: a.chips };
        finish(a);
      });
    } else {
      setTimeout(function () { finish(local()); }, 350);
    }
  }

  function asstContext() {
    var parts = [];
    if (state.branch) parts.push(state.branch === 'arts' ? 'الشعبة: أدبي' : 'الشعبة: علمي');
    var subs = (state.subjects || []).map(function (s) { return s.name; });
    if (subs.length) parts.push('مواد الطالب: ' + subs.slice(0, 6).join('، '));
    if (me && me.display) parts.push('اسم الطالب: ' + me.display);
    return parts.join(' | ').slice(0, 400);
  }

  var asstLoaded = false;
  function saveAsst(role, body) {
    try { if (window.TanwirDB && me && window.TanwirDB.asstAdd) window.TanwirDB.asstAdd(role, body); } catch (e) {}
  }
  function loadAsstHistory() {
    if (asstLoaded || !window.TanwirDB || !me || !window.TanwirDB.asstList) return;
    asstLoaded = true;
    window.TanwirDB.asstList(50).then(function (rows) {
      if (!Array.isArray(rows) || !rows.length) return;
      asstChat = rows.map(function (r) { return { who: r.role === 'user' ? 'me' : 'bot', text: r.body }; });
      if (view === 'assistant') render();
    }).catch(function () {});
  }

  function bindAssistant() {
    bindJumpDown(document.querySelector('.chat'));
    var af = document.getElementById('asstFile');
    if (af && !af.__bound) {
      af.__bound = true;
      af.addEventListener('change', function () {
        var fl = af.files && af.files[0];
        af.value = '';
        if (!fl) return;
        var isImg = /^image\//.test(fl.type);
        asstChat.push({ who: 'me', text: '', file: { name: fl.name, image: isImg } });
        render();
        setTimeout(function () {
          asstChat.push({ who: 'bot', text: 'وصلني الملف: ' + fl.name + '\nقراءة الصور والملفات في نورو متوقفة دلوقتي، فمش هقدر أفتحه. اكتبلي سؤالك في رسالة وأنا أجاوبك.' });
          render();
        }, 500);
      });
    }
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
    var feats = [
      ['book', 'بنك أسئلة على المنهج', 'أكتر من ١٠ آلاف سؤال بنمط امتحان الأزهر، مقسّمين على أبواب المنهج — تحل باب باب وتعرف غلطك فورًا.'],
      ['cap', 'خطة مذاكرة بتتظبط لوحدها', 'اكتب موادك وتاريخ امتحان كل مادة وساعاتك في اليوم، والخطة تتوزّع كل يوم لوحدها، ولو تأخرت بتتعوّض.'],
      ['tiles', 'مراحل تمشي فيها بالتدريج', 'كل مرحلة: ملخص صغير، بعده أسئلة، والتصحيح فوري. مش هتحتاج تقرر تبدأ منين.'],
      ['file', 'ملخصات على أبواب الكتاب', 'ملخصات مكتوبة من الكتاب المقرر، مرتّبة على أبواب المنهج، تقراها قبل الامتحان في دقايق.'],
      ['play', 'ألعاب مذاكرة', 'تحدي ٦٠ ثانية، ١ ضد ١، برج، وتحدي الباب — مراجعة سريعة بشكل ممتع بدل التكرار الممل.'],
      ['users', 'مسابقة الطلبة', 'مسابقة ٥ أسئلة جوه الجروب بينك وبين زمايلك، والترتيب بيتحدّث بعد كل سؤال.'],
      ['target', 'نسبة إتقان', 'تشوف إتقانك لكل مادة بالرقم، وتعرف إيه اللي محتاج ترجع له قبل الامتحان.'],
      ['send', 'شات وجروبات', 'اتكلم مع زمايلك في جروبات، واسأل فريق تنوير في أي مشكلة — من غير ما تسيب المنصة.'],
      ['bolt', 'نورو', 'مساعدك جوه المنصة: بيدوّر لك في المحتوى ويرد على أسئلتك، وبيوجّهك للسؤال أو الملخص اللي محتاجه.']
    ];
    var soon = [
      ['تحدي بين الجروبات', 'مسابقة أسبوعية بين جروبات الفصل بنقاط وترتيب.'],
      ['تقارير تقدّم', 'تقرير أسبوعي يقولك قوتك وضعفك في كل باب.'],
      ['مراجعة ليلة الامتحان', 'مراجعة مكثّفة على أهم الأبواب قبل الامتحان بساعات.']
    ];
    var html = '<section class="block" style="margin-top:6px">' +
      '<div class="card about-hero">' +
      '<div class="about-mark">' + (window.BRAND ? window.BRAND.logo : '') + '</div>' +
      '<h1>' + (window.BRAND ? window.BRAND.name : 'تنوير') + '</h1>' +
      '<p class="muted">' + (window.BRAND ? window.BRAND.tagline : '') + ' · ' + (window.CURRICULUM ? window.CURRICULUM.year : '') + '</p>' +
      '<p style="margin-top:12px">تنوير منصة مجانية لطلبة تانية ثانوي الأزهري — علمي وأدبي. كل اللي محتاجه لمذاكرة السنة دي في مكان واحد: بنك أسئلة على المنهج، ملخصات على الأبواب، خطة بتتظبط لوحدها، وألعاب تخليك تفتكر اللي ذاكرته.</p>' +
      '<div class="row" style="gap:8px;margin-top:14px;flex-wrap:wrap">' +
      '<button class="btn primary" type="button" data-act="askGo" data-v="plan">ابدأ خطتك دلوقتي</button>' +
      '<button class="btn ghost" type="button" data-act="askGo" data-v="stages">شوف المراحل</button>' +
      '</div></div>' +
      '<div class="about-grid">' + feats.map(function (f) {
        return '<div class="card about-feat"><span class="af-ic">' + ico(f[0], 22) + '</span><b>' + f[1] + '</b><p class="tiny">' + f[2] + '</p></div>';
      }).join('') + '</div>' +
      '<div class="card"><div class="block-head" style="margin-bottom:6px"><h2 style="font-size:1.02rem">اللي جاي</h2><span class="badge">قريبًا</span></div>' +
      soon.map(function (x) {
        return '<div class="arow" style="border:0;padding:8px 0"><b>' + x[0] + '</b><span class="muted tiny">' + x[1] + '</span></div>';
      }).join('') + '</div>' +
      '<div class="card dev-card"><span class="dev-avatar"><img src="https://onyafowdxqsfszzjxqbk.supabase.co/storage/v1/object/public/tanwir-avatars/ahmedhassan_dev-mxwp2vv5.webp" alt="Ahmed Hassan" loading="lazy"></span>' +
      '<div><b>Ahmed Hassan</b><small>تصميم وتطوير</small></div>' +
      '<a class="btn sm" href="https://ahmedhassanhamed.github.io/AhmedHassanHamed/" target="_blank" rel="noopener">البورتفوليو</a></div>' +
      (flags.showStudentCount ? '<div id="studentCount" class="note"><div><b>عدد الطلبة</b><span>…</span></div></div>' : '') +
      '<div id="studentCount"></div>' +
      '<div class="note"><div><b>عن المحتوى</b><span>الأسئلة والملخصات مبنية على المنهج المقرر وبيضيفها المشرف. لو لقيت سؤال غلط كلّم فريق تنوير من الشات.</span></div></div>' +
      footerHTML() + '</section>';
    return html;
  }

  /* ============ auth / profile ============ */
  /* الجلسة بتتقرأ فورًا من التخزين المحلي عشان أول رسم يعرف مين المستخدم */
  var me = (function () {
    try {
      var cached = JSON.parse(localStorage.getItem('tanwir.me') || 'null');
      if (cached && cached.username) return cached;
      var s = (window.TanwirDB && window.TanwirDB.session) || null;
      if (s && s.username) return { username: s.username, display_name: s.display || 'طالب' };
    } catch (e) {}
    return null;
  })();
  var authTab = (function () {
    /* جهاز عمره ما سجّل دخول → نبدأ بـ«حساب جديد». جهاز عليه جلسة قديمة → نبدأ بـ«دخول». */
    try { return localStorage.getItem('tanwir.hadSession') ? 'login' : 'signup'; } catch (e) { return 'signup'; }
  })();
  var authBusy = false;
  var board2 = { period: 'week', rows: null, loading: false, offline: false, error: '' };

  function db() { return window.TanwirDB; }

  function refreshMe() {
    if (!db() || !db().session) { me = null; return Promise.resolve(null); }
    return db().me().then(function (r) {
      if (r && !r.offline && !r.error) {
        me = r;
        if (!me.role) me.role = me.admin ? ROLES.ADMIN : ROLES.STUDENT;
        try { localStorage.setItem('tanwir.me', JSON.stringify(me)); } catch (e) {}
        if (db().seen) db().seen();
        /* المذهب محفوظ في الحساب — بنجيبه عشان يفضل مع الطالب على أي جهاز */
        if (db().getMadhab) db().getMadhab().then(function (m) {
          if (m && MADHAB_NAME[m] && m !== state.madhab) { state.madhab = m; save(); render(); }
        }).catch(function () {});
        db().role().then(function (rr) {
          if (rr && rr.role) {
            me.role = rr.role;
            if (view === 'profile' || view === 'rank' || view === 'admin') render();
          }
        });
        if (view === 'profile' || view === 'rank' || view === 'admin' || view === 'chat') render();
        else paintStats();
        if (!introSeen() && view !== 'recovery') setTimeout(function () { if (!INTRO.on && !introSeen() && view !== 'recovery' && !examRun && !stageRun) showIntro(); }, 900);
      } else if (r && r.offline) {
        me = me || db().session;
      }
      return me;
    });
  }

  /* الأدوار: مالك > مشرف > عضو. المالك خارج الترتيب تمامًا. */
  var ROLES = { OWNER: 'owner', ADMIN: 'admin', STUDENT: 'student' };
  /* الاسم المعروض بس — اليوزرنيم ممنوع يظهر لأي حد */
  function displayOf(u) {
    if (!u) return '';
    var d = String(u.display || u.display_name || '').trim();
    if (!d || d === u.username) return 'طالب';
    return d;
  }

  function roleOf(u) {
    if (!u) return ROLES.STUDENT;
    if (u.role) return u.role;
    return u.admin ? ROLES.ADMIN : ROLES.STUDENT;
  }
  function isStaff(u) { var r = roleOf(u); return r === ROLES.OWNER || r === ROLES.ADMIN; }
  /* دور أي يوزرنيم ظاهر في الشات — بنستخدمه في صلاحيات الحذف */
  function roleOfName(u) {
    if (!u) return ROLES.STUDENT;
    if (me && me.username === u) return roleOf(me);
    var hit = (chat.items || []).filter(function (m) { return m && m.username === u; })[0] ||
      (chat.dm || []).filter(function (m) { return m && (m.from_user === u || m.username === u); })[0];
    if (hit && hit.role) return hit.role;
    var us = (admin.users || []).filter(function (x) { return x && x.username === u; })[0];
    if (us) return roleOf(us);
    return ROLES.STUDENT;
  }
  /* حسابات مش بتتنافس: المالك وحساب فريق المنصة بس — أي مشرف تاني بيتنافس عادي */
  function ownerNameBadge(u) {
    return String(u || '') === 'ahmedhassan_dev' ? ' <span class="badge owner" title="مالك المنصة">مالك المنصة</span>' : '';
  }
  function isTeamAcct(u) { return !!(u && (roleOf(u) === ROLES.OWNER || String(u.username || '') === 'tanwir_team')); }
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
    if (url) return '<span class="' + (cls || 'av') + '"><img src="' + esc(url) + '" alt="" loading="lazy" decoding="async" data-act="avView" data-src="' + esc(url) + '" role="button" tabindex="0" aria-label="تكبير الصورة"></span>';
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
  /* وصف فرع/مذهب الطالب في لوحة المالك — أي قيمة غريبة بتظهر واضحة مش بتتكسر */
  var BRANCH_LABEL = { science: 'علمي', arts: 'أدبي' };
  function branchLabel(b) { return BRANCH_LABEL[b] || 'فرع غير محدد'; }
  function madhabLabel(m) { return MADHAB_NAME[m] || 'مذهب غير محدد'; }
  function agoLabel(iso) {
    if (!iso) return 'لسه ما دخلش';
    var t = new Date(iso).getTime();
    if (isNaN(t)) return 'غير معروف';
    var mins = Math.floor((Date.now() - t) / 60000);
    if (mins < 0) mins = 0;
    if (mins < 2) return 'دلوقتي';
    if (mins < 60) return 'من ' + mins + ' دقيقة';
    var h = Math.floor(mins / 60);
    if (h < 24) return 'من ' + h + ' ساعة';
    var d = Math.floor(h / 24);
    if (d === 1) return 'امبارح';
    if (d < 30) return 'من ' + d + ' يوم';
    return arDate(String(iso).slice(0, 10)) || 'قديم';
  }
  function joinedLabel(iso) {
    var d = arDate(String(iso || '').slice(0, 10));
    return d || 'غير معروف';
  }

  function badgeHTML(joined, points, admin, role) {
    var r = role || (admin ? ROLES.ADMIN : ROLES.STUDENT);
    if (r === ROLES.OWNER) return roleBadge(r);
    var b = badgeOf(joined, points);
    return roleBadge(r) + '<span class="badge ' + b.k + '">' + b.t + '</span>';
  }

  /* ===== مقدمة «إزاي تستخدم المنصة» — ٣ خطوات، تظهر مرة واحدة لكل حساب ===== */
  var INTRO = { step: 0, on: false };
  var INTRO_STEPS = [
    { ic: 'cap', t: 'اختار فرعك ومذهبك', d: 'من صفحة حسابك: علمي أو أدبي، والفقه على مذهبك. ده اللي بيحدد المواد اللي هتشوفها.' },
    { ic: 'calendar', t: 'اعمل خطتك', d: 'من تبويب «الخطة»: اكتب موادك وتاريخ امتحان كل مادة وساعاتك في اليوم — والخطة بتتوزع لوحدها كل يوم.' },
    { ic: 'book', t: 'ذاكر واسأل', d: 'من «المراحل»: ملخص صغير وبعده أسئلة والتصحيح فوري. ولو حاجة مش فهماها اسأل نورو في أي وقت.' }
  ];
  function introKey() { return 'tanwir.intro.' + ((me && me.username) || 'guest'); }
  function introSeen() { try { return localStorage.getItem(introKey()) === '1'; } catch (e) { return true; } }
  function introClose() {
    try { localStorage.setItem(introKey(), '1'); } catch (e) {}
    INTRO.on = false;
    var el = document.getElementById('introWrap');
    if (el) el.remove();
  }
  function showIntro() { INTRO.on = true; INTRO.step = 0; paintIntro(); }
  function paintIntro() {
    var el = document.getElementById('introWrap');
    if (!el) { el = document.createElement('div'); el.id = 'introWrap'; el.className = 'intro-wrap'; document.body.appendChild(el); }
    var st = INTRO_STEPS[INTRO.step] || INTRO_STEPS[0];
    el.innerHTML = '<div class="intro-card" role="dialog" aria-label="إزاي تستخدم المنصة">' +
      '<button class="intro-skip" type="button" data-act="introSkip">تخطي</button>' +
      '<div class="intro-ic" aria-hidden="true">' + ico(st.ic, 26) + '</div>' +
      '<h3>' + st.t + '</h3><p>' + st.d + '</p>' +
      '<div class="intro-dots">' + INTRO_STEPS.map(function (x, i) {
        return '<i class="' + (i === INTRO.step ? 'on' : '') + '"></i>';
      }).join('') + '</div>' +
      '<button class="btn primary intro-next" type="button" data-act="introNext">' +
      (INTRO.step === INTRO_STEPS.length - 1 ? 'يلا نبدأ' : 'التالي') + '</button></div>';
  }

  /* ===== اللي يظهر للناس عن الطالب ===== */
  var priv = { tried: false, loaded: false, bio: '', show_bio: false, show_badges: false, show_branch: false };
  var prof = { edit: false, bio: '', madhab: '', sound: true, show_bio: false, show_badges: false, show_branch: false };
  function loadPriv() {
    if (priv.tried || !db() || !db().profilePrivacyGet || !me) return;
    priv.tried = true;
    db().profilePrivacyGet().then(function (r) {
      if (!r || r.error || r.offline) { priv.tried = false; return; }
      priv.loaded = true;
      priv.bio = r.bio || '';
      priv.show_bio = !!r.show_bio;
      priv.show_badges = !!r.show_badges;
      priv.show_branch = !!r.show_branch;
      if (view === 'profile') render();
    }).catch(function () { priv.tried = false; });
  }

  function profileHTML() {
    if (me) loadPriv();
    if (me && pushState.st === 'loading') {
      refreshPushState().then(function () { if (view === 'profile') render(); });
      /* كل فتحة للتطبيق: نتأكد إن اشتراك الإشعارات على الجهاز ده صح ومحفوظ على السيرفر */
      setTimeout(function () { pushHeal().then(function () { if (view === 'profile') render(); }); }, 2500);
    }
    if (!subs.loaded) loadSubs();
    var html = '<section class="block" style="margin-top:6px"><div class="block-head"><h2>حسابك</h2>' +
      '<span class="muted">' + (me ? 'حسابك' : 'زائر') + '</span></div>';
    html += '<div class="card" style="display:flex;align-items:center;gap:10px">' +
      '<span class="rc-head" style="margin:0">' + ico('star', 18) + '</span>' +
      '<div style="flex:1"><b>تقييمات المنصة</b><br><small class="muted">شوف آراء الطلبة — العرض متاح للكل</small></div>' +
      '<button class="btn sm" type="button" data-act="goRatings">اعرض</button></div>';
    html += readCardHTML();
    html += installCardHTML();
    html += pushCardHTML();
    if (me) { loadNotif(); html += '<div class="card"><b>إشعارات تنوير</b>' + notifPickHTML() + '</div>'; }

    if (me) {
      var b = badgeOf(me.joined, me.total);
      html += '<div class="card me-profile">' +
        '<div class="me-top">' +
        '<button class="av-edit" type="button" data-act="avatarPick" aria-label="تغيير صورتك" title="تغيير صورتك">' +
        avatarHTML(me, 'big-avatar' + myFrameClass()) + '<span class="av-badge">صورة</span></button>' +
        '<div class="me-id"><b' + myNameStyle() + '>' + esc(me.display) + '</b>' + myPerkBadge() + myTitleChip() + '<small>' +
        (me.branch === 'arts' ? 'أدبي' : 'علمي') + ' · فقه ' + MADHAB_NAME[madhabKey()] + '</small></div>' + badgeHTML(me.joined, me.total, me.admin, me.role) + '</div>' +
        (function () {
          var ed = prof.edit;
          var md = ed ? prof.madhab : madhabKey();
          var snd = ed ? prof.sound : sndOn();
          var o = '<div class="pf-sec"><div class="pf-sec-h">الحساب</div>';
          o += ed
            ? '<div class="field"><label for="dispInput">الاسم اللي يظهر للناس</label><input type="text" id="dispInput" autocomplete="name" maxlength="30" value="' + esc(me.display || '') + '" placeholder="من ٢ لـ٣٠ حرف"><p class="tiny">ده اللي بيظهر في الشات والترتيب. اليوزرنيم مش بيتغير ومش بيظهر لحد.</p></div>'
            : '';
          o += ed
            ? '<div class="field"><label for="bioInput">نبذة قصيرة عنك</label><textarea id="bioInput" rows="2" maxlength="200" placeholder="نبذة قصيرة (اختياري)">' + esc(prof.bio) + '</textarea><p class="tiny">حتى ٢٠٠ حرف.</p></div>'
            : '<div class="pf-row"><span>النبذة</span><b>' + (priv.bio ? esc(priv.bio) : 'مفيش') + '</b></div>';
          o += '</div>';
          o += '<div class="pf-sec"><div class="pf-sec-h">الدراسة</div>';
          o += ed
            ? '<div class="row">' + ['hanafi', 'shafii', 'maliki', 'hanbali'].map(function (m) {
                return '<button type="button" class="chip-btn' + (md === m ? ' on' : '') + '" data-act="profMadhab" data-m="' + m + '">' + MADHAB_NAME[m] + '</button>';
              }).join('') + '</div><p class="tiny">تغيير المذهب بيغيّر ترتيب المواد والمراجع اللي بتظهرلك، فهنسألك تأكيد قبل الحفظ.</p>'
            : '<div class="pf-row"><span>المذهب</span><b>' + MADHAB_NAME[md] + '</b></div>';
          o += '</div>';
          o += '<div class="pf-sec"><div class="pf-sec-h">الإشعارات</div>';
          o += ed
            ? '<div class="row"><button type="button" class="chip-btn' + (snd ? ' on' : '') + '" data-act="profSound">' + (snd ? 'الصوت مفعّل' : 'الصوت مكتوم') + '</button></div>'
            : '<div class="pf-row"><span>صوت الإشعار</span><b>' + (snd ? 'مفعّل' : 'مكتوم') + '</b></div>';
          o += '</div>';
          o += '<div class="pf-sec"><div class="pf-sec-h">مين يشوف إيه</div>';
          if (ed) {
            o += '<div class="row">' + [['show_bio', 'النبذة'], ['show_badges', 'الشارات'], ['show_branch', 'الشعبة']].map(function (t) {
              return '<button type="button" class="chip-btn' + (prof[t[0]] ? ' on' : '') + '" data-act="profPriv" data-k="' + t[0] + '">' + t[1] + '</button>';
            }).join('') + '</div><p class="tiny">كل حاجة مخفية افتراضيًا.</p>';
          } else {
            o += '<div class="pf-row"><span>ظاهر للناس</span><b>' + [prof.show_bio ? 'النبذة' : '', prof.show_badges ? 'الشارات' : '', prof.show_branch ? 'الشعبة' : ''].filter(Boolean).join('، ') || 'الاسم والصورة بس' + '</b></div>';
          }
          o += '</div>';
          o += ed
            ? '<div class="row" style="margin-top:12px"><button class="btn sm primary" type="button" data-act="profSave">حفظ</button><button class="btn sm ghost" type="button" data-act="profCancel">إلغاء</button></div>'
            : '<div class="row" style="margin-top:12px"><button class="btn sm" type="button" data-act="profEdit">تعديل</button></div>';
          return o;
        })() +
        (isTeamAcct(me)
          ? '<div class="note" style="margin-top:12px"><div><b>' + (isOwner(me) ? 'حساب المالك' : 'حساب من فريق المنصة') + '</b><span>مفيش نقاط ولا مستويات ولا شارات على حسابات الفريق والإشراف، ومش بتظهر في الترتيب ولا في إحصائيات الطلبة. كل الصلاحيات مفتوحة من لوحة التحكم.</span></div></div>'
          : '<div class="me-grid">' +
            '<div><b>' + (me.total || 0) + '</b><span>إجمالي النقاط</span></div>' +
            '<div><b>' + (me.week || 0) + '</b><span>هذا الأسبوع</span></div>' +
            '<div><b>' + levelInfo().level + '</b><span>المستوى</span></div>' +
            '</div>') +
        '<p class="tiny">' + (me.joined ? 'معانا من ' + AR_MD.format(new Date(me.joined)) : '') + '</p>' +
        '<div class="row" style="margin-top:12px">' +
        (isStaff(me) ? '<button class="btn sm primary" type="button" data-act="goAdmin">افتح لوحة التحكم</button>' : '') +
        (!isTeamAcct(me) ? '<button class="btn sm" type="button" data-act="openDm" data-u="tanwir_team">كلّم فريق تنوير</button>' : '') +
        '<button class="btn sm danger" type="button" data-act="logout">خروج</button>' +
        '</div></div>';
      if (isStaff(me)) {
        html += '<div class="note"><div><b>' + (isOwner(me) ? 'أنت مالك الموقع' : 'أنت مشرف الموقع') + '</b><span>من لوحة التحكم بتضيف أسئلة وملخصات وامتحانات، وتشوف الطلبة والإحصائيات.</span></div></div>';
      } else {
      }
      html += '<div class="note"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 3 4 6.5v5c0 5 3.4 8.4 8 9.5 4.6-1.1 8-4.5 8-9.5v-5L12 3Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>' +
        '<div><b>حسابك محفوظ على السيرفر</b><span>نقاطك وترتيبك بيظهروا على أي جهاز تدخل منه. اسم المستخدم وكلمة السر بس — مفيش إيميل ولا بيانات شخصية.</span></div></div>';
    } else {
      html += '<div class="card auth-card">' +
        '<div class="seg auth-seg">' +
        '<button type="button" data-act="authTab" data-t="login" aria-pressed="' + (authTab === 'login') + '">دخول</button>' +
        '<button type="button" data-act="authTab" data-t="signup" aria-pressed="' + (authTab === 'signup') + '">حساب جديد</button>' +
        '</div>';
      if (authTab === 'reset') {
        html += '<form id="resetForm" class="auth-form">' +
          '<p class="tiny">اكتب اسم المستخدم وكود الاسترجاع اللي ظهرلك وقت التسجيل، وكلمة سر جديدة.</p>' +
          '<div class="field"><label for="rUser">اسم المستخدم</label><input type="text" id="rUser" autocomplete="username" placeholder="مثال: mohamed_99" required></div>' +
          '<div class="field"><label for="rCode">كود الاسترجاع</label><input type="text" autocomplete="off" id="rCode" dir="ltr" maxlength="20" placeholder="مثال: K7M2-Q9PD" required></div>' +
          '<div class="field"><label for="rPass">كلمة السر الجديدة</label><input type="password" id="rPass" minlength="6" autocomplete="new-password" placeholder="٦ حروف أو أرقام على الأقل" required></div>' +
          '<button class="btn primary" type="submit">غيّر كلمة السر</button>' +
          '<p class="tiny" id="authMsg"></p>' +
          '<p class="tiny" style="text-align:center;margin-top:8px"><a href="#" data-act="authTab" data-t="login">رجوع للدخول</a></p></form>';
      } else if (authTab === 'login') {
        html += '<form id="loginForm" class="auth-form">' +
          '<div class="field"><label for="lUser">اسم المستخدم</label><input type="text" id="lUser" autocomplete="username" placeholder="مثال: mohamed_99" required></div>' +
          '<div class="field"><label for="lPass">كلمة السر</label><input type="password" id="lPass" autocomplete="current-password" placeholder="اكتب كلمة السر" required></div>' +
          '<button class="btn primary" type="submit">دخول</button>' +
          '<p class="tiny" id="authMsg"></p>' +
          '<p class="tiny" style="text-align:center;margin-top:8px"><a href="#" data-act="authTab" data-t="reset">نسيت كلمة السر؟</a></p></form>';
      } else {
        html += '<form id="signupForm" class="auth-form">' +
          '<div class="field"><label for="sName">اسمك (زي ما يظهر في الترتيب)</label><input type="text" id="sName" autocomplete="name" maxlength="32" placeholder="مثال: محمد أحمد" required></div>' +
          '<div class="field"><label for="sUser">اسم المستخدم (إنجليزي أو أرقام)</label><input type="text" id="sUser" autocomplete="username" maxlength="24" pattern="[A-Za-z0-9_.]+" placeholder="مثال: mohamed_99" required></div>' +
          '<div class="field"><label>الشعبة</label><div class="row">' +
          '<button type="button" class="chip-btn' + (state.branch === 'arts' ? ' on' : '') + '" data-act="signBranch" data-b="arts">أدبي</button>' +
          '<button type="button" class="chip-btn' + (state.branch !== 'arts' ? ' on' : '') + '" data-act="signBranch" data-b="science">علمي</button></div></div>' +
          '<div class="field"><label>مذهبك في الفقه</label><div class="row">' +
          ['hanafi', 'shafii', 'maliki', 'hanbali'].map(function (m) {
            return '<button type="button" class="chip-btn' + (madhabKey() === m ? ' on' : '') + '" data-act="signMadhab" data-m="' + m + '">' + MADHAB_NAME[m] + '</button>';
          }).join('') + '</div><p class="tiny">مذهبك بيظهر الأول في مواد الفقه — وتقدر تذاكر غيره برضه.</p></div>' +
          '<div class="field"><label for="sPass">كلمة السر (6 حروف/أرقام على الأقل)</label><input type="password" id="sPass" minlength="6" autocomplete="new-password" placeholder="٦ حروف أو أرقام على الأقل" required></div>' +
          '<div class="field"><label for="sRef">كود دعوة (اختياري)</label><input type="text" autocomplete="off" id="sRef" maxlength="12" dir="ltr" placeholder="مثال: A7K2Q9" value="' + esc(state.refCode || '') + '"></div>' +
          '<button class="btn primary" type="submit">اعمل حساب</button>' +
          '<p class="tiny" id="authMsg"></p></form>';
      }
      html += '<p class="tiny" style="text-align:center;margin-top:10px">أو <a href="#" data-act="guest">كمّل كزائر</a> — كل حاجة بتشتغل، بس الترتيب بيحتاج حساب.</p></div>';
    }
    if (me && !isOwner(me)) { loadInvite(); html += inviteCardHTML(); }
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
    var rf = $('#resetForm');
    if (rf) rf.addEventListener('submit', function (e) {
      e.preventDefault();
      if (authBusy) return;
      var u = ($('#rUser').value || '').trim(), code = ($('#rCode').value || '').trim(), np = $('#rPass').value;
      var msg = $('#authMsg');
      if (!u || !code) { if (msg) msg.textContent = 'اكتب اسم المستخدم وكود الاسترجاع.'; return; }
      if (np.length < 6) { if (msg) msg.textContent = 'كلمة السر 6 حروف على الأقل.'; return; }
      authBusy = true;
      if (msg) msg.textContent = 'بنتأكد من الكود…';
      db().resetPassword(u, normRecCode(code), np).then(function (r) {
        authBusy = false;
        if (!r || r.offline) { if (msg) msg.textContent = 'مش قادر أوصل للسيرفر — جرّب تاني.'; return; }
        if (r.error === 'no_user') { if (msg) msg.textContent = 'مفيش حساب بالاسم ده.'; return; }
        if (r.error === 'bad_code') { if (msg) msg.textContent = 'كود الاسترجاع غلط.'; return; }
        if (r.error === 'no_recovery') { if (msg) msg.textContent = 'الحساب ده ملوش كود استرجاع — كلّم إدارة المنصة.'; return; }
        if (r.error) { if (msg) msg.textContent = 'حصل خطأ: ' + r.error; return; }
        me = r; refreshMe(); toast('اتغيرت كلمة السر — أهلاً بيك'); go('plan');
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
      var code = makeRecoveryCode();
      db().signup3(u, p, name, state.branch === 'arts' ? 'arts' : 'science', refc, deviceHash(), normRecCode(code)).then(function (r) {
        authBusy = false;
        if (!r || r.offline) { if (msg) msg.textContent = 'مش قادر أوصل للسيرفر دلوقتي — جرّب تاني.'; return; }
        if (r.error === 'taken') { if (msg) msg.textContent = 'اسم المستخدم ده متاخد، جرّب غيره.'; return; }
        if (r.error === 'device_limit') { if (msg) msg.textContent = 'الجهاز ده عمل 3 حسابات في آخر 24 ساعة. جرّب تاني بكرة أو كمّل بحسابك.'; return; }
        if (r.error === 'signup_busy') { if (msg) msg.textContent = 'الموقع زحمة دلوقتي. استنى دقيقتين وجرّب تاني.'; return; }
        if (r.error === 'banned') { if (msg) msg.textContent = 'الاسم ده موقوف. كلّم المشرف.'; return; }
        if (r.error) { if (msg) msg.textContent = 'حصل خطأ: ' + r.error; return; }
        me = r; refreshMe();
        if (r.token && db().setMadhab) db().setMadhab(r.token, madhabKey());
        recoveryCode = code;
        toast('تم إنشاء حسابك');
        go('recovery');
      });
    });
  }

  function adminRecovery(username) {
    if (!username || !window.TanwirDB) return;
    var code = makeRecoveryCode();
    var salt = window.TanwirDB.rand(12);
    window.TanwirDB.hash(code, salt).then(function (h) {
      return window.TanwirDB.adminNewRecovery(username, h, salt);
    }).then(function (r) {
      if (!r || r.offline) { toast('مش قادر أوصل للسيرفر'); return; }
      if (r.error === 'not_allowed') { toast('مش من صلاحياتك'); return; }
      if (r.error === 'no_user') { toast('مفيش حساب بالاسم ده'); return; }
      if (r.error) { toast('حصل خطأ: ' + r.error); return; }
      logAct('recovery', username);
      recoveryCode = code;
      toast('كود جديد لـ ' + username + ' — انسخه وابعتهوله');
      go('recovery');
    });
  }

  /* ============ admin ============ */
  var admin = { users: null, questions: 0, materials: 0, error: '', loaded: false, tab: 's', stats: null, ratings: null, chat: null, chat_open: true, mats: null, matsLoading: false, cmEdit: false, cmImg: '' };

  function loadAdmin() {
    if (!db() || !db().session) return null;
    return db().adminOverview().then(function (r) {
      admin.loaded = true;
      if (!r || r.offline) { admin.error = 'مش قادر أوصل للسيرفر دلوقتي.'; }
      else if (r.error === 'not_admin') { admin.error = 'الحساب ده مش مشرف.'; }
      else { admin.users = r.users; admin.questions = r.questions; admin.materials = r.materials; admin.chat_open = !!r.chat_open; admin.error = ''; }
      if (view === 'admin' || view === 'chat') render();
    });
  }

  function allSubjectRows() {
    var map = {}, order = [];
    ((window.__content && window.__content.questions) || []).forEach(function (q) {
      var s = String(q.subject || '').trim();
      if (!s) return;
      if (map[s] == null) { map[s] = 0; order.push(s); }
      map[s]++;
    });
    ((window.__content && window.__content.materials) || []).forEach(function (m) {
      var s = String(m.subject || '').trim();
      if (s && map[s] == null) { map[s] = 0; order.push(s); }
    });
    hiddenSubjects().forEach(function (s) {
      if (map[s] == null) { map[s] = 0; order.push(s); }
    });
    return order.map(function (s) { return { name: s, n: map[s] }; }).sort(function (a, b) { return b.n - a.n; });
  }

  function adminSubjectsHTML() {
    var rows = allSubjectRows();
    var hidden = hiddenSubjects().length;
    var html = '<div class="note idx-note"><div><b>إخفاء مادة بضغطة</b><span>المادة المخفية تختفي من بنك الأسئلة والملخصات والمراحل وعدّادات المنصة، وبياناتها بتفضل محفوظة. ترجعها في أي وقت من نفس المكان.</span></div></div>';
    if (!rows.length) return html + '<p class="tiny">مفيش مواد محمّلة دلوقتي.</p>';
    html += '<div class="card admin-list"><div class="arow"><b>المواد (' + rows.length + ')</b><small>' + (hidden ? hidden + ' مخفية' : 'كلها ظاهرة') + '</small></div>';
    html += rows.map(function (r) {
      var off = isHiddenSubject(r.name);
      return '<div class="arow"><b>' + esc(r.name) + (off ? ' <span class="dchip hard">مخفية</span>' : '') + '</b>' +
        '<small>' + r.n + ' سؤال</small>' +
        '<button class="btn sm ' + (off ? 'primary' : 'danger') + '" type="button" data-act="toggleSubj" data-s="' + esc(r.name) + '">' + (off ? 'إظهار' : 'إخفاء') + '</button></div>';
    }).join('');
    return html + '</div>';
  }

  function logAct(action, target, detail) {
    try { if (window.TanwirDB) window.TanwirDB.log(action, target, detail); } catch (e) {}
  }

  var LOG_LABEL = {
    ban: 'إيقاف حساب', unban: 'فك الإيقاف', role: 'تغيير صلاحية', config: 'تعديل قواعد المنصة',
    subject_hide: 'إخفاء مادة', subject_show: 'إظهار مادة', chat_del: 'حذف رسالة',
    chat_toggle: 'فتح/قفل الشات', avatar_clear: 'مسح صورة', rating_del: 'حذف تقييم',
    mat_del: 'حذف ملخص', plan: 'تغيير باقة', subs: 'الاشتراكات', recovery: 'كود استرجاع جديد',
    chat_delete: 'حذف رسالة', dm_delete: 'حذف رسالة خاصة', log_hide: 'إخفاء حدث من السجل',
    delete_account: 'حذف حساب', support_reply: 'رد دعم', support_autoreply: 'رد تلقائي',
    support_handled: 'معالجة طلب دعم', password_reset: 'تصفير كلمة سر', display: 'تغيير اسم ظاهر'
  };

  function adminLogLoad() {
    if (admin.logLoading) return;
    admin.logLoading = true;
    db().adminLog(100, admin.logActor || '', admin.logAction || '').then(function (r) {
      admin.logLoading = false;
      admin.log = Array.isArray(r) ? r : [];
      if (view === 'admin') render();
    });
  }
  function adminLogHTML() {
    if (!admin.log && !admin.logLoading) adminLogLoad();
    var html = '<div class="note idx-note"><div><b>سجل الإشراف</b><span>كل حركة إشراف بتتسجل من السيرفر: مين عملها، على إيه، وإمتى. للمالك بس، ومفيش حذف — اللي بيتخفي بيتعلم «مخفي».</span></div></div>';
    html += '<div class="csearch-row" style="margin:6px 0 10px">' +
      '<input type="text" id="logActor" placeholder="فلتر بالشخص (يوزرنيم)" value="' + esc(admin.logActor || '') + '">' +
      '<input type="text" id="logAction" placeholder="فلتر بالنوع (chat_delete…)" value="' + esc(admin.logAction || '') + '">' +
      '</div>';
    var items = admin.log || [];
    if (!items.length) return html + '<p class="tiny">' + (admin.logLoading ? 'بيحمّل…' : 'مفيش حركات مسجلة بالفلتر ده.') + '</p>';
    return html + '<div class="card admin-list">' + items.map(function (x) {
      var lbl = LOG_LABEL[x.action] || x.action || '';
      var when = '';
      try { when = new Date(x.at).toLocaleString('ar-EG', { dateStyle: 'short', timeStyle: 'short' }); } catch (e) { when = x.at || ''; }
      var tgt = x.target || '';
      if (tgt === 'open') tgt = 'فتح'; else if (tgt === 'closed') tgt = 'قفل';
      return '<div class="arow"><b>' + esc(lbl) + (tgt ? ' · ' + esc(tgt) : '') + '</b>' +
        '<small>' + esc(x.actor || '') + (x.role ? ' · ' + esc(x.role) : '') + ' · ' + esc(when) + '</small>' +
        (isOwner(me) ? '<button class="btn sm ghost" type="button" data-act="logHide" data-id="' + x.id + '">إخفاء</button>' : '') +
        '</div>';
    }).join('') + '</div>';
  }

  function tempPassword() {
    var abc = 'abcdefghjkmnpqrstuvwxyz23456789';
    var out = '';
    var buf = new Uint32Array(10);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(buf);
    for (var i = 0; i < 10; i++) out += abc[(buf[i] || Math.floor(Math.random() * abc.length)) % abc.length];
    return out;
  }

  function adminHTML() {
    if (me && !isStaff(me)) return '<section class="block"><div class="empty"><b>مش مسموح</b><p>الصفحة دي للمالك والمشرفين بس.</p></section>';
    if (!me) return '<section class="block"><div class="empty"><b>محتاج تسجيل دخول</b><p>لوحة المشرف للحساب بتاع أحمد بس.</p><button class="btn primary" type="button" data-act="goProfile" style="margin-top:12px">تسجيل الدخول</button></div></section>';
    if (!admin.loaded) loadAdmin();
    var html = '<section class="block" style="margin-top:6px"><div class="block-head"><h2>لوحة المشرف</h2><span class="muted">' +
      (admin.users ? admin.users.length + ' حساب' : '…') + '</span></div>';
    if (admin.error) html += '<div class="note warn"><div><b>مشكلة</b><span>' + esc(admin.error) + '</span></div></div>';
    var own = isOwner(me);
    /* المشرف بيشوف أدوات الشات بس — أي تبويب تاني للمالك فقط */
    if (!own) admin.tab = 'c';
    if (own) {
      html += '<div class="card admin-comm"><div class="pf-sec-h">مجتمع المنصة' +
        (admin.cmEdit ? '' : ' <button class="btn sm ghost" type="button" data-act="communityEdit" style="margin-inline-start:auto">تعديل</button>') + '</div>' +
        '<div class="field"><label for="cmName">اسم المجتمع</label>' +
        '<input type="text" id="cmName" maxlength="40" value="' + esc(community.name) + '"' + (admin.cmEdit ? '' : ' readonly') + '></div>' +
        '<div class="field"><span class="label">صورة المجتمع</span>' +
        '<div class="cm-pick"><span class="cm-prev">' + (communityAvatar() ? '<img src="' + esc(communityAvatar()) + '" alt="">' : ico('users', 26)) + '</span>' +
        (admin.cmEdit
          ? '<label class="btn sm ghost cm-file">اختر صورة<input type="file" id="cmFile" accept="image/png,image/jpeg,image/webp" hidden></label>' +
            '<button class="btn sm ghost" type="button" data-act="communityReset">الصورة الافتراضية</button>'
          : '') + '</div>' +
        '<p class="tiny">PNG أو JPG أو WebP، أقصى ٢ ميجا. بتتصغّر تلقائيًا قبل الحفظ.</p></div>' +
        (admin.cmEdit ? '<button class="btn primary sm" type="button" data-act="communitySave">حفظ</button>' : '') + '</div>';
    }
    html += '<div class="seg">' +
      (own ? '<button type="button" data-act="adminTab" data-t="s" aria-pressed="' + (admin.tab === 's') + '">الإحصائيات</button>' : '') +
      (own ? '<button type="button" data-act="adminTab" data-t="q" aria-pressed="' + (admin.tab === 'q') + '">الأسئلة (' + admin.questions + ')</button>' : '') +
      (own ? '<button type="button" data-act="adminTab" data-t="m" aria-pressed="' + (admin.tab === 'm') + '">الملخصات (' + admin.materials + ')</button>' : '') +
      (own ? '<button type="button" data-act="adminTab" data-t="r" aria-pressed="' + (admin.tab === 'r') + '">التقييمات</button>' : '') +
      (own ? '<button type="button" data-act="adminTab" data-t="u" aria-pressed="' + (admin.tab === 'u') + '">الحسابات</button>' : '') +
      '<button type="button" data-act="adminTab" data-t="c" aria-pressed="' + (admin.tab === 'c') + '">الشات</button>' +
      (own ? '<button type="button" data-act="adminTab" data-t="g" aria-pressed="' + (admin.tab === 'g') + '">قواعد المنصة</button>' : '') +
      (own ? '<button type="button" data-act="adminTab" data-t="p" aria-pressed="' + (admin.tab === 'p') + '">الاشتراكات</button>' : '') +
      (own ? '<button type="button" data-act="adminTab" data-t="v" aria-pressed="' + (admin.tab === 'v') + '">المواد' + (hiddenSubjects().length ? ' (' + hiddenSubjects().length + ' مخفية)' : '') + '</button>' : '') +
      (own ? '<button type="button" data-act="adminTab" data-t="l" aria-pressed="' + (admin.tab === 'l') + '">السجل</button>' : '') + '</div>';
    if (!own) {
      html += '<div class="note"><div><b>أدوات الشات</b><span>دور المشرف بيشمل قفل الشات وفتحه، حذف الرسائل في الحدود، تثبيت الرسالة، وإدارة أعضاء الجروبات اللي هو أدمن فيها. البيانات والإحصائيات والحسابات والاشتراكات للمالك بس.</span></div></div>';
    }

    if (admin.tab === 'v') {
      html += adminSubjectsHTML();
    } else if (admin.tab === 'l') {
      html += adminLogHTML();
    } else if (admin.tab === 's') {
      if (!admin.stats) {
        db().stats().then(function (r) {
          if (r && !r.offline && !r.error) { admin.stats = r; if (view === 'admin') render(); }
        });
        html += '<div class="board-skel"><span></span><span></span><span></span></div>';
      } else {
        var st = admin.stats;
        var maxSub = Math.max.apply(null, [1].concat((st.subjects || []).map(function (x) { return x.n; })));
        html += '<div class="stat-grid">' +
          '<div class="stat"><b>' + st.students + '</b><span>طالب مسجل</span></div>' +
          '<div class="stat"><b>' + st.dau + '</b><span>دخلوا النهاردة</span></div>' +
          '<div class="stat"><b>' + st.wau + '</b><span>آخر ٧ أيام</span></div>' +
          '<div class="stat"><b>' + st.returned + '</b><span>رجعوا تاني</span></div>' +
          '<div class="stat"><b>' + st.quizzes + '</b><span>اختبار مكتمل</span></div>' +
          '<div class="stat"><b>' + st.avg_score + '%</b><span>متوسط النتيجة</span></div></div>';
        if (st.subjects && st.subjects.length) {
          html += '<div class="card admin-list"><div class="arow"><b>توزيع الاختبارات على المواد</b></div>' +
            st.subjects.map(function (x) {
              return '<div class="wrow"><b>' + esc(x.subject) + ' <span class="muted">' + x.n + '</span></b>' +
                '<span class="wbar"><i style="width:' + Math.round(x.n / maxSub * 100) + '%"></i></span></div>';
            }).join('') + '</div>';
        } else { html += '<p class="tiny">مفيش اختبارات مسجلة لسه.</p>'; }
      }
    } else if (admin.tab === 'r') {
      if (!admin.ratings) {
        db().ratings(null).then(function (r) {
          if (r && !r.offline && !r.error) { admin.ratings = r; if (view === 'admin') render(); }
        });
        html += '<div class="board-skel"><span></span><span></span></div>';
      } else {
        var items = admin.ratings.items || [];
        html += '<div class="card admin-list">' + (items.length ? items.map(function (r) {
          return '<div class="arow rate-admin-row"><b>' + esc(r.name) + '</b><small>' + esc(r.subject) + ' · ' + starsHTML(r.stars, '12px') + ' · ' + esc(r.comment || '') + '</small>' +
            (r.reply ? '<small class="rate-reply-live">ردّك: ' + esc(r.reply) + '</small>' : '') +
            '<span class="rate-admin-acts">' +
            '<input type="text" class="rate-reply-in" id="rep_' + r.id + '" maxlength="200" placeholder="' + (r.reply ? 'عدّل الرد' : 'اكتب رد') + '" value="' + esc(r.reply || '') + '">' +
            '<button class="btn sm" type="button" data-act="replyRating" data-id="' + r.id + '">' + (r.reply ? 'عدّل' : 'رد') + '</button>' +
            '<button class="btn sm danger" type="button" data-act="delRating" data-id="' + r.id + '">حذف</button></span></div>';
        }).join('') : '<p class="tiny" style="padding:10px 0">مفيش تقييمات لسه.</p>') + '</div>';
      }
    } else if (admin.tab === 'g') {
      var gLocked = !!(window.__games && window.__games.value === 'locked');
      html += '<div class="card"><div class="pf-sec-h">قسم الألعاب</div>' +
        '<p class="tiny">' + (gLocked
          ? 'الألعاب مقفولة دلوقتي — الطلبة بيشوفوا رسالة إنها مقفولة مؤقتًا، وانت والمشرفين بتلعبوا عادي.'
          : 'الألعاب مفتوحة لكل الطلبة. اقفلها وقت الامتحانات لو عايز التركيز يروح للمذاكرة.') + '</p>' +
        '<div class="row" style="gap:8px">' +
        '<button class="btn sm ' + (gLocked ? 'ghost' : 'primary') + '" type="button" data-act="gamesSet" data-v="open">مفتوحة</button>' +
        '<button class="btn sm ' + (gLocked ? 'primary' : 'ghost') + '" type="button" data-act="gamesSet" data-v="locked">مقفولة</button>' +
        '</div></div>';
      html += '<form class="card add-form" id="rulesForm">' +
        '<p class="tiny">كل سطر = قاعدة واحدة. اللي بتكتبه هنا بيظهر لكل الزوار والأعضاء في صفحة «قواعد المنصة».</p>' +
        '<textarea id="rulesText" rows="9" placeholder="كل قاعدة في سطر">' + esc(rulesList().join('\n')) + '</textarea>' +
        '<div class="row"><button class="btn primary" type="submit">احفظ القواعد</button>' +
        '<button class="btn ghost" type="button" data-act="rulesReset">رجّع النص الأصلي</button></div></form>';
    } else if (admin.tab === 'u') {
      if (admin.newPass) {
        html += '<div class="card admin-list"><div class="arow"><b>كلمة سر جديدة لـ ' + esc(admin.newPass.u) + '</b>' +
          '<small>انسخها وابعتها للطالب. مش هتظهر تاني، والحساب خرج من أي جهاز قديم.</small>' +
          '<span class="row" style="gap:6px;flex-wrap:wrap"><code style="font-size:1.05rem;letter-spacing:.04em">' + esc(admin.newPass.pass) + '</code>' +
          '<button class="btn sm primary" type="button" data-act="copyNewPass">انسخ</button>' +
          '<button class="btn sm ghost" type="button" data-act="dismissNewPass">تمام</button></span></div></div>';
      }
      html += '<div class="card admin-list">' + (admin.users || []).map(function (u) {
        var r = u.role || (u.admin ? ROLES.ADMIN : ROLES.STUDENT);
        var acts = '';
        if (isOwner(me) && r !== ROLES.OWNER) {
          acts += (r === ROLES.ADMIN
            ? '<button class="btn sm ghost" type="button" data-act="setRole" data-u="' + esc(u.username) + '" data-r="student">شيل الإشراف</button>'
            : '<button class="btn sm" type="button" data-act="setRole" data-u="' + esc(u.username) + '" data-r="admin">خليه مشرف</button>');
        }
        if (isStaff(me) && r !== ROLES.OWNER) {
          acts += '<button class="btn sm ' + (u.banned ? 'ghost' : 'danger') + '" type="button" data-act="banUser" data-u="' + esc(u.username) + '" data-b="' + (u.banned ? '0' : '1') + '">' + (u.banned ? 'شيل الإيقاف' : 'إيقاف') + '</button>';
          acts += '<button class="btn sm danger" type="button" data-act="delUser" data-u="' + esc(u.username) + '" data-d="' + esc(u.display) + '">حذف نهائي</button>';
        }
        if (isStaff(me) && u.avatar_url) {
          acts += '<button class="btn sm ghost" type="button" data-act="clearAvatar" data-u="' + esc(u.username) + '">امسح الصورة</button>';
        }
        if (isStaff(me) && r !== ROLES.OWNER && (r !== ROLES.ADMIN || isOwner(me))) {
          acts += '<button class="btn sm ghost" type="button" data-act="newPass" data-u="' + esc(u.username) + '">كلمة سر جديدة</button>';
        }
        var missing = !BRANCH_LABEL[u.branch] || !MADHAB_NAME[u.madhab];
        return '<div class="arow"><span class="arow-av">' + avatarHTML({ display_name: u.display, avatar_url: u.avatar_url }, 'av') + '</span>' +
          '<b>' + esc(u.display) + (u.banned ? ' <span class="badge ban">موقوف</span>' : '') +
          (missing ? ' <span class="badge warn2">بيانات ناقصة</span>' : '') + '</b>' +
          '<span class="arow-lines">' +
          '<small class="al-id">' + branchLabel(u.branch) + ' · ' + madhabLabel(u.madhab) + ' · ' + u.points + ' نقطة</small>' +
          '<small>سجل: ' + joinedLabel(u.joined) + '</small>' +
          '<small>آخر دخول: ' + agoLabel(u.last_seen) + '</small>' +
          '</span>' +
          badgeHTML(u.joined, u.points, u.admin, r) +
          (acts ? '<span class="row" style="gap:6px;flex-wrap:wrap">' + acts + '</span>' : '') + '</div>';
      }).join('') + '</div>';
    } else if (admin.tab === 'p') {
      if (!subs.loaded) loadSubs();
      html += '<div class="card admin-list"><div class="arow"><b>الاشتراكات</b>' +
        '<span class="muted">' + (subs.enabled ? 'مفعّلة' : 'مقفولة') + '</span>' +
        '<button class="btn sm ' + (subs.enabled ? 'danger' : 'primary') + '" type="button" data-act="subsToggle" data-on="' + (subs.enabled ? '0' : '1') + '">' +
        (subs.enabled ? 'اقفل الاشتراكات' : 'فعّل الاشتراكات') + '</button></div>' +
        '<p class="tiny">لما تكون مقفولة، مفيش أي أثر للباقات في الموقع (لا زر ولا سعر ولا قفل). لما تتفتح، قسم «الباقات» بيظهر في صفحة الحساب والحدود بتتطبق.</p>' +
        (subs.plans ? subs.plans.map(function (p) {
          return '<div class="arow"><b>' + esc(p.name) + '</b><small>' + (p.price > 0 ? p.price + ' ' + esc(p.currency) + ' / ' + p.period_days + ' يوم' : 'مجاني') +
            ' · ' + esc(JSON.stringify(p.features || {})) + '</small></div>';
        }).join('') : '') + '</div>';
      if (admin.users) {
        html += '<div class="card admin-list"><div class="arow"><b>باقة أي حساب</b><span class="muted">تغيير يدوي، من غير دفع</span></div>' +
          admin.users.map(function (u) {
            return '<div class="arow"><b>' + esc(u.display) + '</b><small>@' + esc(u.username) + '</small>' +
              '<span class="row" style="gap:6px;flex-wrap:wrap">' +
              (u.username !== (me && me.username) ? '<button class="btn sm ghost" type="button" data-act="openDm" data-u="' + esc(u.username) + '">محادثة</button>' : '') +
              ['free', 'plus', 'pro'].map(function (pid) {
                return '<button class="btn sm ghost" type="button" data-act="setPlan" data-u="' + esc(u.username) + '" data-p="' + pid + '">' + planName(pid) + '</button>';
              }).join('') + '</span></div>';
          }).join('') + '</div>';
      }
    } else if (admin.tab === 'c') {
      if (!admin.chat) {
        db().chatList(0).then(function (r) {
          if (r && !r.offline && !r.error) { admin.chat = r; if (view === 'admin') render(); }
        });
        html += '<div class="board-skel"><span></span><span></span></div>';
      } else {
        html += '<div class="card admin-list"><div class="arow"><b>حالة الشات: ' + (admin.chat_open ? 'مفتوح' : 'مقفول') + '</b>' +
          '<button class="btn sm ' + (admin.chat_open ? 'danger' : 'primary') + '" type="button" data-act="chatToggle" data-open="' + (admin.chat_open ? '0' : '1') + '">' +
          (admin.chat_open ? 'اقفل الشات' : 'افتح الشات') + '</button></div>' +
          (admin.chat.length ? admin.chat.slice().reverse().map(function (m) {
            return '<div class="arow"><b>' + esc(m.display_name) + '</b><small>' + esc(m.body) + '</small>' +
              '<button class="btn sm danger" type="button" data-act="chatDel" data-id="' + m.id + '">حذف</button></div>';
          }).join('') : '<p class="tiny" style="padding:10px 0">مفيش رسايل لسه.</p>') + '</div>';
      }
    } else if (admin.tab === 'm') {
      html += '<form class="card add-form" id="admMat"><div class="grid2">' +
        '<div class="field"><label for="amSubj">المادة</label><input type="text" autocomplete="off" id="amSubj" placeholder="مثال: الفيزياء" required></div>' +
        '<div class="field"><label for="amChap">الباب (اختياري)</label><input type="text" autocomplete="off" id="amChap" placeholder="مثال: الباب الأول"></div></div>' +
        '<div class="field"><label for="amTitle">العنوان</label><input type="text" autocomplete="off" id="amTitle" placeholder="مثال: ملخص الباب الأول" required></div>' +
        '<div class="field"><label for="amUrl">اللينك</label><input type="url" id="amUrl" placeholder="https://…" inputmode="url" required></div>' +
        '<div class="field"><label for="amType">النوع</label><select id="amType"><option value="note">ملخص</option><option value="memo">مذكرة</option><option value="video">فيديو</option><option value="exam">امتحان</option></select></div>' +
        '<button class="btn primary" type="submit">أضف ملخص</button></form>';
      if (!admin.mats && !admin.matsLoading) loadAdminMats();
      if (admin.mats && admin.mats.length) {
        html += '<div class="card admin-list"><div class="arow"><b>الملخصات المنشورة</b><span class="muted">' + admin.mats.length + '</span></div>' +
          admin.mats.map(function (m) {
            return '<div class="arow"><b>' + esc(m.title) + '</b><small>' + esc(m.subject || 'عام') + (m.chapter ? ' · ' + esc(m.chapter) : '') + '</small>' +
              '<span class="row" style="gap:6px"><a class="btn sm ghost" href="' + esc(m.url) + '" target="_blank" rel="noopener">فتح</a>' +
              '<button class="btn sm danger" type="button" data-act="admMatDel" data-id="' + esc(m.id) + '">حذف</button></span></div>';
          }).join('') + '</div>';
      } else if (admin.mats && !admin.mats.length) {
        html += '<div class="card"><p class="tiny" style="margin:0">مفيش ملخصات منشورة لسه — أي ملخص تضيفه هنا بيظهر للطلبة على طول.</p></div>';
      }
    } else {
      html += '<form class="card add-form" id="admQ"><div class="grid2">' +
        '<div class="field"><label for="aqSubj">المادة</label><input type="text" autocomplete="off" id="aqSubj" placeholder="مثال: الفيزياء" required></div>' +
        '<div class="field"><label for="aqChap">الباب/الوحدة</label><input type="text" autocomplete="off" id="aqChap" placeholder="مثال: الباب الأول" required></div></div>' +
        '<div class="field"><label for="aqQ">السؤال</label><textarea id="aqQ" rows="2" placeholder="اكتب نص السؤال" required></textarea></div>' +
        '<div class="grid2"><div class="field"><label>1</label><input type="text" autocomplete="off" id="aq1" placeholder="الأول" required></div><div class="field"><label>2</label><input type="text" autocomplete="off" id="aq2" placeholder="التاني" required></div>' +
        '<div class="field"><label>3</label><input type="text" autocomplete="off" id="aq3" placeholder="التالت" required></div><div class="field"><label>4</label><input type="text" autocomplete="off" id="aq4" placeholder="الرابع" required></div></div>' +
        '<div class="field"><label for="aqCorrect">الإجابة الصح</label><select id="aqCorrect"><option value="0">1</option><option value="1">2</option><option value="2">3</option><option value="3">4</option></select></div>' +
        '<div class="field"><label for="aqWhy">شرح قصير</label><input type="text" autocomplete="off" id="aqWhy" placeholder="ليه دي الإجابة الصح؟"></div>' +
        '<button class="btn primary" type="submit">أضف سؤال</button></form>' + bulkHTML('admin');
    }
    html += footerHTML() + '</section>';
    return html;
  }

  function bindAdmin() {
    bindBulk();
    var rf = $('#rulesForm');
    if (rf) rf.addEventListener('submit', function (e) {
      e.preventDefault();
      var txt = $('#rulesText').value || '';
      db().setConfig('rules', txt).then(function (r) {
        if (!r || r.offline || r.error) { toast('مش قادر أحفظ دلوقتي'); return; }
        window.__rules = { value: txt };
        toast('اتحفظت القواعد');
      });
    });
    var qf = $('#admQ');
    if (qf) qf.addEventListener('submit', function (e) {
      e.preventDefault();
      db().saveQuestion({
        subject: $('#aqSubj').value.trim(), chapter: $('#aqChap').value.trim(), q: $('#aqQ').value.trim(),
        options: [$('#aq1').value.trim(), $('#aq2').value.trim(), $('#aq3').value.trim(), $('#aq4').value.trim()],
        correct: parseInt($('#aqCorrect').value, 10) || 0, why: $('#aqWhy').value.trim()
      }).then(function (r) {
        if (!r || r.offline || r.error) { toast('مش قادر أحفظ دلوقتي'); return; }
        toast('اتضاف السؤال'); admin.loaded = false; loadAdmin(); refreshContent();
      });
    });
    var mf = $('#admMat');
    if (mf) mf.addEventListener('submit', function (e) {
      e.preventDefault();
      db().saveMaterial({
        subject: $('#amSubj').value.trim(), chapter: $('#amChap').value.trim(), title: $('#amTitle').value.trim(),
        url: $('#amUrl').value.trim(), type: $('#amType').value
      }).then(function (r) {
        if (!r || r.offline || r.error) { toast('مش قادر أحفظ دلوقتي'); return; }
        toast('اتضاف الملخص'); admin.loaded = false; admin.mats = null; admin.matsLoading = false; loadAdmin(); refreshContent();
      });
    });
  }

  /* ===== كاش المحتوى: يفتح بسرعة من الجهاز، وبيتحدّث في الخلفية ===== */
  var CONTENT_KEY = 'tanwir.content.v2';
  /* الكاش مربوط بالشعبة: لو الطالب غيّر الشعبة ميشوفش محتوى الشعبة التانية من الكاش */
  function contentKey() { return CONTENT_KEY + ':' + (state.branch || 'all'); }
  var CONTENT_TTL = 15 * 60 * 1000;

  /* الكاش بيُعرض مهما كان عمره (بدل شاشة فاضية)، والتحديث بيحصل في الخلفية.
     لو المحتوى قديم جدًا بنعلّم عليه عشان الواجهة تقول إنه محفوظ. */
  function readContentCache() {
    try {
      var raw = localStorage.getItem(contentKey());
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (!o || !o.at || !o.data) return null;
      window.__contentAge = Date.now() - o.at;
      window.__contentStale = window.__contentAge > CONTENT_TTL;
      return o.data;
    } catch (e) { return null; }
  }
  function cacheAge() {
    try {
      var raw = localStorage.getItem(contentKey());
      if (!raw) return 1e12;
      var o = JSON.parse(raw);
      return o && o.at ? (Date.now() - o.at) : 1e12;
    } catch (e) { return 1e12; }
  }
  function writeContentCache(data) {
    try { localStorage.setItem(contentKey(), JSON.stringify({ at: Date.now(), data: data })); } catch (e) {}
  }

  function refreshContent() {
    if (!db()) return;
    var cached = readContentCache();
    if (cached) {
      window.__content = cached;
      if (view === 'materials' || view === 'assistant' || view === 'admin' || view === 'quiz' || view === 'plan') render();
    }
    var pull = function () {
      db().content(null, state.branch || null).then(function (r) {
        if (r && !r.offline && !r.error) {
          window.__content = r;
          writeContentCache(r);
          if (view === 'materials' || view === 'assistant' || view === 'admin' || view === 'quiz' || view === 'plan') render();
        }
      }).catch(function () {});
    };
    /* لو فيه نسخة محفوظة حديثة: منجيبش المحتوى تاني على طول، وبنحدّثه في وقت فراغ المتصفح */
    if (cached && cacheAge() < 120000) return;
    if (cached) {
      if (window.requestIdleCallback) requestIdleCallback(pull, { timeout: 2500 });
      else setTimeout(pull, 1200);
      return;
    }
    pull();
  }




  /* ============ الأسئلة المهمة ============ */
  var importantCache = { items: null, loading: false, keys: {} };

  function impKey(c, q) { return String(c || '') + '|' + String(q || '').replace(/\s+/g, ' ').trim(); }
  function isImp(q) {
    if (!q) return false;
    if (q.important === true) return true;
    return !!(importantCache.keys && importantCache.keys[impKey(q.c, q.q)]);
  }

  function loadImportant() {
    if (!db()) return;
    importantCache.loading = true;
    db().importantQ(null).then(function (rows) {
      importantCache.loading = false;
      importantCache.items = (!rows || rows.offline || rows.error) ? [] : rows;
      importantCache.keys = {};
      importantCache.items.forEach(function (r) { importantCache.keys[impKey(r.chapter, r.q)] = 1; });
      if (view === 'quiz') render();
    });
  }

  function startImportant() {
    var rows = impVisible();
    if (!rows.length) { toast('مفيش أسئلة مهمة لسه'); return; }
    var first = rows[0].subject || '';
    var sid = '';
    var CUR = window.CURRICULUM;
    if (CUR && CUR.list) CUR.list.forEach(function (x) { if (x.name === first) sid = x.id; });
    var list = rows.map(function (r, i) {
      return { id: 'imp-' + i, s: sid, c: r.chapter || '', q: r.q, o: r.options || [], a: r.correct,
               w: r.why || '', page: r.page || '', important: true, src: r.answer_source || '' };
    });
    quiz = { sid: sid, chapter: '', list: list, i: 0,
             answers: list.map(function () { return null; }), done: false, result: null };
    render();
  }

  /* ============ ملخصات الكتاب ============ */
  var topicsCache = { key: null, items: null, loading: false, err: '' };

  function topicTitle(t) {
    var s = String(t || '');
    var m = s.match(/\(([^)]*)\)\s*$/);
    if (m && m[1].indexOf(':') > -1) s = m[1].split(':').slice(1).join(':').trim();
    else if (s.indexOf(':') > -1) s = s.split(':').slice(-1)[0].trim();
    return s || t;
  }


  function cleanBody(s) {
    return String(s || '').replace(/[\[\]"“”]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function bodyHTML(s) {
    var raw = String(s || '');
    var parts = raw.indexOf('\n') > -1 ? raw.split('\n') : raw.split(/"\s*,\s*"/);
    parts = parts.map(cleanBody).filter(function (x) { return x.length > 4; });
    if (parts.length >= 2) {
      var LIMIT = 6;
      var out = '<ul class="tsum">' + parts.slice(0, LIMIT).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
      if (parts.length > LIMIT) {
        out += '<details class="tmore"><summary>المزيد (' + (parts.length - LIMIT) + ' نقطة)</summary>' +
          '<ul class="tsum">' + parts.slice(LIMIT).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></details>';
      }
      return out;
    }
    var t = cleanBody(raw);
    if (t.length < 12) return '';
    return '<p>' + esc(t) + '</p>';
  }

  function subjNameOf(id) {
    var c = (window.CURRICULUM && window.CURRICULUM.find) ? window.CURRICULUM.find(id) : null;
    if (c && c.name) return c.name;
    var s2 = subjectById(id);
    return (s2 && s2.name) || null;
  }

  function loadTopics(filter) {
    if (!db()) return;
    var name = filter === 'all' ? null : subjNameOf(filter);
    var key = filter + '|' + (name || '');
    if (topicsCache.loading && topicsCache.key === key) return;
    topicsCache.key = key;
    topicsCache.loading = true;
    db().topics(name, state.branch || null).then(function (rows) {
      topicsCache.loading = false;
      if (!rows || rows.offline) { topicsCache.err = 'مش قادر أجيب الملخصات دلوقتي'; topicsCache.items = []; }
      else if (rows.error) { topicsCache.err = 'حصل خطأ في تحميل الملخصات'; topicsCache.items = []; }
      else { topicsCache.err = ''; topicsCache.items = (rows || []).filter(function (t) { return !isHiddenSubject(t.subject) && madhabAllowed(t.subject); }); }
      if (view === 'materials' || view === 'cards') render();
    });
  }

  /* ===== فلترة الملخصات: مادة مخفية/بره الخطة/مذهب تاني، ومنع تكرار نفس الموضوع ===== */
  function topicVisibleList(list) {
    var seen = {}, out = [];
    (list || []).forEach(function (t) {
      if (!t) return;
      if (isHiddenSubject(t.subject)) return;
      if (!inCurriculum(t.subject)) return;
      if (!madhabAllowed(t.subject)) return;
      var k = normAr(t.subject) + '|' + normAr(t.chapter) + '|' + normAr(t.topic) + '|' + String(t.summary || '').length;
      if (seen[k]) return;
      seen[k] = 1; out.push(t);
    });
    return out;
  }
  /* اسم الكتاب الرسمي لما يكون مش متسجل في المحتوى (من ملفات المصدر الرسمية) */
  var BOOK_BY_SUBJECT = {
    'النحو': 'شرح ابن عقيل على ألفية ابن مالك — الجزء الثاني',
    'الصرف': 'الصرف اليسير في تصريف الأسماء',
    'البلاغة': 'البلاغة — الصف الثاني الثانوي الأزهري',
    'الفقه الحنفي': 'المختار من الاختيار لتعليل المختار — الجزء الثاني'
  };
  /* ============ فلاش كاردز: مراجعة سريعة من تعريفات الكتاب ============ */
  var cards = { list: null, i: 0, show: false, known: 0, filter: 'all', done: false };
  function cardsBuild(filter) {
    var items = topicVisibleList(topicsCache.items || []);
    var name = filter && filter !== 'all' ? subjNameOf(filter) : null;
    if (name) items = items.filter(function (t) { return t.subject === name; });
    var out = [];
    items.forEach(function (t) {
      (t.definitions || []).forEach(function (d) {
        var term = String(d.term || '').trim(), txt = String(d.text || '').trim();
        if (!term || txt.length < 15) return;
        out.push({
          term: term, text: txt, subject: t.subject,
          book: String(t.book || '').trim() || BOOK_BY_SUBJECT[t.subject] || '',
          page: d.page || t.pages || ''
        });
      });
    });
    return shuffleArr(out).slice(0, 20);
  }
  function cardsStart(filter) {
    cards.filter = filter || 'all';
    cards.list = cardsBuild(cards.filter);
    cards.i = 0; cards.show = false; cards.known = 0; cards.done = false;
  }
  function cardsHTML() {
    if (!topicsCache.items || topicsCache.key !== 'all|') {
      if (!topicsCache.loading) loadTopics('all');
      return '<section class="block" style="margin-top:6px"><div class="block-head"><h2>فلاش كاردز</h2></div>' +
        '<div class="card"><p class="tiny">بنجهّز الكروت…</p></div></section>';
    }
    if (!cards.list) cardsStart(cards.filter);
    var list = cards.list || [];
    var html = '<section class="block" style="margin-top:6px"><div class="block-head"><h2>فلاش كاردز</h2>' +
      '<span class="muted">' + (list.length ? (cards.done ? 'خلصت' : (cards.i + 1) + ' من ' + list.length) : '') + '</span></div>';
    if (!list.length) {
      return html + '<div class="card"><b>مفيش تعريفات كفاية</b>' +
        '<p class="tiny">الفلاش كاردز بتتبني من تعريفات المواضيع في كتاب المقرر. اختار مادة فيها تعريفات (زي النحو أو الصرف أو البلاغة).</p>' +
        '<button class="btn sm ghost" type="button" data-act="askGo" data-v="materials">رجوع للملخصات</button></div>' + footerHTML() + '</section>';
    }
    if (cards.done) {
      var pct = Math.round(cards.known / list.length * 100);
      return html + '<div class="card game-end"><b style="font-size:1.35rem">عرفت ' + cards.known + ' من ' + list.length + '</b>' +
        '<p class="tiny">' + (pct >= 70 ? 'تمام كده — راجع اللي فاتك تاني بعد شوية.' : 'المراجعة السريعة بتفرق — جرّب تاني بعد نص ساعة.') + '</p>' +
        '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">' +
        '<button class="btn primary sm" type="button" data-act="cardRestart">جرّب تاني</button>' +
        '<button class="btn sm ghost" type="button" data-act="askGo" data-v="materials">رجوع للملخصات</button></div></div>' + footerHTML() + '</section>';
    }
    var c = list[cards.i];
    return html + '<div class="fc-wrap">' +
      '<div class="fc-card' + (cards.show ? ' fl' : '') + '" data-act="cardFlip" role="button" tabindex="0" aria-label="اقلب الكارت">' +
        '<span class="fc-sub">' + esc(c.subject) + '</span>' +
        (cards.show
          ? '<p class="fc-def">' + esc(c.text) + '</p>' + (c.page ? '<span class="fc-src">ص ' + esc(c.page) + '</span>' : '')
          : '<b class="fc-term">' + esc(c.term) + '</b><span class="fc-hint">اضغط تشوف التعريف</span>') +
      '</div>' +
      (cards.show
        ? '<div class="fc-actions"><button class="btn sm ghost" type="button" data-act="cardNo">مش فاكرها</button>' +
          '<button class="btn sm primary" type="button" data-act="cardYes">عرفتها</button></div>'
        : '<p class="tiny" style="text-align:center">حاول تفتكر التعريف قبل ما تقلب الكارت.</p>') +
      '<button class="btn sm ghost" type="button" data-act="askGo" data-v="materials" style="margin-top:10px">خروج</button>' +
      '</div>' + footerHTML() + '</section>';
  }
  function cardAnswer(ok) {
    if (!cards.list || cards.done) return;
    if (ok) cards.known++;
    if (cards.i + 1 >= cards.list.length) { cards.done = true; cards.show = false; }
    else { cards.i++; cards.show = false; }
    render();
  }

  function topicsHTML(filter) {
    if (topicsCache.items === null && !topicsCache.loading) loadTopics(filter);
    var items = topicVisibleList(topicsCache.items || []);
    var name = filter === 'all' ? null : subjNameOf(filter);
    if (name) items = items.filter(function (t) { return t.subject === name; });

    var html = '<div class="tblock"><div class="tblock-head"><b>ملخصات من الكتاب</b>' +
      (items.length ? '<button class="btn sm ghost" type="button" data-act="goCards" data-f="' + esc(filter || 'all') + '">فلاش كاردز</button>' : '') +
      '<span class="muted">' + (items.length ? items.length + ' موضوع' : 'قيد المراجعة') + '</span></div>';
    if (topicsCache.err) html += '<div class="note warn"><div><b>الملخصات مش متاحة</b><span>' + esc(topicsCache.err) + '</span></div></div>';
    if (!items.length) {
      html += '<div class="note"><div><b>الملخصات قيد المراجعة</b><span>بنكتب ملخص كل موضوع من كتاب المقرر نفسه (بالنص والصفحة)، وأول ما يخلص بينزل هنا. لحد ساعتها بتضيف لينك أي ملخص تحت.</span></div></div></div>';
      return html;
    }
    /* نجمع: مادة ← وحدة (باب) ← دروس، عشان الأكورديون يبقى ٣ مستويات */
    var bySubj = [], sIdx = {};
    items.forEach(function (t) {
      var sn = t.subject || 'عام';
      if (!sIdx[sn]) { sIdx[sn] = { name: sn, items: [] }; bySubj.push(sIdx[sn]); }
      sIdx[sn].items.push(t);
    });
    var sOrder = (function () {
      var out = [];
      try {
        var C = window.CURRICULUM;
        if (C && C.branches) out = C.branches.science.subjects.concat(C.branches.arts.subjects).map(function (x) { return x.name; });
      } catch (e) {}
      if (!out.length) out = (state.subjects || []).map(function (x) { return x.name; });
      return out;
    })();
    bySubj.sort(function (a, b) {
      var ia = sOrder.indexOf(a.name), ib = sOrder.indexOf(b.name);
      return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
    });
    var single = bySubj.length === 1;
    function topicBodyHTML(t) {
      var defs = t.definitions || [];
      var qs = t.questions || [];
      var sum = String(t.summary || '').trim();
      return '<div class="tbody">' +
        bodyHTML(sum) +
        (defs.length ? '<ul class="tdefs">' + defs.map(function (d) {
          return '<li><b>' + esc(d.term || '') + '</b><span>' + esc(d.text || '') + '</span>' +
            (d.page ? '<i>ص ' + esc(d.page) + '</i>' : '') + '</li>';
        }).join('') + '</ul>' : '') +
        ((t.formulas || []).length ? '<ul class="tdefs tform">' + t.formulas.map(function (f) {
          return '<li><b>' + esc(f.name || 'قانون') + '</b><span class="fx">' + esc(f.formula || '') + '</span>' +
            (f.page ? '<i>ص ' + esc(f.page) + '</i>' : '') + '</li>';
        }).join('') + '</ul>' : '') +
        (qs.length ? '<p class="tiny">' + qs.length + ' سؤال من الكتاب' + (t.pages ? ' · صفحة ' + esc(t.pages) : '') + '</p>' : '') +
        (function () {
          var bk = String(t.book || '').trim() || BOOK_BY_SUBJECT[t.subject] || '';
          if (!bk && !t.pages) return '';
          return '<p class="tiny tsrc">' + (bk ? 'من كتاب المقرر — ' + esc(bk) : 'من كتاب المقرر') + (t.pages ? ' — صفحة ' + esc(t.pages) : '') + '</p>';
        })() +
        '</div>';
    }
    function unitsHTML(list) {
      var groups = [], index = {};
      list.forEach(function (t) {
        var key = t.chapter || 'موضوعات';
        if (!index[key]) { index[key] = { title: key, items: [] }; groups.push(index[key]); }
        index[key].items.push(t);
      });
      var out = '';
      groups.forEach(function (g) {
        var solo = g.items.length === 1 && (function () {
          function nt(x) {
            return String(x || '').replace(/[\u064B-\u0652\u0640]/g, '')
              .replace(/[\s«»"'.:،؛\-–—()\[\]]+/g, '').replace(/^[٠-٩0-9]+/, '');
          }
          var a = nt(topicTitle(g.items[0].topic)), b = nt(g.title);
          if (!a || !b) return false;
          return a === b || a.indexOf(b) >= 0 || b.indexOf(a) >= 0;
        })();
        if (solo) {
          var t1 = g.items[0];
          out += '<details class="topic topic-solo"><summary><b>' + esc(g.title) + '</b>' +
            (t1.pages ? '<span class="tpage">ص ' + esc(t1.pages) + '</span>' : '') + '</summary>' +
            topicBodyHTML(t1) + '</details>';
          return;
        }
        out += '<details class="tgroup"><summary><b>' + esc(g.title) + '</b>' +
          '<span class="muted">' + g.items.length + ' موضوع</span></summary>';
        g.items.forEach(function (t) {
          out += '<details class="topic"><summary><b>' + esc(topicTitle(t.topic)) + '</b>' +
            (t.pages ? '<span class="tpage">ص ' + esc(t.pages) + '</span>' : '') + '</summary>' +
            topicBodyHTML(t) + '</details>';
        });
        out += '</details>';
      });
      return out;
    }
    bySubj.forEach(function (sg) {
      if (single) { html += unitsHTML(sg.items); return; }
      html += '<details class="tsubj"><summary><b>' + esc(sg.name) + '</b>' +
        '<span class="muted">' + (function () {
          var seen = {}, n = 0;
          sg.items.forEach(function (t) { var k = t.chapter || 'موضوعات'; if (!seen[k]) { seen[k] = 1; n++; } });
          return n === 1 ? 'وحدة واحدة' : (n === 2 ? 'وحدتين' : n + ' وحدات');
        })() + '</span></summary>' + unitsHTML(sg.items) + '</details>';
    });
    return html + '</div>';
  }

  /* ============ شات المنصة ============ */
  /* ===== منشن @ ===== */
  /* تنسيق بسيط وآمن: **عريض**، _مائل_، `كود`، وسطر جديد. بيشتغل على نص مسطَّر (بعد esc) */
  function fmtText(t) {
    var s = String(t == null ? '' : t);
    s = s.replace(/`([^`\n]{1,120})`/g, '<code>$1</code>');
    s = s.replace(/\*\*([^*\n]{1,160})\*\*/g, '<b>$1</b>');
    s = s.replace(/(^|[\s(])_([^_\n]{1,160})_(?=[\s).,!؟،]|$)/g, '$1<i>$2</i>');
    s = s.replace(/\n/g, '<br>');
    return s;
  }

  function mentionHTML(body, myName) {
    var t = fmtText(esc(body || ''));
    var names = {};
    (chat.items || []).forEach(function (m) { if (m && m.display_name) names[m.display_name] = 1; });
    if (myName) names[myName] = 1;
    Object.keys(names).forEach(function (n) {
      var e = esc(n);
      if (!e) return;
      var safe = e.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      try {
        t = t.replace(new RegExp('@' + safe, 'g'), '<span class="mn' + (n === myName ? ' mn-me' : '') + '">@' + e + '</span>');
      } catch (err) {}
    });
    return t;
  }
  var mnPick = null;
  function mnClose() { if (mnPick && mnPick.parentNode) mnPick.parentNode.removeChild(mnPick); mnPick = null; }
  function mnToken(el) {
    if (!el) return null;
    var pos = el.selectionStart || 0;
    var m = el.value.slice(0, pos).match(/(^|\s)@([^\s@]{0,20})$/);
    return m ? { start: pos - m[2].length - 1, q: m[2] } : null;
  }
  /* كل الأعضاء المتاحين (الطلبة + فريق تنوير) — اللي في الغرفة الأول، وبعدهم الباقي.
     المحظورين مستبعدين من السيرفر أصلًا. */
  function mnLoad() {
    if (chat.membersLoaded || chat.membersLoading) return;
    if (!db() || !db().chatMembers) return;
    chat.membersLoading = true;
    db().chatMembers().then(function (r) {
      chat.membersLoading = false;
      chat.membersLoaded = true;
      chat.members = Array.isArray(r) ? r : [];
      if (view === 'chat' && grp.newOpen) render();
      if (chat.members.length) {
        var inRoom = {};
        (chat.items || []).forEach(function (m) { if (m && m.username) inRoom[m.username] = 1; });
        chat.members.sort(function (a, b) {
          var ra = inRoom[a.u] ? 1 : 0, rb = inRoom[b.u] ? 1 : 0;
          if (ra !== rb) return rb - ra;
          return (b.last_msg || 0) - (a.last_msg || 0);
        });
      }
    }).catch(function () { chat.membersLoading = false; });
  }
  function mnList(q) {
    mnLoad();
    var seen = {}, out = [];
    var ql = String(q || '').toLowerCase();
    function ok(n) { return !ql || n.toLowerCase().indexOf(ql) >= 0; }
    (chat.members || []).forEach(function (m) {
      var n = m && m.d;
      if (!n || seen[n]) return;
      if (me && m.u === me.username) return;
      seen[n] = 1;
      if (ok(n)) out.push(n);
    });
    if (!out.length) {
      (chat.items || []).forEach(function (m) {
        var n = m && m.display_name;
        if (!n || seen[n]) return;
        if (me && m.username === me.username) return;
        seen[n] = 1;
        if (ok(n)) out.push(n);
      });
    }
    return out.slice(0, 8);
  }
  function mnShow(el) {
    var tk = mnToken(el);
    if (!tk) { mnClose(); return; }
    var list = mnList(tk.q);
    if (!list.length) { mnClose(); return; }
    mnClose();
    var d = document.createElement('div');
    d.className = 'mnpick';
    d.id = 'mnPick';
    d.innerHTML = list.map(function (n) {
      return '<button type="button" data-n="' + esc(n) + '">@' + esc(n) + '</button>';
    }).join('');
    document.body.appendChild(d);
    mnPick = d;
    d.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('button[data-n]') : null;
      if (!b) return;
      var name = b.getAttribute('data-n');
      var tk2 = mnToken(el);
      var st = tk2 ? tk2.start : (el.selectionStart || 0);
      var pos = el.selectionStart || 0;
      el.value = el.value.slice(0, st) + '@' + name + ' ' + el.value.slice(pos);
      var np = st + name.length + 2;
      try { el.setSelectionRange(np, np); } catch (err) {}
      el.focus();
      mnClose();
    });
  }

  /* مسودة الكتابة: بتتحفظ قبل أي تحديث للصفحة وترجع تاني بعد ما تفتح */
  function draftHTML(id) {
    try {
      var v = sessionStorage.getItem('tanwir.draft.' + id) || '';
      if (v) { sessionStorage.removeItem('tanwir.draft.' + id); return esc(v); }
    } catch (e) {}
    return '';
  }
  var chat = { members: [], membersLoaded: false, membersLoading: false, full: false,
    search: { open: false, q: '', res: [], loading: false, t: null }, support: null, supportLoaded: false, supportLoading: false, items: [], lastId: 0, open: null, stateKnown: false, stateLoading: false, loading: false, loaded: false, timer: null, err: '', banned: false,
    peer: null, peerDisplay: '', threads: [], threadsLoaded: false, threadsLoading: false, dm: [], dmLast: 0, dmLoaded: false, dmLoading: false,
    unread: {}, unreadTotal: 0, pubUnread: 0, pubLast: 0 };

  /* سهم النزول لآخر الرسايل — يظهر بس لما تكون طالع فوق، وعليه عدّاد الجديد */
  var jumpBtn = null, jumpUpd = null;
  function jumpList() { return chat.peer ? (chat.dm || []) : (chat.items || []); }
  function jumpSeen() { return Number((chat.peer ? chat.dmSeen : chat.seenMax) || 0); }
  function jumpNoteSeen() {
    var mx = 0;
    jumpList().forEach(function (m) { if (m && Number(m.id) > mx) mx = Number(m.id); });
    if (chat.peer) { if (mx > (chat.dmSeen || 0)) chat.dmSeen = mx; }
    else if (mx > (chat.seenMax || 0)) chat.seenMax = mx;
  }
  function jumpUnseen() {
    var seen = jumpSeen(), n = 0;
    jumpList().forEach(function (m) { if (m && Number(m.id) > seen) n++; });
    return n;
  }
  function bindJumpDown(el) {
    if (jumpBtn && jumpBtn.parentNode) jumpBtn.parentNode.removeChild(jumpBtn);
    jumpBtn = null;
    if (!el) return;
    jumpBtn = document.createElement('button');
    jumpBtn.type = 'button';
    jumpBtn.className = 'jump-down';
    jumpBtn.setAttribute('aria-label', 'انزل لآخر الرسايل');
    jumpBtn.innerHTML = ico('arrowDown', 20);
    jumpBtn.style.display = 'none';
    document.body.appendChild(jumpBtn);
    function upd() {
      var gap = el.scrollHeight - el.scrollTop - el.clientHeight;
      jumpBtn.style.display = gap > 160 ? 'flex' : 'none';
      if (gap < 90) jumpNoteSeen();
      var n = gap > 160 ? jumpUnseen() : 0;
      if (n > 0) jumpBtn.setAttribute('data-n', n > 99 ? '99+' : String(n));
      else jumpBtn.removeAttribute('data-n');
    }
    jumpUpd = upd;
    el.addEventListener('scroll', upd);
    jumpBtn.addEventListener('click', function () {
      try { el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' }); } catch (e) { el.scrollTop = el.scrollHeight; }
      setTimeout(upd, 400);
    });
    upd();
  }

  /* المستخدم بيكتب؟ — وقتها مفيش أي إعادة رسم ولا تحديث تلقائي يلمس المربع */
  function chatTyping() {
    var a = document.activeElement;
    if (!a || !a.id) return false;
    return a.id === 'chatInput' || a.id === 'dmInput';
  }
  function nearBottom(el) {
    if (!el) return true;
    return (el.scrollHeight - el.scrollTop - el.clientHeight) < 90;
  }

  /* قلوب (كل الألوان) ثم وشوش ثم إيدين/إشارات ثم رموز شائعة — الشبكة بتلتف تلقائيًا */
  /* الأشهر ٦ اللي بتظهر على طول في قايمة التفاعل على الرسالة */
  var REACT_QUICK = ['\u2764\uFE0F', '\u{1F602}', '\u{1F44D}', '\u{1F525}', '\u{1F389}', '\u{1F62E}'];
  var REACTIONS = ['\u2764\uFE0F', '\u{1F9E1}', '\u{1F49B}', '\u{1F49A}', '\u{1F499}', '\u{1F49C}', '\u{1F5A4}', '\u{1F90D}',
    '\u{1F602}', '\u{1F60D}', '\u{1F970}', '\u{1F62E}', '\u{1F622}', '\u{1F621}', '\u{1F914}', '\u{1F605}', '\u{1F60E}',
    '\u{1F44D}', '\u{1F44F}', '\u{1F64F}', '\u{1F91D}', '\u270C\uFE0F', '\u{1F4AA}',
    '\u{1F525}', '\u{1F389}', '\u{1F4AF}', '\u2705', '\u2B50', '\u2728'];

  function sizeLabel(b) {
    var n = Number(b) || 0;
    if (n < 1024) return n + ' بايت';
    if (n < 1024 * 1024) return Math.round(n / 1024) + ' كيلو';
    return (Math.round(n / (1024 * 1024) * 10) / 10) + ' ميجا';
  }

  function fileUrl(m) {
    if (!m) return '';
    if (m.file_url) return m.file_url;
    if (!m.file_path) return '';
    var base = (window.TanwirDB && window.TanwirDB.baseUrl) || '';
    return base + '/storage/v1/object/public/tanwir-chat/' + m.file_path;
  }

  /* ===== استفتاءات ===== */
  var pollMap = {};
  var pollWho = {};
  function pollsFor(ids) {
    if (!db() || !db().pollsGet || !ids || !ids.length) return;
    db().pollsGet(ids).then(function (rows) {
      if (!rows || rows.error || rows.offline) return;
      rows.forEach(function (p) { if (p && p.ref_id) pollMap[p.ref_id] = p; });
      if (view === 'chat') { if (chat.peer) paintDm(); else paintChat(); }
    }).catch(function () {});
  }
  function pollReset() { try { pollMap = {}; } catch (e) {} }
  /* أي حساب اتحذف بيتحول اسمه لـ«طالب محذوف» بدل ما يختفي أو يبان اسمه القديم */
  function dispUser(u, fallback) {
    var v = String(u || '');
    if (!v) return fallback || 'طالب';
    if (v.indexOf('del_') === 0) return 'طالب محذوف';
    return v;
  }

  function pollHTML(msgId) {
    var p = pollMap[msgId];
    if (!p) return '';
    var opts = p.options || [];
    var total = p.total || 0;
    var counts = {};
    (p.choices || []).forEach(function (c) { counts[c] = (counts[c] || 0) + 1; });
    var mineList = (p.mine_list && p.mine_list.length) ? p.mine_list.map(Number) : (p.mine === null || p.mine === undefined ? [] : [Number(p.mine)]);
    var voted = mineList.length > 0;
    var show = true;
    var rows = opts.map(function (o, i) {
      var n = counts[i] || 0;
      var pct = total ? Math.round(n * 100 / total) : 0;
      var on = mineList.indexOf(i) >= 0;
      return '<button type="button" class="poll-opt' + (on ? ' on' : '') + '" data-act="pollVote" data-p="' + p.id + '" data-c="' + i + '"' + (p.closed ? ' disabled' : '') + '>' +
        (show ? '<span class="poll-fill" style="width:' + pct + '%"></span>' : '') +
        '<span class="poll-txt">' + esc(String(o)) + (on ? ' ' + ico('check', 14) : '') + '</span>' +
        (show ? '<b class="poll-pct">' + pct + '%</b>' : '') + '</button>';
    }).join('');
    var canClose = !p.closed && (p.author === (me && me.username) || isStaff(me));
    var voters = p.voters || [];
    var whoOpen = !!pollWho[p.id];
    var who = whoOpen ? opts.map(function (o, i) {
      var names = voters.filter(function (v) { return Number(v.c) === i; }).map(function (v) { return v.n; });
      if (!names.length) return '';
      return '<div class="poll-who"><b>' + esc(String(o)) + '</b>: ' + names.map(function (n) { return esc(n); }).join('، ') + '</div>';
    }).join('') : '';
    var whoBtn = (total > 0) ? '<button type="button" class="linkish poll-who-btn" data-act="pollWho" data-p="' + p.id + '">' + (whoOpen ? 'اخفي الأصوات' : 'شوف مين صوت') + '</button>' : '';
    return '<div class="poll" data-pid="' + p.id + '"><div class="poll-q">' + esc(p.question) + '</div>' + rows + who +
      '<div class="poll-foot">' + whoBtn + ' · ' + (total ? total + ' صوت' : 'لسه محدش صوّت') + (p.multi ? ' · تقدر تختار أكتر من إجابة' : '') + (p.closed ? ' · مقفول' : '') +
      (canClose ? ' · <button type="button" class="linkish" data-act="pollClose" data-p="' + p.id + '">اقفل الاستفتاء</button>' : '') + '</div></div>';
  }
  function openAttachMenu(kind) {
    var old = document.getElementById('attachMenu');
    if (old) old.remove();
    var el = document.createElement('div');
    el.id = 'attachMenu';
    el.className = 'msg-menu';
    el.innerHTML = '<div class="mm-sheet"><div class="mm-head">إرفاق</div>' +
      '<button class="mm-item" type="button" data-act="attachFile" data-kind="' + kind + '">صورة أو ملف</button>' +
      '<button class="mm-item" type="button" data-act="pollNew" data-kind="' + kind + '">استفتاء</button>' +
      '<button class="mm-item ghost" type="button" data-act="attachClose">تمام</button></div>';
    document.body.appendChild(el);
    el.addEventListener('click', function (e) { if (e.target === el) el.remove(); });
  }
  function openPollComposer(kind) {
    var old = document.getElementById('pollSheet');
    if (old) old.remove();
    var el = document.createElement('div');
    el.id = 'pollSheet';
    el.className = 'msg-menu';
    el.innerHTML = '<div class="mm-sheet poll-sheet"><div class="mm-head">استفتاء جديد</div>' +
      '<input id="pollQ" class="poll-in" maxlength="200" placeholder="اكتب سؤالك…" dir="auto">' +
      '<div id="pollOpts">' +
      [0, 1].map(function (i) { return '<input class="poll-in poll-opt-in" maxlength="80" placeholder="اختيار ' + (i + 1) + '" dir="auto">'; }).join('') +
      '</div>' +
      '<button class="mm-item" type="button" data-act="pollAddOpt" data-kind="' + kind + '">+ اختيار كمان</button>' +
      '<div class="poll-kind"><span class="tiny muted">نوع الإجابة</span>' +
      '<div class="seg poll-seg"><button type="button" class="on" data-act="pollMode" data-m="0">إجابة واحدة</button>' +
      '<button type="button" data-act="pollMode" data-m="1">أكتر من إجابة</button></div></div>' +
      '<button class="mm-item" type="button" data-act="pollSend" data-kind="' + kind + '">انشر الاستفتاء</button>' +
      '<button class="mm-item ghost" type="button" data-act="pollCancel">إلغاء</button></div>';
    document.body.appendChild(el);
    el.addEventListener('click', function (e) { if (e.target === el) el.remove(); });
  }

  function attachHTML(m) {
    if (!m || !m.file_path) return '';
    if (/^audio\//.test(m.file_type || '')) {
      return voiceBubbleHTML(fileUrl(m), m.file_size);
    }
    var isImg = /^image\//.test(m.file_type || '');
    if (isImg) {
      return '<button type="button" class="att-img-btn" data-act="imgView" data-url="' + esc(fileUrl(m)) + '">' +
        '<img class="att-img" src="' + esc(fileUrl(m)) + '" alt="' + esc(m.file_name || 'صورة') + '" loading="lazy"></button>';
    }
    return '<button type="button" class="att-file" data-act="openFile" data-url="' + esc(fileUrl(m)) + '">' +
      '<span class="att-ic">' + ico('file', 20) + '</span><span class="att-meta"><b>' + esc(m.file_name || 'ملف') + '</b>' +
      '<small>' + sizeLabel(m.file_size) + '</small></span></button>';
  }

  function quoteHTML(m) {
    if (!m || !m.reply_snippet) return '';
    var rid = m.reply_to || '';
    return '<button type="button" class="qt"' + (rid ? ' data-act="jumpTo" data-target="' + esc(String(rid)) + '"' : '') + '>' +
      '<b>' + esc(m.reply_name || 'رسالة') + '</b><span>' + esc(m.reply_snippet) + '</span></button>';
  }

  function replyBarHTML(kind) {
    var r = chat.reply;
    if (!r || r.kind !== kind) return '';
    return '<div class="reply-bar"><div class="rb-txt"><b>' + esc(r.name || 'رسالة') + '</b><span>' + esc(r.snippet || 'رسالة') + '</span></div>' +
      '<button type="button" class="rb-x" data-act="replyClear" aria-label="إلغاء الرد">×</button></div>';
  }

  function replyIdFor(kind) {
    var r = chat.reply;
    return (r && r.kind === kind) ? r.id : null;
  }

  /* أسماء اللي تفاعلوا — بنجيبها من السيرفر لما يكون فيه تفاعلات */
  function loadReactors(items) {
    if (!db() || !db().reactors) return;
    var ids = (items || []).filter(function (m) { return m && m.reactions && m.reactions.length; }).map(function (m) { return m.id; });
    if (!ids.length) return;
    var key = ids.join(',');
    if (chat.rxKey === key && chat.reactors) return;
    chat.rxKey = key;
    db().reactors(ids).then(function (r) {
      if (r && !r.error) { chat.reactors = r; if (view === 'chat' && !chat.peer) paintChat(); }
    }).catch(function () {});
  }

  function rxWho(id, anchor) {
    var old = document.getElementById('rxWho'); if (old) old.remove();
    var rows = (chat.reactors && chat.reactors[String(id)]) || [];
    if (!rows.length) return;
    var p = document.createElement('div');
    p.id = 'rxWho';
    p.className = 'rx-who';
    p.innerHTML = rows.map(function (r) {
      return '<div class="rx-who-row"><span class="rx-who-e">' + r.e + '</span><span class="rx-who-n">' + esc(r.d || 'طالب') + '</span></div>';
    }).join('');
    document.body.appendChild(p);
    var r0 = anchor.getBoundingClientRect();
    var w = p.offsetWidth, h = p.offsetHeight, vw = window.innerWidth, vh = window.innerHeight;
    var left = Math.max(8, Math.min(r0.left, vw - w - 8));
    var top = r0.top - h - 8;
    if (top < 8) top = Math.min(vh - h - 8, r0.bottom + 8);
    if (top + h > vh - 8) top = Math.max(8, vh - h - 8);
    p.style.left = left + 'px';
    p.style.top = Math.max(8, top) + 'px';
  }

  /* عارض صور كامل الشاشة — تكبير بالدوس، وإغلاق بالدوس بره أو Esc */
  function openImgView(url) {
    if (!url) return;
    var old = document.getElementById('imgView');
    if (old) old.remove();
    var d = document.createElement('div');
    d.id = 'imgView';
    d.className = 'imgview';
    d.innerHTML = '<button class="imgview-x" type="button" data-act="imgClose" aria-label="إغلاق">×</button>' +
      '<img src="' + esc(url) + '" alt="" class="imgview-img">';
    d.addEventListener('click', function (e) {
      if (e.target === d) { d.remove(); return; }
      var im = d.querySelector('.imgview-img');
      if (e.target === im) { im.classList.toggle('zoom'); }
    });
    document.body.appendChild(d);
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' || e.keyCode === 27) { var iv = document.getElementById('imgView'); if (iv) iv.remove(); }
  }, true);

  /* اختصارات الكيبورد (ديسكتوب): Esc يقفل المحادثة الكاملة/الخاصة، و/ يفتح البحث */
  document.addEventListener('keydown', function (e) {
    var tg = (e.target.tagName || '').toLowerCase();
    var typing = tg === 'input' || tg === 'textarea' || tg === 'select' || e.target.isContentEditable;
    if ((e.key === 'Escape' || e.keyCode === 27) && !typing) {
      if (document.getElementById('imgView')) return;
      if (chat.peer) { chat.peer = null; chat.peerDisplay = ''; chat.dm = []; chat.dmLast = 0; chat.dmLoaded = false; chat.full = false; render(); return; }
      if (chat.full) { chat.full = false; render(); return; }
    }
    if (e.key === '/' && !typing) {
      var s = document.querySelector('.conv-list input, input[type="search"], #askInput');
      if (s) { e.preventDefault(); s.focus(); }
    }
  }, true);

  function reactionsHTML(m, kind) {
    var rs = m.reactions || [];
    var mine = false;
    rs.forEach(function (r) { if (r.mine) mine = true; });
    var chips = rs.map(function (r) {
      return '<button type="button" class="rx' + (r.mine ? ' on' : '') + '" data-act="rxWho" data-kind="' + kind + '" data-id="' + m.id + '" title="مين تفاعل؟">' + r.e + '<b>' + r.n + '</b></button>';
    }).join('');
    return '<div class="rx-row">' + chips +
      '<button type="button" class="rx-add" data-act="reactOpen" data-kind="' + kind + '" data-id="' + m.id + '" aria-label="علّق على الرسالة">' +
        '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">' +
        '<circle cx="12" cy="12" r="8.4"></circle><path d="M8.8 14.3a4 4 0 0 0 6.4 0"></path>' +
        '<circle cx="9.3" cy="9.9" r=".85" fill="currentColor" stroke="none"></circle>' +
        '<circle cx="14.7" cy="9.9" r=".85" fill="currentColor" stroke="none"></circle></svg>' +
        '<span aria-hidden="true">+</span></button></div>';
  }

  /* ============ قائمة الرسالة بالضغط المطوّل ============ */
  var msgPress = null, msgTarget = null;

  function closeMsgMenu() {
    var m = document.getElementById('msgMenu');
    if (m) m.remove();
  }

  function openMsgMenu(row) {
    var kind = row.getAttribute('data-kind') || 'chat';
    var mine = row.classList.contains('mine') || row.classList.contains('me');
    var staff = me && isStaff(me);
    if (kind === 'bot') {
      var bEl = row.querySelector('.bubble');
      var bText = bEl ? bEl.textContent.replace(/\s+/g, ' ').trim() : '';
      var idx = parseInt(row.getAttribute('data-i'), 10);
      msgTarget = { id: idx, kind: 'bot', text: bText, mine: mine };
    } else {
      var id = parseInt(row.getAttribute('data-id'), 10);
      var pEl = row.querySelector('.bubble-in p') || row.querySelector('.bubble');
      var text = pEl ? pEl.textContent : '';
      if (!id) return;
      var uEl = row.querySelector('[data-u]');
      msgTarget = { id: id, kind: kind, text: text, mine: mine, who: (uEl && uEl.getAttribute('data-u')) || row.getAttribute('data-n') || '' };
    }
    var ic = {
      copy: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M15 5.5H6.5A2.5 2.5 0 0 0 4 8v8.5"/></svg>',
      share: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M18 14v4.5A1.5 1.5 0 0 1 16.5 20h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10"/></svg>',
      edit: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4l10-10a2.5 2.5 0 0 0-3.5-3.5L4.5 16.5 4 20Z"/></svg>',
      del: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M9.5 7V5h5v2M7 7l1 13h8l1-13M10.5 11v6M13.5 11v6"/></svg>',
      reply: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 7 4 12l5 5"/><path d="M4 12h9a6 6 0 0 1 6 6v1"/></svg>',
      info: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.6"/><path d="M12 11v5.4"/><circle cx="12" cy="7.9" r=".9" fill="currentColor" stroke="none"/></svg>',
      pin: ico('pin', 19)
    };
    var items = '';
    if (msgTarget.id || msgTarget.id === 0) items += '<button class="mm-item" type="button" data-act="mmReply"><span>رد</span>' + ic.reply + '</button>';
    if (msgTarget.kind !== 'bot' && (msgTarget.id || msgTarget.id === 0) && (msgTarget.kind === 'dm' || msgTarget.mine)) items += '<button class="mm-item" type="button" data-act="mmInfo"><span>معلومات الرسالة</span>' + ic.info + '</button>';
    if (msgTarget.text) items += '<button class="mm-item" type="button" data-act="mmCopy"><span>نسخ</span>' + ic.copy + '</button>';
    if (msgTarget.kind !== 'group') items += '<button class="mm-item" type="button" data-act="mmFwd"><span>مشاركة</span>' + ic.share + '</button>';
    /* التثبيت: المالك في العام، وأدمن الجروب في الجروب — الطالب مش شايفه خالص */
    if (canPinNow(msgTarget.kind) && (msgTarget.id || msgTarget.id === 0)) {
      items += '<button class="mm-item" type="button" data-act="mmPin"><span>تثبيت الرسالة</span>' + ic.pin + '</button>';
    }
    if (msgTarget.kind !== 'group' && mine && msgTarget.text) items += '<button class="mm-item" type="button" data-act="mmEditSheet"><span>تعديل</span>' + ic.edit + '</button>';
    /* صلاحيات الحذف (السيرفر بيفرض نفس القاعدة):
       صاحب الرسالة يحذفها، المالك يحذف أي رسالة، المشرف يحذف رسايل المشرفين والطلبة،
       ومحدش يقدر يحذف رسالة المالك غير المالك نفسه. */
    var myRole = me ? roleOf(me) : ROLES.STUDENT;
    var aRole = mine ? myRole : roleOfName(msgTarget.who);
    var canDel = !!mine || (aRole !== ROLES.OWNER && (myRole === ROLES.OWNER || (myRole === ROLES.ADMIN && (aRole === ROLES.ADMIN || aRole === ROLES.STUDENT))));
    if (canDel) {
      items += '<button class="mm-item danger" type="button" data-act="mmDel"><span>' + (mine ? 'حذف' : 'حذف للجميع') + '</span>' + ic.del + '</button>';
    }
    closeMsgMenu();
    var el = document.createElement('div');
    el.id = 'msgMenu';
    el.className = 'msg-menu';
    el.innerHTML = '<div class="mm-sheet">' + items + '<button class="mm-item ghost" type="button" data-act="mmClose">إلغاء</button></div>';
    document.body.appendChild(el);
    el.addEventListener('click', function (e) { if (e.target === el) closeMsgMenu(); });
  }

  function sheetShell(inner) {
    closeMsgMenu();
    var el = document.createElement('div');
    el.id = 'msgMenu';
    el.className = 'msg-menu';
    el.innerHTML = '<div class="mm-sheet">' + inner + '</div>';
    document.body.appendChild(el);
    el.addEventListener('click', function (e) { if (e.target === el) closeMsgMenu(); });
    return el;
  }

  function openMembersSheet() {
    var staff = me && isStaff(me);
    if (!staff) { sheetShell('<div class="mm-head">أعضاء </div><p class="tiny" style="text-align:center">قايمة الأعضاء بتظهر للمشرفين بس.</p><button class="mm-item ghost" type="button" data-act="mmClose">إلغاء</button>'); return; }
    if (!admin.loaded) {
      sheetShell('<div class="mm-head">أعضاء </div><p class="tiny" style="text-align:center;margin:12px 0">بنجهّز القايمة…</p><button class="mm-item ghost" type="button" data-act="mmClose">إغلاق</button>');
      var p = loadAdmin();
      if (p && p.then) p.then(function () { openMembersSheet(); });
      return;
    }
    var others = (admin.users || []).filter(function (u) { return u.username !== (me && me.username); })
      .slice().sort(function (a, b) { return String(a.display || a.username).localeCompare(String(b.display || b.username), 'ar'); });
    var inner = '<div class="mm-head">أعضاء  (' + others.length + ')</div>' +
      (others.length ? '' : '<p class="tiny" style="text-align:center;margin:10px 0">لسه مفيش أعضاء تانيين.</p>') +
      '<input type="search" id="pickSearch" class="pick-search" placeholder="دوّر على اسم…" aria-label="ابحث عن عضو" autocomplete="off">' +
      '<div class="pick-list" id="pickList">' + others.map(function (u) {
        return '<button class="pick-row" type="button" data-act="openDm" data-u="' + esc(u.username) + '">' +
          avatarHTML({ display_name: u.display || u.username, avatar_url: u.avatar_url }, 'av') +
          '<span class="pick-txt"><b>' + esc(displayOf(u)) + '</b></span></button>';
      }).join('') + '</div>' +
      '<button class="mm-item ghost" type="button" data-act="mmClose">إغلاق</button>';
    sheetShell(inner);
  }

  function openMsgInfo() {
    var t = msgTarget;
    if (!t) return;
    var inner = '<div class="mm-head">معلومات الرسالة</div>';
    inner += '<div class="mm-prev">' + esc(String(t.text || '').slice(0, 140) || 'رسالة') + '</div>';
    if (t.kind === 'dm') {
      var tk = chat.dmTicks || {};
      var read = (tk.read || 0) >= t.id, deliv = (tk.delivered || 0) >= t.id;
      inner += '<div class="info-row"><b>' + esc(chat.peerDisplay || chat.peer || '') + '</b><span>' +
        (read ? 'قرأها' : deliv ? 'وصلت، لسه مقراهاش' : 'لسه ماوصلتش') + '</span></div>';
    } else {
      var rs = (chat.reads || []).filter(function (r) { return r && Number(r.id) === Number(t.id); });
      var total = (admin.users || []).filter(function (u) { return u.username !== (me && me.username); }).length;
      inner += '<div class="info-row"><b>اتقرأت من</b><span>' + rs.length + (total ? ' من ' + total : '') + '</span></div>';
      if (rs.length) {
        inner += '<div class="info-list">' + rs.map(function (r) {
          return '<div class="info-row"><b>' + esc(r.d || 'طالب') + '</b><span>' + (r.at ? 'قرأها ' + timeOf(r.at) : 'قرأها') + '</span></div>';
        }).join('') + '</div>';
      }
      var notRead = (admin.users || []).filter(function (u) {
        return u.username !== (me && me.username) && !rs.some(function (r) { return r.u === u.username; });
      });
      if (notRead.length) {
        inner += '<div class="info-sub">لسه مفتحوهاش (' + notRead.length + ')</div><div class="info-list dim">' +
          notRead.map(function (u) { return '<div class="info-row"><b>' + esc(displayOf(u)) + '</b></div>'; }).join('') + '</div>';
      }
    }
    inner += '<button class="mm-item ghost" type="button" data-act="mmClose">إغلاق</button>';
    sheetShell(inner);
  }

  function openForwardSheet() {
    var t = msgTarget;
    if (!t) return;
    var threads = (chat.threads || []).slice(0, 12);
    var html = '<button class="mm-item" type="button" data-act="mmFwdGo" data-target="public">' + esc(communityName()) + '</button>';
    threads.forEach(function (th) {
      if (!th.peer || th.peer === (me && me.username)) return;
      html += '<button class="mm-item" type="button" data-act="mmFwdGo" data-target="dm:' + esc(th.peer) + '">' + esc(dispUser(th.peer, th.display || th.peer)) + '</button>';
    });
    closeMsgMenu();
    var el = document.createElement('div');
    el.id = 'msgMenu';
    el.className = 'msg-menu';
    el.innerHTML = '<div class="mm-sheet"><div class="mm-head">تبعت الرسالة فين؟</div>' + html +
      '<button class="mm-item ghost" type="button" data-act="mmClose">إلغاء</button></div>';
    document.body.appendChild(el);
    el.addEventListener('click', function (e) { if (e.target === el) closeMsgMenu(); });
  }

  document.addEventListener('pointerdown', function (e) {
    var row = e.target && e.target.closest ? e.target.closest('.chat-msg, .msg[data-kind]') : null;
    if (!row) return;
    if (msgPress) clearTimeout(msgPress);
    msgPress = setTimeout(function () { msgPress = null; openMsgMenu(row); }, 480);
  }, true);
  document.addEventListener('pointerup', function () { if (msgPress) { clearTimeout(msgPress); msgPress = null; } }, true);
  document.addEventListener('pointermove', function () { if (msgPress) { clearTimeout(msgPress); msgPress = null; } }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMsgMenu();
  });
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t && t.id === 'duelQ') {
      duel.q = t.value || '';
      clearTimeout(duel.timer);
      duel.timer = setTimeout(duelSearch, 350);
      return;
    }
    if (!t || t.id !== 'pickSearch') return;
    var box = document.getElementById('pickList');
    if (!box) return;
    var q = normAr(t.value);
    Array.prototype.forEach.call(box.querySelectorAll('.pick-row'), function (row) {
      row.style.display = (!q || normAr(row.textContent).indexOf(q) >= 0) ? '' : 'none';
    });
  });

  function seekVoice(host, clientX) {
    var wave = host.querySelector('.v-wave');
    if (!wave) return;
    var r = wave.getBoundingClientRect();
    var p = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
    if (voicePlaying !== host || !voiceAudio || !voiceAudio.duration) {
      var src = host.getAttribute('data-src');
      if (voiceAudio) { try { voiceAudio.pause(); } catch (e) {} }
      voiceAudio = new Audio(src); voicePlaying = host;
    }
    host.setAttribute('data-p', String(p));
    paintVoice(host);
    try { voiceAudio.currentTime = p * (voiceAudio.duration || 0); } catch (e) {}
    if (voiceAudio.paused) vToggle(host.querySelector('.v-play'));
  }
  document.addEventListener('pointerdown', function (e) {
    var wave = e.target && e.target.closest ? e.target.closest('.v-wave') : null;
    if (!wave) return;
    var host = wave.closest('.voice');
    if (!host) return;
    seekVoice(host, e.clientX);
  });

  document.addEventListener('change', function (e) {
    var t = e.target;
    if (!t || t.id !== 'cmFile' || !t.files || !t.files[0]) return;
    var f = t.files[0];
    if (!/^image\/(png|jpeg|webp)$/.test(f.type)) { toast('اختار صورة PNG أو JPG أو WebP'); t.value = ''; return; }
    if (f.size > 2 * 1024 * 1024) { toast('الصورة أكبر من ٢ ميجا — اختار صورة أصغر'); t.value = ''; return; }
    var fr = new FileReader();
    fr.onload = function () {
      var img = new Image();
      img.onload = function () {
        var max = 640, w = img.width, h = img.height;
        if (w > max || h > max) { var k = Math.min(max / w, max / h); w = Math.round(w * k); h = Math.round(h * k); }
        var cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        var cx = cv.getContext('2d');
        cx.fillStyle = '#FAF5EC'; cx.fillRect(0, 0, w, h);
        cx.drawImage(img, 0, 0, w, h);
        var out = cv.toDataURL('image/jpeg', 0.82);
        if (out.length > 380000) out = cv.toDataURL('image/jpeg', 0.62);
        admin.cmImg = out;
        toast('الصورة جاهزة — دوس حفظ');
        render();
      };
      img.onerror = function () { toast('الصورة مش مقروءة'); };
      img.src = fr.result;
    };
    fr.readAsDataURL(f);
    t.value = '';
  });

  document.addEventListener('contextmenu', function (e) {
    var row = e.target && e.target.closest ? e.target.closest('.chat-msg, .msg[data-kind]') : null;
    if (row) { e.preventDefault(); openMsgMenu(row); }
  });

  function chatReadCount(msgId, author) {
    var rs = chat.reads || [];
    var n = 0;
    for (var i = 0; i < rs.length; i++) {
      if (rs[i] && Number(rs[i].id) === Number(msgId)) n++;
    }
    return n;
  }
  function chatTick(msgId, author) {
    var n = chatReadCount(msgId, author);
    if (n > 0) {
      return '<svg class="dmtick read" viewBox="0 0 22 22" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="اتقرأت"><path d="M2.5 12.5l4 4 9-9"/><path d="M8.5 12.5l4 4 9-9"/></svg>' +
        '<span class="readcnt">اتقرأت من ' + n + '</span>';
    }
    return '<svg class="dmtick" viewBox="0 0 22 22" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="اتبعتت"><path d="M2.5 12.5l4 4 9-9"/></svg>';
  }

  /* فاصل اليوم بين الرسايل (اليوم / أمس / التاريخ) */
  function dayKeyOf(ts) {
    var d = new Date(ts || Date.now());
    return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();
  }
  var AR_DAYS = ['الأحد', 'الاتنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  function dayLabelOf(ts) {
    var d = new Date(ts || Date.now());
    var now = new Date();
    var k = dayKeyOf(ts), kn = dayKeyOf(now);
    if (k === kn) return 'اليوم';
    var y = new Date(now.getTime() - 86400000);
    if (k === dayKeyOf(y.getTime())) return 'أمس';
    return AR_DAYS[d.getDay()] + ' ' + d.getDate() + '/' + (d.getMonth() + 1);
  }
  function rowsWithDays(items, fn) {
    var out = [], last = '';
    (items || []).forEach(function (m) {
      var k = dayKeyOf(m.created_at);
      if (k !== last) { out.push('<div class="day-sep"><span>' + esc(dayLabelOf(m.created_at)) + '</span></div>'); last = k; }
      out.push(fn(m));
    });
    return out.join('');
  }

  /* رسالة عليها استفتاء: الكارت هو الرسالة — مفيش فقاعة نص مكررة فوقه */
  function pollBodyHTML(m, kind, mine) {
    var p = pollMap[m.id];
    var isDm = kind === 'dm';
    var body = isDm ? (m.b || '') : (m.body || '');
    var q = quoteHTML(m), at = attachHTML(m);
    var showBody = true;
    if (p) {
      var qq = String(p.question || '').trim();
      var t = String(body || '').trim();
      if (/^استفتاء[:：]/.test(t) || (qq && t === qq)) showBody = false;
    }
    var time = '<span class="cm-time">' + timeOf(isDm ? m.at : m.created_at) + (m.edited_at ? ' · اتعدلت' : '') +
      (mine ? (isDm ? dmTick(m.id) : chatTick(m.id, m.username)) : '') + '</span>';
    var txt = '';
    if (showBody && body) txt = isDm ? '<p dir="auto">' + fmtText(esc(body)) + '</p>' : '<p dir="auto">' + mentionHTML(body, me && me.display) + '</p>';
    if (q || at || txt) return '<div class="bubble"><div class="bubble-in">' + q + at + txt + time + '</div></div>';
    return '<div class="cm-time cm-time-solo">' + time.replace('<span class="cm-time">', '').replace('</span>', '') + '</div>';
  }

  function chatRow(m) {
    var staff = me && isStaff(me);
    var mine = me && m.username === me.username;
    var sep = (chat.firstNew && Number(m.id) === Number(chat.firstNew))
      ? '<div class="new-sep" id="newSep"><span>رسائل جديدة</span></div>' : '';
    return sep + '<div class="chat-msg' + (mine ? ' mine' : '') + '" data-id="' + m.id + '" data-kind="chat">' +
      '<button class="av-btn" type="button" data-act="openProfile" data-u="' + esc(m.username) + '" aria-label="بروفايل ' + esc(m.display_name || '') + '">' +
      avatarHTML({ display_name: m.display_name, avatar_url: m.avatar_url }, 'av sm' + (mine ? myFrameClass() : '')) + '</button>' +
      '<div class="cm-body"><div class="cm-top"><b class="cm-name" data-act="openProfile" data-u="' + esc(m.username) + '"' + (mine ? myNameStyle() : '') + '>' + esc(m.display_name) + '</b>' + badgeIconsFor(m.username) + roleBadge(m.role) + (mine ? myPerkBadge() + myTitleChip() : '') +
      '</div>' +
      pollBodyHTML(m, 'chat', mine) +
      reactionsHTML(m, 'chat') + pollHTML(m.id) + '</div>' +
      '</div>';
  }

  /* بحث في الشات */
  function searchPanelHTML() {
    var h = '<div class="csearch"><div class="csearch-row">' +
      '<input type="search" id="chatSearchIn" placeholder="ابحث في الشات…" autocomplete="off" value="' + esc(chat.search.q) + '">' +
      '<button class="btn sm ghost" type="button" data-act="chatSearchClose">إلغاء</button></div>' +
      '<div id="csearchBody">' + searchBodyHTML() + '</div></div>';
    return h;
  }
  function searchBodyHTML() {
    var q = (chat.search.q || '').trim();
    if (chat.search.loading) return '<p class="tiny">بيدوّر…</p>';
    if (q.length < 2) return '<p class="tiny">اكتب حرفين على الأقل.</p>';
    if (!chat.search.res.length) return '<p class="tiny">مفيش نتايج.</p>';
    return '<div class="csearch-list">' + chat.search.res.map(function (m) {
      return '<button type="button" class="csearch-item" data-act="chatSearchGo" data-id="' + m.id + '">' +
        '<b>' + esc(m.display_name || 'طالب') + '</b>' +
        '<span>' + esc((m.body || '').slice(0, 120)) + '</span>' +
        '<i>' + timeOf(m.created_at) + '</i></button>';
    }).join('') + '</div>';
  }
  function paintSearch() {
    var el = document.getElementById('csearchBody');
    if (el) el.innerHTML = searchBodyHTML();
  }
  function chatSearchRun() {
    var q = (chat.search.q || '').trim();
    if (q.length < 2) { chat.search.res = []; chat.search.loading = false; paintSearch(); return; }
    if (!db() || !db().chatSearch) return;
    chat.search.loading = true; paintSearch();
    var mine = chat.search.q;
    db().chatSearch(q).then(function (r) {
      if (mine !== chat.search.q) return;
      chat.search.res = Array.isArray(r) ? r : [];
      chat.search.loading = false;
      paintSearch();
    });
  }

  /* ===== تثبيت رسالة ===== */
  var pins = { pub: undefined, grp: {} };

  function canPinNow(kind) {
    if (!me) return false;
    if (kind === 'group') {
      if (isOwner(me)) return true;
      var adm = false;
      (grp.members || []).forEach(function (m) { if (me && m.username === me.username && m.role === 'admin') adm = true; });
      return adm;
    }
    if (kind === 'public') return isOwner(me);
    return false;
  }
  function pinScope() { return grp.cur ? ('group:' + grp.cur) : 'public'; }
  function loadPin(scope) {
    if (!db() || !db().pinGet) return;
    db().pinGet(scope).then(function (r) {
      if (!r || r.error) return;
      if (scope === 'public') pins.pub = r;
      else pins.grp[scope] = r;
      if (view === 'chat') render();
    }).catch(function () {});
  }
  function curPin() {
    var sc = pinScope();
    if (sc === 'public') { if (pins.pub === undefined) { pins.pub = null; loadPin('public'); } return pins.pub; }
    if (pins.grp[sc] === undefined) { pins.grp[sc] = null; loadPin(sc); }
    return pins.grp[sc];
  }
  function pinBarHTML(canPin) {
    var p = curPin();
    if (!p || !p.message_id) return '';
    return '<div class="pin-bar"><button type="button" class="pin-go" data-act="pinJump" data-id="' + p.message_id + '">' + ico('pin', 16) + ' ' + esc(p.name || '') + ': ' + esc(String(p.body || '').slice(0, 70)) + '</button>' +
      (canPin ? '<button type="button" data-act="pinClear" aria-label="إلغاء التثبيت">×</button>' : '') + '</div>';
  }

  /* ============ الجروبات ============ */
  var grp = { list: null, loaded: false, loading: false, cur: null, msgs: [], members: [], info: false,
    newOpen: false, newName: '', newSel: {}, timer: null, err: null, reply: null, q: '', mnOpen: false,
    quiz: null, qst: null, qt: null, qtick: null, qbusy: false, qerr: null, live: null, delAsk: false };

  function loadGroups() {
    if (!db() || !db().groupList || grp.loading) return;
    grp.loading = true;
    db().groupList().then(function (r) {
      grp.loading = false; grp.loaded = true;
      grp.list = (!r || r.error || r.offline) ? [] : (r || []);
      if (view === 'chat' && !chat.full && !chat.peer) render();
    }).catch(function () { grp.loading = false; grp.loaded = true; grp.list = []; });
  }

  function openGroup(id) {
    grp.cur = Number(id); grp.msgs = []; grp.info = false; grp.err = null;
    chat.full = false; chat.peer = null;
    render();
    loadGroupMsgs(0, true);
    loadGroupMembers();
    startGroupPoll();
    grp.live = null; checkLiveRoom();
  }

  function closeGroup() {
    stopGroupPoll();
    stopQuiz();
    grp.cur = null; grp.msgs = []; grp.members = []; grp.info = false;
    loadGroups();
    render();
  }

  function loadGroupMsgs(since, first) {
    if (!grp.cur || !db() || !db().groupMsgs) return;
    db().groupMsgs(grp.cur, since || 0).then(function (r) {
      if (!grp.cur) return;
      if (!r || r.error) { grp.err = (r && r.error) || 'net'; render(); return; }
      var arr = r || [];
      if (!since) grp.msgs = arr;
      else if (arr.length) grp.msgs = grp.msgs.concat(arr);
      grp.err = null;
      if (view === 'chat') render();
    }).catch(function () {});
  }

  function loadGroupMembers() {
    if (!grp.cur || !db() || !db().groupMembers) return;
    db().groupMembers(grp.cur).then(function (r) {
      if (!grp.cur || !r || r.error) return;
      grp.members = r || [];
      if (view === 'chat' && grp.info) render();
    }).catch(function () {});
  }

  function startGroupPoll() {
    stopGroupPoll();
    grp.timer = setInterval(function () {
      if (!grp.cur) { stopGroupPoll(); return; }
      var last = grp.msgs.length ? grp.msgs[grp.msgs.length - 1].id : 0;
      loadGroupMsgs(last, false);
    }, 4000);
  }
  function stopGroupPoll() { if (grp.timer) { clearInterval(grp.timer); grp.timer = null; } }

  function sendGroup(body) {
    if (!grp.cur || !body || !String(body).trim()) return;
    var b = String(body).trim();
    var rp = grp.reply ? grp.reply.id : null;
    grp.reply = null;
    db().groupSend(grp.cur, b, rp).then(function (r) {
      if (!r || r.error) { toast(r && r.error === 'closed' ? 'الجروب مقفول — الأدمن بس اللي يكتب' : 'مش قادر أبعت'); return; }
      loadGroupMsgs(grp.msgs.length ? grp.msgs[grp.msgs.length - 1].id : 0, false);
    });
  }

  function grpAvatarHTML(g) {
    if (g && g.avatar_url) return '<span class="arow-av"><img src="' + esc(g.avatar_url) + '" alt=""></span>';
    var ch = (g && g.name ? g.name.trim().charAt(0) : 'ج');
    return '<span class="arow-av conv-grp-av">' + esc(ch) + '</span>';
  }

  function grpListHTML() {
    if (!grp.loaded && !grp.loading) loadGroups();
    var list = grp.list || [];
    var html = '<div class="card" style="margin-bottom:12px"><div class="arow" style="border:0;padding:0 0 8px">' +
      '<b>الجروبات</b><span class="muted">' + (list.length ? list.length + ' جروب' : '') + '</span>' +
      '<button class="btn sm primary" type="button" data-act="groupNew" style="margin-inline-start:auto">+ جروب جديد</button></div>';
    if (grp.newOpen) {
      html += '<div class="grp-new">' +
        '<input type="text" id="grpName" placeholder="اسم الجروب" value="' + esc(grp.newName || '') + '" maxlength="40">' +
        '<div class="grp-pick">' + (chat.members || []).filter(function (m) { return m.u !== (me && me.username); }).slice(0, 40).map(function (m) {
          var on = !!grp.newSel[m.u];
          return '<button class="chip-btn' + (on ? ' on' : '') + '" type="button" data-act="grpPick" data-u="' + esc(m.u) + '">' + esc(m.d || 'طالب') + '</button>';
        }).join('') + '</div>' +
        '<div style="display:flex;gap:8px;margin-top:8px">' +
        '<button class="btn primary sm" type="button" data-act="grpCreate">إنشاء</button>' +
        '<button class="btn sm ghost" type="button" data-act="grpCancel">إلغاء</button></div></div>';
    }
    if (!grp.loaded) html += '<p class="tiny">بنحمّل الجروبات…</p>';
    else if (!list.length) html += '<p class="tiny" style="padding:6px 0">مفيش جروبات لسه — اعمل جروب لزمايلك.</p>';
    else html += list.map(function (g) {
      return '<button class="arow conv-row" type="button" data-act="openGroup" data-g="' + g.id + '" style="width:100%;text-align:right;background:none;border:0;border-top:1px solid rgba(0,0,0,.06);padding:10px 0;cursor:pointer">' +
        grpAvatarHTML(g) +
        '<b>' + esc(g.name) + (g.closed ? ' ' + ico('lock', 14) : '') + '</b>' +
        '<small>' + esc(String(g.last || (g.members + ' عضو')).slice(0, 44)) + '</small>' +
        '<span class="muted">' + (g.last_at ? timeOf(g.last_at) : '') + '</span></button>';
    }).join('');
    return html + '</div>';
  }


  /* ============ مسابقة الطلبة جوه الجروب ============ */
  function checkLiveRoom() {
    if (!grp.cur || !db() || !db().roomCurrent) return;
    db().roomCurrent(grp.cur).then(function (r) {
      if (!grp.cur) return;
      var room = r && r.room ? r.room : null;
      if (room !== grp.live) { grp.live = room; if (view === 'chat' && !grp.quiz) render(); }
    }).catch(function () {});
  }

  function stopQuiz() {
    if (grp.qt) { clearTimeout(grp.qt); grp.qt = null; }
    if (grp.qtick) { clearInterval(grp.qtick); grp.qtick = null; }
    grp.quiz = null; grp.qst = null; grp.qbusy = false; grp.qerr = null;
  }

  function openQuiz(room) {
    grp.quiz = room; grp.qst = null; grp.qerr = null; grp.qbusy = false;
    if (view === 'chat') render();
    quizLoad();
  }

  function quizLoad() {
    if (!grp.quiz || !db() || !db().roomState) return;
    var rid = grp.quiz;
    db().roomState(rid).then(function (st) {
      if (grp.quiz !== rid) return;
      if (!st || st.error) {
        grp.qerr = (st && st.error) || 'net';
        if (view === 'chat') render();
        return;
      }
      grp.qerr = null;
      grp.qst = st;
      if (view === 'chat') render();
      if (grp.qt) { clearTimeout(grp.qt); grp.qt = null; }
      if (st.status === 'live') {
        grp.qt = setTimeout(function () { quizLoad(); }, 1800);
      } else {
        grp.live = null;
      }
    }).catch(function () {
      if (grp.qt) { clearTimeout(grp.qt); grp.qt = null; }
      grp.qt = setTimeout(function () { quizLoad(); }, 4000);
    });
  }

  function quizAnswer(i) {
    if (grp.qbusy || !grp.quiz || !db() || !db().roomAnswer) return;
    if (grp.qst && grp.qst.my_choice !== null && grp.qst.my_choice !== undefined) return;
    grp.qbusy = true;
    db().roomAnswer(grp.quiz, i).then(function (r) {
      grp.qbusy = false;
      if (!r || r.error) {
        if (r && r.error === 'closed') toast('المسابقة خلصت');
        quizLoad();
        return;
      }
      if (grp.qst) grp.qst.my_choice = i;
      quizLoad();
    }).catch(function () { grp.qbusy = false; });
  }

  function quizStart() {
    if (!grp.cur || !db() || !db().roomStart) return;
    var b = document.getElementById('quizStartBtn');
    if (b) { b.disabled = true; b.innerHTML = 'بنبدأ…'; }
    db().roomStart(grp.cur, null).then(function (r) {
      if (!r || r.error) {
        toast(r && r.error === 'not_admin' ? 'الأدمن بس اللي يبدأ المسابقة' : (r && r.error === 'not_enough' ? 'الأسئلة لسه مش كفاية للمسابقة' : 'مش قادر أبدأ المسابقة'));
        if (b) { b.disabled = false; b.innerHTML = '<img src="contest-btn.svg?v=1" alt="" class="quiz-ico"> ابدأ مسابقة الطلبة'; }
        return;
      }
      openQuiz(r.id);
    }).catch(function () { if (b) { b.disabled = false; b.innerHTML = '<img src="contest-btn.svg?v=1" alt="" class="quiz-ico"> ابدأ مسابقة الطلبة'; } });
  }

  function quizRoomHTML() {
    var st = grp.qst;
    var head = '<div class="card quiz"><button class="btn sm ghost conv-back" type="button" data-act="quizExit">رجوع للجروب</button>' +
      '<div class="arow" style="border:0;padding:4px 0 8px">' +
      '<span class="arow-av conv-grp-av"><img src="contest-btn.svg?v=1" alt="" class="quiz-ico"></span>' +
      '<b>مسابقة الطلبة</b><span class="muted" id="quizHost">' + (st && st.host ? 'بدأها ' + esc(st.host) : '') + '</span></div>';
    if (grp.qerr) {
      return head + '<p class="tiny">' + (grp.qerr === 'not_member' ? 'انت مش عضو في الجروب ده' : 'مش قادر أجيب المسابقة دلوقتي') + '</p></div>';
    }
    if (!st) { return head + '<div class="board-skel"><span></span><span></span></div></div>'; }
    var total = st.total || 5, idx = (st.idx || 0) + 1;
    var done = st.status !== 'live';
    var html = head + '<div class="quiz-top"><span class="quiz-step">سؤال ' + idx + ' من ' + total + '</span>' +
      (done ? '<span class="quiz-done">خلصت</span>' : '<span class="quiz-secs" id="quizSecs">' + (st.secs_left != null ? st.secs_left : 30) + 'ث</span>') + '</div>';
    if (!done && st.question) {
      html += '<div class="quiz-q">' + esc(st.question.q || '') + '</div>';
      var opts = st.question.options || [];
      var mine = st.my_choice;
      var answered = (mine !== null && mine !== undefined);
      html += '<div class="quiz-opts">' + opts.map(function (o, i) {
        var cls = 'quiz-opt' + (answered && Number(mine) === i ? ' picked' : '');
        return '<button type="button" class="' + cls + '" data-act="quizPick" data-i="' + i + '"' + (answered ? ' disabled' : '') + '>' +
          '<span class="quiz-num">' + ['أ', 'ب', 'ج', 'د'][i] + '</span>' + esc(String(o)) + '</button>';
      }).join('') + '</div>';
      if (answered) html += '<p class="tiny quiz-wait">تم تسجيل إجابتك — باقي الطلبة لسه بيجاوبوا.</p>';
    }
    if (done) html += '<p class="tiny quiz-final">المسابقة خلصت — ده الترتيب النهائي.</p>';
    var players = st.players || [];
    html += '<div class="quiz-board">' + players.map(function (p, i) {
      return '<div class="quiz-prow' + (p.mine ? ' mine' : '') + '"><span class="quiz-rank">' + (i + 1) + '</span>' +
        '<b>' + esc(p.name || 'طالب') + '</b><span class="quiz-score">' + (p.score || 0) + '</span></div>';
    }).join('') + '</div>';
    if (!done && st.mine_host) html += '<p class="tiny">انت اللي بدأت المسابقة — الأسئلة بتتقدم لوحدها كل ٣٠ ثانية.</p>';
    html += '</div>';
    return html;
  }

  function groupRoomHTML() {
    if (grp.quiz) return quizRoomHTML();
    var g = (grp.list || []).filter(function (x) { return Number(x.id) === Number(grp.cur); })[0] || { name: 'جروب', members: (grp.members || []).length };
    var isAdmin = false;
    (grp.members || []).forEach(function (m) { if (me && m.username === me.username && m.role === 'admin') isAdmin = true; });
    var html = '<div class="card">' +
      '<button class="btn sm ghost conv-back" type="button" data-act="groupBack">رجوع</button>' +
      '<div class="arow" style="border:0;padding:6px 0">' +
      '<span class="arow-av conv-grp-av">' + esc((g.name || 'ج').trim().charAt(0)) + '</span>' +
      '<b>' + esc(g.name) + '</b>' +
      '<span class="muted">' + (grp.members || []).length + ' عضو' + (g.closed ? ' · مقفول' : '') + '</span>' +
      '<button class="btn sm ghost" type="button" data-act="groupInfo" style="margin-inline-start:auto">الأعضاء</button></div>' +
      '<div class="quiz-bar">' +
      (grp.live
        ? '<button class="btn sm primary" type="button" data-act="quizJoin"><img src="contest-btn.svg?v=1" alt="" class="quiz-ico"> مسابقة شغالة — انضم</button>'
        : (isAdmin ? '<button class="btn sm primary" type="button" data-act="quizStart" id="quizStartBtn"><img src="contest-btn.svg?v=1" alt="" class="quiz-ico"> ابدأ مسابقة الطلبة</button>' : '')) +
      '<span class="tiny">مسابقة الطلبة: ٥ أسئلة، ٣٠ ثانية للسؤال، والترتيب بيتحدث بعد كل سؤال.</span></div>';
    if (grp.info) {
      html += '<div class="grp-info">' + (grp.members || []).map(function (m) {
        var admin = m.role === 'admin';
        return '<div class="grp-mrow"><b>' + esc(m.display_name || 'طالب') + '</b>' +
          (admin ? ' <span class="badge">أدمن</span>' : '') +
          (isAdmin && !admin ? '<button class="btn sm ghost" type="button" data-act="grpRemove" data-u="' + esc(m.username) + '">شيل</button>' : '') +
          '</div>';
      }).join('') +
        (isAdmin ? '<button class="btn sm" type="button" data-act="grpAddPick">أضف عضو</button>' : '') +
        (isAdmin ? '<button class="btn sm ghost" type="button" data-act="grpToggle" data-c="' + (g.closed ? '0' : '1') + '">' + (g.closed ? 'افتح الجروب' : 'اقفل الجروب') + '</button>' : '') +
        '<button class="btn sm ghost" type="button" data-act="grpLeave">اخرج من الجروب</button>' +
        (isOwnerMe() ? '<button class="btn sm danger" type="button" data-act="grpDelete">' + (grp.delAsk ? 'متأكد؟ اضغط تاني' : 'حذف الجروب') + '</button>' : '') +
        '</div>';
    }
    html += '<div class="grp-tools"><input type="search" id="grpSearch" placeholder="بحث في الجروب…" value="' + esc(grp.q || '') + '" aria-label="بحث في الجروب">' +
      '<button class="btn sm ghost" type="button" data-act="grpMention">＠ منشن</button></div>';
    if (grp.mnOpen) {
      html += '<div class="grp-pick">' + (grp.members || []).filter(function (m) { return !me || m.username !== me.username; }).map(function (m) {
        return '<button class="chip-btn" type="button" data-act="grpMnPick" data-n="' + esc(m.display_name || 'طالب') + '">' + esc(m.display_name || 'طالب') + '</button>';
      }).join('') + '</div>';
    }
    var _msgs = grp.q ? grp.msgs.filter(function (m) { return String(m.body || '').indexOf(grp.q) >= 0; }) : grp.msgs;
    html += pinBarHTML(isAdmin);
    html += '<div class="chat-list">' + (_msgs.length ? _msgs.map(function (m) {
      var mine = me && m.username === me.username;
      return '<div class="chat-msg' + (mine ? ' mine' : '') + '" data-kind="group" data-id="' + m.id + '" data-n="' + esc(m.display_name || 'طالب') + '">' +
        (mine ? '' : '<span class="cm-who">' + esc(m.display_name || 'طالب') + '</span>') +
        (m.reply_name ? '<span class="cm-reply">' + ico('reply', 13) + ' ' + esc(m.reply_name) + ': ' + esc(String(m.reply_snippet || '').slice(0, 40)) + '</span>' : '') +
        '<div class="bubble">' + fmtText(esc(m.body || '')) + '</div>' +
        '<span class="cm-time">' + timeOf(m.created_at) + '</span>' +
        '<span class="cm-acts">' +
        '<button type="button" data-act="grpReply" data-id="' + m.id + '" data-n="' + esc(m.display_name || 'طالب') + '" data-b="' + esc(String(m.body || '').slice(0, 40)) + '">رد</button>' +
        '<button type="button" data-act="grpReact" data-id="' + m.id + '" aria-label="تفاعل">' + ico('heart', 18) + '</button>' +
        '</span></div>';
    }).join('') : '<p class="tiny">' + (grp.q ? 'مفيش رسايل فيها «' + esc(grp.q) + '»' : 'مفيش رسايل لسه — ابدأ الكلام.') + '</p>') + '</div>' +
      (grp.reply ? '<div class="reply-bar"><span>رد على ' + esc(grp.reply.n) + ': ' + esc(grp.reply.b) + '</span><button type="button" data-act="grpReplyCancel">×</button></div>' : '') +
      '<form class="chat-form" id="grpForm" autocomplete="off"><input type="text" id="grpInput" placeholder="اكتب في الجروب…" aria-label="رسالة الجروب">' +
      '<button class="btn primary sm" type="submit">إرسال</button></form></div>';
    return html;
  }

  /* ===== مجتمع المنصة: الاسم والصورة من الإعدادات ===== */
  var community = { name: 'مجتمع المنصة', avatar: 'community.svg' };


  function communityName() { return (community.name || 'مجتمع المنصة'); }
  function communityAvatar() { return community.avatar || 'community.svg'; }

  function loadCommunity() {
    if (!db() || !db().configGet) return;
    db().configGet('community').then(function (r) {
      if (!r || r.offline || r.error) return;
      var v = r.value;
      if (typeof v === 'string') { try { v = JSON.parse(v); } catch (e) { v = null; } }
      if (v && v.name) { community.name = String(v.name).slice(0, 40); }
      if (v && v.avatar) { community.avatar = String(v.avatar).slice(0, 400000); }
      if (view === 'chat' || view === 'admin') render();
    }).catch(function () {});
  }

  function chatHTML() {
    var staff = me && isStaff(me);
    if (me && chat.items && chat.items.length) loadBadgeMap(chat.items.map(function (m) { return m.username; }));
    var html = '<section class="block chat-block" style="margin-top:6px"><div class="block-head"><h2>شات المنصة</h2>' +
      '<span class="muted">' + (chat.peer ? 'محادثة خاصة' : (chat.open === null ? '…' : (chat.open ? 'مفتوح' : 'مقفول'))) + '</span>' +
      '<button class="chip-btn" type="button" data-act="chatSearchOpen" aria-label="بحث في الشات" style="margin-inline-start:auto">' +
      '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="11" cy="11" r="6.4"/><path d="M15.8 15.8 21 21"/></svg></button></div>';
    if (!me) {
      if (db() && db().session) {
        return html + '<div class="card"><div class="board-skel"><span></span><span></span><span></span></div></div>' + footerHTML() + '</section>';
      }
      return html + '<div class="note"><div><b>الشات للأعضاء</b><span>سجّل دخول عشان تشارك في الشات.</span>' +
        '<button class="btn sm primary" type="button" data-act="goProfile" style="margin-top:8px">تسجيل الدخول</button></div></div>' +
        footerHTML() + '</section>';
    }
    var openHTML = chat.peer ? dmThreadHTML() : (chat.full ? globalRoomHTML(staff) : (grp.cur ? groupRoomHTML() : ''));
    html += '<div class="conv-wrap' + ((chat.peer || chat.full || grp.cur) ? ' is-full' : '') + '">' +
      '<div class="conv-list">' + dmListHTML(staff) + (chat.search.open ? searchPanelHTML() : '') + '</div>' +
      '<div class="conv-open">' + openHTML + '</div></div>';
    return html + footerHTML() + '</section>';
  }

  /* ===== عدّاد غير المقروء + شارة الهيدر ===== */
  /* ===== صوت الإشعار ===== */
  var SND_KEY = 'tanwir.sound';
  function sndOn() {
    try { var v = localStorage.getItem(SND_KEY); return v === null ? true : v === '1'; } catch (e) { return true; }
  }
  function sndSet(v) { try { localStorage.setItem(SND_KEY, v ? '1' : '0'); } catch (e) {} }
  var sndCtx = null, sndArmed = false, sndLast = 0;
  function sndArm() {
    if (sndArmed) return;
    sndArmed = true;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) sndCtx = new AC();
      if (sndCtx && sndCtx.state === 'suspended') sndCtx.resume();
    } catch (e) { sndCtx = null; }
  }
  function sndPing() {
    if (!sndOn() || !sndCtx) return;
    var now = Date.now();
    if (now - sndLast < 1500) return;
    sndLast = now;
    try {
      if (sndCtx.state === 'suspended') sndCtx.resume();
      var t0 = sndCtx.currentTime;
      [[880, 0], [1180, 0.12]].forEach(function (p) {
        var o = sndCtx.createOscillator(), g = sndCtx.createGain();
        o.type = 'sine'; o.frequency.value = p[0];
        g.gain.setValueAtTime(0.0001, t0 + p[1]);
        g.gain.exponentialRampToValueAtTime(0.11, t0 + p[1] + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + p[1] + 0.16);
        o.connect(g); g.connect(sndCtx.destination);
        o.start(t0 + p[1]); o.stop(t0 + p[1] + 0.18);
      });
    } catch (e) {}
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
    document.addEventListener(ev, sndArm, { once: true, passive: true });
  });

  function loadUnread() {
    if (!db() || !db().dmUnread || !window.TanwirDB || !window.TanwirDB.session) return;
    db().dmUnread().then(function (rows) {
      var map = {}, total = 0;
      (rows || []).forEach(function (r) { if (r && r.peer) { map[r.peer] = r.n || 0; total += r.n || 0; } });
      if (total > (chat.dmUnreadTotal || 0)) sndPing();
      chat.unread = map; chat.dmUnreadTotal = total;
      paintUnread();
    }).catch(function () {});
    /* الشات العام: عدد الرسايل اللي بعد آخر رسالة شافها الطالب (محفوظ على السيرفر) */
    if (db().chatUnread) db().chatUnread().then(function (r) {
      if (r && typeof r.n === 'number') { if (r.n > (chat.pubUnread || 0)) sndPing(); chat.pubUnread = r.n; if (r.last_id) chat.pubLast = r.last_id; }
      paintUnread();
      if (view === 'chat') paintPubBadge();
    }).catch(function () {});
  }

  /* الطالب شايف الشات العام دلوقتي؟ → أي رسالة جديدة تتحسب مقروءة على طول */
  function chatPublicVisible() {
    return view === 'chat' && !chat.peer && !document.hidden;
  }

  function markChatRead() {
    if (!db() || !db().chatMark || !window.TanwirDB || !window.TanwirDB.session) return;
    /* زي واتس: «مقروء» بتتحسب لما المستخدم يكون واقف في آخر الشات فعلًا */
    var _lst = document.getElementById('chatList');
    if (_lst && !nearBottom(_lst)) return;
    var upto = chat.lastId || 0;
    if (!upto) return;
    /* بنعلّم "مقروء" مرة واحدة لكل رسالة جديدة — قبل كده كان بيتبعت مع كل رسمة صفحة */
    if (upto > (chat.markedUpTo || 0)) { chat.markedUpTo = upto; db().chatMark(upto); }
    chat.pubUnread = 0;
    try { localStorage.setItem('tanwir.chat.seen', String(upto)); } catch (e) {}
    paintUnread();
    paintPubBadge();
  }

  function paintPubBadge() {
    var el = document.getElementById('pubUnread');
    if (!el) return;
    var n = chat.pubUnread || 0;
    if (!n) { el.textContent = ''; el.style.display = 'none'; return; }
    el.style.display = 'inline-block';
    el.textContent = n > 9 ? '9+' : String(n);
  }

  function paintUnread() {
    var btn = document.getElementById('chatBtn');
    if (!btn) return;
    var b = btn.querySelector('.ubadge');
    /* الشارة = عدد المحادثات اللي فيها رسايل جديدة، مش عدد الرسايل */
    var convs = 0;
    if ((chat.pubUnread || 0) > 0) convs++;
    Object.keys(chat.unread || {}).forEach(function (k) { if ((chat.unread[k] || 0) > 0) convs++; });
    var total = convs;
    if (!total) { if (b) b.remove(); return; }
    if (!b) {
      b = document.createElement('span');
      b.className = 'ubadge';
      b.style.cssText = 'position:absolute;top:-4px;left:-4px;min-width:16px;height:16px;padding:0 4px;border-radius:9px;background:#B3261E;color:#fff;font-size:10px;line-height:16px;text-align:center;font-weight:700';
      btn.style.position = 'relative';
      btn.appendChild(b);
    }
    b.textContent = total > 9 ? '9+' : String(total);
  }

  function loadSupport() {
    if (!db() || !db().supportList) return;
    chat.supportLoading = true;
    db().supportList().then(function (r) {
      chat.supportLoading = false;
      chat.supportLoaded = true;
      chat.support = (!r || r.offline || r.error || !Array.isArray(r)) ? [] : r;
      if (view === 'chat' && !chatTyping()) render();
    });
  }

  /* ===== المحادثات الخاصة ===== */
  function dmListHTML(staff) {
    if (!chat.threadsLoaded && !chat.threadsLoading) loadThreads();
    var isTeam = !!(me && me.username === 'tanwir_team');
    if (isTeam && !chat.supportLoaded && !chat.supportLoading) loadSupport();
    var html = '';
    if (!isTeam) {
      html += '<div class="card support-cta"><div><b>محتاج مساعدة؟</b><span>كلّم فريق تنوير — حساب أو عطل أو أي مشكلة في المنصة، وحد من الفريق يرد عليك هنا.</span></div>' +
        '<button class="btn primary sm" type="button" data-act="openDm" data-u="tanwir_team">كلّم فريق تنوير</button></div>';
    } else {
      var sup = chat.support || [];
      html += '<div class="card"><div class="arow" style="border:0;padding:0 0 8px"><b>صندوق فريق تنوير</b>' +
        '<span class="muted">' + (chat.supportLoaded ? (sup.filter(function (t) { return t.status !== 'closed'; }).length + ' مفتوحة من ' + sup.length) : '') + '</span></div>';
      if (!chat.supportLoaded) html += '<p class="tiny">بنحمّل التذاكر…</p>';
      else if (!sup.length) html += '<p class="tiny">مفيش رسايل دعم لسه.</p>';
      else html += sup.map(function (t) {
        var closed = t.status === 'closed';
        return '<div class="support-row' + (closed ? ' closed' : '') + '">' +
          '<button class="sr-main" type="button" data-act="openDm" data-u="' + esc(t.student) + '">' +
          '<b>' + esc(dispUser(t.student, t.display || t.student)) + '</b>' +
          '<small>' + esc(String(t.last_text || '').slice(0, 48)) + '</small>' +
          '<span class="sr-meta">' + (t.last_from === 'team' ? 'آخر رد: الفريق' : 'آخر رسالة: الطالب') + ' · ' + timeOf(t.last_at) + '</span></button>' +
          '<button class="btn sm ' + (closed ? 'ghost' : 'primary') + '" type="button" data-act="supportToggle" data-u="' + esc(t.student) + '" data-s="' + (closed ? 'open' : 'closed') + '">' + (closed ? 'افتح' : 'اقفل') + '</button></div>';
      }).join('');
      html += '</div>';
    }
    /* مدخل ثابت لمسابقة الطلبة — باين في الشات على الكمبيوتر والموبايل */
    var gsel = null, firstG = (grp.list || [])[0] || null, myAdmin = false;
    (grp.list || []).forEach(function (g) { if (grp.cur && Number(g.id) === Number(grp.cur)) gsel = g; });
    if (grp.cur) { (grp.members || []).forEach(function (m) { if (me && m.username === me.username && m.role === 'admin') myAdmin = true; }); }
    var ctaBtn;
    if (grp.live) {
      ctaBtn = '<button class="btn sm primary" type="button" data-act="quizJoin"><img src="contest-btn.svg?v=1" alt="" class="quiz-ico"> مسابقة شغالة — انضم</button>';
    } else if (gsel && myAdmin) {
      ctaBtn = '<button class="btn sm primary" type="button" data-act="quizStart"><img src="contest-btn.svg?v=1" alt="" class="quiz-ico"> ابدأ مسابقة الطلبة</button>';
    } else if (gsel) {
      ctaBtn = '<button class="btn sm ghost" type="button" data-act="openGroup" data-g="' + gsel.id + '">افتح مسابقة الجروب</button>';
    } else if (firstG) {
      ctaBtn = '<button class="btn sm primary" type="button" data-act="openGroup" data-g="' + firstG.id + '"><img src="contest-btn.svg?v=1" alt="" class="quiz-ico"> مسابقة الطلبة</button>';
    } else {
      ctaBtn = '<button class="btn sm" type="button" data-act="groupNew">اعمل جروب وابدأ مسابقة</button>';
    }
    html += '<div class="card contest-cta"><img src="contest.svg?v=1" alt="" class="cta-ico">' +
      '<div class="cta-tx"><b>مسابقة الطلبة</b><span>٥ أسئلة سريعة في الجروب، ٣٠ ثانية للسؤال، والترتيب بيتحدث بعد كل سؤال.</span></div>' +
      ctaBtn + '</div>';
    html += grpListHTML();
    var pubUn = chat.pubUnread || 0;
    var pubLast = (chat.items && chat.items.length) ? chat.items[chat.items.length - 1] : null;
    html += '<div class="card" style="margin-bottom:12px"><div class="arow" style="border:0;padding:0 0 8px">' +
      '<b>' + (isTeam ? 'كل المحادثات' : 'المحادثات') + '</b><span class="muted">' + ((chat.threads || []).length ? (chat.threads.length + ' محادثة') : '') + '</span></div>';
    html += '<button class="arow conv-row" type="button" data-act="openPublic" style="width:100%;text-align:right;background:none;border:0;border-top:1px solid rgba(0,0,0,.06);padding:10px 0;cursor:pointer">' +
      '<span class="arow-av conv-pub-av"><img src="' + esc(communityAvatar()) + '" alt="" data-act="avView" data-src="' + esc(communityAvatar()) + '" role="button" tabindex="0" aria-label="تكبير الصورة"></span>' +
      '<b>' + esc(communityName()) + '</b><small>' + esc(pubLast ? ((pubLast.display_name || '') + ': ' + String(pubLast.body || (pubLast.file_name ? 'مرفق' : '')).slice(0, 40)) : 'شات كل الطلبة') + '</small>' +
      (pubUn ? '<span class="conv-un">' + (pubUn > 9 ? '9+' : pubUn) + '</span>' : '') +
      '<span class="muted">' + (pubLast ? timeOf(pubLast.created_at) : '') + '</span></button>';
    if (!chat.threadsLoaded) {
      html += '<p class="tiny">بنحمّل المحادثات…</p></div>';
    } else if (!(chat.threads || []).length) {
      html += '<p class="tiny" style="padding:6px 0">لسه مفيش محادثات — أول ما زمايلك يسجلوا هيظهروا هنا.</p></div>';
    } else {
      html += (chat.threads || []).filter(function (t) { return t.peer && (!me || t.peer !== me.username); }).map(function (t) {
        var un = (chat.unread || {})[t.peer] || 0;
        return '<button class="arow" type="button" data-act="openDm" data-u="' + esc(t.peer) + '" style="width:100%;text-align:right;background:none;border:0;border-top:1px solid rgba(0,0,0,.06);padding:10px 0;cursor:pointer">' +
          '<span class="arow-av">' + avatarHTML({ display_name: t.display || 'طالب', avatar_url: t.avatar_url }, 'av') + '</span>' +
          '<b>' + esc(dispUser(t.peer, t.display || 'طالب')) + ownerNameBadge(t.peer) + '</b><small>' + esc(String(t.last || '').slice(0, 50)) + '</small>' +
          (un ? '<span style="background:#B3261E;color:#fff;border-radius:9px;padding:1px 6px;font-size:11px;font-weight:700">' + un + '</span>' : '') +
          '<span class="muted">' + timeOf(t.at) + '</span></button>';
      }).join('') + '</div>';
    }
    return html;
  }

  function dmThreadHTML() {
    if (!chat.dmLoaded && !chat.dmLoading) loadDm(0);
    var peerName = chat.peerDisplay || 'طالب';
    var html = '<div class="card" style="margin-bottom:12px"><div class="arow" style="border:0;padding:0 0 8px">' +
      '<button class="btn sm ghost" type="button" data-act="closeDm">رجوع</button>' +
      '<b>' + esc(peerName) + ownerNameBadge(chat.peer) + badgeIconsFor(chat.peer) + '</b></div>' +
      '<div class="chat-list" id="dmList"' + ((chat.dmLoaded && !(chat.dm || []).length) ? ' style="min-height:0;padding:6px 0"' : '') + '>' +
      (chat.dmLoaded ? (chat.dm.length ? rowsWithDays(chat.dm, dmRow) : '<p class="tiny" style="padding:10px 0">لسه مفيش رسايل هنا — ابدأ إنت بأول رسالة، وقوله مين إنت وبتذاكر إيه.</p>') : '<p class="tiny">بنحمّل الرسايل…</p>') +
      '</div>' +
      '<div class="typing-line" id="dmTypingLine"></div>' +
      replyBarHTML('dm') +
      '<form class="chat-form" id="dmForm" autocomplete="off">' +
      '<textarea id="dmInput" rows="1" maxlength="400" placeholder="اكتب رسالة لـ' + esc(peerName) + '…" enterkeyhint="send"></textarea>' +
      '<button class="emoji-btn" type="button" data-act="emojiOpen" data-target="dmInput" aria-label="إيموجي">' + '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.6"/><path d="M8.6 14.2a4.2 4.2 0 0 0 6.8 0"/><circle cx="9.2" cy="9.8" r=".9" fill="currentColor" stroke="none"/><circle cx="14.8" cy="9.8" r=".9" fill="currentColor" stroke="none"/></svg>' + '</button>' +
      '<button class="emoji-btn" type="button" data-act="dmAttach" aria-label="إرفاق صورة أو ملف">' + '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11.5 12.3 19a4.6 4.6 0 0 1-6.5-6.5l7.4-7.4a3.1 3.1 0 0 1 4.4 4.4l-7.4 7.4a1.6 1.6 0 0 1-2.2-2.2l6.8-6.8"/></svg>' + '</button>' +
      '<input type="file" id="dmFile" accept="image/*,application/pdf,.doc,.docx,.txt" style="display:none">' +
      '<button class="emoji-btn" type="button" data-act="voiceStart" data-kind="dm" aria-label="رسالة صوتية">' + '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>' + '</button>' +
      '<button class="btn primary sendbtn" type="submit" aria-label="إرسال"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="transform:scaleX(-1)"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg></button></form>' +
      '<p class="tiny" style="margin-top:6px">محادثة خاصة بينك وبين ' + esc(peerName) + '. ممنوع السب أو نشر أرقام تليفون.</p></div>';
    return html;
  }

  var TICK_D = 'M2.5 12.5l4 4 9-9';
  var TICK_D2 = 'M8.5 12.5l4 4 9-9';
  function dmTick(id) {
    var t = chat.ticks || { delivered: 0, read: 0 };
    var cls = 'dmtick' + (t.read >= id ? ' read' : (t.delivered >= id ? ' del' : ''));
    var second = (t.delivered >= id) || (t.read >= id);
    return '<svg class="' + cls + '" viewBox="0 0 22 22" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="' +
      (t.read >= id ? 'اتقرأت' : (t.delivered >= id ? 'اتوصلت' : 'اتبعتت')) + '">' +
      '<path d="' + TICK_D + '"/>' + (second ? '<path d="' + TICK_D2 + '"/>' : '') + '</svg>';
  }

  function dmRow(m) {
    var mine = m.f === (me && me.username);
    var av = mine ? ((me && me.avatar_url) || '') : (m.avatar_url || chat.peerAvatar || '');
    var avName = mine ? ((me && me.display_name) || 'أنا') : (chat.peerDisplay || 'طالب');
    return '<div class="chat-msg' + (mine ? ' mine' : '') + '" data-id="' + m.id + '" data-kind="dm">' +
      avatarHTML({ display_name: avName, avatar_url: av }, 'av sm' + (mine ? myFrameClass() : '')) +
      '<div class="cm-body"><div class="cm-top">' +
      '<b class="cm-name" data-act="openProfile" data-u="' + esc(mine ? ((me && me.username) || '') : (chat.peer || '')) + '"' + (mine ? myNameStyle() : '') + '>' + (mine ? 'أنت' : esc(chat.peerDisplay || 'طالب') + ownerNameBadge(chat.peer)) + '</b>' + (mine ? myPerkBadge() + myTitleChip() : '') + '</div>' +
      pollBodyHTML(m, 'dm', mine) +
      reactionsHTML(m, 'dm') + pollHTML(m.id) + '</div></div>';
  }

  /* ===== الحضور ومؤشر الكتابة (Supabase Realtime — مش بيفتح اتصال داتابيز) ===== */
  var RT_KEY = 'sb_publishable_8pKrfP5xe1DRe-Yz_l9Gug_iFe5DnqH';
  var RT = window.__rt = { ws: null, ref: 0, joined: false, topic: 'realtime:room:global', hb: null, retry: 0, log: [],
    online: {}, typing: {}, lastTyping: 0, started: false, listOpen: false };

  function rtMe() { return (me && me.username) || null; }

  function rtSend(obj) {
    if (!RT.ws || RT.ws.readyState !== 1) return;
    RT.ref++;
    obj.ref = String(RT.ref);
    try { RT.ws.send(JSON.stringify(obj)); } catch (e) {}
  }

  function rtStart() {
    if (RT.started) return;
    if (window.__calm && window.__calm.presence_off) return;
    if (!db() || !rtMe()) return;
    RT.started = true;
    rtConnect();
  }

  function rtConnect() {
    var key = rtMe();
    if (!key) return;
    if (RT.ws && RT.ws.readyState === 1) return;
    var ws;
    try {
      ws = new WebSocket('wss://onyafowdxqsfszzjxqbk.supabase.co/realtime/v1/websocket?apikey=' + RT_KEY + '&vsn=1.0.0');
    } catch (e) { return; }
    RT.ws = ws;
    ws.onopen = function () {
      RT.joined = false;
      RT.retry = 0;
      rtSend({ topic: RT.topic, event: 'phx_join',
        payload: { config: { broadcast: { self: false }, presence: { key: key } } } });
      if (RT.hb) clearInterval(RT.hb);
      RT.hb = setInterval(function () { rtSend({ topic: 'phoenix', event: 'heartbeat', payload: {} }); }, 25000);
    };
    ws.onmessage = function (ev) {
      var m;
      try { m = JSON.parse(ev.data); } catch (e) { return; }
      if (m.event === 'phx_reply') {
        /* مهم: نعمل track مرة واحدة بس بعد الانضمام — أي track إضافي بيرجع reply ويعمل حلقة توصل لـrate limit */
        if (m.payload && m.payload.status === 'ok' && !RT.joined) { RT.joined = true; rtTrack(); }
        return;
      }
      if (m.event === 'system') {
        if (m.payload && m.payload.status === 'error') { try { RT.ws && RT.ws.close(); } catch (e) {} }
        return;
      }
      if (m.event === 'phx_close' || m.event === 'phx_error') { RT.joined = false; return; }
      if (RT.log) { RT.log.push(m.event || '?'); if (RT.log.length > 25) RT.log.shift(); }
      if (m.event === 'presence_state') {
        /* presence_state بيجي خريطة key -> {metas:[...]} من غير joins/leaves */
        RT.online = {};
        var st = m.payload || {};
        Object.keys(st).forEach(function (k) {
          var v = st[k], metas = (v && v.metas) || [], meta = metas[0] || {};
          RT.online[k] = (meta.d && String(meta.d).trim()) || 'طالب';
        });
        rtPaint();
        return;
      }
      if (m.event === 'presence_diff') { rtApplyPresence(m.payload); return; }
      /* السيرفر بيوصّل البث كحدث باسم النوع نفسه (event='typing')، مش ملفوف جوه broadcast */
      var isTyping = (m.event === 'typing') ||
        (m.event === 'broadcast' && m.payload && m.payload.event === 'typing');
      if (isTyping) {
        var p = (m.event === 'typing' ? m.payload : (m.payload && m.payload.payload)) || {};
        if (p.u && p.u !== key) { RT.typing[p.u] = { d: p.d || p.u, at: Date.now() }; rtPaint(); }
        return;
      }
    };
    ws.onclose = function () {
      RT.joined = false;
      if (RT.hb) { clearInterval(RT.hb); RT.hb = null; }
      if (RT.started && !document.hidden) {
        RT.retry = Math.min(RT.retry + 1, 5);
        setTimeout(rtConnect, 1500 * RT.retry);
      }
    };
    ws.onerror = function () {};
  }

  function rtApplyPresence(payload) {
    if (!payload) return;
    var joins = payload.joins || {}, leaves = payload.leaves || {};
    Object.keys(joins).forEach(function (k) {
      var v = joins[k];
      var metas = Array.isArray(v) ? v : ((v && v.metas) || []);
      var meta = metas[0] || {};
      RT.online[k] = String(meta.d || meta.display || '').trim() || 'طالب';
    });
    Object.keys(leaves).forEach(function (k) { delete RT.online[k]; });
    rtPaint();
  }

  function rtTrack() {
    var key = rtMe();
    if (!key || !RT.joined) return;
    rtSend({ topic: RT.topic, event: 'presence',
      payload: { type: 'presence', event: 'track',
        payload: { d: displayOf(me) || 'طالب', a: (me && me.avatar_url) || null, at: Date.now() } } });
  }

  function rtTyping() {
    if (!rtMe() || !RT.joined || document.hidden) return;
    var now = Date.now();
    if (now - RT.lastTyping < 2500) return;
    RT.lastTyping = now;
    var key = rtMe();
    rtSend({ topic: RT.topic, event: 'broadcast',
      payload: { type: 'broadcast', event: 'typing', payload: { u: key, d: displayOf(me) || 'طالب' } } });
  }

  function rtPaint() {
    var names = Object.keys(RT.online).map(function (k) { return RT.online[k]; });
    var chip = document.getElementById('roomOnline');
    if (chip) {
      chip.innerHTML = ico('dot', 9) + ' ' + (names.length ? names.length + ' متصل' : 'مفيش حد تاني');
      chip.title = names.join('، ');
      chip.classList.toggle('on', names.length > 0);
    }
    var list = document.getElementById('onlineList');
    if (list) {
      list.innerHTML = names.length
        ? names.map(function (n) { return '<span class="online-chip">' + esc(n) + '</span>'; }).join('')
        : '<span class="tiny">مفيش حد تاني دلوقتي — إنت أول واحد.</span>';
      list.classList.toggle('show', !!RT.listOpen && names.length > 0);
    }
    var tl = document.getElementById('typingLine');
    if (tl) {
      var now = Date.now(), who = [];
      Object.keys(RT.typing).forEach(function (k) {
        if (now - RT.typing[k].at > 3200) delete RT.typing[k];
        else who.push(RT.typing[k].d);
      });
      var txt = '';
      if (who.length === 1) txt = who[0] + ' بيكتب…';
      else if (who.length === 2) txt = who[0] + ' و' + who[1] + ' بيكتبوا…';
      else if (who.length > 2) txt = who.length + ' بيكتبوا…';
      if (tl.textContent !== txt) tl.textContent = txt;
      tl.classList.toggle('show', !!txt);
    }
  }

  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'chatInput' && e.target.value && e.target.value.trim()) rtTyping();
  }, true);
  /* قايمة «مين تفاعل»: تتقفل بأي تفاعل بره */
  function rxWhoClose() { var p = document.getElementById('rxWho'); if (p) p.remove(); }
  document.addEventListener('pointerdown', function (e) {
    if (mnPick && !mnPick.contains(e.target) && e.target.id !== 'chatInput') mnClose();
    var p = document.getElementById('rxWho');
    if (!p) return;
    if (e.target === p || (p.contains && p.contains(e.target))) return;
    p.remove();
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' || e.keyCode === 27) rxWhoClose();
  }, true);
  document.addEventListener('scroll', function () { rxWhoClose(); }, true);
  window.addEventListener('resize', rxWhoClose);
  window.addEventListener('hashchange', rxWhoClose);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { try { if (RT.ws) RT.ws.close(); } catch (e) {} }
    else if (RT.started) rtConnect();
  });
  window.addEventListener('pagehide', function () { try { if (RT.ws) RT.ws.close(); } catch (e) {} });
  setInterval(rtPaint, 1000);
  setInterval(rtStart, 2000);

  function globalRoomHTML(staff) {
    var _back = '<button class="btn sm ghost conv-back" type="button" data-act="chatBack">رجوع</button>';
    var html = '<div class="card">' + _back + '<div class="arow" style="border:0;padding:0 0 8px">' +
      '<button class="room-name" type="button" data-act="membersOpen" aria-label="أعضاء المجتمع"><img src="' + esc(communityAvatar()) + '" alt="" class="room-av" data-act="avView" data-src="' + esc(communityAvatar()) + '" role="button" aria-label="تكبير الصورة">' +
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M2.8 20a6.2 6.2 0 0 1 12.4 0"/><circle cx="17.2" cy="9" r="2.4"/><path d="M16 14.4a4.6 4.6 0 0 1 5.2 4.1"/></svg>' +
      '<b>' + esc(communityName()) + '</b></button>' +
      '<span id="pubUnread" class="ubadge-inline" style="display:none"></span>' +
      '<button class="room-online" type="button" id="roomOnline" data-act="onlineToggle" aria-label="المتصلين دلوقتي">' + ico('dot', 9) + ' …</button>' +
      '<span class="muted">' + (chat.open === null ? '…' : (chat.open ? 'مفتوح للكل' : 'مقفول')) + '</span></div>' +
      pinBarHTML(!!staff) +
      '<div class="online-list" id="onlineList"></div>';
    if (chat.err) html += '<div class="note warn"><div><b>الشات مش متاح</b><span>' + esc(chat.err) + '</span></div></div>';
    if (chat.open === false && !staff) html += '<div class="note"><div><b>الشات مقفول دلوقتي</b><span>الإدارة قفلته مؤقتًا. تقدر تقرا الرسايل القديمة بس.</span></div></div>';
    chat.firstNew = (function () {
      var seen = 0;
      try { seen = Number(localStorage.getItem('tanwir.chat.seen') || 0); } catch (e) { seen = 0; }
      if (!seen) return 0;
      var f = 0;
      (chat.items || []).forEach(function (m) { if (m && Number(m.id) > seen && !f) f = Number(m.id); });
      return f;
    })();
    html += '<div class="chat-list" id="chatList"' + (((chat.items || []).length) ? '' : ' style="min-height:0;padding:6px 0"') + '>' +
      ((chat.items || []).length ? rowsWithDays(chat.items, chatRow) : '<p class="tiny" id="chatEmpty">' + 'مفيش رسايل في ' + esc(communityName()) + ' لسه — ابدأ إنت.</p>') +
      '</div>';
    if (chat.banned) {
      html += '<div class="note warn"><div><b>إنت موقوف من الشات</b><span>كلّم الإدارة لو ده حصل بالغلط.</span></div></div>';
    } else if (chat.open !== true && !staff) {
      html += '';
    } else {
      html += '<div class="typing-line" id="typingLine"></div>';
      html += replyBarHTML('chat') + '<form class="chat-form" id="chatForm" autocomplete="off">' +
        '<textarea id="chatInput" rows="1" maxlength="400" placeholder="اكتب رسالة…" enterkeyhint="send">' + draftHTML('chatInput') + '</textarea>' +
        '<button class="emoji-btn" type="button" data-act="emojiOpen" data-target="chatInput" aria-label="إيموجي">' + '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.6"/><path d="M8.6 14.2a4.2 4.2 0 0 0 6.8 0"/><circle cx="9.2" cy="9.8" r=".9" fill="currentColor" stroke="none"/><circle cx="14.8" cy="9.8" r=".9" fill="currentColor" stroke="none"/></svg>' + '</button>' +
        '<button class="emoji-btn" type="button" data-act="chatAttach" aria-label="إرفاق صورة أو ملف">' + '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11.5 12.3 19a4.6 4.6 0 0 1-6.5-6.5l7.4-7.4a3.1 3.1 0 0 1 4.4 4.4l-7.4 7.4a1.6 1.6 0 0 1-2.2-2.2l6.8-6.8"/></svg>' + '</button>' +
        '<input type="file" id="chatFile" accept="image/*,application/pdf,.doc,.docx,.txt" style="display:none">' +
        '<button class="emoji-btn" type="button" data-act="voiceStart" data-kind="chat" aria-label="رسالة صوتية">' + '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>' + '</button>' +
        '<button class="btn primary sendbtn" type="submit" aria-label="إرسال"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="transform:scaleX(-1)"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg></button></form>' +
        '<p class="tiny" style="margin-top:6px">ممنوع السب، أو نشر أرقام تليفون، أو بيانات شخصية. الإدارة بتحذف اللي يخرج عن القواعد.</p>';
    }
    return html + '</div>';
  }

  /* ===== تحميل المحادثات ===== */
  function loadThreads() {
    if (!db() || !db().dmThreads) return;
    chat.threadsLoading = true;
    db().dmThreads().then(function (r) {
      var before = JSON.stringify(chat.threads || []);
      chat.threadsLoading = false; chat.threadsLoaded = true;
      chat.threads = (!r || r.offline || r.error) ? [] : (r || []);
      if (chat.peer && (!chat.peerDisplay || chat.peerDisplay === chat.peer)) {
        var th0 = chat.threads.filter(function (t) { return t.peer === chat.peer; })[0];
        if (th0 && th0.display) chat.peerDisplay = dispUser(chat.peer, th0.display);
      }
      try {
        var un = (chat.threads || []).reduce(function (a, t) { return a + (Number(t.unread) || 0); }, 0);
        updateBadge(un);
      } catch (e) {}
      if (view === 'chat' && before !== JSON.stringify(chat.threads) && !chatTyping()) render();
    });
  }

  function loadDm(since) {
    if (!db() || !chat.peer) return;
    chat.dmLoading = true;
    db().dmThread(chat.peer, since || 0).then(function (r) {
      chat.dmLoading = false; chat.dmLoaded = true;
      var arr = (!r || r.offline || r.error) ? [] : (r || []);
      if (!since) chat.dm = arr;
      else if (arr.length) {
        var have = {}; chat.dm.forEach(function (m) { have[m.id] = 1; });
        chat.dm = chat.dm.concat(arr.filter(function (m) { return !have[m.id]; }));
      }
      if (arr.length) chat.dmLast = arr[arr.length - 1].id;
      pollsFor(((arr || []).map(function (m) { return m.id; })).concat(Object.keys(pollMap).map(Number)));
      if (db().chatReads) db().chatReads().then(function (rs) { chat.reads = rs || []; if (view === 'chat' && !chat.peer) paintChat(); }).catch(function () {});
      if (chat.peer) {
        if (!since && db().dmDelivered) db().dmDelivered(chat.peer);
        chat.tickN = (chat.tickN || 0) + 1;
        if (!since || chat.tickN % 3 === 0) {
          if (db().dmTicks) db().dmTicks(chat.peer).then(function (t) {
            if (!t || t.error || t.offline) return;
            chat.ticks = { delivered: t.delivered || 0, read: t.read || 0 };
            if (view === 'chat' && chat.peer && !chatTyping()) paintDm();
          }).catch(function () {});
        }
      }
      if (!since) jumpNoteSeen();
      if (view === 'chat') { if (!since && !chatTyping()) render(); else paintDm(); if (jumpUpd) jumpUpd(); }
    });
  }

  /* بصمة الاستفتاءات — عشان النتيجة تظهر فورًا بعد التصويت من غير refresh */
  function pollSig() {
    var out = '';
    Object.keys(pollMap).forEach(function (k) {
      var p = pollMap[k]; if (!p) return;
      out += k + ':' + (p.total || 0) + ':' + ((p.choices || []).join('')) + ':' + (p.mine === null || p.mine === undefined ? 'x' : p.mine) + ':';
    });
    return out;
  }

  /* بصمة الريأكشنز — عشان الإيموجي يظهر فورًا من غير refresh */
  function reSig(list) {
    var out = '';
    (list || []).forEach(function (m) {
      var r = m && m.reactions;
      if (r && r.length) out += m.id + ':' + r.map(function (x) { return x.e + x.n; }).join('') + ';';
    });
    return out;
  }

  function paintDm() {
    var el = document.getElementById('dmList');
    if (!el) return;
    var freshDm = el.getAttribute('data-sig') === null;
    var stick = freshDm || nearBottom(el);
    var top = el.scrollTop;
    var last = chat.dm.length ? chat.dm[chat.dm.length - 1].id : 0;
    var sig = chat.dm.length + ':' + last + ':' + ((chat.dmTicks && chat.dmTicks.read) || 0) + ':' + reSig(chat.dm) + ':' + pollSig();
    if (el.getAttribute('data-sig') === sig) { if (stick) el.scrollTop = el.scrollHeight; return; }
    el.setAttribute('data-sig', sig);
    el.innerHTML = chat.dm.length ? rowsWithDays(chat.dm, dmRow) : '<p class="tiny" style="padding:10px 0">لسه مفيش رسايل هنا — ابدأ إنت بأول رسالة.</p>';
    if (stick) el.scrollTop = el.scrollHeight;
    else el.scrollTop = top;
  }

  function syncChatState(force) {
    if (!db() || chat.stateLoading) return;
    /* الحالة بتتحدّث كل ١٥ ثانية عشان قفل/فتح الشات يظهر من غير reload */
    var fresh = chat.stateAt && (Date.now() - chat.stateAt < 15000);
    if (chat.stateKnown && !force && fresh) return;
    chat.stateLoading = true;
    db().chatState().then(function (s) {
      chat.stateLoading = false;
      var before = chat.open, had = chat.stateKnown;
      chat.stateAt = Date.now();
      /* tanwir_chat_open بيرجّع boolean مباشر مش {open} */
      var openVal = (typeof s === 'boolean') ? s : (s && !s.error ? s.open : null);
      if (openVal != null) { chat.open = !!openVal; chat.stateKnown = true; }
      else if (!chat.stateKnown) { chat.open = true; chat.stateKnown = true; }
      if (view === 'chat' && (!had || before !== chat.open) && !chatTyping()) render();
    });
  }

  function fetchChat(first) {
    if (!db()) return;
    chat.loading = true;
    syncChatState(false);
    var since = first ? 0 : chat.lastId;
    var prevLast = chat.lastId || 0;
    db().chatList(since).then(function (rows) {
      chat.loading = false;
      if (!rows || rows.offline) { chat.err = 'مش قادر أوصل للسيرفر دلوقتي'; if (view === 'chat') render(); return; }
      if (rows.error) { chat.err = 'حصل خطأ في تحميل الرسايل'; if (view === 'chat') render(); return; }
      chat.err = '';
      chat.loaded = true;
      var arr = rows || [];
      /* هدوء = مفيش رسالة أحدث من آخر واحدة شوفناها (مش مجرد إن الرد فاضي،
         لأن الجلب الكامل كل ٨ دورات بيرجع الرسايل القديمة) */
      chat.quiet = arr.some(function (m) { return m && m.id > prevLast; }) ? 0 : (chat.quiet || 0) + 1;
      if (first) chat.items = arr;
      else if (arr.length) {
        var have = {};
        chat.items.forEach(function (m) { have[m.id] = 1; });
        chat.items = chat.items.concat(arr.filter(function (m) { return !have[m.id]; }));
      }
      if (arr.length && arr[arr.length - 1].id > chat.lastId) chat.lastId = arr[arr.length - 1].id;
      loadBadgeMap(chat.items.map(function (m) { return m.username; }));
      if (db().chatReads && (first || (chat.tickN || 0) % 2 === 0)) db().chatReads().then(function (rs) { chat.reads = rs || []; if (view === 'chat' && !chat.peer) paintChat(); }).catch(function () {});
      pollsFor(((arr || []).map(function (m) { return m.id; })).concat(Object.keys(pollMap).map(Number)));
      loadReactors(chat.items);
      if (first) { jumpNoteSeen(); }
      if (db().mentionsGet) {
        chat.mnN = (chat.mnN || 0) + 1;
        if (chat.mnN % 2 === 0) db().mentionsGet().then(function (ms) {
          if (!Array.isArray(ms) || !ms.length) return;
          var m = ms[0];
          toast('🔔 ' + (m.from_display || 'حد') + ' ذكرك في الشات');
          if (db().mentionsSeen) db().mentionsSeen();
        }).catch(function () {});
      }
      if (view === 'chat') {
        if (first) render();
        else paintChat();
        if (jumpUpd) jumpUpd();
        if (chatPublicVisible()) markChatRead();
      }
    });
  }

  /* ===== إيموجي + تعليقات على الرسايل ===== */
  var EMOJIS = ['😀','😃','😄','😁','😆','😅','😂','🤣','😊','😇','🙂','😉','😍','🥰','😘','😗','😋','😜','🤪','🤨','🧐','🤓','😎','🥳',
    '😏','😒','😞','😔','😟','😕','🙁','😣','😖','😫','😩','🥺','😢','😭','😤','😠','😡','🤬','🤗','🤔','🤭','🤫','😴','🤤',
    '👍','👎','👌','✌','🤞','🤝','👏','🙌','🙏','💪','❤️','🧡','💛','💚','💙','💜','🖤','💔','✨','🔥','🎉','⭐','📚','✏'];

  function emojiPanel() {
    var p = document.getElementById('emojiPanel');
    if (p) return p;
    p = document.createElement('div');
    p.id = 'emojiPanel';
    p.className = 'emoji-panel';
    p.style.display = 'none';
    p.innerHTML = EMOJIS.map(function (e) {
      return '<button type="button" class="em" data-act="emojiPut" data-e="' + e + '">' + e + '</button>';
    }).join('');
    document.body.appendChild(p);
    return p;
  }

  function openEmoji(target) {
    var p = emojiPanel();
    var open = p.style.display === 'none';
    p.dataset.target = target || 'chatInput';
    if (!open) { p.style.display = 'none'; return; }
    var ta = document.getElementById(p.dataset.target);
    var h = ta ? ta.getBoundingClientRect().top : (window.innerHeight - 60);
    p.style.bottom = Math.max(70, window.innerHeight - h + 8) + 'px';
    p.style.display = 'grid';
  }

  function putEmoji(e) {
    var p = emojiPanel();
    if (p.dataset.mode === 'react' && reactTarget) {
      doReact(reactTarget.kind, reactTarget.id, e);
      reactTarget = null;
      p.dataset.mode = '';
      p.style.display = 'none';
      return;
    }
    var ta = document.getElementById(p.dataset.target || 'chatInput');
    if (!ta) return;
    ta.focus();
    var a = ta.selectionStart == null ? ta.value.length : ta.selectionStart;
    var b2 = ta.selectionEnd == null ? ta.value.length : ta.selectionEnd;
    ta.value = ta.value.slice(0, a) + e + ta.value.slice(b2);
    try { ta.selectionStart = ta.selectionEnd = a + e.length; } catch (err) {}
    ta.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function reactPicker(id, kind, anchor) {
    var old = document.getElementById('reactPick');
    if (old) old.remove();
    rxWhoClose();
    var p = document.createElement('div');
    p.id = 'reactPick';
    p.className = 'react-pick';
    p.innerHTML = REACT_QUICK.map(function (e) {
      return '<button type="button" data-act="reactPick" data-kind="' + kind + '" data-id="' + id + '" data-emoji="' + e + '">' + e + '</button>';
    }).join('') + '<button type="button" class="more" data-act="reactMore" data-kind="' + kind + '" data-id="' + id + '" aria-label="كل الإيموجي" title="كل الإيموجي">＋</button>';
    document.body.appendChild(p);
    var r = anchor.getBoundingClientRect();
    var w = p.offsetWidth, h = p.offsetHeight, vw = window.innerWidth, vh = window.innerHeight;
    var left = r.left + r.width / 2 - w / 2;
    left = Math.max(8, Math.min(left, vw - w - 8));
    var top = r.top - h - 10;
    if (top < 8) top = Math.min(vh - h - 8, r.bottom + 10);
    if (top + h > vh - 8) top = Math.max(8, vh - h - 8);
    p.style.top = Math.max(8, top) + 'px';
    p.style.left = left + 'px';
  }

  var reactTarget = null;
  /* «＋» بيفتح كل الإيموجي في نفس القايمة مكانها، والاختيار بيسجّل ويقفل فورًا */
  function reactMore(id, kind) {
    var p = document.getElementById('reactPick');
    if (!p) { reactPicker(id, kind, document.body); return; }
    var r = p.getBoundingClientRect();
    p.innerHTML = REACTIONS.map(function (e) {
      return '<button type="button" data-act="reactPick" data-kind="' + kind + '" data-id="' + id + '" data-emoji="' + e + '">' + e + '</button>';
    }).join('') + '<button type="button" class="more" data-act="reactOpenClose" aria-label="إغلاق" title="إغلاق">×</button>';
    var w = p.offsetWidth, h = p.offsetHeight;
    var left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8));
    var top = r.top;
    if (top + h > window.innerHeight - 8) top = Math.max(8, window.innerHeight - h - 8);
    p.style.left = left + 'px';
    p.style.top = top + 'px';
  }
  function doReact(kind, id, emoji) {
    var rid = parseInt(id, 10);
    applyReaction(kind, rid, emoji);
    var call = kind === 'dm' ? db().dmReact(rid, emoji) : db().chatReact(rid, emoji);
    Promise.resolve(call).then(function (r) {
      if (!r || r.error) { if (kind === 'dm') loadDm(0); else fetchChat(true); }
    });
  }

  /* تحديث فوري للتعليق في الشاشة من غير ما نستنى السيرفر */
  function applyReaction(kind, id, emoji) {
    var arr = kind === 'dm' ? chat.dm : chat.items;
    var msg = null;
    (arr || []).forEach(function (m) { if (String(m.id) === String(id)) msg = m; });
    if (!msg) return;
    msg.reactions = msg.reactions || [];
    var mineNow = null;
    msg.reactions.forEach(function (r) { if (r.mine) mineNow = r; });
    var same = mineNow && mineNow.e === emoji;
    if (mineNow) {
      mineNow.n = (mineNow.n || 1) - 1;
      mineNow.mine = false;
      if (mineNow.n <= 0) msg.reactions = msg.reactions.filter(function (r) { return r !== mineNow; });
    }
    if (!same) {
      var t = null;
      msg.reactions.forEach(function (r) { if (r.e === emoji) t = r; });
      if (t) { t.n = (t.n || 0) + 1; t.mine = true; }
      else msg.reactions.push({ e: emoji, n: 1, mine: true });
    }
    if (kind === 'dm') paintDm(); else paintChat();
  }

  function paintChat() {
    var list = document.getElementById('chatList');
    if (!list) return;
    var fresh = list.getAttribute('data-sig') === null;   /* أول رسم للمحادثة → ننزل لآخر الرسايل */
    var stick = fresh || nearBottom(list);
    var top = list.scrollTop;
    var last = chat.items.length ? chat.items[chat.items.length - 1].id : 0;
    var sig = chat.items.length + ':' + last + ':' + ((chat.reads || []).length) + ':' + (chat.loading ? 1 : 0) + ':' + reSig(chat.items) + ':' + pollSig();
    /* نفس المحتوى؟ مبنعيدش بناء القايمة خالص — مفيش رفة ولا اسكرول بيتصفّر */
    if (list.getAttribute('data-sig') === sig) { if (stick) list.scrollTop = list.scrollHeight; return; }
    list.setAttribute('data-sig', sig);
    list.innerHTML = chat.items.length ? rowsWithDays(chat.items, chatRow) : '<p class="tiny" id="chatEmpty">مفيش رسايل لسه — ابدأ إنت.</p>';
    if (stick) list.scrollTop = list.scrollHeight;
    else list.scrollTop = top;   /* قاعد فوق بيقرأ → يفضل مكانه */
  }

  function startChatPoll() {
    if (chat.timer) return;
    chat.tickN = 0;
    /* على نت ضعيف: دورة كل ١٢ ثانية بدل ٤ — نفس التجربة بنداءات أقل بكتير */
    var every = NET.slow ? 12000 : 4000;
    chat.timer = setInterval(function () {
      if (view !== 'chat') { stopChatPoll(); return; }
      if (document.hidden) return;
      if (chatTyping()) return;
      chat.tickN = (chat.tickN || 0) + 1;
      /* الشات الهادي (مفيش رسايل جديدة من ~٢٠ ثانية) بيتجاب كل دورتين (٨ ثواني)
         بدل كل دورة، وأول ما تيجي رسالة بيرجع ٤ ثواني على طول */
      if ((chat.quiet || 0) >= 5 && chat.tickN % 2 === 1) return;
      /* وضع هادي: لو السيرفر شغّله وقت زحمة، الشات بيتجاب كل ٢٠ ثانية بدل ٤ */
      if (window.__calm && window.__calm.chat_poll_off && chat.tickN % 5 !== 0) return;
      /* عدّاد "غير المقروء" وقايمة المحادثات مش محتاجين نفس سرعة الرسايل نفسها —
         كل دورتين (٨ ثواني) كفاية، وده بيقلل نداءات السيرفر للنص تقريبًا */
      var _slow = chat.tickN % 2 === 0;
      if (chat.tickN % 4 === 0) loadUnread();
  /* عدّاد الرسايل الجديدة بيتحدث في الخلفية على أي شاشة، وكل ما الطالب يرجع للتاب */
  var calmN = 0;
  setInterval(function () {
    if (!document.hidden && window.TanwirDB && window.TanwirDB.session) loadUnread();
    /* بنقرا مفتاح "الوضع الهادي" كل ~١٠٠ ثانية عشان يتفعّل على التابات المفتوحة */
    if (++calmN % 4 === 0 && window.TanwirDB && window.TanwirDB.configGet) {
      window.TanwirDB.configGet('calm').then(function (r) { if (!r || r.offline || r.error) return; try { window.__calm = r.value ? JSON.parse(r.value) : null; } catch (e) { window.__calm = null; } }).catch(function () {});
    }
  }, NET.slow ? 60000 : 25000);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden || !window.TanwirDB || !window.TanwirDB.session) return;
    loadUnread();
    /* رجوع للتاب: إعادة تحميل كاملة عشان الرسايل الممحوّة تختفي على طول */
    if (view === 'chat') {
      if (chat.peer) { chat.dm = []; chat.dmLast = 0; loadDm(0); }
      else fetchChat(true);
    }
  });
      if (chat.peer) { loadDm(chat.dmLast); if (_slow && db() && db().dmMark) db().dmMark(chat.peer); }
      else { fetchChat(chat.tickN % 8 === 0); if (_slow) loadThreads(); }
      paintTyping();
    }, every);
  }

  var typingSentAt = 0;
  function pingTyping(scope) {
    var now = Date.now();
    if (now - typingSentAt < 3000) return;
    typingSentAt = now;
    if (db() && db().typingSet) db().typingSet(scope);
  }
  function paintTyping() {
    if (!db() || !db().typingGet || !me) return;
    var scope = chat.peer ? chat.peer : 'public';
    var el = document.getElementById(chat.peer ? 'dmTypingLine' : 'typingLine');
    if (!el) return;
    db().typingGet(scope).then(function (r) {
      var names = Array.isArray(r) ? r.filter(function (x) { return x; }) : [];
      if (!names.length) { el.innerHTML = ''; el.classList.remove('on'); return; }
      var who = names.length === 1 ? names[0] : names.slice(0, 2).join(' و ');
      el.innerHTML = '<b>' + esc(who) + '</b> بيكتب<span class="tdots"><i></i><i></i><i></i></span>';
      el.classList.add('on');
    });
  }

  function stopChatPoll() {
    if (chat.timer) { clearInterval(chat.timer); chat.timer = null; }
  }

  function bindChat() {
    /* أول ما نفتح الشات بنجيب الرسايل على طول بدل ما نستنى أول دورة تحديث */
    if (!chat.loaded && !chat.loading) fetchChat(true);
    /* مربع الرسالة: Enter يبعت، Shift+Enter سطر جديد، والارتفاع بيكبر مع الكتابة */
    ['chatInput', 'dmInput'].forEach(function (id) {
      var ta = document.getElementById(id);
      if (!ta || ta.__bound) return;
      ta.__bound = true;
      var grow = function () {
        if (!ta.value) { ta.style.height = ''; return; }
        ta.style.height = 'auto';
        ta.style.height = Math.min(ta.scrollHeight, 132) + 'px';
      };
      ta.addEventListener('input', grow);
      ta.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          var f = ta.closest('form');
          if (f && f.requestSubmit) f.requestSubmit();
          else if (f) f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
        }
      });
      grow();
    });
    var list = document.getElementById('chatList');
    if (list) list.scrollTop = list.scrollHeight;
    var dlist = document.getElementById('dmList');
    if (dlist) { dlist.scrollTop = dlist.scrollHeight; bindJumpDown(dlist); }
    else if (list) bindJumpDown(list);
    var df = $('#dmForm');
    if (df) df.addEventListener('submit', function (e) {
      e.preventDefault();
      var inp = $('#dmInput');
      if (!inp || !chat.peer) return;
      var txt = (inp.value || '').trim();
      if (!txt) return;
      if (/\d{9,}/.test(txt.replace(/[\s-]/g, ''))) { toast('ممنوع تنشر أرقام تليفون في الشات'); return; }
      if (chat.dmSending) return;
      chat.dmSending = true;
      var dbtn = df.querySelector('button[type=submit]');
      if (dbtn) { dbtn.disabled = true; dbtn.classList.add('is-busy'); }
      var dEnd = function () { chat.dmSending = false; if (dbtn) { dbtn.disabled = false; dbtn.classList.remove('is-busy'); } };
      inp.value = '';
      inp.style.height = '';
      var rid = replyIdFor('dm');
      db().dmSend(chat.peer, txt, null, rid).then(function (r) {
        dEnd();
        if (!r || r.offline) { toast('مش قادر أبعت دلوقتي'); inp.value = txt; return; }
        if (r.error === 'slow') { toast('استنى شوية — الحد ٣٠ رسالة في الساعة'); inp.value = txt; return; }
        if (r.error === 'no_session') { toast('سجّل دخول تاني عشان تبعت'); return; }
        if (r.error) { toast('الرسالة مبعتتش'); inp.value = txt; return; }
        chat.reply = null;
        loadDm(chat.dmLast);
      }).catch(function () { dEnd(); inp.value = txt; toast('الشبكة بطيئة — الرسالة مبعتتش، جرّب تاني'); });
    });
    var gs = $('#grpSearch');
    if (gs) gs.addEventListener('input', function () {
      grp.q = this.value;
      var list = document.querySelector('.conv-wrap.is-full .chat-list');
      if (!list) { render(); return; }
      var q = this.value;
      var rows = list.querySelectorAll('.chat-msg');
      var shown = 0;
      for (var i = 0; i < rows.length; i++) {
        var t = rows[i].textContent || '';
        var ok = !q || t.indexOf(q) >= 0;
        rows[i].style.display = ok ? '' : 'none';
        if (ok) shown++;
      }
    });
    var gf = $('#grpForm');
    if (gf) gf.addEventListener('submit', function (e) {
      e.preventDefault();
      var gi = $('#grpInput');
      if (!gi) return;
      var gt = (gi.value || '').trim();
      if (!gt) return;
      gi.value = '';
      sendGroup(gt);
    });
    var f = $('#chatForm');
    if (f) f.addEventListener('submit', function (e) {
      e.preventDefault();
      var inp = $('#chatInput');
      if (!inp) return;
      var txt = (inp.value || '').trim();
      if (!txt) return;
      if (/\d{9,}/.test(txt.replace(/[\s-]/g, ''))) { toast('ممنوع تنشر أرقام تليفون في الشات'); return; }
      if (chat.sending) return;
      chat.sending = true;
      var cbtn = (document.getElementById('chatForm') || {}).querySelector ? document.getElementById('chatForm').querySelector('button[type=submit]') : null;
      if (cbtn) { cbtn.disabled = true; cbtn.classList.add('is-busy'); }
      var cEnd = function () { chat.sending = false; if (cbtn) { cbtn.disabled = false; cbtn.classList.remove('is-busy'); } };
      inp.value = '';
      inp.style.height = '';
      var crid = replyIdFor('chat');
      db().chatSend(txt, null, crid).then(function (r) {
        cEnd();
        if (!r || r.offline) { toast('مش قادر أبعت دلوقتي'); inp.value = txt; return; }
        if (r.error === 'banned') { chat.banned = true; toast('إنت موقوف من الشات'); render(); return; }
        if (r.error === 'closed') { chat.open = false; chat.stateKnown = true; toast('الشات مقفول دلوقتي'); syncChatState(true); render(); return; }
        if (r.error === 'slow') { toast('استنى شوية قبل ما تبعت تاني'); inp.value = txt; return; }
        if (r.error === 'empty') { return; }
        if (r.error) { toast('الرسالة مبعتتش'); inp.value = txt; return; }
        chat.reply = null;
        fetchChat(false);
      }).catch(function () { cEnd(); inp.value = txt; toast('الشبكة بطيئة — الرسالة مبعتتش، جرّب تاني'); });
    });
  }

  /* ============ الرسايل الصوتية ============ */
  var rec = { mr: null, chunks: [], kind: null, t0: 0, tick: null, stream: null, sent: false, meter: null, audioCtx: null };

  function startLevelMeter(st) {
    stopLevelMeter();
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      rec.audioCtx = new AC();
      var src = rec.audioCtx.createMediaStreamSource(st);
      var an = rec.audioCtx.createAnalyser();
      an.fftSize = 256;
      src.connect(an);
      rec.meter = an;
      var data = new Uint8Array(an.frequencyBinCount);
      var host = document.querySelector('.rec-level');
      rec.tick2 = setInterval(function () {
        if (!rec.meter || !host) return;
        rec.meter.getByteTimeDomainData(data);
        var sum = 0;
        for (var i = 0; i < data.length; i++) { var v = (data[i] - 128) / 128; sum += v * v; }
        var rms = Math.sqrt(sum / data.length);
        var lvl = Math.max(6, Math.min(100, Math.round(rms * 320)));
        host.style.setProperty('--lv', lvl + '%');
      }, 120);
    } catch (e) {}
  }
  function stopLevelMeter() {
    if (rec.tick2) { clearInterval(rec.tick2); rec.tick2 = null; }
    if (rec.audioCtx) { try { rec.audioCtx.close(); } catch (e) {} rec.audioCtx = null; }
    rec.meter = null;
  }

  /* مشغل صوت زي واتساب: موجة + مدة + تشغيل/إيقاف + شريط تقدم */
  var voicePeaks = {};
  var voiceAudio = null, voicePlaying = null;
  function voiceBars(seed, n) {
    var out = [], x = 0;
    for (var i = 0; i < (seed || '').length; i++) x = (x * 31 + seed.charCodeAt(i)) % 100000;
    for (var k = 0; k < n; k++) {
      x = (x * 9301 + 49297) % 233280;
      var r = x / 233280;
      out.push(Math.round(24 + r * 70));
    }
    return out;
  }
  function voiceBubbleHTML(url, size) {
    var bars = voiceBars(String(url || ''), 30);
    var barsHTML = bars.map(function (h) { return '<i style="height:' + h + '%"></i>'; }).join('');
    return '<div class="voice" data-src="' + esc(url) + '" data-p="0">' +
      '<button type="button" class="v-play" data-act="vToggle" aria-label="تشغيل الرسالة الصوتية">' +
        '<svg class="v-ic-play" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>' +
        '<svg class="v-ic-pause" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="7" y="5.5" width="3.4" height="13" rx="1" fill="currentColor"/><rect x="13.6" y="5.5" width="3.4" height="13" rx="1" fill="currentColor"/></svg>' +
      '</button>' +
      '<div class="v-body"><div class="v-wave">' +
        '<div class="v-bars v-base">' + barsHTML + '</div>' +
        '<div class="v-bars v-fill">' + barsHTML + '</div>' +
      '</div><div class="v-meta"><span class="v-mic" aria-hidden="true">' +
        '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>' +
        '</span><span class="v-time">0:00</span></div></div></div>';
  }
  var voiceDurCache = {};
  function hydrateVoiceTimes() {
    var list = document.querySelectorAll('.voice');
    for (var i = 0; i < list.length; i++) {
      (function (v) {
        var src = v.getAttribute('data-src') || '';
        var t = v.querySelector('.v-time');
        if (!t) return;
        if (voiceDurCache[src]) { t.textContent = fmtDur(voiceDurCache[src]); return; }
        var a = new Audio();
        a.preload = 'metadata';
        a.src = src;
        a.addEventListener('loadedmetadata', function () {
          if (!isFinite(a.duration)) return;
          voiceDurCache[src] = a.duration;
          if (!v.classList.contains('playing')) t.textContent = fmtDur(a.duration);
        });
      })(list[i]);
    }
  }
  function fmtDur(sec) {
    sec = Math.max(0, Math.round(sec || 0));
    return Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2);
  }
  function paintVoice(el) {
    if (!el) return;
    var p = parseFloat(el.getAttribute('data-p') || '0');
    var fill = el.querySelector('.v-fill');
    if (fill) fill.style.width = Math.max(0, Math.min(100, p * 100)) + '%';
  }
  function vToggle(btn) {
    var host = btn.closest('.voice');
    if (!host) return;
    var src = host.getAttribute('data-src');
    if (voicePlaying === host && voiceAudio && !voiceAudio.paused) { voiceAudio.pause(); return; }
    if (voiceAudio) { try { voiceAudio.pause(); } catch (e) {} }
    if (voicePlaying && voicePlaying !== host) { voicePlaying.classList.remove('playing'); voicePlaying.setAttribute('data-p', '0'); paintVoice(voicePlaying); }
    voiceAudio = new Audio(src);
    voicePlaying = host;
    host.classList.add('playing');
    var tEl = host.querySelector('.v-time');
    voiceAudio.addEventListener('loadedmetadata', function () {
      if (tEl && isFinite(voiceAudio.duration)) tEl.textContent = fmtDur(voiceAudio.duration);
    });
    voiceAudio.addEventListener('timeupdate', function () {
      if (!voiceAudio.duration) return;
      var p = voiceAudio.currentTime / voiceAudio.duration;
      host.setAttribute('data-p', String(p));
      paintVoice(host);
      if (tEl) tEl.textContent = fmtDur(voiceAudio.currentTime) + ' / ' + fmtDur(voiceAudio.duration);
    });
    voiceAudio.addEventListener('ended', function () {
      host.classList.remove('playing');
      host.setAttribute('data-p', '0'); paintVoice(host);
      if (tEl) tEl.textContent = fmtDur(voiceAudio.duration);
    });
    voiceAudio.play().catch(function () { toast('مش قادر أشغّل الصوت'); });
  }
  function recBar() {
    var b = document.getElementById('recBar');
    if (!b) {
      b = document.createElement('div');
      b.id = 'recBar';
      b.className = 'rec-bar';
      b.innerHTML = '<span class="rec-dot"></span><span class="rec-lbl">جاري التسجيل</span><span id="recTime">0:00</span>' +
        '<span class="rec-level" aria-hidden="true"><i></i></span>' +
        '<button type="button" class="btn sm ghost" data-act="voiceCancel">إلغاء</button>' +
        '<button type="button" class="btn sm primary" data-act="voiceSend">إرسال</button>';
      document.body.appendChild(b);
    }
    b.className = 'rec-bar';
    b.style.display = 'flex';
  }
  function recHide() { var b = document.getElementById('recBar'); if (b) b.style.display = 'none'; }
  var VOICE_ERR = {
    denied: { t: 'المتصفح مش سامح بالميكروفون', d: 'دوس على علامة القفل جنب اللينك فوق، واختار «السماح» للميكروفون، وبعدها دوس جرّب تاني.', r: true },
    nodevice: { t: 'مفيش مايك على الجهاز', d: 'مش لاقي ميكروفون متاح. تقدر تكتب رسالتك عادي بدل التسجيل.', r: true },
    busy: { t: 'المايك مشغول', d: 'فيه تطبيق تاني بيستخدم الميكروفون. اقفله وجرّب تاني.', r: true },
    unsupported: { t: 'المتصفح مش بيدعم التسجيل', d: 'جرّب تفتح المنصة من Chrome أو Safari وتحدّثه لآخر نسخة.', r: false },
    other: { t: 'مش قادر أفتح المايك', d: 'حصلت مشكلة غير متوقعة. جرّب تاني، ولو كمّلت جرّب تعيد تحميل الصفحة.', r: true }
  };
  function voiceErrCode(err) {
    var n = String((err && (err.name || err.code)) || '');
    if (/NotAllowed|SecurityError|Permission/i.test(n)) return 'denied';
    if (/NotFound|DevicesNotFound|Overconstrained/i.test(n)) return 'nodevice';
    if (/NotReadable|TrackStart|Abort/i.test(n)) return 'busy';
    return 'other';
  }
  function voiceErrBar(code, kind) {
    var e = VOICE_ERR[code] || VOICE_ERR.other;
    var b = document.getElementById('recBar');
    if (!b) {
      b = document.createElement('div');
      b.id = 'recBar';
      b.className = 'rec-bar rec-err';
      document.body.appendChild(b);
    }
    b.className = 'rec-bar rec-err';
    b.innerHTML = '<span class="rec-warn" aria-hidden="true">!</span>' +
      '<div class="rec-msg"><b>' + esc(e.t) + '</b><span>' + esc(e.d) + '</span></div>' +
      (e.r ? '<button type="button" class="btn sm primary" data-act="voiceRetry" data-kind="' + esc(kind || 'chat') + '">جرّب تاني</button>' : '') +
      '<button type="button" class="btn sm ghost" data-act="voiceErrClose">تمام</button>';
    b.style.display = 'flex';
  }
  function voiceStart(kind) {
    if (rec.mr) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
      voiceErrBar('unsupported', kind); return;
    }
    var b0 = document.getElementById('recBar');
    if (b0) b0.style.display = 'none';
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).then(function (st) {
      rec.stream = st;
      var mime = '';
      ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'].forEach(function (m) {
        if (!mime && window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) mime = m;
      });
      var mr = mime ? new MediaRecorder(st, { mimeType: mime, audioBitsPerSecond: 32000 }) : new MediaRecorder(st);
      rec.mr = mr; rec.chunks = []; rec.kind = kind; rec.t0 = Date.now(); rec.sent = false;
      mr.ondataavailable = function (e) { if (e.data && e.data.size) rec.chunks.push(e.data); };
      mr.onstop = function () { voiceDone(); };
      try { mr.start(250); } catch (e) { mr.start(); }
      recBar();
      startLevelMeter(st);
      rec.tick = setInterval(function () {
        var s2 = Math.floor((Date.now() - rec.t0) / 1000);
        var el = document.getElementById('recTime');
        if (el) el.textContent = Math.floor(s2 / 60) + ':' + ('0' + (s2 % 60)).slice(-2);
        if (s2 >= 120) voiceStop();
      }, 300);
    }).catch(function (err) { voiceErrBar(voiceErrCode(err), kind); });
  }
  function voiceStop() {
    if (!rec.mr || rec.sent) return;
    rec.sent = true;
    try { if (rec.mr.state === 'recording' && rec.mr.requestData) rec.mr.requestData(); } catch (e) {}
    try { rec.mr.stop(); } catch (e) {}
    recSendBar();
  }
  function recSendBar() {
    var b = document.getElementById('recBar');
    if (!b) return;
    b.className = 'rec-bar rec-sending';
    b.innerHTML = '<span class="rec-spin" aria-hidden="true"></span><span class="rec-lbl">جاري الإرسال…</span>';
    b.style.display = 'flex';
  }
  function voiceAbort() {
    stopLevelMeter();
    if (rec.tick) { clearInterval(rec.tick); rec.tick = null; }
    if (rec.mr) { try { rec.mr.onstop = null; rec.mr.stop(); } catch (e) {} }
    if (rec.stream) { rec.stream.getTracks().forEach(function (t) { t.stop(); }); }
    rec.mr = null; rec.stream = null; rec.chunks = []; rec.kind = null;
    recHide();
  }
  function voiceDone() {
    var secs = Math.round((Date.now() - rec.t0) / 1000);
    var kind = rec.kind;
    var mt = (rec.mr && rec.mr.mimeType) || 'audio/webm';
    var chunks = rec.chunks.slice();
    var blob = new Blob(chunks, { type: mt });
    stopLevelMeter();
    if (rec.tick) { clearInterval(rec.tick); rec.tick = null; }
    if (rec.stream) { rec.stream.getTracks().forEach(function (t) { t.stop(); }); }
    rec.mr = null; rec.stream = null; rec.chunks = []; rec.kind = null; rec.sent = false;
    if (secs < 1 || blob.size < 900) { recHide(); toast('التسجيل قصير جدًا'); return; }
    recSendBar();
    if (kind === 'bot') {
      var rep = chat.reply || null;
      var url = URL.createObjectURL(blob);
      chat.push({ who: 'me', text: '', voice: url, voiceDur: secs, reply: rep });
      chat.reply = null;
      recHide();
      render();
      setTimeout(function () {
        chat.push({ who: 'bot', text: 'وصلتني رسالة صوتية 🎙️\nالاستماع ليها متاح، لكن الرد الصوتي في نورو لسه مش متاح — اكتبلي سؤالك وأنا أجاوبك.' });
        render();
      }, 600);
      return;
    }
    if (!window.TanwirDB || !window.TanwirDB.chatUpload) { recHide(); toast('الرفع مش متاح دلوقتي'); return; }
    var ext = /mp4|m4a/.test(mt) ? 'm4a' : 'webm';
    var user = (me && me.username) || 'u';
    var path = 'v/' + user + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 7) + '.' + ext;
    var rid = replyIdFor(kind);
    window.TanwirDB.chatUpload(blob, path).then(function (up) {
      if (!up || up.error) { recHide(); toast('الرسالة الصوتية مرفعتش — جرّب تاني'); return; }
      var file = { path: up.path, name: 'رسالة صوتية.' + ext, type: mt, size: blob.size };
      var done = function (r) {
        recHide();
        if (!r || r.error) { toast('الرسالة الصوتية مبعتتش — جرّب تاني'); return; }
        chat.reply = null;
        if (kind === 'dm') loadDm(chat.dmLast); else fetchChat(false);
      };
      if (kind === 'dm') window.TanwirDB.dmSend(chat.peer, '', file, rid).then(done);
      else window.TanwirDB.chatSend('', file, rid).then(done);
    });
  }

  /* ============ صور الحسابات: الرفع ============ */
  function pickAvatar() {
    var inp = document.getElementById('avFile');
    if (!inp) {
      inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = 'image/*';
      inp.id = 'avFile';
      inp.style.position = 'fixed';
      inp.style.left = '-9999px';
      inp.addEventListener('change', function () {
        var f = inp.files && inp.files[0];
        inp.value = '';
        inp.style.height = '';
        if (f) onAvatarFile(f);
      });
      document.body.appendChild(inp);
    }
    inp.click();
  }

  function onAvatarFile(file) {
    if (!file || !/^image\//.test(file.type)) { toast('اختار صورة من جهازك'); return; }
    toast('بنجهّز الصورة…');
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      var S = 512, c = document.createElement('canvas');
      c.width = S; c.height = S;
      var ctx = c.getContext('2d');
      var side = Math.min(img.width, img.height);
      ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, S, S);
      try { URL.revokeObjectURL(url); } catch (e) {}
      var q = 0.86, tries = 0;
      (function loop() {
        c.toBlob(function (b) {
          if (!b) { toast('مش قادر أجهّز الصورة'); return; }
          if (b.size > 200 * 1024 && tries < 4 && q > 0.45) { tries++; q -= 0.14; loop(); return; }
          sendAvatar(b);
        }, 'image/webp', q);
      })();
    };
    img.onerror = function () { toast('الصورة مش مقروءة'); };
    img.src = url;
  }

  function sendAvatar(blob) {
    var ext = blob.type.indexOf('png') > -1 ? 'png' : blob.type.indexOf('jpeg') > -1 ? 'jpg' : 'webp';
    var name = String((me && me.username) || 'u').replace(/[^A-Za-z0-9_-]/g, '') + '-' + Date.now().toString(36) + '.' + ext;
    db().uploadAvatar(blob, name).then(function (r) {
      if (!r || r.error) { toast('الرفع فشل — جرّب صورة تانية'); return; }
      return db().setAvatar(r.url).then(function (rr) {
        if (!rr || rr.error) { toast('مش قادر أحفظ الصورة'); return; }
        if (me) me.avatar_url = r.url;
        toast('صورتك اتغيرت');
        if (view === 'profile' || view === 'rank' || view === 'chat') render();
      });
    });
  }

  /* ============ router ============ */
  /* ============ المراحل (مسار مقفول يفتح بالتدريج) ============ */
  var stagesData = null, stagesLoading = false, stageSubj = '', stageSubjAll = false;
  var stageRun = null, inviteData = null, inviteLoading = false;

  function deviceHash() {
    try {
      var k = 'tanwir.device.v1', v = localStorage.getItem(k);
      if (!v) { v = window.TanwirDB.rand(16); localStorage.setItem(k, v); }
      return v;
    } catch (e) { return ''; }
  }

  function inviteLink(code) {
    var base = location.origin + location.pathname;
    return base + '?ref=' + encodeURIComponent(code);
  }

  function loadStages(force) {
    if (!me || !window.TanwirDB) { stagesData = null; return; }
    if (stagesLoading) return;
    if (stagesData && !force) return;
    stagesLoading = true;
    window.TanwirDB.stages().then(function (r) {
      stagesLoading = false;
      if (!r || r.offline || r.error) { stagesData = { subjects: [], done: 0, total: 0, err: true }; }
      else {
        stagesData = r;
        if (stagesData && Array.isArray(stagesData.subjects)) {
          stagesData.subjects = madhabFirstBy(stagesData.subjects.filter(function (s) { return !isHiddenSubject(s.subject) && contentAllowed(s.subject); }), function (s) { return s.subject; });
        }
      }
      if (!stageSubj) {
        var first = '';
        (stagesData.subjects || []).forEach(function (s) {
          if (!first) first = s.subject;
          if (!stageSubj && s.state !== 'locked') stageSubj = s.subject;
        });
        if (!stageSubj) stageSubj = first;
      }
      if (view === 'stages') render();
    });
  }

  function loadInvite() {
    if (!me || !window.TanwirDB || inviteLoading) return;
    if (inviteData && !inviteData.err) return;
    inviteLoading = true;
    window.TanwirDB.invite().then(function (r) {
      inviteLoading = false;
      if (!r || r.offline || r.error) inviteData = { err: true };
      else inviteData = r;
      if (view === 'profile') render();
    });
  }

  function stageGroups() {
    var map = {}, order = [];
    ((stagesData && stagesData.subjects) || []).forEach(function (s) {
      if (!map[s.subject]) { map[s.subject] = []; order.push(s.subject); }
      map[s.subject].push(s);
    });
    return { map: map, order: order };
  }

  function diffPill(d) {
    var c = d === 'صعب' ? 'bad' : d === 'متوسط' ? 'mid' : 'easy';
    return '<span class="stage-pill ' + c + '">' + esc(d) + '</span>';
  }

  var mastery = { data: null, loading: false, err: null };
  function loadMastery() {
    if (!me || !db() || !db().mastery || mastery.loading) return;
    mastery.loading = true;
    db().mastery().then(function (r) {
      mastery.loading = false;
      if (!r || r.error) { mastery.err = (r && r.error) || 'net'; return; }
      mastery.data = r;
      if (view === 'stages') render();
    }).catch(function () { mastery.loading = false; mastery.err = 'net'; });
  }
  function masteryHTML() {
    if (!mastery.data && !mastery.loading && !mastery.err) loadMastery();
    var d = mastery.data;
    var head = '<div class="card mastery"><div class="mf-head"><b>نسبة إتقانك</b>' +
      (d ? '<span class="mf-overall">' + (d.overall || 0) + '%</span>' : '') + '</div>';
    if (!d) {
      return head + '<p class="tiny">' + (mastery.err ? 'مش قادر أجيب نسبة الإتقان دلوقتي' : 'بنحسب نسبة إتقانك…') + '</p></div>';
    }
    if (!(d.subjects || []).length) {
      return head + '<p class="tiny">لسه مفيش محاولات كفاية. خلّص أول اختبار في أي مادة وهتلاقي نسبة إتقانك هنا.</p></div>';
    }
    return head + '<p class="tiny">محسوبة من ' + (d.attempts || 0) + ' محاولة على السيرفر — كل ما تحل أكتر، الرقم بيبقى أصدق.</p>' +
      '<div class="mf-list">' + d.subjects.slice(0, 8).map(function (x) {
        var pct = Math.max(0, Math.min(100, Number(x.pct) || 0));
        return '<div class="mf-row"><span class="mf-name">' + esc(x.subject || 'مادة') + '</span>' +
          '<span class="mf-bar"><i style="width:' + pct + '%"></i></span>' +
          '<span class="mf-pct">' + pct + '%</span></div>';
      }).join('') + '</div></div>';
  }

  function stagesHTML() {
    if (!me) {
      return '<section class="block" style="margin-top:6px"><div class="block-head"><h2>المراحل</h2><span class="muted">مسار مقفول</span></div>' +
        '<div class="card"><p class="qtext" style="margin-top:0">المسار ده بيقفل كل مرحلة لحد ما تخلص اللي قبلها، عشان تمشي خطوة خطوة من غير ما تتوه.</p>' +
        '<p class="tiny">تقدمك بيتحفظ على حسابك — عشان كده محتاج تسجّل حساب عشان تبدأ.</p>' +
        '<div class="row" style="margin-top:12px"><button class="btn primary" type="button" data-act="goProfile">سجّل حسابك</button></div></div>' + footerHTML() + '</section>';
    }
    if (!stagesData) { loadStages(); return '<section class="block" style="margin-top:6px"><div class="block-head"><h2>المراحل</h2></div><div class="card"><p class="tiny">بنحمّل مسارك…</p></div></section>'; }
    if (stageRun) {
      if (stageRun.res) return stageResultHTML();
      return stageRunHTML();
    }
    var g = stageGroups();
    if (!g.order.length) {
      return '<section class="block" style="margin-top:6px"><div class="block-head"><h2>المراحل</h2></div>' +
        '<div class="empty"><b>المراحل لسه بتتجهّز</b><p>لما بنك الأسئلة يكمل لكل مادة، المسار بيظهر هنا أوتوماتيك.</p></div></section>' + footerHTML();
    }
    if (!stageSubj || !g.map[stageSubj]) stageSubj = g.order[0];
    var list = g.map[stageSubj];
    var done = (stagesData.done || 0), total = (stagesData.total || 0);
    var pct = total ? Math.round(done / total * 100) : 0;
    var subDone = list.filter(function (s) { return s.state === 'passed'; }).length;

    var isOwnerStages = !!(stagesData && stagesData.owner);
    var html = '<section class="block" style="margin-top:6px"><div class="block-head"><h2>المراحل</h2>' +
      '<span class="muted">' + (isOwnerStages ? total + ' مرحلة' : done + ' من ' + total + ' مرحلة') + '</span></div>';

    if (stagesData && stagesData.owner) {
      html += '<div class="note"><div><b>أنت المالك</b><span>كل المراحل مفتوحة لك من غير أي شرط أو قفل — الشرط بيتطبق على الطلبة والمشرفين بس.</span></div></div>';
    }
    if (!(stagesData && stagesData.owner)) html += masteryHTML();
    if (!(stagesData && stagesData.owner)) html += '<div class="card stage-hero">' +
      '<div class="stage-hero-top">' +
      '<span class="hero-ring">' + ringSVG(pct, 92, 8) + '<span class="val">' + pct + '%</span></span>' +
      '<div class="stage-hero-txt"><b>تقدمك في المسار</b>' +
      '<span>خلصت ' + done + ' من ' + total + ' مرحلة</span>' +
      '<small>' + esc(stageSubj) + ' · ' + subDone + ' من ' + list.length + ' في المادة دي</small></div></div>' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
      '<p class="tiny">كل مرحلة بتفتح لما تخلص اللي قبلها. لو قفلت في مرحلة، دوس «مساعدة» وهتفتحلك شرح وأسئلة أسهل.</p></div>';

    var shown = stageSubjAll ? g.order : g.order.slice(0, 6);
    var hiddenCount = g.order.length - shown.length;
    html += '<div class="stage-subj-row">' + shown.map(function (name) {
      var arr = g.map[name], d = arr.filter(function (s) { return s.state === 'passed'; }).length;
      return '<button type="button" class="chip-btn' + (name === stageSubj ? ' on' : '') + '" data-act="stageSubj" data-s="' + esc(name) + '">' +
        esc(name) + (isOwnerStages ? '' : ' <b>' + d + '/' + arr.length + '</b>') + '</button>';
    }).join('') +
      (hiddenCount > 0 ? '<button type="button" class="chip-btn more" data-act="stageSubjAll">+' + hiddenCount + ' مواد</button>' : '') +
      (stageSubjAll && g.order.length > 6 ? '<button type="button" class="chip-btn more" data-act="stageSubjAll">أقل</button>' : '') +
      '</div>';

    html += '<div class="stage-path">';
    list.forEach(function (s) {
      var st = s.state;
      var icon = st === 'passed' ? ico('check', 15) : st === 'locked' ? ico('lock', 15) : ico('play', 15);
      html += '<div class="stage-card ' + st + '">' +
        '<div class="stage-no">' + s.idx + '</div>' +
        '<div class="stage-main">' +
        '<div class="stage-line"><b>' + esc(s.title) + '</b>' + diffPill(s.difficulty) + '</div>' +
        '<small>' + esc(s.chapter || '') + ' · ' + s.qcount + ' أسئلة · النجاح ' + s.pass_pct + '%</small>' +
        (st === 'locked'
          ? '<p class="stage-lock">' + esc(s.unlock_text || 'هتفتح لما تخلص المرحلة اللي قبلها') + '</p>'
          : st === 'passed'
            ? '<p class="stage-ok">خلصتها · أفضل نتيجة ' + s.best_pct + '%</p>'
            : '<p class="stage-open-txt">مفتوحة دلوقتي' + (s.best_pct ? ' · أفضل نتيجة ' + s.best_pct + '%' : '') + '</p>') +
        (st !== 'locked' && s.best_pct ? '<div class="bar"><i style="width:' + s.best_pct + '%"></i></div>' : '') +
        (st === 'locked' && s.fails >= 3 ? '<p class="tiny">قفلت ' + s.fails + ' مرات — جرّب «مساعدة» بعد ما تفتح.</p>' : '') +
        '</div>' +
        '<button class="btn ' + (st === 'locked' ? 'ghost' : 'primary') + ' sm stage-go" type="button" data-act="stageOpen" data-s="' + esc(s.subject) + '" data-i="' + s.idx + '"' +
        (st === 'locked' ? ' disabled' : '') + '>' + (st === 'locked' ? ico('lock', 15) + ' مقفولة' : (st === 'passed' ? ico('check', 15) + ' راجع' : ico('play', 15) + ' ابدأ')) + '</button>' +
        '</div>';
    });
    html += '</div>';
    html += footerHTML() + '</section>';
    return html;
  }

  /* تصحيح صورة الورقة موقوف لحد ما نختار مزود شروطه تسمح بمنصة تعليمية للقاصرين (قرار أحمد) */
  var VISION_GRADING = false;

  function essayPhotoResize(file, cb) {
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      var max = 1400;
      var w = img.width, h = img.height;
      if (w > max || h > max) { var k = Math.min(max / w, max / h); w = Math.round(w * k); h = Math.round(h * k); }
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      try { URL.revokeObjectURL(url); } catch (e) {}
      var q = 0.82, tries = 0;
      (function loop() {
        c.toBlob(function (b) {
          if (!b) { cb(null); return; }
          if (b.size > 900 * 1024 && tries < 3 && q > 0.5) { tries++; q -= 0.12; loop(); return; }
          var fr = new FileReader();
          fr.onload = function () { cb(String(fr.result || '')); };
          fr.onerror = function () { cb(null); };
          fr.readAsDataURL(b);
        }, 'image/jpeg', q);
      })();
    };
    img.onerror = function () { try { URL.revokeObjectURL(url); } catch (e) {} cb(null); };
    img.src = url;
  }

  function onEssayPhoto(qid, file) {
    var box = document.getElementById('grade-' + qid);
    if (!box) return;
    if (!file || !/^image\//.test(file.type)) { box.innerHTML = '<p class="tiny">اختار صورة من الكاميرا أو من جهازك</p>'; return; }
    if (!me) { box.innerHTML = '<p class="tiny">سجّل دخول الأول عشان نورو يصحّح</p>'; return; }
    box.innerHTML = '<p class="tiny">بنقرأ الورقة… استحمل ثواني</p>';
    essayPhotoResize(file, function (dataUrl) {
      if (!dataUrl) { box.innerHTML = '<p class="tiny">الصورة مش مقروءة — جرّب تاني</p>'; return; }
      var q = (stageRun && stageRun.questions || []).filter(function (x) { return String(x.id) === String(qid); })[0];
      var model = (q && (q.why || q.w || q.model || q.answer)) || '';
      window.TanwirDB.aiGrade(dataUrl, q ? q.q : '', model).then(function (r) {
        if (!r || r.offline) { box.innerHTML = '<p class="tiny">مش قادر أوصل للسيرفر — جرّب تاني</p>'; return; }
        if (r.error) { box.innerHTML = '<p class="tiny">التصحيح مش متاح دلوقتي — جرّب تاني بعد شوية</p>'; return; }
        if (!r.readable) {
          box.innerHTML = '<div class="eg eg-warn"><b>الصورة مش واضحة</b><span>' + esc(r.feedback || 'جرّب تصورها تاني في نور كويس') + '</span></div>';
          return;
        }
        var cls = r.verdict === 'right' ? 'eg-right' : (r.verdict === 'partial' ? 'eg-partial' : 'eg-wrong');
        var label = r.verdict === 'right' ? 'إجابتك صح' : (r.verdict === 'partial' ? 'إجابتك فيها جزء صح' : 'فيه غلط في إجابتك');
        box.innerHTML = '<div class="eg ' + cls + '"><b>' + label + '</b><span>' + esc(r.feedback || '') + '</span>' +
          '<small>ده تصحيح آلي للمساعدة — درجتك بتتحسب من التسليم على السيرفر.</small></div>';
      });
    });
  }

  function isEssayQ(q) { return !q || !q.options || !q.options.length; }
  function essayText(t) { return String(t == null ? '' : t).replace(/\s+/g, ' ').trim(); }

  function stageRunHTML() {
    var r = stageRun;
    var q = r.questions[r.i];
    var ans = r.answers[q.id];
    var pct = Math.round((r.i + 1) / r.questions.length * 100);
    var html = '<section class="card qcard">' +
      '<div class="qtop"><span class="qmeta">' + esc(r.subject) + ' · ' + esc(r.title) + '</span>' +
      '<span class="qmeta">' + diffPill(r.difficulty) + ' · سؤال ' + (r.i + 1) + ' من ' + r.questions.length + '</span></div>' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
      '<p class="qtext" dir="auto">' + esc(q.q) + '</p>' +
      (pageLabel(q.page) ? '<p class="tiny qpage">' + esc(pageLabel(q.page)) + '</p>' : '') +
      (function () {
        if (isEssayQ(q)) {
          return '<div class="essay-wrap"><div class="essay-head"><b>سؤال مقالي</b><span>اكتب إجابتك بنفسك</span></div>' +
            '<textarea class="essay-box" data-essay="' + q.id + '" dir="auto" rows="6" placeholder="اكتب إجابتك هنا…">' + esc(r.essays[q.id] || '') + '</textarea>' +
            (VISION_GRADING ? '<div class="essay-photo"><button class="btn ghost sm" type="button" data-act="essayPhoto" data-q="' + q.id + '">' + ico('camera', 16) + ' صوّر ورقتك — نورو يصحّحها</button>' +
            '<input type="file" accept="image/*" capture="environment" data-essayfile="' + q.id + '" style="display:none">' +
            '<div class="essay-grade" id="grade-' + q.id + '"></div></div>' : '') +
            '<p class="tiny">الإجابة المقالية بتتحسب كإنك جاوبت، وبنوريك الإجابة النموذجية بعد التسليم. تصحيح الصورة ده مساعدة بس — مش بيغيّر درجتك.</p></div>';
        }
        return '<div class="opts">' + optOrder({ id: q.id, o: q.options, q: q.q }, runSeed(r)).map(function (oi, pos) {
          return '<button class="opt" type="button" data-act="stagePick" data-i="' + oi + '" aria-pressed="' + (ans === oi) + '" dir="auto">' +
            '<span class="k">' + OPT_LETTERS[pos] + '</span><span>' + esc(q.options[oi]) + '</span></button>';
        }).join('') + '</div>';
      })() +
      '<div class="qnav"><button class="btn ghost sm" type="button" data-act="stagePrev"' + (r.i === 0 ? ' disabled' : '') + '>السابق</button>' +
      '<div class="row"><button class="btn primary sm" type="button" data-act="stageNext">' +
      (r.i === r.questions.length - 1 ? 'سلّم المرحلة' : 'التالي') + '</button></div></div>' +
      (function () {
        var miss = r.questions.filter(function (x) { return isEssayQ(x) ? !essayText(r.essays[x.id]) : r.answers[x.id] == null; }).length;
        return miss ? '<p class="tiny missing-line">لسه فيه ' + miss + ' سؤال من غير إجابة — لو دست «سلّم المرحلة» هوديك عليهم</p>' : '';
      })() +
      '</section><p class="tiny" style="text-align:center;margin-top:12px">التصحيح على السيرفر — النتيجة بتتحسب بعد التسليم.</p>';
    return html;
  }

  function stageResultHTML() {
    var r = stageRun, res = r.res;
    var html = '<section class="card result">' +
      '<div class="score-ring">' + ringSVG(res.pct, 132, 10) + '<div class="val"><b>' + res.correct + '/' + res.total + '</b><span>' + res.pct + '%</span></div></div>' +
      '<h2>' + (res.passed ? (res.first_pass ? 'المرحلة اتفتحت! 🎉' : 'عدّيتها تاني') : 'لسه محتاج جولة كمان') + '</h2>' +
      '<p class="sub">' + esc(r.subject) + ' · ' + esc(r.title) + '</p>' +
      '<p class="pts-line">' + (res.points ? '+' + res.points + ' نقطة' : (res.passed ? 'المرحلة دي كانت متسجلة قبل كده — مفيش نقاط جديدة' : 'مفيش نقاط — لازم تعدّي المرحلة')) +
      (res.points_total != null ? ' · إجمالي نقاطك ' + res.points_total : '') + '</p>';

    if (res.passed) {
      html += '<div class="note"><div><b>المرحلة اللي بعدها</b><span>' +
        (res.next && res.next.title ? '«' + esc(res.next.title) + '»' + (res.next.chapter ? ' — ' + esc(res.next.chapter) : '') + ' بقت مفتوحة.' : 'دي كانت آخر مرحلة في المادة. عاش!') +
        '</span></div></div>';
    } else {
      html += '<p class="tiny" style="text-align:center">محتاج ' + r.pass_pct + '% عشان تعدّي. محاولاتك: ' + res.attempts +
        (res.help_needed ? ' — افتح «مساعدة» تحت، فيها شرح وأسئلة أسهل.' : '') + '</p>';
    }

    if (res.review && res.review.length) {
      html += '<div class="review"><h3 style="font-size:.86rem;font-weight:700;margin:18px 0 8px;color:var(--ink-2)">راجع اللي غلطت فيه</h3>' +
        res.review.map(function (w) {
          return '<div class="rev"><p class="rq">' + esc(w.q) + '</p>' +
            '<p class="ra bad"><b>إجابتك:</b><span>' + esc(w.your == null || w.options[w.your] == null ? 'بدون إجابة' : w.options[w.your]) + '</span></p>' +
            '<p class="ra"><b>الصح:</b><span>' + esc(w.options[w.correct]) + '</span></p>' +
            (w.why ? '<p class="why">' + esc(w.why) + '</p>' : '') + '</div>';
        }).join('') + '</div>';
    } else if (res.passed) {
      html += '<p class="note" style="justify-content:center">كل الإجابات صح — تمام.</p>';
    }

    if (res.essay_review && res.essay_review.length) {
      html += '<div class="review"><h3 style="font-size:.86rem;font-weight:700;margin:18px 0 8px;color:var(--ink-2)">الأسئلة المقالية — راجع إجابتك</h3>' +
        res.essay_review.map(function (w) {
          return '<div class="rev"><p class="rq">' + esc(w.q) + '</p>' +
            '<p class="ra"><b>إجابتك:</b><span>' + esc(w.your || '—') + '</span></p>' +
            '<p class="ra good"><b>الإجابة النموذجية:</b><span>' + esc(w.model || 'راجع الباب في الكتاب') + '</span></p>' +
            (w.page ? '<p class="why">ص ' + esc(w.page) + '</p>' : '') + '</div>';
        }).join('') + '</div>';
    }

    html += stageHelpHTML();

    html += '<div class="row" style="margin-top:18px;justify-content:center;flex-wrap:wrap">' +
      '<button class="btn" type="button" data-act="stageRetry">جرّب تاني</button>' +
      (res.passed && res.next && res.next.title ? '<button class="btn primary" type="button" data-act="stageOpen" data-s="' + esc(r.subject) + '" data-i="' + res.next.idx + '">المرحلة اللي بعدها</button>' : '') +
      '<button class="btn ghost" type="button" data-act="stageBack">رجوع للمسار</button></div>';
    return html + '</section>' + footerHTML();
  }

  function stageHelpHTML() {
    var r = stageRun;
    if (!r) return '';
    if (!r.help) {
      return '<div class="row" style="margin-top:14px;justify-content:center"><button class="btn" type="button" data-act="stageHelp">مساعدة — شرح مختصر وأسئلة أسهل</button></div>';
    }
    var h = r.help;
    if (h.err) return '<p class="tiny" style="text-align:center;margin-top:12px">المساعدة مش متاحة دلوقتي.</p>';
    var html = '<div class="card stage-help"><b>مساعدة سريعة</b>';
    if (h.tips && h.tips.length) {
      html += '<div class="tips">' + h.tips.map(function (t) {
        return '<div class="tip"><p class="rq">' + esc(t.q) + '</p><p class="why">' + esc(t.why) + '</p></div>';
      }).join('') + '</div>';
    } else {
      html += '<p class="tiny">راجع الباب في تبويب الملخصات قبل ما تعيد.</p>';
    }
    if (h.easier && h.easier.length) {
      html += '<p class="tiny" style="margin-top:12px"><b>أسئلة تسخين أسهل:</b></p><div class="warm">' + h.easier.map(function (q, i) {
        return '<details class="warm-q"><summary>' + esc(q.q) + '</summary>' +
          '<p class="tiny">' + (q.options || []).map(function (o, k) {
            return (k === q.correct ? '✅ ' : '• ') + esc(o);
          }).join('<br>') + '</p>' + (q.why ? '<p class="why">' + esc(q.why) + '</p>' : '') + '</details>';
      }).join('') + '</div>';
    }
    return html + '</div>';
  }

  function stageAct(act, b) {
    if (act === 'stageSubjAll') { stageSubjAll = !stageSubjAll; render(); return; }
    if (act === 'stageSubj') { stageSubj = b.getAttribute('data-s') || stageSubj; stageSubjAll = false; render(); return; }
    if (act === 'stageBack') { if (stageRun && !stageRun.res) clearAttempt('stage', attemptKeyStage(stageRun)); stageRun = null; loadStages(true); render(); return; }
    if (act === 'stageOpen') {
      if (!window.TanwirDB || !me) { toast('سجّل دخول الأول'); return; }
      var s = b.getAttribute('data-s'), i = parseInt(b.getAttribute('data-i'), 10);
      toast('بنفتح المرحلة…');
      window.TanwirDB.stageStart(s, i).then(function (r) {
        if (!r || r.offline) { toast('مش قادر أوصل للسيرفر'); return; }
        if (r.error === 'locked') { toast('المرحلة دي لسه مقفولة'); return; }
        if (r.error) { toast('مش عارف أفتح المرحلة'); return; }
        stageRun = { subject: r.subject, idx: r.idx, title: r.title, chapter: r.chapter, difficulty: r.difficulty,
          pass_pct: r.pass_pct, questions: r.questions || [], answers: {}, essays: {}, i: 0, res: null, help: null };
        attemptLast = '';
        var _sr = stageRun;
        window.TanwirDB.attemptGet('stage', attemptKeyStage(_sr)).then(function (a) {
          if (!a || a.offline || a.error || !a.payload || typeof a.payload !== 'object') return;
          var pl = a.payload, n = _sr.questions.length;
          if (pl.answers && typeof pl.answers === 'object') _sr.answers = pl.answers;
          if (pl.essays && typeof pl.essays === 'object') _sr.essays = pl.essays;
          if (typeof pl.i === 'number' && pl.i >= 0 && pl.i < n) _sr.i = pl.i;
          if (pl.seed) _sr.seed = pl.seed;
          toast('رجعتك لنفس السؤال اللي وقفت عنده');
          render();
        });
        go('stages');
      });
      return;
    }
    if (!stageRun) return;
    if (act === 'essayPhoto') {
      var _q = b.getAttribute('data-q');
      var _inp = document.querySelector('[data-essayfile="' + _q + '"]');
      if (_inp) _inp.click();
      return;
    }
    if (act === 'stagePick') { stageRun.answers[stageRun.questions[stageRun.i].id] = parseInt(b.getAttribute('data-i'), 10); render(); return; }
    if (act === 'stagePrev') { if (stageRun.i > 0) stageRun.i--; render(); return; }
    if (act === 'stageNext') {
      if (stageRun.i < stageRun.questions.length - 1) { stageRun.i++; render(); return; }
      submitStage();
      return;
    }
    if (act === 'stageRetry') { if (stageRun) clearAttempt('stage', attemptKeyStage(stageRun)); stageRun.res = null; stageRun.i = 0; stageRun.answers = {}; stageRun.essays = {}; stageRun.help = null; render(); return; }
    if (act === 'stageHelp') {
      var rr = stageRun;
      if (rr.help) { rr.help = null; render(); return; }
      toast('بنجهّز المساعدة…');
      window.TanwirDB.stageHelp(rr.subject, rr.idx).then(function (h) {
        rr.help = (!h || h.offline || h.error) ? { err: true } : h;
        render();
      });
      return;
    }
    if (act === 'copyInvite') {
      var el = document.getElementById('inviteLink');
      var val = el ? el.value : '';
      if (!val) return;
      var done = function () { toast('اتنسخ اللينك'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(val).then(done, function () { if (el) { el.select(); document.execCommand('copy'); done(); } });
      else if (el) { el.select(); document.execCommand('copy'); done(); }
      return;
    }
  }

  function submitStage() {
    var r = stageRun;
    var missIdx = -1, left = 0;
    for (var i = 0; i < r.questions.length; i++) {
      var qq = r.questions[i];
      var empty = isEssayQ(qq) ? !essayText(r.essays[qq.id]) : (r.answers[qq.id] == null);
      if (empty) { left++; if (missIdx < 0) missIdx = i; }
    }
    if (missIdx >= 0) {
      r.i = missIdx;
      render();
      toast('فيه ' + left + ' سؤال من غير إجابة — وديتك لأول واحد');
      return;
    }
    toast('بنسلّم ونصحّح…');
    var essays = {};
    r.questions.forEach(function (q) { if (isEssayQ(q)) { var t = essayText(r.essays[q.id]); if (t) essays[q.id] = t; } });
    window.TanwirDB.stageSubmit(r.subject, r.idx, r.answers, essays).then(function (res) {
      if (res && res.error === 'essay_missing') { toast('لسه فيه ' + (res.missing || '') + ' سؤال مقالي من غير إجابة'); render(); return; }
      if (res && String(res.error).indexOf('too_many_attempts') >= 0) { toast('جرّبت المرحلة دي كتير النهاردة — جرّب تاني بكرة'); render(); return; }
      if (res && String(res.error).indexOf('too_fast') >= 0) { toast('استنى شوية — لسه بدأت المرحلة. سلّم بعد ما تقرا الأسئلة'); render(); return; }
      if (!res || res.offline || res.error) { toast('مش قادر أسلّم دلوقتي'); return; }
      r.res = res;
      clearAttempt('stage', attemptKeyStage(r));
      if (me && res.points_total != null) { me.total = res.points_total; me.level = levelFromPoints(me.total); }
      if (res.passed) { addXp(0); }
      if (me) {
        /* من غير ده المسار والنقاط والترتيب كانوا بيفضلوا على حالتهم القديمة */
        stagesData = null; loadStages(true);
        gam.stats = null; loadGam(true);
        board2.rows = null; loadBoard2();
        refreshMe();
      }
      if (res.points) toast('+' + res.points + ' نقطة · إجمالي ' + (res.points_total || 0));
      else if (res.passed && res.points_total != null) toast('إجمالي ' + res.points_total + ' نقطة');
      render();
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
    });
  }

  /* ============ النقاط والشارات والمتجر ============ */
  var gam = { stats: null, rewards: null, redemptions: null, shop: null, perks: null, loading: false, err: '' };

  /* شارة على شكل درع/ميدالية: درع + رمز جوه */
  var SHIELD_D = 'M12 2.2 20 5.3v6.1c0 4.7-3.4 7.9-8 9.4-4.6-1.5-8-4.7-8-9.4V5.3z';
  function medalSVG(k, on) {
    var m = BADGE_ICON[k] || ['star', '#8A6620'];
    var g = BADGE_PATH[m[0]] || BADGE_PATH.star;
    return '<svg viewBox="0 0 24 24" width="44" height="44" aria-hidden="true">' +
      '<path class="medal-shield" d="' + SHIELD_D + '"/>' +
      '<path class="medal-glyph" d="' + g + '" transform="translate(6.6,5.6) scale(0.45)"/>' +
      '</svg>';
  }

  var BADGE_CATALOG = [
    { k: 'first_stage', t: 'أول مرحلة', d: 'خلّصت أول مرحلة في أي مادة', i: '🎯' },
    { k: 'five_stages', t: '٥ مراحل', d: 'خلّصت ٥ مراحل', i: 'flame' },
    { k: 'twelve_stages', t: '١٢ مرحلة', d: 'خلّصت ١٢ مرحلة', i: '🏅' },
    { k: 'ten_tries', t: '١٠ اختبارات', d: 'حلّيت ١٠ اختبارات', i: '📝' },
    { k: 'fifty_tries', t: '٥٠ اختبار', d: 'حلّيت ٥٠ اختبار', i: '📚' },
    { k: 'perfect', t: 'الدرجة الكاملة', d: 'جبت ١٠٠٪ في مرحلة', i: 'trophy' },
    { k: 'perfect3', t: 'ثلاث كوامل', d: 'جبت ١٠٠٪ في ٣ مراحل', i: '🌟' },
    { k: 'q100', t: '١٠٠ سؤال', d: 'جاوبت ١٠٠ سؤال', i: '✍️' },
    { k: 'q500', t: '٥٠٠ سؤال', d: 'جاوبت ٥٠٠ سؤال', i: '🧠' },
    { k: 'streak3', t: '٣ أيام ورا بعض', d: 'ذاكرت ٣ أيام متتالية', i: '📅' },
    { k: 'streak7', t: 'أسبوع كامل', d: 'ذاكرت ٧ أيام متتالية', i: '⚡' },
    { k: 'streak14', t: 'أسبوعين', d: 'ذاكرت ١٤ يوم متتالي', i: '🔆' },
    { k: 'streak30', t: 'شهر كامل', d: 'ذاكرت ٣٠ يوم متتالي', i: '🗓️' },
    { k: 'chapter1', t: 'باب كامل', d: 'خلّصت باب كامل بكل مراحله', i: 'door' },
    { k: 'chapter5', t: '٥ أبواب', d: 'خلّصت ٥ أبواب كاملة', i: '🏛️' },
    { k: 'subject5', t: '٥ مراحل في مادة', d: '٥ مراحل في مادة واحدة', i: '🎓' },
    { k: 'subject10', t: '١٠ مراحل في مادة', d: '١٠ مراحل في مادة واحدة', i: '🥇' },
    { k: 'top10', t: 'من العشرة الأوائل', d: 'دخلت ترتيب الأسبوع العشرة الأوائل', i: '📈' },
    { k: 'top1', t: 'الأول أسبوعيًا', d: 'كنت رقم ١ في ترتيب الأسبوع', i: '👑' },
    { k: 'inviter1', t: 'داعية', d: 'أول صاحب دخل من لينكك واتأكد', i: '🤝' },
    { k: 'inviter3', t: 'داعية ذهبي', d: '٣ أصحاب اتأكدوا من لينكك', i: '💫' },
    { k: 'week300', t: 'أسبوع قوي', d: '٣٠٠ نقطة في أسبوع واحد', i: '🚀' },
    { k: 'points1000', t: 'ألف نقطة', d: 'وصلت ١٠٠٠ نقطة', i: '🎖️' },
    { k: 'points2500', t: '٢٥٠٠ نقطة', d: 'وصلت ٢٥٠٠ نقطة', i: '🏆' }
  ];

  function loadGam(force) {
    if (!me || !window.TanwirDB) return;
    if (gam.loading) return;
    if (gam.stats && !force) return;
    gam.loading = true;
    var DB = window.TanwirDB;
    Promise.all([DB.myStats(), DB.shopList ? DB.shopList() : null, DB.shopHistory ? DB.shopHistory() : null, DB.perksMe ? DB.perksMe() : null]).then(function (r) {
      gam.loading = false;
      var s = r[0], shop = r[1], hist = r[2], perks = r[3];
      if (!s || s.offline || s.error) { gam.err = 'مش قادر أجيب نقاطك دلوقتي'; }
      else { gam.stats = s; gam.err = ''; }
      if (shop && !shop.error && !shop.offline) {
        gam.shop = shop.items || [];
        gam.points = shop.points;
        if (gam.stats && shop.points != null) gam.stats.points = shop.points;
      } else { gam.shop = []; }
      gam.redemptions = (hist && !hist.error && !hist.offline && Array.isArray(hist)) ? hist : [];
      gam.perks = (perks && !perks.error && !perks.offline && Array.isArray(perks)) ? perks : [];
      if (view === 'rank' || view === 'profile') render();
    });
  }

  function levelCardHTML() {
    var s = gam.stats;
    if (!s) {
      if (!gam.err && !gam.loading) loadGam();
      return '<div class="card lvl-card"><p class="tiny">' + (gam.err || 'بنحمّل مستواك…') + '</p></div>';
    }
    var lvl = s.level || 1, floor = s.level_floor || 0, next = s.next_level_at || 100;
    var span = Math.max(1, next - floor);
    var pct = Math.max(0, Math.min(100, Math.round((s.points - floor) / span * 100)));
    var html = '<div class="card lvl-card">' +
      '<div class="lvl-top"><span class="lvl-ring">' + ringSVG(pct, 84, 8) + '<span class="val">' + lvl + '</span></span>' +
      '<div class="lvl-txt"><b>المستوى ' + lvl + '</b>' +
      '<span>' + (s.points || 0) + ' نقطة</span>' +
      '<small>' + (next > s.points ? 'فاضل ' + (next - s.points) + ' نقطة للمستوى ' + (lvl + 1) : 'وصلت لأعلى مستوى') + '</small></div></div>' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="lvl-stats">' +
      '<div><b>' + (s.week || 0) + '</b><span>نقاط الأسبوع</span></div>' +
      '<div><b>' + (s.stages_done || 0) + '</b><span>مراحل خلّصتها</span></div>' +
      '<div><b>' + (s.rank_week ? '#' + s.rank_week : '—') + '</b><span>ترتيبك الأسبوعي</span></div>' +
      '<div><b>' + (s.rank_total ? '#' + s.rank_total : '—') + '</b><span>ترتيبك الكلي</span></div>' +
      '</div></div>';
    return html;
  }

  function badgesHTML() {
    var s = gam.stats;
    var have = (s && s.badges) ? s.badges : [];
    var count = have.length;
    var html = '<div class="card badges-card"><div class="badges-head"><b>الشارات</b><span class="muted">' + count + ' من ' + BADGE_CATALOG.length + '</span></div>' +
      '<div class="badges-grid">' + BADGE_CATALOG.map(function (b) {
        var on = have.indexOf(b.k) >= 0;
        return '<div class="badge-item' + (on ? ' on' : '') + '" title="' + esc(b.d) + '">' +
          '<span class="bi-icon">' + medalSVG(b.k, on) + '</span><b>' + esc(b.t) + '</b><small>' + esc(b.d) + '</small></div>';
      }).join('') + '</div></div>';
    return html;
  }

  var POINT_RULES = [
    { t: 'نجاح مرحلة', d: '٢ نقطة + ٢ لكل إجابة صح — والنجاح من ٧٠٪', i: 'check' },
    { t: 'الدرجة الكاملة', d: '١٠ نقاط بونص لكل مرحلة تجيبها ١٠٠٪', i: 'trophy' },
    { t: 'سلسلة الأيام', d: '٥ نقاط لـ٣ أيام، ١٢ لـ٧، ٢٠ لـ١٤، ٤٠ لـ٣٠ يوم', i: 'flame' },
    { t: 'باب كامل', d: '٤٠ نقطة لما تخلّص باب كامل بجودة ٨٥٪ أو أكتر', i: 'door' }
  ];

  function perkOf(kind) {
    var list = gam.perks || [];
    for (var i = 0; i < list.length; i++) if (list[i].kind === kind) return list[i];
    return null;
  }
  function perkVal(kind) {
    var p = perkOf(kind);
    return p ? String(p.value || '') : '';
  }
  function myNameStyle() {
    var v = perkVal('name_color');
    if (!v) return '';
    var c = v === 'burgundy' ? '#8A3140' : (v === 'emerald' ? '#2F6B4F' : '#8A6620');
    return ' style="color:' + c + ';font-weight:800"';
  }
  function myFrameClass() {
    var v = perkVal('frame');
    if (!v) return '';
    return ' av-frame av-frame-' + v.replace(/[^a-z]/gi, '');
  }
  function myPerkBadge() {
    var b = perkOf('badge');
    if (!b) return '';
    var label = badgeLabel(b.value);
    return '<span class="badge perk-badge">' + medalSVG(b.value === 'founder' ? 'points1000' : 'twelve_stages', true) + esc(label) + '</span>';
  }
  /* لقب مدفوع بيظهر جنب الاسم */
  function myTitleChip() {
    var t = perkOf('title');
    var v = t ? String(t.value || '') : '';
    if (!v) return '';
    return '<span class="title-chip">' + esc(v) + '</span>';
  }

  /* رسم الصنف جوه المتجر */
  function shopArt(r) {
    var kind = String((r && r.kind) || '');
    var v = String((r && (r.value || (r.payload && r.payload.value))) || '');
    if (!kind) {
      var tt = String((r && r.title) || '');
      if (/شارة/.test(tt)) kind = 'badge';
      else if (/إطار/.test(tt)) kind = 'frame';
      else if (/لقب/.test(tt)) kind = 'badge';
      else if (/لون/.test(tt)) kind = 'name_color';
    }
    var common = 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
    if (kind === 'name_color') {
      return '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">' +
        '<path d="M6 19 11 5h2l5 14M8.6 14h6.8" ' + common + '/>' +
        '<circle cx="19" cy="6" r="1.6" fill="currentColor" stroke="none"/></svg>';
    }
    if (kind === 'frame') {
      return '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">' +
        '<rect x="3.5" y="3.5" width="17" height="17" rx="4" ' + common + '/>' +
        '<circle cx="12" cy="12" r="3.4" ' + common + '/></svg>';
    }
    if (kind === 'badge') {
      return '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">' +
        '<path d="' + SHIELD_D + '" ' + common + '/>' +
        '<path d="' + BADGE_PATH.star + '" transform="translate(6.6,5.6) scale(0.45)" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round"/></svg>';
    }
    if (/founder|gold|ذهب/i.test(v + (r && r.title) || '')) {
      return '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">' +
        '<path d="' + BADGE_PATH.crown + '" ' + common + '/></svg>';
    }
    return '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">' +
      '<path d="M4 9.5 12 4l8 5.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z" ' + common + '/>' +
      '<path d="M12 4v16M4 9.5h16" ' + common + '/></svg>';
  }

  function storeHTML() {
    var items = gam.shop || [];
    var bal = (gam.points != null ? gam.points : (gam.stats ? gam.stats.points : 0)) || 0;
    var html = '<div class="card store-card"><div class="badges-head"><b>متجر المكافآت</b>' +
      '<span class="store-bal"><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5v9M9.4 10h5.2M9.4 14h5.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>رصيدك <b class="pts">' + bal + '</b></span></div>';
    if (!items.length) {
      html += '<p class="tiny">' + (gam.shop === null ? 'بنحمّل المتجر…' : 'المتجر فاضي دلوقتي — الإدارة بتجهّز أصناف جديدة.') + '</p></div>';
    } else {
      html += '<div class="store-grid">' + items.map(function (r) {
        var can = r.can_buy && bal >= r.cost;
        var limited = r.per_student_limit && r.owned >= r.per_student_limit;
        var out = (r.stock != null && r.stock <= 0);
        var label = out ? 'خلص' : (limited ? 'وصلت الحد' : (can ? 'استبدل' : 'مش كفاية'));
        var meta = [];
        if (r.stock != null) meta.push('باقي ' + r.stock);
        if (r.per_student_limit) meta.push('حد ' + r.per_student_limit + ' للطالب');
        return '<div class="store-item' + (can ? '' : ' locked') + '">' +
          '<span class="si-art">' + shopArt(r) + '</span>' +
          '<div class="si-body"><b>' + esc(r.title) + '</b>' +
          '<small>' + esc(r.note || '') + '</small>' +
          (meta.length ? '<span class="si-meta">' + esc(meta.join(' · ')) + '</span>' : '') + '</div>' +
          '<div class="si-foot"><span class="si-cost">' + r.cost + ' نقطة</span>' +
          '<button class="btn sm ' + (can ? 'primary' : 'ghost') + '" type="button" data-act="shopBuy" data-id="' + esc(r.id) + '"' + (can ? '' : ' disabled') + '>' + label + '</button></div></div>';
      }).join('') + '</div>';
    }
    html += '<div class="rules-box"><b>إزاي تكسب نقاط؟</b>' + POINT_RULES.map(function (x) {
      return '<div class="rule-row"><span class="ri">' + ico(x.i, 20) + '</span><span><b>' + esc(x.t) + '</b><i>' + esc(x.d) + '</i></span></div>';
    }).join('') + '</div>';
    var mine = gam.redemptions || [];
    if (mine.length) {
      html += '<div class="redemptions"><b>اللي استبدلته</b>' + mine.slice(0, 8).map(function (x) {
        return '<div class="rd"><span>' + esc(x.title) + '</span><i>' + x.cost + ' نقطة</i></div>';
      }).join('') + '</div>';
    }
    return html + '</div>';
  }

  var pubLast = null;
  function openPublicProfile(username) {
    if (!username || !window.TanwirDB || !window.TanwirDB.profilePublic) return;
    var old = document.getElementById('pubProfile');
    if (old) old.remove();
    var el = document.createElement('div');
    el.id = 'pubProfile';
    el.className = 'msg-menu';
    el.innerHTML = '<div class="mm-sheet pub-sheet"><div class="tiny" style="padding:18px 12px;text-align:center">بنحمّل البروفايل…</div></div>';
    document.body.appendChild(el);
    el.addEventListener('click', function (e) { if (e.target === el) el.remove(); });
    window.TanwirDB.profilePublic(username).then(function (p) {
      var sheet = el.querySelector('.mm-sheet');
      if (!p || p.error || p.offline) {
        sheet.innerHTML = '<div class="mm-head">البروفايل</div><p class="tiny" style="padding:10px 12px">مش قادر أجيب بيانات الحساب ده.</p>' +
          '<button class="mm-item ghost" type="button" data-act="closePub">تمام</button>';
        return;
      }
      var roleTxt = p.role === 'owner' ? 'مالك المنصة' : (p.role === 'admin' ? 'مشرف' : '');
      pubLast = p;
      var badges = (p.badges || []).map(function (b) {
        var m = BADGE_ICON[b] || ['shield', '#8A6620'];
        return '<span class="pub-bic" title="' + esc(badgeLabel(b)) + '"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="' + m[1] + '" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + BADGE_PATH[m[0]] + '"/></svg></span>';
      }).join('');
      sheet.innerHTML =
        '<div class="pub-top">' + avatarHTML({ display_name: p.display_name, avatar_url: p.avatar_url }, 'av big-av') +
        '<div class="pub-id"><b>' + esc(p.display_name) + '</b>' + (roleTxt ? '<small>' + roleTxt + '</small>' : '') + '</div></div>' +
        (p.bio ? '<p class="pub-bio">' + esc(p.bio) + '</p>' : '') +
        '<p class="tiny" style="padding:4px 12px 0">معانا من ' + joinedLabel(p.joined) + '</p>' +
        (p.branch ? '<div class="pub-rows"><div><span>الشعبة</span><b>' + esc(branchLabel(p.branch)) + '</b></div></div>' : '') +
        (badges ? '<div class="pub-badges">' + badges + '</div>' : '') +
        '<button class="mm-item" type="button" data-act="pubDm" data-u="' + esc(p.username) + '">مراسلة</button>' +
        '<button class="mm-item ghost" type="button" data-act="closePub">تمام</button>';
    });
  }
  /* ===== شارات كأيقونات صغيرة جنب الاسم ===== */
  var BADGE_ICON = {
    first_stage: ['star', '#8A6620'], five_stages: ['flame', '#B4552B'], twelve_stages: ['medal', '#8A6620'],
    ten_tries: ['book', '#3F5E4B'], fifty_tries: ['book', '#3F5E4B'], perfect: ['check', '#2E7D5B'],
    inviter1: ['hand', '#6E1F2E'], inviter3: ['star', '#8A6620'], week300: ['bolt', '#8A6620'],
    points1000: ['crown', '#8A6620'], pro: ['shield', '#6E1F2E'], founder: ['crown', '#8A6620']
  };
  var BADGE_PATH = {
    star: 'M12 3.4l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4L4.2 9.1l5.4-.8z',
    flame: 'M12 3c3 3.4 4.6 5.7 4.6 8.1A4.6 4.6 0 0 1 12 15.7a4.6 4.6 0 0 1-4.6-4.6C7.4 8.7 9 6.4 12 3z',
    medal: 'M9 3h6v5.2A3.6 3.6 0 0 1 12 11.8 3.6 3.6 0 0 1 9 8.2zM11 13h2l1 4h-4zM7.5 19h9v2h-9z',
    book: 'M4 5.5A2.5 2.5 0 0 1 6.5 3H19v16H6.5A2.5 2.5 0 0 0 4 21.5zM6.5 3v13',
    check: 'M4 12.5l5 5L20 6.5',
    hand: 'M8 12V6.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V12m0-.5a1.5 1.5 0 0 1 3 0V14a6 6 0 0 1-6 6H9a5 5 0 0 1-4.5-3L3 13.5a1.6 1.6 0 0 1 2.8-1.5L8 15',
    bolt: 'M13 2 5 13h5l-1 9 8-11h-5z',
    crown: 'M3 17l2-9 4.5 4L12 6l2.5 6L19 8l2 9zM3 19h18v2H3z',
    shield: 'M12 3l8 3.5v5c0 5-3.4 8.4-8 9.5-4.6-1.1-8-4.5-8-9.5v-5z'
  };
  var bmap = {}, bmapAsked = {};
  function loadBadgeMap(names) {
    if (!db() || !db().badgesMap || !me) return;
    var need = [];
    (names || []).forEach(function (n) { if (n && !bmapAsked[n]) { bmapAsked[n] = 1; need.push(n); } });
    if (!need.length) return;
    db().badgesMap(need).then(function (r) {
      if (!r || r.error || r.offline) { need.forEach(function (n) { delete bmapAsked[n]; }); return; }
      need.forEach(function (n) { bmap[n] = r[n] || []; });
      if (view === 'chat' || view === 'rank' || view === 'profile') render();
    }).catch(function () { need.forEach(function (n) { delete bmapAsked[n]; }); });
  }
  function badgeIconsFor(username, max) {
    var ks = bmap[username] || [];
    if (!ks.length) return '';
    return ks.slice(0, max || 3).map(function (k) {
      var m = BADGE_ICON[k] || ['shield', '#8A6620'];
      var t = badgeLabel(k);
      return '<svg class="bic" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="' + m[1] + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="' + esc(t) + '"><title>' + esc(t) + '</title><path d="' + BADGE_PATH[m[0]] + '"/></svg>';
    }).join('');
  }

  function badgeLabel(k) {
    for (var i = 0; i < BADGE_CATALOG.length; i++) if (BADGE_CATALOG[i].k === k) return BADGE_CATALOG[i].t;
    if (k === 'pro') return 'مذاكر محترف';
    if (k === 'founder') return 'المؤسس';
    return String(k || '');
  }
  function newIdem() {
    try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (e) {}
    return 'i' + Date.now() + Math.random().toString(36).slice(2, 10);
  }

  function gamAct(act, b) {
    if (act === 'shopBuy') {
      var sid = b.getAttribute('data-id');
      if (!sid || !window.TanwirDB || !window.TanwirDB.shopBuy) return;
      var item = (gam.shop || []).filter(function (x) { return String(x.id) === String(sid); })[0];
      if (!item) return;
      if (!confirm('تستبدل «' + item.title + '» بـ' + item.cost + ' نقطة؟')) return;
      b.disabled = true;
      window.TanwirDB.shopBuy(sid, newIdem()).then(function (r) {
        if (!r || r.offline) { toast('مش قادر أوصل للسيرفر'); b.disabled = false; return; }
        if (r.error === 'no_points') { toast('محتاج ' + (r.need || '') + ' نقطة كمان'); b.disabled = false; return; }
        if (r.error === 'out_of_stock') { toast('الصنف ده خلص'); b.disabled = false; return; }
        if (r.error === 'limit_reached') { toast('وصلت الحد المسموح للصنف ده'); b.disabled = false; return; }
        if (r.error) { toast('مش عارف أستبدل دلوقتي'); b.disabled = false; return; }
        toast(r.dup ? 'الطلب ده اتنفذ قبل كده' : 'تم: ' + r.title);
        if (me && r.points_total != null) me.total = r.points_total;
        gam.stats = null; gam.shop = null;
        loadGam(true);
      });
      return;
    }
    if (act === 'redeem') {
      var id = b.getAttribute('data-id');
      if (!id || !window.TanwirDB) return;
      b.disabled = true;
      window.TanwirDB.redeem(id).then(function (r) {
        if (!r || r.offline) { toast('مش قادر أوصل للسيرفر'); b.disabled = false; return; }
        if (r.error === 'no_points') { toast('محتاج ' + (r.need || '') + ' نقطة كمان'); b.disabled = false; return; }
        if (r.error === 'out_of_stock') { toast('المكافأة دي خلصت'); b.disabled = false; return; }
        if (r.error) { toast('مش عارف أستبدل دلوقتي'); b.disabled = false; return; }
        toast('اتعمل: ' + r.title);
        if (me && r.points_total != null) me.total = r.points_total;
        gam.stats = null;
        loadGam(true);
      });
      return;
    }
  }

  /* ============ كود استرجاع كلمة السر ============ */
  var recoveryCode = '';

  function normRecCode(c) { return String(c || '').replace(/[\s-]/g, '').toUpperCase(); }

  function makeRecoveryCode() {
    var abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var a = new Uint8Array(8);
    (window.crypto || window.msCrypto).getRandomValues(a);
    var out = '';
    for (var i = 0; i < 8; i++) { out += abc[a[i] % abc.length]; if (i === 3) out += '-'; }
    return out;
  }

  function recoveryHTML() {
    var code = recoveryCode || '';
    return '<section class="block" style="margin-top:6px"><div class="block-head"><h2>كود الاسترجاع</h2><span class="muted">مرة واحدة</span></div>' +
      '<div class="card rec-card">' +
      '<p class="qtext" style="margin-top:0">ده كود استرجاع حسابك. <b>احفظه في مكان آمن</b> — هو الطريقة الوحيدة ترجّع بيها حسابك لو نسيت كلمة السر، ومش هيظهر تاني.</p>' +
      '<div class="rec-code" id="recCode" dir="ltr">' + esc(code) + '</div>' +
      '<div class="row" style="margin-top:12px;justify-content:center;flex-wrap:wrap">' +
      '<button class="btn sm primary" type="button" data-act="copyRecovery">انسخ الكود</button>' +
      '<button class="btn sm" type="button" data-act="downloadRecovery">نزّله في ملف</button>' +
      '</div>' +
      '<p class="tiny">لو ضيّعته، الإدارة تقدر تصدرلك كود جديد من لوحة التحكم.</p>' +
      '<div class="row" style="margin-top:10px;justify-content:center"><button class="btn ghost" type="button" data-act="recDone">خلاص، حفظته</button></div>' +
      '</div>' + footerHTML() + '</section>';
  }

  function copyText(val, okMsg) {
    if (!val) return;
    var done = function () { toast(okMsg || 'اتنسخ'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(val).then(done, function () { fallbackCopy(val); done(); });
    } else { fallbackCopy(val); done(); }
  }
  function fallbackCopy(val) {
    var ta = document.createElement('textarea');
    ta.value = val; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) { /* ignore */ }
    document.body.removeChild(ta);
  }

  function recAct(act, b) {
    if (act === 'copyRecovery') { copyText(recoveryCode, 'اتنسخ الكود'); return; }
    if (act === 'downloadRecovery') {
      var txt = 'تنوير — كود استرجاع حسابك\n\nاسم المستخدم: ' + ((me && me.username) || '') +
        '\nكود الاسترجاع: ' + recoveryCode + '\n\nاحفظ الملف ده في مكان آمن.';
      try {
        var blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'tanwir-recovery-' + ((me && me.username) || 'account') + '.txt';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        toast('اتنزّل الملف');
      } catch (e) { toast('مش قادر أنزّل الملف — انسخ الكود بإيدك'); }
      return;
    }
    if (act === 'recDone') { recoveryCode = ''; go('plan'); if (!introSeen()) showIntro(); return; }
  }

  /* ============ حركة عمق 3D خفيفة (ماوس فقط) ============ */
  var depth = { on: false, el: null, raf: 0, bg: 0 };

  function initDepth() {
    if (!window.matchMedia) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    depth.on = true;
    document.addEventListener('pointermove', depthMove, { passive: true });
    document.addEventListener('pointerleave', depthReset, { passive: true });
    window.addEventListener('blur', depthReset);
  }

  function depthMove(ev) {
    if (!depth.on) return;
    var t = ev.target && ev.target.closest ? ev.target.closest('.card,.stage-card,.btn.primary,.me-card,.brow') : null;
    if (t !== depth.el) {
      if (depth.el) depth.el.style.transform = '';
      depth.el = t;
      if (t) t.classList.add('tilting');
    }
    var cx = ev.clientX, cy = ev.clientY;
    if (t) {
      var r = t.getBoundingClientRect();
      var px = (cx - r.left) / Math.max(1, r.width) - 0.5;
      var py = (cy - r.top) / Math.max(1, r.height) - 0.5;
      if (depth.raf) cancelAnimationFrame(depth.raf);
      depth.raf = requestAnimationFrame(function () {
        t.style.transform = 'perspective(900px) rotateX(' + (-py * 4.5).toFixed(2) + 'deg) rotateY(' +
          (px * 4.5).toFixed(2) + 'deg) translateZ(0)';
      });
    }
    if (depth.bg) return;
    depth.bg = requestAnimationFrame(function () {
      depth.bg = 0;
      var nx = (cx / window.innerWidth - 0.5), ny = (cy / window.innerHeight - 0.5);
      var o1 = document.querySelector('.orb-1'), o2 = document.querySelector('.orb-2'), brand = document.querySelector('.brand');
      if (o1) o1.style.transform = 'translate3d(' + (nx * 26).toFixed(1) + 'px,' + (ny * 20).toFixed(1) + 'px,0)';
      if (o2) o2.style.transform = 'translate3d(' + (nx * -34).toFixed(1) + 'px,' + (ny * -22).toFixed(1) + 'px,0)';
      if (brand) brand.style.transform = 'translate3d(' + (nx * -5).toFixed(1) + 'px,' + (ny * -4).toFixed(1) + 'px,0)';
    });
  }

  function depthReset() {
    if (depth.el) { depth.el.style.transform = ''; depth.el.classList.remove('tilting'); depth.el = null; }
    var o1 = document.querySelector('.orb-1'), o2 = document.querySelector('.orb-2'), brand = document.querySelector('.brand');
    if (o1) o1.style.transform = '';
    if (o2) o2.style.transform = '';
    if (brand) brand.style.transform = '';
  }

  /* ============ راوتينج بالرابط: الريفريش يفضل في نفس الصفحة ============ */
  var ROUTED = { plan: 1, stages: 1, materials: 1, rank: 1, assistant: 1, rules: 1, about: 1, profile: 1, admin: 1, chat: 1, quiz: 1, recovery: 1, cards: 1, games: 1, ratings: 1 };
  var routeLock = false, routePush = false, pendingQuiz = null;

  function routeHash() {
    if (!ROUTED[view]) return '#/plan';
    var q = [];
    if (view === 'stages' && stageSubj) q.push('s=' + encodeURIComponent(stageSubj));
    if (view === 'materials' && matFilter && matFilter !== 'all') q.push('f=' + encodeURIComponent(matFilter));
    if (view === 'quiz') {
      if (quiz && quiz.sid) {
        q.push('s=' + encodeURIComponent(quiz.sid));
        if (quiz.chapter) q.push('c=' + encodeURIComponent(quiz.chapter));
      } else if (quizTab && quizTab !== 'bank') q.push('tab=' + encodeURIComponent(quizTab));
    }
    if (view === 'chat' && chat.peer) q.push('p=' + encodeURIComponent(chat.peer));
    if (view === 'admin' && admin.tab) q.push('t=' + encodeURIComponent(admin.tab));
    return '#/' + view + (q.length ? '?' + q.join('&') : '');
  }

  function syncHash() {
    if (routeLock) return;
    var h = routeHash();
    if (location.hash === h) { routePush = false; return; }
    try {
      if (routePush) history.pushState({ r: h }, '', h);
      else history.replaceState({ r: h }, '', h);
    } catch (e) { location.hash = h; }
    routePush = false;
  }

  function saveQuizState() {
    try {
      if (view === 'quiz' && quiz && quiz.list && !quiz.done) {
        sessionStorage.setItem('tanwir.quiz', JSON.stringify({
          sid: quiz.sid, chapter: quiz.chapter, i: quiz.i, seed: quiz.seed,
          answers: quiz.answers, ids: quiz.list.map(function (q) { return q.id; })
        }));
      } else if (view !== 'quiz' || (quiz && quiz.done)) {
        sessionStorage.removeItem('tanwir.quiz');
      }
    } catch (e) {}
  }

  function readRoute() {
    var h = String(location.hash || '').replace(/^#\/?/, '');
    var o = {}, qi = h.indexOf('?');
    if (qi >= 0) {
      h.slice(qi + 1).split('&').forEach(function (kv) {
        var i = kv.indexOf('=');
        if (i > 0) { try { o[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1).replace(/\+/g, ' ')); } catch (e) {} }
      });
      h = h.slice(0, qi);
    }
    return { view: h.split('/')[0] || '', o: o };
  }

  function applyRoute(r) {
    view = r.view;
    if (r.view === 'stages' && r.o.s) stageSubj = r.o.s;
    if (r.view === 'materials' && r.o.f) matFilter = r.o.f;
    if (r.view === 'admin' && r.o.t) admin.tab = r.o.t;
    if (r.view === 'quiz' && r.o.tab) quizTab = r.o.tab;
    if (r.view === 'quiz' && r.o.s) { pendingQuiz = { sid: r.o.s, chapter: r.o.c || '' }; quiz = null; }
    if (r.view === 'chat') {
      var p = r.o.p || null;
      if (p !== chat.peer) {
        chat.peer = p;
        chat.peerDisplay = p || '';
        chat.dm = []; chat.dmLast = 0; chat.dmLoaded = false;
      }
    }
  }

  function bootRoute() {
    var r = readRoute();
    if (!r.view) { syncHash(); return; }
    if (!ROUTED[r.view]) { go('plan'); return; }
    applyRoute(r);
  }

  function restoreQuiz(sid, chapter) {
    var list = qsBySubject(sid).filter(function (q) { return !chapter || q.c === chapter; });
    if (!list.length) return false;
    var st = null;
    try { st = JSON.parse(sessionStorage.getItem('tanwir.quiz') || 'null'); } catch (e) {}
    if (st && st.sid === sid && (st.chapter || '') === (chapter || '') && st.ids && st.ids.length) {
      var byId = {};
      list.forEach(function (q) { byId[q.id] = q; });
      var ordered = st.ids.map(function (id) { return byId[id]; }).filter(Boolean);
      if (ordered.length) list = ordered;
    }
    quiz = { sid: sid, chapter: chapter || '', list: list, i: 0, answers: list.map(function () { return null; }), done: false, result: null };
    if (st && st.sid === sid && (st.chapter || '') === (chapter || '') && (st.answers || []).length === list.length) {
      if (st.seed) quiz.seed = st.seed;
      quiz.answers = st.answers.slice();
      quiz.i = Math.max(0, Math.min(Number(st.i) || 0, list.length - 1));
    }
    render();
    return true;
  }

  function tryPendingQuiz() {
    if (!pendingQuiz) return;
    var sid = pendingQuiz.sid, ch = pendingQuiz.chapter;
    if (!qsBySubject(sid).length) return;
    pendingQuiz = null;
    restoreQuiz(sid, ch);
  }

  window.addEventListener('popstate', function () {
    var r = readRoute();
    if (!r.view || !ROUTED[r.view]) return;
    routeLock = true;
    try { applyRoute(r); } catch (e) {}
    routeLock = false;
    render();
  });
  /* لو الرابط اتغير من برّه التطبيق (لينك مفتوح في نفس التاب أو عنوان اتكتب بالإيد) */
  window.addEventListener('hashchange', function () {
    if (routeLock) return;
    var r = readRoute();
    if (!r.view || !ROUTED[r.view]) return;
    if (r.view === view && routeHash() === (location.hash || '')) return;
    routeLock = true;
    try { applyRoute(r); } catch (e) {}
    routeLock = false;
    render();
  });

  /* ============ حفظ المحاولة على السيرفر (مرحلة / امتحان) ============ */
  var attemptTimer = null, attemptLast = '';

  function attemptKeyStage(r) { return String(r.subject) + '|' + String(r.idx); }

  function saveAttemptNow() {
    if (!window.TanwirDB || !me) return;
    var kind = '', key = '', payload = null;
    if (stageRun && !stageRun.res) {
      kind = 'stage'; key = attemptKeyStage(stageRun);
      payload = { i: stageRun.i, answers: stageRun.answers, essays: stageRun.essays, seed: runSeed(stageRun) };
    } else if (examRun && examRun.exam) {
      kind = 'exam'; key = String(examRun.exam.id);
      payload = { i: examRun.i, answers: examRun.answers, endsAt: examRun.endsAt, seed: runSeed(examRun) };
    }
    if (!payload) return;
    var sig = kind + '|' + key + '|' + JSON.stringify(payload);
    if (sig === attemptLast) return;
    attemptLast = sig;
    window.TanwirDB.attemptSave(kind, key, payload);
  }

  function scheduleAttemptSave() {
    if (!stageRun && !examRun) return;
    if (attemptTimer) return;
    attemptTimer = setTimeout(function () { attemptTimer = null; saveAttemptNow(); }, 1200);
  }

  function clearAttempt(kind, key) {
    attemptLast = '';
    if (window.TanwirDB && me) window.TanwirDB.attemptClear(kind, key);
  }

  var view = 'plan';

  /* أي خطأ في أي شاشة ميعملش شاشة بيضا: بنقول للمستخدم إن فيه مشكلة ونعرضله زرار تحديث */
  function renderFail(e) {
    try { console.error('render failed', e); } catch (err) {}
    var el = document.getElementById('view');
    if (!el) return;
    el.innerHTML = '<section class="card" style="margin:18px 0"><div class="empty">' +
      '<b>حصلت مشكلة في عرض الصفحة</b>' +
      '<p>جرّب تحديث الصفحة، ولو المشكلة فضلت ابعتلنا منها على الدعم.</p>' +
      '<button class="btn primary" type="button" onclick="location.reload()">حدّث الصفحة</button>' +
      '<button class="btn ghost" type="button" onclick="location.hash=\'#/plan\';location.reload()">رجّعني للخطة</button>' +
      '</div></section>';
    try { document.getElementById('bootSkelBox') && document.getElementById('bootSkelBox').remove(); } catch (err) {}
  }

  function render() {
    try { renderNow(); window.__tanwirBooted = true; } catch (e) { renderFail(e); }
  }

  function renderNow() {
    if (examRun && !examRun.timer) {
      examRun.timer = setInterval(function () {
        var el = $('#examTimer');
        if (el) el.textContent = fmtClock(examRun.endsAt - Date.now());
        if (Date.now() > examRun.endsAt) { clearInterval(examRun.timer); submitExam(true); }
      }, 1000);
    }
    var open = $$('#view details[open]').map(function (d) { return d.id; }).filter(Boolean);
    var el = $('#view');
    /* نحافظ على اللي المستخدم كتبه + مكان المؤشر + سكرول الشات قبل أي إعادة رسم */
    var keepFields = [];
    var keepFocus = null;
    var keepScroll = null;
    var keepWin = 0;
    try { keepWin = window.scrollY || document.documentElement.scrollTop || 0; } catch (e) {}
    try {
      var act0 = document.activeElement;
      Array.prototype.forEach.call(el.querySelectorAll('input[id], textarea[id]'), function (f) {
        if (!f.value) return;
        var rec = { id: f.id, value: f.value };
        if (act0 === f) {
          rec.focus = true;
          try { rec.s = f.selectionStart; rec.e = f.selectionEnd; } catch (err) {}
          keepFocus = f.id;
        }
        keepFields.push(rec);
      });
      var cl = el.querySelector('.chat-list');
      if (cl) keepScroll = { sel: '.chat-list', top: cl.scrollTop };
    } catch (e) {}
    try { document.body.classList.toggle('chat-full', view === 'chat' && (chat.full || !!chat.peer || !!grp.cur)); } catch (e) {}
    if (!window.__communityLoaded) { window.__communityLoaded = 1; setTimeout(loadCommunity, 400); }
    el.innerHTML = view === 'plan' ? planHTML() : view === 'recovery' ? recoveryHTML() : view === 'stages' ? stagesHTML() : view === 'quiz' ? quizHTML() : view === 'rank' ? rankHTML() : view === 'assistant' ? assistantHTML() : view === 'rules' ? rulesHTML() : view === 'about' ? aboutHTML() : view === 'profile' ? profileHTML() : view === 'admin' ? adminHTML() : view === 'chat' ? chatHTML() : view === 'cards' ? cardsHTML() : view === 'games' ? gamesHTML() : view === 'ratings' ? ratingsPageHTML() : matHTML();
    try {
      keepFields.forEach(function (rec) {
        var f = document.getElementById(rec.id);
        if (f && !f.value) f.value = rec.value;
      });
      if (keepScroll) {
        var cl2 = el.querySelector(keepScroll.sel);
        if (cl2) cl2.scrollTop = keepScroll.top;
      }
      /* نرجّع مكان الصفحة زي ما كان — مفيش قفز لفوق بعد أي إعادة رسم */
      if (keepWin > 0) window.scrollTo(0, keepWin);
      if (keepFocus) {
        var ff = document.getElementById(keepFocus);
        if (ff) {
          ff.focus();
          var rec2 = keepFields.filter(function (r) { return r.id === keepFocus; })[0];
          if (rec2 && rec2.s != null) { try { ff.setSelectionRange(rec2.s, rec2.e); } catch (err) {} }
        }
      }
    } catch (e) {}
    hydrateVoiceTimes();
    setTimeout(hydrateVoiceTimes, 350);
    setTimeout(hydrateVoiceTimes, 1400);
    open.forEach(function (id) { var d = document.getElementById(id); if (d) d.open = true; });
    $$('.tab').forEach(function (t) {
      if (t.getAttribute('data-view') === view) t.setAttribute('aria-current', 'page');
      else t.removeAttribute('aria-current');
    });
    paintStats();
    if (view === 'plan') bindPlan();
    if (view === 'quiz') bindQuiz();
    if (view === 'materials' || view === 'ratings') bindMat();
    if (view === 'rank') bindRank();
    if (view === 'assistant') bindAssistant();
    if (view === 'profile') bindProfile();
    if (view === 'admin') bindAdmin();
    if (view === 'chat') { bindChat(); paintPubBadge(); if (chatPublicVisible() && chat.loaded) markChatRead(); }
    if (view === 'chat') startChatPoll(); else stopChatPoll();
    if (view === 'about' && window.BRAND && window.BRAND.flags && window.BRAND.flags.showStudentCount && window.TanwirDB) {
      window.TanwirDB.publicCount().then(function (r) {
        var el = document.getElementById('studentCount');
        if (el && r && r.students != null) el.innerHTML = '<div class="note"><div><b>عدد الطلبة</b><span>' + r.students + ' طالب على تنوير</span></div></div>';
      });
    }
    if (view === 'about' && (window.BRAND && window.BRAND.flags && window.BRAND.flags.showStudentCount) && window.TanwirDB) {
      window.TanwirDB.publicCount().then(function (r) {
        var el = document.getElementById('studentCount');
        if (el && r && r.students != null) el.innerHTML = '<div><b>عدد الطلبة</b><span>' + r.students + ' طالب على تنوير</span></div>';
      });
    }
    syncHash();
    saveQuizState();
    scheduleAttemptSave();
  }

  function go(v) {
    /* الخروج من الامتحان أو الاختبار أو المرحلة بيمسح الجلسة — من غير أي أثر */
    if (view !== v) {
      if (view === 'quiz' && v !== 'quiz') {
        if (examRun && examRun.timer) { clearInterval(examRun.timer); }
        examRun = null; quiz = null;
      }
      if (view === 'stages' && v !== 'stages') { stageRun = null; }
      if (view === 'games' && v !== 'games') { game60Stop(); }
    }
    view = v;
    /* كل مرة بندخل الشات بنجيب قايمة الجروبات من السيرفر — عشان أي جروب اتمسح أو اتضاف يبان فورًا */
    if (v === 'chat') { try { grp.loaded = false; grp.list = null; } catch (e) {} }
    routePush = true;
    render();
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
  }

  /* ============ actions ============ */
  document.addEventListener('change', function (e) {
    var _t0 = e.target;
    if (!_t0 || !_t0.getAttribute || !_t0.getAttribute('data-essayfile')) return;
    var _f = _t0.files && _t0.files[0];
    var _qid = _t0.getAttribute('data-essayfile');
    _t0.value = '';
    onEssayPhoto(_qid, _f);
  });

  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t && (t.id === 'logActor' || t.id === 'logAction')) {
      if (t.id === 'logActor') admin.logActor = t.value || ''; else admin.logAction = t.value || '';
      if (admin.logT) clearTimeout(admin.logT);
      admin.logT = setTimeout(function () { admin.log = null; adminLogLoad(); }, 400);
      return;
    }
    if (t && t.id === 'chatSearchIn') {
      chat.search.q = t.value || '';
      if (chat.search.t) clearTimeout(chat.search.t);
      chat.search.t = setTimeout(chatSearchRun, 350);
      return;
    }
    if (t && (t.id === 'chatInput' || t.id === 'dmInput')) {
      if (t.value) pingTyping(t.id === 'dmInput' ? (chat.peer || 'public') : 'public');
      if (t.id === 'chatInput') mnShow(t);
      return;
    }
    if (!t || !t.getAttribute || !t.getAttribute('data-essay')) return;
    if (!stageRun) return;
    stageRun.essays[t.getAttribute('data-essay')] = t.value;
  });

  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t && t.id === 'dmFile') {
      var df = t.files && t.files[0];
      t.value = '';
      if (!df || !chat.peer) return;
      if (df.size > 8 * 1024 * 1024) { toast('أقصى حجم ٨ ميجا'); return; }
      if (!/^(image\/|application\/pdf$|text\/plain$|application\/msword$|application\/vnd\.openxmlformats)/.test(df.type || '')) { toast('النوع ده مش مدعوم — صور أو PDF أو Word'); return; }
      var din = document.getElementById('dmInput');
      var dtxt = din ? (din.value || '').trim() : '';
      toast('بنرفع الملف…');
      var dext = (df.name.split('.').pop() || 'bin').toLowerCase().slice(0, 5);
      var duser = (me && me.username) || 'u';
      var dpath = 'd/' + duser + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 7) + '.' + dext;
      if (!window.TanwirDB || !window.TanwirDB.chatUpload) { toast('الرفع مش متاح دلوقتي'); return; }
      window.TanwirDB.chatUpload(df, dpath).then(function (up) {
        if (!up || up.error) { toast('الملف مرفعش — جرّب تاني'); return; }
        window.TanwirDB.dmSend(chat.peer, dtxt, { path: up.path, name: df.name, type: df.type, size: df.size }).then(function (r) {
          if (!r || r.error) { toast('الملف اترفع بس الرسالة مبعتتش'); return; }
          if (din) { din.value = ''; din.style.height = ''; }
          toast('اتبعت');
          loadDm(chat.dmLast);
        });
      });
      return;
    }
    if (!t || t.id !== 'chatFile') return;
    var file = t.files && t.files[0];
    t.value = '';
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) { toast('أقصى حجم ٨ ميجا'); return; }
    if (!/^(image\/|application\/pdf$|text\/plain$|application\/msword$|application\/vnd\.openxmlformats)/.test(file.type || '')) { toast('النوع ده مش مدعوم — صور أو PDF أو Word'); return; }
    var inp = document.getElementById('chatInput');
    var txt = inp ? (inp.value || '').trim() : '';
    toast('بنرفع الملف…');
    var ext = (file.name.split('.').pop() || 'bin').toLowerCase().slice(0, 5);
    var user = (me && me.username) || 'u';
    var path = 'c/' + user + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 7) + '.' + ext;
    if (!window.TanwirDB || !window.TanwirDB.chatUpload) { toast('الرفع مش متاح دلوقتي'); return; }
    window.TanwirDB.chatUpload(file, path).then(function (up) {
      if (!up || up.error) { toast('الملف مرفعش — جرّب تاني'); return; }
      window.TanwirDB.chatSend(txt, { path: up.path, name: file.name, type: file.type, size: file.size }).then(function (r) {
        if (!r || r.error) { toast('الملف اترفع بس الرسالة مبعتتش'); return; }
        if (inp) { inp.value = ''; inp.style.height = ''; }
        toast('اتبعت');
        fetchChat(false);
      });
    });
  });

  document.addEventListener('click', function (e) {
    var tab = e.target.closest('.tab');
    if (tab) { go(tab.getAttribute('data-view')); return; }

    var b = e.target.closest('[data-act]');
    if (!b) return;
    var act = b.getAttribute('data-act');
    if (act && act.indexOf('game') === 0) {
      var gmap = { game60go: '60s', gameTf: 'tf', gameMatch: 'match', gameScramble: 'scramble', gameTower: 'tower' };
      if (gmap[act] && window.TanwirDB && TanwirDB.gamePlay) { try { TanwirDB.gamePlay(gmap[act]); } catch (e) {} }
    }
    if (act && act.indexOf('stage') === 0) { stageAct(act, b); return; }
    if (act === 'redeem' || act === 'shopBuy') { gamAct(act, b); return; }
    if (act === 'copyRecovery' || act === 'downloadRecovery' || act === 'recDone') { recAct(act, b); return; }
    if (act === 'adminRecovery') { adminRecovery(b.getAttribute('data-u')); return; }
    if (act === 'copyInvite') { stageAct(act, b); return; }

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
    if (act === 'branch') {
      state.branch = b.getAttribute('data-b');
      topicsCache.items = null; stagesData = null;
      save(); render(); refreshContent();
      return;
    }
    if (act === 'rules') { go('rules'); return; }
    if (act === 'about') { e.preventDefault(); go('about'); return; }
    if (act === 'ask') { ask(b.getAttribute('data-q')); return; }
    if (act === 'askGo') { go(b.getAttribute('data-v')); return; }
    if (act === 'askQuiz') { var qsid = b.getAttribute('data-sid'); go('quiz'); setTimeout(function () { startQuiz(qsid); }, 50); return; }
    if (act === 'importantQuiz') { startImportant(); return; }
    if (act === 'hours') {
      var dl = parseFloat(b.getAttribute('data-d')) || 0;
      setHours((Number(state.dailyHours) || 3) + dl);
      return;
    }
    if (act === 'goProfile') { go('profile'); return; }
    if (act === 'sndToggle') { sndSet(!sndOn()); if (sndOn()) { sndArm(); sndPing(); } render(); toast(sndOn() ? 'صوت الإشعار اتفعّل' : 'صوت الإشعار اتكتم'); return; }
    if (act === 'notifSet') {
      var nv = b.getAttribute('data-v') || 'always';
      if (!db() || !db().notifSet) return;
      b.disabled = true;
      db().notifSet(nv).then(function (r) {
        if (!r || r.offline || r.error) { toast('مش قادر أحفظ دلوقتي'); render(); return; }
        notif.v = r.notif || nv; notif.loaded = true;
        toast(nv === 'off' ? 'الإشعارات مقفولة مؤقتًا' : (nv === 'day' ? 'هنبعتلك من ٧ الصبح لـ١١ بالليل' : 'الإشعارات شغالة دايمًا'));
        render();
      });
      return;
    }
    if (act === 'privToggle') {
      var pk = b.getAttribute('data-k');
      var pta = document.getElementById('bioInput'); if (pta) priv.bio = pta.value;
      if (pk) priv[pk] = !priv[pk];
      render();
      return;
    }
    if (act === 'profEdit') {
      prof.edit = true;
      prof.bio = priv.bio || '';
      prof.madhab = madhabKey();
      prof.sound = sndOn();
      prof.show_bio = !!priv.show_bio; prof.show_badges = !!priv.show_badges; prof.show_branch = !!priv.show_branch;
      render(); return;
    }
    if (act === 'profMadhab') { prof.madhab = b.getAttribute('data-m'); render(); return; }
    if (act === 'profSound') { prof.sound = !prof.sound; render(); return; }
    if (act === 'profPriv') { var _pk2 = b.getAttribute('data-k'); if (_pk2) prof[_pk2] = !prof[_pk2]; render(); return; }
    if (act === 'profCancel') {
      var _ta = document.getElementById('bioInput');
      var _dirty = (_ta && _ta.value.trim() !== String(priv.bio || '').trim()) ||
        prof.madhab !== madhabKey() || prof.sound !== sndOn() ||
        prof.show_bio !== !!priv.show_bio || prof.show_badges !== !!priv.show_badges || prof.show_branch !== !!priv.show_branch;
      if (_dirty && !confirm('فيه تغييرات مش محفوظة — تسيبها من غير حفظ؟')) return;
      prof.edit = false; render(); return;
    }
    if (act === 'profSave') {
      var _di = document.getElementById('dispInput');
      var _disp = _di ? _di.value.trim().replace(/\s+/g, ' ') : String(me.display || '');
      if (_disp.length < 2) { toast('الاسم لازم يكون حرفين على الأقل'); return; }
      if (_disp.length > 30) { toast('الاسم طويل — ٣٠ حرف بالكتير'); return; }
      var _reserved = ['فريق تنوير', 'المشرف', 'المالك', 'الإدارة', 'الادارة', 'تنوير', 'إدارة تنوير', 'الادمن', 'أدمن'];
      if (_reserved.indexOf(_disp) >= 0) { toast('الاسم ده محجوز — اختار اسم تاني'); return; }
      var _ta2 = document.getElementById('bioInput');
      var _bio = _ta2 ? _ta2.value.trim() : String(prof.bio || '');
      if (_bio.length > 200) { toast('النبذة طويلة — ٢٠٠ حرف بالكتير'); return; }
      var _newMad = prof.madhab !== madhabKey();
      if (_newMad && !confirm('تغيير المذهب بيغيّر ترتيب المواد والمراجع اللي بتظهرلك. متأكد تحفظ؟')) return;
      b.disabled = true;
      var _chain = Promise.resolve();
      if (_disp && _disp !== (me.display || '') && db() && db().setDisplay) {
        _chain = _chain.then(function () {
          return db().setDisplay(_disp).then(function (r) {
            if (r && r.ok) { me.display = r.display || _disp; }
            else if (r && r.error) { toast(r.error === 'reserved' ? 'الاسم ده محجوز' : 'مش قادر أغيّر الاسم'); }
          });
        });
      }
      if (db() && db().profilePrivacySet) {
        _chain = _chain.then(function () {
          return db().profilePrivacySet(_bio, prof.show_bio, prof.show_badges, prof.show_branch).then(function (r) {
            if (r && !r.error && !r.offline) { priv.bio = r.bio || ''; priv.show_bio = prof.show_bio; priv.show_badges = prof.show_badges; priv.show_branch = prof.show_branch; }
          });
        });
      }
      if (_newMad && db() && db().setMadhab && window.TanwirDB.session) {
        _chain = _chain.then(function () {
          return db().setMadhab(window.TanwirDB.session.token, prof.madhab).then(function (r) {
            if (r && r.ok) { state.madhab = prof.madhab; if (me) me.madhab = prof.madhab; save(); }
          });
        });
      }
      _chain.then(function () {
        if (prof.sound !== sndOn()) { sndSet(prof.sound); if (prof.sound) { sndArm(); sndPing(); } }
        prof.edit = false;
        render();
        toast('اتحفظ');
      }).catch(function () { toast('مش قادر أحفظ دلوقتي'); });
      return;
    }
    if (act === 'privSave') {
      var bta = document.getElementById('bioInput');
      var bio = bta ? bta.value : priv.bio;
      if (!db() || !db().profilePrivacySet) return;
      b.disabled = true;
      db().profilePrivacySet(bio, priv.show_bio, priv.show_badges, priv.show_branch).then(function (r) {
        if (b) b.disabled = false;
        if (!r || r.offline || r.error) { toast('مش قادر أحفظ دلوقتي'); return; }
        priv.bio = r.bio || '';
        toast('اتحفظ — ده اللي هيظهر للناس');
        render();
      });
      return;
    }
    if (act === 'communityEdit') { admin.cmEdit = true; admin.cmImg = ''; render(); return; }
    if (act === 'communityReset') { admin.cmImg = 'community.svg'; render(); return; }
    if (act === 'communitySave') {
      var nEl = $('#cmName');
      var nm = (nEl && nEl.value || '').trim() || 'مجتمع المنصة';
      var av = admin.cmImg || community.avatar || 'community.svg';
      db().adminSetConfig('community', JSON.stringify({ name: nm, avatar: av })).then(function (r) {
        if (r && !r.error) { community.name = nm; community.avatar = av; admin.cmEdit = false; admin.cmImg = ''; toast('اتحفظ'); render(); }
        else toast('مش قادر أحفظ');
      });
      return;
    }
    if (act === 'gamesSet') {
      var gv = b.getAttribute('data-v') === 'locked' ? 'locked' : 'open';
      db().setConfig('games', gv).then(function (r) {
        if (!r || r.offline || r.error) { toast('مش قادر أحفظ دلوقتي'); return; }
        window.__games = { value: gv };
        toast(gv === 'locked' ? 'الألعاب اتقفلت للطلبة' : 'الألعاب اتفتحت');
        render();
      });
      return;
    }
    if (act !== 'gameBack' && /^game|^sc[A-Z]/.test(act) && gamesLocked()) { toast('الألعاب مقفولة دلوقتي'); return; }
    if (act === 'gameDuel') { game.mode = 'duel'; duel.list = null; duel.id = null; duel.res = null; render(); return; }
    if (act === 'duelPickPerson') { duel.opp = b.getAttribute('data-u') || ''; duel.oppName = b.getAttribute('data-n') || ''; render(); return; }
    if (act === 'duelClearPerson') { duel.opp = ''; duel.oppName = ''; render(); return; }
    if (act === 'duelCreate') {
      var si = $('#duelSubj');
      var opp = duel.opp || '';
      var sub = si ? si.value : '';
      if (!opp) { toast('اختار الطالب من القايمة الأول'); return; }
      b.disabled = true;
      db().duelCreate(opp, sub, '').then(function (r) {
        if (!r || r.offline || r.error) { b.disabled = false; toast('مش قادر أبعت التحدي'); return; }
        if (r.error) { b.disabled = false; toast(r.error === 'no_user' ? 'مفيش طالب بالاسم ده' : (r.error === 'self' ? 'مش هتتحدى نفسك' : 'مش قادر أبعت التحدي')); return; }
        toast('اتبعت التحدي ✓'); duel.list = null; duelLoad(); render();
      });
      return;
    }
    if (act === 'duelPlay') { duelOpen(b.getAttribute('data-id')); return; }
    if (act === 'duelPick') { var pi = Number(b.getAttribute('data-i')); if (duel.ans[duel.i] == null) { duel.ans[duel.i] = pi; render(); } return; }
    if (act === 'duelNext') {
      if (duel.i + 1 >= (duel.d && duel.d.questions ? duel.d.questions.length : 7)) { duelSubmit(); return; }
      duel.i++; render(); return;
    }
    if (act === 'duelBack') { duel.id = null; duel.d = null; duel.res = null; duel.list = null; render(); return; }
    if (act === 'goCards') { cardsStart(b.getAttribute('data-f') || 'all'); go('cards'); return; }
    if (act === 'cardFlip') { cards.show = !cards.show; render(); return; }
    if (act === 'cardYes') { cardAnswer(true); return; }
    if (act === 'cardNo') { cardAnswer(false); return; }
    if (act === 'cardRestart') { cardsStart(cards.filter); render(); return; }
    if (act === 'gameTf') { tfStart(); return; }
    if (act === 'gameMatch') { matchStart(); return; }
    if (act === 'mtPickQ') { mtPickQ(Number(b.getAttribute('data-i'))); return; }
    if (act === 'mtPickA') { mtPickA(Number(b.getAttribute('data-i'))); return; }
    if (act === 'gameChapter') { chapterStart(); return; }
    if (act === 'gameFill') { fillStart(); return; }
    if (act === 'gameRunPick') { runPick(Number(b.getAttribute('data-i'))); return; }
    if (act === 'gameChain') { chainStart(); return; }
    if (act === 'gameScramble') { scrambleStart(); return; }
    if (act === 'scLetter') { scLetter(Number(b.getAttribute('data-i'))); return; }
    if (act === 'scClear') { scClear(); return; }
    if (act === 'scSkip') { scSkip(); return; }
    if (act === 'gameTower') { towerStart(); return; }
    if (act === 'gameTfPick') { tfAnswer(b.getAttribute('data-v') === '1'); return; }
    if (act === 'game60') { game.mode = 'pick'; game.done = false; render(); return; }
    if (act === 'game60go') { game60Start(b.getAttribute('data-s') || ''); return; }
    if (act === 'gameAns') { game60Answer(Number(b.getAttribute('data-i'))); return; }
    if (act === 'gameBack') { game60Stop(); render(); return; }
    if (act === 'quizStart') { quizStart(); return; }
    if (act === 'quizJoin') { if (grp.live) openQuiz(grp.live); return; }
    if (act === 'quizPick') { quizAnswer(parseInt(b.getAttribute('data-i'), 10) || 0); return; }
    if (act === 'quizExit') { stopQuiz(); checkLiveRoom(); render(); return; }
    if (act === 'openGroup') { openGroup(b.getAttribute('data-g')); return; }
    if (act === 'groupBack') { closeGroup(); return; }
    if (act === 'groupNew') { grp.newOpen = true; grp.newSel = {}; grp.newName = ''; mnLoad(); render(); return; }
    if (act === 'grpCancel') { grp.newOpen = false; render(); return; }
    if (act === 'grpPick') {
      var gu = b.getAttribute('data-u');
      if (grp.newSel[gu]) delete grp.newSel[gu]; else grp.newSel[gu] = 1;
      var nm = $('#grpName'); if (nm) grp.newName = nm.value;
      render(); return;
    }
    if (act === 'grpCreate') {
      var nm2 = $('#grpName'); if (nm2) grp.newName = nm2.value;
      var name = String(grp.newName || '').trim();
      if (!name) { toast('اكتب اسم الجروب'); return; }
      var sel = Object.keys(grp.newSel);
      db().groupCreate(name, sel).then(function (r) {
        if (!r || r.error) { toast('مش قادر أعمل الجروب'); return; }
        grp.newOpen = false; grp.newName = ''; grp.newSel = {};
        loadGroups(); toast('اتعمل الجروب');
        if (r.id) openGroup(r.id);
      });
      return;
    }
    if (act === 'grpReply') {
      grp.reply = { id: Number(b.getAttribute('data-id')), n: b.getAttribute('data-n') || 'طالب', b: b.getAttribute('data-b') || '' };
      render();
      var gi2 = $('#grpInput'); if (gi2) gi2.focus();
      return;
    }
    if (act === 'grpReplyCancel') { grp.reply = null; render(); return; }
    if (act === 'mmPin') {
      var pm = msgTarget;
      closeMsgMenu();
      if (!pm || !(pm.id || pm.id === 0)) return;
      var psc = pm.kind === 'group' ? ('group:' + grp.cur) : 'public';
      db().pinSet(psc, Number(pm.id)).then(function (r) {
        if (r && r.ok) {
          toast('اتثبتت الرسالة');
          if (psc === 'public') pins.pub = undefined; else pins.grp[psc] = undefined;
          render();
        } else toast('مش قادر أثبت الرسالة');
      });
      return;
    }
    if (act === 'pinSet') {
      var pid = Number(b.getAttribute('data-id'));
      db().pinSet(pinScope(), pid).then(function (r) {
        if (r && r.ok) { toast('اتثبتت الرسالة 📌'); var sc = pinScope(); if (sc === 'public') pins.pub = undefined; else pins.grp[sc] = undefined; render(); }
        else toast('مش قادر أثبت الرسالة');
      });
      return;
    }
    if (act === 'pinJump') {
      var mid = b.getAttribute('data-id');
      var sel = '[data-id="' + mid + '"][data-kind="chat"]';
      var jumpPin = function (tries) {
        var el = document.querySelector(sel);
        if (!el) {
          if (!tries) { toast('الرسالة دي مش محمّلة هنا — افتح المحادثة اللي فيها التثبيت'); return; }
          setTimeout(function () { jumpPin(tries - 1); }, 450);
          return;
        }
        try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { el.scrollIntoView(); }
        el.classList.add('pin-flash');
        setTimeout(function () { el.classList.remove('pin-flash'); }, 2200);
      };
      jumpPin(2);
      return;
    }
    if (act === 'pinClear') {
      var sc2 = pinScope();
      db().pinClear(sc2).then(function (r) {
        if (r && r.ok) { toast('اتلغى التثبيت'); if (sc2 === 'public') pins.pub = null; else pins.grp[sc2] = null; render(); }
      });
      return;
    }
    if (act === 'grpMention') { grp.mnOpen = !grp.mnOpen; loadGroupMembers(); render(); return; }
    if (act === 'grpMnPick') {
      var gi3 = $('#grpInput');
      var nmn = b.getAttribute('data-n') || '';
      if (gi3) { gi3.value = (gi3.value ? gi3.value + ' ' : '') + '@' + nmn + ' '; grp.mnOpen = false; render(); var gi4 = $('#grpInput'); if (gi4) { gi4.value = (gi4.value || ''); gi4.focus(); } }
      return;
    }
    if (act === 'grpReact') {
      var mid = Number(b.getAttribute('data-id'));
      db().chatReact(mid, 'love').then(function () { toast('اتسجل التفاعل ❤️'); });
      return;
    }
    if (act === 'groupInfo') { grp.info = !grp.info; loadGroupMembers(); render(); return; }
    if (act === 'grpRemove') {
      var ru = b.getAttribute('data-u');
      db().groupRemove(grp.cur, ru).then(function (r) { if (r && r.ok) { loadGroupMembers(); toast('اتشال من الجروب'); } else toast('مش قادر أشيله'); });
      return;
    }
    if (act === 'grpToggle') {
      var cl = b.getAttribute('data-c') === '1';
      db().groupUpdate(grp.cur, null, null, cl).then(function (r) {
        if (r && r.ok) { loadGroups(); toast(cl ? 'الجروب اتقفل' : 'الجروب اتفتح'); render(); } else toast('مش قادر أغيّر');
      });
      return;
    }
    if (act === 'grpDelete') {
      if (!grp.delAsk) { grp.delAsk = true; render(); toast('اضغط «متأكد؟ اضغط تاني» لو عايز تحذف الجروب نهائي'); return; }
      grp.delAsk = false;
      db().groupDelete(grp.cur).then(function (r) {
        if (!r || r.error) { toast('مش قادر أحذف الجروب'); return; }
        toast('اتحذف الجروب'); logAct('group_del', String(grp.cur)); closeGroup();
      });
      return;
    }
    if (act === 'grpLeave') {
      db().groupLeave(grp.cur).then(function (r) { if (r && r.ok) { toast('خرجت من الجروب'); closeGroup(); } else toast('مش قادر أخرج'); });
      return;
    }
    if (act === 'pushOn') { pushEnable(); return; }
    if (act === 'pushOff') { pushDisable(); return; }
    if (act === 'goChat') { chat.full = false; chat.peer = null; go('chat'); return; }
    if (act === 'openPublic') { chat.peer = null; chat.full = true; chat.dmSeen = 0; go('chat'); render(); if (db() && db().chatMark) markChatRead(); return; }
    if (act === 'chatBack') { chat.full = false; chat.peer = null; render(); return; }
    if (act === 'logHide') {
      var lid = b.getAttribute('data-id');
      if (db() && db().adminLogHide) db().adminLogHide(Number(lid)).then(function (r) {
        if (r && r.ok) { admin.log = null; adminLogLoad(); toast('اتخفي من السجل'); }
        else toast('مش قادر أخفي الحدث');
      });
      return;
    }
    if (act === 'chatSearchOpen') {
      chat.search.open = true; chat.search.q = ''; chat.search.res = []; render();
      var si = document.getElementById('chatSearchIn'); if (si) si.focus();
      return;
    }
    if (act === 'chatSearchClose') { chat.search.open = false; chat.search.q = ''; chat.search.res = []; render(); return; }
    if (act === 'chatSearchGo') {
      var sid = Number(b.getAttribute('data-id'));
      var inList = (chat.items || []).filter(function (m) { return Number(m.id) === sid; })[0];
      if (!inList) { toast('الرسالة دي أقدم من اللي محمّل — جرّب تدوّر بكلمة أقرب'); return; }
      chat.search.open = false; render();
      setTimeout(function () {
        var row = document.querySelector('.chat-msg[data-id="' + sid + '"][data-kind="chat"]');
        if (!row) return;
        try { row.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { row.scrollIntoView(); }
        row.classList.add('flash');
        setTimeout(function () { row.classList.remove('flash'); }, 1600);
      }, 120);
      return;
    }
    if (act === 'openDm') {
      chat.peer = b.getAttribute('data-u');
      var th = (chat.threads || []).filter(function (t) { return t.peer === chat.peer; })[0];
      var us = (admin.users || []).filter(function (u) { return u.username === chat.peer; })[0];
      chat.peerDisplay = dispUser(chat.peer, (th && th.display) || (us && us.display) || 'طالب');
      chat.peerAvatar = (th && th.avatar_url) || (us && us.avatar_url) || '';
      chat.dm = []; chat.dmLast = 0; chat.dmLoaded = false; chat.dmSeen = 0; chat.full = true;
      go('chat'); render(); loadDm(0);
      if (db() && db().dmMark) db().dmMark(chat.peer).then(function () { loadUnread(); });
      return;
    }
    if (act === 'closeDm') { chat.peer = null; chat.peerDisplay = ''; chat.dm = []; chat.dmLast = 0; chat.dmLoaded = false; chat.full = false; loadThreads(); render(); return; }
    if (act === 'avatarPick') { if (!me) { toast('سجّل دخول الأول'); return; } pickAvatar(); return; }
    if (act === 'introNext') {
      if (INTRO.step >= INTRO_STEPS.length - 1) { introClose(); return; }
      INTRO.step++; paintIntro(); return;
    }
    if (act === 'introSkip') { introClose(); return; }
    if (act === 'introOpen') { showIntro(); return; }
    if (act === 'emojiOpen') { openEmoji(b.getAttribute('data-target')); return; }
    if (act === 'emojiPut') { putEmoji(b.getAttribute('data-e')); return; }
    if (act === 'reactOpen') { reactPicker(b.getAttribute('data-id'), b.getAttribute('data-kind'), b); return; }
    if (act === 'rxWho') { rxWho(b.getAttribute('data-id'), b); return; }
    if (act === 'reactMore') { reactMore(b.getAttribute('data-id'), b.getAttribute('data-kind')); return; }
    if (act === 'reactOpenClose') { var _pk = document.getElementById('reactPick'); if (_pk) _pk.remove(); return; }
    if (act === 'supportToggle') {
      var su = b.getAttribute('data-u'), ss = b.getAttribute('data-s');
      b.disabled = true;
      db().supportSet(su, ss).then(function (r) {
        b.disabled = false;
        if (!r || r.error) { toast('مش قادر أغير الحالة'); return; }
        toast(ss === 'closed' ? 'التذكرة اتقفلت' : 'التذكرة اتفتحت');
        chat.supportLoaded = false; loadSupport();
      });
      return;
    }
    if (act === 'reactPick') {
      var rid = parseInt(b.getAttribute('data-id'), 10);
      var rkind = b.getAttribute('data-kind');
      var remo = b.getAttribute('data-emoji');
      var pk = document.getElementById('reactPick'); if (pk) pk.remove();
      applyReaction(rkind, rid, remo);
      var call = rkind === 'dm' ? db().dmReact(rid, remo) : db().chatReact(rid, remo);
      Promise.resolve(call).then(function (r) {
        if (!r || r.error) { if (rkind === 'dm') loadDm(0); else fetchChat(true); }
      });
      return;
    }
    if (act === 'mmClose') { closeMsgMenu(); return; }
    if (act === 'asstAttach') {
      var af = document.getElementById('asstFile');
      if (af) af.click();
      return;
    }
    if (act === 'mmCopy') {
      var tx = (msgTarget && msgTarget.text) || '';
      closeMsgMenu();
      if (!tx) return;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(tx).then(function () { toast('اتنسخت'); }).catch(function () { toast('مش قادر أنسخ'); });
      else toast('النسخ مش متاح على المتصفح ده');
      return;
    }
    if (act === 'mmEditSheet') {
      var et = msgTarget;
      closeMsgMenu();
      if (!et) return;
      var sh = document.createElement('div');
      sh.id = 'msgMenu';
      sh.className = 'msg-menu';
      sh.innerHTML = '<div class="mm-sheet"><div class="mm-head">تعديل الرسالة</div>' +
        '<textarea id="mmEditBox" class="mm-edit" rows="3" dir="auto"></textarea>' +
        '<div class="mm-row"><button class="btn sm ghost" type="button" data-act="mmClose">إلغاء</button>' +
        '<button class="btn sm primary" type="button" data-act="mmEditSave">حفظ</button></div></div>';
      document.body.appendChild(sh);
      var box = document.getElementById('mmEditBox');
      box.value = et.text || '';
      setTimeout(function () { box.focus(); box.setSelectionRange(box.value.length, box.value.length); }, 60);
      sh.addEventListener('click', function (e) { if (e.target === sh) closeMsgMenu(); });
      return;
    }
    if (act === 'mmEditSave') {
      var tgt = msgTarget;
      var box2 = document.getElementById('mmEditBox');
      var newText = box2 ? String(box2.value).trim() : '';
      closeMsgMenu();
      if (!tgt) return;
      if (!newText) { toast('الرسالة مش فاضية'); return; }
      if (tgt.kind === 'bot') {
        chat[tgt.id] = Object.assign({}, chat[tgt.id], { text: newText });
        render();
        toast('الرسالة اتعدلت');
        return;
      }
      var done = function (r) {
        if (!r || r.error) { toast('مش قادر أعدّل'); return; }
        toast('الرسالة اتعدلت');
        if (tgt.kind === 'dm') { chat.dm = []; chat.dmLast = 0; chat.dmLoaded = false; loadDm(0); }
        else { chat.lastId = 0; fetchChat(true); }
      };
      if (tgt.kind === 'dm') db().dmEdit(tgt.id, newText).then(done);
      else db().chatEdit(tgt.id, newText).then(done);
      return;
    }
    if (act === 'membersOpen') { openMembersSheet(); return; }
    if (act === 'onlineToggle') { RT.listOpen = !RT.listOpen; rtPaint(); return; }
    if (act === 'mmInfo') { openMsgInfo(); return; }
    if (act === 'botMore') {
      var bi = parseInt(b.getAttribute('data-i'), 10);
      if (chat[bi]) chat[bi].open = !chat[bi].open;
      render();
      return;
    }
    if (act === 'mmDel') {
      var dtp = msgTarget;
      var sheet = document.getElementById('msgMenu');
      if (!dtp || !sheet) { closeMsgMenu(); return; }
      sheet.innerHTML = '<div class="mm-sheet">' +
        '<div class="mm-head">' + (dtp.mine ? 'هتحذف الرسالة دي؟' : 'هتحذف الرسالة دي للجميع؟') + '</div>' +
        '<div class="mm-prev">' + esc(String(dtp.text || '').slice(0, 150) || 'رسالة') + '</div>' +
        '<p class="tiny" style="text-align:center;margin:0 0 10px">مش هينفع ترجعها تاني.</p>' +
        '<div class="mm-2"><button class="btn ghost" type="button" data-act="mmDelNo">إلغاء</button>' +
        '<button class="btn danger" type="button" data-act="mmDelYes">أيوه، احذف</button></div></div>';
      return;
    }
    if (act === 'mmDelNo') { closeMsgMenu(); return; }
    if (act === 'mmDelYes') {
      var dt = msgTarget;
      closeMsgMenu();
      if (!dt) return;
      if (dt.kind === 'bot') {
        chat.splice(dt.id, 1);
        render();
        toast('الرسالة اتحذفت');
        return;
      }
      var after = function (r) {
        if (!r || r.error) { toast(r && r.error === 'not_allowed' ? 'مش مسموح' : 'مش قادر أحذف'); return; }
        toast('الرسالة اتحذفت');
        if (dt.kind === 'dm') { chat.dm = []; chat.dmLast = 0; chat.dmLoaded = false; loadDm(0); }
        else { chat.items = (chat.items || []).filter(function (m) { return m.id !== dt.id; }); chat.lastId = 0; fetchChat(true); }
      };
      if (dt.kind === 'dm') db().dmDelete(dt.id).then(after);
      else db().chatDeleteMine(dt.id).then(after);
      return;
    }
    if (act === 'mmFwd') { openForwardSheet(); return; }
    if (act === 'mmFwdGo') {
      var ft = msgTarget, target = b.getAttribute('data-target') || 'public';
      closeMsgMenu();
      if (!ft) return;
      var fin = function (r) {
        if (!r || r.error) { toast(r && r.error === 'no_user' ? 'مفيش حساب بالاسم ده' : 'مش قادر أبعت'); return; }
        toast('اتبعتت');
        if (target === 'public') { chat.lastId = 0; fetchChat(true); }
        else { chat.dm = []; chat.dmLast = 0; chat.dmLoaded = false; if (view === 'chat' && chat.peer === target.slice(3)) loadDm(0); }
      };
      if (ft.kind === 'chat') db().chatForward(ft.id, target).then(fin);
      else {
        /* تحويل رسالة خاصة: نبعتها كنص جديد */
        var to = target === 'public' ? null : target.slice(3);
        if (to) db().dmSend(to, ft.text || '').then(fin); else db().chatSend(ft.text || '').then(fin);
      }
      return;
    }
    if (act === 'admMatDel') {
      var mid = b.getAttribute('data-id');
      if (!mid) return;
      db().deleteMaterial(mid).then(function (r) {
        if (!r || r.error) { toast('مش قادر أحذف الملخص'); return; }
        admin.mats = (admin.mats || []).filter(function (m) { return m.id !== mid; });
        admin.materials = Math.max(0, (admin.materials || 1) - 1);
        if (window.__content && window.__content.materials) {
          window.__content.materials = window.__content.materials.filter(function (m) { return m.id !== mid; });
        }
        logAct('mat_del', mid);
        toast('الملخص اتحذف');
        render();
      }).catch(function () { toast('مش قادر أحذف الملخص'); });
      return;
    }
    if (act === 'chatDel') {
      var cid = parseInt(b.getAttribute('data-id'), 10);
      db().chatDelete(cid).then(function (r) {
        if (!r || r.error) { toast('مش قادر أحذف'); return; }
        chat.items = chat.items.filter(function (m) { return m.id !== cid; });
        if (admin.chat) admin.chat = admin.chat.filter(function (m) { return m.id !== cid; });
        toast('الرسالة اتحذفت');
        render();
      });
      return;
    }
    if (act === 'chatToggle') {
      var wantOpen = b.getAttribute('data-open') === '1';
      db().chatToggle(wantOpen).then(function (r) {
        if (!r || r.error) { toast('مش قادر أغيّر الحالة'); return; }
        admin.chat_open = wantOpen;
        chat.open = wantOpen; chat.stateKnown = true;
        toast(wantOpen ? 'الشات اتفتح' : 'الشات اتقفل');
        render();
      });
      return;
    }
    if (act === 'banUser') {
      var bu = b.getAttribute('data-u'), bOn = b.getAttribute('data-b') === '1';
      db().banUser(bu, bOn).then(function (r) {
        if (!r || r.error) {
          toast(r && r.error === 'is_owner' ? 'مينفعش توقف المالك' : r && r.error === 'is_admin' ? 'المشرف يوقفه المالك بس' : 'مش قادر أوقفه');
          return;
        }
        toast(bOn ? 'اتوقف عن الشات' : 'اتشال الإيقاف');
        admin.loaded = false;
        admin.users = null;
        admin.chat = null;
        loadAdmin();
      });
      return;
    }
    if (act === 'clearAvatar') {
      var cu = b.getAttribute('data-u');
      db().clearAvatar(cu).then(function (r) {
        if (!r || r.error) { toast('مش قادر أمسح الصورة'); return; }
        toast('الصورة اتشالت');
        logAct('avatar_clear', cu);
        admin.loaded = false;
        admin.users = null;
        loadAdmin();
      });
      return;
    }
    if (act === 'newPass') {
      var npUser = b.getAttribute('data-u');
      if (!npUser) return;
      var npPass = tempPassword();
      var npSalt = window.TanwirDB.rand(12);
      b.disabled = true;
      window.TanwirDB.hash(npPass, npSalt).then(function (h) {
        return window.TanwirDB.adminSetPassword(npUser, h, npSalt);
      }).then(function (r) {
        if (!r || r.offline) { toast('مش قادر أوصل للسيرفر'); render(); return; }
        if (r.error === 'not_allowed') { toast('مش من صلاحياتك'); render(); return; }
        if (r.error === 'is_owner') { toast('كلمة سر المالك مبتتغيرش من هنا'); render(); return; }
        if (r.error === 'is_admin') { toast('كلمة سر المشرف يغيّرها المالك بس'); render(); return; }
        if (r.error === 'no_user') { toast('مفيش حساب بالاسم ده'); render(); return; }
        if (r.error) { toast('حصل خطأ: ' + r.error); render(); return; }
        admin.newPass = { u: npUser, pass: npPass };
        toast('اتعملت كلمة سر جديدة');
        render();
      });
      return;
    }
    if (act === 'copyNewPass') {
      if (admin.newPass && navigator.clipboard) {
        navigator.clipboard.writeText(admin.newPass.pass).then(function () { toast('اتنسخت'); }, function () { toast('انسخها بإيدك'); });
      }
      return;
    }
    if (act === 'dismissNewPass') { admin.newPass = null; render(); return; }
    if (act === 'goRatings') { view = 'ratings'; window.scrollTo(0, 0); render(); return; }
    if (act === 'goAdmin') { go('admin'); return; }
    if (act === 'guest') { e.preventDefault(); state.guest = true; save(); go('plan'); toast('كمّل كزائر — الترتيب محتاج حساب'); return; }
    if (act === 'authTab') { authTab = b.getAttribute('data-t'); render(); return; }
    if (act === 'signMadhab') {
      state.madhab = b.getAttribute('data-m'); save();
      var row = b.parentNode;
      if (row && row.querySelectorAll) [].forEach.call(row.querySelectorAll('[data-act=signMadhab]'), function (x) { x.classList.toggle('on', x.getAttribute('data-m') === madhabKey()); });
      return;
    }
    if (act === 'madhabSet') {
      var mm = b.getAttribute('data-m');
      if (!db() || !db().setMadhab || !window.TanwirDB.session) { toast('محتاج حساب عشان نحفظ المذهب'); return; }
      db().setMadhab(window.TanwirDB.session.token, mm).then(function (r) {
        if (!r || !r.ok) { toast('مش قادر أحفظ المذهب دلوقتي'); return; }
        state.madhab = mm; if (me) me.madhab = mm; save(); toast('مذهبك بقى ' + MADHAB_NAME[mm]); render();
      });
      return;
    }
    if (act === 'signBranch') { state.branch = b.getAttribute('data-b'); topicsCache.items = null; stagesData = null; save(); render(); refreshContent(); return; }
    if (act === 'logout') { db().logout(); me = null; board2.rows = null; pollReset(); chat.loaded = false; chat.items = []; chat.dm = []; grp.loaded = false; grp.list = null; go('plan'); toast('خرجت من حسابك'); return; }
    if (act === 'installApp') {
      if (bip) { bip.prompt(); bip.userChoice && bip.userChoice.then(function () { bip = null; render(); }); return; }
      var ios = /iPad|iPhone|iPod/.test(navigator.userAgent || '');
      var msg = ios
        ? 'على الآيفون: اضغط زرار المشاركة (المربع اللي فيه سهم) تحت، وبعدين «إضافة إلى الشاشة الرئيسية».'
        : 'من قايمة المتصفح (⋮) اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».';
      toast(msg);
      return;
    }
    if (act === 'setRole') {
      var uname = b.getAttribute('data-u'), rrole = b.getAttribute('data-r');
      db().setRole(uname, rrole).then(function (r) {
        if (!r || r.offline || r.error) { toast('مش قادر أغيّر الدور دلوقتي'); return; }
        toast(rrole === 'admin' ? 'بقى مشرف' : 'بقى عضو');
        admin.loaded = false; loadAdmin();
      });
      return;
    }
    if (act === 'rulesReset') {
      db().setConfig('rules', '').then(function () {
        window.__rules = { value: '' };
        admin.loaded = false; loadAdmin(); toast('رجعت القواعد الأصلية');
      });
      return;
    }
    if (act === 'adminTab') { admin.tab = b.getAttribute('data-t'); render(); return; }
    if (act === 'toggleSubj') {
      var sname = b.getAttribute('data-s') || '';
      if (!sname) return;
      var willHide = !isHiddenSubject(sname);
      b.disabled = true;
      db().setSubjectHidden(sname, willHide).then(function (r) {
        if (!r || r.offline || (r && r.error)) { toast('مش قادر أغيّر دلوقتي'); render(); return; }
        window.__hidden = Array.isArray(r.hidden) ? r.hidden : hiddenSubjects();
        topicsCache.items = null;
        stagesData = null;
        toast(willHide ? 'اتخفت: ' + sname : 'اتظهرت: ' + sname);
        render();
      });
      return;
    }
    if (act === 'replyRating') {
      var rid = b.getAttribute('data-id');
      var rin = document.getElementById('rep_' + rid);
      var rtxt = rin ? rin.value.trim() : '';
      b.disabled = true;
      db().replyRating(rid, rtxt).then(function (r) {
        b.disabled = false;
        if (!r || r.error) { toast('مش قادر أرد دلوقتي'); return; }
        admin.ratings = null; ratingsCache.data = null; ratingsCache.key = null;
        toast(rtxt ? 'اتسجل الرد' : 'اتشال الرد'); render();
        logAct('rating_reply', rid);
      });
      return;
    }
    if (act === 'delRating') {
      db().deleteRating(b.getAttribute('data-id')).then(function (r) {
        ratingsCache.data = null; ratingsCache.key = null;
        if (!r || r.offline || r.error) { toast('مش قادر أحذف دلوقتي'); return; }
        admin.ratings = null; toast('اتحذف'); render();
        logAct('rating_del', b.getAttribute('data-id') || '');
      });
      return;
    }
    if (act === 'pickStar') {
      ratingsCache.myStars = parseInt(b.getAttribute('data-n'), 10) || 0;
      $$('.star-btn').forEach(function (x, i) {
        x.classList.toggle('on', i < ratingsCache.myStars);
        x.setAttribute('aria-pressed', i < ratingsCache.myStars ? 'true' : 'false');
      });
      return;
    }
    if (act === 'reloadBoard') { board2.rows = null; board2.error = ''; render(); loadBoard2(); return; }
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
      var used = {};
      state.subjects = rows.map(function (r, i) {
        var nm = r.name.trim();
        var sid = subjectIdFor(nm) || uid();
        if (used[sid]) sid = sid + '-' + (++used[sid] + 1); else used[sid] = 1;
        return { id: sid, name: nm, exam: r.exam, color: COLORS[i % COLORS.length] };
      });
      state.created = todayStr();
      state.activeDays = {};
      state.activeDays[todayStr()] = 1;
      save();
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
    if (act === 'quizTab') { quizTab = b.getAttribute('data-t') || 'bank'; examRun = null; examRes = null; stopExamTimer(); render(); return; }
    if (act === 'startExam') { startExam(b.getAttribute('data-id')); return; }
    if (act === 'examPick') { examRun.answers[examRun.i] = parseInt(b.getAttribute('data-i'), 10); render(); return; }
    if (act === 'examNext') { saveEssay(); examAsk = null; if (examRun.i < examRun.exam.questions.length - 1) { examRun.i++; render(); } return; }
    if (act === 'examPrev') { saveEssay(); examAsk = null; if (examRun.i > 0) { examRun.i--; render(); } return; }
    if (act === 'askAboutQ') { askAboutExamQ(); return; }
    if (act === 'mmReply') {
      var rt = msgTarget;
      closeMsgMenu();
      if (!rt) return;
      if (rt.kind === 'group') {
        grp.reply = { id: rt.id, n: rt.who || 'طالب', b: String(rt.text || '').slice(0, 40) };
        render();
        var gin = document.getElementById('grpInput'); if (gin) gin.focus();
        return;
      }
      var nm = rt.kind === 'bot' ? 'نورو' : (rt.mine ? 'أنت' : (rt.kind === 'dm' ? (chat.peerDisplay || chat.peer) : 'طالب'));
      chat.reply = { kind: rt.kind, id: rt.id, name: nm, snippet: (rt.text || 'رسالة').slice(0, 120) };
      render();
      var rin = document.getElementById(rt.kind === 'dm' ? 'dmInput' : (rt.kind === 'bot' ? 'askInput' : 'chatInput'));
      if (rin) rin.focus();
      return;
    }
    if (act === 'replyClear') { chat.reply = null; render(); return; }
    if (act === 'openProfile') { openPublicProfile(b.getAttribute('data-u')); return; }
    if (act === 'closePub') { var pp = document.getElementById('pubProfile'); if (pp) pp.remove(); return; }
    if (act === 'pubDm') {
      var pu = b.getAttribute('data-u');
      var pps = document.getElementById('pubProfile'); if (pps) pps.remove();
      if (!pu) return;
      chat.peer = pu;
      chat.peerDisplay = (pubLast && pubLast.username === pu && pubLast.display_name) || pu;
      chat.peerAvatar = (pubLast && pubLast.username === pu && pubLast.avatar_url) || '';
      chat.dm = []; chat.dmLast = 0; chat.dmLoaded = false; chat.dmSeen = 0;
      go('chat'); render(); loadDm(0);
      if (db() && db().dmMark) db().dmMark(chat.peer).then(function () { loadUnread(); });
      return;
    }
    if (act === 'delUser') {
      var du = b.getAttribute('data-u'), dd = b.getAttribute('data-d') || du;
      if (!du || !window.TanwirDB || !window.TanwirDB.adminDeleteAccount) return;
      if (!confirm('هتحذف حساب «' + dd + '» وكل بياناته — النقاط والمحاولات والرسايل والشارات. مش هينفع ترجع.')) return;
      if (!confirm('تأكيد أخير: حذف نهائي لحساب ' + du + '؟')) return;
      b.disabled = true;
      window.TanwirDB.adminDeleteAccount(du).then(function (r) {
        if (!r || r.offline) { toast('مش قادر أوصل للسيرفر'); b.disabled = false; return; }
        if (r.error === 'cannot_delete_owner') { toast('مش مسموح تحذف حساب المالك'); b.disabled = false; return; }
        if (r.error === 'cannot_delete_self') { toast('مش مسموح تحذف حسابك إنت'); b.disabled = false; return; }
        if (r.error) { toast('الحذف مرفوض'); b.disabled = false; return; }
        toast('اتحذف: ' + du + ' (' + (r.rows || 0) + ' صف)');
        admin.loaded = false;
        loadAdmin();
      });
      return;
    }
    if (act === 'voiceStart') { voiceStart(b.getAttribute('data-kind') || 'chat'); return; }
    if (act === 'voiceSend') { voiceStop(); return; }
    if (act === 'voiceRetry') { recHide(); voiceStart(b.getAttribute('data-kind') || 'chat'); return; }
    if (act === 'voiceErrClose') { recHide(); return; }
    if (act === 'voiceCancel') { voiceAbort(); return; }
    if (act === 'vToggle') { vToggle(b); return; }
    if (act === 'chatAttach') { openAttachMenu('chat'); return; }
    if (act === 'dmAttach') { openAttachMenu('dm'); return; }
    if (act === 'attachClose') { var am = document.getElementById('attachMenu'); if (am) am.remove(); return; }
    if (act === 'attachFile') {
      var ak = b.getAttribute('data-kind') === 'dm' ? 'dmFile' : 'chatFile';
      var amm = document.getElementById('attachMenu'); if (amm) amm.remove();
      var fi = document.getElementById(ak); if (fi) fi.click();
      return;
    }
    if (act === 'pollNew') {
      var pkind = b.getAttribute('data-kind') || 'chat';
      var am2 = document.getElementById('attachMenu'); if (am2) am2.remove();
      openPollComposer(pkind);
      return;
    }
    if (act === 'pollCancel') { var ps = document.getElementById('pollSheet'); if (ps) ps.remove(); return; }
    if (act === 'pollAddOpt') {
      var box = document.getElementById('pollOpts');
      if (!box) return;
      var cnt = box.querySelectorAll('.poll-opt-in').length;
      if (cnt >= 6) { toast('الاستفتاء بياخد ٦ اختيارات بالكتير'); return; }
      var inp = document.createElement('input');
      inp.className = 'poll-in poll-opt-in';
      inp.maxLength = 80; inp.dir = 'auto';
      inp.placeholder = 'اختيار ' + (cnt + 1);
      box.appendChild(inp);
      return;
    }
    if (act === 'pollMode') {
      var mv = b.getAttribute('data-m') === '1';
      el = b.closest('.poll-sheet'); if (el) el.setAttribute('data-multi', mv ? '1' : '0');
      var sib = b.parentNode ? b.parentNode.querySelectorAll('[data-act="pollMode"]') : [];
      Array.prototype.forEach.call(sib, function (x) { x.classList.toggle('on', x === b); });
      return;
    }
    if (act === 'pollSend') {
      var pk = b.getAttribute('data-kind') || 'chat';
      var q = (document.getElementById('pollQ') || {}).value || '';
      var opts = [...document.querySelectorAll('.poll-opt-in')].map(function (i) { return (i.value || '').trim(); }).filter(function (v) { return v; });
      if (q.trim().length < 3) { toast('اكتب سؤال الاستفتاء'); return; }
      if (opts.length < 2) { toast('محتاج اختيارين على الأقل'); return; }
      if (!db() || !db().pollCreate) return;
      b.disabled = true;
      var sheetEl = document.getElementById('pollSheet');
      var multi = !!(sheetEl && sheetEl.querySelector('.poll-sheet') && sheetEl.querySelector('.poll-sheet').getAttribute('data-multi') === '1');
      var sendMsg = pk === 'dm' ? db().dmSend(chat.peer, 'استفتاء: ' + q.trim()) : db().chatSend('استفتاء: ' + q.trim());
      sendMsg.then(function (m) {
        if (!m || !m.id) { b.disabled = false; toast('مش قادر أبعت الاستفتاء'); return; }
        db().pollCreate(pk, q.trim(), opts, m.id, multi).then(function (r) {
          b.disabled = false;
          if (!r || r.offline || r.error) { toast('مش قادر أنشر الاستفتاء'); return; }
          var sheet = document.getElementById('pollSheet'); if (sheet) sheet.remove();
          toast('الاستفتاء اتنشر');
          if (pk === 'dm') { chat.dm = []; chat.dmLast = 0; loadDm(0); }
          else { chat.lastId = 0; fetchChat(true); }
        });
      });
      return;
    }
    if (act === 'pollWho') {
      var pw = b.getAttribute('data-p');
      pollWho[pw] = !pollWho[pw];
      if (view === 'chat') { if (chat.peer) paintDm(); else paintChat(); }
      else render();
      return;
    }
    if (act === 'pollVote') {
      var pvid = b.getAttribute('data-p'), pvc = parseInt(b.getAttribute('data-c'), 10);
      if (!db() || !db().pollVote) return;
      if (b.getAttribute('data-busy') === '1') return;
      b.setAttribute('data-busy', '1');
      b.disabled = true; b.classList.add('is-busy');
      var pEnd = function () { if (b) { b.removeAttribute('data-busy'); b.disabled = false; b.classList.remove('is-busy'); } };
      db().pollVote(pvid, pvc).then(function (r) {
        pEnd();
        if (!r || r.offline || r.error) { toast(r && r.error === 'closed' ? 'الاستفتاء اتقفل' : 'مش قادر أسجل صوتك'); return; }
        var p = pollMap[Object.keys(pollMap).filter(function (k) { return String(pollMap[k].id) === String(pvid); })[0]];
        if (p) pollsFor([p.ref_id]);
        else pollsFor(Object.keys(pollMap).map(Number));
      }).catch(function () { pEnd(); toast('الشبكة بطيئة — صوتك مسجلش، جرّب تاني'); });
      return;
    }
    if (act === 'pollClose') {
      var pcid = b.getAttribute('data-p');
      if (!db() || !db().pollClose) return;
      if (b.getAttribute('data-busy') === '1') return;
      b.setAttribute('data-busy', '1'); b.disabled = true; b.classList.add('is-busy');
      var clEnd = function () { b.removeAttribute('data-busy'); b.disabled = false; b.classList.remove('is-busy'); };
      db().pollClose(pcid).then(function (r) {
        clEnd();
        if (!r || r.error) { toast('مش قادر أقفل الاستفتاء'); return; }
        toast('الاستفتاء اتقفل');
        pollsFor(Object.keys(pollMap).map(Number));
      }).catch(function () { clEnd(); toast('الشبكة بطيئة — الاستفتاء ماقفلش، جرّب تاني'); });
      return;
    }
    if (act === 'openFile') { var u = b.getAttribute('data-url'); if (u) window.open(u, '_blank', 'noopener'); return; }
    if (act === 'imgView') { openImgView(b.getAttribute('data-url')); return; }
    if (act === 'avView') { e.stopPropagation(); openImgView(b.getAttribute('data-src')); return; }
    if (act === 'jumpTo') {
      var tid = b.getAttribute('data-target');
      var list = document.getElementById('chatList') || document.getElementById('dmList');
      var el2 = list ? list.querySelector('[data-id="' + tid + '"]') : null;
      if (!el2) { toast('الرسالة الأصلية مش محمّلة هنا'); return; }
      try { el2.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { el2.scrollIntoView(); }
      el2.classList.add('flash');
      setTimeout(function () { el2.classList.remove('flash'); }, 1400);
      return;
    }
    if (act === 'imgClose') { var iv = document.getElementById('imgView'); if (iv) iv.remove(); return; }
    if (act === 'examSubmit') { submitExam(false); return; }
    if (act === 'examQuit') { if (confirm('تخرج من الامتحان؟ إجاباتك مش هتتحفظ.')) { if (examRun && examRun.exam) clearAttempt('exam', String(examRun.exam.id)); stopExamTimer(); examRun = null; render(); } return; }
    if (act === 'startQuiz') { startQuiz(b.getAttribute('data-sid'), b.getAttribute('data-ch') || '', null); return; }
    if (act === 'toggleImp') { impOnly = !impOnly; render(); return; }
    if (act === 'setFs') { setRead('fs', b.getAttribute('data-fs')); render(); return; }
    if (act === 'toggleRead') { setRead('rm', !READ.rm); render(); return; }
    if (act === 'subsToggle') {
      var on = b.getAttribute('data-on') === '1';
      db().adminSetSubs((db().session || {}).token, on).then(function (r) {
        if (r && !r.error) { subs.enabled = on; if (!on) subs.plans = null; logAct('subs', on ? 'on' : 'off'); toast(on ? 'الاشتراكات اتفعّلت' : 'الاشتراكات اتقفلت'); render(); }
        else toast('مش قادر أغيّر الحالة');
      });
      return;
    }
    if (act === 'setPlan') {
      db().adminSetPlan((db().session || {}).token, b.getAttribute('data-u'), b.getAttribute('data-p'), 30).then(function (r) {
        if (r && !r.error) logAct('plan', b.getAttribute('data-u') + ':' + b.getAttribute('data-p'));
        toast(r && !r.error ? 'الباقة اتظبطت' : 'مش قادر أظبط الباقة');
      });
      return;
    }
    if (act === 'diffFilter') { diffFilter = b.getAttribute('data-d') || 'all'; render(); return; }
    if (act === 'balancedQuiz') {
      if (examLimitReached()) { toast('وصلت لحد الامتحانات في باقتك النهاردة'); return; }
      var bl = balancedList(b.getAttribute('data-sid'));
      if (!bl.length) { toast('مفيش أسئلة هنا لسه'); return; }
      quiz = { sid: b.getAttribute('data-sid'), chapter: '', list: bl, i: 0, answers: bl.map(function () { return null; }), done: false, result: null };
      render(); return;
    }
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
    if (act === 'bulkTpl') { downloadBulkTemplate(); return; }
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

  /* ===== حجم الخط ووضع القراءة المريح ===== */
  var READ = (function () {
    var fs = 'md', rm = false;
    try { fs = localStorage.getItem('tanwir.fs') || 'md'; rm = localStorage.getItem('tanwir.read') === '1'; } catch (e) {}
    if (['md', 'lg', 'xl'].indexOf(fs) < 0) fs = 'md';
    return { fs: fs, rm: rm };
  })();
  function applyRead() {
    var de = document.documentElement;
    de.setAttribute('data-fs', READ.fs);
    if (READ.rm) de.setAttribute('data-read', 'on'); else de.removeAttribute('data-read');
  }
  function setRead(k, v) {
    if (k === 'fs') READ.fs = v; else READ.rm = !!v;
    try { localStorage.setItem('tanwir.fs', READ.fs); localStorage.setItem('tanwir.read', READ.rm ? '1' : '0'); } catch (e) {}
    applyRead();
  }
  function readCardHTML() {
    var opts = [['md', 'عادي'], ['lg', 'كبير'], ['xl', 'أكبر']];
    return '<div class="card read-card">' +
      '<div class="rc-head">' + ico('book', 18) + '<b>القراءة</b></div>' +
      '<div class="rc-row"><span class="rc-lab">حجم الخط</span>' +
      '<div class="seg" role="group" aria-label="حجم الخط">' +
      opts.map(function (o) {
        var on = READ.fs === o[0];
        return '<button type="button" class="seg-b' + (on ? ' on' : '') + '" data-act="setFs" data-fs="' + o[0] + '" aria-pressed="' + on + '">' + o[1] + '</button>';
      }).join('') + '</div></div>' +
      '<div class="rc-row"><span class="rc-lab">وضع القراءة المريح<small>سطور ومسافات أوسع للفقرات الطويلة</small></span>' +
      '<button type="button" class="switch' + (READ.rm ? ' on' : '') + '" data-act="toggleRead" role="switch" aria-checked="' + READ.rm + '" aria-label="وضع القراءة المريح"><i></i></button></div>' +
      '<p class="tiny">الإعداد محفوظ على جهازك وبيتطبّق على كل الصفحات.</p></div>';
  }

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
  applyRead();
  bootRoute();
  render();
  setInterval(tryPendingQuiz, 900);
  refreshMe();
  initDepth();
  refreshContent();
  loadUnread();
  /* باقي الطلبات بعد أول رسم — عشان الصفحة تظهر أسرع */
  (function afterPaint() {
    var run = function () {
      try {
        var wantGam = function () {
          if (me && window.TanwirDB && TanwirDB.session && typeof loadGam === 'function' && !gam.stats && !gam.loading) loadGam();
        };
        if (me) wantGam(); else setTimeout(wantGam, 1200);
      } catch (e) {}
      try { loadHidden(); } catch (e) {}
      try { loadBranchMap(); } catch (e) {}
      (function loadCalm() {
        if (!db()) return;
        db().configGet('calm').then(function (r) { if (!r || r.offline || r.error) return; try { window.__calm = r.value ? JSON.parse(r.value) : null; } catch (e) { window.__calm = null; } }).catch(function () {});
      })();
      (function loadGames() {
        if (!db()) return;
        db().configGet('games').then(function (r) {
          if (!r || r.offline || r.error) return;
          window.__games = r;
          if (r.value === 'locked' && view === 'games' && !game.mode) render();
        }).catch(function () {});
      })();
      (function loadRules() {
        if (!db()) return;
        db().configGet('rules').then(function (r) { if (r && !r.offline && !r.error) window.__rules = r; }).catch(function () {});
      })();
      (function loadExams() {
        if (!db()) return;
        db().exams().then(function (r) { if (r && !r.offline && !r.error) { window.__exams = r; if (view === 'quiz') render(); } }).catch(function () {});
      })();
    };
    if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 1500 });
    else setTimeout(run, 400);
  })();

  /* ============ ستايلات الشات والصور + زرار الشات ============ */
  (function bootChatUI(tries) {
    if (!document.getElementById('chatStyles')) {
      var lines = [
    '/* ===== صور الحسابات ===== */',
    '.av{width:34px;height:34px;border-radius:11px;display:grid;place-items:center;overflow:hidden;background:var(--surface-3);color:var(--ink-2);font-weight:700;font-size:.88rem;flex:none}',
    '.av img{width:100%;height:100%;object-fit:cover;display:block}',
    '.av.sm{width:28px;height:28px;border-radius:9px;font-size:.78rem}',
    '.big-avatar{overflow:hidden;padding:0}',
    '.big-avatar img{width:100%;height:100%;object-fit:cover}',
    '.av-edit{position:relative;border:0;background:none;padding:0;cursor:pointer;flex:none;border-radius:16px}',
    '.av-badge{position:absolute;inset-inline-start:-2px;bottom:-5px;font-size:.56rem;font-weight:700;background:var(--accent);color:var(--accent-ink-on);border-radius:6px;padding:1px 5px;border:2px solid var(--surface);line-height:1.4}',
    '.arow-av{flex:none;display:flex}',
    '.badge.ban{background:color-mix(in srgb,#C0392B 16%,transparent);color:#B23A2E}',
    '/* ===== شات المنصة ===== */',
    '.chat-block{padding-bottom:8px}',
    '.chat-list{display:flex;flex-direction:column;gap:10px;min-height:44vh;max-height:56vh;overflow-y:auto;padding:6px 2px 10px;scroll-behavior:smooth}',
    '.chat-msg{display:flex;gap:9px;align-items:flex-start}',
    '.chat-msg.mine{flex-direction:row-reverse}',
    '.chat-msg .cm-body{background:var(--surface-3);border-radius:14px;padding:8px 11px;max-width:84%;min-width:0}',
    '.chat-msg.mine .cm-body{background:color-mix(in srgb,var(--accent) 10%,var(--surface-3))}',
    '.cm-top{display:flex;align-items:center;gap:6px;font-size:.7rem;color:var(--muted);flex-wrap:wrap}',
    '.cm-top b{font-size:.78rem;color:var(--ink)}',
    '.cm-time{font-variant-numeric:tabular-nums;margin-inline-start:auto}',
    '.cm-body p{margin:3px 0 0;font-size:.9rem;line-height:1.65;word-break:break-word}',
    '.cm-del{border:0;background:none;color:var(--muted);font-size:1.05rem;line-height:1;cursor:pointer;padding:0 2px}',
    '.chat-form{position:sticky;bottom:6px;display:flex;align-items:flex-end;gap:8px;margin-top:12px;z-index:2}',
    '.chat-form input{flex:1;min-width:0;background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:11px 13px;font:inherit;font-size:.92rem;color:var(--ink)}',
      ];
      var st = document.createElement('style');
      st.id = 'chatStyles';
      st.textContent = lines.join('\n');
      document.head.appendChild(st);
    }
    if (document.getElementById('chatBtn')) return;
    var stats = document.querySelector('.stats');
    var prof = document.getElementById('profileBtn');
    if (!stats || !prof) {
      if ((tries || 0) < 40) setTimeout(function () { bootChatUI((tries || 0) + 1); }, 250);
      return;
    }
    var b = document.createElement('button');
    b.className = 'icon-btn';
    b.id = 'chatBtn';
    b.type = 'button';
    b.setAttribute('aria-label', 'شات المنصة');
    b.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">' +
      '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7A2.5 2.5 0 0 1 17.5 16H9l-5 4V6.5Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>' +
      '<path d="M8.4 8.7h7.2M8.4 11.7h4.6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
    b.addEventListener('click', function () { go('chat'); });
    stats.insertBefore(b, prof);
  })();


  /* الجلسة لو بقت غير صالحة على السيرفر (حساب اتمسح/توكن قديم) بنخرّج الحساب بهدوء */
  window.addEventListener('tanwir:auth-lost', function () {
    if (window.__authLost) return;
    window.__authLost = true;
    try { me = null; } catch (e) {}
    try { board2.rows = null; } catch (e) {}
    try { toast('جلستك انتهت — سجّل دخولك تاني'); } catch (e) {}
    try { go('profile'); } catch (e) {}
  });


  /* ============ زرار الرجوع العام ============ */
  (function bootBackBtn(tries) {
    if (window.__backBtn) return;
    if (!document.getElementById('view')) {
      if ((tries || 0) < 40) setTimeout(function () { bootBackBtn((tries || 0) + 1); }, 250);
      return;
    }
    window.__backBtn = true;
    var st = document.createElement('style');
    st.textContent = [
      '.back-pill{position:fixed;top:64px;inset-inline-start:12px;z-index:55;display:none;align-items:center;gap:6px;border:1px solid rgba(0,0,0,.12);background:var(--surface,#fff);color:var(--ink,#222);border-radius:999px;padding:7px 12px;font:inherit;font-size:.82rem;font-weight:700;box-shadow:0 6px 18px rgba(0,0,0,.12);cursor:pointer}',
      '.back-pill[data-on="1"]{display:inline-flex}',
      '.back-pill svg{transform:scaleX(-1)}',
      'body.has-back main.view{padding-top:42px}',
      'body.chat-full .back-pill{display:none!important}',
      '@media (max-width:480px){.back-pill{top:58px;font-size:.8rem;padding:6px 10px}}'
    ].join('\n');
    document.head.appendChild(st);
    var b = document.createElement('button');
    b.className = 'back-pill';
    b.id = 'backPill';
    b.type = 'button';
    b.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span>رجوع</span>';
    document.body.appendChild(b);
    b.addEventListener('click', function () {
      try {
        if (window.history && history.length > 1) { history.back(); return; }
      } catch (e) {}
      try { go('plan'); } catch (e) {}
    });
    function sync() {
      var show = false;
      try { show = (typeof view === 'string') && view !== 'plan'; } catch (e) {}
      /* الشات الكامل عنده زرار رجوع بتاعه — منكررش فوقه */
      try { if (document.body.classList.contains('chat-full')) show = false; } catch (e) {}
      b.setAttribute('data-on', show ? '1' : '0');
      try { document.body.classList.toggle('has-back', show); } catch (e) {}
    }
    var oldRender = null;
    try {
      if (typeof render === 'function') oldRender = render;
    } catch (e) {}
    setInterval(sync, 700);
    window.addEventListener('hashchange', function () { setTimeout(sync, 60); });
    sync();
  })();

  /* ============ شريط «أوفلاين» ============ */
  (function bootNetBar() {
    if (window.__netBar) return;
    window.__netBar = true;
    var st = document.createElement('style');
    st.textContent = [
      '.netbar{position:fixed;inset-inline:0;bottom:calc(64px + env(safe-area-inset-bottom,0px));z-index:54;display:none;align-items:center;justify-content:center;gap:8px;padding:8px 12px;background:#6E1F2E;color:#FAF5EC;font-size:.8rem;font-weight:700;box-shadow:0 -4px 14px rgba(0,0,0,.18)}',
      '.netbar[data-on="1"]{display:flex}',
      'body.chat-full .netbar{bottom:0}'
    ].join('\n');
    document.head.appendChild(st);
    var d = document.createElement('div');
    d.className = 'netbar';
    d.id = 'netBar';
    d.setAttribute('role', 'status');
    d.innerHTML = '<span>مفيش اتصال — بتحاول تاني… · بتشوف آخر نسخة محفوظة</span>';
    document.body.appendChild(d);
    function sync() {
      var off = navigator.onLine === false;
      d.setAttribute('data-on', off ? '1' : '0');
      try { document.body.classList.toggle('is-offline', off); } catch (e) {}
    }
    window.addEventListener('online', function () {
      sync();
      try { toast('رجع النت ✓'); } catch (e) {}
      /* أول ما النت يرجع: نحدّث المحتوى والإشعارات من غير ما نستنى المستخدم */
      setTimeout(function () {
        try { refreshContent(); } catch (e) {}
        try { loadUnread(); } catch (e) {}
        try { refreshMe(); } catch (e) {}
      }, 600);
    });
    window.addEventListener('offline', sync);
    setInterval(sync, 3000);
    sync();
  })();

  /* ============ جرس الإشعارات ============ */
  (function bootNotifUI(tries) {
    if (window.__notifUI) return;
    var stats = document.querySelector('.stats');
    var prof = document.getElementById('profileBtn');
    if (!stats || !prof) {
      if ((tries || 0) < 40) setTimeout(function () { bootNotifUI((tries || 0) + 1); }, 250);
      return;
    }
    window.__notifUI = true;

    var st = document.createElement('style');
    st.id = 'notifStyles';
    st.textContent = [
      '.icon-btn.notif{position:relative}',
      '.notif-dot{position:absolute;top:-2px;inset-inline-end:-2px;min-width:16px;height:16px;border-radius:9px;background:#6E1F2E;color:#fff;font-size:.62rem;font-weight:700;display:grid;place-items:center;padding:0 4px;line-height:1}',
      '.notif-panel{position:fixed;top:64px;inset-inline-end:12px;width:min(360px,calc(100vw - 24px));max-height:70vh;overflow:auto;background:var(--surface,#fff);border:1px solid var(--line,rgba(0,0,0,.12));border-radius:16px;box-shadow:0 16px 40px rgba(0,0,0,.18);z-index:60;padding:10px}',
      '.notif-panel[hidden]{display:none}',
      '.notif-head{display:flex;align-items:center;gap:8px;padding:2px 4px 8px;border-bottom:1px solid var(--line,rgba(0,0,0,.08))}',
      '.notif-head b{font-size:.95rem}',
      '.notif-head button{margin-inline-start:auto;border:0;background:none;color:var(--muted,#777);font-size:1.1rem;cursor:pointer}',
      '.notif-item{display:block;width:100%;text-align:right;border:0;background:none;padding:9px 6px;border-radius:10px;cursor:pointer}',
      '.notif-item:hover{background:rgba(110,31,46,.05)}',
      '.notif-item.new{background:rgba(138,102,32,.09)}',
      '.notif-item b{display:block;font-size:.88rem;margin-bottom:2px}',
      '.notif-item span{display:block;font-size:.8rem;color:var(--ink-2,#555);line-height:1.6}',
      '.notif-item em{display:block;font-size:.68rem;color:var(--muted,#888);font-style:normal;margin-top:3px}',
      '.notif-empty{padding:14px 6px;font-size:.82rem;color:var(--muted,#777)}'
    ].join('\n');
    document.head.appendChild(st);

    var btn = document.createElement('button');
    btn.className = 'icon-btn notif';
    btn.id = 'notifBtn';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'الإشعارات');
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">' +
      '<path d="M6 9a6 6 0 1 1 12 0c0 3.2 1 4.7 1.8 5.6.4.5 0 1.4-.7 1.4H4.9c-.7 0-1.1-.9-.7-1.4C5 13.7 6 12.2 6 9Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>' +
      '<path d="M9.6 19.2a2.6 2.6 0 0 0 4.8 0" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
    var dot = document.createElement('span');
    dot.className = 'notif-dot';
    dot.style.display = 'none';
    btn.appendChild(dot);
    var chatBtn = document.getElementById('chatBtn');
    if (chatBtn) stats.insertBefore(btn, chatBtn); else stats.insertBefore(btn, prof);

    var panel = document.createElement('div');
    panel.className = 'notif-panel';
    panel.id = 'notifPanel';
    panel.hidden = true;
    document.body.appendChild(panel);

    var data = null, open = false;

    function timeOf2(iso) {
      try {
        var d = new Date(iso);
        var hh = d.getHours(), mm = d.getMinutes();
        var p = function (n) { return (n < 10 ? '0' : '') + n; };
        return (hh % 12 || 12) + ':' + p(mm) + ' ' + (hh < 12 ? 'ص' : 'م');
      } catch (e) { return ''; }
    }

    function paint() {
      var n = data ? (data.unseen || 0) : 0;
      if (n > 0) { dot.textContent = n > 9 ? '+9' : String(n); dot.style.display = 'grid'; }
      else dot.style.display = 'none';
      if (!open) return;
      var items = (data && data.items) || [];
      panel.innerHTML = '<div class="notif-head"><b>الإشعارات</b><button type="button" id="notifClose" aria-label="إغلاق">×</button></div>' +
        (items.length ? items.map(function (x) {
          return '<button type="button" class="notif-item' + (x.seen ? '' : ' new') + '" data-act="notifOpen" data-id="' + x.id + '" data-ref="' + esc(x.ref || '') + '" data-kind="' + esc(x.kind || '') + '">' +
            '<b>' + esc(x.title || 'إشعار') + '</b><span>' + esc(x.body || '') + '</span><em>' + timeOf2(x.at) + '</em></button>';
        }).join('') : '<div class="notif-empty">مفيش إشعارات لسه.</div>');
    }

    function load(thenOpen) {
      if (!window.TanwirDB || !TanwirDB.notifsList) return;
      TanwirDB.notifsList(20).then(function (r) {
        if (!r || r.error) {
          if (open) {
            panel.innerHTML = '<div class="notif-head"><b>الإشعارات</b><button type="button" id="notifClose" aria-label="إغلاق">×</button></div>' +
              '<div class="notif-empty">' + (r && (r.error === 'guest' || r.error === 'bad_token') ? 'سجّل دخولك عشان تشوف إشعاراتك.' : 'مش قادر أجيب الإشعارات دلوقتي.') + '</div>';
          }
          return;
        }
        data = r;
        paint();
        if (thenOpen) {
          open = true; panel.hidden = false; paint();
          var ids = (r.items || []).filter(function (x) { return !x.seen; }).map(function (x) { return x.id; });
          if (ids.length && TanwirDB.notifsSeen) TanwirDB.notifsSeen(ids).then(function () { dot.style.display = 'none'; });
        }
      }).catch(function () {});
    }

    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (open) { open = false; panel.hidden = true; return; }
      open = true; panel.hidden = false;
      panel.innerHTML = '<div class="notif-head"><b>الإشعارات</b><button type="button" id="notifClose" aria-label="إغلاق">×</button></div><div class="notif-empty">بنحمّل…</div>';
      load(true);
    });
    document.addEventListener('click', function (e) {
      if (!open) return;
      if (panel.contains(e.target) || btn.contains(e.target)) return;
      open = false; panel.hidden = true;
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest) return;
      var c = e.target.closest('#notifClose');
      if (c) { open = false; panel.hidden = true; return; }
      var it = e.target.closest('[data-act=notifOpen]');
      if (it) {
        var kind = it.getAttribute('data-kind');
        open = false; panel.hidden = true;
        if (kind === 'group_add') go('chat');
      }
    });

    setTimeout(function () {
      var call = (window.TanwirDB && TanwirDB.notifsSync) ? TanwirDB.notifsSync : (window.TanwirDB && TanwirDB.remindDaily);
      if (call) { call.call(TanwirDB).then(function () { load(false); }).catch(function () { load(false); }); }
      else { load(false); }
    }, 2500);
    setInterval(function () { if (!open) load(false); }, 90000);
  })();

  /* سجلات أخطاء بسيطة على السيرفر عشان نعرف أي مشكلة عند أي طالب */
  (function bootErrorLog() {
    if (window.__errHooked) return;
    window.__errHooked = true;
    function send(msg, detail) {
      try {
        if (!window.TanwirDB || !window.TanwirDB.logError) return;
        window.TanwirDB.logError(location.pathname + (location.search ? location.search.slice(0, 40) : ''), String(msg || '').slice(0, 400), String(detail || '').slice(0, 500), String(navigator.userAgent || '').slice(0, 200));
      } catch (e) {}
    }
    window.addEventListener('error', function (e) {
      if (!e) return;
      var st = e.error && e.error.stack ? String(e.error.stack).replace(/\s+/g, ' ').slice(0, 320) : '';
      send(e.message || 'error', (e.filename || '') + ':' + (e.lineno || '') + ':' + (e.colno || '') + (st ? ' >> ' + st : ''));
    });
    window.addEventListener('unhandledrejection', function (e) {
      var r = e && e.reason;
      send('promise: ' + ((r && r.message) || r || ''), (r && r.stack ? String(r.stack).slice(0, 300) : ''));
    });
  })();

  (function bootTopicStyles() {
    if (document.getElementById('topicStyles')) return;
    var lines = [
      '.tblock{margin:14px 0 6px}',
      '.tblock-head{display:flex;align-items:center;justify-content:space-between;margin:0 2px 8px}',
      '.tblock-head b{font-size:.95rem}',
      '.tblock-head .muted{font-size:.76rem}',
      '.tgroup{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:4px 12px 8px;margin-bottom:10px}',
      '.tgroup>summary{list-style:none;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 2px;cursor:pointer;font-size:.88rem}',
      '.tgroup>summary::-webkit-details-marker{display:none}',
      '.tgroup>summary .muted{font-size:.72rem}',
      '.topic{border-top:1px solid var(--line);padding:2px 0}',
      '.topic>summary{list-style:none;display:flex;align-items:center;gap:8px;justify-content:space-between;padding:10px 2px;cursor:pointer;font-size:.86rem;line-height:1.5}',
      '.topic>summary::-webkit-details-marker{display:none}',
      '.tpage{flex:none;font-size:.68rem;font-weight:700;color:var(--accent-ink);background:var(--accent-soft);border-radius:7px;padding:2px 7px;font-variant-numeric:tabular-nums}',
      '.tbody{padding:2px 2px 10px}',
      '.tbody p{margin:0 0 8px;font-size:.86rem;line-height:1.75;color:var(--ink-2)}',
      '.tdefs{list-style:none;margin:0 0 8px;padding:0;display:flex;flex-direction:column;gap:7px}',
      '.tdefs li{background:var(--surface-3);border-radius:10px;padding:8px 10px;font-size:.82rem;line-height:1.7}',
      '.tdefs li b{display:block;color:var(--ink);margin-bottom:2px}',
      '.tdefs li i{font-style:normal;font-size:.66rem;color:var(--muted);margin-inline-start:4px}',
      '.tsum{list-style:none;margin:0 0 8px;padding:0;display:flex;flex-direction:column;gap:6px}',
      '.tsum li{position:relative;padding-inline-start:14px;font-size:.84rem;line-height:1.7;color:var(--ink-2)}',
      '.tsum li::before{content:"";position:absolute;inset-inline-start:2px;top:.62em;width:5px;height:5px;border-radius:50%;background:var(--accent-soft)}',
      '.tsrc{color:var(--muted);font-size:.68rem;margin:0}',
      '.tform li{background:color-mix(in srgb, var(--accent) 7%, var(--surface-3))}',
      '.tform .fx{display:block;direction:ltr;text-align:right;font-variant-numeric:tabular-nums;letter-spacing:.2px}'
    ];
    var st = document.createElement('style');
    st.id = 'topicStyles';
    st.textContent = lines.join('\n');
    document.head.appendChild(st);
  })();

  /* ============ كشف النسخة الجديدة (كاش) ============ */
  (function versionWatch() {
    if (BUILD === 'dev' || !window.fetch) return;
    var reloadedFor = '';
    var canStore = true;
    try { reloadedFor = sessionStorage.getItem('tanwir.reloaded') || ''; } catch (e) { canStore = false; }
    function draftKey(id) { return 'tanwir.draft.' + id; }
    function saveDrafts() {
      ['chatInput', 'dmInput', 'askInput'].forEach(function (id) {
        var el = document.getElementById(id);
        try { if (el && el.value) sessionStorage.setItem(draftKey(id), el.value); } catch (e) {}
      });
    }
    function showUpdateBar(ver) {
      if (document.getElementById('newVerBar')) return;
      /* لو المستخدم قفله قبل كده للنسخة دي — منرجعش نزنقه تاني */
      try { if (sessionStorage.getItem('tanwir.newver.skip') === ver) return; } catch (e) {}
      var d = document.createElement('div');
      d.id = 'newVerBar';
      d.className = 'newver';
      d.innerHTML = '<span>فيه نسخة أحدث من المنصة</span>' +
        '<button type="button" class="btn sm primary" id="newVerGo">حدّث دلوقتي</button>' +
        '<button type="button" class="btn sm ghost" id="newVerX" aria-label="بعدين">×</button>';
      document.body.appendChild(d);
      var go = d.querySelector('#newVerGo'), x = d.querySelector('#newVerX');
      if (go) go.addEventListener('click', function () { saveDrafts(); location.reload(); });
      if (x) x.addEventListener('click', function () {
        d.remove();
        try { sessionStorage.setItem('tanwir.newver.skip', ver); } catch (e) {}
      });
    }
    function check(atLoad) {
      fetch('version.json?t=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          if (!j || !j.v || j.v === BUILD) return;
          if (atLoad) {
            /* أول ما الصفحة تفتح مفيش حاجة مستخدم بيفقدها — نحدّث على طول مرة واحدة لكل نسخة.
               لو المتصفح مانع التخزين (وضع خاص) منعملش reload خالص عشان ما ندخلش في لوب تحديث. */
            if (reloadedFor === j.v) return;
            if (!canStore) { showUpdateBar(j.v); return; }
            reloadedFor = j.v;
            try { sessionStorage.setItem('tanwir.reloaded', j.v); } catch (e) { canStore = false; showUpdateBar(j.v); return; }
            saveDrafts();
            location.reload();
            return;
          }
          /* وسط الاستخدام منعملش reload لوحدنا — نقول له يحدّث لما يخلص */
          showUpdateBar(j.v);
        })
        .catch(function () {});
    }
    check(true);
    setInterval(function () { if (!document.hidden) check(false); }, 300000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) check(false); });
  })();

  /* ===== حارس الأزرار: أي زرار بيعمل طلب بيتقفل ويبان عليه التحميل،
     والضغط المكرر بيتجاهل، وفيه مهلة أمان ١٢ ثانية لو الرد ضاع ===== */
  (function netBtnGuard() {
    var ACTS = {
      pollSend: 1, supportToggle: 1, grpCreate: 1, shopBuy: 1, redeem: 1, replyRating: 1, delRating: 1,
      setRole: 1, banUser: 1, delUser: 1, chatToggle: 1, chatDel: 1, admMatDel: 1, profSave: 1,
      privSave: 1, communitySave: 1, communityReset: 1, madhabSet: 1, signMadhab: 1, pushOn: 1, pushOff: 1,
      voiceSend: 1, mmDelYes: 1, mmEditSave: 1, newPass: 1, delSubject: 1, grpRemove: 1, grpDelete: 1,
      grpLeave: 1, grpToggle: 1, pinSet: 1, pinClear: 1, rulesReset: 1, adminRecovery: 1, signup: 1
    };
    function release(b) {
      if (!b || !b.isConnected) return;
      b.removeAttribute('data-nb'); b.classList.remove('is-busy'); b.disabled = false;
    }
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
      if (!b) return;
      var a = b.getAttribute('data-act');
      if (!ACTS[a]) return;
      if (b.getAttribute('data-nb') === '1') { e.preventDefault(); e.stopPropagation(); return; }
      b.setAttribute('data-nb', '1'); b.classList.add('is-busy'); b.disabled = true;
      setTimeout(function () { release(b); }, 12000);
    }, true);
  })();

  document.addEventListener('click', function (e) {
    var t = e.target;
    var ep = document.getElementById('emojiPanel');
    if (ep && ep.style.display !== 'none' && !ep.contains(t) && !(t.closest && t.closest('[data-act=emojiOpen]'))) ep.style.display = 'none';
    var rp = document.getElementById('reactPick');
    if (rp && !rp.contains(t) && !(t.closest && t.closest('[data-act=reactOpen]'))) rp.remove();
  }, true);

  document.getElementById('profileBtn').addEventListener('click', function () { go('profile'); });

})();
