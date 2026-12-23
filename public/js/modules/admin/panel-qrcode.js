import { DEFAULT_QR_CARD } from "../qr-monkey.js";
import { escapeAttr } from "./constants.js";

export function renderQrCodePanel(state) {
  const q = { ...DEFAULT_QR_CARD, ...(state.qrCard || {}) };

  return `
    <h2>數位名片與 QRCode Monkey 產生器</h2>
    <p style="margin:0 0 14px; font-size:0.84rem; color:var(--text-secondary);">
      訪客點擊首頁大頭貼即可開啟數位名片與此 QR Code。您或交付客戶皆可自由調整顏色、碼點造型、定位眼與中心 Logo，並下載 1000×1000 高解析圖檔。
    </p>

    <div class="qr-studio-preview-box">
      <canvas id="cms-qr-preview" aria-label="QR Code 即時預覽"></canvas>
      <div class="qr-studio-actions">
        <button type="button" id="btn-cms-qr-download" class="btn btn-primary btn-sm">⬇ 下載高解析 PNG</button>
        <button type="button" id="btn-cms-vcf-download" class="btn btn-secondary btn-sm">📥 下載 .vcf 名片</button>
      </div>
    </div>

    <div class="field-group">
      <label>QR Code 掃描目標網址（URL）</label>
      <input data-path="qrCard.url" value="${escapeAttr(q.url)}" placeholder="https://weihao-wang.web.app" />
    </div>

    <div class="field-grid">
      <div class="field-group">
        <label>名片電話（選填，寫入 .vcf）</label>
        <input data-path="qrCard.phone" value="${escapeAttr(q.phone || "")}" placeholder="例：0912-345-678" />
      </div>
      <div class="field-group">
        <label>LINE ID（選填，顯示於名片）</label>
        <input data-path="qrCard.lineId" value="${escapeAttr(q.lineId || "")}" placeholder="例：@yourline" />
      </div>
    </div>

    <hr style="border:none; border-top:1px solid var(--border-subtle); margin:16px 0;" />
    <strong style="display:block; margin-bottom:10px; font-size:0.9rem;">🎨 色彩與漸層（QRCode Monkey 風格）</strong>

    <div class="field-grid">
      <div class="field-group">
        <label>前景色 1（主色）</label>
        <input type="color" data-path="qrCard.fgColor" value="${escapeAttr(q.fgColor)}" style="height:40px; padding:4px;" />
      </div>
      <div class="field-group">
        <label>前景色 2（漸層終點）</label>
        <input type="color" data-path="qrCard.fgColor2" value="${escapeAttr(q.fgColor2)}" style="height:40px; padding:4px;" />
      </div>
      <div class="field-group">
        <label>啟用雙色漸層</label>
        <select data-path="qrCard.useGradient">
          <option value="true" ${q.useGradient !== false ? "selected" : ""}>開啟雙色漸層（推薦）</option>
          <option value="false" ${q.useGradient === false ? "selected" : ""}>關閉（單色）</option>
        </select>
      </div>
      <div class="field-group">
        <label>漸層方向</label>
        <select data-path="qrCard.gradientType">
          <option value="linear" ${q.gradientType !== "radial" ? "selected" : ""}>斜向線性漸層</option>
          <option value="radial" ${q.gradientType === "radial" ? "selected" : ""}>中心放射漸層</option>
        </select>
      </div>
      <div class="field-group">
        <label>背景底色</label>
        <input type="color" data-path="qrCard.bgColor" value="${escapeAttr(q.bgColor)}" style="height:40px; padding:4px;" />
      </div>
      <div class="field-group">
        <label>碼點形狀（Body Shape）</label>
        <select data-path="qrCard.bodyStyle">
          <option value="rounded" ${q.bodyStyle === "rounded" || !q.bodyStyle ? "selected" : ""}>圓角方塊（Rounded）</option>
          <option value="dots" ${q.bodyStyle === "dots" ? "selected" : ""}>圓點陣列（Dots）</option>
          <option value="classy" ${q.bodyStyle === "classy" ? "selected" : ""}>優雅斜角（Classy）</option>
          <option value="square" ${q.bodyStyle === "square" ? "selected" : ""}>經典方塊（Square）</option>
        </select>
      </div>
      <div class="field-group">
        <label>定位眼外框（Eye Frame）</label>
        <select data-path="qrCard.eyeFrameStyle">
          <option value="rounded" ${q.eyeFrameStyle === "rounded" || !q.eyeFrameStyle ? "selected" : ""}>圓角方框</option>
          <option value="circle" ${q.eyeFrameStyle === "circle" ? "selected" : ""}>圓形外框</option>
          <option value="square" ${q.eyeFrameStyle === "square" ? "selected" : ""}>直角方框</option>
        </select>
      </div>
      <div class="field-group">
        <label>定位眼核心（Eye Ball）</label>
        <select data-path="qrCard.eyeBallStyle">
          <option value="circle" ${q.eyeBallStyle === "circle" || !q.eyeBallStyle ? "selected" : ""}>圓點核心</option>
          <option value="diamond" ${q.eyeBallStyle === "diamond" ? "selected" : ""}>菱形核心</option>
          <option value="square" ${q.eyeBallStyle === "square" ? "selected" : ""}>方塊核心</option>
        </select>
      </div>
      <div class="field-group full">
        <label>中心 Logo 圖示（容錯率 H 確保可掃描）</label>
        <select data-path="qrCard.logoMode">
          <option value="brand" ${q.logoMode === "brand" || !q.logoMode ? "selected" : ""}>網站 Q 版 Logo（預設）</option>
          <option value="avatar" ${q.logoMode === "avatar" ? "selected" : ""}>個人大頭貼</option>
          <option value="custom" ${q.logoMode === "custom" ? "selected" : ""}>自訂圖片網址</option>
          <option value="none" ${q.logoMode === "none" ? "selected" : ""}>不放 Logo（純淨 QR）</option>
        </select>
      </div>
      ${
        q.logoMode === "custom"
          ? `<div class="field-group full">
              <label>自訂中心 Logo 圖片路徑或 Google Drive 連結</label>
              <input data-path="qrCard.customLogoUrl" value="${escapeAttr(q.customLogoUrl || "")}" placeholder="https://... 或 assets/icon-192.png" />
            </div>`
          : ""
      }
    </div>
  `;
}
