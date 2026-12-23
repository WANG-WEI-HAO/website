import { THEME_PRESETS, escapeAttr } from "./constants.js";
import {
  LOADER_STYLE_OPTIONS,
  LOADER_BG_OPTIONS,
  LOADER_DURATION_OPTIONS
} from "../loader.js";

export function renderThemePanel(state) {
  const t = state.theme;
  const ld = t.loader || {};
  const presetBtns = Object.entries(THEME_PRESETS)
    .map(
      ([key, p]) => `
      <button type="button" class="preset-card ${t.preset === key ? "active" : ""}" data-preset="${key}">
        <span class="preset-swatches">
          <span style="background:${p.pageBgColor}"></span>
          <span style="background:${p.primaryColor}"></span>
          <span style="background:${p.accentColor}"></span>
        </span>
        <span>${p.label}</span>
      </button>
    `
    )
    .join("");

  return `
    <h2>外觀與主題樣式</h2>
    <div class="field-group">
      <label>一鍵套用主題配色</label>
      <div class="preset-grid">${presetBtns}</div>
    </div>
    <div class="field-grid">
      <div class="field-group">
        <label>主色調（按鈕與重點標記）</label>
        <input type="color" data-path="theme.primaryColor" value="${escapeAttr(t.primaryColor || "#1f6b63")}" style="height:42px; padding:4px;" />
      </div>
      <div class="field-group">
        <label>強調色（副標與分類標示）</label>
        <input type="color" data-path="theme.accentColor" value="${escapeAttr(t.accentColor || "#c75b39")}" style="height:42px; padding:4px;" />
      </div>
      <div class="field-group">
        <label>頁面背景底色</label>
        <input type="color" data-path="theme.pageBgColor" value="${escapeAttr(t.pageBgColor || "#faf8f4")}" style="height:42px; padding:4px;" />
      </div>
      <div class="field-group">
        <label>柔和區塊底色</label>
        <input type="color" data-path="theme.tintBgColor" value="${escapeAttr(t.tintBgColor || "#eef5f3")}" style="height:42px; padding:4px;" />
      </div>
      <div class="field-group">
        <label>卡片與按鈕圓角風格</label>
        <select data-path="theme.radiusStyle">
          <option value="sharp" ${t.radiusStyle === "sharp" ? "selected" : ""}>俐落微圓角</option>
          <option value="rounded" ${t.radiusStyle === "rounded" || !t.radiusStyle ? "selected" : ""}>溫潤圓角（預設）</option>
          <option value="pill" ${t.radiusStyle === "pill" ? "selected" : ""}>柔和膠囊圓角</option>
        </select>
      </div>
      <div class="field-group">
        <label>教學理念橫幅高度（px）</label>
        <select data-path="theme.bannerHeight">
          <option value="380" ${Number(t.bannerHeight) === 380 ? "selected" : ""}>精巧（380px）</option>
          <option value="440" ${Number(t.bannerHeight) === 440 || !t.bannerHeight ? "selected" : ""}>標準（440px）</option>
          <option value="500" ${Number(t.bannerHeight) === 500 ? "selected" : ""}>大氣（500px）</option>
        </select>
      </div>
      <div class="field-group">
        <label>橫幅右側文字遮罩濃度</label>
        <select data-path="theme.bannerScrim">
          <option value="light" ${t.bannerScrim === "light" ? "selected" : ""}>較透亮</option>
          <option value="medium" ${t.bannerScrim === "medium" || !t.bannerScrim ? "selected" : ""}>適中（預設）</option>
          <option value="dark" ${t.bannerScrim === "dark" ? "selected" : ""}>高對比深色</option>
        </select>
      </div>
    </div>

    <hr style="border:none; border-top:1px solid var(--border-subtle); margin:18px 0;" />
    <div class="repeater-item">
      <div class="repeater-head" style="margin-bottom:8px;">
        <strong>✨ 網站載入動畫（Preloader）設計</strong>
      </div>
      <div class="field-grid">
        <div class="field-group">
          <label>動畫樣式</label>
          <select data-path="theme.loader.style">
            ${LOADER_STYLE_OPTIONS.map(
              (o) => `<option value="${o.value}" ${(ld.style || "orbit") === o.value ? "selected" : ""}>${o.label}</option>`
            ).join("")}
          </select>
        </div>
        <div class="field-group">
          <label>背景配色</label>
          <select data-path="theme.loader.bgMode">
            ${LOADER_BG_OPTIONS.map(
              (o) => `<option value="${o.value}" ${(ld.bgMode || "brand-dark") === o.value ? "selected" : ""}>${o.label}</option>`
            ).join("")}
          </select>
        </div>
        <div class="field-group">
          <label>動畫展示時長</label>
          <select data-path="theme.loader.duration">
            ${LOADER_DURATION_OPTIONS.map(
              (o) => `<option value="${o.value}" ${(ld.duration || "normal") === o.value ? "selected" : ""}>${o.label}</option>`
            ).join("")}
          </select>
        </div>
        <div class="field-group" style="display:flex; align-items:flex-end;">
          <label style="display:flex; align-items:center; gap:8px; cursor:pointer; padding:10px 0;">
            <input type="checkbox" id="loader-show-logo" ${ld.showLogo !== false ? "checked" : ""} />
            <span>中央顯示 Q 版品牌 Logo</span>
          </label>
        </div>
        <div class="field-group">
          <label>主標題文字</label>
          <input type="text" data-path="theme.loader.title" value="${escapeAttr(ld.title || "王煒豪 Wei-Hao Wang")}" placeholder="王煒豪 Wei-Hao Wang" />
        </div>
        <div class="field-group">
          <label>副標 / 載入標語</label>
          <input type="text" data-path="theme.loader.subtitle" value="${escapeAttr(ld.subtitle || "把興趣變成專業 · AI × 資訊科技")}" placeholder="把興趣變成專業 · AI × 資訊科技" />
        </div>
      </div>
      <div style="margin-top:8px; display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
        <button type="button" class="btn btn-primary btn-sm" id="preview-loader-btn">✨ 立即預覽載入動畫</button>
        <span style="font-size:0.78rem; color:var(--text-secondary);">切換樣式或文字後可直接點擊預覽效果</span>
      </div>
    </div>

    <hr style="border:none; border-top:1px solid var(--border-subtle); margin:18px 0;" />
    <div class="repeater-item">
      <div class="repeater-head" style="margin-bottom:8px;">
        <strong>📱 App 圖示與 LINE 分享縮圖（GitHub Actions 自動更新）</strong>
      </div>
      <div style="display:flex; gap:12px; align-items:center;">
        <img src="assets/icon-512.png" alt="PWA Logo" width="56" height="56" style="border-radius:12px; border:1px solid var(--border-subtle); flex-shrink:0;" />
        <div style="font-size:0.82rem; color:var(--text-secondary); line-height:1.5;">
          目前使用 <strong>Q 版橘色 Logo</strong>（<code>assets/icon-512.png</code>）。<br/>
          透過 GitHub Actions 可將新圖片自動裁切為 <code>icon-512 / 192</code>、<code>favicon</code> 與 LINE 縮圖並重新部署（約 30–60 秒生效）。
        </div>
      </div>

      <div class="field-grid" style="margin-top:12px;">
        <div class="field-group">
          <label>快速從媒體庫選擇圖片</label>
          <select id="brand-asset-preset">
            <option value="">— 請選擇或於右側自行貼上網址 —</option>
            ${(state.mediaLibrary?.items || [])
              .map((m) => `<option value="${escapeAttr(m.url || m.fallbackUrl || "")}">${escapeAttr(m.label || m.id)}</option>`)
              .join("")}
          </select>
        </div>
        <div class="field-group">
          <label>更換範圍</label>
          <select id="brand-asset-target">
            <option value="both">App 圖示 + LINE 分享縮圖（全部同步）</option>
            <option value="og_only">僅更換 LINE / 社群分享縮圖</option>
            <option value="pwa_only">僅更換 PWA App 圖示與 Favicon</option>
          </select>
        </div>
      </div>
      <div class="field-group">
        <label>新圖片來源網址（HTTPS、Google Drive 分享連結或 <code>assets/...</code>）</label>
        <input type="text" id="brand-asset-url" placeholder="https://drive.google.com/file/d/... 或 https://..." />
      </div>
      <div class="field-grid">
        <div class="field-group">
          <label>GitHub 倉庫（owner/repo）</label>
          <input type="text" id="gh-dispatch-repo" placeholder="WANG-WEI-HAO/website" />
        </div>
        <div class="field-group">
          <label>GitHub Token（僅存於本機瀏覽器，不上傳雲端）</label>
          <input type="password" id="gh-dispatch-token" placeholder="github_pat_...（需 Actions write 權限）" autocomplete="off" />
        </div>
      </div>
      <div style="margin-top:10px; display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
        <button type="button" class="btn btn-primary btn-sm" id="dispatch-brand-asset-btn">🚀 一鍵更換並自動部署</button>
        <a href="https://poker.line.naver.jp/" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">重整 LINE 分享快取 ↗</a>
        <a id="gh-actions-link" href="https://github.com/WANG-WEI-HAO/website/actions" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">查看部署進度 ↗</a>
      </div>
      <div id="brand-asset-status" style="margin-top:8px; font-size:0.8rem; color:var(--text-secondary);"></div>
    </div>
  `;
}
