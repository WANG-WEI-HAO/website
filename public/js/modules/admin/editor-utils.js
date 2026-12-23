import { THEME_PRESETS, DEFAULT_SECTION_ORDER } from "./constants.js";
import { DEFAULT_QR_CARD } from "../qr-monkey.js";

export function setByPath(obj, path, value) {
  const keys = path.split(".");
  let cur = obj;
  for (let i = 0; i < keys.length - 1; i++) {
    cur = cur[keys[i]];
  }
  cur[keys[keys.length - 1]] = value;
}

export function normalizeEditorState(initialData) {
  const state = structuredClone(initialData || {});
  if (!state.theme) {
    state.theme = {
      preset: "warm-edu",
      ...THEME_PRESETS["warm-edu"],
      radiusStyle: "rounded",
      bannerHeight: 440,
      bannerScrim: "medium"
    };
  }
  state.qrCard = {
    ...DEFAULT_QR_CARD,
    ...(state.qrCard || {})
  };
  if (!state.mediaLibrary) {
    state.mediaLibrary = { driveFolderUrl: "", items: [] };
  }
  if (!Array.isArray(state.customBlocks)) {
    state.customBlocks = [];
  }
  const customIds = state.customBlocks.map((b) => b && b.id).filter(Boolean);
  const allowedSectionIds = new Set([...DEFAULT_SECTION_ORDER, ...customIds]);
  if (!Array.isArray(state.sectionOrder) || state.sectionOrder.length === 0) {
    state.sectionOrder = [...DEFAULT_SECTION_ORDER, ...customIds];
  } else {
    const valid = state.sectionOrder.filter((id) => allowedSectionIds.has(id));
    const missing = [...DEFAULT_SECTION_ORDER, ...customIds].filter((id) => !valid.includes(id));
    state.sectionOrder = [...valid, ...missing];
  }
  if (!state.hiddenSections || typeof state.hiddenSections !== "object") {
    state.hiddenSections = {};
  }
  return state;
}
