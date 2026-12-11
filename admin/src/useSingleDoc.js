import { useCallback, useEffect, useRef, useState } from "react";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "./firebase";
import { logActivity } from "./activity";
import { isUploading, useDirtyGuard } from "./guard";
import { cleanValue, friendlyError } from "./lib/utils";
import { getCachedDocument, setCachedDocument } from "./lib/cache";

/**
 * Load / edit / save one document (homeSections/main, aboutSections/main, contact/main).
 * - a failed load is an `error`, never an empty form the admin could accidentally save over
 * - tracks unsaved changes (warns on tab close, see guard.js)
 * - validate(clean) returns "" or a message; saves are blocked while an upload is running
 */
export function useSingleDoc(col, { id = "main", title, to, validate } = {}, flash = () => {}) {
  const cacheKey = `${col}/${id}`;
  const [data, setData] = useState(() => getCachedDocument(cacheKey) || {});
  const [loading, setLoading] = useState(() => getCachedDocument(cacheKey) === undefined);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const baseline = useRef(JSON.stringify(getCachedDocument(cacheKey) || {}));
  const validateRef = useRef(validate);
  validateRef.current = validate;

  const load = useCallback(async () => {
    if (!db) {
      // Dev preview without Firebase keys: show the empty form, saving explains what is missing.
      setLoading(false);
      return;
    }
    const cached = getCachedDocument(cacheKey);
    if (cached === undefined) setLoading(true);
    else {
      setData(cached || {});
      baseline.current = JSON.stringify(cached || {});
      setLoading(false);
    }
    setError("");
    try {
      const snap = await getDoc(doc(db, col, id));
      const loaded = snap.exists() ? snap.data() : {};
      setCachedDocument(cacheKey, loaded);
      baseline.current = JSON.stringify(loaded);
      setData(loaded);
    } catch (e) {
      if (cached === undefined) setError(friendlyError(e));
    } finally {
      setLoading(false);
    }
  }, [col, id, cacheKey]);

  useEffect(() => {
    load();
  }, [load]);

  const dirty = !loading && !error && JSON.stringify(data) !== baseline.current;
  useDirtyGuard(dirty);

  const save = async (overrideData) => {
    if (saving) return false;
    if (!db) {
      flash("Preview mode: save karne ke liye .env mein Firebase keys dalein", "error");
      return false;
    }
    if (isUploading()) {
      flash("Upload chal raha hai. Khatam hone ka intezar karein.", "error");
      return false;
    }
    // eslint-disable-next-line no-unused-vars
    const { updatedAt, createdAt, ...rest } = overrideData || data;
    const clean = cleanValue(rest);
    const problem = validateRef.current?.(clean);
    if (problem) {
      flash(problem, "error");
      return false;
    }
    setSaving(true);
    try {
      await setDoc(doc(db, col, id), { ...clean, updatedAt: serverTimestamp() }, { merge: true });
      setCachedDocument(cacheKey, clean);
      baseline.current = JSON.stringify(clean);
      setData(clean);
      logActivity({ action: "updated", col, id, title, to });
      flash("Save ho gaya ✓");
      return true;
    } catch (e) {
      flash(`Error: ${friendlyError(e)}`, "error");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const savePartial = async (partial, validatePartial) => {
    if (saving) return false;
    if (!db) {
      flash("Preview mode: save karne ke liye .env mein Firebase keys dalein", "error");
      return false;
    }
    if (isUploading()) {
      flash("Upload chal raha hai. Khatam hone ka intezar karein.", "error");
      return false;
    }
    const { updatedAt, createdAt, ...rest } = partial;
    const clean = cleanValue(rest);
    const problem = validatePartial?.(clean);
    if (problem) {
      flash(problem, "error");
      return false;
    }
    setSaving(true);
    try {
      await setDoc(doc(db, col, id), { ...clean, updatedAt: serverTimestamp() }, { merge: true });
      setCachedDocument(cacheKey, { ...(getCachedDocument(cacheKey) || {}), ...clean });
      const previousBaseline = JSON.parse(baseline.current || "{}");
      baseline.current = JSON.stringify({ ...previousBaseline, ...clean });
      setData((current) => ({ ...current, ...clean }));
      logActivity({ action: "updated", col, id, title, to });
      flash("Section save ho gaya ✓");
      return true;
    } catch (e) {
      flash(`Error: ${friendlyError(e)}`, "error");
      return false;
    } finally {
      setSaving(false);
    }
  };

  return { data, setData, loading, error, reload: load, save, savePartial, saving, dirty };
}
