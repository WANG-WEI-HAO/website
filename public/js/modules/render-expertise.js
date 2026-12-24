function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function renderExpertise(container, expertise, hiddenSub = {}) {
  if (!container || !expertise) return;
  const showCards = !hiddenSub["expertise.cards"];
  const cardsHtml = showCards
    ? (expertise.items || [])
        .map(
          (item) => `
      <article class="expertise-card">
        <div class="expertise-num">${escapeHtml(item.code)}</div>
        <h3>${escapeHtml(item.title)}</h3>
        <p>${escapeHtml(item.description)}</p>
      </article>
    `
        )
        .join("")
    : "";

  container.innerHTML = `
    <div class="container">
      <div class="section-header">
        <span class="section-label">${escapeHtml(expertise.label || "Teaching & Expertise")}</span>
        <h2 class="section-title">${escapeHtml(expertise.title)}</h2>
        <p class="section-subtitle">${escapeHtml(expertise.subtitle)}</p>
      </div>
      ${showCards ? `<div class="expertise-grid">${cardsHtml}</div>` : ""}
    </div>
  `;
}
