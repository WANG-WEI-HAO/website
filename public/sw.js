const APP_VERSION = "v1.9.12";
const CACHE_NAME = `wang-weihao-site-${APP_VERSION}`;
const CORE_ASSETS = [
  "/",
  "/index.html",
  "/card.html",
  "/admin.html",
  "/favicon.ico",
  "/assets/favicon-48.png",
  "/manifest.json",
  "/css/base.css",
  "/css/public.css",
  "/css/card.css",
  "/css/admin.css",
  "/js/app.js",
  "/js/card.js",
  "/js/admin.js",
  "/js/config/version.js",
  "/js/config/firebase-config.js",
  "/js/data/default-content.js",
  "/js/services/firebase-service.js",
  "/js/services/analytics-service.js",
  "/js/services/pwa-service.js",
  "/js/modules/apply-theme.js",
  "/js/modules/loader.js",
  "/js/modules/media-utils.js",
  "/js/modules/social-icons.js",
  "/js/modules/render-hero.js",
  "/js/modules/render-about.js",
  "/js/modules/render-expertise.js",
  "/js/modules/render-projects.js",
  "/js/modules/render-trust.js",
  "/js/modules/render-custom-blocks.js",
  "/js/modules/render-credentials.js",
  "/js/modules/render-contact.js",
  "/js/modules/render-digital-card.js",
  "/js/modules/admin-editor.js",
  "/js/modules/admin/panel-analytics.js",
  "/assets/avatar.jpg",
  "/assets/avatar-glasses.jpg",
  "/assets/story-banner.jpg",
  "/assets/philosophy.jpg",
  "/assets/philosophy-glasses.jpg",
  "/assets/icon-192.png",
  "/assets/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Network-first for HTML pages and JS/CSS so CMS updates & code edits appear promptly,
  // with offline cache fallback.
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return response;
      })
      .catch(() => caches.match(request).then((cached) => cached || caches.match("/index.html")))
  );
});
