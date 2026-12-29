import qrcode from "../vendor/qrcode-generator.mjs";
import { resolveImageUrl } from "./media-utils.js";

export const DEFAULT_QR_CARD = {
  contentType: "url",
  url: "https://weihao-wang.web.app",
  textContent: "",
  emailTo: "",
  emailSubject: "",
  emailBody: "",
  smsPhone: "",
  smsBody: "",
  wifiSsid: "",
  wifiPass: "",
  wifiAuth: "WPA",
  wifiHidden: false,
  phone: "",
  lineId: "",
  fgColor: "#1f6b63",
  fgColor2: "#c75b39",
  useGradient: true,
  gradientType: "linear",
  bgColor: "#ffffff",
  customEyeColor: false,
  eyeFrameColor: "#1f6b63",
  eyeBallColor: "#c75b39",
  bodyStyle: "rounded",
  eyeFrameStyle: "rounded",
  eyeBallStyle: "circle",
  logoMode: "brand",
  customLogoUrl: "",
  logoScale: 0.21,
  logoPadding: true,
  logoShape: "rounded",
  ecLevel: "H",
  cardStyle: "brand",
  badgeText: "",
  cardLead: "",
  backHint: "",
  showHeroButton: true,
  showProjectsOnCard: true,
  showSocialsOnCard: true,
  showSpotlightBtn: true,
  defaultFlipBack: false
};

export const QR_COLOR_PRESETS = [
  { label: "翡翠銅橘（品牌）", fgColor: "#1f6b63", fgColor2: "#c75b39", bgColor: "#ffffff", useGradient: true, customEyeColor: false },
  { label: "經典極簡黑", fgColor: "#18181b", fgColor2: "#18181b", bgColor: "#ffffff", useGradient: false, customEyeColor: false },
  { label: "深海科技藍", fgColor: "#1e3a8a", fgColor2: "#0284c7", bgColor: "#ffffff", useGradient: true, customEyeColor: true, eyeFrameColor: "#1e3a8a", eyeBallColor: "#0ea5e9" },
  { label: "暮光紫紅", fgColor: "#6d28d9", fgColor2: "#db2777", bgColor: "#ffffff", useGradient: true, customEyeColor: true, eyeFrameColor: "#4c1d95", eyeBallColor: "#db2777" },
  { label: "暖陽琥珀", fgColor: "#b45309", fgColor2: "#dc2626", bgColor: "#fffbeb", useGradient: true, customEyeColor: false },
  { label: "暗夜霓虹綠", fgColor: "#059669", fgColor2: "#0d9488", bgColor: "#0f172a", useGradient: true, customEyeColor: true, eyeFrameColor: "#34d399", eyeBallColor: "#f59e0b" }
];

export function buildQrContentPayload(rawOptions = {}, siteData = {}) {
  const q = { ...DEFAULT_QR_CARD, ...rawOptions };
  const type = q.contentType || "url";
  if (type === "text") {
    return (q.textContent || q.url || "https://weihao-wang.web.app").trim();
  }
  if (type === "email") {
    const to = (q.emailTo || siteData?.contact?.email || "1999wangweihao@gmail.com").trim();
    const params = new URLSearchParams();
    if (q.emailSubject) params.set("subject", q.emailSubject);
    if (q.emailBody) params.set("body", q.emailBody);
    const qs = params.toString();
    return qs ? `mailto:${to}?${qs}` : `mailto:${to}`;
  }
  if (type === "phone") {
    const tel = (q.phone || "").trim();
    return tel ? `tel:${tel}` : "https://weihao-wang.web.app";
  }
  if (type === "sms") {
    const tel = (q.smsPhone || q.phone || "").trim();
    const body = (q.smsBody || "").trim();
    return `SMSTO:${tel}:${body}`;
  }
  if (type === "vcard") {
    return buildVCardString({ ...siteData, qrCard: q });
  }
  if (type === "wifi") {
    const auth = q.wifiAuth || "WPA";
    const ssid = (q.wifiSsid || "").replaceAll(";", "\\;");
    const pass = (q.wifiPass || "").replaceAll(";", "\\;");
    const hidden = q.wifiHidden ? "true" : "false";
    return auth === "nopass"
      ? `WIFI:T:nopass;S:${ssid};H:${hidden};;`
      : `WIFI:T:${auth};S:${ssid};P:${pass};H:${hidden};;`;
  }
  return (q.url || "https://weihao-wang.web.app").trim();
}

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

function drawLeafPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + h - radius);
  ctx.arcTo(x + w, y + h, x + w - radius, y + h, radius);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x, y + radius);
  ctx.arcTo(x, y, x + radius, y, radius);
  ctx.closePath();
}

function drawBodyModule(ctx, x, y, cell, style, n) {
  if (style === "dots") {
    ctx.beginPath();
    ctx.arc(x + cell / 2, y + cell / 2, cell * 0.42, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (style === "rounded") {
    const pad = cell * 0.06;
    drawRoundedRectPath(ctx, x + pad, y + pad, cell - pad * 2, cell - pad * 2, cell * 0.34);
    ctx.fill();
    return;
  }

  if (style === "extra-rounded") {
    const r = cell * 0.48;
    const tl = !n.top && !n.left ? r : 0;
    const tr = !n.top && !n.right ? r : 0;
    const br = !n.bottom && !n.right ? r : 0;
    const bl = !n.bottom && !n.left ? r : 0;
    ctx.beginPath();
    ctx.moveTo(x + tl, y);
    ctx.lineTo(x + cell - tr, y);
    if (tr > 0) ctx.arcTo(x + cell, y, x + cell, y + tr, tr);
    else ctx.lineTo(x + cell, y);
    ctx.lineTo(x + cell, y + cell - br);
    if (br > 0) ctx.arcTo(x + cell, y + cell, x + cell - br, y + cell, br);
    else ctx.lineTo(x + cell, y + cell);
    ctx.lineTo(x + bl, y + cell);
    if (bl > 0) ctx.arcTo(x, y + cell, x, y + cell - bl, bl);
    else ctx.lineTo(x, y + cell);
    ctx.lineTo(x, y + tl);
    if (tl > 0) ctx.arcTo(x, y, x + tl, y, tl);
    ctx.closePath();
    ctx.fill();
    return;
  }

  if (style === "classy") {
    const r = cell * 0.42;
    const tl = !n.top && !n.left ? r : 0;
    const br = !n.bottom && !n.right ? r : 0;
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

  ctx.fillRect(x, y, cell + 0.35, cell + 0.35);
}

function drawFinderEye(ctx, ox, oy, cell, frameStyle, ballStyle, frameFillStyle, ballFillStyle, bgColor) {
  const outerSize = cell * 7;
  const innerCut = cell * 5;
  const ballSize = cell * 3;

  ctx.fillStyle = frameFillStyle;
  if (frameStyle === "circle") {
    ctx.beginPath();
    ctx.arc(ox + outerSize / 2, oy + outerSize / 2, outerSize / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.arc(ox + outerSize / 2, oy + outerSize / 2, innerCut / 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (frameStyle === "leaf") {
    drawLeafPath(ctx, ox, oy, outerSize, outerSize, cell * 2.2);
    ctx.fill();
    ctx.fillStyle = bgColor;
    drawLeafPath(ctx, ox + cell, oy + cell, innerCut, innerCut, cell * 1.5);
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
  ctx.fillStyle = ballFillStyle;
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
  } else if (ballStyle === "rounded" || frameStyle === "rounded" || frameStyle === "leaf") {
    drawRoundedRectPath(ctx, bx, by, ballSize, ballSize, cell * 0.8);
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
  const siteCtx = heroData?.hero ? heroData : { hero: heroData };
  const text = buildQrContentPayload(opts, siteCtx);
  const hasLogo = opts.logoMode && opts.logoMode !== "none";
  const ec = hasLogo && !opts.ecLevel ? "H" : opts.ecLevel || (hasLogo ? "H" : "M");

  const qr = qrcode(0, ec);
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

  const logoScale = Math.min(0.27, Math.max(0.14, Number(opts.logoScale) || 0.21));
  const centerClearRatio = hasLogo ? logoScale + 0.02 : 0;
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

  const frameFillStyle = opts.customEyeColor ? opts.eyeFrameColor || fillStyle : fillStyle;
  const ballFillStyle = opts.customEyeColor ? opts.eyeBallColor || fillStyle : fillStyle;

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
      frameFillStyle,
      ballFillStyle,
      opts.bgColor || "#ffffff"
    );
  });

  if (!hasLogo) return;

  let logoSrc = "assets/icon-192.png";
  if (opts.logoMode === "avatar") {
    logoSrc = resolveImageUrl(heroData?.avatarUrl, "assets/avatar.jpg");
  } else if (opts.logoMode === "custom" && opts.customLogoUrl) {
    logoSrc = opts.customLogoUrl.startsWith("data:")
      ? opts.customLogoUrl
      : resolveImageUrl(opts.customLogoUrl, "assets/icon-192.png");
  }

  try {
    const img = await loadImage(logoSrc);
    const boxSize = size * logoScale;
    const bx = center - boxSize / 2;
    const by = center - boxSize / 2;
    const pad = opts.logoPadding !== false ? boxSize * 0.1 : 0;
    const isCircle = opts.logoShape === "circle";

    if (pad > 0) {
      ctx.fillStyle = opts.bgColor || "#ffffff";
      if (isCircle) {
        ctx.beginPath();
        ctx.arc(center, center, boxSize / 2 + pad, 0, Math.PI * 2);
        ctx.fill();
      } else {
        drawRoundedRectPath(ctx, bx - pad, by - pad, boxSize + pad * 2, boxSize + pad * 2, boxSize * 0.22);
        ctx.fill();
      }
    }

    ctx.save();
    if (isCircle) {
      ctx.beginPath();
      ctx.arc(center, center, boxSize / 2, 0, Math.PI * 2);
    } else {
      drawRoundedRectPath(ctx, bx, by, boxSize, boxSize, boxSize * 0.18);
    }
    ctx.clip();
    ctx.drawImage(img, bx, by, boxSize, boxSize);
    ctx.restore();
  } catch {
    // Logo failed to load; QR remains valid without center image
  }
}

export function buildQrSvgString(rawOptions = {}, siteData = {}) {
  const opts = { ...DEFAULT_QR_CARD, ...rawOptions };
  const text = buildQrContentPayload(opts, siteData);
  const hasLogo = opts.logoMode && opts.logoMode !== "none";
  const ec = opts.ecLevel || (hasLogo ? "H" : "M");

  const qr = qrcode(0, ec);
  qr.addData(text);
  qr.make();

  const count = qr.getModuleCount();
  const quiet = 3;
  const total = count + quiet * 2;
  const size = 1000;
  const cell = size / total;
  const offset = quiet * cell;
  const bgColor = opts.bgColor || "#ffffff";
  const fillRef = opts.useGradient ? "url(#qrGrad)" : opts.fgColor || "#1f6b63";
  const frameFill = opts.customEyeColor ? opts.eyeFrameColor || fillRef : fillRef;
  const ballFill = opts.customEyeColor ? opts.eyeBallColor || fillRef : fillRef;

  const gradDef = opts.useGradient
    ? opts.gradientType === "radial"
      ? `<radialGradient id="qrGrad" cx="50%" cy="50%" r="65%"><stop offset="0%" stop-color="${opts.fgColor || "#1f6b63"}"/><stop offset="100%" stop-color="${opts.fgColor2 || "#c75b39"}"/></radialGradient>`
      : `<linearGradient id="qrGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${opts.fgColor || "#1f6b63"}"/><stop offset="100%" stop-color="${opts.fgColor2 || "#c75b39"}"/></linearGradient>`
    : "";

  const logoScale = Math.min(0.27, Math.max(0.14, Number(opts.logoScale) || 0.21));
  const clearHalf = hasLogo ? (size * (logoScale + 0.02)) / 2 : 0;
  const center = size / 2;

  const shapes = [];
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (!qr.isDark(r, c) || isFinderCell(r, c, count)) continue;
      const xNum = offset + c * cell;
      const yNum = offset + r * cell;
      if (hasLogo && Math.abs(xNum + cell / 2 - center) < clearHalf && Math.abs(yNum + cell / 2 - center) < clearHalf) {
        continue;
      }
      const x = xNum.toFixed(2);
      const y = yNum.toFixed(2);
      if (opts.bodyStyle === "dots") {
        shapes.push(`<circle cx="${(xNum + cell / 2).toFixed(2)}" cy="${(yNum + cell / 2).toFixed(2)}" r="${(cell * 0.42).toFixed(2)}" fill="${fillRef}"/>`);
      } else {
        const rx = opts.bodyStyle === "rounded" || opts.bodyStyle === "extra-rounded" || opts.bodyStyle === "classy" ? (cell * 0.34).toFixed(2) : "0";
        shapes.push(`<rect x="${x}" y="${y}" width="${(cell + 0.3).toFixed(2)}" height="${(cell + 0.3).toFixed(2)}" rx="${rx}" fill="${fillRef}"/>`);
      }
    }
  }

  const eyeCoords = [
    [offset, offset],
    [offset + (count - 7) * cell, offset],
    [offset, offset + (count - 7) * cell]
  ];
  const frameStyle = opts.eyeFrameStyle || "rounded";
  const ballStyle = opts.eyeBallStyle || "circle";
  eyeCoords.forEach(([ex, ey]) => {
    const outer = cell * 7;
    const inner = cell * 5;
    const ball = cell * 3;
    const cx = (ex + outer / 2).toFixed(2);
    const cy = (ey + outer / 2).toFixed(2);
    if (frameStyle === "circle") {
      shapes.push(`<circle cx="${cx}" cy="${cy}" r="${(outer / 2).toFixed(2)}" fill="${frameFill}"/>`);
      shapes.push(`<circle cx="${cx}" cy="${cy}" r="${(inner / 2).toFixed(2)}" fill="${bgColor}"/>`);
    } else {
      const rxO = frameStyle === "rounded" || frameStyle === "leaf" ? (cell * 1.6).toFixed(2) : "0";
      const rxI = frameStyle === "rounded" || frameStyle === "leaf" ? (cell * 1.1).toFixed(2) : "0";
      shapes.push(`<rect x="${ex.toFixed(2)}" y="${ey.toFixed(2)}" width="${outer.toFixed(2)}" height="${outer.toFixed(2)}" rx="${rxO}" fill="${frameFill}"/>`);
      shapes.push(`<rect x="${(ex + cell).toFixed(2)}" y="${(ey + cell).toFixed(2)}" width="${inner.toFixed(2)}" height="${inner.toFixed(2)}" rx="${rxI}" fill="${bgColor}"/>`);
    }
    const bx = ex + cell * 2;
    const by = ey + cell * 2;
    if (ballStyle === "circle") {
      shapes.push(`<circle cx="${cx}" cy="${cy}" r="${(ball / 2).toFixed(2)}" fill="${ballFill}"/>`);
    } else if (ballStyle === "diamond") {
      const hr = ball * 0.54;
      shapes.push(`<polygon points="${cx},${(Number(cy) - hr).toFixed(2)} ${(Number(cx) + hr).toFixed(2)},${cy} ${cx},${(Number(cy) + hr).toFixed(2)} ${(Number(cx) - hr).toFixed(2)},${cy}" fill="${ballFill}"/>`);
    } else {
      const rxB = ballStyle === "rounded" ? (cell * 0.8).toFixed(2) : "0";
      shapes.push(`<rect x="${bx.toFixed(2)}" y="${by.toFixed(2)}" width="${ball.toFixed(2)}" height="${ball.toFixed(2)}" rx="${rxB}" fill="${ballFill}"/>`);
    }
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
  <defs>${gradDef}</defs>
  <rect width="${size}" height="${size}" fill="${bgColor}"/>
  ${shapes.join("")}
</svg>`;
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
