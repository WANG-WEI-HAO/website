import { applyTheme } from "./apply-theme.js";
import { renderHero } from "./render-hero.js";
import { renderAbout } from "./render-about.js";
import { renderExpertise } from "./render-expertise.js";
import { renderProjects } from "./render-projects.js";
import { renderSocialProof, renderCooperation } from "./render-trust.js";
import { renderCredentials } from "./render-credentials.js";
import { renderPhilosophy, renderContact } from "./render-contact.js";
import { renderCustomBlock } from "./render-custom-blocks.js";
import {
  TABS,
  SECTION_META,
  escapeAttr,
  showToast
} from "./admin/constants.js";
import { normalizeEditorState } from "./admin/editor-utils.js";
import { renderTabBody } from "./admin/render-panels.js";
import { mountAnalyticsPanel } from "./admin/panel-analytics.js";
import { bindInspectorEvents as bindInspectorModule } from "./admin/bind-inspector.js";

export function mountAdminEditor(container, initialData, options) {
  let state = normalizeEditorState(initialData);

  let activeTab = ["props", "layout", "media", "theme", "qrcode", "analytics"].includes(options?.initialTab)
    ? options.initialTab
    : "props";
  let activeSection = "hero";
  let currentViewport = "desktop";
  let analyticsCleanup = null;

  const undoStack = [];
  const redoStack = [];
  let lastInputSnapshotAt = 0;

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

    const hiddenSub = state.hiddenSubBlocks || {};
    renderHero(container.querySelector("#preview-hero"), state.hero, hiddenSub);
    renderAbout(container.querySelector("#preview-about"), state.about, hiddenSub);
    renderExpertise(container.querySelector("#preview-expertise"), state.expertise, hiddenSub);
    renderProjects(container.querySelector("#preview-projects"), state.projects, state.videos, hiddenSub, state.theme?.sectionTitles || {});
    renderSocialProof(container.querySelector("#preview-trust"), state.socialProof, hiddenSub);
    renderCredentials(container.querySelector("#preview-credentials"), state.credentials, hiddenSub);
    renderPhilosophy(container.querySelector("#preview-philosophy"), state.philosophy);
    renderCooperation(container.querySelector("#preview-cooperation"), state.cooperation, hiddenSub);
    renderContact(container.querySelector("#preview-contact"), state.contact, hiddenSub);

    customMap.forEach((block, id) => {
      renderCustomBlock(container.querySelector(`#${id}`), block);
    });

    injectSectionOverlays();
    highlightActiveSection();
  }

  function cleanupAnalytics() {
    if (typeof analyticsCleanup === "function") {
      analyticsCleanup();
      analyticsCleanup = null;
    }
  }

  function switchTab(nextTarget) {
    if (!nextTarget) return;
    if (["props", "layout", "media", "theme", "qrcode", "analytics"].includes(nextTarget)) {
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
      cleanupAnalytics();
      panel.innerHTML = renderTabBody(state, activeTab, activeSection);
      panel.scrollTop = 0;
      bindInspectorEvents();
    }
    highlightActiveSection();
    options.onTabChange?.(activeTab);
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
        <div class="ed-inspector-body" id="editor-panel">${renderTabBody(state, activeTab, activeSection)}</div>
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

          if (e.target.closest("[data-open-digital-card]")) {
            switchTab("qrcode");
            options.onSelectSection?.();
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
    cleanupAnalytics();
    if (activeTab === "analytics") {
      const panel = container.querySelector("#editor-panel");
      if (panel) {
        analyticsCleanup = mountAnalyticsPanel(panel, {
          onBackToEdit: () => {
            if (typeof options?.onExitAnalytics === "function") {
              options.onExitAnalytics();
            } else {
              switchTab("props");
            }
          }
        });
      }
      return;
    }
    bindInspectorModule({
      container,
      state,
      switchTab,
      pushSnapshot,
      markDirty,
      renderPreview,
      render,
      moveSectionOrder,
      setActiveTab: (tab) => { activeTab = tab; },
      getActiveSection: () => activeSection,
      setActiveSection: (sec) => { activeSection = sec; }
    });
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
    getActiveTab: () => activeTab,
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
