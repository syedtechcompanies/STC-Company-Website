import { useCallback, useEffect, useRef, useState } from "react";
import { addDoc, collection, deleteDoc, doc, getDocs, query, serverTimestamp, setDoc, where } from "firebase/firestore";
import { ArrowLeft, ChevronDown, ChevronRight, Download, Layers, Pencil, Plus, Save, Trash2, Wrench } from "lucide-react";
import { db } from "../firebase";
import { FieldRow } from "../Field";
import { ConfirmDialog, ErrorCard, LoadingCard, Toast, btnDangerSmall, btnGhost, btnPrimary, btnSmall, cardCls, iconBtn, muted, useFlash } from "../ui";
import { confirmLeave, isUploading, useDirtyGuard } from "../guard";
import { logActivity } from "../activity";
import { cleanValue, friendlyError, normalizeOrder, slugify, sortRows, thumbUrl, validateFields } from "../lib/utils";
import { LEGACY_COLLECTIONS } from "../legacyContent";
import { getCachedCollection, setCachedCollection } from "../lib/cache";
import { useSingleDoc } from "../useSingleDoc";
import ServiceCategoryIcon from "../../../src/components/common/ServiceCategoryIcon.jsx";

// ─── Field helpers ────────────────────────────────────────────────────────────
const T = (key, label, o = {}) => ({ key, label, type: "text", ...o });
const area = (k, l, o = {}) => T(k, l, { type: "textarea", ...o });
const img = (k, l, o = {}) => T(k, l, { type: "image", ...o });
const rpt = (k, l, fields) => ({ key: k, label: l, type: "repeater", fields });
const sel = (k, l, options) => T(k, l, { type: "select", options });
const order = T("order", "Display Order (1 = first)", { type: "number" });

const CATEGORY_FIELDS = [
  T("name", "Category Name", { placeholder: "e.g. Web Development", required: true, maxLength: 120 }),
  T("slug", "Slug (khali chhodo to name se ban jata hai)", { placeholder: "e.g. web-development", slug: true, maxLength: 60 }),
  area("description", "Short Description", { maxLength: 500 }),
  img("coverImage", "Carousel Background Image (wide landscape image)"),
  sel("iconName", "Category Icon", [
    { value: "Code2", label: "Code — Web Development" },
    { value: "Smartphone", label: "Phone — Mobile Apps" },
    { value: "Palette", label: "Palette — Design & Branding" },
    { value: "ShoppingCart", label: "Shopping cart — E-commerce" },
    { value: "Monitor", label: "Monitor — Software" },
    { value: "Layers", label: "Layers — Product / Platform" },
    { value: "Sparkles", label: "Sparkles — Creative" },
    { value: "Globe", label: "Globe — Digital / Web" },
    { value: "Database", label: "Database — Data" },
    { value: "Megaphone", label: "Megaphone — Marketing" },
    { value: "Brush", label: "Brush — Creative Design" },
    { value: "PenTool", label: "Pen tool — Design" },
    { value: "Blocks", label: "Blocks — Systems" },
  ]),
  T("iconEmoji", "Icon Emoji (optional)", { placeholder: "e.g. 💻", maxLength: 8 }),
  order,
];

// Category is chosen with the chips above the form, so it is not part of this list.
const SERVICE_FIELDS = [
  T("name", "Service Name", { placeholder: "e.g. E-Commerce Development", required: true, maxLength: 120 }),
  area("shortDescription", "Short Description", { maxLength: 300 }),
  rpt("features", "Checklist Feature", [T("title", "Feature Title", { maxLength: 120 }), area("description", "Description (optional)", { maxLength: 500 })]),
  T("tags", "Technology / Service Tags", { type: "tags", placeholder: "HTML, CSS, React" }),
  img("image", "Main Service Image (transparent PNG/WebP recommended)", { fit: "contain" }),
  area("fullDescription", "Full Description", { maxLength: 5000 }),
  T("link", "Learn More URL (optional)", { placeholder: "https://...", url: "link", maxLength: 500 }),
  T("price", "Starting Price (optional)", { placeholder: "e.g. From $500", maxLength: 60 }),
  sel("status", "Status", ["Active", "Coming Soon", "Archived"]),
  order,
];

