import {
  DEFAULT_QR_CARD,
  QR_COLOR_PRESETS,
  renderQrMonkeyCanvas,
  buildQrSvgString,
  buildVCardString,
  buildQrContentPayload
} from "../qr-monkey.js";
import { escapeAttr, showToast } from "./constants.js";
import { renderColorPaletteField, bindColorPaletteFields } from "./color-palette.js";

const CONTENT_TYPES = [
  { id: "url", label: "🔗 網址 URL" },
  { id: "text", label: "📝 文字" },
  { id: "email", label: "✉️ Email" },
  { id: "phone", label: "📞 電話" },
  { id: "sms", label: "💬 簡訊" },
  { id: "vcard", label: "🪪 名片 vCard" },
  { id: "wifi", label: "📶 Wi-Fi" }
];

const BODY_SHAPES = [
  {
    id: "square",
    label: "方塊",
    svg: `<svg viewBox="0 0 24 24" width="24" height="24"><rect x="3" y="3" width="8" height="8" fill="currentColor"/><rect x="13" y="3" width="8" height="8" fill="currentColor"/><rect x="3" y="13" width="8" height="8" fill="currentColor"/><rect x="13" y="13" width="8" height="8" fill="currentColor"/></svg>`
  },
  {
    id: "dots",
    label: "圓點",
    svg: `<svg viewBox="0 0 24 24" width="24" height="24"><circle cx="7" cy="7" r="4" fill="currentColor"/><circle cx="17" cy="7" r="4" fill="currentColor"/><circle cx="7" cy="17" r="4" fill="currentColor"/><circle cx="17" cy="17" r="4" fill="currentColor"/></svg>`
  },
  {
    id: "rounded",
    label: "圓角",
    svg: `<svg viewBox="0 0 24 24" width="24" height="24"><rect x="3" y="3" width="8" height="8" rx="2.5" fill="currentColor"/><rect x="13" y="3" width="8" height="8" rx="2.5" fill="currentColor"/><rect x="3" y="13" width="8" height="8" rx="2.5" fill="currentColor"/><rect x="13" y="13" width="8" height="8" rx="2.5" fill="currentColor"/></svg>`
  },
  {
    id: "extra-rounded",
    label: "流暢",
    svg: `<svg viewBox="0 0 24 24" width="24" height="24"><path d="M7 3h10a4 4 0 0 1 4 4v4H13v10H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z" fill="currentColor"/></svg>`
  },
  {
    id: "classy",
    label: "斜角",
    svg: `<svg viewBox="0 0 24 24" width="24" height="24"><path d="M8 3h13v13a5 5 0 0 1-5 5H3V8a5 5 0 0 1 5-5z" fill="currentColor"/></svg>`
  }
];

const EYE_FRAME_SHAPES = [
  {
    id: "square",
    label: "直角",
    svg: `<svg viewBox="0 0 24 24" width="24" height="24"><rect x="3" y="3" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3"/></svg>`
  },
  {
    id: "rounded",
    label: "圓角",
    svg: `<svg viewBox="0 0 24 24" width="24" height="24"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="3"/></svg>`
  },
  {
    id: "circle",
    label: "圓形",
    svg: `<svg viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="3"/></svg>`
  },
  {
    id: "leaf",
    label: "葉片",
    svg: `<svg viewBox="0 0 24 24" width="24" height="24"><path d="M9 3h12v12a6 6 0 0 1-6 6H3V9a6 6 0 0 1 6-6z" fill="none" stroke="currentColor" stroke-width="3"/></svg>`
  }
];

const EYE_BALL_SHAPES = [
  {
    id: "square",
    label: "方塊",
    svg: `<svg viewBox="0 0 24 24" width="24" height="24"><rect x="6" y="6" width="12" height="12" fill="currentColor"/></svg>`
  },
  {
    id: "rounded",
    label: "圓角",
    svg: `<svg viewBox="0 0 24 24" width="24" height="24"><rect x="6" y="6" width="12" height="12" rx="3.5" fill="currentColor"/></svg>`
  },
  {
    id: "circle",
    label: "圓點",
    svg: `<svg viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="6" fill="currentColor"/></svg>`
  },
  {
    id: "diamond",
    label: "菱形",
    svg: `<svg viewBox="0 0 24 24" width="24" height="24"><polygon points="12,4 20,12 12,20 4,12" fill="currentColor"/></svg>`
  }
];

