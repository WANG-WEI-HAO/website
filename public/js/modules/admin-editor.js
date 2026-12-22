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
  THEME_PRESETS,
  TABS,
  SECTION_META,
  escapeAttr,
  showToast
} from "./admin/constants.js";
import { normalizeEditorState, setByPath } from "./admin/editor-utils.js";
import { renderTabBody } from "./admin/render-panels.js";
import { buildGasCode } from "./admin/gas-template.js";

export function mountAdminEditor(container, initialData, options) {
  let state = normalizeEditorState(initialData);

  let activeTab = "props";
  let activeSection = "hero";
  let currentViewport = "desktop";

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
      panel.innerHTML = renderTabBody(state, activeTab, activeSection);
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

    const downloadGasBtn = container.querySelector("#download-gas-btn");
    if (downloadGasBtn) {
      downloadGasBtn.addEventListener("click", () => {
        const blob = new Blob([buildGasCode(state)], { type: "text/plain;charset=utf-8" });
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
          await navigator.clipboard.writeText(buildGasCode(state));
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
