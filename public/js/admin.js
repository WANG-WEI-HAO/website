import { DEFAULT_SITE_CONTENT } from "./data/default-content.js";
import { initPwa } from "./services/pwa-service.js";
import {
  clearLocalDraft,
  isAdminEmail,
  loadSiteContent,
  observeAuth,
  saveSiteContent,
  signInWithGoogle,
  signOutAdmin
} from "./services/firebase-service.js";
import { mountAdminEditor } from "./modules/admin-editor.js";

const statusBanner = document.getElementById("admin-status-banner");
const authGate = document.getElementById("admin-auth-gate");
const authCard = document.getElementById("admin-auth-card");
const workspace = document.getElementById("admin-workspace");
const signoutBtn = document.getElementById("signout-btn");
const exportBtn = document.getElementById("export-json-btn");
const importInput = document.getElementById("import-json-input");
const topPublishBtn = document.getElementById("btn-publish");
const saveStatusEl = document.getElementById("ed-save-status");

let editorInstance = null;

function showBanner(message, isWarning = false) {
  statusBanner.textContent = message;
  statusBanner.classList.toggle("warning", isWarning);
  statusBanner.classList.remove("hidden");
}

async function initEditor() {
  const { source, data } = await loadSiteContent();
  workspace.classList.remove("hidden");
  authGate.classList.add("hidden");

  if (saveStatusEl) {
    saveStatusEl.textContent =
      source === "firestore" ? "已同步雲端資料" : "已載入預設／本機資料";
  }

  const siteNameInput = document.getElementById("ed-site-name");
  if (siteNameInput) {
    siteNameInput.value = data.hero?.name || "王煒豪";
  }
  const mobileBar = document.getElementById("mobile-cms-tabs");
  if (mobileBar) mobileBar.classList.remove("hidden");

  const undoBtn = document.getElementById("btn-undo");
  const redoBtn = document.getElementById("btn-redo");
  const syncHistoryButtons = ({ canUndo, canRedo }) => {
    if (undoBtn) undoBtn.disabled = !canUndo;
    if (redoBtn) redoBtn.disabled = !canRedo;
  };

  editorInstance = mountAdminEditor(workspace, data, {
    onSave: async (nextData) => saveSiteContent(nextData),
    onReset: () => {
      clearLocalDraft();
      return structuredClone(DEFAULT_SITE_CONTENT);
    },
    onHistoryChange: syncHistoryButtons,
    onSelectSection: () => {
      if (window.innerWidth <= 1024) {
        document.body.classList.add("ed-mob-view-inspector");
        document.querySelectorAll(".ed-mob-tab").forEach((b) => {
          b.classList.toggle("active", b.getAttribute("data-mview") === "props");
        });
      }
    }
  });
}

