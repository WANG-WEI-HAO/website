/**
 * Service Worker 自動更新模組：註冊 Service Worker 並於新版本上線時自動重新整理頁面
 * （不主動彈出 PWA 安裝橫幅）
 */
export function initPwa() {
  if ("serviceWorker" in navigator) {
    let refreshing = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    });

    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("/sw.js")
        .then((registration) => {
          registration.update().catch(() => {});
          document.addEventListener("visibilitychange", () => {
            if (document.visibilityState === "visible") {
              registration.update().catch(() => {});
            }
          });
        })
        .catch((err) => {
          console.warn("Service Worker 註冊失敗：", err);
        });
    });
  }
}
