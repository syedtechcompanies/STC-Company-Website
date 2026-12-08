import { initializeApp } from "firebase/app";
import { initializeFirestore } from "firebase/firestore";

const e = import.meta.env;
const cfg = { apiKey: e.VITE_FB_API_KEY, projectId: e.VITE_FB_PROJECT_ID, appId: e.VITE_FB_APP_ID, authDomain: e.VITE_FB_AUTH_DOMAIN };

// Jo keys .env mein khali hain unki list (Setup screen yahi dikhati hai)
export const missing = [
  ["VITE_FB_API_KEY", cfg.apiKey], ["VITE_FB_PROJECT_ID", cfg.projectId], ["VITE_FB_APP_ID", cfg.appId],
  ["VITE_CLOUDINARY_CLOUD", e.VITE_CLOUDINARY_CLOUD], ["VITE_CLOUDINARY_PRESET", e.VITE_CLOUDINARY_PRESET],
].filter(([, v]) => !v).map(([k]) => k);

export const firebaseReady = !!(cfg.apiKey && cfg.projectId && cfg.appId);
export const db = firebaseReady ? initializeFirestore(initializeApp(cfg), { ignoreUndefinedProperties: true }) : null;
