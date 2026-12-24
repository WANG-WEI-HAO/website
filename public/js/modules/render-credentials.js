function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function renderCredentials(container, credentials, hiddenSub = {}) {
  if (!container || !credentials) return;
  const showExp = !hiddenSub["credentials.experiences"];
  const showCert = !hiddenSub["credentials.certifications"];
  const singleCol = (showExp && !showCert) || (!showExp && showCert);

  const expHtml = showExp
    ? (credentials.experiences || [])
        .map(
          (item) => `
      <li>
        <span class="timeline-title">${escapeHtml(item.title)}</span>
        <span class="timeline-sub">${escapeHtml(item.subtitle)}</span>
      </li>
    `
        )
        .join("")
    : "";

  const certHtml = showCert
    ? (credentials.certifications || [])
        .map(
          (cert) => `
      <li>
        <span class="cert-dot" aria-hidden="true"></span>
        <span><strong>${escapeHtml(cert.name)}</strong>${escapeHtml(cert.detail || "")}</span>
      </li>
    `
        )
        .join("")
    : "";

  container.innerHTML = `
    <div class="container">
      <div class="section-header">
        <span class="section-label">Background &amp; Certifications</span>
        <h2 class="section-title">學經歷與專業認證</h2>
        <p class="section-subtitle">結合資訊工程底蘊、師資培育訓練與跨齡教學服務經驗。</p>
      </div>
      ${
        showExp || showCert
          ? `<div class="cred-grid" ${singleCol ? 'style="grid-template-columns:1fr;"' : ""}>
              ${showExp ? `<div class="panel"><h3>學經歷與教學足跡</h3><ul class="timeline-list">${expHtml}</ul></div>` : ""}
              ${showCert ? `<div class="panel"><h3>專業認證</h3><ul class="cert-list">${certHtml}</ul></div>` : ""}
            </div>`
          : ""
      }
    </div>
  `;
}
