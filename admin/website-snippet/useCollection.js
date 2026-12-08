// Website (src/lib/useCollection.js) mein copy karo. `npm i firebase` zaroor karo.
// Firestore se data aata hai; jab tak load na ho ya khali ho, purana constants data fallback rehta hai.
import { useEffect, useState } from "react";
import { initializeApp, getApps } from "firebase/app";
import { getFirestore, collection, getDocs } from "firebase/firestore";

const app = getApps()[0] || initializeApp({
  apiKey: import.meta.env.VITE_FB_API_KEY,
  projectId: import.meta.env.VITE_FB_PROJECT_ID,
});
const db = getFirestore(app);

export function useCollection(name, fallback = []) {
  const [data, setData] = useState(fallback);
  useEffect(() => {
    getDocs(collection(db, name)).then((snap) => {
      const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
      if (rows.length) setData(rows);
    }).catch(() => {});
  }, [name]);
  return data;
}
// Use: const members = useCollection("team", TeamData.Members);
