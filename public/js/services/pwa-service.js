/**
 * PWA 服務模組：註冊 Service Worker 與處理「安裝到主畫面」提示
 */
export function initPwa() {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/sw.js").catch((err) => {
        console.warn("Service Worker 註冊失敗：", err);
      });
    });
  }

  const banner = document.getElementById("pwa-banner");
  const installBtn = document.getElementById("pwa-install-btn");
  const dismissBtn = document.getElementById("pwa-dismiss-btn");

  if (!banner || !installBtn || !dismissBtn) return;

  let deferredPrompt = null;

  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;

  if (isStandalone || sessionStorage.getItem("pwaBannerDismissed") === "1") {
    return;
  }

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event;
    banner.classList.remove("hidden");
  });

  installBtn.addEventListener("click", async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    banner.classList.add("hidden");
  });

  dismissBtn.addEventListener("click", () => {
    sessionStorage.setItem("pwaBannerDismissed", "1");
    banner.classList.add("hidden");
  });
}
