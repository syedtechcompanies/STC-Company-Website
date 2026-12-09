import { useCallback, useEffect, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import {
  AlertTriangle,
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Layers,
  Pencil,
  Plus,
  Save,
  Trash2,
  Wrench,
} from "lucide-react";
import { db } from "../firebase";
import Field from "../Field";

// ─── Field helpers ────────────────────────────────────────────────────────────
const T = (key, label, o = {}) => ({ key, label, type: "text", ...o });
const area = (k, l) => T(k, l, { type: "textarea" });
const img = (k, l) => T(k, l, { type: "image" });
const imgs = (k, l) => T(k, l, { type: "images" });
const rpt = (k, l, fields) => ({ key: k, label: l, type: "repeater", fields });
const sel = (k, l, options) => T(k, l, { type: "select", options });
const order = T("order", "Display Order (1 = first)", { type: "number" });

// ─── Schemas ──────────────────────────────────────────────────────────────────
const CATEGORY_FIELDS = [
  T("name", "Category Name *", { placeholder: "e.g. Web Development" }),
  T("slug", "Slug (optional)", { placeholder: "e.g. web-development" }),
  area("description", "Short Description"),
  img("icon", "Category Icon Image (optional)"),
  T("iconEmoji", "Icon Emoji (optional)", { placeholder: "e.g. 💻" }),
  order,
];

const SERVICE_FIELDS = [
  T("name", "Service Name *", { placeholder: "e.g. E-Commerce Development" }),
  sel("categoryId", "Category *", []),   // options injected dynamically
  area("shortDescription", "Short Description"),
  area("fullDescription", "Full Description"),
  img("image", "Service Image"),
  T("link", "Learn More URL (optional)", { placeholder: "https://..." }),
  T("price", "Starting Price (optional)", { placeholder: "e.g. From $500" }),
  sel("status", "Status", ["Active", "Coming Soon", "Archived"]),
  rpt("features", "Feature", [
    T("title", "Feature Title"),
    area("description", "Description"),
  ]),
  imgs("gallery", "Gallery Images"),
  order,
];

// ─── Shared styles ────────────────────────────────────────────────────────────
const cardCls =
  "bg-white border border-[#d9e5ec] rounded-2xl shadow-[0_2px_10px_rgba(24,52,66,0.05)]";

// ─── Category Form ────────────────────────────────────────────────────────────
function CategoryForm({ initial, onSave, onCancel, saving }) {
  const [form, setForm] = useState(initial || {});
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  return (
    <div className={`${cardCls} p-5`}>
      <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-[#d9e5ec] flex-wrap">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="p-2 rounded-xl border border-[#d9e5ec] bg-white hover:bg-[#f4f8fa]"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h3 className="text-base font-bold">{form.id ? "Edit Category" : "New Category"}</h3>
            <span className="text-xs text-[#647d89]">serviceCategories collection</span>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-[#d9e5ec] text-sm font-semibold"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onSave(form)}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2d5a6f] hover:bg-[#1f4354] text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
          >
            <Save size={15} /> {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {CATEGORY_FIELDS.map((f) => {
          const full = ["textarea", "images", "repeater", "image"].includes(f.type);
          return (
            <div key={f.key} className={full ? "md:col-span-2" : ""}>
              <span className="block font-semibold mb-1.5 text-xs">{f.label}</span>
              <Field f={f} value={form[f.key]} onChange={(v) => set(f.key, v)} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Service Form ─────────────────────────────────────────────────────────────
function ServiceForm({ initial, categories, onSave, onCancel, saving }) {
  const [form, setForm] = useState(initial || {});
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  // Inject real category options into the categoryId field
  const catOptions = categories.map((c) => ({ value: c.id, label: c.name }));
  const fields = SERVICE_FIELDS.map((f) =>
    f.key === "categoryId"
      ? { ...f, options: catOptions.map((o) => o.value), optionLabels: catOptions }
      : f
  );

  return (
    <div className={`${cardCls} p-5`}>
      <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-[#d9e5ec] flex-wrap">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="p-2 rounded-xl border border-[#d9e5ec] bg-white hover:bg-[#f4f8fa]"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h3 className="text-base font-bold">{form.id ? "Edit Service" : "New Service"}</h3>
            <span className="text-xs text-[#647d89]">services collection</span>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-[#d9e5ec] text-sm font-semibold"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onSave(form)}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2d5a6f] hover:bg-[#1f4354] text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
          >
            <Save size={15} /> {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>

      {/* Category quick-select */}
      {categories.length > 0 && (
        <div className="mb-5">
          <span className="block font-semibold mb-1.5 text-xs">Category *</span>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => set("categoryId", c.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  form.categoryId === c.id
                    ? "bg-[#2d5a6f] text-white"
                    : "bg-[#f4f8fa] text-[#647d89] border border-[#d9e5ec] hover:bg-[#e3eff5]"
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {fields
          .filter((f) => f.key !== "categoryId") // already handled above
          .map((f) => {
            const full = ["textarea", "images", "repeater", "image"].includes(f.type);
            return (
              <div key={f.key} className={full ? "md:col-span-2" : ""}>
                <span className="block font-semibold mb-1.5 text-xs">{f.label}</span>
                <Field f={f} value={form[f.key]} onChange={(v) => set(f.key, v)} />
              </div>
            );
          })}
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function ServicesAdmin() {
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [view, setView] = useState("list"); // "list" | "cat-form" | "svc-form"
  const [editCat, setEditCat] = useState(null);
  const [editSvc, setEditSvc] = useState(null);
  const [expandedCat, setExpandedCat] = useState({});
  const [confirmItem, setConfirmItem] = useState(null); // { type: "cat"|"svc", item }

  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(""), 3500); };

  const load = useCallback(async () => {
    if (!db) {
      setLoadError("Firebase connect nahi hai; data load nahi ho sakta.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setLoadError("");
    try {
      const [catSnap, svcSnap] = await Promise.all([
        getDocs(query(collection(db, "serviceCategories"), orderBy("order", "asc"))),
        getDocs(query(collection(db, "services"), orderBy("order", "asc"))),
      ]);
      setCategories(catSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setServices(svcSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (e) {
      // Fallback: Firestore index may not exist for orderBy yet — load without sort
      try {
        const [catSnap, svcSnap] = await Promise.all([
          getDocs(collection(db, "serviceCategories")),
          getDocs(collection(db, "services")),
        ]);
        setCategories(catSnap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (a.order ?? 999) - (b.order ?? 999)));
        setServices(svcSnap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (a.order ?? 999) - (b.order ?? 999)));
      } catch (e2) {
        setLoadError(e2.message);
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  // Save category
  const saveCategory = async (form) => {
    if (!db) return flash("Preview mode: Firebase keys zaroori hain");
    if (!String(form.name ?? "").trim()) return flash("Category name zaroori hai");
    setSaving(true);
    try {
      const { id, ...data } = form;
      data.updatedAt = serverTimestamp();
      if (id) await setDoc(doc(db, "serviceCategories", id), data, { merge: true });
      else await addDoc(collection(db, "serviceCategories"), { ...data, createdAt: serverTimestamp() });
      flash("Category saved ✓");
      setView("list");
      await load();
    } catch (e) {
      flash("Error: " + e.message);
    }
    setSaving(false);
  };

  // Save service
  const saveService = async (form) => {
    if (!db) return flash("Preview mode: Firebase keys zaroori hain");
    if (!String(form.name ?? "").trim()) return flash("Service name zaroori hai");
    setSaving(true);
    try {
      const { id, ...data } = form;
      data.updatedAt = serverTimestamp();
      if (id) await setDoc(doc(db, "services", id), data, { merge: true });
      else await addDoc(collection(db, "services"), { ...data, createdAt: serverTimestamp() });
      flash("Service saved ✓");
      setView("list");
      await load();
    } catch (e) {
      flash("Error: " + e.message);
    }
    setSaving(false);
  };

  // Delete
  const confirmDelete = async () => {
    if (!confirmItem || !db) { setConfirmItem(null); return; }
    try {
      const { type, item } = confirmItem;
      if (type === "cat") {
        const linkedSnapshot = await getDocs(
          query(collection(db, "services"), where("categoryId", "==", item.id)),
        );
        if (!linkedSnapshot.empty) {
          setServices((current) => {
            const existingIds = new Set(current.map((service) => service.id));
            const newlyFound = linkedSnapshot.docs
              .filter((service) => !existingIds.has(service.id))
              .map((service) => ({ id: service.id, ...service.data() }));
            return [...current, ...newlyFound];
          });
          flash("Pehle is category ki services ko doosri category mein move karein.");
          return;
        }
      }
      await deleteDoc(doc(db, type === "cat" ? "serviceCategories" : "services", item.id));
      setConfirmItem(null);
      await load();
      flash("Deleted ✓");
    } catch (e) {
      flash("Error: " + e.message);
    }
  };

  const toggleCat = (id) => setExpandedCat((p) => ({ ...p, [id]: !p[id] }));

  if (loading) {
    return (
      <div className={`${cardCls} p-5 flex flex-col gap-3`}>
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-16 rounded-xl bg-[#f4f8fa] animate-pulse" />
        ))}
      </div>
    );
  }

  if (view === "cat-form") {
    return (
      <>
        <CategoryForm
          initial={editCat}
          onSave={saveCategory}
          onCancel={() => { setView("list"); setEditCat(null); }}
          saving={saving}
        />
        {msg && <div className="fixed right-5 bottom-5 bg-[#214252] text-white px-4 py-2.5 rounded-xl z-40 shadow-lg font-medium text-sm">{msg}</div>}
      </>
    );
  }

  if (view === "svc-form") {
    return (
      <>
        <ServiceForm
          initial={editSvc}
          categories={categories}
          onSave={saveService}
          onCancel={() => { setView("list"); setEditSvc(null); }}
          saving={saving}
        />
        {msg && <div className="fixed right-5 bottom-5 bg-[#214252] text-white px-4 py-2.5 rounded-xl z-40 shadow-lg font-medium text-sm">{msg}</div>}
      </>
    );
  }

  const linkedServiceCount = confirmItem?.type === "cat"
    ? services.filter((service) => service.categoryId === confirmItem.item.id).length
    : 0;

  return (
    <div className="flex flex-col gap-4">
      {/* Top bar */}
      <div className={`${cardCls} flex items-center justify-between gap-4 px-5 py-3.5 flex-wrap`}>
        <div>
          <h2 className="text-base font-bold">Services</h2>
          <p className="text-xs text-[#647d89]">
            Two-level: <code className="bg-[#f4f8fa] px-1.5 py-0.5 rounded text-[11px]">serviceCategories</code> → <code className="bg-[#f4f8fa] px-1.5 py-0.5 rounded text-[11px]">services</code>
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => { setEditCat(null); setView("cat-form"); }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#d9e5ec] bg-white text-sm font-semibold hover:bg-[#f4f8fa] cursor-pointer"
          >
            <Plus size={15} /> Category
          </button>
          <button
            type="button"
            onClick={() => { setEditSvc(null); setView("svc-form"); }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2d5a6f] hover:bg-[#1f4354] text-white text-sm font-semibold cursor-pointer"
          >
            <Plus size={15} /> Service
          </button>
        </div>
      </div>

      {/* Category list with nested services */}
      {loadError ? (
        <section className={`${cardCls} p-5`} role="alert">
          <h3 className="text-base font-bold">Data load nahi hua</h3>
          <p className="text-sm text-[#647d89] mt-1 mb-4">{loadError}</p>
          <button
            type="button"
            onClick={load}
            className="px-4 py-2 rounded-xl bg-[#2d5a6f] hover:bg-[#1f4354] text-white text-sm font-semibold cursor-pointer"
          >
            Dobara koshish karein
          </button>
        </section>
      ) : categories.length === 0 ? (
        <div className={`${cardCls} text-center py-14 px-5`}>
          <div className="w-14 h-14 rounded-2xl bg-[#e3eff5] text-[#2d5a6f] grid place-items-center mx-auto mb-3">
            <Layers size={28} />
          </div>
          <h4 className="text-base font-bold mb-1">Koi category nahi mili</h4>
          <p className="text-sm text-[#647d89] mb-4">
            Pehle ek category banayein, phir services add karein.
          </p>
          <button
            type="button"
            onClick={() => { setEditCat(null); setView("cat-form"); }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2d5a6f] text-white text-sm font-semibold cursor-pointer"
          >
            <Plus size={16} /> Add Category
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {categories.map((cat) => {
            const catServices = services.filter((s) => s.categoryId === cat.id);
            const expanded = !!expandedCat[cat.id];
            return (
              <div key={cat.id} className={cardCls}>
                {/* Category header */}
                <div className="flex items-center gap-3 px-4 py-3.5 flex-wrap sm:flex-nowrap">
                  <button
                    type="button"
                    onClick={() => toggleCat(cat.id)}
                    className="shrink-0 p-1.5 rounded-lg hover:bg-[#f4f8fa] cursor-pointer"
                  >
                    {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  </button>

                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    {cat.iconEmoji && <span className="text-xl">{cat.iconEmoji}</span>}
                    <div className="min-w-0">
                      <strong className="text-sm font-bold">{cat.name || "(unnamed)"}</strong>
                      {cat.description && (
                        <p className="text-xs text-[#647d89] truncate mt-0.5">{cat.description}</p>
                      )}
                    </div>
                    <span className="ml-2 text-[11.5px] font-semibold px-2.5 py-0.5 rounded-full bg-[#e3eff5] text-[#2d5a6f] shrink-0">
                      {catServices.length} service{catServices.length !== 1 ? "s" : ""}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => { setEditSvc({ categoryId: cat.id }); setView("svc-form"); }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#d9e5ec] bg-white text-xs font-semibold hover:bg-[#f4f8fa] cursor-pointer"
                    >
                      <Plus size={13} /> Service
                    </button>
                    <button
                      type="button"
                      onClick={() => { setEditCat(cat); setView("cat-form"); }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#d9e5ec] bg-white text-xs font-semibold hover:bg-[#f4f8fa] cursor-pointer"
                    >
                      <Pencil size={13} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmItem({ type: "cat", item: cat })}
                      className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                {/* Services list */}
                {expanded && (
                  <div className="border-t border-[#d9e5ec]">
                    {catServices.length === 0 ? (
                      <p className="text-sm text-[#647d89] px-10 py-4">
                        Is category mein koi service nahi. Upar "+ Service" click karein.
                      </p>
                    ) : (
                      <div className="flex flex-col divide-y divide-[#d9e5ec]">
                        {catServices.map((svc) => (
                          <div key={svc.id} className="flex items-center gap-3 px-10 py-3 flex-wrap sm:flex-nowrap">
                            {svc.image ? (
                              <img src={svc.image} alt="" className="w-12 h-12 rounded-lg object-cover shrink-0" />
                            ) : (
                              <div className="w-12 h-12 rounded-lg bg-[#e3eff5] text-[#2d5a6f] grid place-items-center shrink-0">
                                <Wrench size={18} />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <strong className="text-sm font-semibold">{svc.name || "(unnamed)"}</strong>
                              {svc.shortDescription && (
                                <p className="text-xs text-[#647d89] truncate mt-0.5">{svc.shortDescription}</p>
                              )}
                            </div>
                            {svc.status && (
                              <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full shrink-0 ${
                                svc.status === "Active"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : svc.status === "Coming Soon"
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-[#f4f8fa] text-[#647d89]"
                              }`}>
                                {svc.status}
                              </span>
                            )}
                            <div className="flex gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => { setEditSvc(svc); setView("svc-form"); }}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#d9e5ec] bg-white text-xs font-semibold hover:bg-[#f4f8fa] cursor-pointer"
                              >
                                <Pencil size={13} /> Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmItem({ type: "svc", item: svc })}
                                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Delete confirmation modal */}
      {confirmItem && (
        <div className="fixed inset-0 z-50 bg-black/45 grid place-items-center p-4">
          <div className={`${cardCls} max-w-sm w-full p-5`}>
            <div className="flex items-center gap-2.5 text-red-600 mb-2">
              <AlertTriangle size={20} />
              <h4 className="font-bold text-base">
                Delete {confirmItem.type === "cat" ? "Category" : "Service"}?
              </h4>
            </div>
            <p className="text-sm text-[#647d89] mb-4">
              Kya aap pakka{" "}
              <b>"{confirmItem.type === "cat" ? confirmItem.item.name : confirmItem.item.name}"</b> ko delete karna chahte hain?
              {confirmItem.type === "cat" && linkedServiceCount > 0 && (
                <span className="block mt-1 text-amber-600 text-xs">
                  Delete blocked: is category se {linkedServiceCount} service{linkedServiceCount === 1 ? "" : "s"} linked hain. Pehle unhein doosri category mein move karein.
                </span>
              )}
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
                disabled={linkedServiceCount > 0}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {msg && (
        <div className="fixed right-5 bottom-5 bg-[#214252] text-white px-4 py-2.5 rounded-xl z-40 shadow-lg font-medium text-sm">
          {msg}
        </div>
      )}
    </div>
  );
}
