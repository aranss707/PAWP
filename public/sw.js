const CACHE_NAME = 'v2-cache-app';
const IMAGE_CACHE_NAME = 'imagenes-app-v2';
const STATIC_ASSETS = ['/'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) =>
      Promise.all(
        cacheNames
          .filter((cache) => cache !== CACHE_NAME && cache !== IMAGE_CACHE_NAME)
          .map((cache) => caches.delete(cache))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith('http')) return;

  const url = new URL(event.request.url);

  // Las respuestas de Supabase contienen datos dinámicos. No deben almacenarse
  // en caché: dos consultas al mismo endpoint pueden tener filtros distintos.
  if (url.hostname.endsWith('supabase.co')) {
    event.respondWith(fetch(event.request, { cache: 'no-store' }));
    return;
  }

  // Las imágenes optimizadas de Next.js pueden usar una caché independiente.
  if (url.pathname.startsWith('/_next/image')) {
    event.respondWith(
      caches.open(IMAGE_CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(event.request);
        if (cached) return cached;
        const response = await fetch(event.request);
        if (response && response.ok) await cache.put(event.request, response.clone());
        return response;
      })
    );
    return;
  }

  // Network first para el resto de los recursos de la aplicación.
  event.respondWith(
    fetch(event.request)
      .then(async (response) => {
        if (response && response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(event.request, response.clone());
        }
        const url = new URL(event.request.url);

// No almacenar operaciones de escritura.
if (event.request.method !== "GET") {
    return;
}

// No almacenar solicitudes externas, incluyendo Supabase.
if (url.origin !== self.location.origin) {
    return;
}

// No almacenar páginas privadas ni respuestas de Next.js.
if (
    url.pathname === "/admin" ||
    url.pathname.startsWith("/admin/") ||
    url.pathname === "/login" ||
    url.pathname.startsWith("/login/") ||
    url.pathname.startsWith("/api/") ||
    url.searchParams.has("_rsc") ||
    event.request.headers.has("RSC") ||
    event.request.mode === "navigate"
) {
    return;
}        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
