import {
  FIREBASE_CONFIG,
  ADMIN_EMAILS,
  FIRESTORE_COLLECTION,
  FIRESTORE_DOC_ID,
  isFirebaseConfigured
} from "../config/firebase-config.js";
import { DEFAULT_SITE_CONTENT } from "../data/default-content.js";

const LOCAL_STORAGE_KEY = "wang_cms_local_draft";

let firebaseContext = null;

async function getFirebaseContext() {
  if (!isFirebaseConfigured()) return null;
  if (firebaseContext) return firebaseContext;

  const [{ initializeApp }, authMod, firestoreMod] = await Promise.all([
    import("https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js"),
    import("https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js"),
    import("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js")
  ]);

  const app = initializeApp(FIREBASE_CONFIG);
  const auth = authMod.getAuth(app);
  const db = firestoreMod.getFirestore(app);

  firebaseContext = { app, auth, db, authMod, firestoreMod };
  return firebaseContext;
}

export function isAdminEmail(email) {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.toLowerCase());
}

/**
 * 讀取網站資料：
 * 1. 若已設定 Firebase，優先從 Firestore 讀取 siteContent/main
 * 2. 若無設定 Firebase 或 Firestore 尚未建立資料，則讀取本機草稿或 DEFAULT_SITE_CONTENT
 */
function mergeWithDefaults(saved = {}) {
  return {
    ...structuredClone(DEFAULT_SITE_CONTENT),
    ...saved,
    hero: {
      ...DEFAULT_SITE_CONTENT.hero,
      ...(saved.hero || {}),
      socialLinks:
        saved.hero && Array.isArray(saved.hero.socialLinks)
          ? saved.hero.socialLinks
          : structuredClone(DEFAULT_SITE_CONTENT.hero.socialLinks)
    },
    theme: {
      ...DEFAULT_SITE_CONTENT.theme,
      ...(saved.theme || {})
    },
    mediaLibrary:
      saved.mediaLibrary && Array.isArray(saved.mediaLibrary.items) && saved.mediaLibrary.items.length > 0
        ? saved.mediaLibrary
        : structuredClone(DEFAULT_SITE_CONTENT.mediaLibrary),
    videos:
      Array.isArray(saved.videos) && saved.videos.length > 0
        ? saved.videos
        : structuredClone(DEFAULT_SITE_CONTENT.videos),
    socialProof:
      saved.socialProof && typeof saved.socialProof === "object"
        ? { ...structuredClone(DEFAULT_SITE_CONTENT.socialProof), ...saved.socialProof }
        : structuredClone(DEFAULT_SITE_CONTENT.socialProof),
    cooperation:
      saved.cooperation && typeof saved.cooperation === "object"
        ? { ...structuredClone(DEFAULT_SITE_CONTENT.cooperation), ...saved.cooperation }
        : structuredClone(DEFAULT_SITE_CONTENT.cooperation),
    customBlocks: Array.isArray(saved.customBlocks) ? saved.customBlocks : [],
    sectionOrder: (() => {
      const defaults = DEFAULT_SITE_CONTENT.sectionOrder;
      const customIds = Array.isArray(saved.customBlocks)
        ? saved.customBlocks.map((b) => b && b.id).filter(Boolean)
        : [];
      const allowed = new Set([...defaults, ...customIds]);
      if (!Array.isArray(saved.sectionOrder) || saved.sectionOrder.length === 0) {
        return [...defaults, ...customIds];
      }
      const valid = saved.sectionOrder.filter((id) => allowed.has(id));
      const missing = [...defaults, ...customIds].filter((id) => !valid.includes(id));
      return [...valid, ...missing];
    })(),
    hiddenSections:
      saved.hiddenSections && typeof saved.hiddenSections === "object" && !Array.isArray(saved.hiddenSections)
        ? { ...saved.hiddenSections }
        : {}
  };
}

