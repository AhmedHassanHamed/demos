/* تنوير — service worker
   الهدف: التطبيق يفتح بسرعة ومن غير نت، وأي نسخة جديدة توصل للطالب على طول.
   - الصفحة: الشبكة الأول، ولو مفيش نت النسخة المخزنة.
   - ملفات الكود (js/css): من الكاش بالظبط بنفس لينك النسخة (؟v=)، فلو النسخة اتغيرت
     اللينك بيتغير والملف الجديد بيتجاب من الشبكة. ولو مفيش نت بنرجع لأقرب نسخة مخزنة.
   - الخطوط والصور: من الكاش الأول للسرعة.
   - version.json: مش بيتخزن أبدًا عشان فحص التحديث يفضل صح. */
const CACHE = 'tanwir-v14';

/* الحاجات الصغيرة اللي لازم تكون موجودة دايمًا — أيقونات خفيفة مش اللوجو الكبير */
const SHELL = [
  './', './index.html', './offline.html', './manifest.webmanifest',
  './icon-192.png', './icon-512.png', './logo-32.png'
];

/* الخطوط: بتتخزن أول مرة بعد التثبيت عشان الشكل يفضل صح من غير نت */
const FONTS = [
  './plex-400-ar-a6c9c8ba00.woff2', './plex-600-ar-c5fd78d1d2.woff2',
  './plex-700-ar-a7fc6ca5a0.woff2', './amiri-700-ar-8983011a28.woff2'
];

const CODE = /\.(?:js|css)$/i;
const NEVER = /\/version\.json$/;

/* fetch بمهلة: أي انتظار أطول من كذا ثانية يتلغي ويرجع للكاش — عشان الصفحة ما تعلّقش */
function tf(req, ms) {
  return new Promise(function (res, rej) {
    var c = new AbortController(), t = setTimeout(function () { try { c.abort(); } catch (e) {} rej(new Error('timeout')); }, ms);
    fetch(req, { signal: c.signal }).then(function (r) { clearTimeout(t); res(r); },
      function (e) { clearTimeout(t); rej(e); });
  });
}

function bare(url) {
  const u = new URL(url);
  u.search = '';
  return u.href;
}

/* بنخزن الرد، وبنمسح أي نسخة قديمة لنفس الملف (لينك بـv= قديم) عشان الكاش ميكبرش */
function put(req, res) {
  if (!res || !res.ok) return res;
  const cp = res.clone();
  const key = req.url;
  caches.open(CACHE).then(function (c) {
    return c.put(key, cp).then(function () {
      const u = new URL(key);
      if (!u.search) return;
      return c.keys().then(function (keys) {
        return Promise.all(keys.filter(function (k) {
          const ku = new URL(k.url);
          return ku.pathname === u.pathname && ku.search && ku.search !== u.search;
        }).map(function (k) { return c.delete(k); }));
      });
    });
  }).catch(function () {});
  return res;
}

