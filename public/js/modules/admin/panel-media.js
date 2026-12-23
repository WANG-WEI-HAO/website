import { resolveImageUrl } from "../media-utils.js";
import { escapeAttr } from "./constants.js";

export function renderMediaPanel(state) {
  const lib = state.mediaLibrary;
  const itemsHtml = (lib.items || [])
    .map((item, i) => {
      const previewSrc = resolveImageUrl(item.url, item.fallbackUrl || "");
      const isCurrentAvatar = state.hero.avatarUrl === item.url || state.hero.avatarUrl === item.fallbackUrl;
      const isCurrentCover = (state.hero.coverUrl || "assets/cover-banner.jpg") === item.url || (state.hero.coverUrl || "assets/cover-banner.jpg") === item.fallbackUrl;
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
              <button type="button" class="btn ${isCurrentCover ? "btn-primary" : "btn-secondary"} btn-sm" data-set-cover="${i}">
                ${isCurrentCover ? "✓ 目前封面" : "設為首頁封面"}
              </button>
              <button type="button" class="btn ${isCurrentBanner ? "btn-primary" : "btn-secondary"} btn-sm" data-set-banner="${i}">
                ${isCurrentBanner ? "✓ 目前理念圖" : "設為理念橫幅"}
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