function bindGlobalToolbar() {
  const siteNameInput = document.getElementById("ed-site-name");
  if (siteNameInput) {
    siteNameInput.addEventListener("input", () => {
      if (editorInstance) editorInstance.setSiteName(siteNameInput.value);
    });
  }

  document.querySelectorAll(".ed-mob-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      const view = btn.getAttribute("data-mview");
      document.querySelectorAll(".ed-mob-tab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (view === "canvas") {
        document.body.classList.remove("ed-mob-view-inspector");
      } else {
        document.body.classList.add("ed-mob-view-inspector");
        if (editorInstance && view) editorInstance.switchTab(view);
      }
    });
  });
  const undoBtn = document.getElementById("btn-undo");
  const redoBtn = document.getElementById("btn-redo");
  if (undoBtn) {
    undoBtn.addEventListener("click", () => {
      if (editorInstance) editorInstance.undo();
    });
  }
  if (redoBtn) {
    redoBtn.addEventListener("click", () => {
      if (editorInstance) editorInstance.redo();
    });
  }

  document.addEventListener("keydown", (e) => {
    const mod = e.ctrlKey || e.metaKey;
    if (!mod || !editorInstance) return;
    if (e.target instanceof Element && e.target.closest("input, textarea, select")) return;
    const key = e.key.toLowerCase();
    if (key === "z" && !e.shiftKey) {
      e.preventDefault();
      editorInstance.undo();
    } else if (key === "y" || (key === "z" && e.shiftKey)) {
      e.preventDefault();
      editorInstance.redo();
    }
  });

  document.querySelectorAll(".ed-vp-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".ed-vp-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const vp = btn.getAttribute("data-vp") || "desktop";
      if (editorInstance) editorInstance.setViewport(vp);
    });
  });

  const previewBtn = document.getElementById("btn-preview");
  const togglePreviewMode = (forceState) => {
    const next = typeof forceState === "boolean" ? forceState : !document.body.classList.contains("ed-preview-mode");
    document.body.classList.toggle("ed-preview-mode", next);
    if (previewBtn) {
      previewBtn.textContent = next ? "返回編輯" : "預覽草稿";
      previewBtn.classList.toggle("btn-primary", next);
      previewBtn.classList.toggle("btn-secondary", !next);
    }
  };

  if (previewBtn) {
    previewBtn.addEventListener("click", () => togglePreviewMode());
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.body.classList.contains("ed-preview-mode")) {
      togglePreviewMode(false);
    }
  });

  if (topPublishBtn) {
    topPublishBtn.addEventListener("click", () => {
      if (editorInstance) editorInstance.save();
    });
  }

  if (signoutBtn) {
    signoutBtn.addEventListener("click", async () => {
      await signOutAdmin();
    });
  }

  if (exportBtn) {
    exportBtn.addEventListener("click", () => {
      if (!editorInstance) return;
      const json = JSON.stringify(editorInstance.getData(), null, 2);
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "wang-site-content.json";
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  if (importInput) {
    importInput.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file || !editorInstance) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        editorInstance.setData(parsed);
        showBanner("已匯入 JSON 內容，請記得點擊右上角「發佈 / 同步」。");
      } catch (err) {
        showBanner("JSON 匯入失敗：" + err.message, true);
      }
      e.target.value = "";
    });
  }
}

function initAdmin() {
  initPwa();
  bindGlobalToolbar();

  observeAuth(async ({ configured, user }) => {
    if (!configured) {
      signoutBtn.classList.add("hidden");
      showBanner(
        "目前為「本機草稿預覽模式」：尚未填入 Firebase Config，編輯結果會儲存在瀏覽器本機。",
        true
      );
      await initEditor();
      return;
    }

    if (!user) {
      workspace.classList.add("hidden");
      signoutBtn.classList.add("hidden");
      statusBanner.classList.add("hidden");
      authGate.classList.remove("hidden");
      authCard.innerHTML = `
        <img src="assets/icon-192.png" alt="Logo" width="64" height="64" style="border-radius:14px; margin:0 auto;" />
        <h1>王煒豪官網 CMS 登入</h1>
        <p>請使用授權的 Google 帳號（1999.wang.weihao@gmail.com）登入，即可即時預覽並發佈網站。</p>
        <button id="google-signin-btn" type="button" class="btn btn-primary" style="width:100%;">使用 Google 帳號登入</button>
      `;
      document.getElementById("google-signin-btn").addEventListener("click", async () => {
        try {
          await signInWithGoogle();
        } catch (err) {
          showBanner("登入失敗：" + err.message, true);
        }
      });
      return;
    }

    if (!isAdminEmail(user.email)) {
      workspace.classList.add("hidden");
      signoutBtn.classList.remove("hidden");
      authGate.classList.remove("hidden");
      authCard.innerHTML = `
        <h1>帳號未授權</h1>
        <p>目前登入帳號（${user.email}）不在管理員白名單內，請改用授權帳號登入。</p>
      `;
      return;
    }

    signoutBtn.classList.remove("hidden");
    statusBanner.classList.add("hidden");
    await initEditor();
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAdmin);
} else {
  initAdmin();
}
