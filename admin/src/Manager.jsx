import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, serverTimestamp, setDoc } from "firebase/firestore";
import { ArrowLeft, Download, ExternalLink, FolderKanban, Pencil, Plus, Save, Search, Trash2, Users } from "lucide-react";
import { db } from "./firebase";
import { FieldRow } from "./Field";
import { ConfirmDialog, ErrorCard, LoadingCard, Toast, btnGhost, btnPrimary, cardCls, iconBtn, muted, useFlash } from "./ui";
import { confirmLeave, isUploading, useDirtyGuard } from "./guard";
import { logActivity } from "./activity";
import { cleanValue, friendlyError, normalizeOrder, safeUrl, sortRows, thumbUrl, validateFields, videoPoster } from "./lib/utils";
import { LEGACY_COLLECTIONS } from "./legacyContent";
import { getCachedCollection, getCachedDocument, setCachedCollection, setCachedDocument } from "./lib/cache";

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
      setEdit(cachedRecord);
      setBaseline(JSON.stringify(cachedRecord));
      setLoading(false);
    } else setLoading(true);
    setLoadError("");
    try {
      const snap = await getDoc(doc(db, name, routeId));
      if (snap.exists()) {
        const rec = { id: snap.id, ...snap.data() };
        setCachedDocument(path, rec);
        setEdit(rec);
        setBaseline(JSON.stringify(rec));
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
    if (mode === "new") {
      setLoadError("");
      setEdit({});
      setBaseline("{}");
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
  }, [mode, routeId, loadList, loadRecord]);

  const save = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (!db) return flash("Preview mode: save karne ke liye .env mein Firebase keys dalein", "error");
    if (isUploading()) return flash("Upload chal raha hai. Khatam hone ka intezar karein.", "error");

    // eslint-disable-next-line no-unused-vars
    const { id, createdAt, updatedAt, ...rest } = edit;
    const data = cleanValue(rest);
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {cfg.fields.map((f) => (
              <FieldRow key={f.key} f={f} value={edit[f.key]} onChange={(v) => setEdit((prev) => ({ ...prev, [f.key]: v }))} />
            ))}
          </div>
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
