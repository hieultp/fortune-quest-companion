// Paste your free Firebase Spark plan Realtime Database config here.
// Leave databaseURL empty to run in Local / Single-Device Demo mode.
// Setup takes ~3 minutes — see README.md for step-by-step instructions.

export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBv6azaVeJCVXLYcEdhomLdga0B3pG5KD8",
  authDomain: "fortune-quest-companion.firebaseapp.com",
  databaseURL: "https://fortune-quest-companion-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "fortune-quest-companion",
  storageBucket: "fortune-quest-companion.firebasestorage.app",
  messagingSenderId: "766772027658",
  appId: "1:766772027658:web:95da61caafcc2d55fddaf3",
  measurementId: "G-J6BKSNRKL5"
};

export function isFirebaseConfigured() {
  return Boolean(
    FIREBASE_CONFIG.apiKey &&
    FIREBASE_CONFIG.databaseURL &&
    FIREBASE_CONFIG.projectId
  );
}
