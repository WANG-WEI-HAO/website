/**
 * 王煒豪個人官網 — 聯絡表單雲端收件 Google Apps Script 範本
 *
 * 使用步驟：
 * 1. 開啟一個新的 Google 試算表（Google Sheets）。
 * 2. 點選上方選單「擴充功能」>「Apps Script」，貼上以下程式碼並儲存。
 * 3. 點選右上角「部署」>「新增部署作業」> 類型選「網頁應用程式」：
 *    - 執行身分：我（您的帳號）
 *    - 誰可以存取：所有人
 * 4. 複製產生的 Web App URL（https://script.google.com/macros/s/.../exec）。
 * 5. 登入 https://weihao-wang.web.app/admin.html >「理念與聯絡」分頁，貼到「表單接收端點」並發佈。
 */

const NOTIFY_EMAIL = "1999wangweihao@gmail.com";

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

    const subject = `[官網合作諮詢] ${data.topic || "新訊息"} - ${data.name || "訪客"}`;
    const body = [
      "王老師您好，官網收到一筆新的合作諮詢：",
      "",
      `稱呼／單位：${data.name || "（未填寫）"}`,
      `聯絡方式：${data.replyTo || "（未填寫）"}`,
      `諮詢類型：${data.topic || "（未填寫）"}`,
      `送出時間：${now.toLocaleString("zh-TW", { timeZone: "Asia/Taipei" })}`,
      "",
      "內容說明：",
      data.message || ""
    ].join("\n");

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
