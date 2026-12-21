import { resolveImageUrl } from "./media-utils.js";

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
  container.innerHTML = `
    <div class="container hero-grid">
      <div>
        <p class="hero-kicker">${escapeHtml(hero.kicker)}</p>
        <h1 class="hero-title">${escapeHtml(hero.title)}</h1>
        <p class="hero-lead">${escapeHtml(hero.lead)}</p>
        <p class="hero-desc">${escapeHtml(hero.description)}</p>
        <div class="hero-actions">
          <a href="#projects" class="btn btn-primary">${escapeHtml(hero.primaryCtaText || "瀏覽線上作品網站")}</a>
          <a href="#contact" class="btn btn-secondary">${escapeHtml(hero.secondaryCtaText || "課程合作與諮詢")}</a>
        </div>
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
