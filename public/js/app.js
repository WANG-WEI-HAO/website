import { loadSiteContent } from "./services/firebase-service.js";
import { initPwa } from "./services/pwa-service.js";
import { applyTheme } from "./modules/apply-theme.js";
import { renderHero } from "./modules/render-hero.js";
import { renderAbout } from "./modules/render-about.js";
import { renderExpertise } from "./modules/render-expertise.js";
import { renderProjects } from "./modules/render-projects.js";
import { renderCredentials } from "./modules/render-credentials.js";
import { renderPhilosophy, renderContact } from "./modules/render-contact.js";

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

async function bootstrap() {
  initMobileNav();
  initPwa();

  const { data } = await loadSiteContent();
  applyTheme(data.theme);

  renderHero(document.getElementById("hero-section"), data.hero);
  renderAbout(document.getElementById("about"), data.about);
  renderExpertise(document.getElementById("expertise"), data.expertise);
  renderProjects(document.getElementById("projects"), data.projects);
  renderCredentials(document.getElementById("credentials"), data.credentials);
  renderPhilosophy(document.getElementById("philosophy-section"), data.philosophy);
  renderContact(document.getElementById("contact"), data.contact);
}

document.addEventListener("DOMContentLoaded", bootstrap);
