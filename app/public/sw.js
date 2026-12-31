/* On Old Ground service worker.
   Rule one: never serve a stale catalog. Page navigations are network-first
   and the cache is only an offline fallback for pages already visited.
   Data, JSON, API and RSC responses are never cached at all.
   Cache-first is reserved for immutable static files: Next build assets,
   image-optimizer output, the generated app icons, and catalog photos. */
const VERSION = "oog-v1";
const STATIC_CACHE = VERSION + "-static";
const PAGE_CACHE = VERSION + "-pages";

function isStaticAsset(url) {
  return (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/_next/image") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname.startsWith("/photos/")
  );
}

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Immutable static assets: cache-first.
  if (isStaticAsset(url)) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(async (cache) => {
        const hit = await cache.match(request);
        if (hit) return hit;
        const response = await fetch(request);
        if (response.ok) cache.put(request, response.clone());
        return response;
      })
    );
    return;
  }

  // Page navigations: network-first; the cache speaks only when offline.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(PAGE_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => {
          const cache = await caches.open(PAGE_CACHE);
          const fallback = await cache.match(request);
          if (fallback) return fallback;
          const home = await cache.match("/");
          if (home) return home;
          return new Response(
            "You are offline, and this page has not been saved on this device yet.",
            { status: 503, headers: { "Content-Type": "text/plain" } }
          );
        })
    );
    return;
  }

  // Everything else: network only, never cached.
});
