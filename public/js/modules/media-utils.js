/**
 * 雲端圖片連結解析工具：
 * 支援將 Google Drive 分享連結（/file/d/<ID>/view 或 ?id=<ID>）
 * 自動轉換為可直接嵌入 <img> 的圖片網址，同時保留本地路徑與一般網址。
 */
export function extractDriveFileId(url = "") {
  const str = String(url).trim();
  if (!str) return null;

  const fileMatch = str.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch) return fileMatch[1];

  const openMatch = str.match(/drive\.google\.com\/(?:open|uc|thumbnail)\?[^#]*\bid=([a-zA-Z0-9_-]+)/);
  if (openMatch) return openMatch[1];

  const lh3Match = str.match(/lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/);
  if (lh3Match) return lh3Match[1];

  return null;
}

export function resolveImageUrl(url = "", fallback = "") {
  const raw = String(url || "").trim();
  if (!raw) return fallback;

  const driveId = extractDriveFileId(raw);
  if (driveId) {
    return `https://drive.google.com/thumbnail?id=${driveId}&sz=w1600`;
  }
  return raw;
}