const PAGE_FIELDS = [
  T("pageTitle", "Services Page Title", { maxLength: 120 }),
  area("pageSubtitle", "Services Page Intro", { maxLength: 500 }),
  T("galleryTitle", "Featured Services Heading", { maxLength: 120 }),
  area("gallerySubtitle", "Featured Services Intro", { maxLength: 500 }),
  T("folderTitle", "Service Details Heading", { maxLength: 120 }),
  T("contactLabel", "Contact Button Label", { maxLength: 40 }),
  T("ctaTitle", "Bottom CTA Title", { maxLength: 120 }),
  area("ctaSubtitle", "Bottom CTA Text", { maxLength: 500 }),
];
const PAGE_META = { title: "Services page layout", to: "/services" };
const imageUrl = (value) => typeof value === "string" ? value.trim() : value?.secure_url || value?.url || "";

// ─── One form for both entities ───────────────────────────────────────────────
function EntityForm({ heading, hint, fields, initial, onSave, onCancel, saving, top }) {
  const [form, setForm] = useState(initial || {});
  const baseline = useRef(JSON.stringify(initial || {}));
  const dirty = JSON.stringify(form) !== baseline.current;
  useDirtyGuard(dirty);

  const cancel = () => {
    if (confirmLeave()) onCancel();
  };

  return (
    <form
      className={`${cardCls} p-5`}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        onSave(form);
      }}
    >
      <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-[#d9e5ec] flex-wrap">
        <div className="flex items-center gap-3">
          <button type="button" onClick={cancel} className={iconBtn} aria-label="Wapas list par">
            <ArrowLeft size={16} />
          </button>
          <div>
            <h2 className="text-base font-bold">{heading}</h2>
            <span className={`text-xs ${muted}`}>
              {hint}
              {dirty && <b className="ml-2 text-amber-800">• Unsaved changes</b>}
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={cancel} className={btnGhost}>
            Cancel
          </button>
          <button type="submit" disabled={saving} className={btnPrimary}>
            <Save size={15} /> {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>

      {top?.(form, (k, v) => setForm((p) => ({ ...p, [k]: v })))}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {fields.map((f) => (
          <FieldRow key={f.key} f={f} value={form[f.key]} onChange={(v) => setForm((p) => ({ ...p, [f.key]: v }))} />
        ))}
      </div>
    </form>
  );
}

const statusCls = (s) =>
  s === "Active" ? "bg-emerald-100 text-emerald-800" : s === "Coming Soon" ? "bg-amber-100 text-amber-800" : "bg-[#f4f8fa] text-[#4f6977]";

