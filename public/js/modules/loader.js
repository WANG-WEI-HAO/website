/**
 * 全站酷炫載入動畫模組（支援 CMS 自訂樣式、背景、文字與時長）
 */

const DURATION_MAP = {
  fast: 700,
  normal: 1200,
  cinematic: 1850
};

export const LOADER_STYLE_OPTIONS = [
  { value: "orbit", label: "星軌能量環（雙環旋轉＋霓虹光暈）" },
  { value: "cyber-grid", label: "科技矩陣掃描（雷射掃描線＋HUD）" },
  { value: "curtain-split", label: "雙幕拉開（對開布幕＋立體徽章）" },
  { value: "typewriter", label: "終端機開機（打字機游標序列）" },
  { value: "minimal-pulse", label: "極簡呼吸光環（柔和脈衝）" },
  { value: "none", label: "關閉載入動畫" }
];

export const LOADER_BG_OPTIONS = [
  { value: "brand-dark", label: "深邃科技暗幕（高對比發光）" },
  { value: "brand-gradient", label: "品牌主色漸層光暈" },
  { value: "light-clean", label: "跟隨網頁淺色底" }
];

export const LOADER_DURATION_OPTIONS = [
  { value: "fast", label: "極速俐落（約 0.7 秒）" },
  { value: "normal", label: "標準流暢（約 1.2 秒）" },
  { value: "cinematic", label: "電影感開場（約 1.8 秒）" }
];

function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function normalizeLoaderConfig(data) {
  const raw = data?.theme?.loader || {};
  const style = raw.style || "orbit";
  const enabled = raw.enabled !== false && style !== "none";
  return {
    enabled,
    style,
    bgMode: raw.bgMode || "brand-dark",
    title: raw.title || data?.hero?.name || "王煒豪 Wei-Hao Wang",
    subtitle: raw.subtitle || "把興趣變成專業 · AI × 資訊科技",
    duration: raw.duration || "normal",
    showLogo: raw.showLogo !== false
  };
}

function buildLoaderMarkup(cfg, { preview = false } = {}) {
  const logoImg = cfg.showLogo
    ? `<img class="sl-logo" src="assets/icon-192.png" alt="Logo" width="76" height="76" />`
    : `<div class="sl-monogram">${escapeHtml((cfg.title || "W").slice(0, 1))}</div>`;

  const titleHtml = `<div class="sl-title">${escapeHtml(cfg.title)}</div>`;
  const subHtml = cfg.subtitle ? `<div class="sl-subtitle">${escapeHtml(cfg.subtitle)}</div>` : "";
  const previewHint = preview
    ? `<div class="sl-preview-hint">✨ 預覽模式（點擊任意處可提前關閉）</div>`
    : "";

  if (cfg.style === "curtain-split") {
    return `
      <div class="sl-curtain sl-curtain-top"></div>
      <div class="sl-curtain sl-curtain-bottom"></div>
      <div class="sl-stage sl-curtain-center">
        <div class="sl-badge-wrap">${logoImg}</div>
        ${titleHtml}
        ${subHtml}
        <div class="sl-bar"><span class="sl-bar-fill"></span></div>
        ${previewHint}
      </div>
    `;
  }

  if (cfg.style === "cyber-grid") {
    return `
      <div class="sl-grid-bg" aria-hidden="true"></div>
      <div class="sl-stage sl-cyber-card">
        <span class="sl-corner sl-tl"></span>
        <span class="sl-corner sl-tr"></span>
        <span class="sl-corner sl-bl"></span>
        <span class="sl-corner sl-br"></span>
        <div class="sl-scan-box">
          ${logoImg}
          <span class="sl-scanline"></span>
        </div>
        <div class="sl-hud-tag">SYSTEM_INIT // AI_EDU</div>
        ${titleHtml}
        ${subHtml}
        <div class="sl-bar"><span class="sl-bar-fill"></span></div>
        ${previewHint}
      </div>
    `;
  }

  if (cfg.style === "typewriter") {
    return `
      <div class="sl-stage sl-terminal">
        <div class="sl-term-head">
          <span class="sl-dot r"></span>
          <span class="sl-dot y"></span>
          <span class="sl-dot g"></span>
          <span class="sl-term-cmd">boot://weihao-wang.web.app</span>
        </div>
        <div class="sl-term-body">
          ${cfg.showLogo ? `<div class="sl-term-logo">${logoImg}</div>` : ""}
          <div class="sl-term-line">
            <span class="sl-prompt">&gt;_</span>
            <span class="sl-type-text" style="--chars:${Math.max(8, cfg.title.length)}">${escapeHtml(cfg.title)}</span>
          </div>
          ${subHtml}
          <div class="sl-bar"><span class="sl-bar-fill"></span></div>
        </div>
        ${previewHint}
      </div>
    `;
  }

  if (cfg.style === "minimal-pulse") {
    return `
      <div class="sl-stage">
        <div class="sl-pulse-wrap">
          <span class="sl-pulse-ring"></span>
          <span class="sl-pulse-ring sl-pulse-ring-2"></span>
          ${logoImg}
        </div>
        ${titleHtml}
        ${subHtml}
        <div class="sl-bar"><span class="sl-bar-fill"></span></div>
        ${previewHint}
      </div>
    `;
  }

  // Default: "orbit"
  return `
    <div class="sl-glow-orb" aria-hidden="true"></div>
    <div class="sl-stage">
      <div class="sl-orbit-wrap">
        <span class="sl-ring sl-ring-outer"></span>
        <span class="sl-ring sl-ring-inner"></span>
        ${logoImg}
      </div>
      ${titleHtml}
      ${subHtml}
      <div class="sl-bar"><span class="sl-bar-fill"></span></div>
      ${previewHint}
    </div>
  `;
}

export function mountSiteLoader(data, { preview = false } = {}) {
  const cfg = normalizeLoaderConfig(data);
  let el = document.getElementById("site-loader");

  if (!preview && !cfg.enabled) {
    if (el) el.remove();
    return { finish: async () => {} };
  }

  if (preview && cfg.style === "none") {
    cfg.style = "orbit";
  }

  const durationMs = DURATION_MAP[cfg.duration] || DURATION_MAP.normal;
  const startedAt = performance.now();

  if (!el) {
    el = document.createElement("div");
    el.id = "site-loader";
    document.body.appendChild(el);
  }

  el.className = `site-loader loader-style-${cfg.style} loader-bg-${cfg.bgMode}`;
  el.style.setProperty("--loader-duration", `${durationMs}ms`);
  el.setAttribute("aria-hidden", preview ? "false" : "true");
  el.innerHTML = buildLoaderMarkup(cfg, { preview });

  let closed = false;
  const closeNow = () => {
    if (closed) return Promise.resolve();
    closed = true;
    el.classList.add("is-leaving");
    return new Promise((resolve) => {
      setTimeout(() => {
        el.remove();
        resolve();
      }, 540);
    });
  };

  if (preview) {
    el.style.cursor = "pointer";
    el.addEventListener("click", () => closeNow(), { once: true });
    setTimeout(() => closeNow(), durationMs);
  }

  return {
    finish: async () => {
      if (closed) return;
      const elapsed = performance.now() - startedAt;
      const remaining = Math.max(0, durationMs - elapsed);
      if (remaining > 0) {
        await new Promise((r) => setTimeout(r, remaining));
      }
      await closeNow();
    }
  };
}
