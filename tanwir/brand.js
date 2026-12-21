/* ============================================================
   الهوية — كل حاجة في مكان واحد
   ============================================================
   غيّر الاسم أو اللوجو أو الألوان من هنا وبس، والباقي بيتماشى:
   - name / tagline → عنوان الصفحة، الهيدر، أي نص بيذكر الاسم
   - logo → الهيدر + الأيقونة (favicon) + أيقونة الشاشة الرئيسية
   - palette.light / palette.dark → متغيرات CSS كلها

   الهوية الحالية: كحلي/إنديجو غامق + ذهبي دافي على خلفية كريمي
   (جو «نور» في الليل). الأخضر اتشال خالص.
   ============================================================ */
(function () {
  'use strict';

  /* الشمعة/الشعاع: قاعدة ذهبية + لهب ذهبي بقلب كريمي، جوه مربع كحلي */
  var MARK =
    '<rect x="0.9" y="0.9" width="62.2" height="62.2" rx="17" fill="#1B2550" stroke="#E0B45F" stroke-opacity=".38" stroke-width="1.8"/>' +
    '<path d="M32 12.5c4.7 6.6 9.5 10.3 9.5 17.9a9.5 9.5 0 1 1-19 0c0-7.6 4.8-11.3 9.5-17.9Z" fill="#E0B45F"/>' +
    '<path d="M32 25.4c2.3 3.2 4.6 5 4.6 8.6a4.6 4.6 0 1 1-9.2 0c0-3.6 2.3-5.4 4.6-8.6Z" fill="#FBEFD2"/>' +
    '<path d="M21 45.6h22" stroke="#E0B45F" stroke-width="2.6" stroke-linecap="round" opacity=".92"/>' +
    '<path d="M32 49.7v3.3M26 48.7l-1.9 2.7M38 48.7l1.9 2.7" stroke="#E0B45F" stroke-width="1.7" stroke-linecap="round" opacity=".5"/>';

  var BRAND = {
    name: 'تنوير',
    tagline: 'منصة تانية ثانوي',
    description: 'خطة مذاكرة تتعدل لوحدها، ملخصات على أبواب المنهج، وبنك أسئلة بنمط الامتحان.',

    /* اللوجو: شمعة/نور — بيشتغل صغير جنب الاسم وفي الأيقونة */
    logo: '<svg viewBox="0 0 64 64" width="36" height="36" aria-hidden="true">' + MARK + '</svg>',

    /* مفاتيح تشغيل/إيقاف — مكان واحد */
    flags: {
      showStudentCount: false
    },

    palette: {
      light: {
        '--bg': '#FAF5EC',
        '--bg-2': '#F3EBDD',
        '--surface': '#FFFCF6',
        '--surface-2': '#FBF6EC',
        '--surface-3': '#F4ECDF',
        '--ink': '#2A1518',
        '--ink-2': '#4A2F33',
        '--muted': '#6E5457',
        '--line': '#E7DACA',
        '--line-2': '#D6C4AE',
        '--accent': '#6E1F2E',
        '--accent-2': '#571823',
        '--accent-soft': '#F3E3E6',
        '--accent-ink': '#6E1F2E',
        '--gold': '#8A6624',
        '--gold-soft': '#F6EBD3',
        '--danger': '#A33B2E',
        '--danger-soft': '#FBEDE9',
        '--shadow': '0 1px 2px rgba(42,21,24,.05), 0 10px 28px -16px rgba(42,21,24,.28)',
        '--shadow-lg': '0 2px 4px rgba(42,21,24,.05), 0 30px 60px -30px rgba(42,21,24,.34)'
      },
      dark: {
        '--bg': '#140F10',
        '--bg-2': '#181113',
        '--surface': '#1E1618',
        '--surface-2': '#241A1D',
        '--surface-3': '#2B2023',
        '--ink': '#F6EFE6',
        '--ink-2': '#D9C9BE',
        '--muted': '#A89189',
        '--line': '#33262A',
        '--line-2': '#42323A',
        '--accent': '#D2A15C',
        '--accent-2': '#E0B274',
        '--accent-soft': '#2A1F16',
        '--accent-ink': '#E5B978',
        '--gold': '#D2A15C',
        '--gold-soft': '#2A1F16',
        '--danger': '#E89086',
        '--danger-soft': '#2A1A18',
        '--shadow': '0 1px 2px rgba(0,0,0,.45), 0 14px 30px -18px rgba(0,0,0,.75)',
        '--shadow-lg': '0 2px 6px rgba(0,0,0,.5), 0 34px 60px -30px rgba(0,0,0,.85)'
      }
    }
  };

  function apply(theme) {
    var root = document.documentElement;
    var p = BRAND.palette[theme === 'dark' ? 'dark' : 'light'];
    for (var k in p) root.style.setProperty(k, p[k]);

    var name = document.getElementById('brandName');
    if (name) name.textContent = BRAND.name;
    var tag = document.getElementById('brandTag');
    if (tag) tag.textContent = BRAND.tagline;
    var mark = document.getElementById('brandMark');
    if (mark) mark.innerHTML = BRAND.logo;
    var t = document.getElementById('brandTitle');
    if (t) t.textContent = BRAND.name;

    document.title = BRAND.name + ' — ' + BRAND.tagline;
    var desc = document.querySelector('meta[name=description]');
    if (desc) desc.setAttribute('content', BRAND.description);
    var meta = document.querySelector('meta[name=theme-color]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? p['--bg'] : p['--accent']);

    /* الأيقونة بتتجاب من ملفات favicon.* في الجذر — مش بنغيّرها هنا
       عشان المتصفح ما يفضلش يطلب /favicon.ico ويلاقي أيقونة افتراضية */
  }

  window.BRAND = BRAND;
  window.applyBrand = apply;
})();
