/* ============================================================
   الهوية — كل حاجة في مكان واحد
   ============================================================
   غيّر الاسم أو اللوجو أو الألوان من هنا وبس، والباقي بيتماشى:
   - name / tagline → عنوان الصفحة، الهيدر، أي نص بيذكر الاسم
   - logo → الهيدر + الأيقونة (favicon) + أيقونة الشاشة الرئيسية
   - palette.light / palette.dark → متغيرات CSS كلها
   ============================================================ */
(function () {
  'use strict';

  var BRAND = {
    name: 'تنوير',
    tagline: 'منصة تانية ثانوي',
    description: 'خطة مذاكرة تتعدل لوحدها، ملخصات على أبواب المنهج، وبنك أسئلة بنمط الامتحان.',

    /* اللوجو: مربع بزوايا دائرية + خطوط نص + نقطة. محايد لأي اسم. */
    logo: '<svg viewBox="0 0 64 64" width="36" height="36" aria-hidden="true">' +
      '<rect width="64" height="64" rx="18" fill="currentColor"/>' +
      '<path d="M32 12c1.9 12.6 7.4 18.1 20 20-12.6 1.9-18.1 7.4-20 20-1.9-12.6-7.4-18.1-20-20 12.6-1.9 18.1-7.4 20-20Z" fill="#fff"/>' +
      '<circle cx="45.5" cy="45.5" r="3.6" fill="#E4C48A"/>' +
      '</svg>',

    /* مفاتيح تشغيل/إيقاف — مكان واحد */
    flags: {
      showStudentCount: false
    },

    palette: {
      light: {
        '--bg': '#F7F5EF',
        '--bg-2': '#EFEDE5',
        '--surface': '#FFFFFF',
        '--surface-2': '#FAF9F4',
        '--surface-3': '#F1EFE7',
        '--ink': '#1B2320',
        '--ink-2': '#3E4A45',
        '--muted': '#6E7A73',
        '--line': '#E6E3D9',
        '--line-2': '#D5D1C4',
        '--accent': '#2F6E5E',
        '--accent-2': '#275C4F',
        '--accent-soft': '#E7F0EB',
        '--accent-ink': '#235348',
        '--gold': '#B08A4B',
        '--gold-soft': '#F6EEDE',
        '--danger': '#AE3F36',
        '--danger-soft': '#FBEEEC',
        '--shadow': '0 1px 2px rgba(27,35,32,.05), 0 10px 28px -16px rgba(27,35,32,.26)',
        '--shadow-lg': '0 2px 4px rgba(27,35,32,.05), 0 30px 60px -30px rgba(27,35,32,.32)'
      },
      dark: {
        '--bg': '#101614',
        '--bg-2': '#131B18',
        '--surface': '#171F1C',
        '--surface-2': '#1B2521',
        '--surface-3': '#202B26',
        '--ink': '#E9EFEA',
        '--ink-2': '#C2CDC7',
        '--muted': '#93A099',
        '--line': '#28332E',
        '--line-2': '#35443D',
        '--accent': '#55C4A5',
        '--accent-2': '#6FD5B8',
        '--accent-soft': '#172E28',
        '--accent-ink': '#96E3CB',
        '--gold': '#D6B478',
        '--gold-soft': '#2A2519',
        '--danger': '#E38A80',
        '--danger-soft': '#2A1A18',
        '--shadow': '0 1px 2px rgba(0,0,0,.4), 0 14px 30px -18px rgba(0,0,0,.7)',
        '--shadow-lg': '0 2px 6px rgba(0,0,0,.45), 0 34px 60px -30px rgba(0,0,0,.8)'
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
    var svg = BRAND.logo.replace(/currentColor/g, p['--accent']);
    var link = document.querySelector('link[rel=icon]');
    if (link) link.setAttribute('href', 'data:image/svg+xml,' + encodeURIComponent(svg.replace(/width="36" height="36"/, '')));
  }

  window.BRAND = BRAND;
  window.applyBrand = apply;
})();
