export function buildGasCode(state) {
  const targetEmail = (state?.contact?.email || "1999wangweihao@gmail.com").trim();
  const siteTitle = (state?.hero?.name || "個人官網").trim();
  return `/**
 * ${siteTitle} — 聯絡表單雲端收件 Google Apps Script 範本
 */
const NOTIFY_EMAIL = ${JSON.stringify(targetEmail)};

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) || "{}";
    const data = JSON.parse(raw);

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["送出時間", "稱呼 / 單位", "聯絡方式", "諮詢類型", "內容說明", "來源網址"]);
    }

    const now = new Date();
    sheet.appendRow([
      now,
      data.name || "",
      data.replyTo || "",
      data.topic || "",
      data.message || "",
      data.source || ""
    ]);

    const subject = \`[官網合作諮詢] \${data.topic || "新訊息"} - \${data.name || "訪客"}\`;
    const body = [
      "${siteTitle} 官網收到一筆新的合作諮詢：",
      "",
      \`稱呼／單位：\${data.name || "（未填寫）"}\`,
      \`聯絡方式：\${data.replyTo || "（未填寫）"}\`,
      \`諮詢類型：\${data.topic || "（未填寫）"}\`,
      \`送出時間：\${now.toLocaleString("zh-TW", { timeZone: "Asia/Taipei" })}\`,
      "",
      "內容說明：",
      data.message || ""
    ].join("\\n");

    MailApp.sendEmail(NOTIFY_EMAIL, subject, body);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
`;
}
