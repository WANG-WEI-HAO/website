import { SECTION_META, CUSTOM_BLOCK_TYPES, escapeAttr } from "./constants.js";

export function renderLayoutPanel(state) {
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
