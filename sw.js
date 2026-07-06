const CACHE = 'historico-operacional-v3';
const ASSETS = ['./','./index.html','./style.css','./app.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS).then(()=>self.skipWaiting()))));
self.addEventListener('fetch', e => e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).catch(()=>r))));

self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
