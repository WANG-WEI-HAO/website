import {
  DEFAULT_QR_CARD,
  QR_COLOR_PRESETS,
  renderQrMonkeyCanvas,
  buildQrSvgString,
  buildVCardString
} from "../qr-monkey.js";
import { escapeAttr, showToast } from "./constants.js";

export function openQrStudioModal({ state, pushSnapshot, markDirty, onCloseRefresh }) {
  state.qrCard = { ...DEFAULT_QR_CARD, ...(state.qrCard || {}) };
  const q = state.qrCard;

  let overlay = document.getElementById("qr-studio-modal");
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = "qr-studio-modal";
    overlay.className = "ed-modal-overlay hidden";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "專屬 QR Code 完整編輯視窗");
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

  overlay.innerHTML = `
    <div class="qrm-modal">
      <div class="ed-modal-head">
        <h3>專屬 QR Code 完整編輯器</h3>
        <button type="button" id="qrm-close-x" class="ed-modal-close" aria-label="關閉">×</button>
      </div>

      <div class="qrm-body">
        <div class="qrm-stage">
          <canvas id="qrm-canvas" aria-label="QR Code 即時預覽"></canvas>
          <div class="qrm-export-row">
            <button type="button" id="qrm-dl-png" class="btn btn-primary btn-sm">⬇ 下載 PNG</button>
            <button type="button" id="qrm-dl-svg" class="btn btn-secondary btn-sm">⬇ 下載 SVG</button>
            <button type="button" id="qrm-dl-vcf" class="btn btn-secondary btn-sm">📥 .vcf 名片</button>
          </div>
          <div class="qrm-presets-wrap">
            <span class="qrm-sub-label">快速配色主題</span>
            <div class="qrm-presets">${presetsHtml}</div>
          </div>
        </div>

        <div class="qrm-controls">
          <div class="qrm-section">
            <strong>1. 掃描內容與名片資訊</strong>
            <div class="field-group" style="margin-bottom:8px;">
              <label>目標網址或內容（URL / 文字 / Email / 電話）</label>
              <input id="qrm-url" value="${escapeAttr(q.url)}" placeholder="https://weihao-wang.web.app" />
            </div>
            <div class="qrm-quick-fills">
              <button type="button" class="btn btn-secondary btn-sm" data-qrm-fill="home">帶入官網首頁</button>
              <button type="button" class="btn btn-secondary btn-sm" data-qrm-fill="mail">帶入聯絡信箱</button>
              <button type="button" class="btn btn-secondary btn-sm" data-qrm-fill="tel">帶入電話撥號</button>
            </div>
            <div class="field-grid" style="margin-top:10px;">
              <div class="field-group">
                <label>名片電話（寫入 .vcf）</label>
                <input id="qrm-phone" value="${escapeAttr(q.phone || "")}" placeholder="0912-345-678" />
              </div>
              <div class="field-group">
                <label>LINE ID（顯示於數位名片）</label>
                <input id="qrm-line" value="${escapeAttr(q.lineId || "")}" placeholder="@yourline" />
              </div>
            </div>
          </div>

          <div class="qrm-section">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
              <strong>2. 色彩與漸層</strong>
              <button type="button" id="qrm-swap-colors" class="btn btn-secondary btn-sm">⇄ 互換雙色</button>
            </div>
            <div class="field-grid">
              <div class="field-group">
                <label>前景色 1</label>
                <input type="color" id="qrm-fg1" value="${escapeAttr(q.fgColor)}" style="height:38px; padding:3px;" />
              </div>
              <div class="field-group">
                <label>前景色 2（漸層）</label>
                <input type="color" id="qrm-fg2" value="${escapeAttr(q.fgColor2)}" style="height:38px; padding:3px;" />
              </div>
              <div class="field-group">
                <label>啟用雙色漸層</label>
                <select id="qrm-gradient">
                  <option value="true" ${q.useGradient !== false ? "selected" : ""}>開啟雙色漸層</option>
                  <option value="false" ${q.useGradient === false ? "selected" : ""}>單色模式</option>
                </select>
              </div>
              <div class="field-group">
                <label>漸層方向</label>
                <select id="qrm-grad-type">
                  <option value="linear" ${q.gradientType !== "radial" ? "selected" : ""}>斜向線性漸層</option>
                  <option value="radial" ${q.gradientType === "radial" ? "selected" : ""}>中心放射漸層</option>
                </select>
              </div>
              <div class="field-group">
                <label>背景底色</label>
                <input type="color" id="qrm-bg" value="${escapeAttr(q.bgColor)}" style="height:38px; padding:3px;" />
              </div>
            </div>
          </div>

          <div class="qrm-section">
            <strong>3. 造型設計（碼點與定位眼）</strong>
            <div class="field-grid">
              <div class="field-group">
                <label>碼點形狀（Body）</label>
                <select id="qrm-body">
                  <option value="rounded" ${q.bodyStyle === "rounded" ? "selected" : ""}>圓角方塊</option>
                  <option value="dots" ${q.bodyStyle === "dots" ? "selected" : ""}>圓點陣列</option>
                  <option value="extra-rounded" ${q.bodyStyle === "extra-rounded" ? "selected" : ""}>流暢圓融</option>
                  <option value="classy" ${q.bodyStyle === "classy" ? "selected" : ""}>優雅斜角</option>
                  <option value="square" ${q.bodyStyle === "square" ? "selected" : ""}>經典方塊</option>
                </select>
              </div>
              <div class="field-group">
                <label>定位眼外框（Eye Frame）</label>
                <select id="qrm-eye-frame">
                  <option value="rounded" ${q.eyeFrameStyle === "rounded" ? "selected" : ""}>圓角方框</option>
                  <option value="circle" ${q.eyeFrameStyle === "circle" ? "selected" : ""}>圓形外框</option>
                  <option value="leaf" ${q.eyeFrameStyle === "leaf" ? "selected" : ""}>葉片造型</option>
                  <option value="square" ${q.eyeFrameStyle === "square" ? "selected" : ""}>直角方框</option>
                </select>
              </div>
              <div class="field-group">
                <label>定位眼核心（Eye Ball）</label>
                <select id="qrm-eye-ball">
                  <option value="circle" ${q.eyeBallStyle === "circle" ? "selected" : ""}>圓點核心</option>
                  <option value="diamond" ${q.eyeBallStyle === "diamond" ? "selected" : ""}>菱形核心</option>
                  <option value="rounded" ${q.eyeBallStyle === "rounded" ? "selected" : ""}>圓角核心</option>
                  <option value="square" ${q.eyeBallStyle === "square" ? "selected" : ""}>方塊核心</option>
                </select>
              </div>
              <div class="field-group">
                <label>容錯率（Error Correction）</label>
                <select id="qrm-ec">
                  <option value="H" ${(q.ecLevel || "H") === "H" ? "selected" : ""}>H（30% 最高・放 Logo 推薦）</option>
                  <option value="Q" ${q.ecLevel === "Q" ? "selected" : ""}>Q（25% 較高）</option>
                  <option value="M" ${q.ecLevel === "M" ? "selected" : ""}>M（15% 標準）</option>
                  <option value="L" ${q.ecLevel === "L" ? "selected" : ""}>L（7% 高密度）</option>
                </select>
              </div>
            </div>
          </div>

          <div class="qrm-section">
            <strong>4. 中心 Logo 設定</strong>
            <div class="field-grid">
              <div class="field-group">
                <label>Logo 來源</label>
                <select id="qrm-logo-mode">
                  <option value="brand" ${q.logoMode === "brand" ? "selected" : ""}>網站 Q 版 Logo</option>
                  <option value="avatar" ${q.logoMode === "avatar" ? "selected" : ""}>個人大頭貼</option>
                  <option value="custom" ${q.logoMode === "custom" ? "selected" : ""}>自訂圖片網址</option>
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
              <div class="field-group full">
                <label>Logo 比例大小：<span id="qrm-scale-label">${Math.round((Number(q.logoScale) || 0.21) * 100)}%</span></label>
                <input type="range" id="qrm-logo-scale" min="14" max="26" value="${Math.round((Number(q.logoScale) || 0.21) * 100)}" />
              </div>
              <div class="field-group full ${q.logoMode === "custom" ? "" : "hidden"}" id="qrm-custom-logo-wrap">
                <label>自訂中心 Logo 網址</label>
                <input id="qrm-custom-logo" value="${escapeAttr(q.customLogoUrl || "")}" placeholder="https://... 或 assets/icon-192.png" />
              </div>
            </div>
          </div>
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
    renderQrMonkeyCanvas(canvas, { ...state.qrCard, size: 600 }, state.hero);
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

  const bindVal = (sel, key, transform = (v) => v) => {
    const el = overlay.querySelector(sel);
    if (!el) return;
    const ev = el.tagName === "SELECT" ? "change" : "input";
    el.addEventListener(ev, () => {
      pushSnapshot(true);
      state.qrCard[key] = transform(el.value);
      markDirty();
      refresh();
    });
  };

  bindVal("#qrm-url", "url");
  bindVal("#qrm-phone", "phone");
  bindVal("#qrm-line", "lineId");
  bindVal("#qrm-fg1", "fgColor");
  bindVal("#qrm-fg2", "fgColor2");
  bindVal("#qrm-gradient", "useGradient", (v) => v === "true");
  bindVal("#qrm-grad-type", "gradientType");
  bindVal("#qrm-bg", "bgColor");
  bindVal("#qrm-body", "bodyStyle");
  bindVal("#qrm-eye-frame", "eyeFrameStyle");
  bindVal("#qrm-eye-ball", "eyeBallStyle");
  bindVal("#qrm-ec", "ecLevel");
  bindVal("#qrm-logo-pad", "logoPadding", (v) => v === "true");
  bindVal("#qrm-custom-logo", "customLogoUrl");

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

  overlay.querySelector("#qrm-swap-colors")?.addEventListener("click", () => {
    pushSnapshot();
    const tmp = state.qrCard.fgColor;
    state.qrCard.fgColor = state.qrCard.fgColor2;
    state.qrCard.fgColor2 = tmp;
    const fg1 = overlay.querySelector("#qrm-fg1");
    const fg2 = overlay.querySelector("#qrm-fg2");
    if (fg1) fg1.value = state.qrCard.fgColor;
    if (fg2) fg2.value = state.qrCard.fgColor2;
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
      const fg1 = overlay.querySelector("#qrm-fg1");
      const fg2 = overlay.querySelector("#qrm-fg2");
      const bg = overlay.querySelector("#qrm-bg");
      const grad = overlay.querySelector("#qrm-gradient");
      if (fg1) fg1.value = preset.fgColor;
      if (fg2) fg2.value = preset.fgColor2;
      if (bg) bg.value = preset.bgColor;
      if (grad) grad.value = String(preset.useGradient);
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
      else if (mode === "tel") urlEl.value = `tel:${state.qrCard.phone || "0912345678"}`;
      state.qrCard.url = urlEl.value;
      markDirty();
      refresh();
    });
  });

  overlay.querySelector("#qrm-dl-png")?.addEventListener("click", async () => {
    const hiCanvas = document.createElement("canvas");
    await renderQrMonkeyCanvas(hiCanvas, { ...state.qrCard, size: 1000 }, state.hero);
    const a = document.createElement("a");
    a.href = hiCanvas.toDataURL("image/png");
    a.download = "digital-card-qrcode.png";
    a.click();
    showToast("已下載高解析 PNG（1000×1000）");
  });

  overlay.querySelector("#qrm-dl-svg")?.addEventListener("click", () => {
    const svg = buildQrSvgString(state.qrCard);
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
