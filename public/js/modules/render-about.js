import { resolveImageUrl } from "./media-utils.js";

function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function renderAbout(container, about, hiddenSub = {}) {
  if (!container || !about) return;
  const bannerSrc = resolveImageUrl(about.bannerUrl, "assets/story-banner.jpg");
  const showBanner = !hiddenSub["about.banner"];
  const showItems = !hiddenSub["about.items"];
  const itemsHtml = showItems
    ? (about.items || [])
        .map(
          (item) => `
      <div class="story-item">
        <h3>${escapeHtml(item.title)}</h3>
        <p>${escapeHtml(item.description)}</p>
      </div>
    `
        )
        .join("")
    : "";

  const singleCol = (showBanner && !showItems) || (!showBanner && showItems);

  container.innerHTML = `
    <div class="container">
      <div class="section-header">
        <span class="section-label">${escapeHtml(about.label || "About Me")}</span>
        <h2 class="section-title">${escapeHtml(about.title)}</h2>
        <p class="section-subtitle">${escapeHtml(about.subtitle)}</p>
      </div>
      ${
        showBanner || showItems
          ? `<div class="story-layout" ${singleCol ? 'style="grid-template-columns:1fr;"' : ""}>
              ${
                showBanner
                  ? `<div class="story-media">
                      <img src="${escapeHtml(bannerSrc)}" alt="影像剪輯、魔術互動與 AI 自動化開發歷程" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='assets/story-banner.jpg';" />
                    </div>`
                  : ""
              }
              ${showItems ? `<div class="story-list">${itemsHtml}</div>` : ""}
            </div>`
          : ""
      }
    </div>
  `;
}
