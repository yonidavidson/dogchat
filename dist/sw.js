// The lab works offline after a successful install. Stream the optional film online.
const prefix = "dogchat-lab-" + self.registration.scope + "-";
const cacheName = prefix + "3";
const files = [
  "index.html",
  "app.js",
  "words.js",
  "buttons.js",
  "board.js",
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
  "voice/ball.mp3",
  "voice/bed.mp3",
  "voice/boy.mp3",
  "voice/brush.mp3",
  "voice/bye.mp3",
  "voice/come.mp3",
  "voice/cuddle.mp3",
  "voice/dinner.mp3",
  "voice/done.mp3",
  "voice/down.mp3",
  "voice/eat.mp3",
  "voice/fetch.mp3",
  "voice/find.mp3",
  "voice/food.mp3",
  "voice/girl.mp3",
  "voice/hello.mp3",
  "voice/help.mp3",
  "voice/hide.mp3",
  "voice/home.mp3",
  "voice/hungry.mp3",
  "voice/inside.mp3",
  "voice/later.mp3",
  "voice/leave.mp3",
  "voice/letsgo.mp3",
  "voice/look.mp3",
  "voice/love.mp3",
  "voice/more.mp3",
  "voice/okay.mp3",
  "voice/outside.mp3",
  "voice/park.mp3",
  "voice/paw.mp3",
  "voice/play.mp3",
  "voice/potty.mp3",
  "voice/puzzle.mp3",
  "voice/ride.mp3",
  "voice/scratches.mp3",
  "voice/settle.mp3",
  "voice/sit.mp3",
  "voice/stay.mp3",
  "voice/teddy.mp3",
  "voice/toy.mp3",
  "voice/train.mp3",
  "voice/treat.mp3",
  "voice/tug.mp3",
  "voice/wait.mp3",
  "voice/walk.mp3",
  "voice/water.mp3",
  "voice/yes.mp3",
];
const scope = new URL(self.registration.scope);
self.addEventListener("install", (e) => {
  e.waitUntil(
    caches
      .open(cacheName)
      .then((c) =>
        c.addAll(
          files.map(
            (f) =>
              new Request(new URL(f, self.registration.scope), {
                cache: "reload",
              }),
          ),
        ),
      )
      .then(() => self.skipWaiting()),
  );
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
