import {
  pickFreshestBootContent,
  fetchPublicSiteContent,
  subscribePublicContentUpdates
} from "./services/firebase-service.js";
import { initPwa } from "./services/pwa-service.js";
import {
  initPublicAnalytics,
  trackAnalyticsEvent
} from "./services/analytics-service.js";
import { APP_VERSION } from "./config/version.js";
import { applyTheme } from "./modules/apply-theme.js";
import { renderHero } from "./modules/render-hero.js";
import { renderAbout } from "./modules/render-about.js";
import { renderExpertise } from "./modules/render-expertise.js";
import { renderProjects } from "./modules/render-projects.js";
import { renderCredentials } from "./modules/render-credentials.js";
import { renderSocialProof, renderCooperation } from "./modules/render-trust.js";
import { renderPhilosophy, renderContact } from "./modules/render-contact.js";
import { renderCustomBlock } from "./modules/render-custom-blocks.js";
import { openDigitalCardModal } from "./modules/render-digital-card.js";
import { mountSiteLoader } from "./modules/loader.js";

let latestSiteData = null;

function renderAllSections(data) {
  latestSiteData = data;
  applyTheme(data.theme);

  const mainEl = document.getElementById("top");
  const customBlocks = Array.isArray(data.customBlocks) ? data.customBlocks : [];
  const customMap = new Map(customBlocks.map((b) => [b.id, b]));

  if (mainEl) {
    mainEl.querySelectorAll("section[data-custom-block]").forEach((el) => {
      if (!customMap.has(el.id)) el.remove();
    });
    customBlocks.forEach((b) => {
      if (!b || !b.id) return;
      let sec = document.getElementById(b.id);
      if (!sec) {
        sec = document.createElement("section");
        sec.id = b.id;
        sec.className = "section";
        sec.setAttribute("data-custom-block", "true");
        mainEl.appendChild(sec);
      }
      renderCustomBlock(sec, b);
    });
  }

  const brandNameEl = document.querySelector(".brand-mark > span:first-child");
  if (brandNameEl && data.hero?.name) {
    brandNameEl.textContent = data.hero.name;
  }

  const order = Array.isArray(data.sectionOrder) ? data.sectionOrder : [];
  const hiddenMap = data.hiddenSections || {};
  document.querySelectorAll("#site-nav a").forEach((link) => {
    const targetId = (link.getAttribute("href") || "").replace(/^#/, "");
    if (targetId) {
      link.classList.toggle("hidden", Boolean(hiddenMap[targetId]));
    }
  });
  if (mainEl && order.length > 0) {
    order.forEach((secId) => {
      const el = document.getElementById(secId);
      if (el) mainEl.appendChild(el);
    });
    let altFlag = false;
    Array.from(mainEl.children).forEach((el) => {
      const isHidden = Boolean(hiddenMap[el.id]);
      el.classList.toggle("hidden", isHidden);
      if (el.id !== "hero-section" && !isHidden) {
        el.classList.toggle("section-alt", altFlag);
        altFlag = !altFlag;
      }
    });
  }

  const hiddenSub = data.hiddenSubBlocks || {};
  renderHero(document.getElementById("hero-section"), data.hero, hiddenSub, data.qrCard);
  renderAbout(document.getElementById("about"), data.about, hiddenSub);
  renderExpertise(document.getElementById("expertise"), data.expertise, hiddenSub);
  renderProjects(document.getElementById("projects"), data.projects, data.videos, hiddenSub, data.theme?.sectionTitles || {});
  renderSocialProof(document.getElementById("trust-section"), data.socialProof, hiddenSub);
  renderCredentials(document.getElementById("credentials"), data.credentials, hiddenSub);
  renderPhilosophy(document.getElementById("philosophy-section"), data.philosophy);
  renderCooperation(document.getElementById("cooperation-section"), data.cooperation, hiddenSub);
  renderContact(document.getElementById("contact"), data.contact, hiddenSub);
  applyScrollRevealTargets();
}

let revealObserver = null;

function applyScrollRevealTargets() {
  const mainEl = document.getElementById("top");
  if (!mainEl) return;
  if (!revealObserver && "IntersectionObserver" in window) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );
  }

  const targets = mainEl.querySelectorAll(
    "section:not(#hero-section), .expertise-card, .project-card, .video-card, .testimonial-card, .process-step, .story-card, .cred-panel"
  );
  targets.forEach((el, idx) => {
    if (el.dataset.revealBound) return;
    el.dataset.revealBound = "1";
    el.classList.add("reveal");
    if (!el.matches("section")) {
      el.style.setProperty("--reveal-delay", `${(idx % 3) * 80}ms`);
    }
    if (revealObserver) {
      revealObserver.observe(el);
    } else {
      el.classList.add("is-visible");
    }
  });
}

function initScrollProgress() {
  const bar = document.getElementById("scroll-progress");
  if (!bar) return;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0;
    bar.style.width = `${pct}%`;
  };
  window.addEventListener("scroll", update, { passive: true });
  update();
}

