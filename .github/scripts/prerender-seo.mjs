#!/usr/bin/env node
/**
 * Build-time SEO Pre-renderer for weihao-wang.web.app
 *
 * Fetches the latest published CMS content from Firestore (`siteContent/main`),
 * falls back cleanly to `public/js/data/default-content.js` if unreachable,
 * renders every visible section into `public/index.html` using the exact same
 * render modules as the browser, updates JSON-LD structured data (Person,
 * WebSite, ItemList, FAQPage), embeds the hydration snapshot, and refreshes
 * `public/sitemap.xml` lastmod.
 */

import fs from "node:fs/promises";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { APP_VERSION } from "../../public/js/config/version.js";
import { DEFAULT_SITE_CONTENT } from "../../public/js/data/default-content.js";
import {
  FIREBASE_CONFIG,
  FIRESTORE_COLLECTION,
  FIRESTORE_DOC_ID
} from "../../public/js/config/firebase-config.js";
import { renderHero } from "../../public/js/modules/render-hero.js";
import { renderAbout } from "../../public/js/modules/render-about.js";
import { renderExpertise } from "../../public/js/modules/render-expertise.js";
import { renderProjects } from "../../public/js/modules/render-projects.js";
import { renderCredentials } from "../../public/js/modules/render-credentials.js";
import { renderSocialProof, renderCooperation } from "../../public/js/modules/render-trust.js";
import { renderPhilosophy, renderContact } from "../../public/js/modules/render-contact.js";
import { renderCustomBlock } from "../../public/js/modules/render-custom-blocks.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const INDEX_HTML_PATH = path.join(REPO_ROOT, "public/index.html");
const ADMIN_HTML_PATH = path.join(REPO_ROOT, "public/admin.html");
const CARD_HTML_PATH = path.join(REPO_ROOT, "public/card.html");
const SW_JS_PATH = path.join(REPO_ROOT, "public/sw.js");
const VERSION_JSON_PATH = path.join(REPO_ROOT, "public/version.json");
const SITEMAP_XML_PATH = path.join(REPO_ROOT, "public/sitemap.xml");
const SITE_ORIGIN = "https://weihao-wang.web.app";

function resolveBuildId() {
  const envSha = (process.env.GITHUB_SHA || "").trim().slice(0, 7);
  const envRun = (process.env.GITHUB_RUN_NUMBER || "").trim();
  if (envSha && envRun) {
    return `${APP_VERSION}-${envSha}-r${envRun}`;
  }
  try {
    const localSha = execSync("git rev-parse --short HEAD", { cwd: REPO_ROOT, encoding: "utf8" }).trim();
    if (localSha) return `${APP_VERSION}-${localSha}`;
  } catch {
    // ignore
  }
  return APP_VERSION;
}

function stampHtmlBuildAssets(html, buildId) {
  let out = html;
  if (/<meta\s+name="app-build"\s+content="[^"]*"\s*\/?>/.test(out)) {
    out = out.replace(
      /<meta\s+name="app-build"\s+content="[^"]*"\s*\/?>/,
      `<meta name="app-build" content="${buildId}" />`
    );
  } else {
    out = out.replace(
      /<meta\s+name="viewport"[^>]*>/,
      (m) => `${m}\n  <meta name="app-build" content="${buildId}" />`
    );
  }
  out = out.replace(
    /href="(css\/(?:base|public|card|admin)\.css)(?:\?v=[^"]*)?"/g,
    `href="$1?v=${buildId}"`
  );
  out = out.replace(
    /src="(js\/(?:app|card|admin)\.js)(?:\?v=[^"]*)?"/g,
    `src="$1?v=${buildId}"`
  );
  return out;
}

function fromFirestoreValue(val) {
  if (!val || typeof val !== "object") return null;
  if ("stringValue" in val) return val.stringValue;
  if ("integerValue" in val) return Number(val.integerValue);
  if ("doubleValue" in val) return Number(val.doubleValue);
  if ("booleanValue" in val) return val.booleanValue;
  if ("timestampValue" in val) return val.timestampValue;
  if ("nullValue" in val) return null;
  if ("arrayValue" in val) {
    return (val.arrayValue.values || []).map(fromFirestoreValue);
  }
  if ("mapValue" in val) {
    const out = {};
    const fields = val.mapValue.fields || {};
    for (const k of Object.keys(fields).sort()) {
      out[k] = fromFirestoreValue(fields[k]);
    }
    return out;
  }
  return null;
}

