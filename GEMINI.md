# 王煒豪老師個人網站（GEMINI.md 專案規範）

## 品牌與部署設定
- **對外名稱**：王煒豪 Wei-Hao Wang（王煒豪老師｜AI 自動化與資訊科技教師）
- **目標網址**：`https://1999-wang.web.app`（Firebase Hosting，根目錄為 `public/`）
- **對外聯絡信箱**：`1999wangweihao@gmail.com`
  - 說明：刻意省略點號，避免與網址 `1999-wang.web.app` 的連字號混淆；Gmail 系統會自動忽略點號，寄往 `1999wangweihao@gmail.com` 的信件皆會正常進入 `1999.wang.weihao@gmail.com` 收件匣。
- **GitHub**：`https://github.com/WANG-WEI-HAO`

## 文案與內容規則
- **語氣**：採教育工作者語言，溫暖、有說服力且好懂，避免艱澀工程或統計學術術語（例如不寫 CDM、Q 矩陣、IRT、ENA 等艱澀詞彙）。
- **核心主軸**：「把興趣變成專業，用科技點燃學習熱情」——結合影像拍攝與 Adobe Premiere 剪輯接案、咖啡魔術社到國小教學、AI × 自動化開發與 108 課綱遊戲化教學。
- **排除項目（請勿新增至公開頁面）**：
  - 英文證照（PVQC、商業教育英語檢定等）
  - TQC 等過於基礎的辦公軟體證照
  - NTCU × NVIDIA 教育 AI 產學研究 / NeMo Automodel 相關內容
  - 《Python 電子帳本》、《校園駭客攻防戰：零信任特務行動》、《電商平台的幽靈刷單集團》等特定教案名稱

## 網站結構與實作規範
- 靜態網站位於 `public/`（`index.html`、`styles.css`、`script.js`、`assets/`）。
- 個人形象照位於 `public/assets/avatar.jpg`（可直接替換為真人形象照）。
- 需維持完整 Open Graph（OG Meta）預覽標籤，確保於 LINE 與社群分享時正確顯示 `https://1999-wang.web.app` 預覽卡片。
