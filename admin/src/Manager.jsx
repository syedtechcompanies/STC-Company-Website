import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, serverTimestamp, setDoc } from "firebase/firestore";
import { AlertTriangle, ArrowLeft, ExternalLink, FolderKanban, Pencil, Plus, Save, Search, Trash2, Users } from "lucide-react";
import { db } from "./firebase";
import Field from "./Field";

const sortRows = (a, b) =>
  (a.order ?? 999) - (b.order ?? 999) || (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0);

const cardCls =
  "bg-white border border-[#d9e5ec] rounded-2xl shadow-[0_2px_10px_rgba(24,52,66,0.05)]";

export default function Manager({ name, cfg, mode }) {
  const navigate = useNavigate();
  const { id: routeId } = useParams();
  const [searchParams] = useSearchParams();

  const [items, setItems] = useState([]);
  const [edit, setEdit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [q, setQ] = useState(() => searchParams.get("q") || "");
  const [filterVal, setFilterVal] = useState("All");
  const [confirmItem, setConfirmItem] = useState(null);

  const flash = useCallback((m) => {
    setMsg(m);
    setTimeout(() => setMsg(""), 3500);
  }, []);

  const loadList = useCallback(async () => {
    if (!db) {
      setLoadError("Firebase connect nahi hai; data load nahi ho sakta.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setLoadError("");
    try {
      const snap = await getDocs(collection(db, name));
      setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort(sortRows));
    } catch (e) {
      setLoadError(e.message);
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

    setLoading(true);
    setLoadError("");
    try {
      const snap = await getDoc(doc(db, name, routeId));
      if (snap.exists()) setEdit({ id: snap.id, ...snap.data() });
      else {
        flash("Item nahi mila");
        navigate(`/${name}`, { replace: true });
      }
    } catch (e) {
      setEdit(null);
      setLoadError(e.message);
    } finally {
      setLoading(false);
    }
  }, [name, routeId, navigate, flash]);

  useEffect(() => {
    if (mode === "new") {
      setLoadError("");
      setEdit({});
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
    if (!db) return flash("Preview mode: save karne ke liye admin/.env mein Firebase keys dalein");
    if (!String(edit[cfg.title] ?? "").trim()) {
      return flash(`"${cfg.fields.find((f) => f.key === cfg.title)?.label}" zaroori hai`);
    }
    if (edit.link && !/^https?:\/\//i.test(edit.link.trim())) {
      return flash("Live URL http:// ya https:// se shuru hona chahiye");
    }
    setSaving(true);
    try {
      const { id, ...data } = edit;
      data.updatedAt = serverTimestamp();
      if (id) await setDoc(doc(db, name, id), data, { merge: true });
      else await addDoc(collection(db, name), { ...data, createdAt: serverTimestamp() });
      flash("Saved successfully");
      navigate(`/${name}`);
    } catch (err) {
      flash("Error: " + err.message);
    }
    setSaving(false);
  };

  const confirmDelete = async () => {
    if (!confirmItem) return;
    if (!db) {
      setConfirmItem(null);
      return flash("Preview mode: delete karne ke liye admin/.env mein Firebase keys dalein");
    }
    try {
      await deleteDoc(doc(db, name, confirmItem.id));
      setConfirmItem(null);
      await loadList();
      flash("Deleted");
    } catch (err) {
      flash("Error: " + err.message);
    }
  };

  const SectionIcon = name === "team" ? Users : FolderKanban;
  const toast = msg && (
    <div className="fixed right-5 bottom-5 bg-[#214252] text-white px-4 py-2.5 rounded-xl z-40 shadow-lg font-medium text-sm">
      {msg}
    </div>
  );
  const retryLoad = () =>
    mode === "edit" && routeId ? loadRecord() : loadList();

  if (loading) {
    return (
      <div className={`${cardCls} p-5 flex flex-col gap-3`}>
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-16 rounded-xl bg-[#f4f8fa] animate-pulse" />
        ))}
      </div>
    );
  }

  if (loadError) {
    return (
      <section className={`${cardCls} p-5`} role="alert">
        <h3 className="text-base font-bold">Data load nahi hua</h3>
        <p className="text-sm text-[#647d89] mt-1 mb-4">{loadError}</p>
        <button
          type="button"
          onClick={retryLoad}
          className="px-4 py-2 rounded-xl bg-[#2d5a6f] hover:bg-[#1f4354] text-white text-sm font-semibold cursor-pointer"
        >
          Dobara koshish karein
        </button>
      </section>
    );
  }

  if (edit) {
    return (
      <>
        <form onSubmit={save} className={`${cardCls} p-5 md:p-6`}>
          <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-[#d9e5ec] flex-wrap">
            <div className="flex items-center gap-3">
              <Link
                to={`/${name}`}
                className="p-2 rounded-xl border border-[#d9e5ec] bg-white hover:bg-[#f4f8fa]"
                title="Back"
              >
                <ArrowLeft size={16} />
              </Link>
              <div>
                <h3 className="text-base font-bold">
                  {edit.id ? `Edit ${cfg.singular || cfg.label}` : `New ${cfg.singular || cfg.label}`}
                </h3>
                <span className="text-xs text-[#647d89]">{cfg.label} details neeche fill karein</span>
              </div>
            </div>

            <div className="flex gap-2">
              <Link
                to={`/${name}`}
                className="px-4 py-2 rounded-xl border border-[#d9e5ec] bg-white text-sm font-semibold hover:bg-[#f4f8fa]"
              >
                Cancel
              </Link>
              <button
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2d5a6f] hover:bg-[#1f4354] text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
                disabled={saving}
              >
                <Save size={15} /> {saving ? "Saving…" : "Save"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {cfg.fields.map((f) => {
              const full = f.type === "textarea" || f.type === "images" || f.type === "repeater" || f.type === "video";
              return (
                <div className={full ? "md:col-span-2" : ""} key={f.key}>
                  <span className="block font-semibold mb-1.5 text-xs">
                    {f.label}{f.key === cfg.title && " *"}
                  </span>
                  <Field f={f} value={edit[f.key]} onChange={(v) => setEdit({ ...edit, [f.key]: v })} />
                </div>
              );
            })}
          </div>
        </form>
        {toast}
      </>
    );
  }

  const mf = cfg.fields.find((f) => f.type === "image") || cfg.fields.find((f) => f.type === "video");
  const filterOptions = cfg.badge
    ? ["All", ...new Set(items.map((it) => it[cfg.badge]).filter(Boolean))]
    : [];

  const term = q.trim().toLowerCase();
  const shown = items.filter((it) => {
    const matchText = `${it[cfg.title] ?? ""} ${it[cfg.sub] ?? ""} ${it[cfg.badge] ?? ""}`.toLowerCase().includes(term);
    const matchBadge = filterVal === "All" || it[cfg.badge] === filterVal;
    return matchText && matchBadge;
  });

  return (
    <>
      <div className={`${cardCls} flex flex-col gap-3 mb-4 px-4.5 py-3.5`}>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2.5">
            <Link
              to={`/${name}/new`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2d5a6f] hover:bg-[#1f4354] text-white text-sm font-semibold"
            >
              <Plus size={16} /> Add {cfg.singular || cfg.label}
            </Link>
            <span className="text-xs font-semibold text-[#647d89] bg-[#f4f8fa] px-2.5 py-1 rounded-full">
              {shown.length} of {items.length}
            </span>
          </div>

          <div className="flex items-center gap-2 bg-[#f4f8fa] border border-[#d9e5ec] rounded-xl px-3 py-1.5 text-[#647d89]">
            <Search size={15} />
            <input
              className="bg-transparent border-0 outline-none w-52 text-sm text-[#1b3440]"
              placeholder={`Search ${cfg.label.toLowerCase()}…`}
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
        </div>

        {filterOptions.length > 1 && (
          <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-[#d9e5ec]">
            {filterOptions.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setFilterVal(opt)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  filterVal === opt
                    ? "bg-[#2d5a6f] text-white"
                    : "bg-[#f4f8fa] text-[#647d89] hover:bg-[#e3eff5]"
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
          <h4 className="text-base font-bold mb-1">Koi {cfg.singular || "item"} nahi mila</h4>
          <p className="text-sm text-[#647d89] mb-4">
            {items.length === 0
              ? `Shuru karne ke liye "+ Add ${cfg.singular || cfg.label}" par click karein.`
              : "Search ya filter change karke dubara check karein."}
          </p>
          {items.length === 0 && (
            <Link
              to={`/${name}/new`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2d5a6f] text-white text-sm font-semibold"
            >
              <Plus size={16} /> Add {cfg.singular || cfg.label}
            </Link>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {shown.map((it) => (
            <div key={it.id} className={`${cardCls} flex items-center gap-3.5 px-4 py-3 flex-wrap sm:flex-nowrap`}>
              <div className="shrink-0">
                {mf && it[mf.key] ? (
                  mf.type === "video" ? (
                    <video src={it[mf.key] + "#t=0.5"} muted preload="metadata" className="w-15 h-15 rounded-xl object-cover block" />
                  ) : (
                    <img src={it[mf.key]} alt="" className="w-15 h-15 rounded-xl object-cover block" />
                  )
                ) : (
                  <div className="w-15 h-15 rounded-xl bg-[#e3eff5] text-[#2d5a6f] grid place-items-center">
                    <SectionIcon size={22} />
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <strong className="text-sm font-bold">{it[cfg.title] || "(untitled)"}</strong>
                  {cfg.badge && it[cfg.badge] && (
                    <span className="text-[11.5px] font-semibold px-2.5 py-0.5 rounded-full bg-[#e3eff5] text-[#2d5a6f]">
                      {it[cfg.badge]}
                    </span>
                  )}
                </div>
                {cfg.sub && <p className="text-xs text-[#647d89] mt-0.5 truncate">{it[cfg.sub] || "—"}</p>}
                {it.order !== undefined && it.order !== "" && (
                  <span className="text-[11px] text-[#647d89]">Order #{it.order}</span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                {it.link && (
                  <a
                    className="p-2 rounded-xl border border-[#d9e5ec] bg-white hover:bg-[#f4f8fa]"
                    href={it.link}
                    target="_blank"
                    rel="noreferrer"
                    title="Open link"
                  >
                    <ExternalLink size={15} />
                  </a>
                )}
                <Link
                  to={`/${name}/edit/${it.id}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#d9e5ec] bg-white text-xs font-semibold hover:bg-[#f4f8fa]"
                >
                  <Pencil size={14} /> Edit
                </Link>
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                  onClick={() => setConfirmItem(it)}
                  title="Delete"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {confirmItem && (
        <div className="fixed inset-0 z-50 bg-black/45 grid place-items-center p-4">
          <div className={`${cardCls} max-w-sm w-full p-5`}>
            <div className="flex items-center gap-2.5 text-red-600 mb-2">
              <AlertTriangle size={20} />
              <h4 className="font-bold text-base">Delete {cfg.singular || "Item"}?</h4>
            </div>
            <p className="text-sm text-[#647d89] mb-4">
              Kya aap pakka <b>"{confirmItem[cfg.title] || "this item"}"</b> ko delete karna chahte hain? Ye wapas nahi aayega.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmItem(null)}
                className="px-4 py-2 rounded-xl border border-[#d9e5ec] text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
      {toast}
    </>
  );
}
