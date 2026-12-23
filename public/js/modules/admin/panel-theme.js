import { THEME_PRESETS, escapeAttr } from "./constants.js";

export function renderThemePanel(state) {
  const t = state.theme;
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
        <strong>📱 App 圖示與 LINE 分享縮圖狀態</strong>
      </div>
      <div style="display:flex; gap:12px; align-items:center;">
        <img src="assets/icon-512.png" alt="PWA Logo" width="56" height="56" style="border-radius:12px; border:1px solid var(--border-subtle); flex-shrink:0;" />
        <div style="font-size:0.82rem; color:var(--text-secondary); line-height:1.5;">
          目前使用 <strong>Q 版橘色 Logo</strong>（<code>assets/icon-512.png</code>）。<br/>
          因 LINE 預覽與手機桌面圖示為靜態讀取，若要更換圖片需替換專案圖檔；若 LINE 仍顯示舊圖，可點下方重整快取。
        </div>
      </div>
      <div style="margin-top:10px; display:flex; gap:8px; flex-wrap:wrap;">
        <a href="https://poker.line.naver.jp/" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">重整 LINE 分享快取 ↗</a>
      </div>
    </div>
  `;
}
