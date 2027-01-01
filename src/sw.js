/* Service worker. FILES listesi derleme sırasında vite.config.js tarafından doldurulur.
   Site adresi yanıt vermese bile uygulama ve tüm müfredatlar cihazdan açılır. */

const FILES = self.__PRECACHE__;

// Dosya adları içerik özeti taşıdığı için liste değişince sürüm de değişir
let hash = 0;
for (const ch of FILES.join()) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
const CACHE = `iuc-gpa-${hash >>> 0}`;
const NAVIGATION_TIMEOUT = 4000;

// Sunucular `Vary: Origin` ekleyebiliyor; dosyalar herkese aynı olduğu için yok sayılır
const fromCache = (path) => caches.match(path, { ignoreVary: true });

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function openPage(request) {
  try {
    const response = await fetch(request, { signal: AbortSignal.timeout(NAVIGATION_TIMEOUT) });
    if (response.status < 500) return response;
  } catch {
    // ağ yok ya da sunucu yanıt vermiyor
  }
  return (await fromCache('/')) ?? Response.error();
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  if (request.mode === 'navigate') {
    event.respondWith(openPage(request));
  } else if (FILES.includes(url.pathname)) {
    event.respondWith(fromCache(url.pathname).then((hit) => hit ?? fetch(request)));
  }
});