// ─── Main component ───────────────────────────────────────────────────────────
export default function ServicesAdmin() {
  const [pageMsg, pageFlash] = useFlash();
  const page = useSingleDoc("servicePage", PAGE_META, pageFlash);
  const [categories, setCategories] = useState(() => getCachedCollection("serviceCategories") || []);
  const [services, setServices] = useState(() => getCachedCollection("services") || []);
  const [loading, setLoading] = useState(() => getCachedCollection("serviceCategories") === undefined || getCachedCollection("services") === undefined);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [msg, flash] = useFlash();
  const [view, setView] = useState("list"); // "list" | "cat-form" | "svc-form"
  const [editCat, setEditCat] = useState(null);
  const [editSvc, setEditSvc] = useState(null);
  const [expandedCat, setExpandedCat] = useState({});
  const [confirmItem, setConfirmItem] = useState(null); // { type: "cat"|"svc", item }
  const [blockedCount, setBlockedCount] = useState(0);
  const [importingLegacy, setImportingLegacy] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [selectedEntry, setSelectedEntry] = useState({ type: "category", id: "" });
  const [sectionTab, setSectionTab] = useState("categories");

  // No orderBy(): Firestore silently drops documents that have no "order" field from such queries.
  const load = useCallback(async ({ silent = false } = {}) => {
    if (!db) {
      setLoadError("Firebase connect nahi hai; data load nahi ho sakta.");
      setLoading(false);
      return;
    }
    if (!silent && (getCachedCollection("serviceCategories") === undefined || getCachedCollection("services") === undefined)) setLoading(true);
    setLoadError("");
    try {
      const [catSnap, svcSnap] = await Promise.all([
        getDocs(collection(db, "serviceCategories")),
        getDocs(collection(db, "services")),
      ]);
      const nextCategories = catSnap.docs.map((d) => ({ id: d.id, ...d.data() })).sort(sortRows);
      const nextServices = svcSnap.docs.map((d) => ({ id: d.id, ...d.data() })).sort(sortRows);

      // Move the currently displayed carousel images into the new editable category field.
      const carouselImagesToImport = nextCategories.flatMap((category) => {
        if (imageUrl(category.coverImage)) return [];
        const firstService = nextServices.find((service) => service.categoryId === category.id && service.status !== "Archived");
        const image = imageUrl(firstService?.image) || imageUrl(category.icon);
        return image ? [{ category, image }] : [];
      });
      let importedIds = new Set();
      let importFailures = 0;
      if (carouselImagesToImport.length) {
        const writes = await Promise.allSettled(carouselImagesToImport.map(({ category, image }) =>
          setDoc(doc(db, "serviceCategories", category.id), { coverImage: image, updatedAt: serverTimestamp() }, { merge: true }),
        ));
        importedIds = new Set(carouselImagesToImport.filter((_, index) => writes[index].status === "fulfilled").map(({ category }) => category.id));
        importFailures = writes.length - importedIds.size;
      }
      const categoriesWithCarouselImages = nextCategories.map((category) => {
        const imported = carouselImagesToImport.find((entry) => entry.category.id === category.id);
        return imported && importedIds.has(category.id) ? { ...category, coverImage: imported.image } : category;
      });
      if (importedIds.size) flash(`${importedIds.size} existing carousel image${importedIds.size === 1 ? "" : "s"} category mein import ho gayi.`);
      else if (importFailures) flash("Kuch carousel images import nahi ho saki. Firebase permissions check karein.", "error");

      setCachedCollection("serviceCategories", categoriesWithCarouselImages);
      setCachedCollection("services", nextServices);
      setCategories(categoriesWithCarouselImages);
      setServices(nextServices);
    } catch (e) {
      setLoadError(friendlyError(e));
    } finally {
      setLoading(false);
    }
  }, [flash]);

  useEffect(() => {
    load();
  }, [load]);

  const closeForm = () => {
    setView("list");
    setEditCat(null);
    setEditSvc(null);
  };

  const guardWrite = () => {
    if (!db) {
      flash("Preview mode: save karne ke liye .env mein Firebase keys dalein", "error");
      return false;
    }
    if (isUploading()) {
      flash("Upload chal raha hai. Khatam hone ka intezar karein.", "error");
      return false;
    }
    return true;
  };

  const saveCategory = async (form) => {
    if (saving || !guardWrite()) return;
    // eslint-disable-next-line no-unused-vars
    const { id, createdAt, updatedAt, ...rest } = form;
    const data = cleanValue(rest);
    data.order = normalizeOrder(data.order);
    if (!data.slug && data.name) data.slug = slugify(data.name);
    const problem = validateFields(CATEGORY_FIELDS, data);
    if (problem) return flash(problem, "error");
    if (data.slug && categories.some((c) => c.id !== id && c.slug === data.slug)) {
      return flash("Ye slug kisi aur category ka hai. Doosra slug likhein.", "error");
    }
    setSaving(true);
    try {
      let savedId = id;
      if (id) await setDoc(doc(db, "serviceCategories", id), { ...data, updatedAt: serverTimestamp() }, { merge: true });
      else savedId = (await addDoc(collection(db, "serviceCategories"), { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })).id;
      logActivity({ action: id ? "updated" : "created", col: "serviceCategories", id: savedId, title: data.name, to: "/services" });
      closeForm();
      flash("Category save ho gayi ✓");
      await load({ silent: true });
    } catch (e) {
      flash(`Error: ${friendlyError(e)}`, "error");
    } finally {
      setSaving(false);
    }
  };

  const saveService = async (form) => {
    if (saving || !guardWrite()) return;
    // eslint-disable-next-line no-unused-vars
    const { id, createdAt, updatedAt, ...rest } = form;
    const data = cleanValue(rest);
    data.order = normalizeOrder(data.order);
    if (!data.categoryId || !categories.some((c) => c.id === data.categoryId)) {
      return flash("Category chuno. Bina category ki service website par kahin nahi dikhegi.", "error");
    }
    const problem = validateFields(SERVICE_FIELDS, data);
    if (problem) return flash(problem, "error");
    setSaving(true);
    try {
      let savedId = id;
      if (id) await setDoc(doc(db, "services", id), { ...data, updatedAt: serverTimestamp() }, { merge: true });
      else savedId = (await addDoc(collection(db, "services"), { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })).id;
      logActivity({ action: id ? "updated" : "created", col: "services", id: savedId, title: data.name, to: "/services" });
      setExpandedCat((p) => ({ ...p, [data.categoryId]: true }));
      closeForm();
      flash("Service save ho gayi ✓");
      await load({ silent: true });
    } catch (e) {
      flash(`Error: ${friendlyError(e)}`, "error");
    } finally {
      setSaving(false);
    }
  };

  const askDelete = (type, item) => {
    setBlockedCount(0);
    setConfirmItem({ type, item });
  };

  const importLegacyServices = async () => {
    if (importingLegacy || !window.confirm("Purani website ke service categories aur services import karein? Existing records overwrite nahi honge.")) return;
    setImportingLegacy(true);
    try {
      for (const name of ["serviceCategories", "services"]) {
        const rows = LEGACY_COLLECTIONS[name] || [];
        const snapshot = await getDocs(collection(db, name));
        const existing = new Set(snapshot.docs.map((row) => row.id));
        await Promise.all(rows.filter((row) => !existing.has(row.id)).map(({ id, ...data }) => setDoc(doc(db, name, id), {
          ...data,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })));
      }
      flash("Purani services import ho gayi.");
      await load({ silent: true });
    } catch (e) {
      flash(`Import error: ${friendlyError(e)}`, "error");
    } finally {
      setImportingLegacy(false);
    }
  };

  const confirmDelete = async () => {
    if (!confirmItem || deleting) return;
    if (!db) {
      setConfirmItem(null);
      return flash("Preview mode: delete karne ke liye .env mein Firebase keys dalein", "error");
    }
    const { type, item } = confirmItem;
    setDeleting(true);
    try {
      if (type === "cat") {
        // Ask the server, not the cached list: another tab may have added a service meanwhile.
        const linked = await getDocs(query(collection(db, "services"), where("categoryId", "==", item.id)));
        if (!linked.empty) {
          setBlockedCount(linked.size);
          setServices((current) => {
            const known = new Set(current.map((s) => s.id));
            return [...current, ...linked.docs.filter((s) => !known.has(s.id)).map((s) => ({ id: s.id, ...s.data() }))];
          });
          return;
        }
      }
      await deleteDoc(doc(db, type === "cat" ? "serviceCategories" : "services", item.id));
      if (type === "cat") setCategories((c) => c.filter((x) => x.id !== item.id));
      else setServices((s) => s.filter((x) => x.id !== item.id));
      logActivity({ action: "deleted", col: type === "cat" ? "serviceCategories" : "services", id: item.id, title: item.name });
      setConfirmItem(null);
      flash("Delete ho gaya ✓");
    } catch (e) {
      flash(`Error: ${friendlyError(e)}`, "error");
    } finally {
      setDeleting(false);
    }
  };

  const toggleCat = (id) => setExpandedCat((p) => ({ ...p, [id]: !p[id] }));
  const selectedCategory = categories.find((category) => category.id === selectedCategoryId) || categories[0];
  const selectedServices = services.filter((service) => service.categoryId === selectedCategory?.id);
  const selectedService = selectedServices.find((service) => service.id === selectedServiceId);

  if (loading) return <LoadingCard />;

  if (false && view === "cat-form") {
    return (
      <>
        <EntityForm
          key={editCat?.id || "new-cat"}
          heading={editCat?.id ? "Edit Category" : "New Category"}
          hint="serviceCategories collection"
          fields={CATEGORY_FIELDS}
          initial={editCat}
          onSave={saveCategory}
          onCancel={closeForm}
          saving={saving}
        />
        <Toast msg={msg} />
      </>
    );
  }

  if (false && view === "svc-form") {
    return (
      <>
        <EntityForm
          key={editSvc?.id || "new-svc"}
          heading={editSvc?.id ? "Edit Service" : "New Service"}
          hint="services collection"
          fields={SERVICE_FIELDS}
          initial={editSvc}
          onSave={saveService}
          onCancel={closeForm}
          saving={saving}
          top={(form, set) => (
            <fieldset className="mb-5">
              <legend className="block font-semibold mb-1.5 text-xs">
                Category <span aria-hidden="true" className="text-red-700">*</span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={form.categoryId === c.id}
                    onClick={() => set("categoryId", c.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      form.categoryId === c.id ? "bg-[#2d5a6f] text-white" : `bg-[#f4f8fa] ${muted} border border-[#d9e5ec] hover:bg-[#e3eff5]`
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
        />
        <Toast msg={msg} />
      </>
    );
  }

  const linkedLocal = confirmItem?.type === "cat" ? services.filter((s) => s.categoryId === confirmItem.item.id).length : 0;
  const linkedCount = Math.max(blockedCount, linkedLocal);
  const blocked = confirmItem?.type === "cat" && linkedCount > 0;

  return (
    <div className="flex flex-col gap-4">
      <div className={`${cardCls} flex flex-wrap items-center justify-between gap-3 px-5 py-3.5`}>
        <div><h2 className="text-base font-bold">Services</h2><p className={`text-xs ${muted}`}>Categories aur unki services manage karein</p></div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={importLegacyServices} disabled={importingLegacy} className={btnGhost}><Download size={15}/>{importingLegacy ? "Import ho raha hai…" : "Import existing"}</button>
          <button type="button" onClick={() => { setSectionTab("categories"); setEditCat(null); setView("cat-form"); }} className={sectionTab === "categories" ? btnPrimary : btnGhost}><Plus size={15}/> Add Category</button>
          <button type="button" disabled={!categories.length} onClick={() => { setSectionTab("services"); setEditSvc({ categoryId: categories[0]?.id }); setView("svc-form"); }} className={btnPrimary}><Plus size={15}/> Add Service</button>
        </div>
      </div>
      {loadError ? <ErrorCard message={loadError} onRetry={() => load()} /> : (
        <div className="flex flex-col gap-4 lg:flex-row">
          <nav aria-label="Services sections" className={`${cardCls} flex shrink-0 flex-row gap-2 overflow-x-auto p-2 lg:w-64 lg:flex-col lg:overflow-visible`}>
            <button type="button" onClick={() => { setSectionTab("categories"); setView("list"); setEditCat(null); setEditSvc(null); }} aria-pressed={sectionTab === "categories"} className={`flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-3 text-left text-sm font-semibold lg:w-full ${sectionTab === "categories" ? "bg-[#2d5a6f] text-white" : `${muted} hover:bg-[#f4f8fa]`}`}><Layers size={17}/> Categories <span className="ml-auto rounded-full bg-black/5 px-2 py-0.5 text-xs">{categories.length}</span></button>
            <button type="button" onClick={() => { setSectionTab("services"); setView("list"); setEditCat(null); setEditSvc(null); }} aria-pressed={sectionTab === "services"} className={`flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-3 text-left text-sm font-semibold lg:w-full ${sectionTab === "services" ? "bg-[#2d5a6f] text-white" : `${muted} hover:bg-[#f4f8fa]`}`}><Wrench size={17}/> Services <span className="ml-auto rounded-full bg-black/5 px-2 py-0.5 text-xs">{services.length}</span></button>
          </nav>
          <div className={`${cardCls} min-w-0 flex-1 p-5`}>
            {view === "cat-form" ? <EntityForm key={editCat?.id || "new-cat"} heading={editCat?.id ? "Edit Category" : "New Category"} hint="Website service category details" fields={CATEGORY_FIELDS} initial={editCat} onSave={saveCategory} onCancel={closeForm} saving={saving} />
              : view === "svc-form" ? <EntityForm key={editSvc?.id || `new-svc-${editSvc?.categoryId || ""}`} heading={editSvc?.id ? "Edit Service" : "New Service"} hint="Choose a category and add website service details" fields={SERVICE_FIELDS} initial={editSvc} onSave={saveService} onCancel={closeForm} saving={saving} top={(form, set) => <fieldset className="mb-5"><legend className="mb-2 block text-xs font-semibold">Category <span className="text-red-700">*</span></legend><div className="flex flex-wrap gap-2">{categories.map((c) => <button key={c.id} type="button" aria-pressed={form.categoryId === c.id} onClick={() => set("categoryId", c.id)} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${form.categoryId === c.id ? "border-[#2d5a6f] bg-[#2d5a6f] text-white" : "border-[#d9e5ec] bg-white text-[#4f6977]"}`}>{c.name}</button>)}</div></fieldset>} />
              : <>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#d9e5ec] pb-4">
                  <div><h3 className="text-base font-bold">{sectionTab === "categories" ? "Categories" : "Services"}</h3><p className={`mt-0.5 text-xs ${muted}`}>{sectionTab === "categories" ? `${categories.length} categories on your services page` : `${services.length} services across ${categories.length} categories`}</p></div>
                  <button type="button" disabled={sectionTab === "services" && categories.length === 0} onClick={() => { if (sectionTab === "categories") { setEditCat(null); setView("cat-form"); } else { setEditSvc({ categoryId: categories[0]?.id }); setView("svc-form"); } }} className={btnPrimary}><Plus size={15}/> Add {sectionTab === "categories" ? "Category" : "Service"}</button>
                </div>
                {sectionTab === "categories" ? categories.length ? <ul className="flex flex-col gap-3">{categories.map((cat) => <li key={cat.id} className="flex items-center gap-3 rounded-2xl border border-[#d9e5ec] p-3 sm:p-4">
                  <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-[#eaf1fb] text-[#3566b5]">{cat.iconEmoji && !cat.iconName ? <span className="text-xl">{cat.iconEmoji}</span> : <ServiceCategoryIcon category={cat} className="h-6 w-6" />}</div>
                  <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><strong className="text-sm font-bold">{cat.name || "(unnamed)"}</strong><span className="rounded-full bg-[#e3eff5] px-2.5 py-0.5 text-[11px] font-semibold text-[#2d5a6f]">{services.filter((svc) => svc.categoryId === cat.id).length} services</span></div>{cat.description && <p className={`mt-1 truncate text-xs ${muted}`}>{cat.description}</p>}{cat.slug && <p className={`mt-1 text-[11px] ${muted}`}>/{cat.slug}</p>}</div>
                  <div className="flex shrink-0 items-center gap-1.5"><button type="button" className={btnSmall} onClick={() => { setEditCat(cat); setView("cat-form"); }}><Pencil size={13}/> Edit</button><button type="button" className={btnDangerSmall} onClick={() => askDelete("cat", cat)} aria-label={`Delete ${cat.name}`}><Trash2 size={13}/></button></div>
                </li>)}</ul> : <div className="flex min-h-64 flex-col items-center justify-center text-center"><Layers size={35} className="text-[#2d5a6f]"/><h4 className="mt-3 font-bold">No categories yet</h4><p className={`mt-1 text-sm ${muted}`}>Add a category to organize website services.</p></div>
                  : services.length ? <div className="flex flex-col gap-5">{categories.map((cat) => { const rows = services.filter((svc) => svc.categoryId === cat.id); if (!rows.length) return null; return <section key={cat.id} aria-label={cat.name}><h4 className="mb-2 text-sm font-bold text-[#2d5a6f]">{cat.name}</h4><ul className="flex flex-col gap-3">{rows.map((svc) => <li key={svc.id} className="flex items-center gap-3 rounded-2xl border border-[#d9e5ec] p-3 sm:p-4">
                    {svc.image ? <img src={svc.image} alt="" className="h-14 w-14 shrink-0 rounded-xl object-contain bg-white p-1.5"/> : <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-[#e3eff5] text-[#2d5a6f]"><Wrench size={20}/></div>}
                    <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><strong className="text-sm font-bold">{svc.name || "(unnamed)"}</strong>{svc.status && <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusCls(svc.status)}`}>{svc.status}</span>}</div>{svc.shortDescription && <p className={`mt-1 truncate text-xs ${muted}`}>{svc.shortDescription}</p>}{svc.order != null && <p className={`mt-1 text-[11px] ${muted}`}>Order #{svc.order}</p>}</div>
                    <div className="flex shrink-0 items-center gap-1.5"><button type="button" className={btnSmall} onClick={() => { setEditSvc(svc); setView("svc-form"); }}><Pencil size={13}/> Edit</button><button type="button" className={btnDangerSmall} onClick={() => askDelete("svc", svc)} aria-label={`Delete ${svc.name}`}><Trash2 size={13}/></button></div>
                  </li>)}</ul></section>; })}</div> : <div className="flex min-h-64 flex-col items-center justify-center text-center"><Wrench size={35} className="text-[#2d5a6f]"/><h4 className="mt-3 font-bold">No services yet</h4><p className={`mt-1 text-sm ${muted}`}>Add a service and assign it to a category.</p></div>}
              </>}
          </div>
        </div>
      )}
      {confirmItem && <ConfirmDialog title={blocked ? "Category delete nahi ho sakti" : `Delete ${confirmItem.type === "cat" ? "Category" : "Service"}?`} cancelLabel={blocked ? "Theek hai" : "Cancel"} hideConfirm={blocked} busy={deleting} onConfirm={confirmDelete} onCancel={() => setConfirmItem(null)}>{blocked ? <><b>"{confirmItem.item.name}"</b> se {linkedCount} service{linkedCount === 1 ? "" : "s"} linked hain. Pehle unhein move ya delete karein.</> : <>Kya aap <b>"{confirmItem.item.name}"</b> delete karna chahte hain?</>}</ConfirmDialog>}
      <Toast msg={msg}/>
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      <div className={`${cardCls} flex items-center justify-between gap-4 px-5 py-3.5 flex-wrap`}>
        <div>
          <h2 className="text-base font-bold">Services</h2>
          <p className={`text-xs ${muted}`}>
            Two-level: <code className="bg-[#f4f8fa] px-1.5 py-0.5 rounded text-[11px]">serviceCategories</code> →{" "}
            <code className="bg-[#f4f8fa] px-1.5 py-0.5 rounded text-[11px]">services</code>
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={importLegacyServices}
            disabled={importingLegacy}
            className={`${btnGhost} mb-2`}
          >
            <Download size={15} /> {importingLegacy ? "Import ho raha hai…" : "Import current website services"}
          </button>
          <button
            type="button"
            onClick={() => {
              setEditCat(null);
              setView("cat-form");
            }}
            className={btnGhost}
          >
            <Plus size={15} /> Category
          </button>
          <button
            type="button"
            disabled={categories.length === 0}
            title={categories.length === 0 ? "Pehle ek category banayein" : undefined}
            onClick={() => {
              setEditSvc(null);
              setView("svc-form");
            }}
            className={btnPrimary}
          >
            <Plus size={15} /> Service
          </button>
        </div>
      </div>

      {loadError ? (
        <ErrorCard message={loadError} onRetry={() => load()} />
      ) : categories.length === 0 ? (
        <div className={`${cardCls} text-center py-14 px-5`}>
          <div className="w-14 h-14 rounded-2xl bg-[#e3eff5] text-[#2d5a6f] grid place-items-center mx-auto mb-3">
            <Layers size={28} />
          </div>
          <h3 className="text-base font-bold mb-1">Koi category nahi mili</h3>
          <p className={`text-sm ${muted} mb-4`}>Pehle ek category banayein, phir services add karein.</p>
          <button
            type="button"
            onClick={() => {
              setEditCat(null);
              setView("cat-form");
            }}
            className={btnPrimary}
          >
            <Plus size={16} /> Add Category
          </button>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {categories.map((cat) => {
            const catServices = services.filter((s) => s.categoryId === cat.id);
            const expanded = !!expandedCat[cat.id];
            return (
              <li key={cat.id} className={cardCls}>
                <div className="flex items-center gap-3 px-4 py-3.5 flex-wrap sm:flex-nowrap">
                  <button
                    type="button"
                    onClick={() => toggleCat(cat.id)}
                    aria-expanded={expanded}
                    aria-label={`${cat.name || "Category"} ki services ${expanded ? "chhupao" : "dikhao"}`}
                    className="shrink-0 p-1.5 rounded-lg hover:bg-[#f4f8fa] cursor-pointer"
                  >
                    {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  </button>

                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    {cat.iconEmoji && <span className="text-xl">{cat.iconEmoji}</span>}
                    <div className="min-w-0">
                      <strong className="text-sm font-bold">{cat.name || "(unnamed)"}</strong>
                      {cat.description && <p className={`text-xs ${muted} truncate mt-0.5`}>{cat.description}</p>}
                    </div>
                    <span className="ml-2 text-[11.5px] font-semibold px-2.5 py-0.5 rounded-full bg-[#e3eff5] text-[#2d5a6f] shrink-0">
                      {catServices.length} service{catServices.length !== 1 ? "s" : ""}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditSvc({ categoryId: cat.id });
                        setView("svc-form");
                      }}
                      className={btnSmall}
                    >
                      <Plus size={13} /> Service
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditCat(cat);
                        setView("cat-form");
                      }}
                      className={btnSmall}
                    >
                      <Pencil size={13} /> Edit
                    </button>
                    <button type="button" onClick={() => askDelete("cat", cat)} className={btnDangerSmall} aria-label={`${cat.name || "Category"} delete karein`} title="Delete">
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                {expanded && (
                  <div className="border-t border-[#d9e5ec]">
                    {catServices.length === 0 ? (
                      <p className={`text-sm ${muted} px-4 sm:px-10 py-4`}>Is category mein koi service nahi. Upar "+ Service" click karein.</p>
                    ) : (
                      <ul className="flex flex-col divide-y divide-[#d9e5ec]">
                        {catServices.map((svc) => (
                          <li key={svc.id} className="flex items-center gap-3 px-4 sm:px-10 py-3 flex-wrap sm:flex-nowrap">
                            {svc.image ? (
                              <img src={thumbUrl(svc.image, 96)} alt="" loading="lazy" decoding="async" className="w-12 h-12 rounded-lg object-cover shrink-0 bg-[#e3eff5]" />
                            ) : (
                              <div className="w-12 h-12 rounded-lg bg-[#e3eff5] text-[#2d5a6f] grid place-items-center shrink-0">
                                <Wrench size={18} />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <strong className="text-sm font-semibold">{svc.name || "(unnamed)"}</strong>
                              {svc.shortDescription && <p className={`text-xs ${muted} truncate mt-0.5`}>{svc.shortDescription}</p>}
                            </div>
                            {svc.status && <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full shrink-0 ${statusCls(svc.status)}`}>{svc.status}</span>}
                            <div className="flex gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditSvc(svc);
                                  setView("svc-form");
                                }}
                                className={btnSmall}
                              >
                                <Pencil size={13} /> Edit
                              </button>
                              <button type="button" onClick={() => askDelete("svc", svc)} className={btnDangerSmall} aria-label={`${svc.name || "Service"} delete karein`} title="Delete">
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {confirmItem && (
        <ConfirmDialog
          title={blocked ? "Category delete nahi ho sakti" : `Delete ${confirmItem.type === "cat" ? "Category" : "Service"}?`}
          cancelLabel={blocked ? "Theek hai" : "Cancel"}
          hideConfirm={blocked}
          busy={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setConfirmItem(null)}
        >
          {blocked ? (
            <>
              <b>"{confirmItem.item.name}"</b> se {linkedCount} service{linkedCount === 1 ? "" : "s"} linked hain. Pehle unhein doosri category mein move karein ya delete karein.
            </>
          ) : (
            <>
              Kya aap pakka <b>"{confirmItem.item.name}"</b> ko delete karna chahte hain? Ye wapas nahi aayega.
            </>
          )}
        </ConfirmDialog>
      )}

      <Toast msg={msg} />
    </div>
  );
}
