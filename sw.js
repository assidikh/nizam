// Change ce numéro à chaque mise à jour : c'est lui qui déclenche le rechargement automatique.
const VERSION = 'nizam-2026-12-06-b';
const ASSETS = ['./', 'index.html', 'style.css', 'app.js', 'manifest.json', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  // cache:'reload' ignore le cache de Chrome et va chercher les fichiers frais sur le serveur
  e.waitUntil(
    caches.open(VERSION)
      .then(c => Promise.all(ASSETS.map(a =>
        fetch(a, { cache: 'reload' }).then(r => { if (r.ok) return c.put(a, r); })
      )))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Réseau d'abord, sans passer par le cache de Chrome. Le cache ne sert que hors ligne.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== location.origin) return;
  const target = req.mode === 'navigate' ? req.url : req;
  e.respondWith(
    fetch(target, { cache: 'no-store' })
      .then(r => {
        if (r && r.ok) {
          const copy = r.clone();
          caches.open(VERSION).then(c => c.put(req, copy)).catch(() => {});
        }
        return r;
      })
      .catch(() => caches.match(req).then(m => m || caches.match('index.html')))
  );
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(
    clients.matchAll({ type: 'window' }).then(list => (list.length ? list[0].focus() : clients.openWindow('./')))
  );
});
