import { useCallback, useState } from "react";
import { Save } from "lucide-react";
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
          <button
            type="button"
            onClick={() => save(editorData)}
            disabled={saving || !dirty}
            className={`${btnPrimary} ml-auto disabled:opacity-50`}
          >
            <Save size={16} /> {saving ? "Saving…" : dirty ? "Save" : "Saved ✓"}
          </button>
        </div>

        {isEmpty && starter ? (
          <button type="button" onClick={() => save(editorData)} disabled={saving} className={btnPrimary}>
            Website ka content lao
          </button>
        ) : (
          <>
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
            <div className="sticky bottom-3 mt-6 flex items-center gap-3 rounded-2xl border border-[#d9e5ec] bg-white/95 px-4 py-3 shadow-lg backdrop-blur">
              <span className={`text-sm font-bold ${dirty ? "text-amber-800" : "text-emerald-700"}`}>
                {saving ? "Saving…" : dirty ? "Unsaved changes" : "Saved ✓"}
              </span>
              <button type="button" onClick={() => save(editorData)} disabled={saving || !dirty} className={`${btnPrimary} ml-auto px-8 py-3 text-base disabled:opacity-50`}>
                <Save size={17} /> Save
              </button>
            </div>
          </>
        )}
      </div>
      <Toast msg={msg} />
    </div>
  );
}
