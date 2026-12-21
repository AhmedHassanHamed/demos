/* ============================================================
   المنهج — المواد لكل شعبة (مصدر: بيان قطاع المعاهد الأزهرية)
   ============================================================
   المصادر في NOTES-curriculum.md.
   قاعدة: الأبواب (chapters) بتتحط من فهرس الكتاب الرسمي بس.
   أي مادة لسه فهرسها مش متأكد منه بتفضل chapters: [] وبتظهر
   في الواجهة «الفهرس قيد المراجعة» — مفيش اختراع أبواب.
   ============================================================ */
(function () {
  'use strict';

  /* باب واحد: رقم الباب، اسمه، والدروس اللي جواه */
  function CH(n, title, lessons) { return { n: n, title: title, lessons: lessons || [] }; }

  function S(id, name, book, group, color) {
    return { id: id, name: name, book: book || '', group: group, color: color, chapters: [], verified: false };
  }

  var sharia = [
    S('fiqh', 'الفقه', 'الفقه على المذهب (شافعي / حنفي / مالكي)', 'شرعية', '#2F6E5E'),
    S('hadith', 'الحديث', 'تيسير فتح المبدي', 'شرعية', '#3F7A6B'),
    S('tafsir', 'التفسير', 'تيسير النسفي — جزء تبارك', 'شرعية', '#4A8577'),
    S('tawhid', 'التوحيد', 'تيسير شرح جوهرة التوحيد', 'شرعية', '#569183'),
    S('firaq', 'الفرق الإسلامية', 'مذكرة الفرق الإسلامية', 'شرعية', '#639D8F')
  ];

  var arabic = [
    S('nahw', 'النحو', 'شرح ابن عقيل', 'عربية', '#2E6A94'),
    S('sarf', 'الصرف', 'الصرف الميسر', 'عربية', '#3A78A3'),
    S('balagha', 'البلاغة', 'البلاغة العربية', 'عربية', '#4686B2'),
    S('adab', 'الأدب والنصوص', 'تاريخ الأدب ونصوصه', 'عربية', '#5294C1'),
    S('mutalaa', 'المطالعة والإنشاء', '', 'عربية', '#5EA2CF'),
    S('arud', 'العروض والقافية', '', 'عربية', '#6AB0D8')
  ];

  var science = [
    S('math-pure', 'الرياضيات البحتة', '', 'علمية', '#7A5AB8'),
    S('math-app', 'تطبيقات الرياضيات', '', 'علمية', '#8A6BC6'),
    S('physics', 'الفيزياء', '', 'علمية', '#4E6FD0'),
    S('chemistry', 'الكيمياء', '', 'علمية', '#2F8F9E'),
    S('biology', 'الأحياء', '', 'علمية', '#3E9C63')
  ];

  var arts = [
    S('tafsir-malawi', 'تفسير شرح الملوي', '', 'أدبية', '#8A6BC6'),
    S('mantiq', 'المنطق', 'ومضة من نور الوحي', 'أدبية', '#7A5AB8'),
    S('history', 'التاريخ', '', 'أدبية', '#A9702E'),
    S('geography', 'جغرافيا مصر', '', 'أدبية', '#4E8C6A'),
    S('philosophy', 'الفلسفة والحياة', '', 'أدبية', '#8E5A8A')
  ];

  var common = [
    S('citizenship', 'المواطنة وحقوق الإنسان', '', 'عامة', '#6E7A73'),
    S('english', 'اللغة الإنجليزية', '', 'عامة', '#B0803A'),
    S('french', 'اللغة الأجنبية الثانية (فرنسي)', '', 'عامة', '#A66A5A')
  ];

  function withCommon(list) {
    var seen = {};
    var out = [];
    list.concat(common).forEach(function (s) {
      if (seen[s.id]) return;
      seen[s.id] = 1;
      out.push(s);
    });
    return out;
  }

  /* ============================================================
     جدول الأبواب والدروس - بيتعبي من صور فهرس الكتاب الرسمي
     ------------------------------------------------------------
     الشكل:
       'fiqh': [
         CH(1, 'باب الطهارة', ['المياه', 'الوضوء', 'الغسل', 'التيمم']),
         CH(2, 'باب الصلاة', ['الأذان والإقامة', 'شروط الصلاة'])
       ]

     قواعد:
     - مفتاح المادة = نفس الـ id بتاعها فوق (fiqh / nahw / physics ...).
     - رقم الباب واسمه زي ما هما في الفهرس، بدون تعديل.
     - لو الكتاب مقسوم أجزاء: اكتب الجزء في اسم الباب: 'الجزء الأول - ...'.
     - أي مادة ما لهاش مدخل هنا تفضل «الفهرس قيد المراجعة» في الموقع.
     - اسم الباب هنا هو نفسه اللي بيتكتب في خانة «الفصل / الوحدة»
       وقت إضافة سؤال، عشان الأسئلة تتجمع تحت الباب الصح.
     ============================================================ */
  var CHAPTERS = {
    /* مثال للشكل بس - مش متعبي:
    'fiqh': [
      CH(1, 'باب الطهارة', ['المياه', 'الوضوء', 'الغسل', 'التيمم'])
    ],
    */
  };

  function applyChapters(s) {
    var ch = CHAPTERS[s.id];
    if (ch && ch.length) { s.chapters = ch; s.verified = true; }
    return s;
  }
  [sharia, arabic, science, arts, common].forEach(function (arr) { arr.forEach(applyChapters); });

  window.CURRICULUM = {
    year: '2026 / 2027',
    source: 'بيان قطاع المعاهد الأزهرية (المواد والكتب) — راجع NOTES-curriculum.md',
    branches: {
      science: { id: 'science', name: 'علمي', subjects: withCommon(arabic.concat(science, sharia)) },
      arts: { id: 'arts', name: 'أدبي', subjects: withCommon(arabic.concat(arts, sharia)) }
    },
    /* مواد مشتركة بين الشعبتين */
    sharia: sharia,
    arabic: arabic,
    /* أدوات */
    subjects: function (branch) {
      var b = this.branches[branch] || this.branches.science;
      return b.subjects;
    },
    chaptersOf: function (id) {
      var s = this.find(id);
      return (s && s.chapters) || [];
    },
    find: function (id) {
      var all = this.branches.science.subjects.concat(this.branches.arts.subjects);
      for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
      return null;
    }
  };
})();
