import { THEME_PRESETS, showToast } from "./constants.js";
import { setByPath } from "./editor-utils.js";
import { buildGasCode } from "./gas-template.js";
import { renderQrMonkeyCanvas, buildVCardString } from "../qr-monkey.js";
import { openDigitalCardModal } from "../render-digital-card.js";
import { openQrStudioModal } from "./qr-studio-modal.js";
import { mountSiteLoader } from "../loader.js";
import { bindColorPaletteFields } from "./color-palette.js";

export function bindInspectorEvents(ctx) {
  const {
    container,
    state,
    switchTab,
    pushSnapshot,
    markDirty,
    renderPreview,
    render,
    moveSectionOrder,
    setActiveTab,
    getActiveSection,
    setActiveSection
  } = ctx;
  const panel = container.querySelector("#editor-panel");
  if (!panel) return;

  const propSelect = panel.querySelector("#prop-section-select");
  if (propSelect) {
    propSelect.addEventListener("change", () => {
      switchTab(propSelect.value);
    });
  }

  panel.querySelectorAll("[data-toggle-sec-vis]").forEach((chk) => {
    chk.addEventListener("change", () => {
      const secId = chk.getAttribute("data-toggle-sec-vis");
      if (!secId) return;
      pushSnapshot();
      state.hiddenSections = state.hiddenSections || {};
      if (chk.checked) {
        delete state.hiddenSections[secId];
      } else {
        state.hiddenSections[secId] = true;
      }
      markDirty();
      renderPreview();
    });
  });

  panel.querySelectorAll("[data-toggle-sub-vis]").forEach((chk) => {
    chk.addEventListener("change", () => {
      const subKey = chk.getAttribute("data-toggle-sub-vis");
      if (!subKey) return;
      pushSnapshot();
      state.hiddenSubBlocks = state.hiddenSubBlocks || {};
      if (chk.checked) {
        delete state.hiddenSubBlocks[subKey];
      } else {
        state.hiddenSubBlocks[subKey] = true;
      }
      markDirty();
      renderPreview();
    });
  });

  panel.querySelectorAll("[data-move-item]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const raw = btn.getAttribute("data-move-item") || "";
      const parts = raw.split(":");
      if (parts.length !== 3) return;
      const [arrPath, idxStr, deltaStr] = parts;
      const idx = Number(idxStr);
      const delta = Number(deltaStr);
      let target = state;
      for (const seg of arrPath.split(".")) {
        if (!target) break;
        target = target[seg];
      }
      if (!Array.isArray(target)) return;
      const nextIdx = idx + delta;
      if (nextIdx < 0 || nextIdx >= target.length) return;
      pushSnapshot();
      [target[idx], target[nextIdx]] = [target[nextIdx], target[idx]];
      markDirty();
      render();
    });
  });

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
      setActiveTab("props");
      setActiveSection(newId);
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
      if (getActiveSection() === targetId) setActiveSection("hero");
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

  const refreshQrPreview = () => {
    const qrCanvas = panel.querySelector("#cms-qr-preview");
    if (qrCanvas) {
      renderQrMonkeyCanvas(qrCanvas, { ...(state.qrCard || {}), size: 520 }, state.hero);
    }
  };
  refreshQrPreview();

  container.querySelectorAll("[data-path]").forEach((el) => {
    const isCheckbox = el.type === "checkbox";
    const eventName = el.tagName === "SELECT" || isCheckbox ? "change" : "input";
    el.addEventListener(eventName, () => {
      pushSnapshot(!isCheckbox);
      const path = el.getAttribute("data-path");
      let val = isCheckbox ? Boolean(el.checked) : el.value;
      if (path === "theme.bannerHeight") val = Number(el.value);
      if (path === "qrCard.useGradient") val = el.value === "true";
      setByPath(state, path, val);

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

      if (/^hero\.socialLinks\.\d+\.(platform|style)$/.test(path) || path === "qrCard.logoMode") {
        markDirty();
        render();
        return;
      }

      if (path.startsWith("qrCard.")) {
        if (path === "qrCard.showHeroButton") {
          renderPreview();
        }
        refreshQrPreview();
        markDirty();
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

  const loaderShowLogoEl = container.querySelector("#loader-show-logo");
  if (loaderShowLogoEl) {
    loaderShowLogoEl.addEventListener("change", () => {
      state.theme = state.theme || {};
      state.theme.loader = state.theme.loader || {};
      state.theme.loader.showLogo = loaderShowLogoEl.checked;
      markDirty();
    });
  }

  const previewLoaderBtn = container.querySelector("#preview-loader-btn");
  if (previewLoaderBtn) {
    previewLoaderBtn.addEventListener("click", () => {
      mountSiteLoader(state, { preview: true });
    });
  }

  bindColorPaletteFields(panel);

  const brandPresetSel = container.querySelector("#brand-asset-preset");
  const brandUrlInput = container.querySelector("#brand-asset-url");
  const brandTargetSel = container.querySelector("#brand-asset-target");
  const ghRepoInput = container.querySelector("#gh-dispatch-repo");
  const ghTokenInput = container.querySelector("#gh-dispatch-token");
  const ghActionsLink = container.querySelector("#gh-actions-link");
  const dispatchBrandBtn = container.querySelector("#dispatch-brand-asset-btn");
  const brandStatusEl = container.querySelector("#brand-asset-status");

  if (ghRepoInput) {
    const savedRepo = localStorage.getItem("cms_gh_dispatch_repo") || "WANG-WEI-HAO/website";
    ghRepoInput.value = savedRepo;
    if (ghActionsLink) ghActionsLink.href = `https://github.com/${savedRepo}/actions`;
    ghRepoInput.addEventListener("input", () => {
      const repo = ghRepoInput.value.trim() || "WANG-WEI-HAO/website";
      localStorage.setItem("cms_gh_dispatch_repo", repo);
      if (ghActionsLink) ghActionsLink.href = `https://github.com/${repo}/actions`;
    });
  }

  if (ghTokenInput) {
    ghTokenInput.value = localStorage.getItem("cms_gh_dispatch_token") || "";
    ghTokenInput.addEventListener("input", () => {
      localStorage.setItem("cms_gh_dispatch_token", ghTokenInput.value.trim());
    });
  }

  if (brandPresetSel && brandUrlInput) {
    brandPresetSel.addEventListener("change", () => {
      if (brandPresetSel.value) brandUrlInput.value = brandPresetSel.value;
    });
  }

  if (dispatchBrandBtn) {
    dispatchBrandBtn.addEventListener("click", async () => {
      const imageUrl = brandUrlInput?.value.trim() || "";
      const target = brandTargetSel?.value || "both";
      const repo = ghRepoInput?.value.trim() || "WANG-WEI-HAO/website";
      const token = ghTokenInput?.value.trim() || "";

      if (!imageUrl) {
        showToast("請先選擇或輸入新圖片來源網址");
        return;
      }
      if (!token) {
        showToast("請輸入具備 Actions 權限的 GitHub Token");
        return;
      }

      dispatchBrandBtn.disabled = true;
      dispatchBrandBtn.textContent = "⏳ 正在觸發 GitHub Actions...";
      if (brandStatusEl) brandStatusEl.textContent = "正在送出工作流程請求...";

      try {
        const res = await fetch(
          `https://api.github.com/repos/${repo}/actions/workflows/update-brand-assets.yml/dispatches`,
          {
            method: "POST",
            headers: {
              Accept: "application/vnd.github+json",
              Authorization: `Bearer ${token}`,
              "X-GitHub-Api-Version": "2022-11-28",
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              ref: "main",
              inputs: {
                image_url: imageUrl,
                target,
                site_url: window.location.origin
              }
            })
          }
        );

        if (res.status === 204) {
          showToast("已觸發自動更換與部署！約 30–60 秒後生效");
          if (brandStatusEl) {
            brandStatusEl.innerHTML = `✅ 已送出至 <code>${repo}</code>！請點「查看部署進度」確認綠勾完成後，再點「重整 LINE 分享快取」。`;
          }
        } else {
          const errData = await res.json().catch(() => ({}));
          const msg = errData.message || `HTTP ${res.status}`;
          showToast("觸發失敗：" + msg);
          if (brandStatusEl) brandStatusEl.textContent = `❌ 失敗：${msg}（請確認 Token 具備 Actions: write 與 Contents: write 權限）`;
        }
      } catch (err) {
        showToast("連線失敗：" + err.message);
        if (brandStatusEl) brandStatusEl.textContent = `❌ 連線失敗：${err.message}`;
      } finally {
        dispatchBrandBtn.disabled = false;
        dispatchBrandBtn.textContent = "🚀 一鍵更換並自動部署";
      }
    });
  }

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
      showToast("已套用為首頁大頭貼");
    });
  });

  container.querySelectorAll("[data-set-cover]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = state.mediaLibrary.items[Number(btn.getAttribute("data-set-cover"))];
      if (!item) return;
      state.hero.coverUrl = item.url || item.fallbackUrl;
      markDirty();
      render();
      showToast("已套用為首頁封面橫幅");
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

  const launchQrStudio = () => {
    openQrStudioModal({
      state,
      pushSnapshot,
      markDirty,
      onCloseRefresh: () => {
        refreshQrPreview();
        const urlInput = panel.querySelector('[data-path="qrCard.url"]');
        const phoneInput = panel.querySelector('[data-path="qrCard.phone"]');
        const lineInput = panel.querySelector('[data-path="qrCard.lineId"]');
        if (urlInput) urlInput.value = state.qrCard?.url || "";
        if (phoneInput) phoneInput.value = state.qrCard?.phone || "";
        if (lineInput) lineInput.value = state.qrCard?.lineId || "";
      }
    });
  };

  const qrTrigger = container.querySelector("#btn-qr-canvas-trigger");
  if (qrTrigger) {
    qrTrigger.addEventListener("click", launchQrStudio);
    qrTrigger.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        launchQrStudio();
      }
    });
  }

  container.querySelector("#btn-open-qr-studio")?.addEventListener("click", launchQrStudio);

  const dlQrBtn = container.querySelector("#btn-cms-qr-download");
  if (dlQrBtn) {
    dlQrBtn.addEventListener("click", async () => {
      const hiCanvas = document.createElement("canvas");
      await renderQrMonkeyCanvas(hiCanvas, { ...(state.qrCard || {}), size: 1000 }, state.hero);
      const a = document.createElement("a");
      a.href = hiCanvas.toDataURL("image/png");
      a.download = "digital-card-qrcode.png";
      a.click();
      showToast("已下載高解析 QR Code（1000×1000 PNG）");
    });
  }

  const dlVcfBtn = container.querySelector("#btn-cms-vcf-download");
  if (dlVcfBtn) {
    dlVcfBtn.addEventListener("click", () => {
      const vcf = buildVCardString(state);
      const blob = new Blob([vcf], { type: "text/vcard;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "digital-card.vcf";
      a.click();
      URL.revokeObjectURL(url);
      showToast("已下載電子名片（digital-card.vcf）");
    });
  }

  const copyCardUrlBtn = container.querySelector("#btn-copy-card-page-url");
  if (copyCardUrlBtn) {
    copyCardUrlBtn.addEventListener("click", async () => {
      const cardUrl = container.querySelector("#cms-card-page-url")?.value || "https://weihao-wang.web.app/card";
      try {
        await navigator.clipboard.writeText(cardUrl);
        showToast("已複製獨立名片網址：" + cardUrl);
      } catch {
        showToast(cardUrl);
      }
    });
  }

  container.querySelector("#btn-preview-3d-card")?.addEventListener("click", () => {
    openDigitalCardModal(state);
  });

  container.querySelectorAll("[data-set-qr-url]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextUrl = btn.getAttribute("data-set-qr-url") || "";
      if (!nextUrl) return;
      pushSnapshot();
      state.qrCard = state.qrCard || {};
      state.qrCard.url = nextUrl;
      const urlInput = container.querySelector('[data-path="qrCard.url"]');
      if (urlInput) urlInput.value = nextUrl;
      markDirty();
      refreshQrPreview();
      showToast("已將 QR 掃描目標設為 " + nextUrl);
    });
  });
}

