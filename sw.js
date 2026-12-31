// Keeps the game working without a signal, and holds an update back until the player says yes.
importScripts('version.js');
const PREFIX = APP.id + '-', CACHE = PREFIX + APP.version;
const FILES = ['./', 'index.html', 'kit.css', 'rooms.css', 'vote.css', 'back.css', 'menus.css', 'version.js', 'working.js', 'saves.js', 'working.css', 'back.js', 'kit.js', 'snapshot.js', 'names.js', 'maker.js', 'game.js', 'qrcode.js', 'rooms.js', 'vote.js', 'qr.svg', 'manifest.webmanifest', 'fanfare.mp3', 'icon-192.png', 'icon-512.png',
  'font-figtree.woff2', 'font-bitter.woff2', 'font-lexend.woff2', 'font-nunito.woff2', 'font-grenze-gotisch.woff2',
  'font-atkinson-400.woff2', 'font-atkinson-700.woff2'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));

// clears this game's old copies only: other apps at the same address keep theirs
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('message', e => {
  if (e.data === 'about') e.ports[0].postMessage(APP);
  if (e.data === 'update') self.skipWaiting();
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    let hit = await cache.match(r.mode === 'navigate' ? 'index.html' : r.url, { ignoreSearch: true });
    if (!hit) {
      hit = await fetch(r.mode === 'navigate' ? 'index.html' : r.url);
      if (hit.ok) await cache.put(r.mode === 'navigate' ? 'index.html' : r.url, hit.clone());
    }
    // phones ask for sound in pieces
    const range = /bytes=(\d+)-(\d*)/.exec(r.headers.get('range') || '');
    if (!range || !hit.ok) return hit;
    const all = await hit.arrayBuffer(), from = +range[1], to = range[2] ? Math.min(+range[2], all.byteLength - 1) : all.byteLength - 1;
    return new Response(all.slice(from, to + 1), { status: 206, headers: { 'Content-Type': hit.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Range': `bytes ${from}-${to}/${all.byteLength}`, 'Content-Length': String(to - from + 1), 'Accept-Ranges': 'bytes' } });
  })());
});
