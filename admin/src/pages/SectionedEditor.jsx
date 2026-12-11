import { useCallback, useRef, useState } from "react";
import { ChevronRight, Pencil, RefreshCw, Save, X } from "lucide-react";
import { FieldRow } from "../Field";
import { ErrorCard, LoadingCard, Toast, btnPrimary, cardCls, muted, useFlash } from "../ui";
import { useSingleDoc } from "../useSingleDoc";
import { validateFields } from "../lib/utils";
import { LEGACY_ABOUT, LEGACY_HOME } from "../legacyContent";

function addMissingDefaults(defaults, current) {
  if (Array.isArray(defaults)) return current === undefined || current === null ? defaults : current;
  if (defaults && typeof defaults === "object") {
    return Object.fromEntries(Object.keys({ ...defaults, ...(current || {}) }).map((key) => [
      key,
      key in defaults ? addMissingDefaults(defaults[key], current?.[key]) : current[key],
    ]));
  }
  return current === undefined || current === null ? defaults : current;
}

/** One Firestore document (col/main) edited as tabs of sections. Used by Home and About. */
export default function SectionedEditor({ col, heading, route, sections }) {
  const [msg, flash] = useFlash();
  const [activeTab, setActiveTab] = useState(sections[0].id);
  const [editingSection, setEditingSection] = useState(null);
  const sectionSnapshot = useRef(null);

  const validate = useCallback(
    (clean) => {
      for (const s of sections) {
        const err = validateFields(s.fields, clean[s.id] || {}, `${s.title} › `);
        if (err) return err;
      }
      return "";
    },
    [sections],
  );

  const { data, setData, loading, error, reload, save, savePartial, saving, dirty } = useSingleDoc(
    col,
    { title: heading, to: route, validate },
    flash,
  );

  const setSection = (sectionId, key, val) =>
    setData((prev) => ({ ...prev, [sectionId]: { ...(prev[sectionId] || {}), [key]: val } }));

  if (loading) return <LoadingCard />;
  if (error) return <ErrorCard message={error} onRetry={reload} />;

  const active = sections.find((s) => s.id === activeTab) || sections[0];
  const starter = col === "homeSections" ? LEGACY_HOME : col === "aboutSections" ? LEGACY_ABOUT : null;
  const editorData = starter ? addMissingDefaults(starter, data) : data;
  const sectionData = editorData[active.id] || {};
  const isEditing = editingSection === active.id;
  const saveAll = async () => {
    const saved = await save(editorData);
    if (saved) {
      sectionSnapshot.current = null;
      setEditingSection(null);
    }
  };
  const beginEdit = () => {
    sectionSnapshot.current = { id: active.id, exists: Object.prototype.hasOwnProperty.call(data, active.id), value: data[active.id] };
    setEditingSection(active.id);
  };
  const cancelEdit = () => {
    const snapshot = sectionSnapshot.current;
    if (snapshot?.id === active.id) {
      setData((current) => {
        const restored = { ...current };
        if (snapshot.exists) restored[active.id] = snapshot.value;
        else delete restored[active.id];
        return restored;
      });
    }
    sectionSnapshot.current = null;
    setEditingSection(null);
  };
  const saveCurrentSection = async () => {
    const saved = await saveActiveSection();
    if (saved) {
      sectionSnapshot.current = null;
      setEditingSection(null);
    }
  };
  const saveActiveSection = () => savePartial(
    { [active.id]: sectionData },
    (clean) => validateFields(active.fields, clean[active.id] || {}, `${active.title} › `),
  );
  const importMissing = () => {
    if (!starter) return;
    const fill = (defaults, current) => {
      if (Array.isArray(defaults)) return Array.isArray(current) && current.length ? current : defaults;
      if (defaults && typeof defaults === "object") {
        return Object.fromEntries(Object.keys({ ...defaults, ...(current || {}) }).map((key) => [
          key,
          key in defaults ? fill(defaults[key], current?.[key]) : current[key],
        ]));
      }
      return current == null || current === "" ? defaults : current;
    };
    const merged = fill(starter, data);
    save(merged);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className={`${cardCls} flex items-center justify-between gap-4 px-5 py-3.5 flex-wrap`}>
        <div>
          <h2 className="text-base font-bold">{heading}</h2>
          <p className={`text-xs ${muted}`}>
            Stored in <code className="bg-[#f4f8fa] px-1.5 py-0.5 rounded text-[11px]">{col}/main</code>
            {dirty && <b className="ml-2 text-amber-800">• Unsaved changes</b>}
          </p>
        </div>
        <div className="flex gap-2">
          {starter && <button type="button" onClick={importMissing} disabled={saving} className="inline-flex items-center gap-1.5 rounded-xl border border-[#d9e5ec] bg-white px-3 py-2 text-sm font-semibold hover:bg-[#f4f8fa] disabled:opacity-60">{Object.keys(data).length ? "Fill missing website content" : "Import current website content"}</button>}
          <button type="button" onClick={reload} disabled={saving} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#d9e5ec] bg-white text-sm font-semibold hover:bg-[#f4f8fa] disabled:opacity-60 cursor-pointer" title="Saved data dobara load karo">
            <RefreshCw size={15} /> Reload
          </button>
          <button type="button" onClick={saveAll} disabled={saving} className={btnPrimary}>
            <Save size={15} /> {saving ? "Saving…" : "Save All"}
          </button>
        </div>
      </div>

      <div className="flex gap-4 flex-col lg:flex-row">
        <div role="tablist" aria-label={`${heading} sections`} className={`${cardCls} p-2 flex flex-row lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible lg:w-52 shrink-0`}>
          {sections.map((s) => (
            <button
              key={s.id}
              id={`tab-${col}-${s.id}`}
              role="tab"
              type="button"
              aria-selected={active.id === s.id}
              aria-controls={`panel-${col}`}
              onClick={() => setActiveTab(s.id)}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold text-left whitespace-nowrap transition-colors cursor-pointer lg:w-full ${
                active.id === s.id ? "bg-[#2d5a6f] text-white" : `${muted} hover:bg-[#f4f8fa]`
              }`}
            >
              <ChevronRight size={14} aria-hidden="true" className={active.id === s.id ? "opacity-100" : "opacity-0"} />
              {s.title}
            </button>
          ))}
        </div>

        <div className="flex-1 min-w-0">
          <div id={`panel-${col}`} role="tabpanel" aria-labelledby={`tab-${col}-${active.id}`} className={`${cardCls} p-5`}>
            <div className="pb-4 mb-5 border-b border-[#d9e5ec]">
              <div className="flex flex-wrap items-start justify-start gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold">{active.title}</h3>
                    {isEditing ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">✎ Editing</span> : <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-900">✓ View mode</span>}
                  </div>
                  <p className={`text-xs ${muted} mt-0.5`}>{active.description}</p>
                </div>
                {!isEditing && <button type="button" onClick={beginEdit} className={`${btnPrimary} ml-auto`}><Pencil size={15} /> Edit {active.title}</button>}
                {isEditing && <button type="button" onClick={cancelEdit} disabled={saving} className="ml-auto inline-flex items-center gap-1.5 rounded-xl border border-[#d9e5ec] bg-white px-3 py-2 text-sm font-semibold hover:bg-[#f4f8fa] disabled:opacity-60"><X size={15} /> Cancel</button>}
                <button type="button" onClick={saveCurrentSection} disabled={!isEditing || saving} className={`${btnPrimary} disabled:opacity-50`}>
                  <Save size={15} /> {saving ? "Saving…" : `Save ${active.title}`}
                </button>
              </div>
              {(col === "homeSections" || col === "aboutSections") && active.id !== "seo" && (
                <label className="mt-4 inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#294b5b]">
                  <input
                    type="checkbox"
                    checked={sectionData.active !== false}
                    disabled={!isEditing || saving}
                    onChange={(event) => setSection(active.id, "active", event.target.checked)}
                    className="h-4 w-4 accent-[#2d5a6f]"
                  />
                  Active on website
                </label>
              )}
            </div>
            <fieldset disabled={!isEditing} aria-label={`${active.title} inputs`} className="grid grid-cols-1 gap-4 disabled:opacity-75 md:grid-cols-2">
              {active.fields.map((f) => (
                <FieldRow key={`${active.id}-${f.key}`} f={f} value={sectionData[f.key]} onChange={(v) => setSection(active.id, f.key, v)} />
              ))}
            </fieldset>
          </div>
        </div>
      </div>
      <Toast msg={msg} />
    </div>
  );
}
