// عامل الخدمة: يعمل التطبيق دون اتصال. غيّر رقم VERSION عند كل نشر جديد لتحديث النسخة المخزنة.
const VERSION = 'jaiz-v29';
const SHELL = ['./', './index.html', './manifest.json', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;   // لا نخزّن طلبات المزامنة ولا الطلبات الخارجية
  if (r.mode === 'navigate') {                                                                         // الصفحة: الشبكة أولًا ثم النسخة المخزنة
    e.respondWith(fetch(r).then(x => { const c = x.clone(); caches.open(VERSION).then(k => k.put('./index.html', c)); return x; }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(h => h || fetch(r).then(x => { if (x.ok) { const c = x.clone(); caches.open(VERSION).then(k => k.put(r, c)); } return x; })));
});

// v28: تحديث فوري عند الطلب + فتح التطبيق عند الضغط على إشعار التنبيه
self.addEventListener('message', e => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const tab = e.notification.data && e.notification.data.tab, url = './index.html' + (tab ? '#tab=' + tab : '');
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { const c = cs[0]; if (c) { c.focus(); return c.navigate ? c.navigate(url) : null; } return self.clients.openWindow(url); }));
});
