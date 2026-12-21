function escapeAttr(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

const TABS = [
  { id: "projects", label: "作品網站管理" },
  { id: "hero", label: "首頁 Hero" },
  { id: "about", label: "關於我（故事）" },
  { id: "expertise", label: "教學專長" },
  { id: "credentials", label: "學經歷與認證" },
  { id: "contact", label: "理念與聯絡" }
];

export function mountAdminEditor(container, initialData, options) {
  let state = structuredClone(initialData);
  let activeTab = "projects";

  function render() {
    const tabsHtml = TABS.map(
      (t) =>
        `<button type="button" class="admin-tab ${t.id === activeTab ? "active" : ""}" data-tab="${t.id}">${t.label}</button>`
    ).join("");

    container.innerHTML = `
      <div class="admin-tabs">${tabsHtml}</div>
      <div class="editor-card" id="editor-panel">${renderTabBody()}</div>
      <div class="save-bar">
        <span id="save-status" class="save-status">變更後請點擊儲存發布。</span>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button type="button" id="reset-default-btn" class="btn btn-secondary btn-sm">重設為預設內容</button>
          <button type="button" id="save-publish-btn" class="btn btn-primary">儲存並發布變更</button>
        </div>
      </div>
    `;

    bindEvents();
  }

  function renderTabBody() {
    if (activeTab === "hero") {
      const h = state.hero;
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
          <div class="field-group">
            <label>頭像圖片路徑</label>
            <input data-path="hero.avatarUrl" value="${escapeAttr(h.avatarUrl)}" />
          </div>
          <div class="field-group">
            <label>頭像卡片姓名</label>
            <input data-path="hero.portraitName" value="${escapeAttr(h.portraitName)}" />
          </div>
        </div>
      `;
    }

    if (activeTab === "about") {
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

    if (activeTab === "expertise") {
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

    if (activeTab === "projects") {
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

    if (activeTab === "credentials") {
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
    `;
  }

  function setByPath(obj, path, value) {
    const keys = path.split(".");
    let cur = obj;
    for (let i = 0; i < keys.length - 1; i++) {
      cur = cur[keys[i]];
    }
    cur[keys[keys.length - 1]] = value;
  }

  function bindEvents() {
    container.querySelectorAll(".admin-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTab = btn.getAttribute("data-tab");
        render();
      });
    });

    container.querySelectorAll("[data-path]").forEach((el) => {
      el.addEventListener("input", () => {
        setByPath(state, el.getAttribute("data-path"), el.value);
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
          description: "請輸入作品簡介..."
        });
        render();
      });
    }

    container.querySelectorAll("[data-delete-project]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-delete-project"));
        state.projects.splice(idx, 1);
        render();
      });
    });

    container.querySelectorAll("[data-move-up]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-move-up"));
        if (idx > 0) {
          [state.projects[idx - 1], state.projects[idx]] = [state.projects[idx], state.projects[idx - 1]];
          render();
        }
      });
    });

    container.querySelectorAll("[data-move-down]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-move-down"));
        if (idx < state.projects.length - 1) {
          [state.projects[idx + 1], state.projects[idx]] = [state.projects[idx], state.projects[idx + 1]];
          render();
        }
      });
    });

    const addExpBtn = container.querySelector("#add-exp-btn");
    if (addExpBtn) {
      addExpBtn.addEventListener("click", () => {
        state.credentials.experiences.push({ title: "新學經歷", subtitle: "補充說明" });
        render();
      });
    }

    container.querySelectorAll("[data-delete-exp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.credentials.experiences.splice(Number(btn.getAttribute("data-delete-exp")), 1);
        render();
      });
    });

    const addCertBtn = container.querySelector("#add-cert-btn");
    if (addCertBtn) {
      addCertBtn.addEventListener("click", () => {
        state.credentials.certifications.push({ name: "新專業認證", detail: "" });
        render();
      });
    }

    container.querySelectorAll("[data-delete-cert]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.credentials.certifications.splice(Number(btn.getAttribute("data-delete-cert")), 1);
        render();
      });
    });

    const saveStatus = container.querySelector("#save-status");
    const saveBtn = container.querySelector("#save-publish-btn");
    if (saveBtn) {
      saveBtn.addEventListener("click", async () => {
        saveBtn.disabled = true;
        saveStatus.textContent = "儲存中...";
        try {
          const res = await options.onSave(state);
          saveStatus.textContent =
            res.target === "firestore"
              ? `已發布至 Firestore 雲端（${new Date(res.updatedAt).toLocaleTimeString()}）`
              : `已儲存至本機預覽草稿（${new Date(res.updatedAt).toLocaleTimeString()}）`;
        } catch (err) {
          saveStatus.textContent = "儲存失敗：" + err.message;
        } finally {
          saveBtn.disabled = false;
        }
      });
    }

    const resetBtn = container.querySelector("#reset-default-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        state = options.onReset();
        render();
      });
    }
  }

  render();

  return {
    getData: () => structuredClone(state),
    setData: (nextData) => {
      state = structuredClone(nextData);
      render();
    }
  };
}
