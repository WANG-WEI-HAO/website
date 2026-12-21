function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function renderProjects(container, projects = []) {
  if (!container) return;

  const cardsHtml = projects
    .map(
      (project) => `
      <article class="project-card" data-category="${escapeHtml(project.category || "all")}">
        <div>
          <div class="project-meta">
            <span class="project-tag">${escapeHtml(project.tag)}</span>
            <span class="project-host">${escapeHtml(project.host)}</span>
          </div>
          <h3>${escapeHtml(project.title)}</h3>
          <p>${escapeHtml(project.description)}</p>
        </div>
        <div class="project-footer">
          <a class="project-link" href="${escapeHtml(project.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(project.linkText || "造訪網站 ↗")}</a>
        </div>
      </article>
    `
    )
    .join("");

  container.innerHTML = `
    <div class="container">
      <div class="section-header">
        <span class="section-label">Websites &amp; Projects</span>
        <h2 class="section-title">線上作品與網站實績</h2>
        <p class="section-subtitle">從 3D 互動教學園區、專注學習平台到社群資訊網與自動化系統，皆為實際上線維運的專案。</p>
      </div>

      <div class="filter-bar" role="group" aria-label="作品分類篩選">
        <button type="button" class="filter-btn active" data-filter="all">全部作品</button>
        <button type="button" class="filter-btn" data-filter="edu">教學與學習</button>
        <button type="button" class="filter-btn" data-filter="community">社群與資訊網</button>
        <button type="button" class="filter-btn" data-filter="automation">自動化與系統</button>
      </div>

      <div class="projects-grid">${cardsHtml}</div>
    </div>
  `;

  const filterButtons = container.querySelectorAll(".filter-btn");
  const projectCards = container.querySelectorAll(".project-card");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const category = btn.getAttribute("data-filter");
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      projectCards.forEach((card) => {
        const cardCat = card.getAttribute("data-category") || "";
        if (category === "all" || cardCat.split(" ").includes(category)) {
          card.classList.remove("hidden");
        } else {
          card.classList.add("hidden");
        }
      });
    });
  });
}
