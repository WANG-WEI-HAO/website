document.addEventListener("DOMContentLoaded", () => {
  // Mobile navigation toggle
  const navToggle = document.getElementById("nav-toggle");
  const siteNav = document.getElementById("site-nav");
  if (navToggle && siteNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = siteNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
    siteNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        siteNav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Portfolio category filter
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");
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

  // One-click email copy
  const copyBtn = document.getElementById("copy-email-btn");
  const copyFeedback = document.getElementById("copy-feedback");
  const emailAddress = "1999wangweihao@gmail.com";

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

  // Quick mailto draft generator
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const sender = document.getElementById("sender-name").value.trim();
      const topic = document.getElementById("inquiry-topic").value;
      const message = document.getElementById("inquiry-message").value.trim();

      const subject = encodeURIComponent(`[官網合作諮詢] ${topic}${sender ? " - " + sender : ""}`);
      const body = encodeURIComponent(
        `王老師您好：\n\n稱呼／單位：${sender || "（未填寫）"}\n諮詢項目：${topic}\n\n內容說明：\n${message}\n`
      );
      window.location.href = `mailto:${emailAddress}?subject=${subject}&body=${body}`;
    });
  }
});
