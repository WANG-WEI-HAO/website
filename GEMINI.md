# 王煒豪老師個人網站（GEMINI.md 專案規範）

## 品牌與部署設定
- **對外名稱**：王煒豪 Wei-Hao Wang（王煒豪老師｜AI 自動化與資訊科技教師）
- **目標網址**：`https://weihao-wang.web.app`（Firebase Hosting 專案 `weihao-wang`，根目錄為 `public/`）
- **對外聯絡信箱**：`1999wangweihao@gmail.com`
  - 說明：刻意省略點號，Gmail 系統會自動忽略點號，寄往 `1999wangweihao@gmail.com` 的信件皆會正常進入 `1999.wang.weihao@gmail.com` 收件匣。
- **GitHub**：`https://github.com/WANG-WEI-HAO`

## 文案與內容規則
- **語氣**：採教育工作者語言，溫暖、有說服力且好懂，避免艱澀工程或統計學術術語（例如不寫 CDM、Q 矩陣、IRT、ENA 等艱澀詞彙）。
- **核心主軸**：「把興趣變成專業，用科技點燃學習熱情」——結合影像拍攝與 Adobe Premiere 剪輯接案、咖啡魔術社到國小教學、AI × 自動化開發與 108 課綱遊戲化教學。
- **排除項目（請勿新增至公開頁面）**：
  - 英文證照（PVQC、商業教育英語檢定等）
  - TQC 等過於基礎的辦公軟體證照
  - NTCU × NVIDIA 教育 AI 產學研究 / NeMo Automodel 相關內容
  - 《Python 電子帳本》、《校園駭客攻防戰：零信任特務行動》、《電商平台的幽靈刷單集團》等特定教案名稱

## 網站模組化 CMS 與 PWA 架構
- **CMS 設計參照基準**：後續更新本專案 CMS（`admin.html`、`admin.js`、`admin-editor.js`、`admin.css`）時，須參照 **GitHub `WANG-WEI-HAO/fycd-tc-cms`（與對應前台 `WANG-WEI-HAO/fycd-tc-live`）**；若該私人倉庫尚未授予整合讀取權限，則以目前台中道場 CMS 線上架構 `https://fycd-tc-cms.web.app/` 保持操作與視覺一致性。
- **前台與後台入口**：
  - `public/index.html`：對外公開網站（由 `public/js/app.js` 依模組渲染各區塊）
  - `public/admin.html`：CMS 內容管理後台（由 `public/js/admin.js` 與 `public/js/modules/admin-editor.js` 驅動）
- **PWA 支援**：
  - `public/manifest.json`、`public/sw.js`、`public/js/services/pwa-service.js` 與 `public/assets/icon-192.png` / `icon-512.png`
- **資料與雲端同步**：
  - `public/js/config/firebase-config.js`：Firebase Web App 設定與管理員信箱白名單（未填入前自動使用本機草稿與 `default-content.js` 降級運作）
  - `public/js/data/default-content.js`：預設內容與初始種子資料
  - `public/js/services/firebase-service.js`：封裝 Firebase Auth（Google 登入）與 Firestore（`siteContent/main`）讀寫
  - `firestore.rules`：公開讀取、僅管理員白名單可寫入之安全規則
- **版面模組**：`public/js/modules/` 下的 `render-hero.js`、`render-about.js`、`render-expertise.js`、`render-projects.js`、`render-credentials.js`、`render-contact.js`
- **樣式模組**：`public/css/base.css`、`public/css/public.css`、`public/css/admin.css`
- **靜態資源**：`public/assets/avatar.jpg`、`public/assets/story-banner.jpg`、`public/assets/icon-192.png`、`public/assets/icon-512.png`
- 需維持完整 Open Graph（OG Meta）預覽標籤，確保於 LINE 與社群分享時正確顯示 `https://wangweihao.web.app` 預覽卡片。

## 版本號與 PWA 自動更新規範
- 版本號統一採用 `v0.0.0` 格式（目前為 `v1.0.0`），需同步維護於 `public/js/config/version.js`（`APP_VERSION`）與 `public/sw.js`（`APP_VERSION`）。
- Service Worker 啟用 `skipWaiting()` + `clients.claim()`，搭配 `public/js/services/pwa-service.js` 監聽 `controllerchange` 自動重新整理頁面，確保有新版本時訪客端直接更新。

## 商業模式與後續演進備忘
- **目前階段（接案交付版）**：將本專案作為可複製的模組化 CMS + PWA 標準底座，接案時直接複製專案、替換 `default-content.js`、`firebase-config.js`、`index.html` / `manifest.json` 與 `public/assets/`，部署至客戶專屬的 Firebase 專案與網址。
- **未來預留方向（平台版／暫不實作）**：若未來要升級為自助註冊開站 SaaS 平台，再將 Firestore 由單一 `siteContent/main` 改為多租戶 `sites/{siteSlug}`（綁定 `ownerUid`）、搭配 Hosting `rewrites`（`/u/{slug}` 或子網域）及 Firebase Storage 圖片上傳。