function mergeWithDefaults(saved = {}) {
  const base = structuredClone(DEFAULT_SITE_CONTENT);
  return {
    ...base,
    ...saved,
    hero: {
      ...base.hero,
      ...(saved.hero || {}),
      socialLinks:
        saved.hero && Array.isArray(saved.hero.socialLinks)
          ? saved.hero.socialLinks
          : structuredClone(base.hero.socialLinks)
    },
    theme: {
      ...base.theme,
      ...(saved.theme || {})
    },
    mediaLibrary:
      saved.mediaLibrary && Array.isArray(saved.mediaLibrary.items) && saved.mediaLibrary.items.length > 0
        ? saved.mediaLibrary
        : structuredClone(base.mediaLibrary),
    videos:
      Array.isArray(saved.videos) && saved.videos.length > 0
        ? saved.videos
        : structuredClone(base.videos),
    socialProof:
      saved.socialProof && typeof saved.socialProof === "object"
        ? { ...structuredClone(base.socialProof), ...saved.socialProof }
        : structuredClone(base.socialProof),
    cooperation:
      saved.cooperation && typeof saved.cooperation === "object"
        ? { ...structuredClone(base.cooperation), ...saved.cooperation }
        : structuredClone(base.cooperation),
    customBlocks: Array.isArray(saved.customBlocks) ? saved.customBlocks : [],
    sectionOrder: (() => {
      const defaults = base.sectionOrder;
      const customIds = Array.isArray(saved.customBlocks)
        ? saved.customBlocks.map((b) => b && b.id).filter(Boolean)
        : [];
      const allowed = new Set([...defaults, ...customIds]);
      if (!Array.isArray(saved.sectionOrder) || saved.sectionOrder.length === 0) {
        return [...defaults, ...customIds];
      }
      const valid = saved.sectionOrder.filter((id) => allowed.has(id));
      const missing = [...defaults, ...customIds].filter((id) => !valid.includes(id));
      return [...valid, ...missing];
    })(),
    hiddenSections:
      saved.hiddenSections && typeof saved.hiddenSections === "object" && !Array.isArray(saved.hiddenSections)
        ? { ...saved.hiddenSections }
        : {},
    hiddenSubBlocks:
      saved.hiddenSubBlocks && typeof saved.hiddenSubBlocks === "object" && !Array.isArray(saved.hiddenSubBlocks)
        ? { ...saved.hiddenSubBlocks }
        : {},
    qrCard:
      saved.qrCard && typeof saved.qrCard === "object"
        ? { ...base.qrCard, ...saved.qrCard }
        : structuredClone(base.qrCard)
  };
}

async function fetchLiveFirestoreContent() {
  const url = `https://firestore.googleapis.com/v1/projects/${FIREBASE_CONFIG.projectId}/databases/(default)/documents/${FIRESTORE_COLLECTION}/${FIRESTORE_DOC_ID}`;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) {
      console.warn(`[prerender-seo] Firestore HTTP ${res.status}, falling back to default-content.js`);
      return { data: mergeWithDefaults({}), source: "default" };
    }
    const json = await res.json();
    if (!json || !json.fields) {
      console.warn("[prerender-seo] Empty Firestore document, falling back to default-content.js");
      return { data: mergeWithDefaults({}), source: "default" };
    }
    const parsed = {};
    for (const k of Object.keys(json.fields).sort()) {
      parsed[k] = fromFirestoreValue(json.fields[k]);
    }
    console.log("[prerender-seo] Loaded live Firestore siteContent/main");
    return { data: mergeWithDefaults(parsed), source: "firestore" };
  } catch (err) {
    console.warn(`[prerender-seo] Failed to fetch Firestore (${err.message}), falling back to default-content.js`);
    return { data: mergeWithDefaults({}), source: "default" };
  }
}

function createMockContainer() {
  return {
    innerHTML: "",
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    }
  };
}

