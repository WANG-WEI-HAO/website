/**
 * Firebase 設定檔
 * 請於 Firebase Console（專案 weihao-wang）取得 Web App 設定後填入下方。
 * 若尚未填入，網站將自動使用 default-content.js 作為靜態預覽資料，不影響瀏覽。
 */
export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyD1p0A20hbOJvbrVjchmMKe9ihJ4gfErdU",
  authDomain: "weihao-wang.firebaseapp.com",
  projectId: "weihao-wang",
  storageBucket: "weihao-wang.firebasestorage.app",
  messagingSenderId: "371871745704",
  appId: "1:371871745704:web:790b7bc25621b36f81249d"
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
