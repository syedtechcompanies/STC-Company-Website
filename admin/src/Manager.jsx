import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, serverTimestamp, setDoc } from "firebase/firestore";
import { ArrowLeft, ChevronRight, Download, ExternalLink, FolderKanban, Pencil, Plus, Save, Search, Trash2, Undo2, Users, X } from "lucide-react";
import { db } from "./firebase";
import { FieldRow } from "./Field";
import { ConfirmDialog, ErrorCard, LoadingCard, Toast, btnGhost, btnPrimary, cardCls, iconBtn, muted, useFlash } from "./ui";
import { confirmLeave, isUploading, useDirtyGuard } from "./guard";
import { logActivity } from "./activity";
import { cleanValue, friendlyError, normalizeOrder, safeUrl, sortRows, thumbUrl, validateFields, videoPoster } from "./lib/utils";
import { LEGACY_COLLECTIONS } from "./legacyContent";
import { getCachedCollection, getCachedDocument, setCachedCollection, setCachedDocument } from "./lib/cache";

const createFeatureGroup = () => ({ features: [{}] });
const createFeatureGroups = () => Array.from({ length: 4 }, createFeatureGroup);

function stableStringify(value) {
  const normalize = (item) => {
    if (Array.isArray(item)) return item.map(normalize);
    if (item && typeof item === "object") {
      if (typeof item.toJSON === "function") return normalize(item.toJSON());
      return Object.keys(item).sort().reduce((result, key) => {
        if (item[key] !== undefined) result[key] = normalize(item[key]);
        return result;
      }, {});
    }
    return item;
  };
  return JSON.stringify(normalize(value));
}

function projectMediaUrl(value) {
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value)) return projectMediaUrl(value[0]);
  if (value && typeof value === "object") return value.secure_url || value.url || "";
  return "";
}

function isMissingProjectValue(value) {
  if (value === null || value === undefined || value === "") return true;
  if (Array.isArray(value)) return value.length === 0 || value.every(isMissingProjectValue);
  if (value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.values(value).every(isMissingProjectValue);
  }
  return false;
}

function fillMissingProjectData(current, source) {
  if (isMissingProjectValue(source)) return current;
  if (isMissingProjectValue(current)) return source;
  if (Array.isArray(current) && Array.isArray(source)) {
    return source.map((value, index) => index < current.length
      ? fillMissingProjectData(current[index], value)
      : value);
  }
  if (
    current && source &&
    Object.getPrototypeOf(current) === Object.prototype &&
    Object.getPrototypeOf(source) === Object.prototype
  ) {
    const merged = { ...current };
    Object.entries(source).forEach(([key, value]) => {
      merged[key] = key in current ? fillMissingProjectData(current[key], value) : value;
    });
    return merged;
  }
  return current;
}

function prepareProjectForEditing(record) {
  record = {
    ...record,
    name: record.name || record.title || "",
    link: record.link || record.href || "",
    year: record.year || 2026,
    status: record.status || "Completed",
    thumbnailImage: projectMediaUrl(record.thumbnailImage || record.thumbnail),
    video: projectMediaUrl(record.video),
    screenshots: (Array.isArray(record.screenshots) ? record.screenshots : []).map(projectMediaUrl).filter(Boolean).slice(0, 4),
  };
  const groupedFeatureCount = Array.isArray(record.featureGroups)
    ? record.featureGroups.reduce((total, group) => total + (Array.isArray(group.features) ? group.features.length : 0), 0)
    : 0;
  const savedFeatures = Array.isArray(record.features) ? record.features : [];
  if (Array.isArray(record.featureGroups) && record.featureGroups.length > 0 && groupedFeatureCount >= savedFeatures.length) {
    const groups = record.featureGroups.slice(0, 4).map((group) => {
      const features = Array.isArray(group.features) ? group.features.slice(0, 3) : [];
      const sharedImage = features[0]?.image || "";
      return {
        ...group,
        features: features.length
          ? features.map((feature) => ({ ...feature, image: projectMediaUrl(sharedImage) }))
          : [{}],
      };
    });
    while (groups.length < 4) groups.push(createFeatureGroup());
    return { ...record, featureGroups: groups };
  }

  const completeFeatures = savedFeatures.slice(0, 12);
  const groups = Array.from({ length: Math.ceil(completeFeatures.length / 3) }, (_, index) => {
    const rows = completeFeatures.slice(index * 3, index * 3 + 3);
    const sharedImage = projectMediaUrl(rows.find((feature) => feature?.image)?.image);
    return { features: rows.map((feature) => ({ ...feature, image: sharedImage })) };
  });
  while (groups.length < 4) groups.push(createFeatureGroup());
  return { ...record, featureGroups: groups };
}

function legacyProjectOverflow(record) {
  const groupedCount = Array.isArray(record.featureGroups)
    ? record.featureGroups.reduce((total, group) => total + (Array.isArray(group.features) ? group.features.length : 0), 0)
    : 0;
  const featureCount = Math.max(groupedCount, Array.isArray(record.features) ? record.features.length : 0);
  return Math.max(0, featureCount - 12);
}

