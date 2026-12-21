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
        '--bg': '#F7F3E9',
        '--bg-2': '#F0EADA',
        '--surface': '#FFFDF8',
        '--surface-2': '#FAF6EC',
        '--surface-3': '#F2ECDD',
        '--ink': '#141B33',
        '--ink-2': '#333E5C',
        '--muted': '#5F687D',
        '--line': '#E5DDCB',
        '--line-2': '#D2C7AF',
        '--accent': '#1E2A5A',
        '--accent-2': '#16204A',
        '--accent-soft': '#E9E9F5',
        '--accent-ink': '#1B2550',
        '--gold': '#8A6320',
        '--gold-soft': '#F7EDD7',
        '--danger': '#A63A32',
        '--danger-soft': '#FBEDEA',
        '--shadow': '0 1px 2px rgba(20,27,51,.05), 0 10px 28px -16px rgba(20,27,51,.28)',
        '--shadow-lg': '0 2px 4px rgba(20,27,51,.05), 0 30px 60px -30px rgba(20,27,51,.34)'
      },
      dark: {
        '--bg': '#0A0F1E',
        '--bg-2': '#0D1426',
        '--surface': '#111931',
        '--surface-2': '#151F3A',
        '--surface-3': '#1A2544',
        '--ink': '#EDF0F9',
        '--ink-2': '#C3CADF',
        '--muted': '#8E99B6',
        '--line': '#212C4C',
        '--line-2': '#2D3A5F',
        '--accent': '#E4BA6A',
        '--accent-2': '#F0C97C',
        '--accent-soft': '#2A2416',
        '--accent-ink': '#F2CE86',
        '--gold': '#E4BA6A',
        '--gold-soft': '#2A2416',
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

    /* الأيقونة من نفس اللوجو */
    var svg = BRAND.logo.replace(/width="36" height="36"/, '');
    var link = document.querySelector('link[rel=icon]');
    if (link) link.setAttribute('href', 'data:image/svg+xml,' + encodeURIComponent(svg));
  }

  window.BRAND = BRAND;
  window.applyBrand = apply;
})();