self.addEventListener('install', function (e) {
  e.waitUntil(Promise.race([(async function () {
    const c = await caches.open(CACHE);
    /* التثبيت لازم يخلص بسرعة: بنخزن الشل الصغير بس (الصفحة والأيقونات).
       الخطوط وملفات الكود بتتخزن من أول استخدام فعلي — كده الـSW بيتفعّل بدري
       وكروم بيعتبر التطبيق قابل للتثبيت على طول، حتى على نت بطيء. */
    await Promise.all(SHELL.map(function (p) {
      return c.add(new Request(p, { cache: 'reload' })).catch(function () {});
    }));
    /* كود النسخة الحالية: بنجيبه من version.json ونخزنه بنفس أسماء النسخة،
       عشان أول زيارة تخلص والمنصة تبقى شغالة من غير نت — من غير ما نستنى
       الطالب يفتح كل شاشة. لو الشبكة قطعت، بنكمل عادي. */
    let slow = false;
    try {
      const cn = self.navigator && self.navigator.connection;
      slow = !!(cn && (cn.saveData || /^(slow-)?2g$/.test(String(cn.effectiveType || ''))));
    } catch (e) {}
    try {
      if (slow) throw new Error('skip');
      const v = await (await fetch('./version.json?sw=' + Date.now(), { cache: 'no-store' })).json();
      const f = (v && v.files) || {};
      const want = ['app.css', 'app.js', 'brand.js', 'curriculum.js', 'db.js'].map(function (k) {
        if (!f[k]) return null;
        return k === 'app.css' ? 'app.' + f[k] + '.css' : k.replace(/\.js$/, '.' + f[k] + '.js');
      }).filter(Boolean);
      await Promise.all(want.map(function (u) {
        return c.add(new Request('./' + u, { cache: 'reload' })).catch(function () {});
      }));
    } catch (e) {}
    /* من غير skipWaiting: النسخة الجديدة تستنى في الخلفية لحد ما التابات القديمة تتقفل.
       كده مفيش أي لحظة الصفحة بتتغير تحت إيد الطالب. */
  })(), new Promise(function (r) { setTimeout(r, 8000); })]));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (ks) {
        return Promise.all(ks.filter(function (k) { return k !== CACHE; })
          .map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (NEVER.test(url.pathname)) return;

  /* الصفحة */
  if (req.mode === 'navigate' || /\.html$/.test(url.pathname)) {
    e.respondWith(
      tf(req, 7000).then(function (r) { e.waitUntil(put(req, r.clone())); return r; }).catch(function () {
        return caches.match(req, { ignoreSearch: true })
          .then(function (hit) { return hit || caches.match('./index.html') || caches.match('./'); })
          .then(function (hit) { return hit || caches.match('./offline.html'); });
      })
    );
    return;
  }

  /* الكود: نفس لينك النسخة من الكاش، وغير كده من الشبكة.
     الكتابة في الكاش بتبقى جوه waitUntil — من غيرها المتصفح بيقفل الـSW
     بعد ما الرد يوصل والملف عمره ما بيتخزن. */
  if (CODE.test(url.pathname)) {
    e.respondWith(
      caches.match(req).then(function (hit) {
        if (hit) return hit;
        return tf(req, 7000).then(function (r) {
          e.waitUntil(put(req, r.clone()));
          return r;
        }).catch(function () {
          return caches.match(req, { ignoreSearch: true }).then(function (old) {
            return old || new Response('', { status: 504, statusText: 'offline' });
          });
        });
      })
    );
    return;
  }

  /* الخطوط والصور وباقي الملفات */
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      const net = tf(req, 7000).then(function (r) { e.waitUntil(put(req, r.clone())); return r; }).catch(function () { return null; });
      if (hit) return hit;
      return net.then(function (r) {
        return r || new Response('', { status: 504, statusText: 'offline' });
      });
    })
  );
});

/* ===== إشعارات الويب ===== */
self.addEventListener('push', function (event) {
  var d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) { d = { body: event.data ? event.data.text() : '' }; }
  var title = d.title || 'تنوير';
  var opts = {
    body: d.body || 'رسالة جديدة في شات المنصة',
    icon: './logo-192.png',
    badge: './logo-192.png',
    dir: 'rtl',
    lang: 'ar',
    tag: d.tag || 'tanwir-chat',
    renotify: true,
    vibrate: [90, 40, 90],
    data: { url: d.url || './#/chat' }
  };
  event.waitUntil(self.registration.showNotification(title, opts));
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var url = (event.notification.data && event.notification.data.url) || './#/chat';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        if (list[i].url.indexOf('/demos/tanwir') >= 0) {
          list[i].focus();
          try { list[i].postMessage({ type: 'tanwir-open-chat' }); } catch (e) {}
          return;
        }
      }
      return self.clients.openWindow(url);
    })
  );
});
