import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Pencil, Save, Undo2 } from "lucide-react";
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

/** Home / About: sections left, one section open, type and Save. */
export default function SectionedEditor({ col, heading, route, sections }) {
  const [msg, flash] = useFlash();
  const [activeTab, setActiveTab] = useState(sections[0].id);
  const [editing, setEditing] = useState(false);
  const [snapshot, setSnapshot] = useState(null);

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

  const { data, setData, loading, error, reload, save, saving, dirty } = useSingleDoc(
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
  const isEmpty = Object.keys(data).length === 0;

  return (
    <div className="flex gap-4 flex-col lg:flex-row">
      <div role="tablist" aria-label={`${heading} sections`} className={`${cardCls} p-2 flex flex-row lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible lg:w-56 shrink-0 self-start w-full lg:w-56`}>
        <p className="px-3 pt-2 pb-1 text-lg font-bold">{heading}</p>
        {sections.map((s, i) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={active.id === s.id}
            onClick={() => setActiveTab(s.id)}
            className={`flex items-center gap-2 px-3 py-3 rounded-xl text-sm font-semibold text-left whitespace-nowrap transition-colors cursor-pointer lg:w-full ${
              active.id === s.id ? "bg-[#2d5a6f] text-white" : `${muted} hover:bg-[#f4f8fa]`
            }`}
          >
            <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${active.id === s.id ? "bg-white text-[#2d5a6f]" : "bg-[#e3eff5] text-[#2d5a6f]"}`}>{i + 1}</span>
            {s.title}
          </button>
        ))}
      </div>

      <div className={`${cardCls} flex-1 min-w-0 p-5 sm:p-6`}>
        <div className="flex flex-wrap items-center gap-3 pb-4 mb-5 border-b border-[#d9e5ec]">
          <h3 className="text-lg font-bold">{active.title}</h3>
          {dirty && <span className="text-xs font-bold text-amber-800">Unsaved</span>}
        </div>

        {isEmpty && starter ? (
          <button type="button" onClick={() => save(editorData)} disabled={saving} className={btnPrimary}>
            Load website content
          </button>
        ) : (
          <>
          <fieldset disabled={!editing} className="min-w-0">
            {active.id !== "seo" && (
              <label className="mb-5 flex cursor-pointer items-center gap-3 text-sm font-semibold text-[#294b5b]">
                <input
                  type="checkbox"
                  checked={sectionData.active !== false}
                  onChange={(event) => setSection(active.id, "active", event.target.checked)}
                  className="h-5 w-5 accent-[#2d5a6f]"
                />
                Show on website
              </label>
            )}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {active.fields.map((f) => (
                <FieldRow key={`${active.id}-${f.key}`} f={f} value={sectionData[f.key]} onChange={(v) => setSection(active.id, f.key, v)} />
              ))}
            </div>
          </fieldset>
            <div className="sticky bottom-3 mt-6 ml-auto flex w-fit items-center gap-3 rounded-full border border-[#d9e5ec] bg-white/95 px-3 py-2 shadow-lg backdrop-blur">
              {!editing ? (
                <button type="button" onClick={() => { setSnapshot(JSON.stringify(data)); setEditing(true); }} className={`${btnPrimary} px-6 py-2.5 text-sm`}>
                  <Pencil size={17} /> Edit
                </button>
              ) : (
                <>
                  <span className={`text-sm font-bold ${dirty ? "text-amber-800" : "text-emerald-700"}`}>
                    {saving ? "Saving…" : dirty ? "Unsaved changes" : "Saved ✓"}
                  </span>
                  <button type="button" onClick={() => { if (snapshot) setData(JSON.parse(snapshot)); setEditing(false); }} className="inline-flex items-center gap-2 rounded-full border border-[#d9e5ec] bg-white px-5 py-2.5 text-sm font-bold text-[#2d5a6f] shadow-sm transition hover:bg-[#e3eff5] active:scale-95 cursor-pointer">
                    <Undo2 size={17} /> Unsave
                  </button>
                  <button type="button" onClick={async () => { if (await save(editorData)) setEditing(false); }} disabled={saving} className={`${btnPrimary} px-6 py-2.5 text-sm disabled:opacity-50`}>
                    <Save size={17} /> {saving ? "Saving…" : "Save"}
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </div>
      <Toast msg={msg} />
    </div>
  );
}
