import { SOCIAL_PLATFORMS, SOCIAL_STYLES, getSocialTileInlineStyle } from "../social-icons.js";
import { PROP_SECTIONS, CUSTOM_BLOCK_TYPES, SECTION_VISIBILITY_META, escapeAttr } from "./constants.js";

export function renderPropsPanel(state, activeSection) {
  const sec = activeSection;
  const hiddenSec = state.hiddenSections || {};
  const hiddenSub = state.hiddenSubBlocks || {};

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

  const visMeta = sec.startsWith("custom-")
    ? { sections: [{ id: sec, label: "顯示此自訂區塊" }], subBlocks: [] }
    : SECTION_VISIBILITY_META[sec];

  const visibilityBarHtml = visMeta
    ? `
      <div class="repeater-item" style="margin-bottom:14px; padding:10px 12px;">
        <div style="font-size:0.82rem; font-weight:700; color:var(--text-primary); margin-bottom:8px;">👁️ 顯示與隱藏設定（整區／小元件）</div>
        <div style="display:flex; flex-wrap:wrap; gap:8px 14px;">
          ${(visMeta.sections || [])
            .map(
              (s) => `
              <label style="display:inline-flex; align-items:center; gap:6px; font-size:0.8rem; font-weight:600; cursor:pointer;">
                <input type="checkbox" data-toggle-sec-vis="${escapeAttr(s.id)}" ${!hiddenSec[s.id] ? "checked" : ""} />
                <span>${escapeAttr(s.label)}</span>
              </label>
            `
            )
            .join("")}
        </div>
        ${
          visMeta.subBlocks?.length
            ? `
          <div style="display:flex; flex-wrap:wrap; gap:6px 12px; margin-top:8px; padding-top:8px; border-top:1px dashed var(--border-subtle);">
            ${visMeta.subBlocks
              .map(
                (sb) => `
                <label style="display:inline-flex; align-items:center; gap:5px; font-size:0.78rem; color:var(--text-secondary); cursor:pointer;">
                  <input type="checkbox" data-toggle-sub-vis="${escapeAttr(sb.key)}" ${!hiddenSub[sb.key] ? "checked" : ""} />
                  <span>${escapeAttr(sb.label)}</span>
                </label>
              `
              )
              .join("")}
          </div>
        `
            : ""
        }
      </div>
    `
    : "";

  const moveBtns = (arrPath, idx, len) => `
    <button type="button" class="btn btn-secondary btn-sm" data-move-item="${arrPath}:${idx}:-1" ${idx === 0 ? "disabled" : ""} title="上移">↑</button>
    <button type="button" class="btn btn-secondary btn-sm" data-move-item="${arrPath}:${idx}:1" ${idx === len - 1 ? "disabled" : ""} title="下移">↓</button>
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
                <div class="repeater-actions">
                  ${moveBtns(`customBlocks.${cIdx}.items`, qIdx, (b.items || []).length)}
                  <button type="button" class="btn btn-danger btn-sm" data-del-custom-faq="${cIdx}:${qIdx}">刪除</button>
                </div>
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
          <label>封面橫幅圖片路徑（FB 風格大橫幅）</label>
          <input data-path="hero.coverUrl" value="${escapeAttr(h.coverUrl || "assets/cover-banner.jpg")}" />
        </div>
        <div class="field-group">
          <label>頭像圖片路徑</label>
          <input data-path="hero.avatarUrl" value="${escapeAttr(h.avatarUrl)}" />
        </div>
        <div class="field-group">
          <label>頭像姓名</label>
          <input data-path="hero.portraitName" value="${escapeAttr(h.portraitName)}" />
        </div>
        <div class="field-group">
          <label>封面角落標籤（Role）</label>
          <input data-path="hero.portraitRole" value="${escapeAttr(h.portraitRole || "")}" />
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
    const items = a.items || [];
    const itemsHtml = items
      .map(
        (item, i) => `
        <div class="repeater-item">
          <div class="repeater-head">
            <strong>故事段落 #${i + 1}</strong>
            <div class="repeater-actions">${moveBtns("about.items", i, items.length)}</div>
          </div>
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
    const items = e.items || [];
    const itemsHtml = items
      .map(
        (item, i) => `
        <div class="repeater-item">
          <div class="repeater-head">
            <strong>專長卡片 #${i + 1}</strong>
            <div class="repeater-actions">${moveBtns("expertise.items", i, items.length)}</div>
          </div>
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
      <div class="field-group">
        <label>區塊標題</label>
        <input data-path="expertise.title" value="${escapeAttr(e.title || "教學與實務專長")}" />
      </div>
      <div class="field-group">
        <label>區塊副標</label>
        <textarea rows="2" data-path="expertise.subtitle">${escapeAttr(e.subtitle || "")}</textarea>
      </div>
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

    const st = state.theme?.sectionTitles || {};
    return `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; gap:12px; flex-wrap:wrap;">
        <h2 style="margin:0;">線上作品與網站管理（共 ${state.projects.length} 項）</h2>
        <button type="button" id="add-project-btn" class="btn btn-primary btn-sm">＋ 新增作品網站</button>
      </div>
      <div class="field-group">
        <label>區塊主標題</label>
        <input data-path="theme.sectionTitles.projectsTitle" value="${escapeAttr(st.projectsTitle || "線上作品與系統實績")}" />
      </div>
      <div class="field-group">
        <label>區塊副標說明</label>
        <textarea rows="2" data-path="theme.sectionTitles.projectsSubtitle">${escapeAttr(st.projectsSubtitle || "結合實際成效與系統運作架構，展示已上線維運的自動化工具、教學平台與服務網站。")}</textarea>
      </div>
      <div class="repeater-list">${cardsHtml}</div>
    `;
  }

  if (sec === "videos") {
    const videos = state.videos || [];
    const st = state.theme?.sectionTitles || {};
    const videosHtml = videos
      .map(
        (v, i) => `
        <div class="repeater-item">
          <div class="repeater-head">
            <strong>影音作品 #${i + 1} ${escapeAttr(v.title)}</strong>
            <div class="repeater-actions">
              ${moveBtns("videos", i, videos.length)}
              <button type="button" class="btn btn-danger btn-sm" data-delete-video="${i}">刪除</button>
            </div>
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
      <div class="field-group">
        <label>影音區標題</label>
        <input data-path="theme.sectionTitles.videosTitle" value="${escapeAttr(st.videosTitle || "Adobe Premiere 影像剪輯作品")}" />
      </div>
      <div class="field-group">
        <label>影音區副標說明</label>
        <input data-path="theme.sectionTitles.videosSubtitle" value="${escapeAttr(st.videosSubtitle || "從企劃分鏡到 Adobe Premiere 節奏剪輯與後製調色。")}" />
      </div>
      <div class="repeater-list">${videosHtml}</div>
    `;
  }

  if (sec === "trust") {
    const sp = state.socialProof || { partners: [], testimonials: [] };
    const coop = state.cooperation || { steps: [], faqs: [] };
    const tList = sp.testimonials || [];
    const sList = coop.steps || [];
    const fList = coop.faqs || [];

    const testimonialsHtml = tList
      .map(
        (t, i) => `
        <div class="repeater-item">
          <div class="repeater-head">
            <strong>夥伴見證 #${i + 1}</strong>
            <div class="repeater-actions">
              ${moveBtns("socialProof.testimonials", i, tList.length)}
              <button type="button" class="btn btn-danger btn-sm" data-delete-testimonial="${i}">刪除</button>
            </div>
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

    const stepsHtml = sList
      .map(
        (s, i) => `
        <div class="repeater-item">
          <div class="repeater-head">
            <strong>合作步驟 #${i + 1}</strong>
            <div class="repeater-actions">
              ${moveBtns("cooperation.steps", i, sList.length)}
              <button type="button" class="btn btn-danger btn-sm" data-delete-step="${i}">刪除</button>
            </div>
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

    const faqsHtml = fList
      .map(
        (f, i) => `
        <div class="repeater-item">
          <div class="repeater-head">
            <strong>常見問題 #${i + 1}</strong>
            <div class="repeater-actions">
              ${moveBtns("cooperation.faqs", i, fList.length)}
              <button type="button" class="btn btn-danger btn-sm" data-delete-faq="${i}">刪除</button>
            </div>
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
      <div class="field-grid">
        <div class="field-group">
          <label>見證區標題</label>
          <input data-path="socialProof.title" value="${escapeAttr(sp.title || "合作足跡與夥伴回饋")}" />
        </div>
        <div class="field-group">
          <label>流程與問答區標題</label>
          <input data-path="cooperation.title" value="${escapeAttr(coop.title || "合作流程與常見問題")}" />
        </div>
        <div class="field-group full">
          <label>見證區副標</label>
          <input data-path="socialProof.subtitle" value="${escapeAttr(sp.subtitle || "")}" />
        </div>
        <div class="field-group full">
          <label>流程與問答區副標</label>
          <input data-path="cooperation.subtitle" value="${escapeAttr(coop.subtitle || "")}" />
        </div>
      </div>
      <div class="field-group">
        <label>合作與服務單位標籤（以全形或半形逗號分隔）</label>
        <input id="partners-csv-input" value="${escapeAttr((sp.partners || []).join("、"))}" placeholder="臺中教育大學、發一崇德台中道場、安心裝修 Anxin Reno" />
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; margin:18px 0 12px;">
        <strong>合作夥伴回饋（${tList.length} 則）</strong>
        <button type="button" id="add-testimonial-btn" class="btn btn-secondary btn-sm">＋ 新增見證</button>
      </div>
      <div class="repeater-list" style="margin-bottom:24px;">${testimonialsHtml}</div>

      <div style="display:flex; justify-content:space-between; align-items:center; margin:18px 0 12px;">
        <strong>合作流程步驟（${sList.length} 步）</strong>
        <button type="button" id="add-step-btn" class="btn btn-secondary btn-sm">＋ 新增步驟</button>
      </div>
      <div class="repeater-list" style="margin-bottom:24px;">${stepsHtml}</div>

      <div style="display:flex; justify-content:space-between; align-items:center; margin:18px 0 12px;">
        <strong>常見問題 FAQ（${fList.length} 題）</strong>
        <button type="button" id="add-faq-btn" class="btn btn-secondary btn-sm">＋ 新增問題</button>
      </div>
      <div class="repeater-list">${faqsHtml}</div>
    `;
  }

  if (sec === "credentials") {
    const expList = state.credentials.experiences || [];
    const certList = state.credentials.certifications || [];
    const exps = expList
      .map(
        (exp, i) => `
        <div class="repeater-item">
          <div class="repeater-head">
            <strong>學經歷 #${i + 1}</strong>
            <div class="repeater-actions">
              ${moveBtns("credentials.experiences", i, expList.length)}
              <button type="button" class="btn btn-danger btn-sm" data-delete-exp="${i}">刪除</button>
            </div>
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

    const certs = certList
      .map(
        (cert, i) => `
        <div class="repeater-item">
          <div class="repeater-head">
            <strong>認證 #${i + 1}</strong>
            <div class="repeater-actions">
              ${moveBtns("credentials.certifications", i, certList.length)}
              <button type="button" class="btn btn-danger btn-sm" data-delete-cert="${i}">刪除</button>
            </div>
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
      <div class="field-grid">
        <div class="field-group">
          <label>區塊主標題</label>
          <input data-path="credentials.title" value="${escapeAttr(state.credentials.title || "學經歷與專業認證")}" />
        </div>
        <div class="field-group">
          <label>區塊副標說明</label>
          <input data-path="credentials.subtitle" value="${escapeAttr(state.credentials.subtitle || "結合資訊工程底蘊、師資培育訓練與跨齡教學服務經驗。")}" />
        </div>
        <div class="field-group">
          <label>左欄標題（學經歷）</label>
          <input data-path="credentials.experiencesTitle" value="${escapeAttr(state.credentials.experiencesTitle || "學經歷與教學足跡")}" />
        </div>
        <div class="field-group">
          <label>右欄標題（認證）</label>
          <input data-path="credentials.certificationsTitle" value="${escapeAttr(state.credentials.certificationsTitle || "專業認證")}" />
        </div>
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; margin:12px 0;">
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
    <div class="field-grid">
      <div class="field-group">
        <label>教學理念標題</label>
        <input data-path="philosophy.title" value="${escapeAttr(state.philosophy.title || "教學與實作理念")}" />
      </div>
      <div class="field-group">
        <label>理念橫幅按鈕文字</label>
        <input data-path="philosophy.ctaText" value="${escapeAttr(state.philosophy.ctaText || "預約課程或合作諮詢")}" />
      </div>
    </div>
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
        <label>聯絡區主標題</label>
        <input data-path="contact.title" value="${escapeAttr(state.contact.title || "聯絡與合作方式")}" />
      </div>
      <div class="field-group">
        <label>左側合作卡片標題</label>
        <input data-path="contact.infoTitle" value="${escapeAttr(state.contact.infoTitle || "合作項目")}" />
      </div>
      <div class="field-group full">
        <label>聯絡區副標說明</label>
        <input data-path="contact.subtitle" value="${escapeAttr(state.contact.subtitle || "")}" />
      </div>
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

  return switcherHtml + visibilityBarHtml + renderSectionProps();
}
