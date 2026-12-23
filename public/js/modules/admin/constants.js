export function escapeAttr(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

let toastTimer = null;

export function showToast(msg) {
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

export const THEME_PRESETS = {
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

export const TABS = [
  { id: "props", label: "屬性" },
  { id: "layout", label: "區段" },
  { id: "media", label: "媒體" },
  { id: "theme", label: "主題" },
  { id: "qrcode", label: "名片 QR" }
];

export const PROP_SECTIONS = [
  { id: "hero", label: "首頁 Hero 與社群按鈕" },
  { id: "about", label: "關於我（故事）" },
  { id: "expertise", label: "教學專長與亮點" },
  { id: "projects", label: "線上作品與網站" },
  { id: "videos", label: "影音剪輯作品" },
  { id: "trust", label: "見證與合作流程" },
  { id: "credentials", label: "學經歷與專業認證" },
  { id: "contact", label: "教學理念與聯絡" }
];

export const SECTION_META = {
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

export const DEFAULT_SECTION_ORDER = Object.keys(SECTION_META);

export const CUSTOM_BLOCK_TYPES = [
  { type: "richtext", label: "文字方塊", icon: "📝" },
  { type: "split", label: "圖文並茂", icon: "🖼️" },
  { type: "image", label: "單張圖片", icon: "📷" },
  { type: "cta", label: "行動按鈕", icon: "🔘" },
  { type: "faq", label: "問答清單", icon: "❓" },
  { type: "divider", label: "分隔線", icon: "➖" }
];
