import { getApps, initializeApp } from "firebase/app";
import { browserLocalPersistence, getAuth, indexedDBLocalPersistence, initializeAuth } from "firebase/auth";
import { initializeFirestore } from "firebase/firestore";

const e = import.meta.env;
const apiKey = String(e.VITE_FB_API_KEY || "");
const invalidApiKey = apiKey.includes("PRIVATE KEY");
const cfg = {
  apiKey: invalidApiKey ? "" : apiKey,
  projectId: e.VITE_FB_PROJECT_ID,
  appId: e.VITE_FB_APP_ID,
  authDomain: e.VITE_FB_AUTH_DOMAIN,
};

// Jo keys .env mein khali hain unki list (Setup screen yahi dikhati hai)
export const missing = [
  ["VITE_FB_API_KEY", cfg.apiKey],
  ["VITE_FB_PROJECT_ID", cfg.projectId],
  ["VITE_FB_APP_ID", cfg.appId],
  ["VITE_CLOUDINARY_CLOUD", e.VITE_CLOUDINARY_CLOUD],
  ["VITE_CLOUDINARY_PRESET", e.VITE_CLOUDINARY_PRESET],
]
  .filter(([, v]) => !v)
  .map(([k]) => k);

export const firebaseReady = !!(cfg.apiKey && cfg.projectId && cfg.appId);

const app = firebaseReady ? getApps()[0] || initializeApp(cfg) : null;

// initializeAuth without a popup/redirect resolver: email+password does not need it, and it keeps
// Firebase from loading extra Google scripts/iframes (which the CSP in vercel.json blocks).
function makeAuth(firebaseApp) {
  try {
    return initializeAuth(firebaseApp, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
  } catch {
    return getAuth(firebaseApp); // already initialised (Vite hot reload)
  }
}

export const db = app ? initializeFirestore(app, { ignoreUndefinedProperties: true }) : null;
export const auth = app ? makeAuth(app) : null;
