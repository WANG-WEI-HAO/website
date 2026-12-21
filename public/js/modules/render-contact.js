import { resolveImageUrl } from "./media-utils.js";

function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function renderPhilosophy(container, philosophy) {
  if (!container || !philosophy) return;
  const imgUrl = resolveImageUrl(philosophy.imageUrl, "assets/philosophy.jpg");
  container.innerHTML = `
    <div class="container">
      <div class="philosophy-banner">
        <img class="philosophy-banner-bg" src="${escapeHtml(imgUrl)}" alt="王煒豪老師教學理念橫幅形象照" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='assets/philosophy.jpg';" />
        <div class="philosophy-banner-overlay" aria-hidden="true"></div>
        <div class="philosophy-banner-content">
          <span class="section-label">Philosophy</span>
          <h2>${escapeHtml(philosophy.title || "教學理念")}</h2>
          <p>${escapeHtml(philosophy.body)}</p>
          <a href="#contact" class="btn btn-primary">${escapeHtml(philosophy.ctaText || "預約課程或合作諮詢")}</a>
        </div>
      </div>
    </div>
  `;
}

export function renderContact(container, contact) {
  if (!container || !contact) return;

  const emailAddress = contact.email || "1999wangweihao@gmail.com";
  const topicsHtml = (contact.topics || [])
    .map((topic) => `<li>${escapeHtml(topic)}</li>`)
    .join("");

  container.innerHTML = `
    <div class="container">
      <div class="section-header">
        <span class="section-label">Contact</span>
        <h2 class="section-title">${escapeHtml(contact.title || "聯絡與合作方式")}</h2>
        <p class="section-subtitle">${escapeHtml(contact.subtitle)}</p>
      </div>

      <div class="contact-grid">
        <div class="contact-info-card">
          <h3 style="margin-top: 0;">合作項目</h3>
          <ul class="contact-topics">${topicsHtml}</ul>

          <div class="email-box">
            <span class="email-text">${escapeHtml(emailAddress)}</span>
            <button type="button" id="copy-email-btn" class="btn btn-secondary btn-sm">一鍵複製信箱</button>
          </div>
          <div id="copy-feedback" class="copy-feedback" aria-live="polite"></div>

          <a href="${escapeHtml(contact.githubUrl || "https://github.com/WANG-WEI-HAO")}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary" style="width: 100%;">
            瀏覽 GitHub（WANG-WEI-HAO） ↗
          </a>
        </div>

        <form id="contact-form" class="contact-form">
          <div class="form-row">
            <label for="sender-name">您的稱呼／學校或單位</label>
            <input id="sender-name" type="text" placeholder="例如：陳先生 / 〇〇工作室或學校" required />
          </div>
          <div class="form-row">
            <label for="inquiry-topic">合作或諮詢類型</label>
            <select id="inquiry-topic">
              <option value="資訊科技／AI 課程合作">資訊科技／AI 課程合作</option>
              <option value="教師研習／自動化工作坊">教師研習／自動化工作坊</option>
              <option value="網站開發／系統建置">網站開發／系統建置</option>
              <option value="影像拍攝與剪輯合作">影像拍攝與剪輯合作</option>
              <option value="其他交流">其他交流</option>
            </select>
          </div>
          <div class="form-row">
            <label for="inquiry-message">想交流的內容</label>
            <textarea id="inquiry-message" rows="4" placeholder="簡單說明您的需求、預計時間或想法..." required></textarea>
          </div>
          <button type="submit" class="btn btn-primary">產生寄信草稿並開啟郵件程式</button>
        </form>
      </div>
    </div>
  `;

  const copyBtn = container.querySelector("#copy-email-btn");
  const copyFeedback = container.querySelector("#copy-feedback");
  if (copyBtn && copyFeedback) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(emailAddress);
        copyFeedback.textContent = "已複製信箱：" + emailAddress;
      } catch {
        copyFeedback.textContent = "請手動複製：" + emailAddress;
      }
      setTimeout(() => {
        copyFeedback.textContent = "";
      }, 3500);
    });
  }

  const contactForm = container.querySelector("#contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const sender = container.querySelector("#sender-name").value.trim();
      const topic = container.querySelector("#inquiry-topic").value;
      const message = container.querySelector("#inquiry-message").value.trim();

      const subject = encodeURIComponent(`[官網合作諮詢] ${topic}${sender ? " - " + sender : ""}`);
      const body = encodeURIComponent(
        `王老師您好：\n\n稱呼／單位：${sender || "（未填寫）"}\n諮詢項目：${topic}\n\n內容說明：\n${message}\n`
      );
      window.location.href = `mailto:${emailAddress}?subject=${subject}&body=${body}`;
    });
  }
}
