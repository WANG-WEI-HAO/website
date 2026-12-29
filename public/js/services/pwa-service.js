import { APP_VERSION } from "../config/version.js";

const RELOAD_GUARD_KEY = "wh_force_reloaded_build";
const CHECK_THROTTLE_MS = 5000;
const POLL_INTERVAL_MS = 60 * 1000;

function getCurrentBuildId() {
  const meta = document.querySelector('meta[name="app-build"]');
  return (meta?.getAttribute("content") || APP_VERSION || "").trim();
}

function stripRefreshParamFromUrl() {
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has("_r")) {
      url.searchParams.delete("_r");
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    }
  } catch {
    // ignore history errors
  }
}

async function clearAllBrowserCaches() {
  try {
    if ("caches" in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
    }
  } catch {
    // ignore CacheStorage errors
  }
}

export async function forceHardReload(targetBuildId = "") {
  try {
    if (targetBuildId) {
      sessionStorage.setItem(RELOAD_GUARD_KEY, targetBuildId);
    }
  } catch {
    // ignore sessionStorage errors
  }
  await clearAllBrowserCaches();
  try {
    const nextUrl = new URL(window.location.href);
    nextUrl.searchParams.set("_r", String(Date.now()));
    window.location.replace(nextUrl.toString());
  } catch {
    window.location.reload();
  }
}

/**
 * 強制清快取與自動版本更新模組（適用前台、/card 與 CMS 後台）
 * - 透過 /version.json?_t=... 跨瀏覽器偵測最新部署指紋（相容 Safari、Chrome、LINE 內建瀏覽器）
 * - 搭配零快取 Service Worker 清除舊裝置既有快取
 * - 偵測到新版時自動清快取並強制重整（CMS 若有未儲存草稿則改觸發 onUpdatePending 提示）
 */
export function initPwa(options = {}) {
  stripRefreshParamFromUrl();
  clearAllBrowserCaches();

  const canAutoReload = typeof options.canAutoReload === "function" ? options.canAutoReload : () => true;
  const onUpdatePending = typeof options.onUpdatePending === "function" ? options.onUpdatePending : null;
  const localBuildId = getCurrentBuildId();

  let refreshing = false;
  let lastCheckAt = 0;

  const triggerReloadOrNotify = (remoteInfo = {}) => {
    if (refreshing) return;
    const targetId = String(remoteInfo.buildId || remoteInfo.version || "");
    try {
      if (targetId && sessionStorage.getItem(RELOAD_GUARD_KEY) === targetId) {
        return;
      }
    } catch {
      // ignore
    }

    if (!canAutoReload() && onUpdatePending) {
      onUpdatePending({
        ...remoteInfo,
        reload: () => {
          refreshing = true;
          forceHardReload(targetId);
        }
      });
      return;
    }

    refreshing = true;
    forceHardReload(targetId);
  };

  const checkVersionManifest = async (force = false) => {
    if (refreshing) return;
    if (!/^https?:/i.test(window.location.protocol)) return;
    const now = Date.now();
    if (!force && now - lastCheckAt < CHECK_THROTTLE_MS) return;
    lastCheckAt = now;

    try {
      const res = await fetch(`/version.json?_t=${now}`, {
        cache: "no-store",
        headers: { "Cache-Control": "no-cache" }
      });
      if (!res.ok) return;
      const remote = await res.json();
      const remoteBuild = String(remote?.buildId || "").trim();
      const remoteVersion = String(remote?.version || "").trim();
      if (!remoteBuild) return;

      if (remoteBuild !== localBuildId || (remoteVersion && remoteVersion !== APP_VERSION)) {
        triggerReloadOrNotify(remote);
      }
    } catch {
      // offline or transient network error
    }
  };

  // 1. 註冊清空型 Service Worker（updateViaCache: "none" 避免 SW 本身被快取）
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (refreshing) return;
      triggerReloadOrNotify({ buildId: `sw-${Date.now()}` });
    });

    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("/sw.js", { updateViaCache: "none" })
        .then((registration) => {
          registration.update().catch(() => {});
          document.addEventListener("visibilitychange", () => {
            if (document.visibilityState === "visible") {
              registration.update().catch(() => {});
            }
          });
        })
        .catch(() => {
          // ignore SW registration failure in restricted WebViews
        });
    });
  }

  // 2. 跨瀏覽器主動檢查 /version.json（載入、喚醒分頁、Safari bfcache、視窗聚焦、定時輪詢）
  setTimeout(() => checkVersionManifest(true), 300);

  window.addEventListener("pageshow", (e) => {
    if (e.persisted) {
      checkVersionManifest(true);
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      checkVersionManifest(false);
    }
  });

  window.addEventListener("focus", () => {
    checkVersionManifest(false);
  });

  setInterval(() => {
    if (document.visibilityState === "visible") {
      checkVersionManifest(false);
    }
  }, POLL_INTERVAL_MS);
}
