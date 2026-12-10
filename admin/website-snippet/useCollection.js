// Website (src/lib/useCollection.js) mein copy karo. `npm i firebase` zaroor karo.
// Firestore se data aata hai; jab tak load na ho ya khali ho, purana constants data fallback rehta hai.
import { useEffect, useState } from "react";
import { initializeApp, getApps } from "firebase/app";
import { addDoc, collection, getDocs, getFirestore, serverTimestamp } from "firebase/firestore";

const app = getApps()[0] || initializeApp({
  apiKey: import.meta.env.VITE_FB_API_KEY,
  projectId: import.meta.env.VITE_FB_PROJECT_ID,
});
const db = getFirestore(app);

// Blank "order" goes last (same rule as the admin panel).
const orderOf = (r) => (r.order === "" || r.order == null || Number.isNaN(Number(r.order)) ? 999 : Number(r.order));

// Public collections only (firestore.rules): homeSections, aboutSections, contact, team, projects, serviceCategories, services.
export function useCollection(name, fallback = []) {
  const [data, setData] = useState(fallback);
  useEffect(() => {
    let alive = true;
    getDocs(collection(db, name))
      .then((snap) => {
        if (!alive) return;
        const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => orderOf(a) - orderOf(b));
        if (rows.length) setData(rows);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [name]);
  return data;
}

// Contact form -> Inbox in the admin panel. Fields must match firestore.rules exactly.
export async function sendMessage({ name, email, message }) {
  await addDoc(collection(db, "messages"), {
    name: String(name).trim().slice(0, 120),
    email: String(email).trim().slice(0, 254),
    message: String(message).trim().slice(0, 3000),
    createdAt: serverTimestamp(),
    read: false,
  });
}
// Use: const members = useCollection("team", TeamData.Members);
//      await sendMessage({ name, email, message });
