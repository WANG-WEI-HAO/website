import { applyTheme } from "./apply-theme.js";
import { resolveImageUrl } from "./media-utils.js";
import { SOCIAL_PLATFORMS, SOCIAL_STYLES, getSocialTileInlineStyle } from "./social-icons.js";
import { renderHero } from "./render-hero.js";
import { renderAbout } from "./render-about.js";
import { renderExpertise } from "./render-expertise.js";
import { renderProjects } from "./render-projects.js";
import { renderSocialProof, renderCooperation } from "./render-trust.js";
import { renderCredentials } from "./render-credentials.js";
import { renderPhilosophy, renderContact } from "./render-contact.js";
import { renderCustomBlock } from "./render-custom-blocks.js";

function escapeAttr(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

const THEME_PRESETS = {
  "warm-edu": {
    label: "暖陽教育科技（預設）",
    primaryColor: "#1f6b63",
    accentColor: "#c75b39",
    pageBgColor: "#faf8f4",
    tintBgColor: "#eef5f3"
  },
  "deep-ocean": {
    label: "沉穩深海藍",
    primaryColor: "#1e4e79",
    accentColor: "#d97706",
    pageBgColor: "#f5f7fa",
    tintBgColor: "#e8f0f8"
  },
  "forest-sage": {
    label: "森林墨綠",
    primaryColor: "#2d5a3c",
    accentColor: "#b45309",
    pageBgColor: "#f6f8f5",
    tintBgColor: "#eaf2ec"
  },
  "modern-slate": {
    label: "現代極簡灰",
    primaryColor: "#27272a",
    accentColor: "#0f766e",
    pageBgColor: "#f8f9fa",
    tintBgColor: "#f1f5f9"
  }
};

const TABS = [
  { id: "props", label: "屬性" },
  { id: "layout", label: "區段" },
  { id: "media", label: "媒體" },
  { id: "theme", label: "主題" }
];

const PROP_SECTIONS = [
  { id: "hero", label: "首頁 Hero 與社群按鈕" },
  { id: "about", label: "關於我（故事）" },
  { id: "expertise", label: "教學專長與亮點" },
  { id: "projects", label: "線上作品與網站" },
  { id: "videos", label: "影音剪輯作品" },
  { id: "trust", label: "見證與合作流程" },
  { id: "credentials", label: "學經歷與專業認證" },
  { id: "contact", label: "教學理念與聯絡" }
];

const SECTION_META = {
  "hero-section": { label: "首頁 Hero", prop: "hero", previewId: "preview-hero", baseClass: "hero" },
  about: { label: "關於我（故事）", prop: "about", previewId: "preview-about", baseClass: "section" },
  expertise: { label: "教學專長", prop: "expertise", previewId: "preview-expertise", baseClass: "section" },
  projects: { label: "線上作品與影音", prop: "projects", previewId: "preview-projects", baseClass: "section" },
  "trust-section": { label: "合作足跡與回饋", prop: "trust", previewId: "preview-trust", baseClass: "section" },
  credentials: { label: "學經歷與認證", prop: "credentials", previewId: "preview-credentials", baseClass: "section" },
  "philosophy-section": { label: "教學理念橫幅", prop: "contact", previewId: "preview-philosophy", baseClass: "section" },
  "cooperation-section": { label: "合作流程與 FAQ", prop: "trust", previewId: "preview-cooperation", baseClass: "section" },
  contact: { label: "聯絡合作表單", prop: "contact", previewId: "preview-contact", baseClass: "section" }
};

const DEFAULT_SECTION_ORDER = Object.keys(SECTION_META);

const CUSTOM_BLOCK_TYPES = [
  { type: "richtext", label: "文字方塊", icon: "📝" },
  { type: "split", label: "圖文並茂", icon: "🖼️" },
  { type: "image", label: "單張圖片", icon: "📷" },
  { type: "cta", label: "行動按鈕", icon: "🔘" },
  { type: "faq", label: "問答清單", icon: "❓" },
  { type: "divider", label: "分隔線", icon: "➖" }
];

export function mountAdminEditor(container, initialData, options) {
  let state = structuredClone(initialData);
  if (!state.theme) {
    state.theme = {
      preset: "warm-edu",
      ...THEME_PRESETS["warm-edu"],
      radiusStyle: "rounded",
      bannerHeight: 440,
      bannerScrim: "medium"
    };
  }
  if (!state.mediaLibrary) {
    state.mediaLibrary = { driveFolderUrl: "", items: [] };
  }
  if (!Array.isArray(state.customBlocks)) {
    state.customBlocks = [];
  }
  const customIds = state.customBlocks.map((b) => b && b.id).filter(Boolean);
  const allowedSectionIds = new Set([...DEFAULT_SECTION_ORDER, ...customIds]);
  if (!Array.isArray(state.sectionOrder) || state.sectionOrder.length === 0) {
    state.sectionOrder = [...DEFAULT_SECTION_ORDER, ...customIds];
  } else {
    const valid = state.sectionOrder.filter((id) => allowedSectionIds.has(id));
    const missing = [...DEFAULT_SECTION_ORDER, ...customIds].filter((id) => !valid.includes(id));
    state.sectionOrder = [...valid, ...missing];
  }
  if (!state.hiddenSections || typeof state.hiddenSections !== "object") {
    state.hiddenSections = {};
  }

  let activeTab = "props";
  let activeSection = "hero";
  let currentViewport = "desktop";

  const undoStack = [];
  const redoStack = [];
  let lastInputSnapshotAt = 0;
  let toastTimer = null;

  function showToast(msg) {
    if (!msg) return;
    let el = document.querySelector(".ed-toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "ed-toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.remove();
      toastTimer = null;
    }, 2400);
  }

  function notifyHistory() {
    if (typeof options.onHistoryChange === "function") {
      options.onHistoryChange({
        canUndo: undoStack.length > 0,
        canRedo: redoStack.length > 0
      });
    }
  }

  function pushSnapshot(isTypingBurst = false) {
    const now = Date.now();
    if (isTypingBurst && now - lastInputSnapshotAt < 1200 && undoStack.length > 0) {
      lastInputSnapshotAt = now;
      return;
    }
    lastInputSnapshotAt = now;
    undoStack.push(structuredClone(state));
    if (undoStack.length > 40) undoStack.shift();
    redoStack.length = 0;
    notifyHistory();
  }

  function undo() {
    if (undoStack.length === 0) return;
    redoStack.push(structuredClone(state));
    state = undoStack.pop();
    notifyHistory();
    markDirty();
    render();
    showToast("已復原上一步");
  }

  function redo() {
    if (redoStack.length === 0) return;
    undoStack.push(structuredClone(state));
    state = redoStack.pop();
    notifyHistory();
    markDirty();
    render();
    showToast("已重做變更");
  }

  function moveSectionOrder(fromId, toId) {
    if (!fromId || !toId || fromId === toId) return;
    const order = [...state.sectionOrder];
    const fromIdx = order.indexOf(fromId);
    const toIdx = order.indexOf(toId);
    if (fromIdx === -1 || toIdx === -1) return;
    pushSnapshot();
    const [moved] = order.splice(fromIdx, 1);
    order.splice(toIdx, 0, moved);
    state.sectionOrder = order;
    markDirty();
    render();
    showToast("已調整區塊順序");
  }

  function highlightActiveSection() {
    const frame = container.querySelector("#ed-canvas-frame");
    if (!frame) return;
    frame.querySelectorAll(".ed-section-active").forEach((el) => el.classList.remove("ed-section-active"));
    if (activeTab !== "props") return;
    if (activeSection === "videos") {
      frame.querySelector(".videos-block")?.classList.add("ed-section-active");
      return;
    }
    frame.querySelectorAll(`[data-jump-tab="${activeSection}"]`).forEach((el) => {
      el.classList.add("ed-section-active");
    });
  }

  function injectSectionOverlays() {
    const frame = container.querySelector("#ed-canvas-frame");
    if (!frame) return;
    const customMap = new Map((state.customBlocks || []).map((b) => [b.id, b]));
    const order = state.sectionOrder || [];
    order.forEach((secId, idx) => {
      const meta = SECTION_META[secId];
      const cb = customMap.get(secId);
      const previewId = meta ? meta.previewId : secId;
      const el = container.querySelector(`#${previewId}`);
      if (!el || (!meta && !cb)) return;

      el.querySelectorAll(":scope > .ed-sec-type-tag, :scope > .ed-sec-toolbar").forEach((n) => n.remove());

      const label = meta ? meta.label : `自訂：${cb.title || cb.type}`;
      const editTarget = meta ? meta.prop : secId;
      const isHidden = Boolean(state.hiddenSections[secId]);

      const tag = document.createElement("span");
      tag.className = "ed-sec-type-tag";
      tag.textContent = isHidden ? `${label}（已隱藏）` : label;

      const tb = document.createElement("div");
      tb.className = "ed-sec-toolbar";
      tb.innerHTML = `
        <button type="button" class="ed-tb-btn" data-tb-edit="${escapeAttr(editTarget)}" title="編輯此區塊">編輯</button>
        <button type="button" class="ed-tb-btn" data-tb-up="${idx}" ${idx === 0 ? "disabled" : ""} title="上移">↑</button>
        <button type="button" class="ed-tb-btn" data-tb-down="${idx}" ${idx === order.length - 1 ? "disabled" : ""} title="下移">↓</button>
        <button type="button" class="ed-tb-btn" data-tb-toggle="${escapeAttr(secId)}" title="${isHidden ? "重新顯示" : "暫時隱藏"}">${isHidden ? "顯示" : "隱藏"}</button>
        ${cb ? `<button type="button" class="ed-tb-btn danger" data-tb-del="${escapeAttr(secId)}" title="刪除此自訂區塊">刪除</button>` : ""}
      `;

      el.appendChild(tag);
      el.appendChild(tb);
    });
  }

  function renderPreview() {
    applyTheme(state.theme);
    const frame = container.querySelector("#ed-canvas-frame");
    const customMap = new Map((state.customBlocks || []).map((b) => [b.id, b]));
    if (frame) {
      const dropEnd = frame.querySelector("#canvas-drop-end");
      let altFlag = false;
      state.sectionOrder.forEach((secId) => {
        const meta = SECTION_META[secId];
        const previewId = meta ? meta.previewId : secId;
        const el = container.querySelector(`#${previewId}`);
        if (!el) return;
        if (dropEnd) {
          frame.insertBefore(el, dropEnd);
        } else {
          frame.appendChild(el);
        }
        const isHidden = Boolean(state.hiddenSections[secId]);
        el.classList.toggle("ed-sec-hidden-preview", isHidden);
        if (secId !== "hero-section") {
          el.classList.toggle("section-alt", altFlag);
          altFlag = !altFlag;
        }
      });
    }

    renderHero(container.querySelector("#preview-hero"), state.hero);
    renderAbout(container.querySelector("#preview-about"), state.about);
    renderExpertise(container.querySelector("#preview-expertise"), state.expertise);
    renderProjects(container.querySelector("#preview-projects"), state.projects, state.videos);
    renderSocialProof(container.querySelector("#preview-trust"), state.socialProof);
    renderCredentials(container.querySelector("#preview-credentials"), state.credentials);
    renderPhilosophy(container.querySelector("#preview-philosophy"), state.philosophy);
    renderCooperation(container.querySelector("#preview-cooperation"), state.cooperation);
    renderContact(container.querySelector("#preview-contact"), state.contact);

    customMap.forEach((block, id) => {
      renderCustomBlock(container.querySelector(`#${id}`), block);
    });

    injectSectionOverlays();
    highlightActiveSection();
  }

  function switchTab(nextTarget) {
    if (!nextTarget) return;
    if (["props", "layout", "media", "theme"].includes(nextTarget)) {
      activeTab = nextTarget;
    } else {
      activeTab = "props";
      activeSection = nextTarget;
    }
    container.querySelectorAll(".admin-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-tab") === activeTab);
    });
    const panel = container.querySelector("#editor-panel");
    if (panel) {
      panel.innerHTML = renderTabBody();
      panel.scrollTop = 0;
      bindInspectorEvents();
    }
    highlightActiveSection();
  }

  function render() {
    const prevCanvasScroll = container.querySelector("#ed-canvas-scroll")?.scrollTop || 0;
    const prevInspectorScroll = container.querySelector("#editor-panel")?.scrollTop || 0;

    const tabsHtml = TABS.map(
      (t) =>
        `<button type="button" class="admin-tab ${t.id === activeTab ? "active" : ""}" data-tab="${t.id}">${t.label}</button>`
    ).join("");

    const customMap = new Map((state.customBlocks || []).map((b) => [b.id, b]));
    const sectionsHtml = state.sectionOrder
      .map((secId) => {
        const meta = SECTION_META[secId];
        if (meta) {
          return `<section id="${meta.previewId}" class="${meta.baseClass}" data-section-id="${secId}" data-jump-tab="${meta.prop}" draggable="true" title="點擊編輯「${meta.label}」，或拖曳上下調整順序"></section>`;
        }
        const cb = customMap.get(secId);
        if (cb) {
          return `<section id="${secId}" class="section" data-section-id="${secId}" data-jump-tab="${secId}" draggable="true" title="點擊編輯「${escapeAttr(cb.title || "自訂區塊")}」，或拖曳上下調整順序"></section>`;
        }
        return "";
      })
      .join("");

    container.innerHTML = `
      <main class="ed-canvas-scroll" id="ed-canvas-scroll">
        <div class="ed-canvas-frame vp-${currentViewport}" id="ed-canvas-frame">
          <header class="site-header">
            <div class="container header-inner">
              <span class="brand-mark"><span class="ed-brand-name">${escapeAttr(state.hero?.name || "王煒豪")}</span><span class="brand-en">Wei-Hao Wang</span></span>
              <nav class="site-nav">
                <a href="#preview-about">關於我</a>
                <a href="#preview-expertise">跨域專長</a>
                <a href="#preview-projects">作品網站</a>
                <a href="#preview-credentials">學經歷與認證</a>
                <a href="#preview-contact">聯絡合作</a>
              </nav>
            </div>
          </header>
          ${sectionsHtml}
          <div id="canvas-drop-end" class="ed-drop-end" title="點擊開啟區段與插入自訂區塊">
            <span>＋ 點擊此處插入自訂區塊（文字方塊、圖文並茂、按鈕、問答等）</span>
          </div>
        </div>
      </main>
      <aside class="ed-inspector" aria-label="CMS 編輯面板">
        <div class="ed-inspector-tabs">${tabsHtml}</div>
        <div class="ed-inspector-body" id="editor-panel">${renderTabBody()}</div>
        <div class="ed-inspector-footer">
          <button type="button" id="reset-default-btn" class="btn btn-secondary btn-sm">重設為預設內容</button>
          <button type="button" id="save-publish-btn" class="btn btn-primary btn-sm">儲存並發佈</button>
        </div>
      </aside>
    `;

    renderPreview();
    bindEvents();
    notifyHistory();

    const canvasEl = container.querySelector("#ed-canvas-scroll");
    const panelEl = container.querySelector("#editor-panel");
    if (canvasEl) canvasEl.scrollTop = prevCanvasScroll;
    if (panelEl) panelEl.scrollTop = prevInspectorScroll;
  }

  function renderTabBody() {
    if (activeTab === "layout") {
      const insertHtml = CUSTOM_BLOCK_TYPES.map(
        (b) =>
          `<button type="button" class="ed-insert-tile" data-insert-block="${b.type}"><span>${b.icon}</span><span>${b.label}</span></button>`
      ).join("");

      const customMap = new Map((state.customBlocks || []).map((b) => [b.id, b]));
      const itemsHtml = state.sectionOrder
        .map((secId, idx) => {
          const meta = SECTION_META[secId];
          const cb = customMap.get(secId);
          if (!meta && !cb) return "";
          const label = meta ? meta.label : `自訂：${cb.title || cb.type}`;
          const editTarget = meta ? meta.prop : secId;
          const isHidden = Boolean(state.hiddenSections[secId]);
          return `
            <div class="ed-layout-item ${isHidden ? "is-hidden" : ""}" data-layout-id="${secId}" draggable="true">
              <div class="ed-layout-title">
                <span class="ed-drag-handle" title="拖曳調整順序">⋮⋮</span>
                <span>${escapeAttr(label)}</span>
              </div>
              <div class="repeater-actions">
                <button type="button" class="btn btn-secondary btn-sm" data-sec-edit="${editTarget}" title="編輯此區內容">編輯</button>
                <button type="button" class="btn btn-secondary btn-sm" data-sec-toggle="${secId}">${isHidden ? "已隱藏" : "顯示中"}</button>
                <button type="button" class="btn btn-secondary btn-sm" data-sec-up="${idx}" ${idx === 0 ? "disabled" : ""}>↑</button>
                <button type="button" class="btn btn-secondary btn-sm" data-sec-down="${idx}" ${idx === state.sectionOrder.length - 1 ? "disabled" : ""}>↓</button>
                ${cb ? `<button type="button" class="btn btn-danger btn-sm" data-delete-custom-sec="${secId}">刪</button>` : ""}
              </div>
            </div>
          `;
        })
        .join("");

      return `
        <h2>＋ 插入自訂區塊</h2>
        <div class="ed-insert-grid">${insertHtml}</div>
        <h2>區段順序與顯示控制</h2>
        <p style="margin:0 0 12px; font-size:0.84rem; color:var(--text-secondary);">可直接拖曳下方項目（或在左側預覽畫布拖曳區塊）調整順序。</p>
        <div class="ed-layout-list">${itemsHtml}</div>
      `;
    }
    if (activeTab === "media") {
      const lib = state.mediaLibrary;
      const itemsHtml = (lib.items || [])
        .map((item, i) => {
          const previewSrc = resolveImageUrl(item.url, item.fallbackUrl || "");
          const isCurrentAvatar = state.hero.avatarUrl === item.url || state.hero.avatarUrl === item.fallbackUrl;
          const isCurrentBanner = state.philosophy.imageUrl === item.url || state.philosophy.imageUrl === item.fallbackUrl;
          return `
            <div class="media-card">
              <div class="media-thumb">
                <img src="${escapeAttr(previewSrc)}" alt="${escapeAttr(item.label)}" onerror="this.onerror=null;this.src='${escapeAttr(item.fallbackUrl || "")}';" />
              </div>
              <div class="media-body">
                <div class="field-group" style="margin-bottom:8px;">
                  <label>素材名稱</label>
                  <input data-path="mediaLibrary.items.${i}.label" value="${escapeAttr(item.label)}" />
                </div>
                <div class="field-group" style="margin-bottom:10px;">
                  <label>Google Drive 連結或圖片網址</label>
                  <input data-path="mediaLibrary.items.${i}.url" value="${escapeAttr(item.url)}" placeholder="貼上 drive.google.com/file/d/... 連結" />
                </div>
                <div class="media-actions">
                  <button type="button" class="btn ${isCurrentAvatar ? "btn-primary" : "btn-secondary"} btn-sm" data-set-avatar="${i}">
                    ${isCurrentAvatar ? "✓ 目前大頭貼" : "設為大頭貼"}
                  </button>
                  <button type="button" class="btn ${isCurrentBanner ? "btn-primary" : "btn-secondary"} btn-sm" data-set-banner="${i}">
                    ${isCurrentBanner ? "✓ 目前橫幅" : "設為理念橫幅"}
                  </button>
                  <button type="button" class="btn btn-secondary btn-sm" data-set-story="${i}">設為故事圖</button>
                  <button type="button" class="btn btn-danger btn-sm" data-delete-media="${i}">刪除</button>
                </div>
              </div>
            </div>
          `;
        })
        .join("");

      return `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; gap:12px; flex-wrap:wrap;">
          <div>
            <h2 style="margin:0 0 4px;">雲端媒體圖庫（Google Drive 串接）</h2>
            <p style="margin:0; font-size:0.88rem; color:var(--text-secondary);">將照片放入雲端資料夾並設為「知道連結的任何人可檢視」，貼上檔案連結即可一鍵套用至網站。</p>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${lib.driveFolderUrl ? `<a href="${escapeAttr(lib.driveFolderUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">開啟雲端資料夾 ↗</a>` : ""}
            <button type="button" id="add-media-btn" class="btn btn-primary btn-sm">＋ 新增雲端圖片</button>
          </div>
        </div>
        <div class="field-group">
          <label>Google Drive 素材資料夾連結（方便團隊或複製模板者維護）</label>
          <input data-path="mediaLibrary.driveFolderUrl" value="${escapeAttr(lib.driveFolderUrl || "")}" placeholder="https://drive.google.com/drive/folders/..." />
        </div>
        <div class="media-grid">${itemsHtml}</div>
      `;
    }

    if (activeTab === "theme") {
      const t = state.theme;
      const presetBtns = Object.entries(THEME_PRESETS)
        .map(
          ([key, p]) => `
          <button type="button" class="preset-card ${t.preset === key ? "active" : ""}" data-preset="${key}">
            <span class="preset-swatches">
              <span style="background:${p.pageBgColor}"></span>
              <span style="background:${p.primaryColor}"></span>
              <span style="background:${p.accentColor}"></span>
            </span>
            <span>${p.label}</span>
          </button>
        `
        )
        .join("");

      return `
        <h2>外觀與主題樣式</h2>
        <div class="field-group">
          <label>一鍵套用主題配色</label>
          <div class="preset-grid">${presetBtns}</div>
        </div>
        <div class="field-grid">
          <div class="field-group">
            <label>主色調（按鈕與重點標記）</label>
            <input type="color" data-path="theme.primaryColor" value="${escapeAttr(t.primaryColor || "#1f6b63")}" style="height:42px; padding:4px;" />
          </div>
          <div class="field-group">
            <label>強調色（副標與分類標示）</label>
            <input type="color" data-path="theme.accentColor" value="${escapeAttr(t.accentColor || "#c75b39")}" style="height:42px; padding:4px;" />
          </div>
          <div class="field-group">
            <label>頁面背景底色</label>
            <input type="color" data-path="theme.pageBgColor" value="${escapeAttr(t.pageBgColor || "#faf8f4")}" style="height:42px; padding:4px;" />
          </div>
          <div class="field-group">
            <label>柔和區塊底色</label>
            <input type="color" data-path="theme.tintBgColor" value="${escapeAttr(t.tintBgColor || "#eef5f3")}" style="height:42px; padding:4px;" />
          </div>
          <div class="field-group">
            <label>卡片與按鈕圓角風格</label>
            <select data-path="theme.radiusStyle">
              <option value="sharp" ${t.radiusStyle === "sharp" ? "selected" : ""}>俐落微圓角</option>
              <option value="rounded" ${t.radiusStyle === "rounded" || !t.radiusStyle ? "selected" : ""}>溫潤圓角（預設）</option>
              <option value="pill" ${t.radiusStyle === "pill" ? "selected" : ""}>柔和膠囊圓角</option>
            </select>
          </div>
          <div class="field-group">
            <label>教學理念橫幅高度（px）</label>
            <select data-path="theme.bannerHeight">
              <option value="380" ${Number(t.bannerHeight) === 380 ? "selected" : ""}>精巧（380px）</option>
              <option value="440" ${Number(t.bannerHeight) === 440 || !t.bannerHeight ? "selected" : ""}>標準（440px）</option>
              <option value="500" ${Number(t.bannerHeight) === 500 ? "selected" : ""}>大氣（500px）</option>
            </select>
          </div>
          <div class="field-group">
            <label>橫幅右側文字遮罩濃度</label>
            <select data-path="theme.bannerScrim">
              <option value="light" ${t.bannerScrim === "light" ? "selected" : ""}>較透亮</option>
              <option value="medium" ${t.bannerScrim === "medium" || !t.bannerScrim ? "selected" : ""}>適中（預設）</option>
              <option value="dark" ${t.bannerScrim === "dark" ? "selected" : ""}>高對比深色</option>
            </select>
          </div>
        </div>
      `;
    }

    const sec = activeSection;
    const customOptions = (state.customBlocks || [])
      .map(
        (b) =>
          `<option value="${escapeAttr(b.id)}" ${b.id === sec ? "selected" : ""}>自訂：${escapeAttr(b.title || b.type)}</option>`
      )
      .join("");
    const switcherOptions =
      PROP_SECTIONS.map(
        (s) => `<option value="${s.id}" ${s.id === sec ? "selected" : ""}>${s.label}</option>`
      ).join("") + customOptions;
    const switcherHtml = `
      <div class="ed-prop-switcher">
        <label for="prop-section-select">編輯區塊</label>
        <select id="prop-section-select">${switcherOptions}</select>
      </div>
    `;

    const renderSectionProps = () => {
    if (sec.startsWith("custom-")) {
      const cIdx = (state.customBlocks || []).findIndex((b) => b.id === sec);
      if (cIdx !== -1) {
        const b = state.customBlocks[cIdx];
        const typeLabel = CUSTOM_BLOCK_TYPES.find((t) => t.type === b.type)?.label || b.type;
        const showImage = b.type === "split" || b.type === "image";
        const showBody = b.type !== "divider";
        const showBtn = b.type === "richtext" || b.type === "split" || b.type === "cta";
        const faqHtml =
          b.type === "faq"
            ? `
          <div style="display:flex; justify-content:space-between; align-items:center; margin:16px 0 10px;">
            <strong>問答項目</strong>
            <button type="button" class="btn btn-secondary btn-sm" data-add-custom-faq="${cIdx}">＋ 新增問答</button>
          </div>
          <div class="repeater-list">
            ${(b.items || [])
              .map(
                (item, qIdx) => `
              <div class="repeater-item">
                <div class="repeater-head">
                  <strong>Q${qIdx + 1}</strong>
                  <button type="button" class="btn btn-danger btn-sm" data-del-custom-faq="${cIdx}:${qIdx}">刪除</button>
                </div>
                <div class="field-group">
                  <label>問題</label>
                  <input data-path="customBlocks.${cIdx}.items.${qIdx}.q" value="${escapeAttr(item.q || "")}" />
                </div>
                <div class="field-group">
                  <label>回答</label>
                  <textarea rows="2" data-path="customBlocks.${cIdx}.items.${qIdx}.a">${escapeAttr(item.a || "")}</textarea>
                </div>
              </div>
            `
              )
              .join("")}
          </div>`
            : "";

        return `
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; gap:8px;">
            <h2 style="margin:0;">自訂區塊（${escapeAttr(typeLabel)}）</h2>
            <button type="button" class="btn btn-danger btn-sm" data-delete-custom-sec="${escapeAttr(b.id)}">刪除此區塊</button>
          </div>
          ${
            b.type === "divider"
              ? `<p style="color:var(--text-secondary); font-size:0.88rem;">此區塊為純視覺分隔線，可到「區段」分頁或直接在左側預覽拖曳調整位置。</p>`
              : `
            <div class="field-group">
              <label>區塊標題</label>
              <input data-path="customBlocks.${cIdx}.title" value="${escapeAttr(b.title || "")}" />
            </div>
            ${
              showBody
                ? `<div class="field-group"><label>內文說明</label><textarea rows="4" data-path="customBlocks.${cIdx}.body">${escapeAttr(b.body || "")}</textarea></div>`
                : ""
            }
            ${
              showImage
                ? `<div class="field-group"><label>圖片路徑或 Google Drive 連結</label><input data-path="customBlocks.${cIdx}.imageUrl" value="${escapeAttr(b.imageUrl || "")}" placeholder="assets/story-banner.jpg 或雲端連結" /></div>`
                : ""
            }
            ${
              showBtn
                ? `<div class="field-grid">
                    <div class="field-group"><label>按鈕文字（選填）</label><input data-path="customBlocks.${cIdx}.buttonText" value="${escapeAttr(b.buttonText || "")}" /></div>
                    <div class="field-group"><label>按鈕連結（選填）</label><input data-path="customBlocks.${cIdx}.buttonUrl" value="${escapeAttr(b.buttonUrl || "")}" placeholder="https://..." /></div>
                   </div>`
                : ""
            }
            ${faqHtml}
          `
          }
        `;
      }
    }

    if (sec === "hero") {
      const h = state.hero;
      const socialList = h.socialLinks || [];
      const previewTiles = socialList
        .map((s) => {
          const plat = SOCIAL_PLATFORMS[s.platform] || SOCIAL_PLATFORMS.website;
          const styleStr = getSocialTileInlineStyle(s.platform, s.style || "brand");
          return `<span class="social-tile-preview" title="${escapeAttr(s.label || plat.name)}" style="${styleStr}">${plat.svg}</span>`;
        })
        .join("");

      const socialCardsHtml = socialList
        .map((s, i) => {
          const platOptions = Object.entries(SOCIAL_PLATFORMS)
            .map(
              ([k, p]) =>
                `<option value="${k}" ${s.platform === k ? "selected" : ""}>${p.name}</option>`
            )
            .join("");
          const styleOptions = Object.entries(SOCIAL_STYLES)
            .map(
              ([k, label]) =>
                `<option value="${k}" ${(s.style || "brand") === k ? "selected" : ""}>${label}</option>`
            )
            .join("");
          return `
            <div class="repeater-item">
              <div class="repeater-head">
                <strong>社群按鈕 #${i + 1} · ${escapeAttr(SOCIAL_PLATFORMS[s.platform]?.name || s.platform)}</strong>
                <div class="repeater-actions">
                  <button type="button" class="btn btn-secondary btn-sm" data-move-social-up="${i}" ${i === 0 ? "disabled" : ""}>↑</button>
                  <button type="button" class="btn btn-secondary btn-sm" data-move-social-down="${i}" ${i === socialList.length - 1 ? "disabled" : ""}>↓</button>
                  <button type="button" class="btn btn-danger btn-sm" data-delete-social="${i}">刪除</button>
                </div>
              </div>
              <div class="field-grid">
                <div class="field-group">
                  <label>社群平台</label>
                  <select data-path="hero.socialLinks.${i}.platform">${platOptions}</select>
                </div>
                <div class="field-group">
                  <label>方塊樣式</label>
                  <select data-path="hero.socialLinks.${i}.style">${styleOptions}</select>
                </div>
                <div class="field-group">
                  <label>顯示名稱（滑鼠提示）</label>
                  <input data-path="hero.socialLinks.${i}.label" value="${escapeAttr(s.label || "")}" placeholder="例如：YouTube 頻道" />
                </div>
                <div class="field-group">
                  <label>連結網址 URL</label>
                  <input data-path="hero.socialLinks.${i}.url" value="${escapeAttr(s.url || "")}" placeholder="https://... 或 mailto:..." />
                </div>
              </div>
            </div>
          `;
        })
        .join("");

      return `
        <h2>首頁主視覺（Hero）</h2>
        <div class="field-grid">
          <div class="field-group">
            <label>英文標語（Kicker）</label>
            <input data-path="hero.kicker" value="${escapeAttr(h.kicker)}" />
          </div>
          <div class="field-group">
            <label>主標題（H1）</label>
            <input data-path="hero.title" value="${escapeAttr(h.title)}" />
          </div>
          <div class="field-group full">
            <label>核心副標（Lead）</label>
            <input data-path="hero.lead" value="${escapeAttr(h.lead)}" />
          </div>
          <div class="field-group full">
            <label>自我簡介</label>
            <textarea rows="3" data-path="hero.description">${escapeAttr(h.description)}</textarea>
          </div>
          <div class="field-group full">
            <label>首頁主打服務標籤（以頓號或逗號分隔）</label>
            <input id="hero-services-input" value="${escapeAttr((h.services || ["🌐 官網與專屬 CMS 建置", "⚡ AI 與行政自動化", "🎬 Adobe Premiere 影像剪輯", "🎓 課程與工作坊邀約"]).join("、"))}" />
          </div>
          <div class="field-group">
            <label>頭像圖片路徑</label>
            <input data-path="hero.avatarUrl" value="${escapeAttr(h.avatarUrl)}" />
          </div>
          <div class="field-group">
            <label>頭像卡片姓名</label>
            <input data-path="hero.portraitName" value="${escapeAttr(h.portraitName)}" />
          </div>
        </div>

        <hr style="border:none; border-top:1px solid var(--border-subtle); margin:24px 0;" />

        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; gap:12px; flex-wrap:wrap;">
          <div>
            <h3 style="margin:0 0 4px; font-size:1.08rem;">社群帳號連結小方塊（第一頁顯示）</h3>
            <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-top:6px;">
              <span style="font-size:0.84rem; color:var(--text-secondary);">即時預覽：</span>
              <div style="display:flex; gap:8px; flex-wrap:wrap;">${previewTiles || '<span style="font-size:0.84rem; color:var(--text-muted);">尚未新增按鈕</span>'}</div>
            </div>
          </div>
          <button type="button" id="add-social-btn" class="btn btn-primary btn-sm">＋ 新增社群帳號</button>
        </div>
        <div class="repeater-list">${socialCardsHtml}</div>
      `;
    }

    if (sec === "about") {
      const a = state.about;
      const itemsHtml = (a.items || [])
        .map(
          (item, i) => `
          <div class="repeater-item">
            <div class="repeater-head"><strong>故事段落 #${i + 1}</strong></div>
            <div class="field-group">
              <label>標題</label>
              <input data-path="about.items.${i}.title" value="${escapeAttr(item.title)}" />
            </div>
            <div class="field-group">
              <label>內容說明</label>
              <textarea rows="3" data-path="about.items.${i}.description">${escapeAttr(item.description)}</textarea>
            </div>
          </div>
        `
        )
        .join("");

      return `
        <h2>關於我（把興趣變成專業）</h2>
        <div class="field-group">
          <label>區塊標題</label>
          <input data-path="about.title" value="${escapeAttr(a.title)}" />
        </div>
        <div class="field-group">
          <label>導言</label>
          <textarea rows="2" data-path="about.subtitle">${escapeAttr(a.subtitle)}</textarea>
        </div>
        <div class="repeater-list">${itemsHtml}</div>
      `;
    }

    if (sec === "expertise") {
      const e = state.expertise;
      const itemsHtml = (e.items || [])
        .map(
          (item, i) => `
          <div class="repeater-item">
            <div class="repeater-head"><strong>專長卡片 #${i + 1}</strong></div>
            <div class="field-grid">
              <div class="field-group">
                <label>英文標籤</label>
                <input data-path="expertise.items.${i}.code" value="${escapeAttr(item.code)}" />
              </div>
              <div class="field-group">
                <label>專長名稱</label>
                <input data-path="expertise.items.${i}.title" value="${escapeAttr(item.title)}" />
              </div>
              <div class="field-group full">
                <label>說明</label>
                <textarea rows="2" data-path="expertise.items.${i}.description">${escapeAttr(item.description)}</textarea>
              </div>
            </div>
          </div>
        `
        )
        .join("");

      return `
        <h2>教學專長與實務亮點</h2>
        <div class="repeater-list">${itemsHtml}</div>
      `;
    }

    if (sec === "projects") {
      const cardsHtml = (state.projects || [])
        .map(
          (p, i) => `
          <div class="repeater-item">
            <div class="repeater-head">
              <strong>#${i + 1} ${escapeAttr(p.title)}</strong>
              <div class="repeater-actions">
                <button type="button" class="btn btn-secondary btn-sm" data-move-up="${i}" ${i === 0 ? "disabled" : ""}>↑</button>
                <button type="button" class="btn btn-secondary btn-sm" data-move-down="${i}" ${i === state.projects.length - 1 ? "disabled" : ""}>↓</button>
                <button type="button" class="btn btn-danger btn-sm" data-delete-project="${i}">刪除</button>
              </div>
            </div>
            <div class="field-grid">
              <div class="field-group">
                <label>作品／網站名稱</label>
                <input data-path="projects.${i}.title" value="${escapeAttr(p.title)}" />
              </div>
              <div class="field-group">
                <label>分類（edu / community / automation，可空白分隔）</label>
                <input data-path="projects.${i}.category" value="${escapeAttr(p.category)}" />
              </div>
              <div class="field-group">
                <label>顯示標籤</label>
                <input data-path="projects.${i}.tag" value="${escapeAttr(p.tag)}" />
              </div>
              <div class="field-group">
                <label>顯示網域 / 技術標籤</label>
                <input data-path="projects.${i}.host" value="${escapeAttr(p.host)}" />
              </div>
              <div class="field-group">
                <label>網站連結 URL</label>
                <input data-path="projects.${i}.url" value="${escapeAttr(p.url)}" />
              </div>
              <div class="field-group">
                <label>連結文字</label>
                <input data-path="projects.${i}.linkText" value="${escapeAttr(p.linkText || "造訪網站 ↗")}" />
              </div>
              <div class="field-group">
                <label>量化成效 / 亮點標記（選填）</label>
                <input data-path="projects.${i}.impact" value="${escapeAttr(p.impact || "")}" placeholder="例：已正式上線・節省每日手動轉發時間" />
              </div>
              <div class="field-group">
                <label>運作架構流程（選填）</label>
                <input data-path="projects.${i}.archFlow" value="${escapeAttr(p.archFlow || "")}" placeholder="例：表單收件 → GAS 自動排程 → LINE / 網站推播" />
              </div>
              <div class="field-group full">
                <label>介紹文案</label>
                <textarea rows="2" data-path="projects.${i}.description">${escapeAttr(p.description)}</textarea>
              </div>
            </div>
          </div>
        `
        )
        .join("");

      return `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; gap:12px; flex-wrap:wrap;">
          <h2 style="margin:0;">線上作品與網站管理（共 ${state.projects.length} 項）</h2>
          <button type="button" id="add-project-btn" class="btn btn-primary btn-sm">＋ 新增作品網站</button>
        </div>
        <div class="repeater-list">${cardsHtml}</div>
      `;
    }

    if (sec === "videos") {
      const videos = state.videos || [];
      const videosHtml = videos
        .map(
          (v, i) => `
          <div class="repeater-item">
            <div class="repeater-head">
              <strong>影音作品 #${i + 1} ${escapeAttr(v.title)}</strong>
              <button type="button" class="btn btn-danger btn-sm" data-delete-video="${i}">刪除</button>
            </div>
            <div class="field-grid">
              <div class="field-group">
                <label>影片標題</label>
                <input data-path="videos.${i}.title" value="${escapeAttr(v.title)}" />
              </div>
              <div class="field-group">
                <label>分類標籤</label>
                <input data-path="videos.${i}.category" value="${escapeAttr(v.category || "")}" placeholder="例：Premiere 剪輯精選" />
              </div>
              <div class="field-group">
                <label>片長 / 規格</label>
                <input data-path="videos.${i}.duration" value="${escapeAttr(v.duration || "")}" placeholder="例：01:00 Showreel" />
              </div>
              <div class="field-group">
                <label>影片檔案或串流網址（MP4 直連無任何外部連結，亦支援 YouTube / Vimeo）</label>
                <input data-path="videos.${i}.url" value="${escapeAttr(v.url || "")}" placeholder="assets/videos/showreel.mp4 或 https://..." />
              </div>
              <div class="field-group full">
                <label>影片簡介</label>
                <textarea rows="2" data-path="videos.${i}.description">${escapeAttr(v.description || "")}</textarea>
              </div>
            </div>
          </div>
        `
        )
        .join("");

      return `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; gap:12px; flex-wrap:wrap;">
          <div>
            <h2 style="margin:0 0 4px;">Adobe Premiere 影像剪輯作品（共 ${videos.length} 支）</h2>
            <p style="margin:0; font-size:0.86rem; color:var(--text-secondary);">貼上 <strong>MP4 / WebM 直連網址</strong>（或 Firebase Storage 連結）即啟用純淨內建播放器，完全不顯示 YouTube 連結，僅保留播放、音量與全螢幕放大縮小。</p>
          </div>
          <button type="button" id="add-video-btn" class="btn btn-primary btn-sm">＋ 新增影音作品</button>
        </div>
        <div class="repeater-list">${videosHtml}</div>
      `;
    }

    if (sec === "trust") {
      const sp = state.socialProof || { partners: [], testimonials: [] };
      const coop = state.cooperation || { steps: [], faqs: [] };

      const testimonialsHtml = (sp.testimonials || [])
        .map(
          (t, i) => `
          <div class="repeater-item">
            <div class="repeater-head">
              <strong>夥伴見證 #${i + 1}</strong>
              <button type="button" class="btn btn-danger btn-sm" data-delete-testimonial="${i}">刪除</button>
            </div>
            <div class="field-grid">
              <div class="field-group">
                <label>推薦人 / 稱謂</label>
                <input data-path="socialProof.testimonials.${i}.author" value="${escapeAttr(t.author)}" />
              </div>
              <div class="field-group">
                <label>合作情境 / 單位</label>
                <input data-path="socialProof.testimonials.${i}.context" value="${escapeAttr(t.context)}" />
              </div>
              <div class="field-group full">
                <label>回饋內容</label>
                <textarea rows="2" data-path="socialProof.testimonials.${i}.quote">${escapeAttr(t.quote)}</textarea>
              </div>
            </div>
          </div>
        `
        )
        .join("");

      const stepsHtml = (coop.steps || [])
        .map(
          (s, i) => `
          <div class="repeater-item">
            <div class="repeater-head">
              <strong>合作步驟 #${i + 1}</strong>
              <button type="button" class="btn btn-danger btn-sm" data-delete-step="${i}">刪除</button>
            </div>
            <div class="field-grid">
              <div class="field-group">
                <label>步驟代碼</label>
                <input data-path="cooperation.steps.${i}.step" value="${escapeAttr(s.step)}" placeholder="01" />
              </div>
              <div class="field-group">
                <label>步驟標題</label>
                <input data-path="cooperation.steps.${i}.title" value="${escapeAttr(s.title)}" />
              </div>
              <div class="field-group full">
                <label>步驟說明</label>
                <textarea rows="2" data-path="cooperation.steps.${i}.description">${escapeAttr(s.description)}</textarea>
              </div>
            </div>
          </div>
        `
        )
        .join("");

      const faqsHtml = (coop.faqs || [])
        .map(
          (f, i) => `
          <div class="repeater-item">
            <div class="repeater-head">
              <strong>常見問題 #${i + 1}</strong>
              <button type="button" class="btn btn-danger btn-sm" data-delete-faq="${i}">刪除</button>
            </div>
            <div class="field-grid">
              <div class="field-group full">
                <label>問題（Q）</label>
                <input data-path="cooperation.faqs.${i}.q" value="${escapeAttr(f.q)}" />
              </div>
              <div class="field-group full">
                <label>回答（A）</label>
                <textarea rows="2" data-path="cooperation.faqs.${i}.a">${escapeAttr(f.a)}</textarea>
              </div>
            </div>
          </div>
        `
        )
        .join("");

      return `
        <h2>合作足跡、見證與流程管理</h2>
        <div class="field-group">
          <label>合作與服務單位標籤（以全形或半形逗號分隔）</label>
          <input id="partners-csv-input" value="${escapeAttr((sp.partners || []).join("、"))}" placeholder="臺中教育大學、發一崇德台中道場、安心裝修 Anxin Reno" />
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; margin:18px 0 12px;">
          <strong>合作夥伴回饋（${(sp.testimonials || []).length} 則）</strong>
          <button type="button" id="add-testimonial-btn" class="btn btn-secondary btn-sm">＋ 新增見證</button>
        </div>
        <div class="repeater-list" style="margin-bottom:24px;">${testimonialsHtml}</div>

        <div style="display:flex; justify-content:space-between; align-items:center; margin:18px 0 12px;">
          <strong>合作流程步驟（${(coop.steps || []).length} 步）</strong>
          <button type="button" id="add-step-btn" class="btn btn-secondary btn-sm">＋ 新增步驟</button>
        </div>
        <div class="repeater-list" style="margin-bottom:24px;">${stepsHtml}</div>

        <div style="display:flex; justify-content:space-between; align-items:center; margin:18px 0 12px;">
          <strong>常見問題 FAQ（${(coop.faqs || []).length} 題）</strong>
          <button type="button" id="add-faq-btn" class="btn btn-secondary btn-sm">＋ 新增問題</button>
        </div>
        <div class="repeater-list">${faqsHtml}</div>
      `;
    }

    if (sec === "credentials") {
      const exps = (state.credentials.experiences || [])
        .map(
          (exp, i) => `
          <div class="repeater-item">
            <div class="repeater-head">
              <strong>學經歷 #${i + 1}</strong>
              <button type="button" class="btn btn-danger btn-sm" data-delete-exp="${i}">刪除</button>
            </div>
            <div class="field-group">
              <label>標題</label>
              <input data-path="credentials.experiences.${i}.title" value="${escapeAttr(exp.title)}" />
            </div>
            <div class="field-group">
              <label>副標／說明</label>
              <input data-path="credentials.experiences.${i}.subtitle" value="${escapeAttr(exp.subtitle)}" />
            </div>
          </div>
        `
        )
        .join("");

      const certs = (state.credentials.certifications || [])
        .map(
          (cert, i) => `
          <div class="repeater-item">
            <div class="repeater-head">
              <strong>認證 #${i + 1}</strong>
              <button type="button" class="btn btn-danger btn-sm" data-delete-cert="${i}">刪除</button>
            </div>
            <div class="field-grid">
              <div class="field-group">
                <label>認證名稱</label>
                <input data-path="credentials.certifications.${i}.name" value="${escapeAttr(cert.name)}" />
              </div>
              <div class="field-group">
                <label>補充說明</label>
                <input data-path="credentials.certifications.${i}.detail" value="${escapeAttr(cert.detail || "")}" />
              </div>
            </div>
          </div>
        `
        )
        .join("");

      return `
        <h2>學經歷與專業認證</h2>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <strong>學經歷項目</strong>
          <button type="button" id="add-exp-btn" class="btn btn-secondary btn-sm">＋ 新增學經歷</button>
        </div>
        <div class="repeater-list" style="margin-bottom:24px;">${exps}</div>

        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <strong>專業認證（依規範不放英文與 TQC 基礎證照）</strong>
          <button type="button" id="add-cert-btn" class="btn btn-secondary btn-sm">＋ 新增認證</button>
        </div>
        <div class="repeater-list">${certs}</div>
      `;
    }

    // contact & philosophy
    return `
      <h2>教學理念與聯絡資訊</h2>
      <div class="field-group">
        <label>教學理念內文</label>
        <textarea rows="3" data-path="philosophy.body">${escapeAttr(state.philosophy.body)}</textarea>
      </div>
      <div class="field-group">
        <label>教學理念配圖路徑</label>
        <input data-path="philosophy.imageUrl" value="${escapeAttr(state.philosophy.imageUrl || "assets/philosophy.jpg")}" />
      </div>
      <div class="field-grid">
        <div class="field-group">
          <label>對外聯絡信箱</label>
          <input data-path="contact.email" value="${escapeAttr(state.contact.email)}" />
        </div>
        <div class="field-group">
          <label>GitHub 網址</label>
          <input data-path="contact.githubUrl" value="${escapeAttr(state.contact.githubUrl)}" />
        </div>
      </div>
      <div class="field-group">
        <label>表單雲端收件端點（Google Apps Script Web App URL，留空則使用郵件草稿＋自動複製）</label>
        <input data-path="contact.formEndpoint" value="${escapeAttr(state.contact.formEndpoint || "")}" placeholder="https://script.google.com/macros/s/.../exec" />
      </div>
      <div class="repeater-item" style="margin-top:12px;">
        <div class="repeater-head" style="margin-bottom:8px;">
          <strong>Google Apps Script 雲端收件範本</strong>
        </div>
        <p style="margin:0 0 10px; font-size:0.84rem; color:var(--text-secondary);">
          範本會自動帶入上方的聯絡信箱（<code>${escapeAttr(state.contact.email || "1999wangweihao@gmail.com")}</code>），收到表單後會寫入 Google 試算表並寄信通知。
        </p>
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
          <button type="button" id="download-gas-btn" class="btn btn-primary btn-sm">⬇ 下載 GAS 範本 (.gs)</button>
          <button type="button" id="copy-gas-btn" class="btn btn-secondary btn-sm">複製 GAS 程式碼</button>
          <span id="gas-copy-status" style="font-size:0.82rem; color:var(--brand-primary); font-weight:600;"></span>
        </div>
        <details style="margin-top:10px; font-size:0.84rem; color:var(--text-secondary);">
          <summary style="cursor:pointer; font-weight:600; color:var(--text-primary);">查看 4 步驟啟用教學</summary>
          <ol style="margin:8px 0 0; padding-left:18px; line-height:1.65;">
            <li>開啟一個新的 Google 試算表（Google Sheets）。</li>
            <li>點選上方選單「擴充功能」→「Apps Script」，貼上剛下載／複製的程式碼並儲存。</li>
            <li>點選右上角「部署」→「新增部署作業」→ 類型選「網頁應用程式」，執行身分選「我」，誰可以存取選「所有人」。</li>
            <li>複製產生的 <code>/exec</code> 網址，貼回上方「表單雲端收件端點」並按發佈即可。</li>
          </ol>
        </details>
      </div>
    `;
    };

    return switcherHtml + renderSectionProps();
  }

  function setByPath(obj, path, value) {
    const keys = path.split(".");
    let cur = obj;
    for (let i = 0; i < keys.length - 1; i++) {
      cur = cur[keys[i]];
    }
    cur[keys[keys.length - 1]] = value;
  }

  function markDirty() {
    const el = document.getElementById("ed-save-status");
    if (el) el.textContent = "有尚未發佈的變更";
    options.onDirtyChange?.(true);
  }

  async function triggerSave() {
    const saveStatus = document.getElementById("ed-save-status");
    const saveBtn = container.querySelector("#save-publish-btn");
    const topPublishBtn = document.getElementById("btn-publish");
    if (saveBtn) saveBtn.disabled = true;
    if (topPublishBtn) topPublishBtn.disabled = true;
    if (saveStatus) saveStatus.textContent = "發佈同步中…";
    try {
      const res = await options.onSave(state);
      if (saveStatus) {
        saveStatus.textContent =
          res.target === "firestore"
            ? `已發佈至雲端（${new Date(res.updatedAt).toLocaleTimeString()}）`
            : `已儲存本機草稿（${new Date(res.updatedAt).toLocaleTimeString()}）`;
      }
      options.onDirtyChange?.(false);
      showToast(res.target === "firestore" ? "已成功發佈至雲端" : "已儲存本機草稿");
    } catch (err) {
      if (saveStatus) saveStatus.textContent = "發佈失敗：" + err.message;
      showToast("發佈失敗：" + err.message);
    } finally {
      if (saveBtn) saveBtn.disabled = false;
      if (topPublishBtn) topPublishBtn.disabled = false;
    }
  }

  function bindShellEvents() {
    container.querySelectorAll(".admin-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        switchTab(btn.getAttribute("data-tab"));
      });
    });

    const frame = container.querySelector("#ed-canvas-frame");
    if (frame) {
      frame.addEventListener(
        "click",
        (e) => {
          e.preventDefault();
          e.stopPropagation();

          const tbEdit = e.target.closest("[data-tb-edit]");
          if (tbEdit) {
            switchTab(tbEdit.getAttribute("data-tb-edit"));
            options.onSelectSection?.();
            return;
          }

          const tbUp = e.target.closest("[data-tb-up]");
          if (tbUp && !tbUp.disabled) {
            const idx = Number(tbUp.getAttribute("data-tb-up"));
            if (idx > 0) {
              pushSnapshot();
              const order = state.sectionOrder;
              [order[idx - 1], order[idx]] = [order[idx], order[idx - 1]];
              markDirty();
              render();
              showToast("已上移區塊");
            }
            return;
          }

          const tbDown = e.target.closest("[data-tb-down]");
          if (tbDown && !tbDown.disabled) {
            const idx = Number(tbDown.getAttribute("data-tb-down"));
            if (idx < state.sectionOrder.length - 1) {
              pushSnapshot();
              const order = state.sectionOrder;
              [order[idx + 1], order[idx]] = [order[idx], order[idx + 1]];
              markDirty();
              render();
              showToast("已下移區塊");
            }
            return;
          }

          const tbToggle = e.target.closest("[data-tb-toggle]");
          if (tbToggle) {
            const secId = tbToggle.getAttribute("data-tb-toggle");
            pushSnapshot();
            state.hiddenSections[secId] = !state.hiddenSections[secId];
            markDirty();
            render();
            showToast(state.hiddenSections[secId] ? "已隱藏此區塊" : "已重新顯示此區塊");
            return;
          }

          const tbDel = e.target.closest("[data-tb-del]");
          if (tbDel) {
            const targetId = tbDel.getAttribute("data-tb-del");
            pushSnapshot();
            state.customBlocks = (state.customBlocks || []).filter((b) => b.id !== targetId);
            state.sectionOrder = state.sectionOrder.filter((id) => id !== targetId);
            if (state.hiddenSections) delete state.hiddenSections[targetId];
            if (activeSection === targetId) activeSection = "hero";
            markDirty();
            render();
            showToast("已刪除自訂區塊");
            return;
          }

          if (e.target.closest("#canvas-drop-end")) {
            switchTab("layout");
            return;
          }

          if (e.target.closest(".videos-block")) {
            switchTab("videos");
            options.onSelectSection?.();
            return;
          }

          const navLink = e.target.closest(".site-nav a");
          if (navLink) {
            const href = navLink.getAttribute("href") || "";
            const navMap = {
              "#preview-about": "about",
              "#preview-expertise": "expertise",
              "#preview-projects": "projects",
              "#preview-credentials": "credentials",
              "#preview-contact": "contact"
            };
            switchTab(navMap[href] || "hero");
            options.onSelectSection?.();
            return;
          }

          const jumpSec = e.target.closest("[data-jump-tab]");
          if (jumpSec) {
            switchTab(jumpSec.getAttribute("data-jump-tab"));
            options.onSelectSection?.();
            return;
          }

          if (e.target.closest(".site-header")) {
            switchTab("hero");
            options.onSelectSection?.();
          }
        },
        true
      );

      frame.addEventListener(
        "submit",
        (e) => {
          e.preventDefault();
          e.stopPropagation();
        },
        true
      );

      let draggedSectionId = null;
      frame.addEventListener("dragstart", (e) => {
        const sec = e.target.closest("section[data-section-id]");
        if (!sec) return;
        draggedSectionId = sec.getAttribute("data-section-id");
        sec.classList.add("ed-dragging");
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", draggedSectionId);
        }
      });

      frame.addEventListener("dragover", (e) => {
        if (!draggedSectionId) return;
        const dropEnd = e.target.closest("#canvas-drop-end");
        if (dropEnd) {
          e.preventDefault();
          frame.querySelectorAll(".ed-drag-over").forEach((el) => el.classList.remove("ed-drag-over"));
          dropEnd.classList.add("drag-over");
          return;
        }
        const targetSec = e.target.closest("section[data-section-id]");
        if (!targetSec || targetSec.getAttribute("data-section-id") === draggedSectionId) return;
        e.preventDefault();
        frame.querySelector("#canvas-drop-end")?.classList.remove("drag-over");
        frame.querySelectorAll(".ed-drag-over").forEach((el) => el.classList.remove("ed-drag-over"));
        targetSec.classList.add("ed-drag-over");
      });

      frame.addEventListener("dragleave", (e) => {
        const targetSec = e.target.closest("section[data-section-id]");
        if (targetSec) targetSec.classList.remove("ed-drag-over");
        const dropEnd = e.target.closest("#canvas-drop-end");
        if (dropEnd) dropEnd.classList.remove("drag-over");
      });

      frame.addEventListener("drop", (e) => {
        if (!draggedSectionId) return;
        const dropEnd = e.target.closest("#canvas-drop-end");
        frame.querySelector("#canvas-drop-end")?.classList.remove("drag-over");
        frame.querySelectorAll(".ed-drag-over").forEach((el) => el.classList.remove("ed-drag-over"));
        if (dropEnd) {
          e.preventDefault();
          const lastId = state.sectionOrder[state.sectionOrder.length - 1];
          if (lastId && lastId !== draggedSectionId) {
            pushSnapshot();
            const order = state.sectionOrder.filter((id) => id !== draggedSectionId);
            order.push(draggedSectionId);
            state.sectionOrder = order;
            markDirty();
            render();
            showToast("已移動至頁面最下方");
          }
          draggedSectionId = null;
          return;
        }
        const targetSec = e.target.closest("section[data-section-id]");
        if (!targetSec) return;
        e.preventDefault();
        const targetId = targetSec.getAttribute("data-section-id");
        moveSectionOrder(draggedSectionId, targetId);
        draggedSectionId = null;
      });

      frame.addEventListener("dragend", () => {
        draggedSectionId = null;
        frame.querySelector("#canvas-drop-end")?.classList.remove("drag-over");
        frame.querySelectorAll(".ed-dragging, .ed-drag-over").forEach((el) => {
          el.classList.remove("ed-dragging", "ed-drag-over");
        });
      });
    }

    const saveBtn = container.querySelector("#save-publish-btn");
    if (saveBtn) {
      saveBtn.addEventListener("click", triggerSave);
    }

    const resetBtn = container.querySelector("#reset-default-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        pushSnapshot();
        state = options.onReset();
        markDirty();
        render();
        showToast("已重設為預設內容（尚未發佈）");
      });
    }
  }

  function bindInspectorEvents() {
    const panel = container.querySelector("#editor-panel");
    if (!panel) return;

    const propSelect = panel.querySelector("#prop-section-select");
    if (propSelect) {
      propSelect.addEventListener("change", () => {
        switchTab(propSelect.value);
      });
    }

    const heroServicesInput = panel.querySelector("#hero-services-input");
    if (heroServicesInput) {
      heroServicesInput.addEventListener("input", () => {
        pushSnapshot(true);
        state.hero = state.hero || {};
        state.hero.services = heroServicesInput.value
          .split(/[、,，]/)
          .map((s) => s.trim())
          .filter(Boolean);
        markDirty();
        renderPreview();
      });
    }

    panel.querySelectorAll("[data-insert-block]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const type = btn.getAttribute("data-insert-block") || "richtext";
        pushSnapshot();
        const newId = "custom-" + Date.now();
        const titleMap = {
          richtext: "最新公告與補充說明",
          split: "精選圖文展示",
          image: "活動現場紀錄",
          cta: "立即預約諮詢",
          faq: "常見問答補充",
          divider: "分隔線"
        };
        const newBlock = {
          id: newId,
          type,
          title: titleMap[type] || "自訂區塊",
          body: type === "divider" ? "" : "請於右側編輯面板修改此區塊的內容與圖片。",
          imageUrl: type === "split" || type === "image" ? "assets/story-banner.jpg" : "",
          buttonText: type === "cta" ? "聯繫我 ↗" : "",
          buttonUrl: type === "cta" ? "#contact" : "",
          items: type === "faq" ? [{ q: "範例問題？", a: "請輸入解答內容。" }] : []
        };
        state.customBlocks = state.customBlocks || [];
        state.customBlocks.push(newBlock);
        state.sectionOrder.push(newId);
        activeTab = "props";
        activeSection = newId;
        markDirty();
        render();
        showToast(`已插入「${newBlock.title}」`);
      });
    });

    panel.querySelectorAll("[data-delete-custom-sec]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.getAttribute("data-delete-custom-sec");
        pushSnapshot();
        state.customBlocks = (state.customBlocks || []).filter((b) => b.id !== targetId);
        state.sectionOrder = state.sectionOrder.filter((id) => id !== targetId);
        if (state.hiddenSections) delete state.hiddenSections[targetId];
        if (activeSection === targetId) activeSection = "hero";
        markDirty();
        render();
        showToast("已刪除自訂區塊");
      });
    });

    panel.querySelectorAll("[data-add-custom-faq]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cIdx = Number(btn.getAttribute("data-add-custom-faq"));
        const b = state.customBlocks?.[cIdx];
        if (!b) return;
        pushSnapshot();
        b.items = b.items || [];
        b.items.push({ q: "新問題？", a: "請輸入解答..." });
        markDirty();
        render();
      });
    });

    panel.querySelectorAll("[data-del-custom-faq]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [cIdx, qIdx] = btn.getAttribute("data-del-custom-faq").split(":").map(Number);
        const b = state.customBlocks?.[cIdx];
        if (!b || !Array.isArray(b.items)) return;
        pushSnapshot();
        b.items.splice(qIdx, 1);
        markDirty();
        render();
      });
    });

    panel.querySelectorAll("[data-sec-edit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        switchTab(btn.getAttribute("data-sec-edit"));
      });
    });

    panel.querySelectorAll("[data-sec-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const secId = btn.getAttribute("data-sec-toggle");
        pushSnapshot();
        state.hiddenSections[secId] = !state.hiddenSections[secId];
        markDirty();
        render();
        showToast(state.hiddenSections[secId] ? "已隱藏此區塊" : "已重新顯示此區塊");
      });
    });

    panel.querySelectorAll("[data-sec-up]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-sec-up"));
        if (idx > 0) {
          pushSnapshot();
          const order = state.sectionOrder;
          [order[idx - 1], order[idx]] = [order[idx], order[idx - 1]];
          markDirty();
          render();
        }
      });
    });

    panel.querySelectorAll("[data-sec-down]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-sec-down"));
        if (idx < state.sectionOrder.length - 1) {
          pushSnapshot();
          const order = state.sectionOrder;
          [order[idx + 1], order[idx]] = [order[idx], order[idx + 1]];
          markDirty();
          render();
        }
      });
    });

    const layoutList = panel.querySelector(".ed-layout-list");
    if (layoutList) {
      let dragLayoutId = null;
      layoutList.addEventListener("dragstart", (e) => {
        const item = e.target.closest(".ed-layout-item");
        if (!item) return;
        dragLayoutId = item.getAttribute("data-layout-id");
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", dragLayoutId);
        }
      });
      layoutList.addEventListener("dragover", (e) => {
        if (!dragLayoutId) return;
        const item = e.target.closest(".ed-layout-item");
        if (!item || item.getAttribute("data-layout-id") === dragLayoutId) return;
        e.preventDefault();
        layoutList.querySelectorAll(".ed-drag-over").forEach((el) => el.classList.remove("ed-drag-over"));
        item.classList.add("ed-drag-over");
      });
      layoutList.addEventListener("dragleave", (e) => {
        const item = e.target.closest(".ed-layout-item");
        if (item) item.classList.remove("ed-drag-over");
      });
      layoutList.addEventListener("drop", (e) => {
        if (!dragLayoutId) return;
        const item = e.target.closest(".ed-layout-item");
        layoutList.querySelectorAll(".ed-drag-over").forEach((el) => el.classList.remove("ed-drag-over"));
        if (!item) return;
        e.preventDefault();
        moveSectionOrder(dragLayoutId, item.getAttribute("data-layout-id"));
        dragLayoutId = null;
      });
      layoutList.addEventListener("dragend", () => {
        dragLayoutId = null;
        layoutList.querySelectorAll(".ed-drag-over").forEach((el) => el.classList.remove("ed-drag-over"));
      });
    }

    container.querySelectorAll("[data-path]").forEach((el) => {
      const eventName = el.tagName === "SELECT" ? "change" : "input";
      el.addEventListener(eventName, () => {
        pushSnapshot(true);
        const path = el.getAttribute("data-path");
        setByPath(state, path, path === "theme.bannerHeight" ? Number(el.value) : el.value);

        const titleMatch = path.match(/^projects\.(\d+)\.title$/);
        if (titleMatch) {
          const itemEl = el.closest(".repeater-item");
          const headingEl = itemEl?.querySelector(".repeater-head strong");
          if (headingEl) {
            headingEl.textContent = `#${Number(titleMatch[1]) + 1} ${el.value || "未命名作品"}`;
          }
        }

        if (path.startsWith("theme.")) {
          state.theme.preset = "custom";
        }

        if (/^hero\.socialLinks\.\d+\.(platform|style)$/.test(path)) {
          markDirty();
          render();
          return;
        }

        renderPreview();
        markDirty();
      });
    });

    const addSocialBtn = container.querySelector("#add-social-btn");
    if (addSocialBtn) {
      addSocialBtn.addEventListener("click", () => {
        if (!Array.isArray(state.hero.socialLinks)) state.hero.socialLinks = [];
        state.hero.socialLinks.push({
          platform: "instagram",
          label: "Instagram",
          url: "https://",
          style: "brand"
        });
        markDirty();
        render();
      });
    }

    container.querySelectorAll("[data-delete-social]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.hero.socialLinks.splice(Number(btn.getAttribute("data-delete-social")), 1);
        markDirty();
        render();
      });
    });

    container.querySelectorAll("[data-move-social-up]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-move-social-up"));
        if (idx > 0) {
          [state.hero.socialLinks[idx - 1], state.hero.socialLinks[idx]] = [
            state.hero.socialLinks[idx],
            state.hero.socialLinks[idx - 1]
          ];
          markDirty();
          render();
        }
      });
    });

    container.querySelectorAll("[data-move-social-down]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-move-social-down"));
        if (idx < state.hero.socialLinks.length - 1) {
          [state.hero.socialLinks[idx + 1], state.hero.socialLinks[idx]] = [
            state.hero.socialLinks[idx],
            state.hero.socialLinks[idx + 1]
          ];
          markDirty();
          render();
        }
      });
    });

    container.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-preset");
        const preset = THEME_PRESETS[key];
        if (!preset) return;
        state.theme = {
          ...state.theme,
          preset: key,
          primaryColor: preset.primaryColor,
          accentColor: preset.accentColor,
          pageBgColor: preset.pageBgColor,
          tintBgColor: preset.tintBgColor
        };
        markDirty();
        render();
      });
    });

    const addMediaBtn = container.querySelector("#add-media-btn");
    if (addMediaBtn) {
      addMediaBtn.addEventListener("click", () => {
        state.mediaLibrary.items.unshift({
          id: "media-" + Date.now(),
          label: "新雲端圖片",
          role: "avatar",
          url: "",
          fallbackUrl: ""
        });
        markDirty();
        render();
      });
    }

    container.querySelectorAll("[data-delete-media]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.mediaLibrary.items.splice(Number(btn.getAttribute("data-delete-media")), 1);
        markDirty();
        render();
      });
    });

    container.querySelectorAll("[data-set-avatar]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = state.mediaLibrary.items[Number(btn.getAttribute("data-set-avatar"))];
        if (!item) return;
        state.hero.avatarUrl = item.url || item.fallbackUrl;
        markDirty();
        render();
      });
    });

    container.querySelectorAll("[data-set-banner]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = state.mediaLibrary.items[Number(btn.getAttribute("data-set-banner"))];
        if (!item) return;
        state.philosophy.imageUrl = item.url || item.fallbackUrl;
        markDirty();
        render();
      });
    });

    container.querySelectorAll("[data-set-story]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = state.mediaLibrary.items[Number(btn.getAttribute("data-set-story"))];
        if (!item) return;
        state.about.bannerUrl = item.url || item.fallbackUrl;
        markDirty();
        render();
      });
    });

    const addProjectBtn = container.querySelector("#add-project-btn");
    if (addProjectBtn) {
      addProjectBtn.addEventListener("click", () => {
        state.projects.unshift({
          id: "project-" + Date.now(),
          title: "新作品網站",
          category: "edu",
          tag: "教學與學習",
          host: "example.web.app",
          url: "https://",
          linkText: "造訪網站 ↗",
          impact: "",
          archFlow: "",
          description: "請輸入作品簡介..."
        });
        markDirty();
        render();
      });
    }

    const addVideoBtn = container.querySelector("#add-video-btn");
    if (addVideoBtn) {
      addVideoBtn.addEventListener("click", () => {
        state.videos = state.videos || [];
        state.videos.unshift({
          id: "video-" + Date.now(),
          title: "新影音剪輯作品",
          category: "Premiere 剪輯精選",
          duration: "01:00",
          url: "",
          description: "請輸入影片內容簡介..."
        });
        markDirty();
        render();
      });
    }

    container.querySelectorAll("[data-delete-video]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.videos.splice(Number(btn.getAttribute("data-delete-video")), 1);
        markDirty();
        render();
      });
    });

    const partnersCsvInput = container.querySelector("#partners-csv-input");
    if (partnersCsvInput) {
      partnersCsvInput.addEventListener("input", () => {
        state.socialProof = state.socialProof || { partners: [], testimonials: [] };
        state.socialProof.partners = partnersCsvInput.value
          .split(/[、,，]/)
          .map((s) => s.trim())
          .filter(Boolean);
        markDirty();
        renderPreview();
      });
    }

    const addTestimonialBtn = container.querySelector("#add-testimonial-btn");
    if (addTestimonialBtn) {
      addTestimonialBtn.addEventListener("click", () => {
        state.socialProof = state.socialProof || { partners: [], testimonials: [] };
        state.socialProof.testimonials = state.socialProof.testimonials || [];
        state.socialProof.testimonials.push({
          quote: "請輸入合作夥伴回饋...",
          author: "合作單位 / 職稱",
          context: "專案或課程名稱"
        });
        markDirty();
        render();
      });
    }

    container.querySelectorAll("[data-delete-testimonial]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.socialProof.testimonials.splice(Number(btn.getAttribute("data-delete-testimonial")), 1);
        markDirty();
        render();
      });
    });

    const addStepBtn = container.querySelector("#add-step-btn");
    if (addStepBtn) {
      addStepBtn.addEventListener("click", () => {
        state.cooperation = state.cooperation || { steps: [], faqs: [] };
        state.cooperation.steps = state.cooperation.steps || [];
        const nextNum = String(state.cooperation.steps.length + 1).padStart(2, "0");
        state.cooperation.steps.push({
          step: nextNum,
          title: "新合作步驟",
          description: "請輸入步驟說明..."
        });
        markDirty();
        render();
      });
    }

    container.querySelectorAll("[data-delete-step]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.cooperation.steps.splice(Number(btn.getAttribute("data-delete-step")), 1);
        markDirty();
        render();
      });
    });

    const addFaqBtn = container.querySelector("#add-faq-btn");
    if (addFaqBtn) {
      addFaqBtn.addEventListener("click", () => {
        state.cooperation = state.cooperation || { steps: [], faqs: [] };
        state.cooperation.faqs = state.cooperation.faqs || [];
        state.cooperation.faqs.push({
          q: "新常見問題？",
          a: "請輸入回覆內容..."
        });
        markDirty();
        render();
      });
    }

    container.querySelectorAll("[data-delete-faq]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.cooperation.faqs.splice(Number(btn.getAttribute("data-delete-faq")), 1);
        markDirty();
        render();
      });
    });

    container.querySelectorAll("[data-delete-project]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-delete-project"));
        state.projects.splice(idx, 1);
        markDirty();
        render();
      });
    });

    container.querySelectorAll("[data-move-up]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-move-up"));
        if (idx > 0) {
          [state.projects[idx - 1], state.projects[idx]] = [state.projects[idx], state.projects[idx - 1]];
          markDirty();
          render();
        }
      });
    });

    container.querySelectorAll("[data-move-down]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-move-down"));
        if (idx < state.projects.length - 1) {
          [state.projects[idx + 1], state.projects[idx]] = [state.projects[idx], state.projects[idx + 1]];
          markDirty();
          render();
        }
      });
    });

    const addExpBtn = container.querySelector("#add-exp-btn");
    if (addExpBtn) {
      addExpBtn.addEventListener("click", () => {
        state.credentials.experiences.push({ title: "新學經歷", subtitle: "補充說明" });
        markDirty();
        render();
      });
    }

    container.querySelectorAll("[data-delete-exp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.credentials.experiences.splice(Number(btn.getAttribute("data-delete-exp")), 1);
        markDirty();
        render();
      });
    });

    const addCertBtn = container.querySelector("#add-cert-btn");
    if (addCertBtn) {
      addCertBtn.addEventListener("click", () => {
        state.credentials.certifications.push({ name: "新專業認證", detail: "" });
        markDirty();
        render();
      });
    }

    container.querySelectorAll("[data-delete-cert]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.credentials.certifications.splice(Number(btn.getAttribute("data-delete-cert")), 1);
        markDirty();
        render();
      });
    });

    const buildGasCode = () => {
      const targetEmail = (state.contact?.email || "1999wangweihao@gmail.com").trim();
      const siteTitle = (state.hero?.name || "個人官網").trim();
      return `/**
 * ${siteTitle} — 聯絡表單雲端收件 Google Apps Script 範本
 */
const NOTIFY_EMAIL = ${JSON.stringify(targetEmail)};

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) || "{}";
    const data = JSON.parse(raw);

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["送出時間", "稱呼 / 單位", "聯絡方式", "諮詢類型", "內容說明", "來源網址"]);
    }

    const now = new Date();
    sheet.appendRow([
      now,
      data.name || "",
      data.replyTo || "",
      data.topic || "",
      data.message || "",
      data.source || ""
    ]);

    const subject = \`[官網合作諮詢] \${data.topic || "新訊息"} - \${data.name || "訪客"}\`;
    const body = [
      "${siteTitle} 官網收到一筆新的合作諮詢：",
      "",
      \`稱呼／單位：\${data.name || "（未填寫）"}\`,
      \`聯絡方式：\${data.replyTo || "（未填寫）"}\`,
      \`諮詢類型：\${data.topic || "（未填寫）"}\`,
      \`送出時間：\${now.toLocaleString("zh-TW", { timeZone: "Asia/Taipei" })}\`,
      "",
      "內容說明：",
      data.message || ""
    ].join("\\n");

    MailApp.sendEmail(NOTIFY_EMAIL, subject, body);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
`;
    };

    const downloadGasBtn = container.querySelector("#download-gas-btn");
    if (downloadGasBtn) {
      downloadGasBtn.addEventListener("click", () => {
        const blob = new Blob([buildGasCode()], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "contact-form-webhook.gs";
        a.click();
        URL.revokeObjectURL(url);
        const statusEl = container.querySelector("#gas-copy-status");
        if (statusEl) statusEl.textContent = "已下載 contact-form-webhook.gs";
      });
    }

    const copyGasBtn = container.querySelector("#copy-gas-btn");
    if (copyGasBtn) {
      copyGasBtn.addEventListener("click", async () => {
        const statusEl = container.querySelector("#gas-copy-status");
        try {
          await navigator.clipboard.writeText(buildGasCode());
          if (statusEl) statusEl.textContent = "已複製 GAS 程式碼！";
        } catch {
          if (statusEl) statusEl.textContent = "複製失敗，請改用下載按鈕";
        }
      });
    }

  }

  function bindEvents() {
    bindShellEvents();
    bindInspectorEvents();
  }

  render();

  return {
    getData: () => structuredClone(state),
    setData: (nextData) => {
      pushSnapshot();
      state = structuredClone(nextData);
      render();
    },
    undo,
    redo,
    switchTab,
    setSiteName: (name) => {
      pushSnapshot(true);
      state.hero = state.hero || {};
      state.hero.name = name;
      const brandEl = container.querySelector(".ed-brand-name");
      if (brandEl) brandEl.textContent = name || "王煒豪";
      renderPreview();
      markDirty();
    },
    save: triggerSave,
    setViewport: (vp) => {
      currentViewport = vp;
      const frame = container.querySelector("#ed-canvas-frame");
      if (frame) {
        frame.className = `ed-canvas-frame vp-${vp}`;
      }
    }
  };
}
