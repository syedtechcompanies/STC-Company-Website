// Keep Firestore results in memory across admin route changes in this tab.
const collections = new Map();
const documents = new Map();

export const getCachedCollection = (name) => collections.get(name);
export const setCachedCollection = (name, rows) => collections.set(name, rows);
export const getCachedDocument = (path) => documents.get(path);
export const setCachedDocument = (path, value) => documents.set(path, value);