function renderMainHtml(data) {
  const hiddenMap = data.hiddenSections || {};
  const hiddenSub = data.hiddenSubBlocks || {};
  const customBlocks = Array.isArray(data.customBlocks) ? data.customBlocks : [];
  const customMap = new Map(customBlocks.filter((b) => b && b.id).map((b) => [b.id, b]));
  const sectionOrder = Array.isArray(data.sectionOrder) && data.sectionOrder.length > 0
    ? data.sectionOrder
    : DEFAULT_SITE_CONTENT.sectionOrder;

  const builtInRenderers = {
    "hero-section": (c) => renderHero(c, data.hero, hiddenSub, data.qrCard),
    about: (c) => renderAbout(c, data.about, hiddenSub),
    expertise: (c) => renderExpertise(c, data.expertise, hiddenSub),
    projects: (c) => renderProjects(c, data.projects, data.videos, hiddenSub, data.theme?.sectionTitles || {}),
    "trust-section": (c) => renderSocialProof(c, data.socialProof, hiddenSub),
    credentials: (c) => renderCredentials(c, data.credentials, hiddenSub),
    "philosophy-section": (c) => renderPhilosophy(c, data.philosophy),
    "cooperation-section": (c) => renderCooperation(c, data.cooperation, hiddenSub),
    contact: (c) => renderContact(c, data.contact, hiddenSub)
  };

  let altFlag = false;
  const parts = [];

  for (const secId of sectionOrder) {
    const isHidden = Boolean(hiddenMap[secId]);
    const isHero = secId === "hero-section";
    const isCustom = customMap.has(secId);

    const container = createMockContainer();
    if (isCustom) {
      renderCustomBlock(container, customMap.get(secId));
    } else if (builtInRenderers[secId]) {
      builtInRenderers[secId](container);
    } else {
      continue;
    }

    const classes = [isHero ? "hero" : "section"];
    if (!isHero && !isHidden) {
      if (altFlag) classes.push("section-alt");
      altFlag = !altFlag;
    }
    if (isHidden) {
      classes.push("hidden");
    }

    const extraAttr = isCustom ? ' data-custom-block="true"' : "";
    parts.push(`    <section id="${secId}" class="${classes.join(" ")}"${extraAttr}>${container.innerHTML}</section>`);
  }

  return parts.join("\n");
}

function buildJsonLd(data) {
  const hiddenMap = data.hiddenSections || {};
  const hiddenSub = data.hiddenSubBlocks || {};

  const sameAs = new Set(["https://github.com/WANG-WEI-HAO"]);
  for (const link of data.hero?.socialLinks || []) {
    if (link?.url && /^https?:\/\//i.test(link.url)) {
      sameAs.add(link.url);
    }
  }
  if (data.contact?.githubUrl && /^https?:\/\//i.test(data.contact.githubUrl)) {
    sameAs.add(data.contact.githubUrl);
  }

  const knowsAbout = [
    "AI 自動化開發",
    "108 課綱資訊科技教學",
    "Google Apps Script",
    "Firebase",
    "Adobe Premiere 影像剪輯"
  ];
  for (const item of data.expertise?.items || []) {
    if (item?.title && !knowsAbout.includes(item.title)) {
      knowsAbout.push(item.title);
    }
  }

  const emailAddress = data.contact?.email || "1999wangweihao@gmail.com";
  const cleanHeroDesc = String(
    data.hero?.description ||
      "結合 AI 自動化開發、Adobe Premiere 影像剪輯接案與 108 課綱遊戲化資訊教學，把興趣變成專業，用科技點燃學習熱情。"
  )
    .replace(/影像拍攝與\s*Adobe Premiere\s*剪輯/g, "Adobe Premiere 影像剪輯")
    .replace(/影像拍攝與/g, "")
    .trim();

  const graph = [
    {
      "@type": "Person",
      "@id": `${SITE_ORIGIN}/#person`,
      name: data.hero?.portraitName || "王煒豪 Wei-Hao Wang",
      alternateName: "王煒豪老師",
      jobTitle: String(data.hero?.title || "AI 自動化與資訊科技教師")
        .replace(/^王煒豪\s*[｜|·\-]\s*/, "")
        .trim(),
      description: cleanHeroDesc,
      url: `${SITE_ORIGIN}/`,
      image: `${SITE_ORIGIN}/assets/icon-512.png`,
      email: `mailto:${emailAddress}`,
      sameAs: Array.from(sameAs),
      knowsAbout
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_ORIGIN}/#website`,
      name: "王煒豪老師｜AI 自動化與資訊科技教師",
      url: `${SITE_ORIGIN}/`,
      inLanguage: "zh-Hant",
      description: cleanHeroDesc,
      publisher: { "@id": `${SITE_ORIGIN}/#person` }
    }
  ];

  // Add ItemList for published projects
  if (!hiddenMap.projects && !hiddenSub["projects.cards"] && Array.isArray(data.projects) && data.projects.length > 0) {
    graph.push({
      "@type": "ItemList",
      name: data.theme?.sectionTitles?.projectsTitle || "線上作品與系統實績",
      itemListElement: data.projects
        .filter((p) => p && p.title)
        .map((p, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          item: {
            "@type": "CreativeWork",
            name: p.title,
            description: p.description || p.impact || "",
            ...(p.url && /^https?:\/\//i.test(p.url) ? { url: p.url } : {})
          }
        }))
    });
  }

  // Add FAQPage for visible FAQs (cooperation + custom FAQ blocks)
  const faqEntries = [];
  if (!hiddenMap["cooperation-section"] && !hiddenSub["cooperation.faq"]) {
    for (const f of data.cooperation?.faqs || []) {
      if (f?.q && f?.a) faqEntries.push({ q: f.q, a: f.a });
    }
  }
  for (const b of data.customBlocks || []) {
    if (b && b.type === "faq" && !hiddenMap[b.id]) {
      for (const item of b.items || []) {
        if (item?.q && item?.a) faqEntries.push({ q: item.q, a: item.a });
      }
    }
  }
  if (faqEntries.length > 0) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: faqEntries.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: f.a
        }
      }))
    });
  }

  return JSON.stringify(
    {
      "@context": "https://schema.org",
      "@graph": graph
    },
    null,
    2
  );
}

