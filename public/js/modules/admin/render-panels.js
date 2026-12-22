import { resolveImageUrl } from "../media-utils.js";
import { SOCIAL_PLATFORMS, SOCIAL_STYLES, getSocialTileInlineStyle } from "../social-icons.js";
import {
  THEME_PRESETS,
  PROP_SECTIONS,
  SECTION_META,
  CUSTOM_BLOCK_TYPES,
  escapeAttr
} from "./constants.js";

export function renderTabBody(state, activeTab, activeSection) {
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
