// Theiva Textile Shop Attendance & Staff Ledger PWA — Service Worker (v35 Auto-Update)
const CACHE_NAME = "theiva-attendance-v35";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./worker.html",
  "./manifest.json",
  "./manifest-worker.json",
  "./manifest-kiosk.json",
  "./bg-shop.jpg",
  "./icon-192.png",
  "./icon-512.png",
  "./version.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS.map((u) => new Request(u, { cache: "no-store" }))))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isNavOrMeta =
    req.mode === "navigate" ||
    url.pathname.endsWith(".html") ||
    url.pathname.endsWith(".json") ||
    url.pathname.endsWith("/");

  event.respondWith(
    fetch(req, isNavOrMeta ? { cache: "no-store" } : undefined)
      .then((res) => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true }).then((cached) => {
          if (cached) return cached;
          if (req.mode === "navigate") {
            return caches.match(url.pathname.includes("worker.html") ? "./worker.html" : "./index.html");
          }
          return undefined;
        })
      )
  );
});