function replaceMarkedBlock(html, markerName, replacement) {
  const startTag = `<!-- SSR:${markerName}:START -->`;
  const endTag = `<!-- SSR:${markerName}:END -->`;
  const startIdx = html.indexOf(startTag);
  const endIdx = html.indexOf(endTag);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    throw new Error(`Missing SSR markers for ${markerName} in public/index.html`);
  }
  const before = html.slice(0, startIdx + startTag.length);
  const after = html.slice(endIdx);
  return `${before}\n${replacement}\n  ${after}`;
}

function safeJsonForHtmlScript(obj) {
  return JSON.stringify(obj)
    .replaceAll("<", "\\u003c")
    .replaceAll(">", "\\u003e")
    .replaceAll("&", "\\u0026")
    .replaceAll("\u2028", "\\u2028")
    .replaceAll("\u2029", "\\u2029");
}

function getTaiwanDateString() {
  const now = new Date();
  const taipei = new Date(now.getTime() + 8 * 60 * 60 * 1000);
  return taipei.toISOString().slice(0, 10);
}

async function main() {
  const { data, source } = await fetchLiveFirestoreContent();
  let html = await fs.readFile(INDEX_HTML_PATH, "utf8");

  // 1. Update JSON-LD structured data
  const jsonLdStr = buildJsonLd(data)
    .split("\n")
    .map((line) => `  ${line}`)
    .join("\n");
  html = replaceMarkedBlock(
    html,
    "JSONLD",
    `  <script type="application/ld+json">\n${jsonLdStr}\n  </script>`
  );

  // 2. Update <main> pre-rendered sections
  const mainInner = renderMainHtml(data);
  html = replaceMarkedBlock(html, "MAIN", mainInner);

  // 3. Embed hydration snapshot so app.js avoids flashing stale default-content.js
  const embeddedData = safeJsonForHtmlScript(data);
  html = replaceMarkedBlock(
    html,
    "DATA",
    `  <script id="prerendered-site-data" type="application/json">${embeddedData}</script>`
  );

  // 4. Sync <nav id="site-nav"> hidden classes with hiddenSections
  const hiddenMap = data.hiddenSections || {};
  html = html.replace(
    /(<nav id="site-nav"[^>]*>)([\s\S]*?)(<\/nav>)/,
    (_, openNav, navBody, closeNav) => {
      const updatedBody = navBody.replace(
        /(<a\s+href="#([^"]+)")(?:\s+class="hidden")?(>)/g,
        (__, prefix, targetId, close) =>
          hiddenMap[targetId] ? `${prefix} class="hidden"${close}` : `${prefix}${close}`
      );
      return `${openNav}${updatedBody}${closeNav}`;
    }
  );

  const buildId = resolveBuildId();
  html = stampHtmlBuildAssets(html, buildId);
  await fs.writeFile(INDEX_HTML_PATH, html, "utf8");
  console.log(`[prerender-seo] Updated public/index.html from ${source} (${Buffer.byteLength(html)} bytes, build=${buildId})`);

  // 4b. Sync public/card.html JSON-LD, embedded Firestore snapshot & build stamp
  try {
    let cardHtml = await fs.readFile(CARD_HTML_PATH, "utf8");
    const personObj = JSON.parse(buildJsonLd(data))["@graph"]?.[0];
    if (personObj && cardHtml.includes("<!-- SSR:CARD_JSONLD:START -->")) {
      const cardLd = JSON.stringify(
        {
          "@context": "https://schema.org",
          ...personObj,
          url: `${SITE_ORIGIN}/card`
        },
        null,
        2
      )
        .split("\n")
        .map((line) => `  ${line}`)
        .join("\n");
      cardHtml = replaceMarkedBlock(
        cardHtml,
        "CARD_JSONLD",
        `  <script type="application/ld+json">\n${cardLd}\n  </script>`
      );
    }
    if (cardHtml.includes("<!-- SSR:CARD_DATA:START -->")) {
      cardHtml = replaceMarkedBlock(
        cardHtml,
        "CARD_DATA",
        `  <script id="prerendered-site-data" type="application/json">${embeddedData}</script>`
      );
    }
    cardHtml = stampHtmlBuildAssets(cardHtml, buildId);
    await fs.writeFile(CARD_HTML_PATH, cardHtml, "utf8");
    console.log(`[prerender-seo] Updated public/card.html from ${source} (${Buffer.byteLength(cardHtml)} bytes)`);
  } catch (err) {
    console.warn(`[prerender-seo] Skipped card.html update: ${err.message}`);
  }

  // 4c. Stamp public/admin.html with the same buildId for forced CMS refresh
  try {
    let adminHtml = await fs.readFile(ADMIN_HTML_PATH, "utf8");
    adminHtml = stampHtmlBuildAssets(adminHtml, buildId);
    await fs.writeFile(ADMIN_HTML_PATH, adminHtml, "utf8");
    console.log(`[prerender-seo] Stamped public/admin.html build=${buildId}`);
  } catch (err) {
    console.warn(`[prerender-seo] Skipped admin.html stamp: ${err.message}`);
  }

  // 4d. Stamp public/sw.js with BUILD_ID so browsers always detect new SW deployments
  try {
    let swText = await fs.readFile(SW_JS_PATH, "utf8");
    if (/const APP_VERSION = "[^"]*";/.test(swText)) {
      swText = swText.replace(/const APP_VERSION = "[^"]*";/, `const APP_VERSION = "${APP_VERSION}";`);
    }
    if (/const BUILD_ID = "[^"]*";/.test(swText)) {
      swText = swText.replace(/const BUILD_ID = "[^"]*";/, `const BUILD_ID = "${buildId}";`);
    } else {
      swText = swText.replace(
        /const APP_VERSION = "[^"]*";/,
        `const APP_VERSION = "${APP_VERSION}";\nconst BUILD_ID = "${buildId}";`
      );
    }
    await fs.writeFile(SW_JS_PATH, swText, "utf8");
    console.log(`[prerender-seo] Stamped public/sw.js build=${buildId}`);
  } catch (err) {
    console.warn(`[prerender-seo] Skipped sw.js stamp: ${err.message}`);
  }

  // 4e. Write public/version.json for client-side force-update polling
  const versionManifest = {
    version: APP_VERSION,
    buildId,
    contentUpdatedAt: data.updatedAt || null
  };
  await fs.writeFile(VERSION_JSON_PATH, `${JSON.stringify(versionManifest, null, 2)}\n`, "utf8");
  console.log(`[prerender-seo] Wrote public/version.json (${buildId})`);

  // 5. Update all sitemap.xml lastmod entries
  try {
    let sitemap = await fs.readFile(SITEMAP_XML_PATH, "utf8");
    const today = getTaiwanDateString();
    sitemap = sitemap.replace(/<lastmod>[^<]*<\/lastmod>/g, `<lastmod>${today}</lastmod>`);
    await fs.writeFile(SITEMAP_XML_PATH, sitemap, "utf8");
    console.log(`[prerender-seo] Updated public/sitemap.xml lastmod -> ${today}`);
  } catch (err) {
    console.warn(`[prerender-seo] Skipped sitemap.xml update: ${err.message}`);
  }
}

main().catch((err) => {
  console.error("[prerender-seo] Fatal error:", err);
  process.exit(1);
});
