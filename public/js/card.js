import {
  pickFreshestBootContent,
  fetchPublicSiteContent,
  subscribePublicContentUpdates
} from "./services/firebase-service.js";
import { initPwa } from "./services/pwa-service.js";
import {
  initPublicAnalytics,
  trackAnalyticsEvent
} from "./services/analytics-service.js";
import { APP_VERSION } from "./config/version.js";
import { applyTheme } from "./modules/apply-theme.js";
import { SOCIAL_PLATFORMS, getSocialTileInlineStyle } from "./modules/social-icons.js";
import {
  mountInteractiveFlipCard,
  downloadQrPng
} from "./modules/render-digital-card.js";

function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

let activeData = null;

function renderQuickContact(data) {
  const wrap = document.getElementById("card-quick-contact");
  if (!wrap) return;

  const email = (data.contact?.email || "1999wangweihao@gmail.com").trim();
  const phone = (data.qrCard?.phone || "").trim();
  const lineId = (data.qrCard?.lineId || "").trim();
  const isLineUrl = /^https?:\/\//i.test(lineId);

  const rows = [
    `
      <div class="card-contact-row">
        <div class="card-contact-info">
          <span class="card-contact-label">Email 信箱</span>
          <a class="card-contact-val" href="mailto:${escapeHtml(email)}" data-card-track="contact_click" data-track-id="card_email" data-track-label="名片頁寄信">${escapeHtml(email)}</a>
        </div>
        <button type="button" class="card-mini-btn" data-copy-text="${escapeHtml(email)}">複製</button>
      </div>
    `
  ];

  if (phone) {
    rows.push(`
      <div class="card-contact-row">
        <div class="card-contact-info">
          <span class="card-contact-label">聯絡電話</span>
          <a class="card-contact-val" href="tel:${escapeHtml(phone.replace(/\s+/g, ""))}" data-card-track="contact_click" data-track-id="card_phone" data-track-label="名片頁撥打電話">${escapeHtml(phone)}</a>
        </div>
        <a class="card-mini-btn" href="tel:${escapeHtml(phone.replace(/\s+/g, ""))}">撥號</a>
      </div>
    `);
  }

  if (lineId) {
    rows.push(`
      <div class="card-contact-row">
        <div class="card-contact-info">
          <span class="card-contact-label">LINE</span>
          <span class="card-contact-val">${escapeHtml(lineId)}</span>
        </div>
        ${
          isLineUrl
            ? `<a class="card-mini-btn" href="${escapeHtml(lineId)}" target="_blank" rel="noopener noreferrer" data-card-track="contact_click" data-track-id="card_line" data-track-label="名片頁加 LINE">加好友 ↗</a>`
            : `<button type="button" class="card-mini-btn" data-copy-text="${escapeHtml(lineId)}">複製 ID</button>`
        }
      </div>
    `);
  }

  wrap.innerHTML = `
    <h2 class="card-panel-title">快速聯絡 <span>一鍵直達</span></h2>
    <div class="card-contact-list">${rows.join("")}</div>
  `;

  wrap.querySelectorAll("[data-copy-text]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-copy-text") || "";
      const prev = btn.textContent;
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = "已複製 ✓";
      } catch {
        btn.textContent = text;
      }
      trackAnalyticsEvent("contact_click", "card_copy", `名片頁複製：${text.slice(0, 30)}`);
      setTimeout(() => {
        btn.textContent = prev;
      }, 2200);
    });
  });
}

function renderSocials(data) {
  const wrap = document.getElementById("card-socials-wrap");
  if (!wrap) return;
  if (data.qrCard?.showSocialsOnCard === false) {
    wrap.classList.add("hidden");
    return;
  }
  const links = (data.hero?.socialLinks || []).filter((item) => item && item.url);
  if (!links.length) {
    wrap.classList.add("hidden");
    return;
  }

  const tiles = links
    .map((item) => {
      const plat = SOCIAL_PLATFORMS[item.platform] || SOCIAL_PLATFORMS.website;
      const inlineStyle = getSocialTileInlineStyle(item.platform, item.style || "brand");
      const label = item.label || plat.name;
      const isMail = String(item.url).startsWith("mailto:");
      return `<a class="social-tile" href="${escapeHtml(item.url)}" ${
        isMail ? "" : 'target="_blank" rel="noopener noreferrer"'
      } title="${escapeHtml(label)}" aria-label="${escapeHtml(label)}" style="${inlineStyle}" data-card-track="social_click" data-track-id="${escapeHtml(label)}" data-track-label="${escapeHtml(label)}">${plat.svg}</a>`;
    })
    .join("");

  wrap.classList.remove("hidden");
  wrap.innerHTML = `
    <h2 class="card-panel-title">社群與連結 <span>點擊開啟</span></h2>
    <div class="card-socials-row">${tiles}</div>
  `;
}

