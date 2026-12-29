/**
 * 強制清快取 Service Worker（Zero-Cache Cleaner）
 * - 任何曾安裝過舊版 Service Worker 的裝置，載入此檔後會立即接管並刪除所有舊快取，
 *   不再快取任何 HTML / JS / CSS，確保所有訪客永遠直接讀取線上最新版本。
 */
const APP_VERSION = "v2.2.0";
const BUILD_ID = "v2.2.0-738f705";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "CLEAR_ALL_CACHES") {
    event.waitUntil(
      caches.keys().then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
    );
  }
});
