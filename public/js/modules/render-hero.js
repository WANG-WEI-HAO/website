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

export function renderHero(container, hero) {
  if (!container || !hero) return;
  const avatarSrc = resolveImageUrl(hero.avatarUrl, "assets/avatar.jpg");
  const socialsHtml = (hero.socialLinks || [])
    .filter((item) => item && item.url)
    .map((item) => {
      const plat = SOCIAL_PLATFORMS[item.platform] || SOCIAL_PLATFORMS.website;
      const inlineStyle = getSocialTileInlineStyle(item.platform, item.style || "brand");
      const label = item.label || plat.name;
      const isMail = String(item.url).startsWith("mailto:");
      return `<a class="social-tile" href="${escapeHtml(item.url)}" ${isMail ? "" : 'target="_blank" rel="noopener noreferrer"'} title="${escapeHtml(label)}" aria-label="${escapeHtml(label)}" style="${inlineStyle}">${plat.svg}</a>`;
    })
    .join("");

  container.innerHTML = `
    <div class="container hero-grid">
      <div>
        <p class="hero-kicker">${escapeHtml(hero.kicker)}</p>
        <h1 class="hero-title">${escapeHtml(hero.title)}</h1>
        <p class="hero-lead">${escapeHtml(hero.lead)}</p>
        <p class="hero-desc">${escapeHtml(hero.description)}</p>
        <div class="hero-actions">
          <a href="#projects" class="btn btn-primary">${escapeHtml(hero.primaryCtaText || "瀏覽線上作品網站")}</a>
          <a href="#contact" class="btn btn-secondary">${escapeHtml(hero.secondaryCtaText || "合作與專案諮詢")}</a>
        </div>
        ${socialsHtml ? `<div class="hero-socials" aria-label="社群帳號連結">${socialsHtml}</div>` : ""}
      </div>
      <div class="hero-portrait-wrap">
        <div class="hero-portrait-card">
          <img src="${escapeHtml(avatarSrc)}" alt="王煒豪老師形象照" fetchpriority="high" decoding="async" onerror="this.onerror=null;this.src='assets/avatar.jpg';" />
          <div class="portrait-caption">
            <strong>${escapeHtml(hero.portraitName)}</strong>
            <span>${escapeHtml(hero.portraitRole)}</span>
          </div>
        </div>
      </div>
    </div>
  `;
}
