import { DEFAULT_QR_CARD } from "../qr-monkey.js";
import { escapeAttr } from "./constants.js";

export function renderQrCodePanel(state) {
  const q = { ...DEFAULT_QR_CARD, ...(state.qrCard || {}) };

  return `
    <h2>數位名片與專屬 QR Code</h2>
    <p style="margin:0 0 14px; font-size:0.84rem; color:var(--text-secondary);">
      點擊下方 QR Code 圖示即可<strong>跳出完整編輯視窗</strong>，自由調整漸層配色、碼點造型、定位眼、中心 Logo 比例，並支援 PNG / SVG / .vcf 匯出。
    </p>

    <div class="qr-studio-preview-box">
      <div class="qr-studio-canvas-trigger" id="btn-qr-canvas-trigger" role="button" tabindex="0" title="點擊開啟完整 QR Code 編輯視窗">
        <canvas id="cms-qr-preview" aria-label="點擊開啟完整 QR Code 編輯視窗"></canvas>
        <span class="qr-studio-hover-tip">點擊圖示開啟完整編輯視窗 ↗</span>
      </div>
      <div class="qr-studio-actions">
        <button type="button" id="btn-open-qr-studio" class="btn btn-primary btn-sm">✨ 開啟完整 QR 編輯視窗</button>
        <button type="button" id="btn-cms-qr-download" class="btn btn-secondary btn-sm">⬇ 下載 PNG</button>
        <button type="button" id="btn-cms-vcf-download" class="btn btn-secondary btn-sm">📥 .vcf 名片</button>
      </div>
    </div>

    <div class="field-group">
      <label>獨立行動名片專屬網址（適合 NFC 感應卡／簡報 QR／LINE 簡介）</label>
      <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
        <input id="cms-card-page-url" type="text" value="https://weihao-wang.web.app/card" readonly style="flex:1; min-width:160px; background:#f8fafc; color:#334155;" />
        <button type="button" id="btn-copy-card-page-url" class="btn btn-secondary btn-sm">📋 複製</button>
        <a href="card.html" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">🪪 預覽 /card ↗</a>
      </div>
    </div>

    <div class="field-group">
      <label>QR Code 掃描目標網址（URL）</label>
      <input data-path="qrCard.url" value="${escapeAttr(q.url)}" placeholder="https://weihao-wang.web.app/card" />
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
  `;
}
