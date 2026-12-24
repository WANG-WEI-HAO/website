function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function renderSocialProof(container, socialProof, hiddenSub = {}) {
  if (!container || !socialProof) return;
  const showPartners = !hiddenSub["trust.partners"];
  const showQuotes = !hiddenSub["trust.testimonials"];

  const partnersHtml = showPartners
    ? (socialProof.partners || [])
        .filter(Boolean)
        .map((p) => `<span class="partner-pill">${escapeHtml(p)}</span>`)
        .join("")
    : "";

  const quotesHtml = showQuotes
    ? (socialProof.testimonials || [])
        .map(
          (t) => `
      <blockquote class="testimonial-card">
        <p class="testimonial-quote">「${escapeHtml(t.quote)}」</p>
        <footer class="testimonial-footer">
          <strong>${escapeHtml(t.author)}</strong>
          <span>${escapeHtml(t.context)}</span>
        </footer>
      </blockquote>
    `
        )
        .join("")
    : "";

  container.innerHTML = `
    <div class="container">
      <div class="section-header">
        <span class="section-label">${escapeHtml(socialProof.label || "Trust & Collaborations")}</span>
        <h2 class="section-title">${escapeHtml(socialProof.title || "合作足跡與夥伴回饋")}</h2>
        <p class="section-subtitle">${escapeHtml(socialProof.subtitle || "")}</p>
      </div>
      ${partnersHtml ? `<div class="partner-strip" aria-label="合作與服務單位">${partnersHtml}</div>` : ""}
      ${quotesHtml ? `<div class="testimonials-grid">${quotesHtml}</div>` : ""}
    </div>
  `;
}

export function renderCooperation(container, cooperation, hiddenSub = {}) {
  if (!container || !cooperation) return;
  const showSteps = !hiddenSub["cooperation.steps"];
  const showFaq = !hiddenSub["cooperation.faq"];

  const stepsHtml = showSteps
    ? (cooperation.steps || [])
        .map(
          (s) => `
      <div class="process-card">
        <div class="process-step">${escapeHtml(s.step)}</div>
        <h3>${escapeHtml(s.title)}</h3>
        <p>${escapeHtml(s.description)}</p>
      </div>
    `
        )
        .join("")
    : "";

  const faqsHtml = showFaq
    ? (cooperation.faqs || [])
        .map(
          (f, idx) => `
      <details class="faq-item" ${idx === 0 ? "open" : ""}>
        <summary>${escapeHtml(f.q)}</summary>
        <p>${escapeHtml(f.a)}</p>
      </details>
    `
        )
        .join("")
    : "";

  container.innerHTML = `
    <div class="container">
      <div class="section-header">
        <span class="section-label">${escapeHtml(cooperation.label || "Process & FAQ")}</span>
        <h2 class="section-title">${escapeHtml(cooperation.title || "合作流程與常見問題")}</h2>
        <p class="section-subtitle">${escapeHtml(cooperation.subtitle || "")}</p>
      </div>
      ${stepsHtml ? `<div class="process-grid">${stepsHtml}</div>` : ""}
      ${faqsHtml ? `<div class="faq-list">${faqsHtml}</div>` : ""}
    </div>
  `;
}
