import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, serverTimestamp, setDoc } from "firebase/firestore";
import { ArrowLeft, ChevronRight, Download, ExternalLink, FolderKanban, Pencil, Plus, Save, Search, Trash2, Users } from "lucide-react";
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

function prepareProjectForEditing(record) {
  if (Array.isArray(record.featureGroups) && record.featureGroups.length > 0) {
    const groups = record.featureGroups.slice(0, 4).map((group) => {
      const features = Array.isArray(group.features) ? group.features.slice(0, 3) : [];
      const sharedImage = features[0]?.image || "";
      return {
        ...group,
        features: features.length
          ? features.map((feature) => ({ ...feature, image: sharedImage }))
          : [{}],
      };
    });
    while (groups.length < 4) groups.push(createFeatureGroup());
    return { ...record, featureGroups: groups };
  }

  const savedFeatures = Array.isArray(record.features) ? record.features : [];
  const groups = createFeatureGroups();
  if (savedFeatures.length > 0 && savedFeatures.length <= 3) {
    const sharedImage = savedFeatures[0]?.image || "";
    groups[0] = {
      features: savedFeatures.map((feature) => ({ ...feature, image: sharedImage })),
    };
  }
  return { ...record, featureGroups: groups };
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
  const [openFeatureIndex, setOpenFeatureIndex] = useState(0);
  const [removedLegacyFeatureCount, setRemovedLegacyFeatureCount] = useState(0);
  const [confirmItem, setConfirmItem] = useState(null);
  const [importing, setImporting] = useState(false);

  const dirty = !!edit && JSON.stringify(edit) !== baseline;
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
      setLoadError("Firebase connect nahi hai; data load nahi ho sakta.");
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
      setLoadError("Firebase connect nahi hai; data load nahi ho sakta.");
      setLoading(false);
      return;
    }
    const path = `${name}/${routeId}`;
    const cachedRecord = getCachedDocument(path) || getCachedCollection(name)?.find((row) => row.id === routeId);
    if (cachedRecord) {
      const editorRecord = name === "projects" ? prepareProjectForEditing(cachedRecord) : cachedRecord;
      setRemovedLegacyFeatureCount(
        name === "projects" &&
        (!Array.isArray(cachedRecord.featureGroups) || cachedRecord.featureGroups.length === 0) &&
        Array.isArray(cachedRecord.features) &&
        cachedRecord.features.length > 3
          ? cachedRecord.features.length
          : 0,
      );
      setEdit(editorRecord);
      setBaseline(JSON.stringify(name === "projects" ? cachedRecord : editorRecord));
      setLoading(false);
    } else setLoading(true);
    setLoadError("");
    try {
      const snap = await getDoc(doc(db, name, routeId));
      if (snap.exists()) {
        const rec = { id: snap.id, ...snap.data() };
        setCachedDocument(path, rec);
        const editorRecord = name === "projects" ? prepareProjectForEditing(rec) : rec;
        setRemovedLegacyFeatureCount(
          name === "projects" &&
          (!Array.isArray(rec.featureGroups) || rec.featureGroups.length === 0) &&
          Array.isArray(rec.features) &&
          rec.features.length > 3
            ? rec.features.length
            : 0,
        );
        setEdit(editorRecord);
        setBaseline(JSON.stringify(name === "projects" ? rec : editorRecord));
      } else {
        navigate(`/${name}`, { replace: true, state: { flash: { text: "Item nahi mila", tone: "error" } } });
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
    if (!db) return flash("Preview mode: save karne ke liye .env mein Firebase keys dalein", "error");
    if (isUploading()) return flash("Upload chal raha hai. Khatam hone ka intezar karein.", "error");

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
    const data = cleanValue(name === "projects"
      ? { ...rest, featureGroups: normalizedGroups, features: projectFeatures }
      : rest);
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
      navigate(`/${name}`, { state: { flash: { text: "Save ho gaya ✓", tone: "ok" } } });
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
      return flash("Preview mode: delete karne ke liye .env mein Firebase keys dalein", "error");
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
      flash("Delete ho gaya ✓");
    } catch (err) {
      flash(`Error: ${friendlyError(err)}`, "error");
    } finally {
      setDeleting(false);
    }
  };

  const importLegacy = async () => {
    const rows = LEGACY_COLLECTIONS[name];
    if (!rows?.length || importing || !window.confirm(`Purane website ke ${cfg.label.toLowerCase()} import karein? Firestore ke maujooda records overwrite nahi honge.`)) return;
    setImporting(true);
    try {
      const snapshot = await getDocs(collection(db, name));
      const existing = new Set(snapshot.docs.map((row) => row.id));
      const missingRows = rows.filter((row) => !existing.has(row.id));
      await Promise.all(missingRows.map(({ id, ...data }) => setDoc(doc(db, name, id), {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })));
      flash(`${missingRows.length} purane ${cfg.label.toLowerCase()} import ho gaye.`);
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

  if (edit) {
    const projectEditor = name === "projects";
    const featureGroupsField = cfg.fields.find((field) => field.key === "featureGroups");
    const featureRowsField = featureGroupsField?.fields.find((field) => field.key === "features");
    const featureFields = featureRowsField?.fields || [];
    const mainFields = projectEditor ? cfg.fields.filter((field) => field.key !== "featureGroups") : cfg.fields;
    const featureGroups = Array.isArray(edit.featureGroups) ? edit.featureGroups : [];
    const activeGroupIndex = editTab.startsWith("key-") ? Number(editTab.slice(4)) : 0;
    const activeGroup = featureGroups[activeGroupIndex] || { features: [] };
    const features = Array.isArray(activeGroup.features) ? activeGroup.features : [];
    const editorTabs = [
      { id: "main", title: "Main" },
      ...Array.from({ length: 4 }, (_, index) => ({ id: `key-${index}`, title: `Key ${index + 1}` })),
    ];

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
        <form onSubmit={save} className={`${cardCls} p-5 md:p-6`} noValidate>
          <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-[#d9e5ec] flex-wrap">
            <div className="flex items-center gap-3">
              <Link to={`/${name}`} onClick={guardLink} className={iconBtn} aria-label="Wapas list par" title="Back">
                <ArrowLeft size={16} />
              </Link>
              <div>
                <h2 className="text-base font-bold">
                  {edit.id ? `Edit ${cfg.singular || cfg.label}` : `New ${cfg.singular || cfg.label}`}
                </h2>
                <span className={`text-xs ${muted}`}>
                  {cfg.label} details neeche fill karein
                  {dirty && <b className="ml-2 text-amber-800">• Unsaved changes</b>}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <Link to={`/${name}`} onClick={guardLink} className={btnGhost}>
                Cancel
              </Link>
              <button className={btnPrimary} disabled={saving}>
                <Save size={15} /> {saving ? "Saving…" : "Save"}
              </button>
            </div>
          </div>

          {projectEditor ? (
            <div className="flex flex-col gap-4 lg:flex-row">
              <div role="tablist" aria-label="Project editor sections" className={`${cardCls} p-2 flex flex-row lg:flex-col gap-1 overflow-x-auto lg:w-52 shrink-0`}>
                {editorTabs.map((tab) => (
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
                    <ChevronRight size={14} aria-hidden="true" className={editTab === tab.id ? "opacity-100" : "opacity-0"} />
                    {tab.title}
                  </button>
                ))}
              </div>

              <div
                id="project-editor-panel"
                role="tabpanel"
                aria-labelledby={`project-tab-${editTab}`}
                className={`${cardCls} p-5 flex-1 min-w-0`}
              >
                {editTab === "main" ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {mainFields.map((f) => (
                      <FieldRow key={f.key} f={f} value={edit[f.key]} onChange={(v) => setEdit((prev) => ({ ...prev, [f.key]: v }))} />
                    ))}
                  </div>
                ) : (
                  <div>
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-base font-bold">Key {activeGroupIndex + 1}</h3>
                        <p className={`text-xs ${muted} mt-0.5`}>1 se 3 details add karein. Is Key ki pehli image tamam details par use hogi.</p>
                      </div>
                      <span className={`text-xs font-semibold ${muted}`}>{features.length} of {featureRowsField?.maxItems || 3}</span>
                    </div>
                    {removedLegacyFeatureCount > 0 && (
                      <p role="status" className="mb-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                        Purani {removedLegacyFeatureCount} ungrouped keys hata di gayi hain. Save karne par yeh change Firebase mein save hoga.
                      </p>
                    )}

                    <div className="flex flex-col gap-3">
                      {features.map((feature, index) => (
                        <div key={index} className="flex flex-col gap-2">
                          <section className="rounded-xl border border-dashed border-[#d9e5ec] bg-[#f4f8fa] p-3.5">
                            <div className="flex items-center justify-between gap-2">
                              <button
                                type="button"
                                aria-expanded={openFeatureIndex === index}
                                onClick={() => setOpenFeatureIndex((current) => current === index ? -1 : index)}
                                className="flex min-w-0 items-center gap-2 text-left text-sm font-bold"
                              >
                                <ChevronRight size={14} className={`shrink-0 transition-transform ${openFeatureIndex === index ? "rotate-90" : ""}`} />
                                Key detail #{index + 1}
                              </button>
                              <button
                                type="button"
                                onClick={() => removeFeature(activeGroupIndex, index)}
                                disabled={features.length <= 1}
                                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                aria-label={`Key ${activeGroupIndex + 1} detail ${index + 1} remove karein`}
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
                                    f={{ ...featureFields.find((field) => field.key === "image"), label: `Shared Image (all Key ${activeGroupIndex + 1} details)` }}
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
                              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#d9e5ec] bg-white px-3 py-2 text-xs font-semibold hover:bg-[#f4f8fa]"
                            >
                              <Plus size={14} /> Add Key
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    {features.length === 0 && features.length < (featureRowsField?.maxItems || 3) && (
                      <button
                        type="button"
                        onClick={() => addFeature(activeGroupIndex)}
                        className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[#d9e5ec] bg-white px-3 py-1.5 text-xs font-semibold hover:bg-[#f4f8fa]"
                      >
                        <Plus size={14} /> Add Key
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {cfg.fields.map((f) => (
                <FieldRow key={f.key} f={f} value={edit[f.key]} onChange={(v) => setEdit((prev) => ({ ...prev, [f.key]: v }))} />
              ))}
            </div>
          )}
        </form>
        <Toast msg={msg} />
      </>
    );
  }

  const mf = cfg.fields.find((f) => f.type === "image") || cfg.fields.find((f) => f.type === "video");
  const filterOptions = cfg.badge ? ["All", ...new Set(items.map((it) => it[cfg.badge]).filter(Boolean))] : [];

  const term = q.trim().toLowerCase();
  const shown = items.filter((it) => {
    const matchText = `${it[cfg.title] ?? ""} ${it[cfg.sub] ?? ""} ${it[cfg.badge] ?? ""}`.toLowerCase().includes(term);
    const matchBadge = filterVal === "All" || it[cfg.badge] === filterVal;
    return matchText && matchBadge;
  });

  const thumb = (it) => {
    const src = mf && it[mf.key];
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
      <div className={`${cardCls} flex flex-col gap-3 mb-4 px-4.5 py-3.5`}>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className={`flex items-center gap-2 bg-[#f4f8fa] border border-[#d9e5ec] rounded-xl px-3 py-1.5 ${muted} ${name === "projects" ? "order-1" : "order-2"}`}>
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

          <div className={`flex items-center gap-2.5 ${name === "projects" ? "order-2" : "order-1"}`}>
            <span className={`text-xs font-semibold ${muted} bg-[#f4f8fa] px-2.5 py-1 rounded-full`}>
              {shown.length} of {items.length}
            </span>
            <Link to={`/${name}/new`} onClick={guardLink} className={btnPrimary}>
              <Plus size={16} /> Add {cfg.singular || cfg.label}
            </Link>
          </div>
        </div>

        {filterOptions.length > 1 && (
          <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-[#d9e5ec]">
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
          <h3 className="text-base font-bold mb-1">Koi {cfg.singular || "item"} nahi mila</h3>
          <p className={`text-sm ${muted} mb-4`}>
            {items.length === 0
              ? `Shuru karne ke liye "+ Add ${cfg.singular || cfg.label}" par click karein.`
              : "Search ya filter change karke dubara check karein."}
          </p>
          {items.length === 0 && (
            <div className="flex flex-wrap justify-center gap-2">
              {LEGACY_COLLECTIONS[name]?.length > 0 && (
                <button type="button" onClick={importLegacy} disabled={importing} className={btnGhost}>
                  <Download size={16} /> {importing ? "Import ho raha hai…" : "Import current website data"}
                </button>
              )}
              <Link to={`/${name}/new`} className={btnPrimary}>
                <Plus size={16} /> Add {cfg.singular || cfg.label}
              </Link>
            </div>
          )}
        </div>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {shown.map((it) => {
            const link = safeUrl(it.link);
            return (
              <li key={it.id} className={`${cardCls} flex items-center gap-3.5 px-4 py-3 flex-wrap sm:flex-nowrap`}>
                <div className="shrink-0">{thumb(it)}</div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <strong className="text-sm font-bold">{it[cfg.title] || "(untitled)"}</strong>
                    {cfg.badge && it[cfg.badge] && (
                      <span className="text-[11.5px] font-semibold px-2.5 py-0.5 rounded-full bg-[#e3eff5] text-[#2d5a6f]">{it[cfg.badge]}</span>
                    )}
                  </div>
                  {cfg.sub && <p className={`text-xs ${muted} mt-0.5 truncate`}>{it[cfg.sub] || "—"}</p>}
                  {normalizeOrder(it.order) !== null && <span className={`text-[11px] ${muted}`}>Order #{it.order}</span>}
                </div>

                <div className="flex items-center gap-1.5">
                  {link && (
                    <a className={iconBtn} href={link} target="_blank" rel="noreferrer" aria-label="Link kholein" title="Open link">
                      <ExternalLink size={15} />
                    </a>
                  )}
                  <Link
                    to={`/${name}/edit/${it.id}`}
                    onClick={guardLink}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#d9e5ec] bg-white text-xs font-semibold hover:bg-[#f4f8fa]"
                  >
                    <Pencil size={14} /> Edit
                  </Link>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                    onClick={() => setConfirmItem(it)}
                    aria-label={`${it[cfg.title] || "Item"} delete karein`}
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

      {confirmItem && (
        <ConfirmDialog title={`Delete ${cfg.singular || "Item"}?`} busy={deleting} onConfirm={confirmDelete} onCancel={() => setConfirmItem(null)}>
          Kya aap pakka <b>"{confirmItem[cfg.title] || "this item"}"</b> ko delete karna chahte hain? Ye wapas nahi aayega.
        </ConfirmDialog>
      )}
      <Toast msg={msg} />
    </>
  );
}
