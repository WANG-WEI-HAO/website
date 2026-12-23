import qrcode from "../vendor/qrcode-generator.mjs";
import { resolveImageUrl } from "./media-utils.js";

export const DEFAULT_QR_CARD = {
  url: "https://weihao-wang.web.app",
  phone: "",
  lineId: "",
  fgColor: "#1f6b63",
  fgColor2: "#c75b39",
  useGradient: true,
  gradientType: "linear",
  bgColor: "#ffffff",
  bodyStyle: "rounded",
  eyeFrameStyle: "rounded",
  eyeBallStyle: "circle",
  logoMode: "brand",
  customLogoUrl: ""
};

function isFinderCell(r, c, count) {
  const inTop = r < 7;
  const inBottom = r >= count - 7;
  const inLeft = c < 7;
  const inRight = c >= count - 7;
  return (inTop && inLeft) || (inTop && inRight) || (inBottom && inLeft);
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawBodyModule(ctx, x, y, cell, style, isDarkNeighbor) {
  if (style === "dots") {
    const r = cell * 0.42;
    ctx.beginPath();
    ctx.arc(x + cell / 2, y + cell / 2, r, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (style === "rounded") {
    const pad = cell * 0.06;
    drawRoundedRectPath(ctx, x + pad, y + pad, cell - pad * 2, cell - pad * 2, cell * 0.34);
    ctx.fill();
    return;
  }

  if (style === "classy") {
    const r = cell * 0.42;
    const tl = !isDarkNeighbor.top && !isDarkNeighbor.left ? r : 0;
    const br = !isDarkNeighbor.bottom && !isDarkNeighbor.right ? r : 0;
    ctx.beginPath();
    ctx.moveTo(x + tl, y);
    ctx.lineTo(x + cell, y);
    ctx.lineTo(x + cell, y + cell - br);
    if (br > 0) ctx.arcTo(x + cell, y + cell, x + cell - br, y + cell, br);
    else ctx.lineTo(x + cell, y + cell);
    ctx.lineTo(x, y + cell);
    ctx.lineTo(x, y + tl);
    if (tl > 0) ctx.arcTo(x, y, x + tl, y, tl);
    ctx.closePath();
    ctx.fill();
    return;
  }

  // default square
  ctx.fillRect(x, y, cell + 0.35, cell + 0.35);
}

function drawFinderEye(ctx, ox, oy, cell, frameStyle, ballStyle, fillStyle, bgColor) {
  const outerSize = cell * 7;
  const innerCut = cell * 5;
  const ballSize = cell * 3;

  ctx.fillStyle = fillStyle;
  if (frameStyle === "circle") {
    ctx.beginPath();
    ctx.arc(ox + outerSize / 2, oy + outerSize / 2, outerSize / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.arc(ox + outerSize / 2, oy + outerSize / 2, innerCut / 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (frameStyle === "rounded") {
    drawRoundedRectPath(ctx, ox, oy, outerSize, outerSize, cell * 1.6);
    ctx.fill();
    ctx.fillStyle = bgColor;
    drawRoundedRectPath(ctx, ox + cell, oy + cell, innerCut, innerCut, cell * 1.1);
    ctx.fill();
  } else {
    ctx.fillRect(ox, oy, outerSize, outerSize);
    ctx.fillStyle = bgColor;
    ctx.fillRect(ox + cell, oy + cell, innerCut, innerCut);
  }

  const bx = ox + cell * 2;
  const by = oy + cell * 2;
  ctx.fillStyle = fillStyle;
  if (ballStyle === "circle") {
    ctx.beginPath();
    ctx.arc(bx + ballSize / 2, by + ballSize / 2, ballSize / 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (ballStyle === "diamond") {
    const cx = bx + ballSize / 2;
    const cy = by + ballSize / 2;
    const hr = ballSize * 0.54;
    ctx.beginPath();
    ctx.moveTo(cx, cy - hr);
    ctx.lineTo(cx + hr, cy);
    ctx.lineTo(cx, cy + hr);
    ctx.lineTo(cx - hr, cy);
    ctx.closePath();
    ctx.fill();
  } else if (frameStyle === "rounded") {
    drawRoundedRectPath(ctx, bx, by, ballSize, ballSize, cell * 0.75);
    ctx.fill();
  } else {
    ctx.fillRect(bx, by, ballSize, ballSize);
  }
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Image load failed"));
    img.src = src;
  });
}

export async function renderQrMonkeyCanvas(canvas, rawOptions = {}, heroData = {}) {
  if (!canvas) return;
  const opts = { ...DEFAULT_QR_CARD, ...rawOptions };
  const text = (opts.url || "https://weihao-wang.web.app").trim();
  const hasLogo = opts.logoMode && opts.logoMode !== "none";

  const qr = qrcode(0, hasLogo ? "H" : "M");
  qr.addData(text);
  qr.make();

  const count = qr.getModuleCount();
  const size = Number(opts.size) || 720;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const quietModules = 3;
  const cell = size / (count + quietModules * 2);
  const offset = quietModules * cell;

  ctx.fillStyle = opts.bgColor || "#ffffff";
  ctx.fillRect(0, 0, size, size);

  let fillStyle = opts.fgColor || "#1f6b63";
  if (opts.useGradient) {
    const grad =
      opts.gradientType === "radial"
        ? ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.65)
        : ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, opts.fgColor || "#1f6b63");
    grad.addColorStop(1, opts.fgColor2 || "#c75b39");
    fillStyle = grad;
  }

  const centerClearRatio = hasLogo ? 0.22 : 0;
  const clearHalf = (size * centerClearRatio) / 2;
  const center = size / 2;

  ctx.fillStyle = fillStyle;
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (!qr.isDark(r, c)) continue;
      if (isFinderCell(r, c, count)) continue;

      const x = offset + c * cell;
      const y = offset + r * cell;
      if (hasLogo) {
        const mx = x + cell / 2;
        const my = y + cell / 2;
        if (Math.abs(mx - center) < clearHalf && Math.abs(my - center) < clearHalf) {
          continue;
        }
      }

      drawBodyModule(ctx, x, y, cell, opts.bodyStyle || "rounded", {
        top: r > 0 && qr.isDark(r - 1, c),
        bottom: r < count - 1 && qr.isDark(r + 1, c),
        left: c > 0 && qr.isDark(r, c - 1),
        right: c < count - 1 && qr.isDark(r, c + 1)
      });
    }
  }

  // Draw 3 finder eyes
  const eyePositions = [
    [offset, offset],
    [offset + (count - 7) * cell, offset],
    [offset, offset + (count - 7) * cell]
  ];
  eyePositions.forEach(([ex, ey]) => {
    drawFinderEye(
      ctx,
      ex,
      ey,
      cell,
      opts.eyeFrameStyle || "rounded",
      opts.eyeBallStyle || "circle",
      fillStyle,
      opts.bgColor || "#ffffff"
    );
  });

  if (!hasLogo) return;

  let logoSrc = "assets/icon-192.png";
  if (opts.logoMode === "avatar") {
    logoSrc = resolveImageUrl(heroData?.avatarUrl, "assets/avatar.jpg");
  } else if (opts.logoMode === "custom" && opts.customLogoUrl) {
    logoSrc = resolveImageUrl(opts.customLogoUrl, "assets/icon-192.png");
  }

  try {
    const img = await loadImage(logoSrc);
    const boxSize = size * 0.21;
    const bx = center - boxSize / 2;
    const by = center - boxSize / 2;
    const pad = boxSize * 0.1;

    ctx.fillStyle = opts.bgColor || "#ffffff";
    drawRoundedRectPath(ctx, bx - pad, by - pad, boxSize + pad * 2, boxSize + pad * 2, boxSize * 0.22);
    ctx.fill();

    ctx.save();
    drawRoundedRectPath(ctx, bx, by, boxSize, boxSize, boxSize * 0.18);
    ctx.clip();
    ctx.drawImage(img, bx, by, boxSize, boxSize);
    ctx.restore();
  } catch {
    // Logo failed to load; QR remains valid without center image
  }
}

export function buildVCardString(data = {}) {
  const hero = data.hero || {};
  const contact = data.contact || {};
  const qr = data.qrCard || {};
  const fullName = (hero.portraitName || hero.name || "王煒豪 Wei-Hao Wang").trim();
  const role = String(hero.title || "AI 自動化開發 × 資訊科技教育者")
    .replace(/^王煒豪\s*[｜|·\-]\s*/, "")
    .trim();
  const url = (qr.url || "https://weihao-wang.web.app").trim();
  const email = (contact.email || "1999wangweihao@gmail.com").trim();
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${fullName}`,
    `N:${fullName};;;;`,
    `TITLE:${role}`,
    email ? `EMAIL;TYPE=INTERNET:${email}` : "",
    qr.phone ? `TEL;TYPE=CELL:${qr.phone.trim()}` : "",
    url ? `URL:${url}` : "",
    qr.lineId ? `NOTE:LINE ID: ${qr.lineId.trim()} | ${hero.lead || ""}` : `NOTE:${hero.lead || ""}`,
    "END:VCARD"
  ].filter(Boolean);
  return lines.join("\r\n");
}
