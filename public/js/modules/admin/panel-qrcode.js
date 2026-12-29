import { DEFAULT_QR_CARD } from "../qr-monkey.js";
import { escapeAttr } from "./constants.js";

export function renderQrCodePanel(state) {
  const q = { ...DEFAULT_QR_CARD, ...(state.qrCard || {}) };
  const cardStyle = q.cardStyle || "brand";

  return `
    <h2>數位名片與專屬 QR Code</h2>
    <p style="margin:0 0 14px; font-size:0.84rem; color:var(--text-secondary);">
      所有設定皆與<strong>首頁 3D 數位名片</strong>及<strong>獨立名片頁（/card）</strong>即時連動；點擊下方 QR 圖示可進入完整造型編輯視窗。
    </p>

    <div class="qr-studio-preview-box">
      <div class="qr-studio-canvas-trigger" id="btn-qr-canvas-trigger" role="button" tabindex="0" title="點擊開啟完整 QR Code 編輯視窗">
        <canvas id="cms-qr-preview" aria-label="點擊開啟完整 QR Code 編輯視窗"></canvas>
        <span class="qr-studio-hover-tip">點擊圖示開啟完整編輯視窗 ↗</span>
      </div>
      <div class="qr-studio-actions">
        <button type="button" id="btn-preview-3d-card" class="btn btn-primary btn-sm">🪪 預覽 3D 雙面名片</button>
        <button type="button" id="btn-open-qr-studio" class="btn btn-secondary btn-sm">✨ 調整 QR 造型</button>
        <button type="button" id="btn-cms-qr-download" class="btn btn-secondary btn-sm">⬇ 下載 PNG</button>
        <button type="button" id="btn-cms-vcf-download" class="btn btn-secondary btn-sm">📥 .vcf 名片</button>
      </div>
    </div>

    <div class="field-group">
      <label>獨立數位名片網址（可分享或寫入 NFC 卡）</label>
      <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
        <input id="cms-card-page-url" type="text" value="https://weihao-wang.web.app/card" readonly style="flex:1; min-width:160px; background:#f8fafc; color:#334155;" />
        <button type="button" id="btn-copy-card-page-url" class="btn btn-secondary btn-sm">📋 複製</button>
        <a href="card.html" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">🪪 開啟 ↗</a>
      </div>
    </div>

    <div class="field-group">
      <label>QR Code 掃描目標網址（URL）</label>
      <input data-path="qrCard.url" value="${escapeAttr(q.url)}" placeholder="https://weihao-wang.web.app/card" />
      <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:6px;">
        <button type="button" class="btn btn-secondary btn-sm" data-set-qr-url="https://weihao-wang.web.app">設為官網 /</button>
        <button type="button" class="btn btn-secondary btn-sm" data-set-qr-url="https://weihao-wang.web.app/card">設為名片頁 /card</button>
      </div>
    </div>

    <div class="field-grid">
      <div class="field-group">
        <label>名片電話（選填，寫入 .vcf）</label>
        <input data-path="qrCard.phone" value="${escapeAttr(q.phone || "")}" placeholder="例：0912-345-678" />
      </div>
      <div class="field-group">
        <label>LINE ID 或加好友連結（選填）</label>
        <input data-path="qrCard.lineId" value="${escapeAttr(q.lineId || "")}" placeholder="例：@yourline 或 https://line.me/..." />
      </div>
    </div>

    <hr style="border:none; border-top:1px solid #e2e8f0; margin:16px 0;" />
    <h3 style="margin:0 0 10px; font-size:0.95rem;">🎨 3D 數位名片外觀與文案（CMS 連動）</h3>

    <div class="field-group">
      <label>名片正面卡面風格</label>
      <select data-path="qrCard.cardStyle">
        <option value="brand" ${cardStyle === "brand" ? "selected" : ""}>深青綠品牌漸層（跟隨網站主色）</option>
        <option value="obsidian" ${cardStyle === "obsidian" ? "selected" : ""}>極致曜石黑金（沉穩商務質感）</option>
        <option value="royal" ${cardStyle === "royal" ? "selected" : ""}>深海星夜藍（科技教育質感）</option>
        <option value="warm" ${cardStyle === "warm" ? "selected" : ""}>溫潤奶茶暖棕（親切簡約質感）</option>
      </select>
    </div>

    <div class="field-group">
      <label>名片左上角身分標籤（留白自動同步首頁）</label>
      <input data-path="qrCard.badgeText" value="${escapeAttr(q.badgeText || "")}" placeholder="${escapeAttr(state.hero?.portraitRole || "跨領域實作 × 自動化")}" />
    </div>

    <div class="field-group">
      <label>名片正面核心標語（留白自動同步首頁）</label>
      <input data-path="qrCard.cardLead" value="${escapeAttr(q.cardLead || "")}" placeholder="${escapeAttr(state.hero?.lead || "把興趣變成專業，用科技把想法落地。")}" />
    </div>

    <div class="field-group">
      <label>名片背面 QR 說明小字（留白使用預設）</label>
      <input data-path="qrCard.backHint" value="${escapeAttr(q.backHint || "")}" placeholder="掃描 QR Code 收藏名片" />
    </div>

    <div class="field-group" style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:10px 12px;">
      <label style="margin-bottom:8px;">顯示與互動開關</label>
      <div style="display:grid; gap:7px; font-size:0.83rem;">
        <label style="display:flex; align-items:center; gap:8px; font-weight:500; cursor:pointer; margin:0;">
          <input type="checkbox" data-path="qrCard.showHeroButton" ${q.showHeroButton !== false ? "checked" : ""} />
          <span>首頁 Hero 顯示「🪪 數位名片」按鈕</span>
        </label>
        <label style="display:flex; align-items:center; gap:8px; font-weight:500; cursor:pointer; margin:0;">
          <input type="checkbox" data-path="qrCard.showProjectsOnCard" ${q.showProjectsOnCard !== false ? "checked" : ""} />
          <span>/card 獨立名片頁顯示「精選線上作品」</span>
        </label>
        <label style="display:flex; align-items:center; gap:8px; font-weight:500; cursor:pointer; margin:0;">
          <input type="checkbox" data-path="qrCard.showSocialsOnCard" ${q.showSocialsOnCard !== false ? "checked" : ""} />
          <span>/card 獨立名片頁顯示「社群與連結」</span>
        </label>
        <label style="display:flex; align-items:center; gap:8px; font-weight:500; cursor:pointer; margin:0;">
          <input type="checkbox" data-path="qrCard.showSpotlightBtn" ${q.showSpotlightBtn !== false ? "checked" : ""} />
          <span>名片下方顯示「🔦 現場亮碼」按鈕</span>
        </label>
        <label style="display:flex; align-items:center; gap:8px; font-weight:500; cursor:pointer; margin:0;">
          <input type="checkbox" data-path="qrCard.defaultFlipBack" ${q.defaultFlipBack === true ? "checked" : ""} />
          <span>開啟名片時預設先顯示背面 QR Code</span>
        </label>
      </div>
    </div>
  `;
}
