import {
  getCachedOrDefaultSiteContent,
  fetchPublicSiteContent
} from "./services/firebase-service.js";
import { initPwa } from "./services/pwa-service.js";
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

function renderAllSections(data) {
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

  const order = Array.isArray(data.sectionOrder) ? data.sectionOrder : [];
  const hiddenMap = data.hiddenSections || {};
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

  renderHero(document.getElementById("hero-section"), data.hero);
  renderAbout(document.getElementById("about"), data.about);
  renderExpertise(document.getElementById("expertise"), data.expertise);
  renderProjects(document.getElementById("projects"), data.projects, data.videos);
  renderSocialProof(document.getElementById("trust-section"), data.socialProof);
  renderCredentials(document.getElementById("credentials"), data.credentials);
  renderPhilosophy(document.getElementById("philosophy-section"), data.philosophy);
  renderCooperation(document.getElementById("cooperation-section"), data.cooperation);
  renderContact(document.getElementById("contact"), data.contact);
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

async function bootstrap() {
  initMobileNav();
  initCopyProtection();
  initPwa();

  const verEl = document.getElementById("app-version");
  if (verEl) verEl.textContent = APP_VERSION;

  const initial = getCachedOrDefaultSiteContent();
  renderAllSections(initial.data);

  const remote = await fetchPublicSiteContent();
  if (remote && JSON.stringify(remote.data) !== JSON.stringify(initial.data)) {
    renderAllSections(remote.data);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrap);
} else {
  bootstrap();
}
