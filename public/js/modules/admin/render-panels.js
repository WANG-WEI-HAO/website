import { renderLayoutPanel } from "./panel-layout.js";
import { renderMediaPanel } from "./panel-media.js";
import { renderThemePanel } from "./panel-theme.js";
import { renderPropsPanel } from "./panel-props.js";
import { renderQrCodePanel } from "./panel-qrcode.js";

export function renderTabBody(state, activeTab, activeSection) {
  if (activeTab === "layout") return renderLayoutPanel(state);
  if (activeTab === "media") return renderMediaPanel(state);
  if (activeTab === "theme") return renderThemePanel(state);
  if (activeTab === "qrcode") return renderQrCodePanel(state);
  return renderPropsPanel(state, activeSection);
}