function fileToResizedDataUrl(file, maxSide = 256) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        const c = document.createElement("canvas");
        c.width = maxSide;
        c.height = maxSide;
        const ctx = c.getContext("2d");
        ctx.drawImage(img, sx, sy, side, side, 0, 0, maxSide, maxSide);
        resolve(c.toDataURL("image/png"));
      };
      img.onerror = () => reject(new Error("無法讀取圖片"));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error("讀取檔案失敗"));
    reader.readAsDataURL(file);
  });
}

export function openQrStudioModal({ state, pushSnapshot, markDirty, onCloseRefresh }) {
  state.qrCard = { ...DEFAULT_QR_CARD, ...(state.qrCard || {}) };
  const q = state.qrCard;
  let exportSize = 1000;

  let overlay = document.getElementById("qr-studio-modal");
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = "qr-studio-modal";
    overlay.className = "ed-modal-overlay hidden";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "專屬 QR Code 完整編輯器");
    document.body.appendChild(overlay);
  }

  const presetsHtml = QR_COLOR_PRESETS.map(
    (p, idx) => `
      <button type="button" class="qrm-preset-btn" data-qrm-preset="${idx}" title="${escapeAttr(p.label)}">
        <span class="qrm-swatch" style="background:linear-gradient(135deg, ${p.fgColor}, ${p.fgColor2});"></span>
        <span>${escapeAttr(p.label)}</span>
      </button>
    `
  ).join("");

  const renderShapeButtons = (list, activeId, attrName) =>
    list
      .map(
        (item) => `
        <button type="button" class="qrm-shape-btn ${activeId === item.id ? "active" : ""}" ${attrName}="${item.id}" title="${escapeAttr(item.label)}">
          ${item.svg}
          <span>${escapeAttr(item.label)}</span>
        </button>
      `
      )
      .join("");

  const activeType = q.contentType || "url";
  const typeTabsHtml = CONTENT_TYPES.map(
    (t) => `<button type="button" class="qrm-type-tab ${activeType === t.id ? "active" : ""}" data-qrm-type="${t.id}">${t.label}</button>`
  ).join("");

  overlay.innerHTML = `
    <div class="qrm-modal">
      <div class="ed-modal-head">
        <h3>專屬 QR Code 完整編輯器</h3>
        <button type="button" id="qrm-close-x" class="ed-modal-close" aria-label="關閉">×</button>
      </div>

      <div class="qrm-body">
        <div class="qrm-stage">
          <canvas id="qrm-canvas" aria-label="QR Code 即時預覽"></canvas>
          <div class="qrm-quality-wrap">
            <label for="qrm-export-size">輸出解析度：<strong id="qrm-size-label">1000 × 1000 px</strong></label>
            <input type="range" id="qrm-export-size" min="500" max="2000" step="250" value="1000" />
          </div>
          <div class="qrm-export-row">
            <button type="button" id="qrm-dl-png" class="btn btn-primary btn-sm">⬇ 下載 PNG</button>
            <button type="button" id="qrm-dl-svg" class="btn btn-secondary btn-sm">⬇ 下載 SVG</button>
            <button type="button" id="qrm-copy-png" class="btn btn-secondary btn-sm">📋 複製圖片</button>
            <button type="button" id="qrm-dl-vcf" class="btn btn-secondary btn-sm">📥 .vcf 名片</button>
          </div>
          <div class="qrm-presets-wrap">
            <span class="qrm-sub-label">快速配色主題</span>
            <div class="qrm-presets">${presetsHtml}</div>
          </div>
        </div>

        <div class="qrm-controls">
          <details class="qrm-accordion" open>
            <summary><span>🔗</span> 1. 選擇內容類型與資訊</summary>
            <div class="qrm-acc-body">
              <div class="qrm-type-tabs" role="tablist">${typeTabsHtml}</div>

              <div class="qrm-type-pane ${activeType === "url" ? "" : "hidden"}" data-qrm-pane="url">
                <div class="field-group" style="margin-bottom:8px;">
                  <label>目標網址（URL）</label>
                  <input id="qrm-url" value="${escapeAttr(q.url)}" placeholder="https://weihao-wang.web.app" />
                </div>
                <div class="qrm-quick-fills">
                  <button type="button" class="btn btn-secondary btn-sm" data-qrm-fill="home">帶入官網首頁</button>
                  <button type="button" class="btn btn-secondary btn-sm" data-qrm-fill="mail">帶入聯絡信箱</button>
                </div>
              </div>

              <div class="qrm-type-pane ${activeType === "text" ? "" : "hidden"}" data-qrm-pane="text">
                <div class="field-group" style="margin-bottom:0;">
                  <label>純文字內容</label>
                  <textarea id="qrm-text-content" rows="3" placeholder="輸入任何想讓對方掃描讀取的文字或活動資訊">${escapeAttr(q.textContent || "")}</textarea>
                </div>
              </div>

              <div class="qrm-type-pane ${activeType === "email" ? "" : "hidden"}" data-qrm-pane="email">
                <div class="field-grid">
                  <div class="field-group">
                    <label>收件人信箱</label>
                    <input id="qrm-email-to" value="${escapeAttr(q.emailTo || state.contact?.email || "")}" placeholder="1999wangweihao@gmail.com" />
                  </div>
                  <div class="field-group">
                    <label>郵件主旨</label>
                    <input id="qrm-email-sub" value="${escapeAttr(q.emailSubject || "")}" placeholder="合作洽詢" />
                  </div>
                  <div class="field-group full" style="margin-bottom:0;">
                    <label>預設內文</label>
                    <input id="qrm-email-body" value="${escapeAttr(q.emailBody || "")}" placeholder="您好，我想詢問..." />
                  </div>
                </div>
              </div>

              <div class="qrm-type-pane ${activeType === "phone" ? "" : "hidden"}" data-qrm-pane="phone">
                <div class="field-group" style="margin-bottom:0;">
                  <label>撥號電話號碼</label>
                  <input id="qrm-phone-only" value="${escapeAttr(q.phone || "")}" placeholder="0912-345-678" />
                </div>
              </div>

              <div class="qrm-type-pane ${activeType === "sms" ? "" : "hidden"}" data-qrm-pane="sms">
                <div class="field-grid">
                  <div class="field-group">
                    <label>簡訊接收號碼</label>
                    <input id="qrm-sms-phone" value="${escapeAttr(q.smsPhone || q.phone || "")}" placeholder="0912-345-678" />
                  </div>
                  <div class="field-group">
                    <label>預設簡訊內容</label>
                    <input id="qrm-sms-body" value="${escapeAttr(q.smsBody || "")}" placeholder="您好，我是..." />
                  </div>
                </div>
              </div>

              <div class="qrm-type-pane ${activeType === "vcard" ? "" : "hidden"}" data-qrm-pane="vcard">
                <p style="font-size:0.78rem; color:#64748b; margin:0 0 8px;">掃描後可直接將您的姓名、職稱、信箱與電話加入手機通訊錄。</p>
              </div>

              <div class="qrm-type-pane ${activeType === "wifi" ? "" : "hidden"}" data-qrm-pane="wifi">
                <div class="field-grid">
                  <div class="field-group">
                    <label>Wi-Fi 名稱（SSID）</label>
                    <input id="qrm-wifi-ssid" value="${escapeAttr(q.wifiSsid || "")}" placeholder="Classroom-5G" />
                  </div>
                  <div class="field-group">
                    <label>Wi-Fi 密碼</label>
                    <input id="qrm-wifi-pass" value="${escapeAttr(q.wifiPass || "")}" placeholder="請輸入密碼" />
                  </div>
                  <div class="field-group">
                    <label>加密類型</label>
                    <select id="qrm-wifi-auth">
                      <option value="WPA" ${(q.wifiAuth || "WPA") === "WPA" ? "selected" : ""}>WPA / WPA2 / WPA3</option>
                      <option value="WEP" ${q.wifiAuth === "WEP" ? "selected" : ""}>WEP</option>
                      <option value="nopass" ${q.wifiAuth === "nopass" ? "selected" : ""}>無密碼</option>
                    </select>
                  </div>
                  <div class="field-group" style="display:flex; align-items:flex-end;">
                    <label style="display:flex; align-items:center; gap:6px; cursor:pointer; padding:8px 0;">
                      <input type="checkbox" id="qrm-wifi-hidden" ${q.wifiHidden ? "checked" : ""} />
                      <span>隱藏網路（Hidden）</span>
                    </label>
                  </div>
                </div>
              </div>

              <div class="field-grid" style="margin-top:10px; border-top:1px dashed #e2e8f0; padding-top:10px;">
                <div class="field-group">
                  <label>名片電話（同步寫入 .vcf）</label>
                  <input id="qrm-phone" value="${escapeAttr(q.phone || "")}" placeholder="0912-345-678" />
                </div>
                <div class="field-group">
                  <label>LINE ID（顯示於數位名片）</label>
                  <input id="qrm-line" value="${escapeAttr(q.lineId || "")}" placeholder="@yourline" />
                </div>
              </div>
            </div>
          </details>

          <details class="qrm-accordion" open>
            <summary><span>🎨</span> 2. 設定色彩與漸層</summary>
            <div class="qrm-acc-body">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; flex-wrap:wrap; gap:8px;">
                <label style="display:inline-flex; align-items:center; gap:6px; font-size:0.82rem; font-weight:600; cursor:pointer;">
                  <input type="checkbox" id="qrm-custom-eye-color" ${q.customEyeColor ? "checked" : ""} />
                  <span>自訂定位眼獨立配色</span>
                </label>
                <button type="button" id="qrm-swap-colors" class="btn btn-secondary btn-sm">⇄ 互換雙色</button>
              </div>
              <div class="field-grid">
                ${renderColorPaletteField({ id: "qrm-fg1", label: "前景色 1", value: q.fgColor })}
                ${renderColorPaletteField({ id: "qrm-fg2", label: "前景色 2（漸層）", value: q.fgColor2 })}
                <div class="field-group">
                  <label>色彩模式</label>
                  <select id="qrm-gradient">
                    <option value="true" ${q.useGradient !== false ? "selected" : ""}>雙色漸層</option>
                    <option value="false" ${q.useGradient === false ? "selected" : ""}>單色</option>
                  </select>
                </div>
                <div class="field-group">
                  <label>漸層方向</label>
                  <select id="qrm-grad-type">
                    <option value="linear" ${q.gradientType !== "radial" ? "selected" : ""}>斜向線性漸層</option>
                    <option value="radial" ${q.gradientType === "radial" ? "selected" : ""}>中心放射漸層</option>
                  </select>
                </div>
                ${renderColorPaletteField({ id: "qrm-bg", label: "背景底色", value: q.bgColor })}
              </div>
              <div class="field-grid ${q.customEyeColor ? "" : "hidden"}" id="qrm-eye-colors-wrap" style="margin-top:8px;">
                ${renderColorPaletteField({ id: "qrm-eye-frame-color", label: "定位眼外框色", value: q.eyeFrameColor || q.fgColor })}
                ${renderColorPaletteField({ id: "qrm-eye-ball-color", label: "定位眼核心色", value: q.eyeBallColor || q.fgColor2 })}
              </div>
            </div>
          </details>

          <details class="qrm-accordion" open>
            <summary><span>🖼️</span> 3. 加入中心 Logo</summary>
            <div class="qrm-acc-body">
              <div class="field-grid">
                <div class="field-group">
                  <label>Logo 來源</label>
                  <select id="qrm-logo-mode">
                    <option value="brand" ${q.logoMode === "brand" ? "selected" : ""}>網站 Q 版 Logo</option>
                    <option value="avatar" ${q.logoMode === "avatar" ? "selected" : ""}>個人大頭貼</option>
                    <option value="custom" ${q.logoMode === "custom" ? "selected" : ""}>自訂圖片／本機上傳</option>
                    <option value="none" ${q.logoMode === "none" ? "selected" : ""}>不放 Logo</option>
                  </select>
                </div>
                <div class="field-group">
                  <label>Logo 留白背景</label>
                  <select id="qrm-logo-pad">
                    <option value="true" ${q.logoPadding !== false ? "selected" : ""}>保留白邊（更易掃描）</option>
                    <option value="false" ${q.logoPadding === false ? "selected" : ""}>無白邊</option>
                  </select>
                </div>
                <div class="field-group">
                  <label>Logo 外框形狀</label>
                  <select id="qrm-logo-shape">
                    <option value="rounded" ${q.logoShape !== "circle" ? "selected" : ""}>圓角方形</option>
                    <option value="circle" ${q.logoShape === "circle" ? "selected" : ""}>正圓形</option>
                  </select>
                </div>
                <div class="field-group">
                  <label>本機上傳 Logo 圖片</label>
                  <input type="file" id="qrm-logo-upload" accept="image/*" style="padding:5px;" />
                </div>
                <div class="field-group full">
                  <label>Logo 比例大小：<span id="qrm-scale-label">${Math.round((Number(q.logoScale) || 0.21) * 100)}%</span></label>
                  <input type="range" id="qrm-logo-scale" min="14" max="26" value="${Math.round((Number(q.logoScale) || 0.21) * 100)}" />
                </div>
                <div class="field-group full ${q.logoMode === "custom" ? "" : "hidden"}" id="qrm-custom-logo-wrap">
                  <label>自訂中心 Logo 網址（或由上方本機上傳自動填入）</label>
                  <input id="qrm-custom-logo" value="${escapeAttr(q.customLogoUrl || "")}" placeholder="https://... 或 assets/icon-192.png" />
                </div>
              </div>
            </div>
          </details>

          <details class="qrm-accordion" open>
            <summary><span>✨</span> 4. 自訂碼點與定位眼造型</summary>
            <div class="qrm-acc-body">
              <div class="field-group">
                <label>碼點形狀（Body Shape）</label>
                <div class="qrm-shape-grid">${renderShapeButtons(BODY_SHAPES, q.bodyStyle || "rounded", "data-qrm-body")}</div>
              </div>
              <div class="field-group">
                <label>定位眼外框（Eye Frame Shape）</label>
                <div class="qrm-shape-grid">${renderShapeButtons(EYE_FRAME_SHAPES, q.eyeFrameStyle || "rounded", "data-qrm-eyeframe")}</div>
              </div>
              <div class="field-group">
                <label>定位眼核心（Eye Ball Shape）</label>
                <div class="qrm-shape-grid">${renderShapeButtons(EYE_BALL_SHAPES, q.eyeBallStyle || "circle", "data-qrm-eyeball")}</div>
              </div>
              <div class="field-group" style="margin-bottom:0;">
                <label>容錯率（Error Correction）</label>
                <select id="qrm-ec">
                  <option value="H" ${(q.ecLevel || "H") === "H" ? "selected" : ""}>H（30% 最高・放 Logo 推薦）</option>
                  <option value="Q" ${q.ecLevel === "Q" ? "selected" : ""}>Q（25% 較高）</option>
                  <option value="M" ${q.ecLevel === "M" ? "selected" : ""}>M（15% 標準）</option>
                  <option value="L" ${q.ecLevel === "L" ? "selected" : ""}>L（7% 高密度）</option>
                </select>
              </div>
            </div>
          </details>
        </div>
      </div>

      <div class="qrm-footer">
        <span style="font-size:0.8rem; color:#64748b;">修改已即時同步至草稿，按右上角「發佈 / 同步」即可上線至前台數位名片。</span>
        <button type="button" id="qrm-done-btn" class="btn btn-primary btn-sm">套用並關閉</button>
      </div>
    </div>
  `;

  overlay.classList.remove("hidden");

  const canvas = overlay.querySelector("#qrm-canvas");
  const refresh = () => {
    renderQrMonkeyCanvas(canvas, { ...state.qrCard, size: 600 }, state);
    onCloseRefresh?.();
  };
  refresh();

  const close = () => {
    overlay.classList.add("hidden");
    onCloseRefresh?.();
  };

  overlay.querySelector("#qrm-close-x")?.addEventListener("click", close);
  overlay.querySelector("#qrm-done-btn")?.addEventListener("click", () => {
    close();
    showToast("已套用專屬 QR Code 設定");
  });
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) close();
  });

  const onEsc = (e) => {
    if (e.key === "Escape" && !overlay.classList.contains("hidden")) {
      close();
      document.removeEventListener("keydown", onEsc);
    }
  };
  document.addEventListener("keydown", onEsc);

  overlay.querySelectorAll("[data-qrm-type]").forEach((tab) => {
    tab.addEventListener("click", () => {
      const nextType = tab.getAttribute("data-qrm-type");
      pushSnapshot();
      state.qrCard.contentType = nextType;
      overlay.querySelectorAll("[data-qrm-type]").forEach((t) => t.classList.toggle("active", t === tab));
      overlay.querySelectorAll("[data-qrm-pane]").forEach((pane) => {
        pane.classList.toggle("hidden", pane.getAttribute("data-qrm-pane") !== nextType);
      });
      markDirty();
      refresh();
    });
  });

  const bindVal = (sel, key, transform = (v) => v) => {
    const el = overlay.querySelector(sel);
    if (!el) return;
    const ev = el.tagName === "SELECT" || el.type === "checkbox" ? "change" : "input";
    el.addEventListener(ev, () => {
      pushSnapshot(true);
      state.qrCard[key] = el.type === "checkbox" ? el.checked : transform(el.value);
      markDirty();
      refresh();
    });
  };

  bindVal("#qrm-url", "url");
  bindVal("#qrm-text-content", "textContent");
  bindVal("#qrm-email-to", "emailTo");
  bindVal("#qrm-email-sub", "emailSubject");
  bindVal("#qrm-email-body", "emailBody");
  bindVal("#qrm-phone-only", "phone");
  bindVal("#qrm-sms-phone", "smsPhone");
  bindVal("#qrm-sms-body", "smsBody");
  bindVal("#qrm-wifi-ssid", "wifiSsid");
  bindVal("#qrm-wifi-pass", "wifiPass");
  bindVal("#qrm-wifi-auth", "wifiAuth");
  bindVal("#qrm-wifi-hidden", "wifiHidden");
  bindVal("#qrm-phone", "phone");
  bindVal("#qrm-line", "lineId");
  bindVal("#qrm-fg1", "fgColor");
  bindVal("#qrm-fg2", "fgColor2");
  bindVal("#qrm-gradient", "useGradient", (v) => v === "true");
  bindVal("#qrm-grad-type", "gradientType");
  bindVal("#qrm-bg", "bgColor");
  bindVal("#qrm-eye-frame-color", "eyeFrameColor");
  bindVal("#qrm-eye-ball-color", "eyeBallColor");
  bindVal("#qrm-ec", "ecLevel");
  bindVal("#qrm-logo-pad", "logoPadding", (v) => v === "true");
  bindVal("#qrm-logo-shape", "logoShape");
  bindVal("#qrm-custom-logo", "customLogoUrl");

  const customEyeCheck = overlay.querySelector("#qrm-custom-eye-color");
  const eyeColorsWrap = overlay.querySelector("#qrm-eye-colors-wrap");
  if (customEyeCheck) {
    customEyeCheck.addEventListener("change", () => {
      pushSnapshot();
      state.qrCard.customEyeColor = customEyeCheck.checked;
      eyeColorsWrap?.classList.toggle("hidden", !customEyeCheck.checked);
      markDirty();
      refresh();
    });
  }

  const bindShapeGroup = (attrName, stateKey) => {
    const btns = overlay.querySelectorAll(`[${attrName}]`);
    btns.forEach((btn) => {
      btn.addEventListener("click", () => {
        pushSnapshot();
        state.qrCard[stateKey] = btn.getAttribute(attrName);
        btns.forEach((b) => b.classList.toggle("active", b === btn));
        markDirty();
        refresh();
      });
    });
  };
  bindShapeGroup("data-qrm-body", "bodyStyle");
  bindShapeGroup("data-qrm-eyeframe", "eyeFrameStyle");
  bindShapeGroup("data-qrm-eyeball", "eyeBallStyle");

  const logoModeEl = overlay.querySelector("#qrm-logo-mode");
  const customLogoWrap = overlay.querySelector("#qrm-custom-logo-wrap");
  if (logoModeEl) {
    logoModeEl.addEventListener("change", () => {
      pushSnapshot();
      state.qrCard.logoMode = logoModeEl.value;
      customLogoWrap?.classList.toggle("hidden", logoModeEl.value !== "custom");
      markDirty();
      refresh();
    });
  }

  const logoUploadEl = overlay.querySelector("#qrm-logo-upload");
  if (logoUploadEl) {
    logoUploadEl.addEventListener("change", async () => {
      const file = logoUploadEl.files?.[0];
      if (!file) return;
      try {
        const dataUrl = await fileToResizedDataUrl(file, 256);
        pushSnapshot();
        state.qrCard.logoMode = "custom";
        state.qrCard.customLogoUrl = dataUrl;
        if (logoModeEl) logoModeEl.value = "custom";
        customLogoWrap?.classList.remove("hidden");
        const customInput = overlay.querySelector("#qrm-custom-logo");
        if (customInput) customInput.value = dataUrl;
        markDirty();
        refresh();
        showToast("已載入本機 Logo 圖片");
      } catch (err) {
        showToast("圖片處理失敗：" + err.message);
      }
    });
  }

  const scaleEl = overlay.querySelector("#qrm-logo-scale");
  const scaleLabel = overlay.querySelector("#qrm-scale-label");
  if (scaleEl) {
    scaleEl.addEventListener("input", () => {
      pushSnapshot(true);
      const pct = Number(scaleEl.value) || 21;
      state.qrCard.logoScale = pct / 100;
      if (scaleLabel) scaleLabel.textContent = `${pct}%`;
      markDirty();
      refresh();
    });
  }

  const sizeEl = overlay.querySelector("#qrm-export-size");
  const sizeLabel = overlay.querySelector("#qrm-size-label");
  if (sizeEl) {
    sizeEl.addEventListener("input", () => {
      exportSize = Number(sizeEl.value) || 1000;
      if (sizeLabel) sizeLabel.textContent = `${exportSize} × ${exportSize} px`;
    });
  }

  const syncColorField = (id, hex) => {
    const wrap = overlay.querySelector(`[data-cp-root="${id}"]`);
    if (!wrap || !hex) return;
    const norm = hex.toLowerCase();
    const nativeEl = wrap.querySelector(".cp-native");
    const hexEl = wrap.querySelector(".cp-hex");
    if (nativeEl) nativeEl.value = norm;
    if (hexEl) hexEl.value = norm.toUpperCase();
    wrap.querySelectorAll("[data-cp-pick]").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-cp-pick").toLowerCase() === norm);
    });
  };

  const colorKeyMap = {
    "qrm-fg1": "fgColor",
    "qrm-fg2": "fgColor2",
    "qrm-bg": "bgColor",
    "qrm-eye-frame-color": "eyeFrameColor",
    "qrm-eye-ball-color": "eyeBallColor"
  };

  bindColorPaletteFields(overlay, (id, hex) => {
    const key = colorKeyMap[id];
    if (!key) return;
    pushSnapshot(true);
    state.qrCard[key] = hex;
    markDirty();
    refresh();
  });

  overlay.querySelector("#qrm-swap-colors")?.addEventListener("click", () => {
    pushSnapshot();
    const tmp = state.qrCard.fgColor;
    state.qrCard.fgColor = state.qrCard.fgColor2;
    state.qrCard.fgColor2 = tmp;
    syncColorField("qrm-fg1", state.qrCard.fgColor);
    syncColorField("qrm-fg2", state.qrCard.fgColor2);
    markDirty();
    refresh();
  });

  overlay.querySelectorAll("[data-qrm-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const preset = QR_COLOR_PRESETS[Number(btn.getAttribute("data-qrm-preset"))];
      if (!preset) return;
      pushSnapshot();
      state.qrCard.fgColor = preset.fgColor;
      state.qrCard.fgColor2 = preset.fgColor2;
      state.qrCard.bgColor = preset.bgColor;
      state.qrCard.useGradient = preset.useGradient;
      state.qrCard.customEyeColor = Boolean(preset.customEyeColor);
      if (preset.eyeFrameColor) state.qrCard.eyeFrameColor = preset.eyeFrameColor;
      if (preset.eyeBallColor) state.qrCard.eyeBallColor = preset.eyeBallColor;

      syncColorField("qrm-fg1", preset.fgColor);
      syncColorField("qrm-fg2", preset.fgColor2);
      syncColorField("qrm-bg", preset.bgColor);
      const grad = overlay.querySelector("#qrm-gradient");
      const eyeChk = overlay.querySelector("#qrm-custom-eye-color");
      if (grad) grad.value = String(preset.useGradient);
      if (eyeChk) eyeChk.checked = Boolean(preset.customEyeColor);
      eyeColorsWrap?.classList.toggle("hidden", !preset.customEyeColor);
      if (preset.eyeFrameColor) syncColorField("qrm-eye-frame-color", preset.eyeFrameColor);
      if (preset.eyeBallColor) syncColorField("qrm-eye-ball-color", preset.eyeBallColor);
      markDirty();
      refresh();
    });
  });

  overlay.querySelectorAll("[data-qrm-fill]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.getAttribute("data-qrm-fill");
      const urlEl = overlay.querySelector("#qrm-url");
      if (!urlEl) return;
      pushSnapshot();
      if (mode === "home") urlEl.value = "https://weihao-wang.web.app";
      else if (mode === "mail") urlEl.value = `mailto:${state.contact?.email || "1999wangweihao@gmail.com"}`;
      state.qrCard.url = urlEl.value;
      markDirty();
      refresh();
    });
  });

  overlay.querySelector("#qrm-dl-png")?.addEventListener("click", async () => {
    const hiCanvas = document.createElement("canvas");
    await renderQrMonkeyCanvas(hiCanvas, { ...state.qrCard, size: exportSize }, state);
    const a = document.createElement("a");
    a.href = hiCanvas.toDataURL("image/png");
    a.download = `digital-card-qrcode-${exportSize}px.png`;
    a.click();
    showToast(`已下載 PNG（${exportSize}×${exportSize}）`);
  });

  overlay.querySelector("#qrm-copy-png")?.addEventListener("click", async () => {
    try {
      const hiCanvas = document.createElement("canvas");
      await renderQrMonkeyCanvas(hiCanvas, { ...state.qrCard, size: exportSize }, state);
      const blob = await new Promise((resolve) => hiCanvas.toBlob(resolve, "image/png"));
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      showToast("已複製高解析度 QR Code 圖片");
    } catch {
      const payload = buildQrContentPayload(state.qrCard, state);
      await navigator.clipboard.writeText(payload).catch(() => {});
      showToast("瀏覽器不支援直接複製圖片，已改複製 QR 內容文字");
    }
  });

  overlay.querySelector("#qrm-dl-svg")?.addEventListener("click", () => {
    const svg = buildQrSvgString(state.qrCard, state);
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "digital-card-qrcode.svg";
    a.click();
    URL.revokeObjectURL(url);
    showToast("已下載向量 SVG 檔案");
  });

  overlay.querySelector("#qrm-dl-vcf")?.addEventListener("click", () => {
    const vcf = buildVCardString(state);
    const blob = new Blob([vcf], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "digital-card.vcf";
    a.click();
    URL.revokeObjectURL(url);
    showToast("已下載電子名片（digital-card.vcf）");
  });
}
