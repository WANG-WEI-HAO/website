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
const workspace = document.getElementById("admin-workspace");
const signoutBtn = document.getElementById("signout-btn");
const exportBtn = document.getElementById("export-json-btn");
const importInput = document.getElementById("import-json-input");

let editorInstance = null;

function showBanner(message, isWarning = false) {
  statusBanner.textContent = message;
  statusBanner.classList.toggle("warning", isWarning);
  statusBanner.classList.remove("hidden");
}

async function initEditor() {
  const { data } = await loadSiteContent();
  workspace.classList.remove("hidden");
  authGate.classList.add("hidden");

  editorInstance = mountAdminEditor(workspace, data, {
    onSave: async (nextData) => saveSiteContent(nextData),
    onReset: () => {
      clearLocalDraft();
      return structuredClone(DEFAULT_SITE_CONTENT);
    }
  });
}

function bindGlobalToolbar() {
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
        showBanner("已匯入 JSON 內容，請記得點擊「儲存並發布變更」。");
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
        "目前為「本機草稿預覽模式」：尚未填入 Firebase Config（public/js/config/firebase-config.js），編輯結果會儲存在瀏覽器本機並立即反映於前台預覽；填入設定後即可啟用 Google 登入與雲端 Firestore 同步。",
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
      authGate.innerHTML = `
        <h1>管理員登入</h1>
        <p>請使用授權的 Google 帳號（1999.wang.weihao@gmail.com）登入後台管理系統。</p>
        <button id="google-signin-btn" type="button" class="btn btn-primary">使用 Google 帳號登入</button>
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
      authGate.innerHTML = `
        <h1>帳號未授權</h1>
        <p>目前登入帳號（${user.email}）不在管理員白名單內，請改用授權帳號登入。</p>
      `;
      return;
    }

    signoutBtn.classList.remove("hidden");
    showBanner(`已登入雲端 CMS：${user.email}（儲存後將即時同步至 Firestore）`);
    await initEditor();
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAdmin);
} else {
  initAdmin();
}
