// Paste your free Firebase Spark plan Realtime Database config here.
// Leave databaseURL empty to run in Local / Single-Device Demo mode.
// Setup takes ~3 minutes — see README.md for step-by-step instructions.

export const FIREBASE_CONFIG = {
  apiKey: "",
  authDomain: "",
  databaseURL: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
};

export function isFirebaseConfigured() {
  return Boolean(
    FIREBASE_CONFIG.apiKey &&
    FIREBASE_CONFIG.databaseURL &&
    FIREBASE_CONFIG.projectId
  );
}