function fromFirestoreValue(val) {
  if (!val || typeof val !== "object") return null;
  if ("stringValue" in val) return val.stringValue;
  if ("integerValue" in val) return Number(val.integerValue);
  if ("doubleValue" in val) return Number(val.doubleValue);
  if ("booleanValue" in val) return val.booleanValue;
  if ("timestampValue" in val) return val.timestampValue;
  if ("nullValue" in val) return null;
  if ("arrayValue" in val) {
    return (val.arrayValue.values || []).map(fromFirestoreValue);
  }
  if ("mapValue" in val) {
    const out = {};
    const fields = val.mapValue.fields || {};
    for (const [k, v] of Object.entries(fields)) {
      out[k] = fromFirestoreValue(v);
    }
    return out;
  }
  return null;
}

export function getCachedOrDefaultSiteContent() {
  try {
    const localRaw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (localRaw) {
      return { source: "local", data: mergeWithDefaults(JSON.parse(localRaw)) };
    }
  } catch {
    // ignore invalid localStorage
  }
  return { source: "default", data: structuredClone(DEFAULT_SITE_CONTENT) };
}

export async function fetchPublicSiteContent() {
  if (!isFirebaseConfigured()) return null;
  const endpoint = `https://firestore.googleapis.com/v1/projects/${FIREBASE_CONFIG.projectId}/databases/(default)/documents/${FIRESTORE_COLLECTION}/${FIRESTORE_DOC_ID}`;
  try {
    const res = await fetch(endpoint, { cache: "no-cache" });
    if (!res.ok) return null;
    const json = await res.json();
    if (!json.fields) return null;
    const parsed = fromFirestoreValue({ mapValue: { fields: json.fields } });
    const merged = mergeWithDefaults(parsed);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(merged));
    return { source: "firestore", data: merged };
  } catch {
    return null;
  }
}

export async function loadSiteContent() {
  const ctx = await getFirebaseContext();
  if (ctx) {
    try {
      const { doc, getDoc } = ctx.firestoreMod;
      const snap = await getDoc(doc(ctx.db, FIRESTORE_COLLECTION, FIRESTORE_DOC_ID));
      if (snap.exists()) {
        return { source: "firestore", data: mergeWithDefaults(snap.data()) };
      }
    } catch (err) {
      console.warn("Firestore 讀取失敗，改用預設資料：", err);
    }
  }

  return getCachedOrDefaultSiteContent();
}

/**
 * 儲存網站資料：
 * 若已設定 Firebase 且已登入管理員，寫入 Firestore；否則存於 localStorage 本機預覽。
 */
export async function saveSiteContent(content) {
  const isoNow = new Date().toISOString();
  const localPayload = {
    ...content,
    updatedAt: isoNow
  };

  const ctx = await getFirebaseContext();
  if (ctx) {
    const user = ctx.auth.currentUser;
    if (!user || !isAdminEmail(user.email)) {
      throw new Error("請先以管理員 Google 帳號登入後再發布。");
    }
    const { doc, setDoc, serverTimestamp } = ctx.firestoreMod;
    const firestorePayload = {
      ...content,
      updatedAt: serverTimestamp()
    };
    await setDoc(doc(ctx.db, FIRESTORE_COLLECTION, FIRESTORE_DOC_ID), firestorePayload);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(localPayload));
    return { target: "firestore", updatedAt: isoNow };
  }

  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(localPayload));
  return { target: "local", updatedAt: isoNow };
}

export function clearLocalDraft() {
  localStorage.removeItem(LOCAL_STORAGE_KEY);
}

export async function observeAuth(callback) {
  const ctx = await getFirebaseContext();
  if (!ctx) {
    callback({ configured: false, user: null });
    return () => {};
  }
  return ctx.authMod.onAuthStateChanged(ctx.auth, (user) => {
    callback({ configured: true, user });
  });
}

export async function signInWithGoogle() {
  const ctx = await getFirebaseContext();
  if (!ctx) throw new Error("尚未設定 Firebase Config。");
  const provider = new ctx.authMod.GoogleAuthProvider();
  return ctx.authMod.signInWithPopup(ctx.auth, provider);
}

export async function signOutAdmin() {
  const ctx = await getFirebaseContext();
  if (!ctx) return;
  await ctx.authMod.signOut(ctx.auth);
}
