import { useEffect, useState } from "react";

const projectId = import.meta.env.VITE_FB_PROJECT_ID;
const apiKey = import.meta.env.VITE_FB_API_KEY;
const base = projectId
  ? `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`
  : "";

const documentCache = new Map();
const collectionCache = new Map();

function decode(value) {
  if (!value || typeof value !== "object") return value;
  if ("stringValue" in value) return value.stringValue;
  if ("integerValue" in value) return Number(value.integerValue);
  if ("doubleValue" in value) return value.doubleValue;
  if ("booleanValue" in value) return value.booleanValue;
  if ("nullValue" in value) return null;
  if ("timestampValue" in value) return value.timestampValue;
  if ("arrayValue" in value) return (value.arrayValue.values || []).map(decode);
  if ("mapValue" in value) return decodeFields(value.mapValue.fields || {});
  return value;
}

function decodeFields(fields = {}) {
  return Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, decode(value)]));
}

export async function readCollection(name, { fresh = false } = {}) {
  if (!base) return null;
  if (!fresh && collectionCache.has(name)) return collectionCache.get(name);
  const documents = [];
  let pageToken = "";
  do {
    const params = new URLSearchParams({ pageSize: "1000" });
    if (apiKey) params.set("key", apiKey);
    if (pageToken) params.set("pageToken", pageToken);
    const response = await fetch(`${base}/${name}?${params}`, { cache: "no-store" });
    if (!response.ok) throw new Error(`Firestore ${response.status}: ${await response.text()}`);
    const result = await response.json();
    documents.push(...(result.documents || []));
    pageToken = result.nextPageToken || "";
  } while (pageToken);
  const rows = documents.map((document) => ({
    id: document.name.split("/").pop(),
    ...decodeFields(document.fields),
  }));
  collectionCache.set(name, rows);
  return rows;
}

export async function readDocument(path, { fresh = false } = {}) {
  if (!base) return null;
  if (!fresh && documentCache.has(path)) return documentCache.get(path);
  const response = await fetch(`${base}/${path}${apiKey ? `?key=${encodeURIComponent(apiKey)}` : ""}`, { cache: "no-store" });
  if (response.status === 404) {
    documentCache.set(path, null);
    return null;
  }
  if (!response.ok) throw new Error(`Firestore ${response.status}`);
  const document = await response.json();
  const value = decodeFields(document.fields);
  documentCache.set(path, value);
  return value;
}

export async function preloadHomeContent() {
  await Promise.allSettled([
    readDocument("homeSections/main"),
    readDocument("aboutSections/main"),
    readDocument("contact/main"),
    readCollection("projects"),
    readCollection("services"),
    readCollection("serviceCategories"),
    readCollection("team"),
    readCollection("publicImages"),
  ]);
}

export async function createPublicMessage({ name, email, message, service = "" }) {
  if (!base) throw new Error("Website Firebase project config missing hai.");
  const documentId = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const url = `${base}:commit${apiKey ? `?key=${encodeURIComponent(apiKey)}` : ""}`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      writes: [{
        update: {
          name: `projects/${projectId}/databases/(default)/documents/messages/${documentId}`,
          fields: {
            name: { stringValue: String(name).trim().slice(0, 120) },
            email: { stringValue: String(email).trim().slice(0, 254) },
            service: { stringValue: String(service).trim().slice(0, 160) },
            message: { stringValue: String(message).trim().slice(0, 3000) },
            read: { booleanValue: false },
          },
        },
        updateTransforms: [{ fieldPath: "createdAt", setToServerValue: "REQUEST_TIME" }],
        currentDocument: { exists: false },
      }],
    }),
  });
  if (!response.ok) {
    let reason = "Message save nahi hua.";
    try { reason = (await response.json()).error?.message || reason; } catch { /* keep the short fallback */ }
    throw new Error(reason);
  }
}

export function useFirestoreCollection(name) {
  const [data, setData] = useState(() => collectionCache.get(name) || []);
  useEffect(() => {
    let active = true;
    let pending = false;
    const load = async () => {
      if (pending || document.visibilityState === "hidden") return;
      pending = true;
      try {
        const rows = await readCollection(name, { fresh: true });
        if (active && rows) setData(rows.sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999)));
      } catch (error) {
        console.error(`Website content load failed for Firestore collection "${name}". Check public read rules and Firebase config.`, error);
      } finally {
        pending = false;
      }
    };
    load();
    const interval = window.setInterval(load, 10000);
    window.addEventListener("focus", load);
    document.addEventListener("visibilitychange", load);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener("focus", load);
      document.removeEventListener("visibilitychange", load);
    };
  }, [name]);
  return data;
}

export function useFirestoreDocument(path) {
  const [data, setData] = useState(() => documentCache.get(path) ?? null);
  useEffect(() => {
    let active = true;
    let pending = false;
    const load = async () => {
      if (pending || document.visibilityState === "hidden") return;
      pending = true;
      try {
        const value = await readDocument(path, { fresh: true });
        if (active && value) setData(value);
      } catch (error) {
        console.error(`Website content load failed for Firestore document "${path}". Check public read rules and Firebase config.`, error);
      } finally {
        pending = false;
      }
    };
    load();
    const interval = window.setInterval(load, 10000);
    window.addEventListener("focus", load);
    document.addEventListener("visibilitychange", load);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener("focus", load);
      document.removeEventListener("visibilitychange", load);
    };
  }, [path]);
  return data;
}
