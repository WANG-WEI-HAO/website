import { resolveImageUrl } from "./media-utils.js";
import { SOCIAL_PLATFORMS, getSocialTileInlineStyle } from "./social-icons.js";

function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function renderHero(container, hero, hiddenSub = {}, qrCard = {}) {
  if (!container || !hero) return;
  const avatarSrc = resolveImageUrl(hero.avatarUrl, "assets/avatar.jpg");
  const coverSrc = resolveImageUrl(hero.coverUrl, "assets/cover-banner.jpg");
  const roleSubtitle = String(hero.title || "AI 自動化開發 × 資訊科技教育者")
    .replace(/^王煒豪\s*[｜|·\-]\s*/, "")
    .trim();
  const cleanDesc = String(hero.description || "")
    .replace(/影像拍攝與\s*Adobe Premiere\s*剪輯/g, "Adobe Premiere 影像剪輯")
    .replace(/影像拍攝與/g, "");

  const socialsHtml = !hiddenSub["hero.socialLinks"]
    ? (hero.socialLinks || [])
        .filter((item) => item && item.url)
        .map((item) => {
          const plat = SOCIAL_PLATFORMS[item.platform] || SOCIAL_PLATFORMS.website;
          const inlineStyle = getSocialTileInlineStyle(item.platform, item.style || "brand");
          const label = item.label || plat.name;
          const isMail = String(item.url).startsWith("mailto:");
          return `<a class="social-tile" href="${escapeHtml(item.url)}" ${isMail ? "" : 'target="_blank" rel="noopener noreferrer"'} title="${escapeHtml(label)}" aria-label="${escapeHtml(label)}" style="${inlineStyle}">${plat.svg}</a>`;
        })
        .join("")
    : "";

  const serviceList =
    Array.isArray(hero.services) && hero.services.length > 0
      ? hero.services
      : ["🌐 官網與專屬 CMS 建置", "⚡ AI 與行政自動化", "🎬 Adobe Premiere 影像剪輯", "🎓 課程與工作坊邀約"];

  const servicesHtml = !hiddenSub["hero.services"]
    ? serviceList
        .filter(Boolean)
        .map((s) => `<a href="#expertise" class="hero-service-pill">${escapeHtml(s)}</a>`)
        .join("")
    : "";

  const coverHtml = !hiddenSub["hero.cover"]
    ? `
      <div class="fb-cover">
        <img src="${escapeHtml(coverSrc)}" alt="王煒豪老師封面橫幅" fetchpriority="high" decoding="async" onerror="this.onerror=null;this.src='assets/cover-banner.jpg';" />
        <div class="fb-cover-scrim"></div>
        ${hero.portraitRole ? `<span class="fb-cover-badge">${escapeHtml(hero.portraitRole)}</span>` : ""}
      </div>`
    : `<div class="fb-cover fb-cover-minimal" style="height:56px;"></div>`;

  const showCardBtn = qrCard?.showHeroButton !== false;
  const actionsHtml = !hiddenSub["hero.actions"]
    ? `
      <div class="hero-actions">
        <a href="#projects" class="btn btn-primary">${escapeHtml(hero.primaryCtaText || "瀏覽線上作品網站")}</a>
        <a href="#contact" class="btn btn-secondary">${escapeHtml(hero.secondaryCtaText || "合作與專案諮詢")}</a>
        ${showCardBtn ? `<button type="button" class="btn btn-secondary" data-open-digital-card="true">🪪 數位名片</button>` : ""}
      </div>`
    : "";

  container.innerHTML = `
    <div class="fb-hero">
      ${coverHtml}

      <div class="container">
        <div class="fb-profile-row">
          <div class="fb-avatar-frame" role="button" tabindex="0" data-open-digital-card="true" title="點擊開啟數位名片與 QR Code" aria-label="點擊開啟個人數位名片與 QR Code">
            <img src="${escapeHtml(avatarSrc)}" alt="王煒豪老師形象照" fetchpriority="high" decoding="async" onerror="this.onerror=null;this.src='assets/avatar.jpg';" />
          </div>
          <div class="fb-identity">
            <h1 class="fb-profile-name">${escapeHtml(hero.portraitName || "王煒豪 Wei-Hao Wang")}</h1>
            <p class="fb-profile-role">${escapeHtml(roleSubtitle)}</p>
          </div>
        </div>

        <div class="fb-body">
          ${hero.lead ? `<p class="fb-profile-lead">${escapeHtml(hero.lead)}</p>` : ""}
          <p class="hero-desc">${escapeHtml(cleanDesc)}</p>
          ${servicesHtml ? `<div class="hero-services" aria-label="主要服務項目">${servicesHtml}</div>` : ""}
          ${actionsHtml}
          ${socialsHtml ? `<div class="hero-socials" aria-label="社群帳號連結">${socialsHtml}</div>` : ""}
        </div>
      </div>
    </div>
  `;
}
