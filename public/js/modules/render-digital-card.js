import { resolveImageUrl } from "./media-utils.js";
import { renderQrMonkeyCanvas, buildVCardString, DEFAULT_QR_CARD } from "./qr-monkey.js";

function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

let escBound = false;

export function closeDigitalCardModal() {
  const modal = document.getElementById("digital-card-modal");
  if (modal) modal.classList.add("hidden");
}

export async function openDigitalCardModal(siteData = {}) {
  const hero = siteData.hero || {};
  const contact = siteData.contact || {};
  const qr = { ...DEFAULT_QR_CARD, ...(siteData.qrCard || {}) };

  const avatarSrc = resolveImageUrl(hero.avatarUrl, "assets/avatar.jpg");
  const fullName = hero.portraitName || hero.name || "王煒豪 Wei-Hao Wang";
  const role = String(hero.title || "AI 自動化開發 × 資訊科技教育者")
    .replace(/^王煒豪\s*[｜|·\-]\s*/, "")
    .trim();
  const cardUrl = (qr.url || "https://weihao-wang.web.app").trim();
  const email = (contact.email || "1999wangweihao@gmail.com").trim();

  let modal = document.getElementById("digital-card-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "digital-card-modal";
    modal.className = "dcard-overlay hidden";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", "個人數位名片與 QR Code");
    document.body.appendChild(modal);

    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeDigitalCardModal();
    });
  }

  if (!escBound) {
    escBound = true;
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeDigitalCardModal();
    });
  }

  modal.innerHTML = `
    <div class="dcard-box">
      <button type="button" class="dcard-close" id="dcard-close-btn" aria-label="關閉數位名片">×</button>

      <div class="dcard-head">
        <img class="dcard-avatar" src="${escapeHtml(avatarSrc)}" alt="${escapeHtml(fullName)}" onerror="this.onerror=null;this.src='assets/avatar.jpg';" />
        <div class="dcard-meta">
          <span class="dcard-badge">個人數位名片</span>
          <h3>${escapeHtml(fullName)}</h3>
          <p class="dcard-role">${escapeHtml(role)}</p>
        </div>
      </div>

      <div class="dcard-qr-stage">
        <canvas id="dcard-qr-canvas" aria-label="數位名片 QR Code"></canvas>
        <p class="dcard-qr-url">${escapeHtml(cardUrl)}</p>
      </div>

      <div class="dcard-info-list">
        <div><span>信箱</span><strong>${escapeHtml(email)}</strong></div>
        ${qr.phone ? `<div><span>電話</span><strong>${escapeHtml(qr.phone)}</strong></div>` : ""}
        ${qr.lineId ? `<div><span>LINE</span><strong>${escapeHtml(qr.lineId)}</strong></div>` : ""}
      </div>

      <div class="dcard-actions">
        <button type="button" id="dcard-save-vcf" class="btn btn-primary btn-sm">📥 儲存聯絡人 (.vcf)</button>
        <button type="button" id="dcard-copy-url" class="btn btn-secondary btn-sm">🔗 複製網址</button>
        <button type="button" id="dcard-download-qr" class="btn btn-secondary btn-sm">⬇ 下載 QR PNG</button>
      </div>
      <p id="dcard-status" class="dcard-status" aria-live="polite"></p>
    </div>
  `;

  modal.classList.remove("hidden");

  modal.querySelector("#dcard-close-btn")?.addEventListener("click", closeDigitalCardModal);

  const canvas = modal.querySelector("#dcard-qr-canvas");
  await renderQrMonkeyCanvas(canvas, { ...qr, size: 720 }, hero);

  const statusEl = modal.querySelector("#dcard-status");

  modal.querySelector("#dcard-save-vcf")?.addEventListener("click", () => {
    const vcf = buildVCardString(siteData);
    const blob = new Blob([vcf], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Wei-Hao-Wang.vcf";
    a.click();
    URL.revokeObjectURL(url);
    if (statusEl) statusEl.textContent = "已下載電子名片（Wei-Hao-Wang.vcf）";
  });

  modal.querySelector("#dcard-copy-url")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(cardUrl);
      if (statusEl) statusEl.textContent = "已複製名片網址！";
    } catch {
      if (statusEl) statusEl.textContent = "網址：" + cardUrl;
    }
  });

  modal.querySelector("#dcard-download-qr")?.addEventListener("click", async () => {
    const hiCanvas = document.createElement("canvas");
    await renderQrMonkeyCanvas(hiCanvas, { ...qr, size: 1000 }, hero);
    const a = document.createElement("a");
    a.href = hiCanvas.toDataURL("image/png");
    a.download = "weihao-qrcode.png";
    a.click();
    if (statusEl) statusEl.textContent = "已下載高解析 QR Code（1000×1000 PNG）";
  });
}
