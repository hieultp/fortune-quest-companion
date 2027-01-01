import { FIREBASE_CONFIG, isFirebaseConfigured } from "../firebase-config.js";
import { normalizeRoom } from "./engine.js";

const LOCAL_PREFIX = "fq_room_v1_";
const SESSION_KEY = "fq_session_v1";

// Official Firebase modular CDN SDK (pinned major/minor, zero bundler required).
const FB_APP_URL = "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
const FB_DB_URL = "https://www.gstatic.com/firebasejs/11.0.2/firebase-database.js";

let fbCache = null;

async function loadFirebase() {
  if (fbCache) return fbCache;
  const [appMod, dbMod] = await Promise.all([import(FB_APP_URL), import(FB_DB_URL)]);
  const app = appMod.getApps().length ? appMod.getApps()[0] : appMod.initializeApp(FIREBASE_CONFIG);
  const db = dbMod.getDatabase(app);
  fbCache = { db, ...dbMod };
  return fbCache;
}

export function saveSession(session) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch { /* ignore private browsing storage quota */ }
}

export function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearSession() {
  try { localStorage.removeItem(SESSION_KEY); } catch { /* ignore */ }
}

export function getSyncMode(forceLocal = false) {
  if (forceLocal || !isFirebaseConfigured()) return "local";
  return "firebase";
}

function readLocalRoom(code) {
  const raw = localStorage.getItem(LOCAL_PREFIX + code);
  if (!raw) return null;
  try {
    return normalizeRoom(JSON.parse(raw));
  } catch {
    return null;
  }
}

function writeLocalRoom(code, room) {
  localStorage.setItem(LOCAL_PREFIX + code, JSON.stringify(room));
}

export async function createRoomInStore(room, { forceLocal = false } = {}) {
  const mode = getSyncMode(forceLocal);
  if (mode === "local") {
    writeLocalRoom(room.code, room);
    return { mode, room };
  }
  const fb = await loadFirebase();
  const roomRef = fb.ref(fb.db, `rooms/${room.code}`);
  await fb.set(roomRef, room);
  return { mode, room };
}

export async function fetchRoom(code, { forceLocal = false } = {}) {
  const mode = getSyncMode(forceLocal);
  if (mode === "local") {
    return readLocalRoom(code);
  }
  const fb = await loadFirebase();
  const snap = await fb.get(fb.ref(fb.db, `rooms/${code}`));
  return snap.exists() ? normalizeRoom(snap.val()) : null;
}

export async function subscribeRoom(code, { forceLocal = false, onData, onStatus, onError }) {
  const mode = getSyncMode(forceLocal);
  if (mode === "local") {
    onStatus?.("local");
    onData(readLocalRoom(code));
    // Sync across multiple browser tabs on the same device for quick testing.
    const onStorage = (ev) => {
      if (ev.key === LOCAL_PREFIX + code) {
        onData(readLocalRoom(code));
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }

  const fb = await loadFirebase();
  const roomRef = fb.ref(fb.db, `rooms/${code}`);
  const connRef = fb.ref(fb.db, ".info/connected");

  const unsubConn = fb.onValue(connRef, (snap) => {
    onStatus?.(snap.val() === true ? "online" : "offline");
  });
  const unsubRoom = fb.onValue(
    roomRef,
    (snap) => onData(snap.exists() ? normalizeRoom(snap.val()) : null),
    (err) => onError?.(err)
  );
  return () => {
    unsubConn();
    unsubRoom();
  };
}

// Atomic mutation: uses Firebase runTransaction so simultaneous transfers never clobber each other.
export async function mutateRoom(code, updater, { forceLocal = false } = {}) {
  const mode = getSyncMode(forceLocal);
  if (mode === "local") {
    const cur = readLocalRoom(code);
    if (!cur) throw new Error("Room no longer exists.");
    const next = updater(cur);
    writeLocalRoom(code, next);
    return next;
  }

  const fb = await loadFirebase();
  const roomRef = fb.ref(fb.db, `rooms/${code}`);
  let validationErr = null;
  const result = await fb.runTransaction(roomRef, (currentRaw) => {
    if (!currentRaw) return currentRaw;
    const cur = normalizeRoom(currentRaw);
    try {
      validationErr = null;
      return updater(cur);
    } catch (err) {
      validationErr = err;
      return undefined; // Abort transaction without writing
    }
  });
  if (validationErr) throw validationErr;
  if (!result.committed) throw new Error("Could not save update—please try again.");
  if (!result.snapshot.exists()) throw new Error("Room no longer exists.");
  return normalizeRoom(result.snapshot.val());
}
