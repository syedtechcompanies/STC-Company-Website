import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./firebase";

/**
 * Append-only activity log (collection "activity", admin-only in firestore.rules).
 * The dashboard reads it, so deleted items also show up in "Aaj ke updates".
 * Logging must never break a save, so every failure is swallowed.
 */
export async function logActivity({ action, col, id = "", title = "", to = "" }) {
  if (!db) return;
  try {
    await addDoc(collection(db, "activity"), {
      action, // "created" | "updated" | "deleted"
      col,
      docId: String(id),
      title: String(title || "").slice(0, 120),
      to,
      by: auth?.currentUser?.email || "",
      at: serverTimestamp(),
    });
  } catch (err) {
    console.warn("Activity log failed:", err);
  }
}
