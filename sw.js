/* PMQuanLy service worker: chi cache tai nguyen tinh, khong cache dang nhap/so lieu */
const CACHE = "pmquanly-static-v20261227b";
const STATIC_RE = /\.(?:css|js|svg|png|jpg|jpeg|webp|ico|webmanifest)$/i;
self.addEventListener("install", (e) => { self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; /* API/dang nhap ben ngoai: khong cache */
  if (req.mode === "navigate") { e.respondWith(fetch(req).catch(() => caches.match("./index.html"))); return; }
  if (!STATIC_RE.test(url.pathname)) return;
  e.respondWith(caches.open(CACHE).then(async (cache) => {
    const hit = await cache.match(req);
    const net = fetch(req).then((res) => { if (res && res.ok) cache.put(req, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});