function initBackToTop() {
  const btn = document.getElementById("back-to-top");
  if (!btn) return;
  const onScroll = () => {
    btn.classList.toggle("visible", window.scrollY > 360);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

function initMobileNav() {
  const navToggle = document.getElementById("nav-toggle");
  const siteNav = document.getElementById("site-nav");
  if (!navToggle || !siteNav) return;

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

function initCopyProtection() {
  const isEditable = (target) =>
    target instanceof Element && Boolean(target.closest("input, textarea, select"));

  document.addEventListener("contextmenu", (e) => {
    if (!isEditable(e.target)) e.preventDefault();
  });

  document.addEventListener("copy", (e) => {
    if (!isEditable(e.target)) e.preventDefault();
  });

  document.addEventListener("cut", (e) => {
    if (!isEditable(e.target)) e.preventDefault();
  });

  document.addEventListener("dragstart", (e) => {
    if (e.target instanceof HTMLImageElement || !isEditable(e.target)) {
      e.preventDefault();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (isEditable(e.target)) return;
    const mod = e.ctrlKey || e.metaKey;
    if (mod && ["c", "x", "a", "s", "u"].includes(e.key.toLowerCase())) {
      e.preventDefault();
    }
  });
}

function initDigitalCardTrigger() {
  const hero = document.getElementById("hero-section");
  if (!hero) return;
  const open = () => {
    if (latestSiteData) {
      trackAnalyticsEvent("qr_open", "digital_card", "首頁開啟 3D 數位名片");
      openDigitalCardModal(latestSiteData, {
        onFlip: (isBack) => {
          if (isBack) trackAnalyticsEvent("qr_open", "modal_flip_qr", "名片彈窗翻面看 QR");
        },
        onAction: (act) => {
          if (act === "vcf") trackAnalyticsEvent("contact_click", "modal_vcf", "名片彈窗下載聯絡人 (.vcf)");
          else if (act === "spotlight") trackAnalyticsEvent("qr_open", "modal_spotlight", "名片彈窗現場亮碼");
          else if (act === "share") trackAnalyticsEvent("qr_open", "modal_share", "名片彈窗分享名片");
        }
      });
    }
  };
  hero.addEventListener("click", (e) => {
    if (e.target.closest("[data-open-digital-card]")) {
      open();
    }
  });
  hero.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.closest("[data-open-digital-card]")) {
      e.preventDefault();
      open();
    }
  });
}

function initAnalyticsClickTracking() {
  const mainEl = document.getElementById("top");
  if (!mainEl) return;
  mainEl.addEventListener("click", (e) => {
    const projectLink = e.target.closest(".project-card .project-link");
    if (projectLink) {
      const card = projectLink.closest(".project-card");
      const title = card?.querySelector("h3")?.textContent?.trim() || projectLink.getAttribute("href") || "作品連結";
      const id = (projectLink.getAttribute("href") || title).slice(0, 80);
      trackAnalyticsEvent("project_click", id, title);
      return;
    }

    const socialTile = e.target.closest(".social-tile");
    if (socialTile) {
      const label = socialTile.getAttribute("aria-label") || socialTile.getAttribute("title") || "社群連結";
      trackAnalyticsEvent("social_click", label, label);
      return;
    }

    if (e.target.closest("#copy-email-btn")) {
      trackAnalyticsEvent("contact_click", "copy_email", "複製聯絡信箱");
    }
  });

  mainEl.addEventListener("submit", (e) => {
    if (e.target && e.target.id === "contact-form") {
      trackAnalyticsEvent("contact_click", "contact_form", "送出合作諮詢表單");
    }
  });
}

function isSearchCrawlerOrReducedMotion() {
  const ua = navigator.userAgent || "";
  const isBot =
    /bot|googlebot|google-inspectiontool|adsbot|bingbot|crawler|spider|slurp|duckduckbot|baiduspider|yandex|facebookexternalhit|twitterbot|line-poker|linkedinbot|lighthouse|pagespeed|chrome-lighthouse/i.test(
      ua
    );
  const reducedMotion = Boolean(
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  return isBot || reducedMotion;
}

function getPrerenderedSiteData() {
  try {
    const el = document.getElementById("prerendered-site-data");
    if (!el || !el.textContent) return null;
    const parsed = JSON.parse(el.textContent);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

async function bootstrap() {
  const skipAnimations = isSearchCrawlerOrReducedMotion();
  if (!skipAnimations) {
    document.body.classList.add("has-scroll-reveal");
  }
  initMobileNav();
  initScrollProgress();
  initBackToTop();
  initCopyProtection();
  initDigitalCardTrigger();
  initAnalyticsClickTracking();
  initPwa();

  const verEl = document.getElementById("app-version");
  if (verEl) verEl.textContent = APP_VERSION;

  const prerendered = getPrerenderedSiteData();
  const bootData = pickFreshestBootContent(prerendered);

  let loader = null;
  if (skipAnimations) {
    const loaderEl = document.getElementById("site-loader");
    if (loaderEl) loaderEl.remove();
  } else {
    loader = mountSiteLoader(bootData);
  }

  renderAllSections(bootData);
  if (loader) loader.finish();

  const liveSync = subscribePublicContentUpdates(
    (nextData) => {
      renderAllSections(nextData);
    },
    () => latestSiteData
  );

  const remote = await fetchPublicSiteContent();
  if (remote && JSON.stringify(remote.data) !== JSON.stringify(bootData)) {
    renderAllSections(remote.data);
    liveSync.syncBaseline(remote.data);
  }

  // 非阻塞啟動訪客在線心跳與瀏覽統計
  initPublicAnalytics().catch(() => {});
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrap);
} else {
  bootstrap();
}
