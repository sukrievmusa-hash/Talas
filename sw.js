// Талас Базар: приложение открывается и без сети (последняя сохранённая версия страниц).
// Данные объявлений (Supabase) не кэшируются — всегда свежие.
const V = "talas-v3";
const CORE = ["./", "./index.html", "./admin.html", "./manifest.json", "./admin-manifest.json",
  "./icons/app2-192.png", "./icons/logo2-64.png", "./icons/app2-512.png", "./icons/admin-192.png", "./icons/admin-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  // страницы: сначала сеть (чтобы обновления приходили сразу), без сети — из кэша
  e.respondWith(fetch(r).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(V).then(c => c.put(r, copy)); }
    return res;
  }).catch(() => caches.match(r, {ignoreSearch: true}).then(m => m || caches.match("./index.html"))));
});
