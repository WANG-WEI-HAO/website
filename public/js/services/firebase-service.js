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

export async function getFirebaseContext() {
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
        : {},
    qrCard:
      saved.qrCard && typeof saved.qrCard === "object"
        ? { ...DEFAULT_SITE_CONTENT.qrCard, ...saved.qrCard }
        : structuredClone(DEFAULT_SITE_CONTENT.qrCard)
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
const HISTORY_COLLECTION = "siteHistory";
const LOCAL_HISTORY_KEY = "wang_cms_local_history";

function cleanSnapshot(content) {
  const { updatedAt, ...rest } = structuredClone(content || {});
  return rest;
}

function saveLocalHistory(snapshot, note = "") {
  try {
    const raw = localStorage.getItem(LOCAL_HISTORY_KEY);
    const list = raw ? JSON.parse(raw) : [];
    list.unshift({
      id: "local-" + Date.now(),
      note: String(note || "").slice(0, 200),
      publishedAt: new Date().toISOString(),
      publishedByEmail: "本機草稿",
      snapshot
    });
    localStorage.setItem(LOCAL_HISTORY_KEY, JSON.stringify(list.slice(0, 15)));
  } catch {
    // ignore storage quota errors
  }
}

export async function saveSiteContent(content, note = "") {
  const isoNow = new Date().toISOString();
  const safeNote = String(note || "").trim().slice(0, 200);
  const snapshot = cleanSnapshot(content);
  const localPayload = {
    ...snapshot,
    updatedAt: isoNow
  };

  const ctx = await getFirebaseContext();
  if (ctx) {
    const user = ctx.auth.currentUser;
    if (!user || !isAdminEmail(user.email)) {
      throw new Error("請先以管理員 Google 帳號登入後再發布。");
    }
    const { doc, setDoc, collection, addDoc, serverTimestamp } = ctx.firestoreMod;
    const firestorePayload = {
      ...snapshot,
      updatedAt: serverTimestamp()
    };
    await setDoc(doc(ctx.db, FIRESTORE_COLLECTION, FIRESTORE_DOC_ID), firestorePayload);
    try {
      await addDoc(collection(ctx.db, HISTORY_COLLECTION), {
        note: safeNote,
        publishedAt: serverTimestamp(),
        publishedBy: user.uid,
        publishedByEmail: user.email || "",
        snapshot
      });
    } catch (histErr) {
      console.warn("發佈歷史快照寫入失敗（正式站已發佈）：", histErr);
    }
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(localPayload));
    return { target: "firestore", updatedAt: isoNow };
  }

  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(localPayload));
  saveLocalHistory(snapshot, safeNote);
  return { target: "local", updatedAt: isoNow };
}

export async function listPublishHistory(maxCount = 20) {
  const ctx = await getFirebaseContext();
  if (ctx) {
    const user = ctx.auth.currentUser;
    if (user && isAdminEmail(user.email)) {
      try {
        const { collection, query, orderBy, limit, getDocs } = ctx.firestoreMod;
        const q = query(
          collection(ctx.db, HISTORY_COLLECTION),
          orderBy("publishedAt", "desc"),
          limit(maxCount)
        );
        const snap = await getDocs(q);
        return snap.docs.map((d) => {
          const data = d.data() || {};
          const ts = data.publishedAt?.toDate ? data.publishedAt.toDate().toISOString() : data.publishedAt || "";
          return {
            id: d.id,
            note: data.note || "",
            publishedAt: ts,
            publishedByEmail: data.publishedByEmail || "",
            snapshot: mergeWithDefaults(data.snapshot || {})
          };
        });
      } catch (err) {
        console.warn("讀取雲端發佈歷史失敗：", err);
        throw err;
      }
    }
  }
  try {
    const raw = localStorage.getItem(LOCAL_HISTORY_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return list.slice(0, maxCount).map((item) => ({
      ...item,
      snapshot: mergeWithDefaults(item.snapshot || {})
    }));
  } catch {
    return [];
  }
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
