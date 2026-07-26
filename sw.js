const APP_CACHE = 'kettlebell-app-v8';
const VIDEO_CACHE = 'kettlebell-videos-v1';
// Use relative paths so it works both on localhost and GitHub Pages (/kettlebell/)
const APP_ASSETS = ['./', './index.html', './style.css', './app.js', './exercises.js', './nutrition.js', './pregnancy.js', './science.js', './manifest.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(APP_CACHE).then(c => c.addAll(APP_ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => k !== APP_CACHE && k !== VIDEO_CACHE)
          .map(k => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);

  // Video files: cache on first watch, serve from cache after
  if (url.pathname.includes('/videos/')) {
    e.respondWith(
      caches.open(VIDEO_CACHE).then(cache =>
        cache.match(e.request).then(cached => {
          if (cached) return cached;
          return fetch(e.request).then(response => {
            if (response.ok) {
              cache.put(e.request, response.clone()).catch(() => {});
            }
            return response;
          });
        })
      )
    );
    return;
  }

  // App shell: cache-first
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request))
  );
});
