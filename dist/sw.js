// The lab works offline after a successful install. Stream the optional film online.
const prefix = "dogchat-lab-" + self.registration.scope + "-";
const cacheName = prefix + "1";
const files = [
  "index.html",
  "app.js",
  "audio.js",
  "style.css",
  "study.js",
  "dogchat.wasm",
  "icon.svg",
  "icon-192.png",
  "icon-512.png",
  "manifest.webmanifest",
  "media/meadow.webp",
  "media/play.webp",
  "media/outside.webp",
  "media/water.webp",
  "media/bed.webp",
  "fonts/dm-sans-latin-wght-normal.woff2",
  "fonts/fraunces-latin-wght-italic.woff2",
  "fonts/fraunces-latin-wght-normal.woff2",
  "fonts/heebo-hebrew-wght-normal.woff2",
  "voice/play.mp3",
  "voice/outside.mp3",
  "voice/bed.mp3",
  "voice/water.mp3",
];
const scope = new URL(self.registration.scope);
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(cacheName).then((c) => c.addAll(files)));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith(prefix) && k !== cacheName)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (
    url.origin !== scope.origin ||
    !url.pathname.startsWith(scope.pathname) ||
    e.request.method !== "GET"
  )
    return;
  const path = url.pathname.slice(scope.pathname.length) || "index.html";
  if (!files.includes(path) || e.request.headers.has("range")) return;
  e.respondWith(
    caches
      .open(cacheName)
      .then(async (cache) => (await cache.match(path)) || fetch(e.request)),
  );
});
