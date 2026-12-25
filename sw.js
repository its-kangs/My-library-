/* A tiny service worker. It only exists so phones treat the site as an installable app.
   It does not store anything, so you always get the newest version of the site. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => { e.respondWith(fetch(e.request)); });
