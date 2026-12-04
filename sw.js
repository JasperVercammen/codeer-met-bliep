const VERSION = "bliep-v5";
const CORE = [
  "./",
  "index.html",
  "css/game.css",
  "js/api.js",
  "js/defs.js",
  "js/engine.js",
  "js/features.js",
  "js/lessons.js",
  "js/levels/01-stappen.js",
  "js/levels/02-herhalen.js",
  "js/levels/03-toverblok.js",
  "js/levels/04-slimme-bliep.js",
  "js/levels/05-logica.js",
  "js/levels/06-draaien.js",
  "js/levels/07-sleutels.js",
  "js/levels/08-tellen.js",
  "js/levels/09-doolhof.js",
  "js/levels/10-tweeling.js",
  "js/levels/daily.js",
  "js/levels/generators.js",
  "js/levels/index.js",
  "js/main.js",
  "js/players.js",
  "js/program.js",
  "js/sound.js",
  "js/state.js",
  "js/tellen.js",
  "js/ui/art.js",
  "js/ui/blocks.js",
  "js/ui/board.js",
  "js/ui/drag.js",
  "js/ui/lessons.js",
  "js/ui/level.js",
  "js/ui/run.js",
  "js/ui/screens.js",
  "js/ui/space.js",
  "js/util.js",
  "manifest.webmanifest",
  "favicon.svg",
  "icons/icon.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/apple-touch-icon.png"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(VERSION).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  if (req.mode === "navigate" || (url.origin === location.origin && url.pathname.endsWith(".html"))) {
    event.respondWith(
      fetch(req)
        .then(res => {
          const copy = res.clone();
          caches.open(VERSION).then(cache => cache.put("index.html", copy));
          return res;
        })
        .catch(() => caches.match("index.html"))
    );
    return;
  }

  if (url.origin === location.origin && /\.(js|css)$/.test(url.pathname)) {
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then(cache => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  if (url.origin === location.origin || url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    event.respondWith(
      caches.match(req).then(hit => {
        const fresh = fetch(req)
          .then(res => {
            if (res.ok || res.type === "opaque") {
              const copy = res.clone();
              caches.open(VERSION).then(cache => cache.put(req, copy));
            }
            return res;
          })
          .catch(() => hit);
        return hit || fresh;
      })
    );
  }
});
