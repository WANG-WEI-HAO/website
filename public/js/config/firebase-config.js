/**
 * Firebase 設定檔
 * 請於 Firebase Console（專案 hajimeru / 站台 wangweihao）取得 Web App 設定後填入下方。
 * 若尚未填入，網站將自動使用 default-content.js 作為靜態預覽資料，不影響瀏覽。
 */
export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCzvKQGGOk9iBAYjQ-WuF528voJ0yrZQvY",
  authDomain: "hajimeru.firebaseapp.com",
  projectId: "hajimeru",
  storageBucket: "hajimeru.firebasestorage.app",
  messagingSenderId: "645484752547",
  appId: "1:645484752547:web:03d47e17e1cff11fa71916"
};

/**
 * 允許登入 CMS 後台並寫入 Firestore 的管理員信箱白名單
 * （需與 firestore.rules 保持一致）
 */
export const ADMIN_EMAILS = [
  "1999.wang.weihao@gmail.com",
  "1999wangweihao@gmail.com",
  "wayne0909133601@gmail.com"
];

export const FIRESTORE_COLLECTION = "siteContent";
export const FIRESTORE_DOC_ID = "main";

export function isFirebaseConfigured() {
  return Boolean(
    FIREBASE_CONFIG.apiKey &&
      FIREBASE_CONFIG.projectId &&
      FIREBASE_CONFIG.appId
  );
}
