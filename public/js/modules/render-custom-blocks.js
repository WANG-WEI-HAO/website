import { resolveImageUrl } from "./media-utils.js";

function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function renderCustomBlock(container, block) {
  if (!container || !block) return;
  const type = block.type || "richtext";

  if (type === "divider") {
    container.innerHTML = `
      <div class="container">
        <hr class="custom-divider" />
      </div>
    `;
    return;
  }

  if (type === "image") {
    const imgUrl = resolveImageUrl(block.imageUrl, "assets/story-banner.jpg");
    container.innerHTML = `
      <div class="container">
        <figure class="custom-image-card">
          <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(block.title || "展示圖片")}" loading="lazy" decoding="async" />
          ${block.title || block.body ? `<figcaption><strong>${escapeHtml(block.title || "")}</strong>${block.body ? `<span>${escapeHtml(block.body)}</span>` : ""}</figcaption>` : ""}
        </figure>
      </div>
    `;
    return;
  }

  if (type === "split") {
    const imgUrl = resolveImageUrl(block.imageUrl, "assets/story-banner.jpg");
    container.innerHTML = `
      <div class="container">
        <div class="custom-split-grid">
          <div class="custom-split-media">
            <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(block.title || "圖文區塊")}" loading="lazy" decoding="async" />
          </div>
          <div class="custom-split-body">
            ${block.title ? `<h2 class="section-title" style="margin-top:0;">${escapeHtml(block.title)}</h2>` : ""}
            ${block.body ? `<p style="white-space:pre-line; color:var(--text-secondary); line-height:1.8;">${escapeHtml(block.body)}</p>` : ""}
            ${block.buttonText && block.buttonUrl ? `<a href="${escapeHtml(block.buttonUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="margin-top:12px;">${escapeHtml(block.buttonText)}</a>` : ""}
          </div>
        </div>
      </div>
    `;
    return;
  }

  if (type === "cta") {
    container.innerHTML = `
      <div class="container">
        <div class="custom-cta-box">
          <div>
            ${block.title ? `<h2 style="margin:0 0 8px;">${escapeHtml(block.title)}</h2>` : ""}
            ${block.body ? `<p style="margin:0; color:var(--text-secondary);">${escapeHtml(block.body)}</p>` : ""}
          </div>
          ${block.buttonText && block.buttonUrl ? `<a href="${escapeHtml(block.buttonUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">${escapeHtml(block.buttonText)}</a>` : ""}
        </div>
      </div>
    `;
    return;
  }

  if (type === "faq") {
    const itemsHtml = (block.items || [])
      .map(
        (item, idx) => `
        <details class="faq-item" ${idx === 0 ? "open" : ""}>
          <summary>${escapeHtml(item.q || "常見問題")}</summary>
          <p>${escapeHtml(item.a || "")}</p>
        </details>
      `
      )
      .join("");
    container.innerHTML = `
      <div class="container">
        ${block.title ? `<div class="section-header"><h2 class="section-title">${escapeHtml(block.title)}</h2>${block.body ? `<p class="section-subtitle">${escapeHtml(block.body)}</p>` : ""}</div>` : ""}
        <div class="faq-list">${itemsHtml}</div>
      </div>
    `;
    return;
  }

  // default: richtext
  container.innerHTML = `
    <div class="container">
      <div class="custom-richtext-box">
        ${block.title ? `<h2 class="section-title" style="margin-top:0;">${escapeHtml(block.title)}</h2>` : ""}
        ${block.body ? `<p style="white-space:pre-line; color:var(--text-secondary); line-height:1.85; margin:0;">${escapeHtml(block.body)}</p>` : ""}
        ${block.buttonText && block.buttonUrl ? `<a href="${escapeHtml(block.buttonUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="margin-top:16px;">${escapeHtml(block.buttonText)}</a>` : ""}
      </div>
    </div>
  `;
}