export default function Manager({ name, cfg, mode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { id: routeId } = useParams();
  const [msg, flash] = useFlash();

  const [items, setItems] = useState(() => getCachedCollection(name) || []);
  const [edit, setEdit] = useState(null);
  const [baseline, setBaseline] = useState("");
  const [loading, setLoading] = useState(() => getCachedCollection(name) === undefined);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [q, setQ] = useState("");
  const [filterVal, setFilterVal] = useState("All");
  const [editTab, setEditTab] = useState("main");
  const [projectEditing, setProjectEditing] = useState(false);
  const [editingProjectTab, setEditingProjectTab] = useState(null);
  const [openFeatureIndex, setOpenFeatureIndex] = useState(0);
  const [removedLegacyFeatureCount, setRemovedLegacyFeatureCount] = useState(0);
  const [confirmItem, setConfirmItem] = useState(null);
  const [importing, setImporting] = useState(false);
  const [editingForm, setEditingForm] = useState(false);
  useEffect(() => { setEditingForm(!edit?.id); }, [edit?.id, name]);

  const dirty = !!edit && !!baseline && (() => {
    try {
      return stableStringify(edit) !== stableStringify(JSON.parse(baseline));
    } catch {
      return true;
    }
  })();
  useDirtyGuard(dirty);

  // A toast sent along with navigate(): the list page is a new component, so local state would be lost.
  useEffect(() => {
    const m = location.state?.flash;
    if (m) {
      flash(m.text, m.tone);
      navigate(location.pathname, { replace: true, state: null });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadList = useCallback(async () => {
    if (!db) {
      setLoadError("Firebase is not connected; data cannot load.");
      setLoading(false);
      return;
    }
    const cachedRows = getCachedCollection(name);
    if (cachedRows === undefined) setLoading(true);
    else {
      setItems(cachedRows);
      setLoading(false);
    }
    setLoadError("");
    try {
      const snap = await getDocs(collection(db, name));
      const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort(sortRows);
      setCachedCollection(name, rows);
      rows.forEach((row) => setCachedDocument(`${name}/${row.id}`, row));
      setItems(rows);
    } catch (e) {
      setLoadError(friendlyError(e));
    } finally {
      setLoading(false);
    }
  }, [name]);

  const loadRecord = useCallback(async () => {
    if (!db) {
      setLoadError("Firebase is not connected; data cannot load.");
      setLoading(false);
      return;
    }
    const path = `${name}/${routeId}`;
    const cachedRecord = getCachedDocument(path) || getCachedCollection(name)?.find((row) => row.id === routeId);
    if (cachedRecord) {
      const editorRecord = name === "projects" ? prepareProjectForEditing(cachedRecord) : cachedRecord;
      setRemovedLegacyFeatureCount(name === "projects" ? legacyProjectOverflow(cachedRecord) : 0);
      setEdit(editorRecord);
      setBaseline(JSON.stringify(editorRecord));
      setLoading(false);
    } else setLoading(true);
    setLoadError("");
    try {
      const snap = await getDoc(doc(db, name, routeId));
      if (snap.exists()) {
        const rec = { id: snap.id, ...snap.data() };
        setCachedDocument(path, rec);
        const editorRecord = name === "projects" ? prepareProjectForEditing(rec) : rec;
        setRemovedLegacyFeatureCount(name === "projects" ? legacyProjectOverflow(rec) : 0);
        setEdit(editorRecord);
        setBaseline(JSON.stringify(editorRecord));
      } else {
        navigate(`/${name}`, { replace: true, state: { flash: { text: "Item not found", tone: "error" } } });
      }
    } catch (e) {
      setEdit(null);
      setLoadError(friendlyError(e));
    } finally {
      setLoading(false);
    }
  }, [name, routeId, navigate]);

  useEffect(() => {
    if ((mode === "edit" || mode === "new") && name === "projects") {
      setEditTab("main");
      setOpenFeatureIndex(0);
      setRemovedLegacyFeatureCount(0);
      setProjectEditing(mode === "new");
      setEditingProjectTab(null);
    }
    if (mode === "new") {
      setLoadError("");
      const initialRecord = name === "projects" ? { featureGroups: createFeatureGroups() } : {};
      setEdit(initialRecord);
      setBaseline(JSON.stringify(initialRecord));
      setLoading(false);
      return;
    }
    if (mode === "edit" && routeId) {
      setEdit(null);
      loadRecord();
      return;
    }
    setEdit(null);
    loadList();
  }, [mode, routeId, name, loadList, loadRecord]);

  const save = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (!db) return flash("Preview mode: add Firebase keys in .env to save", "error");
    if (isUploading()) return flash("Upload in progress. Please wait for it to finish.", "error");

    // eslint-disable-next-line no-unused-vars
    const { id, createdAt, updatedAt, ...rest } = edit;
    const projectGroups = Array.isArray(rest.featureGroups) ? rest.featureGroups.slice(0, 4) : [];
    const normalizedGroups = projectGroups.map((group) => {
      const groupFeatures = Array.isArray(group.features) ? group.features.slice(0, 3) : [];
      const sharedImage = groupFeatures[0]?.image || "";
      return {
        ...group,
        features: groupFeatures.map((feature) => ({ ...feature, image: sharedImage })),
      };
    });
    const projectFeatures = normalizedGroups.flatMap((group) => group.features);
    const projectData = {
      ...rest,
      // Keep the website's legacy aliases in sync with the fields managed here.
      title: rest.name,
      thumbnail: rest.thumbnailImage,
      href: rest.link,
      featureGroups: normalizedGroups,
      features: projectFeatures,
    };
    const data = cleanValue(name === "projects" ? projectData : rest);
    data.order = normalizeOrder(data.order);
    const problem = validateFields(cfg.fields, data);
    if (problem) return flash(problem, "error");

    setSaving(true);
    try {
      let savedId = id;
      if (id) {
        await setDoc(doc(db, name, id), { ...data, updatedAt: serverTimestamp() }, { merge: true });
      } else {
        const ref = await addDoc(collection(db, name), { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
        savedId = ref.id;
      }
      const savedRecord = { ...data, id: savedId };
      setCachedDocument(`${name}/${savedId}`, savedRecord);
      const cachedRows = getCachedCollection(name);
      if (cachedRows !== undefined) {
        const nextRows = [...cachedRows.filter((row) => row.id !== savedId), savedRecord].sort(sortRows);
        setCachedCollection(name, nextRows);
      }
      logActivity({
        action: id ? "updated" : "created",
        col: name,
        id: savedId,
        title: data[cfg.title],
        to: `/${name}/edit/${savedId}`,
      });
      if (name === "team") {
        setItems((rows) => [...rows.filter((row) => row.id !== savedId), savedRecord].sort(sortRows));
        setEdit(null);
        setBaseline("");
        flash("Saved ✓");
      } else {
        navigate(`/${name}`, { state: { flash: { text: "Saved ✓", tone: "ok" } } });
      }
    } catch (err) {
      flash(`Error: ${friendlyError(err)}`, "error");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!confirmItem || deleting) return;
    if (!db) {
      setConfirmItem(null);
      return flash("Preview mode: add Firebase keys in .env to delete", "error");
    }
    setDeleting(true);
    try {
      await deleteDoc(doc(db, name, confirmItem.id));
      const nextItems = items.filter((x) => x.id !== confirmItem.id);
      setItems(nextItems);
      setCachedCollection(name, nextItems);
      setCachedDocument(`${name}/${confirmItem.id}`, null);
      logActivity({ action: "deleted", col: name, id: confirmItem.id, title: confirmItem[cfg.title] });
      setConfirmItem(null);
      flash("Deleted ✓");
    } catch (err) {
      flash(`Error: ${friendlyError(err)}`, "error");
    } finally {
      setDeleting(false);
    }
  };

  const importLegacy = async () => {
    const rows = LEGACY_COLLECTIONS[name];
    if (!rows?.length || importing) return;
    if (!db) return flash("Firebase is not connected; website data cannot be imported.", "error");
    const isProjectImport = name === "projects";
    const prompt = isProjectImport
      ? `${rows.length} website projects with all highlights, images, descriptions, categories, status and links into Admin? Existing project data will not be overwritten; only empty fields will be filled.`
      : `Import current website ${cfg.label.toLowerCase()} ? Existing Firestore records will not be overwritten.`;
    if (!window.confirm(prompt)) return;
    setImporting(true);
    try {
      const snapshot = await getDocs(collection(db, name));
      if (isProjectImport) {
        const existingRows = snapshot.docs.map((row) => ({ id: row.id, ...row.data() }));
        const byName = new Map(existingRows.map((row) => [
          String(row.name || row.title || "").trim().toLowerCase(),
          row,
        ]).filter(([projectName]) => projectName));
        let added = 0;
        let completed = 0;
        let alreadyComplete = 0;
        const writes = [];

        rows.forEach((sourceRow) => {
          const { id: suggestedId, ...sourceData } = sourceRow;
          const target = existingRows.find((row) => row.id === suggestedId) ||
            byName.get(String(sourceData.name || sourceData.title || "").trim().toLowerCase());

          if (!target) {
            added += 1;
            writes.push(setDoc(doc(db, name, suggestedId), {
              ...sourceData,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            }));
            return;
          }

          const merged = fillMissingProjectData(target, sourceData);
          const changed = Object.keys(sourceData).some((key) => JSON.stringify(target[key]) !== JSON.stringify(merged[key]));
          if (!changed) {
            alreadyComplete += 1;
            return;
          }
          completed += 1;
          const data = { ...merged };
          const targetId = data.id;
          delete data.id;
          delete data.createdAt;
          delete data.updatedAt;
          writes.push(setDoc(doc(db, name, targetId), { ...data, updatedAt: serverTimestamp() }, { merge: true }));
        });

        await Promise.all(writes);
        flash(`Website projects: ${added} added, ${completed} existing projects filled, ${alreadyComplete} already complete.`);
      } else {
        const existing = new Set(snapshot.docs.map((row) => row.id));
        const missingRows = rows.filter((row) => !existing.has(row.id));
        await Promise.all(missingRows.map(({ id, ...data }) => setDoc(doc(db, name, id), {
          ...data,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })));
        flash(`${missingRows.length} purane ${cfg.label.toLowerCase()} import ho gaye.`);
      }
      await loadList();
    } catch (err) {
      flash(`Import error: ${friendlyError(err)}`, "error");
    } finally {
      setImporting(false);
    }
  };

  const guardLink = (e) => {
    if (!confirmLeave()) e.preventDefault();
  };

  const SectionIcon = name === "team" ? Users : FolderKanban;
  const retryLoad = () => (mode === "edit" && routeId ? loadRecord() : loadList());

  if (loading) return <LoadingCard />;
  if (loadError) return <ErrorCard message={loadError} onRetry={retryLoad} />;

  if (edit && name !== "team") {
    const projectEditor = name === "projects";
    const featureGroupsField = cfg.fields.find((field) => field.key === "featureGroups");
    const featureRowsField = featureGroupsField?.fields.find((field) => field.key === "features");
    const featureFields = featureRowsField?.fields || [];
    const mediaKeys = new Set(["thumbnailImage", "video", "screenshots"]);
    const mainFields = projectEditor
      ? cfg.fields.filter((field) => field.key !== "featureGroups" && !mediaKeys.has(field.key))
      : cfg.fields;
    const mediaFields = projectEditor ? cfg.fields.filter((field) => mediaKeys.has(field.key)) : [];
    const featureGroups = Array.isArray(edit.featureGroups) ? edit.featureGroups : [];
    const activeGroupIndex = editTab.startsWith("key-") ? Number(editTab.slice(4)) : 0;
    const activeGroup = featureGroups[activeGroupIndex] || { features: [] };
    const features = Array.isArray(activeGroup.features) ? activeGroup.features : [];
    const editorTabs = [
      { id: "main", title: "Details" },
      { id: "media", title: "Pictures" },
      ...Array.from({ length: 4 }, (_, index) => ({ id: `key-${index}`, title: `Highlights ${index + 1}` })),
    ];
    const activeEditorTab = editorTabs.find((tab) => tab.id === editTab) || editorTabs[0];
    const isProjectEditing = editingForm;

    const cancelProjectEdit = () => {
      if (edit.id && baseline) {
        try {
          const saved = JSON.parse(baseline);
          setEdit((current) => {
            if (editTab === "main") {
              return { ...current, ...Object.fromEntries(mainFields.map((field) => [field.key, saved[field.key]])) };
            }
            if (editTab === "media") {
              return { ...current, ...Object.fromEntries(mediaFields.map((field) => [field.key, saved[field.key]])) };
            }
            const restoredGroups = [...(Array.isArray(current.featureGroups) ? current.featureGroups : [])];
            restoredGroups[activeGroupIndex] = saved.featureGroups?.[activeGroupIndex] || createFeatureGroup();
            return {
              ...current,
              featureGroups: restoredGroups,
              features: restoredGroups.flatMap((group) => group.features || []),
            };
          });
        } catch {
          // Keep the current draft if the saved snapshot cannot be parsed.
        }
        setEditingProjectTab(null);
      }
    };

    const saveProjectSection = async () => {
      if (!edit.id || saving) return;
      if (!db) return flash("Preview mode: add Firebase keys in .env to save", "error");
      if (isUploading()) return flash("Upload in progress. Please wait for it to finish.", "error");

      let savedSnapshot;
      try {
        savedSnapshot = JSON.parse(baseline);
      } catch {
        return flash("Saved project could not load. Reload and try again.", "error");
      }

      // Save the WHOLE project, not only the open tab, so edits on other tabs are never lost.
      const mainData = Object.fromEntries(mainFields.map((field) => [field.key, edit[field.key]]));
      mainData.order = normalizeOrder(mainData.order);
      const mediaData = Object.fromEntries(mediaFields.map((field) => [field.key, edit[field.key]]));
      const issue = validateFields(mainFields, mainData) || validateFields(mediaFields, mediaData);
      if (issue) return flash(issue, "error");
      const groups = (Array.isArray(edit.featureGroups) ? edit.featureGroups : createFeatureGroups()).map((group) => {
        const rows = Array.isArray(group?.features) ? group.features.slice(0, featureRowsField?.maxItems || 3) : [];
        const sharedImage = rows[0]?.image || "";
        return { ...group, features: rows.map((feature) => ({ ...feature, image: sharedImage })) };
      });
      const data = cleanValue({
        ...mainData,
        ...mediaData,
        title: mainData.name,
        href: mainData.link,
        thumbnail: mediaData.thumbnailImage,
        featureGroups: groups,
        features: groups.flatMap((item) => item.features || []),
      });

      setSaving(true);
      try {
        await setDoc(doc(db, "projects", edit.id), { ...data, updatedAt: serverTimestamp() }, { merge: true });

        const nextSnapshot = prepareProjectForEditing({ ...savedSnapshot, ...data, id: edit.id });
        setBaseline(JSON.stringify(nextSnapshot));
        setEdit((current) => {
          if (editTab.startsWith("key-")) {
            const currentGroups = Array.isArray(current.featureGroups) ? [...current.featureGroups] : [];
            currentGroups[activeGroupIndex] = data.featureGroups?.[activeGroupIndex] || createFeatureGroup();
            return prepareProjectForEditing({
              ...current,
              featureGroups: currentGroups,
              features: currentGroups.flatMap((group) => group.features || []),
              id: edit.id,
            });
          }
          return prepareProjectForEditing({ ...current, ...data, id: edit.id });
        });
        setEditingProjectTab(null);

        const cachePath = `projects/${edit.id}`;
        const cachedRecord = getCachedDocument(cachePath) || {};
        const savedRecord = { ...cachedRecord, ...data, id: edit.id };
        setCachedDocument(cachePath, savedRecord);
        const cachedRows = getCachedCollection("projects");
        if (cachedRows !== undefined) {
          setCachedCollection("projects", cachedRows.map((row) => row.id === edit.id ? savedRecord : row));
        }
        logActivity({ action: "updated", col: "projects", id: edit.id, title: nextSnapshot.name, to: `/projects/edit/${edit.id}` });
        flash("Project saved ✓");
      } catch (err) {
        flash(`Error: ${friendlyError(err)}`, "error");
      } finally {
        setSaving(false);
      }
    };

    const submitEditor = (event) => {
      if (projectEditor && edit.id) {
        event.preventDefault();
        saveProjectSection();
        return;
      }
      save(event);
    };

    const updateFeature = (groupIndex, index, key, value) => {
      setEdit((current) => {
        const nextGroups = [...(Array.isArray(current.featureGroups) ? current.featureGroups : [])];
        const group = nextGroups[groupIndex] || { features: [] };
        const nextFeatures = [...(Array.isArray(group.features) ? group.features : [])];
        nextFeatures[index] = { ...(nextFeatures[index] || {}), [key]: value };
        nextGroups[groupIndex] = { ...group, features: nextFeatures };
        if (key === "image") {
          nextGroups[groupIndex].features = nextFeatures.map((feature) => ({ ...feature, image: value }));
        }
        return { ...current, featureGroups: nextGroups };
      });
    };

    const addFeature = (groupIndex) => {
      const currentGroup = featureGroups[groupIndex] || { features: [] };
      const currentFeatures = Array.isArray(currentGroup.features) ? currentGroup.features : [];
      if (currentFeatures.length >= (featureRowsField?.maxItems || 3)) return;
      setEdit((current) => {
        const nextGroups = [...(Array.isArray(current.featureGroups) ? current.featureGroups : [])];
        const group = nextGroups[groupIndex] || { features: [] };
        const groupRows = Array.isArray(group.features) ? group.features : [];
        if (groupRows.length >= (featureRowsField?.maxItems || 3)) return current;
        const sharedImage = groupRows[0]?.image || "";
        nextGroups[groupIndex] = { ...group, features: [...groupRows, { image: sharedImage }] };
        return { ...current, featureGroups: nextGroups };
      });
      setOpenFeatureIndex(currentFeatures.length);
    };

    const removeFeature = (groupIndex, index) => {
      if (features.length <= 1) return;
      setEdit((current) => {
        const nextGroups = [...(Array.isArray(current.featureGroups) ? current.featureGroups : [])];
        const group = nextGroups[groupIndex] || { features: [] };
        const remaining = (Array.isArray(group.features) ? group.features : []).filter((_, i) => i !== index);
        const sharedImage = remaining[0]?.image || "";
        nextGroups[groupIndex] = { ...group, features: remaining.map((feature) => ({ ...feature, image: sharedImage })) };
        return { ...current, featureGroups: nextGroups };
      });
      setOpenFeatureIndex((current) => {
        const remainingCount = features.length - 1;
        if (remainingCount <= 0) return 0;
        if (current === index) return Math.min(index, remainingCount - 1);
        return current > index ? current - 1 : current;
      });
    };

    return (
      <>
        <form onSubmit={submitEditor} className="flex flex-col gap-4" noValidate>
          <div className="sticky top-3 z-10 flex w-fit items-center gap-3">
            <Link to={`/${name}`} onClick={guardLink} className="inline-flex items-center gap-2 rounded-full border border-[#d9e5ec] bg-white px-4 py-2 text-sm font-bold text-[#2d5a6f] shadow-sm transition hover:bg-[#e3eff5] active:scale-95 cursor-pointer">
              <ArrowLeft size={16} aria-hidden="true" /> {cfg.label}
            </Link>
          </div>

          {projectEditor ? (
            <div className="flex flex-col gap-4 lg:flex-row">
              <div role="tablist" aria-label="Project editor sections" className={`${cardCls} p-2 flex flex-row lg:flex-col gap-1 overflow-x-auto lg:w-56 shrink-0`}>
                <p className="px-3 pt-2 pb-1 text-lg font-bold">Project</p>
                  {editorTabs.map((tab, i) => (
                  <button
                    key={tab.id}
                    id={`project-tab-${tab.id}`}
                    type="button"
                    role="tab"
                    aria-selected={editTab === tab.id}
                    aria-controls="project-editor-panel"
                    onClick={() => {
                      setEditTab(tab.id);
                      setOpenFeatureIndex(0);
                    }}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold text-left whitespace-nowrap transition-colors cursor-pointer lg:w-full ${
                      editTab === tab.id ? "bg-[#2d5a6f] text-white" : `${muted} hover:bg-[#f4f8fa]`
                    }`}
                  >
                    <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${editTab === tab.id ? "bg-white text-[#2d5a6f]" : "bg-[#e3eff5] text-[#2d5a6f]"}`}>{i + 1}</span>
                    {tab.title}
                  </button>
                ))}
              </div>

              <div
                id="project-editor-panel"
                role="tabpanel"
                aria-labelledby={`project-tab-${editTab}`}
                className={`${cardCls} p-5 md:p-6 flex-1 min-w-0`}
              >
                <div className="pb-4 mb-5 border-b border-[#d9e5ec]">
                  <h3 className="text-lg font-bold">{activeEditorTab.title}</h3>
                </div>
                {editTab === "main" && (
                  <fieldset disabled={!isProjectEditing || saving} aria-label="Project details" className="grid min-w-0 grid-cols-1 gap-4 disabled:opacity-75 md:grid-cols-2">
                    {mainFields.map((f) => (
                      <FieldRow key={f.key} f={f} value={edit[f.key]} onChange={(v) => setEdit((prev) => ({ ...prev, [f.key]: v }))} />
                    ))}
                  </fieldset>
                )}

                {editTab === "media" && (
                  <fieldset disabled={!isProjectEditing || saving} aria-label="Project images and video" className="grid min-w-0 grid-cols-1 gap-5 disabled:opacity-75 md:grid-cols-2">
                    {mediaFields.map((f) => (
                      <FieldRow key={f.key} f={f} value={edit[f.key]} onChange={(v) => setEdit((prev) => ({ ...prev, [f.key]: v }))} />
                    ))}
                  </fieldset>
                )}

                {editTab.startsWith("key-") && (
                  <fieldset disabled={!isProjectEditing || saving} aria-label={`Project highlights section ${activeGroupIndex + 1}`} className="min-w-0 disabled:opacity-75">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <span className={`text-xs font-semibold ${muted}`}>{features.length} of {featureRowsField?.maxItems || 3}</span>
                    </div>
                    {removedLegacyFeatureCount > 0 && (
                      <p role="status" className="mb-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                        {removedLegacyFeatureCount} additional highlights are beyond the four-section limit and are not included in the editor.
                      </p>
                    )}

                    <div className="flex flex-col gap-3">
                      {features.map((feature, index) => (
                        <div key={index} className="flex flex-col gap-2">
                          <section className="rounded-xl border border-dashed border-[#d9e5ec] bg-[#f4f8fa] p-4">
                            <div className="flex items-center justify-between gap-2">
                              <button
                                type="button"
                                aria-expanded={openFeatureIndex === index}
                                onClick={() => setOpenFeatureIndex((current) => current === index ? -1 : index)}
                                className="flex min-w-0 items-center gap-2 text-left text-sm font-bold"
                              >
                                <ChevronRight size={14} className={`shrink-0 transition-transform ${openFeatureIndex === index ? "rotate-90" : ""}`} />
                                Highlight #{index + 1}
                              </button>
                              <button
                                type="button"
                                onClick={() => removeFeature(activeGroupIndex, index)}
                                disabled={features.length <= 1}
                                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-red-200 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                aria-label={`Highlight ${index + 1} remove`}
                              >
                                <Trash2 size={13} /> Remove
                              </button>
                            </div>
                            {openFeatureIndex === index && (
                              <div className="mt-3 grid grid-cols-1 gap-3">
                                {featureFields
                                  .filter((field) => field.key !== "image")
                                  .map((field) => (
                                    <FieldRow
                                      key={field.key}
                                      f={field}
                                      nested
                                      value={feature[field.key]}
                                      onChange={(value) => updateFeature(activeGroupIndex, index, field.key, value)}
                                    />
                                  ))}
                                {index === 0 && (
                                  <FieldRow
                                    f={{ ...featureFields.find((field) => field.key === "image"), label: `Section Image (shared by all highlights)` }}
                                    nested
                                    value={feature.image}
                                    onChange={(value) => updateFeature(activeGroupIndex, index, "image", value)}
                                  />
                                )}
                              </div>
                            )}
                          </section>
                          {index === 0 && features.length < (featureRowsField?.maxItems || 3) && (
                            <button
                              type="button"
                              onClick={() => addFeature(activeGroupIndex)}
                              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#d9e5ec] bg-white px-3 py-2 text-xs font-semibold hover:bg-[#f4f8fa]"
                            >
                              <Plus size={14} /> Add highlight
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    {features.length === 0 && features.length < (featureRowsField?.maxItems || 3) && (
                      <button
                        type="button"
                        onClick={() => addFeature(activeGroupIndex)}
                        className="mt-3 inline-flex items-center gap-2 rounded-full border border-[#d9e5ec] bg-white px-3 py-2 text-xs font-semibold hover:bg-[#f4f8fa]"
                      >
                        <Plus size={14} /> Add highlight
                      </button>
                    )}
                  </fieldset>
                )}
              </div>
            </div>
          ) : (
            <div className={`${cardCls} p-5 md:p-6`}>
            <fieldset disabled={!editingForm} className="min-w-0">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {cfg.fields.map((f) => (
                  <FieldRow key={f.key} f={f} value={edit[f.key]} onChange={(v) => setEdit((prev) => ({ ...prev, [f.key]: v }))} />
                ))}
              </div>
            </fieldset>
            </div>
          )}
          <div className="sticky bottom-3 z-10 ml-auto flex w-fit items-center gap-3 rounded-full border border-[#d9e5ec] bg-white/95 px-3 py-2 shadow-lg backdrop-blur">
            {!editingForm ? (
              <button type="button" onClick={() => setEditingForm(true)} className={`${btnPrimary} px-6 py-2.5 text-sm`}>
                <Pencil size={15} /> Edit
              </button>
            ) : (
              <>
                {dirty && <span className="pl-2 text-sm font-bold text-amber-800">Unsaved changes</span>}
                <button type="button" onClick={() => { try { setEdit(JSON.parse(baseline)); } catch {} setEditingForm(false); }} className="inline-flex items-center gap-2 rounded-full border border-[#d9e5ec] bg-white px-5 py-2.5 text-sm font-bold text-[#2d5a6f] shadow-sm transition hover:bg-[#e3eff5] active:scale-95 cursor-pointer">
                  <Undo2 size={15} /> Unsave
                </button>
                <button type="submit" disabled={saving} className={`${btnPrimary} px-6 py-2.5 text-sm disabled:opacity-50`}>
                  <Save size={15} /> {saving ? "Saving…" : "Save"}
                </button>
              </>
            )}
          </div>
        </form>
        <Toast msg={msg} />
      </>
    );
  }

  const mf = cfg.fields.find((f) => f.type === "image") || cfg.fields.find((f) => f.type === "video");
  const filterOptions = cfg.badge ? ["All", ...new Set(items.map((it) => it[cfg.badge]).filter(Boolean))] : [];
  const itemTitle = (item) => name === "projects" ? item.name || item.title : item[cfg.title];

  const term = q.trim().toLowerCase();
  const shown = items.filter((it) => {
    const matchText = `${itemTitle(it) ?? ""} ${it[cfg.sub] ?? ""} ${it[cfg.badge] ?? ""}`.toLowerCase().includes(term);
    const matchBadge = filterVal === "All" || it[cfg.badge] === filterVal;
    return matchText && matchBadge;
  });

  const thumb = (it) => {
    const src = mf && (name === "projects" && mf.key === "thumbnailImage" ? it.thumbnailImage || it.thumbnail : it[mf.key]);
    if (!src) {
      return (
        <div className="w-15 h-15 rounded-xl bg-[#e3eff5] text-[#2d5a6f] grid place-items-center">
          <SectionIcon size={22} />
        </div>
      );
    }
    if (mf.type === "video") {
      const poster = videoPoster(src);
      return poster ? (
        <img src={poster} alt="" loading="lazy" decoding="async" className="w-15 h-15 rounded-xl object-cover block bg-[#e3eff5]" />
      ) : (
        <video src={`${src}#t=0.5`} muted preload="metadata" className="w-15 h-15 rounded-xl object-cover block" />
      );
    }
    return <img src={thumbUrl(src, 120)} alt="" loading="lazy" decoding="async" className="w-15 h-15 rounded-xl object-cover block bg-[#e3eff5]" />;
  };

  return (
    <>
      <div className={`${cardCls} flex flex-col gap-3 mb-4 px-5 py-3`}>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className={`order-1 flex items-center gap-2 bg-[#f4f8fa] border border-[#d9e5ec] rounded-full px-4 py-2.5 ${muted}`}>
            <Search size={15} aria-hidden="true" />
            <input
              type="search"
              aria-label={`Search ${cfg.label}`}
              className="bg-transparent border-0 outline-none w-52 max-w-full text-sm text-[#1b3440]"
              placeholder={`Search ${cfg.label.toLowerCase()}…`}
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>

          <div className="order-2 flex flex-wrap items-center justify-end gap-3">
            {name === "team" ? (
              <button type="button" onClick={() => { setEdit({}); setBaseline("{}"); }} className={btnPrimary}>
                <Plus size={16} /> Add {cfg.singular || cfg.label}
              </button>
            ) : (
              <Link to={`/${name}/new`} onClick={guardLink} className={btnPrimary}>
                <Plus size={16} /> Add {cfg.singular || cfg.label}
              </Link>
            )}
          </div>
        </div>

        {filterOptions.length > 1 && (
          <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-[#d9e5ec]">
            {filterOptions.map((opt) => (
              <button
                key={opt}
                type="button"
                aria-pressed={filterVal === opt}
                onClick={() => setFilterVal(opt)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  filterVal === opt ? "bg-[#2d5a6f] text-white" : `bg-[#f4f8fa] ${muted} hover:bg-[#e3eff5]`
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        )}
      </div>

      {shown.length === 0 ? (
        <div className={`${cardCls} text-center py-14 px-5`}>
          <div className="w-14 h-14 rounded-2xl bg-[#e3eff5] text-[#2d5a6f] grid place-items-center mx-auto mb-3">
            <SectionIcon size={28} />
          </div>
          <h3 className="text-base font-bold mb-1">No {cfg.singular || "item"} found</h3>
          <p className={`text-sm ${muted} mb-4`}>
            {items.length === 0
              ? `To start, click "+ Add ${cfg.singular || cfg.label}" .`
              : "Change the search or filter and check again."}
          </p>
          {items.length === 0 && (
            <div className="flex flex-wrap justify-center gap-2">
              {name !== "projects" && LEGACY_COLLECTIONS[name]?.length > 0 && (
                <button type="button" onClick={importLegacy} disabled={importing} className={btnGhost}>
                  <Download size={16} /> {importing ? "Importing…" : "Import current website data"}
                </button>
              )}
              {name === "team" ? (
                <button type="button" onClick={() => { setEdit({}); setBaseline("{}"); }} className={btnPrimary}>
                  <Plus size={16} /> Add {cfg.singular || cfg.label}
                </button>
              ) : (
                <Link to={`/${name}/new`} className={btnPrimary}>
                  <Plus size={16} /> Add {cfg.singular || cfg.label}
                </Link>
              )}
            </div>
          )}
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {shown.map((it) => {
            const link = safeUrl(it.link);
            return (
              <li key={it.id} className={`${cardCls} flex items-center gap-4 px-4 py-3 flex-wrap sm:flex-nowrap transition hover:shadow-lg`}>
                <div className="shrink-0">{thumb(it)}</div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <strong className="text-sm font-bold">{itemTitle(it) || "(untitled)"}</strong>
                    {cfg.badge && it[cfg.badge] && (
                      <span className="text-[11.5px] font-semibold px-3 py-1 rounded-full bg-[#e3eff5] text-[#2d5a6f]">{it[cfg.badge]}</span>
                    )}
                  </div>
                  {cfg.sub && <p className={`text-xs ${muted} mt-1 truncate`}>{it[cfg.sub] || "—"}</p>}
                </div>

                <div className="flex items-center gap-2">
                  {link && (
                    <a className={iconBtn} href={link} target="_blank" rel="noreferrer" aria-label="Link kholein" title="Open link">
                      <ExternalLink size={15} />
                    </a>
                  )}
                  {name === "team" ? (
                    <button
                      type="button"
                      onClick={() => { setEdit(it); setBaseline(JSON.stringify(it)); }}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#d9e5ec] bg-white text-xs font-bold text-[#2d5a6f] shadow-sm transition hover:bg-[#e3eff5] active:scale-95 cursor-pointer"
                    >
                      <Pencil size={14} /> Edit
                    </button>
                  ) : (
                    <Link
                      to={`/${name}/edit/${it.id}`}
                      onClick={guardLink}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#d9e5ec] bg-white text-xs font-bold text-[#2d5a6f] shadow-sm transition hover:bg-[#e3eff5] active:scale-95"
                    >
                      <Pencil size={14} /> Edit
                    </Link>
                  )}
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-full border border-red-200 bg-white text-red-700 shadow-sm transition hover:bg-red-50 active:scale-95 cursor-pointer"
                    onClick={() => setConfirmItem(it)}
                    aria-label={`${itemTitle(it) || "Item"} delete`}
                    title="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {name === "team" && edit && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={edit.id ? "Edit Team Member" : "Add Team Member"}>
          <form onSubmit={save} noValidate className="mx-auto max-h-[92vh] w-[min(42rem,calc(100vw-2rem))] overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="mb-6 flex items-start gap-4">
              <h2 className="min-w-0 flex-1 text-xl font-bold text-[#1b3440]">{edit.id ? "Edit Team Member" : "Add Team Member"}</h2>
            </div>
            <fieldset disabled={!editingForm} className="min-w-0">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {cfg.fields.map((f) => (
                  <FieldRow key={f.key} f={f} value={edit[f.key]} onChange={(v) => setEdit((cur) => ({ ...cur, [f.key]: v }))} />
                ))}
              </div>
            </fieldset>
            <div className="sticky bottom-0 mt-6 ml-auto flex w-fit items-center gap-3 rounded-full border border-[#d9e5ec] bg-white px-3 py-2 shadow-lg">
              {!editingForm ? (
                <>
                  <button type="button" onClick={() => { if (confirmLeave()) { setEdit(null); setBaseline(""); } }} className="rounded-full border border-[#d9e5ec] bg-white px-6 py-2.5 text-sm font-bold text-[#1b3440] transition hover:bg-[#f4f8fa] active:scale-95 cursor-pointer">
                    Cancel
                  </button>
                  <button type="button" onClick={() => setEditingForm(true)} className={`${btnPrimary} px-6 py-2.5 text-sm`}>
                    <Pencil size={15} /> Edit
                  </button>
                </>
              ) : (
                <>
                  {dirty && <span className="mr-auto text-sm font-bold text-amber-800">Unsaved changes</span>}
                  <button type="button" onClick={() => { try { setEdit(JSON.parse(baseline)); } catch {} setEditingForm(false); }} className="inline-flex items-center gap-2 rounded-full border border-[#d9e5ec] bg-white px-5 py-2.5 text-sm font-bold text-[#2d5a6f] transition hover:bg-[#e3eff5] active:scale-95 cursor-pointer">
                    <Undo2 size={15} /> Unsave
                  </button>
                  <button type="submit" disabled={saving} className={`${btnPrimary} px-6 py-2.5 text-sm disabled:opacity-50`}>
                    <Save size={15} /> {saving ? "Saving…" : "Save"}
                  </button>
                </>
              )}
            </div>
          </form>
        </div>,
        document.body,
      )}

      {confirmItem && (
        <ConfirmDialog title={`Delete ${cfg.singular || "Item"}?`} busy={deleting} onConfirm={confirmDelete} onCancel={() => setConfirmItem(null)}>
          Are you sure you want to delete <b>"{itemTitle(confirmItem) || "this item"}"</b> ? This cannot be undone.
        </ConfirmDialog>
      )}
      <Toast msg={msg} />
    </>
  );
}
