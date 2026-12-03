const CACHE = "her-brands-static-v1";
const OFFLINE = "/offline.html";

const PRIVATE = [
  /^\/basket(?:\/|$)/,
  /^\/checkout(?:\/|$)/,
  /^\/account(?:\/|$)/,
  /^\/admin(?:\/|$)/,
  /^\/api(?:\/|$)/,
  /^\/orders(?:\/|$)/,
  /^\/login(?:\/|$)/,
  /^\/register(?:\/|$)/,
  /^\/ambassador(?:\/|$)/,
  /^\/supplier(?:\/|$)/,
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll([OFFLINE, "/icons/icon-192.png", "/icons/icon-512.png"])),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

function isPrivate(pathname) {
  return PRIVATE.some((pattern) => pattern.test(pathname));
}

function isStatic(pathname, destination) {
  return (
    destination === "style" ||
    destination === "script" ||
    destination === "image" ||
    destination === "font" ||
    pathname.startsWith("/_next/static/") ||
    pathname.startsWith("/brand/") ||
    pathname.startsWith("/icons/")
  );
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (isPrivate(url.pathname)) {
    event.respondWith(
      fetch(request).catch(() => (request.mode === "navigate" ? caches.match(OFFLINE) : Promise.reject(new Error("offline")))),
    );
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => caches.match(OFFLINE)));
    return;
  }

  if (!isStatic(url.pathname, request.destination)) return;

  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(request);
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    }),
  );
});
