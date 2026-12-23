import { escapeAttr } from "./constants.js";

export const PALETTE_SWATCHES = [
  "#1f6b63",
  "#0f766e",
  "#0284c7",
  "#1e3a8a",
  "#4338ca",
  "#6d28d9",
  "#db2777",
  "#c75b39",
  "#dc2626",
  "#d97706",
  "#059669",
  "#18181b",
  "#334155",
  "#64748b",
  "#faf8f4",
  "#eef5f3",
  "#fffbeb",
  "#ffffff"
];

/**
 * 渲染調色盤欄位（原生拾色器 + Hex 輸入框 + 快速色票盤）
 */
export function renderColorPaletteField({
  id,
  label,
  value = "#1f6b63",
  dataPath = "",
  swatches = PALETTE_SWATCHES
}) {
  const safeVal = /^#[0-9a-fA-F]{6}$/.test(String(value).trim()) ? String(value).trim() : "#1f6b63";
  const pathAttr = dataPath ? `data-path="${escapeAttr(dataPath)}"` : "";
  const swatchesHtml = swatches
    .map(
      (hex) => `
      <button
        type="button"
        class="cp-swatch ${safeVal.toLowerCase() === hex.toLowerCase() ? "active" : ""}"
        data-cp-pick="${hex}"
        style="background:${hex};"
        title="${hex}"
        aria-label="選擇顏色 ${hex}"
      ></button>
    `
    )
    .join("");

  return `
    <div class="field-group cp-field" data-cp-root="${escapeAttr(id)}">
      <label for="${escapeAttr(id)}">${escapeAttr(label)}</label>
      <div class="cp-input-row">
        <input type="color" id="${escapeAttr(id)}" class="cp-native" value="${escapeAttr(safeVal)}" ${pathAttr} />
        <input type="text" class="cp-hex" value="${escapeAttr(safeVal.toUpperCase())}" maxlength="7" spellcheck="false" aria-label="${escapeAttr(label)} Hex 色碼" />
        <button type="button" class="cp-toggle-btn" title="展開調色盤色票" aria-expanded="false">🎨</button>
      </div>
      <div class="cp-popover hidden">${swatchesHtml}</div>
    </div>
  `;
}

/**
 * 綁定容器內所有調色盤模組互動
 */
export function bindColorPaletteFields(rootEl, onChangeColor) {
  if (!rootEl) return;
  rootEl.querySelectorAll("[data-cp-root]").forEach((wrap) => {
    const nativeEl = wrap.querySelector(".cp-native");
    const hexEl = wrap.querySelector(".cp-hex");
    const toggleBtn = wrap.querySelector(".cp-toggle-btn");
    const popover = wrap.querySelector(".cp-popover");
    if (!nativeEl || !hexEl) return;

    const syncUI = (hex) => {
      const norm = hex.toLowerCase();
      nativeEl.value = norm;
      hexEl.value = norm.toUpperCase();
      wrap.querySelectorAll("[data-cp-pick]").forEach((btn) => {
        btn.classList.toggle("active", btn.getAttribute("data-cp-pick").toLowerCase() === norm);
      });
    };

    const emit = (hex) => {
      syncUI(hex);
      if (onChangeColor) {
        onChangeColor(nativeEl.id, hex, nativeEl);
      } else {
        nativeEl.dispatchEvent(new Event("input", { bubbles: true }));
      }
    };

    nativeEl.addEventListener("input", () => {
      syncUI(nativeEl.value);
      if (onChangeColor) onChangeColor(nativeEl.id, nativeEl.value, nativeEl);
    });

    hexEl.addEventListener("input", () => {
      const raw = hexEl.value.trim();
      const withHash = raw.startsWith("#") ? raw : `#${raw}`;
      if (/^#[0-9a-fA-F]{6}$/.test(withHash)) {
        emit(withHash);
      }
    });

    toggleBtn?.addEventListener("click", () => {
      const willOpen = popover?.classList.contains("hidden");
      popover?.classList.toggle("hidden", !willOpen);
      toggleBtn.setAttribute("aria-expanded", String(Boolean(willOpen)));
    });

    wrap.querySelectorAll("[data-cp-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const hex = btn.getAttribute("data-cp-pick");
        if (hex) emit(hex);
      });
    });
  });
}
