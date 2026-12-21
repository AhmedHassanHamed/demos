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

  /* «أ» — النجمة الثمانية: تيلي كحلي متدرّج ونجمة ذهبية بحدّ داخلي ونقطة نور */
  var MARK =
    '<defs><linearGradient id="twGold" x1=".15" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#FBEBC4"/><stop offset=".38" stop-color="#E5BC6C"/><stop offset=".68" stop-color="#C99A43"/><stop offset="1" stop-color="#9E7222"/></linearGradient><linearGradient id="twTile" x1=".1" y1="0" x2=".9" y2="1"><stop offset="0" stop-color="#26326B"/><stop offset=".5" stop-color="#1B2550"/><stop offset="1" stop-color="#111834"/></linearGradient><linearGradient id="twSheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".10"/><stop offset=".5" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient><radialGradient id="twGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FBEBC4" stop-opacity=".5"/><stop offset=".5" stop-color="#E5BC6C" stop-opacity=".14"/><stop offset="1" stop-color="#E5BC6C" stop-opacity="0"/></radialGradient></defs><rect width="64" height="64" rx="15.5" fill="url(#twTile)"/><circle cx="32" cy="32" r="21" fill="url(#twGlow)"/><polygon points="32.00 8.40 37.42 18.92 48.69 15.31 45.08 26.58 55.60 32.00 45.08 37.42 48.69 48.69 37.42 45.08 32.00 55.60 26.58 45.08 15.31 48.69 18.92 37.42 8.40 32.00 18.92 26.58 15.31 15.31 26.58 18.92" fill="url(#twGold)"/><polygon points="32.00 17.40 35.35 23.91 42.32 21.68 40.09 28.65 46.60 32.00 40.09 35.35 42.32 42.32 35.35 40.09 32.00 46.60 28.65 40.09 21.68 42.32 23.91 35.35 17.40 32.00 23.91 28.65 21.68 21.68 28.65 23.91" fill="none" stroke="#FFF8E8" stroke-opacity=".22" stroke-width=".65"/><circle cx="32" cy="32" r="2.6" fill="#16204A"/><rect width="64" height="30" rx="15.5" fill="url(#twSheen)"/>';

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
