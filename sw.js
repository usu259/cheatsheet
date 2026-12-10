// Offline: with a network it always fetches the new version and stores it; without one it uses the stored copy.
const CACHE = "cheatsheet-v1";
const SHELL = ["./", "index.html", "style.css", "app.js", "private.js", "manifest.webmanifest",
  "icon.svg", "icon-192.png", "icon-512.png", "content/index.json"];

self.addEventListener("install", (e) => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  const libs = await (await fetch("content/index.json", { cache: "no-cache" })).json();
  await cache.addAll(SHELL);
  // a missing content file must not stop the app from working offline
  await Promise.all(libs.map((l) => cache.add(`content/${l.id}.md`).catch(() => {})));
  await self.skipWaiting();
})()));

self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(req, { cache: "no-cache" });
      if (res.ok && !url.search) cache.put(req, res.clone());
      return res;
    } catch (err) {
      return (await cache.match(req, { ignoreSearch: true })) || (await cache.match("index.html")) || Response.error();
    }
  })());
});