function renderFeaturedProjects(data) {
  const wrap = document.getElementById("card-featured-projects");
  if (!wrap) return;
  const hiddenMap = data.hiddenSections || {};
  if (hiddenMap.projects || data.qrCard?.showProjectsOnCard === false) {
    wrap.classList.add("hidden");
    return;
  }

  const projects = (Array.isArray(data.projects) ? data.projects : [])
    .filter((p) => p && p.title && p.url && /^https?:\/\//i.test(p.url))
    .slice(0, 4);

  if (!projects.length) {
    wrap.classList.add("hidden");
    return;
  }

  wrap.classList.remove("hidden");
  wrap.innerHTML = `
    <h2 class="card-panel-title">精選線上作品 <span>即時體驗</span></h2>
    <div class="card-project-list">
      ${projects
        .map(
          (p) => `
        <a class="card-project-item" href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer" data-card-track="project_click" data-track-id="${escapeHtml(p.url.slice(0, 80))}" data-track-label="${escapeHtml(p.title)}">
          <div class="card-project-meta">
            ${p.tag ? `<span class="card-project-tag">${escapeHtml(p.tag)}</span>` : ""}
            <span class="card-project-title">${escapeHtml(p.title)}</span>
          </div>
          <span class="card-project-arrow" aria-hidden="true">↗</span>
        </a>
      `
        )
        .join("")}
    </div>
  `;
}

async function renderCardPage(data) {
  activeData = data;
  applyTheme(data.theme);

  const name = data.hero?.portraitName || "王煒豪 Wei-Hao Wang";
  document.title = `${name}｜互動數位名片`;

  const mountEl = document.getElementById("card-3d-mount");
  const shareUrl = /^https?:/i.test(window.location.origin)
    ? `${window.location.origin}/card`
    : "https://weihao-wang.web.app/card";

  const params = new URLSearchParams(window.location.search || "");
  const startFlipped =
    params.get("flip") === "1" || window.location.hash === "#qr"
      ? true
      : params.get("flip") === "0"
        ? false
        : undefined;

  await mountInteractiveFlipCard(mountEl, data, {
    shareUrl,
    startFlipped,
    showCardPageLink: false,
    onFlip: (isBack) => {
      if (isBack) {
        trackAnalyticsEvent("qr_open", "card_flip_qr", "獨立名片翻面看 QR");
      }
    },
    onAction: (act) => {
      if (act === "vcf") {
        trackAnalyticsEvent("contact_click", "card_vcf", "名片頁下載聯絡人 (.vcf)");
      } else if (act === "spotlight") {
        trackAnalyticsEvent("qr_open", "card_spotlight", "名片頁現場亮碼");
      } else if (act === "share") {
        trackAnalyticsEvent("qr_open", "card_share", "名片頁分享名片");
      }
    }
  });

  renderQuickContact(data);
  renderSocials(data);
  renderFeaturedProjects(data);
}

function getPrerenderedSiteData() {
  try {
    const el = document.getElementById("prerendered-site-data");
    if (!el || !el.textContent) return null;
    const parsed = JSON.parse(el.textContent);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

async function bootstrapCardPage() {
  initPwa();
  const verEl = document.getElementById("card-version");
  if (verEl) verEl.textContent = APP_VERSION;

  document.addEventListener("click", (e) => {
    const tracked = e.target.closest("[data-card-track]");
    if (!tracked) return;
    const type = tracked.getAttribute("data-card-track");
    const id = tracked.getAttribute("data-track-id") || "";
    const label = tracked.getAttribute("data-track-label") || "";
    trackAnalyticsEvent(type, id, label);
  });

  document.getElementById("card-download-qr-btn")?.addEventListener("click", async () => {
    if (!activeData) return;
    await downloadQrPng(activeData);
    trackAnalyticsEvent("qr_open", "card_download_qr", "名片頁下載 QR PNG");
  });

  const prerendered = getPrerenderedSiteData();
  const bootData = pickFreshestBootContent(prerendered);
  await renderCardPage(bootData);

  const liveSync = subscribePublicContentUpdates(
    (nextData) => {
      renderCardPage(nextData);
    },
    () => activeData
  );

  const remote = await fetchPublicSiteContent();
  if (remote && JSON.stringify(remote.data) !== JSON.stringify(bootData)) {
    await renderCardPage(remote.data);
    liveSync.syncBaseline(remote.data);
  }

  initPublicAnalytics().catch(() => {});
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrapCardPage);
} else {
  bootstrapCardPage();
}
