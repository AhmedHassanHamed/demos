/* ============================================================
   مذاكرة — طبقة بيانات الترتيب (Ranking data layer)
   ============================================================
   التطبيق بيتعامل مع الواجهة دي بس: leaderboard / submit / merge.
   النسخة الحالية محلية بالكامل: mode = 'sample'، والبيانات عيّنة
   توضيحية مكتوبة تحت — مفيش سيرفر ومفيش ترتيب حقيقي بين الطلبة.

   للربط بـ Supabase بعدين (من غير إعادة كتابة الواجهة):
   1) اعمل جدول scores: id, name, points, streak, period, updated_at.
   2) اكتب نسخة تانية من الدالة leaderboard بنفس الشكل بالظبط:
        async leaderboard(period){
          const { data, error } = await supabase
            .from('scores')
            .select('id,name,points,streak')
            .eq('period', period)
            .order('points', { ascending: false })
            .limit(50);
          if (error) throw error;
          return data;
        }
   3) وsubmit بقت upsert على نفس الجدول.
   4) غيّر السطر اللي تحت: window.MZKBackend = supabaseBackend;
   مفيش أي حاجة تانية في الواجهة هتتغير.
   ============================================================ */
(function () {
  'use strict';

  /* عيّنة توضيحية — أسماء وهمية وأرقام مش حقيقية */
  var SAMPLE = [
    { id: 's1', name: 'يوسف عبد الرحمن', week: 486, total: 1480, streak: 21 },
    { id: 's2', name: 'مريم حسن', week: 431, total: 1290, streak: 14 },
    { id: 's3', name: 'عمر طارق', week: 392, total: 1150, streak: 9 },
    { id: 's4', name: 'سلمى محمود', week: 355, total: 1010, streak: 17 },
    { id: 's5', name: 'أحمد سامي', week: 318, total: 880, streak: 6 },
    { id: 's6', name: 'نور الدين', week: 274, total: 720, streak: 11 },
    { id: 's7', name: 'حبيبة أشرف', week: 226, total: 610, streak: 4 },
    { id: 's8', name: 'كريم فتحي', week: 181, total: 480, streak: 8 },
    { id: 's9', name: 'مي إبراهيم', week: 128, total: 360, streak: 3 },
    { id: 's10', name: 'زياد مصطفى', week: 74, total: 210, streak: 2 }
  ];

  function delay(v) {
    return new Promise(function (resolve) { setTimeout(function () { resolve(v); }, 140); });
  }

  var sampleBackend = {
    mode: 'sample',
    isLive: false,
    label: 'عيّنة توضيحية',
    /* بيرجّع مصفوفة: [{id, name, points, streak}] مرتبة تنازليًا */
    leaderboard: function (period) {
      var key = period === 'week' ? 'week' : 'total';
      return delay(SAMPLE.map(function (s) {
        return { id: s.id, name: s.name, points: s[key], streak: s.streak };
      }).sort(function (a, b) { return b.points - a.points; }));
    },
    /* في النسخة الحقيقية: رفع نقاط الطالب للسيرفر */
    submit: function (entry) {
      return delay({ ok: true, stored: false, entry: entry });
    },
    /* دمج الطالب الحالي في القائمة وحساب مركزه */
    merge: function (rows, me) {
      var list = rows.map(function (r) { return { id: r.id, name: r.name, points: r.points, streak: r.streak, me: false }; });
      if (me) {
        var found = false;
        list = list.map(function (r) { if (r.id === 'me') { found = true; return me; } return r; });
        if (!found) list.push(me);
      }
      list.sort(function (a, b) { return (b.points - a.points) || (b.streak - a.streak); });
      list.forEach(function (r, i) { r.rank = i + 1; });
      return list;
    }
  };

  window.MZKBackend = sampleBackend;
})();
