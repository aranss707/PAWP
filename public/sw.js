const CACHE_NAME = "cacaoexpress-static-v3";
const IMAGE_CACHE_NAME = "cacaoexpress-images-v3";

const STATIC_ASSETS = [
    "/MapaTabasco.xml",
    "/CE_LOGO1.svg"
];

// INSTALACIÓN
self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(async (cache) => {
            await Promise.allSettled(
                STATIC_ASSETS.map((asset) => cache.add(asset))
            );

            await self.skipWaiting();
        })
    );
});

// ACTIVACIÓN
self.addEventListener("activate", (event) => {
    event.waitUntil(
        (async () => {
            const cacheNames = await caches.keys();

            await Promise.all(
                cacheNames
                    .filter((name) =>
                        name === "v2-cache-app" ||
                        name === "imagenes-app-v2" ||
                        (
                            name.startsWith("cacaoexpress-") &&
                            name !== CACHE_NAME &&
                            name !== IMAGE_CACHE_NAME
                        )
                    )
                    .map((name) => caches.delete(name))
            );

            await self.clients.claim();
        })()
    );
});

// INTERCEPTAR SOLICITUDES
self.addEventListener("fetch", (event) => {
    const request = event.request;
    const url = new URL(request.url);

    // Ignorar operaciones de escritura.
    if (request.method !== "GET") return;

    // Ignorar protocolos distintos de HTTP y HTTPS.
    if (!["http:", "https:"].includes(url.protocol)) return;

    // Ignorar solicitudes externas, incluyendo Supabase.
    if (url.origin !== self.location.origin) return;

    // Ignorar rutas privadas y API.
    if (
        url.pathname === "/admin" ||
        url.pathname.startsWith("/admin/") ||
        url.pathname === "/login" ||
        url.pathname.startsWith("/login/") ||
        url.pathname === "/api" ||
        url.pathname.startsWith("/api/") ||
        url.pathname.startsWith("/auth/")
    ) {
        return;
    }

    // Ignorar solicitudes internas de Next.js.
    if (
        url.searchParams.has("_rsc") ||
        request.headers.has("RSC") ||
        request.headers.has("Next-Router-State-Tree") ||
        request.headers.has("Next-Router-Prefetch")
    ) {
        return;
    }

    // Las navegaciones serán gestionadas por el navegador.
    if (request.mode === "navigate") return;

    // Ignorar solicitudes autenticadas.
    if (request.headers.has("Authorization")) return;

    // CACHÉ DE IMÁGENES
    const isImage =
        request.destination === "image" ||
        url.pathname.startsWith("/_next/image");

    if (isImage) {
        event.respondWith(
            (async () => {
                const cache = await caches.open(IMAGE_CACHE_NAME);
                const cached = await cache.match(request);

                if (cached) return cached;

                const response = await fetch(request);

                if (
                    response.ok &&
                    !/no-store|private/i.test(
                        response.headers.get("Cache-Control") || ""
                    )
                ) {
                    try {
                        await cache.put(request, response.clone());
                    } catch (error) {
                        console.warn("Error al guardar imagen:", error);
                    }
                }

                return response;
            })()
        );

        return;
    }

    // Solo almacenar recursos estáticos públicos.
    const isStatic =
        url.pathname.startsWith("/_next/static/") ||
        STATIC_ASSETS.includes(url.pathname) ||
        ["style", "script", "font"].includes(request.destination);

    if (!isStatic) return;

    // NETWORK FIRST PARA RECURSOS ESTÁTICOS
    event.respondWith(
        (async () => {
            const cache = await caches.open(CACHE_NAME);

            try {
                const response = await fetch(request);

                if (
                    response.ok &&
                    !/no-store|private/i.test(
                        response.headers.get("Cache-Control") || ""
                    )
                ) {
                    try {
                        await cache.put(request, response.clone());
                    } catch (error) {
                        console.warn("Error de caché:", error);
                    }
                }

                return response;
            } catch (error) {
                const cached = await cache.match(request);

                if (cached) return cached;

                return Response.error();
            }
        })()
    );
});