/**
 * 主題樣式套用模組：將 CMS 設定的色彩、圓角與橫幅參數套用至 CSS 變數
 */
const RADIUS_PRESETS = {
  sharp: { sm: "4px", md: "8px", lg: "12px" },
  rounded: { sm: "8px", md: "14px", lg: "22px" },
  pill: { sm: "12px", md: "20px", lg: "30px" }
};

export function applyTheme(theme) {
  if (!theme) return;
  const root = document.documentElement;

  if (theme.primaryColor) {
    root.style.setProperty("--brand-primary", theme.primaryColor);
    root.style.setProperty("--brand-primary-hover", theme.primaryColor);
  }
  if (theme.accentColor) {
    root.style.setProperty("--brand-accent", theme.accentColor);
  }
  if (theme.pageBgColor) {
    root.style.setProperty("--bg-page", theme.pageBgColor);
  }
  if (theme.tintBgColor) {
    root.style.setProperty("--bg-tint", theme.tintBgColor);
  }

  const radius = RADIUS_PRESETS[theme.radiusStyle] || RADIUS_PRESETS.rounded;
  root.style.setProperty("--radius-sm", radius.sm);
  root.style.setProperty("--radius-md", radius.md);
  root.style.setProperty("--radius-lg", radius.lg);

  if (theme.bannerHeight) {
    root.style.setProperty("--banner-min-height", `${Number(theme.bannerHeight)}px`);
  }

  if (theme.bannerScrim) {
    const scrimOpacityMap = {
      light: "0.72",
      medium: "0.88",
      dark: "0.95"
    };
    const rightAlpha = scrimOpacityMap[theme.bannerScrim] || "0.88";
    root.style.setProperty("--banner-scrim-end", rightAlpha);
  }
}
