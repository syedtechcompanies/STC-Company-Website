import { useCallback, useState } from "react";
import { ChevronRight, RefreshCw, Save } from "lucide-react";
import { FieldRow } from "../Field";
import { ErrorCard, LoadingCard, Toast, btnPrimary, cardCls, muted, useFlash } from "../ui";
import { useSingleDoc } from "../useSingleDoc";
import { validateFields } from "../lib/utils";

/** One Firestore document (col/main) edited as tabs of sections. Used by Home and About. */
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
  const sectionData = data[active.id] || {};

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
          <button type="button" onClick={reload} disabled={saving} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#d9e5ec] bg-white text-sm font-semibold hover:bg-[#f4f8fa] disabled:opacity-60 cursor-pointer" title="Saved data dobara load karo">
            <RefreshCw size={15} /> Reload
          </button>
          <button type="button" onClick={save} disabled={saving} className={btnPrimary}>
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
              <h3 className="text-base font-bold">{active.title}</h3>
              <p className={`text-xs ${muted} mt-0.5`}>{active.description}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {active.fields.map((f) => (
                <FieldRow key={`${active.id}-${f.key}`} f={f} value={sectionData[f.key]} onChange={(v) => setSection(active.id, f.key, v)} />
              ))}
            </div>
          </div>
        </div>
      </div>
      <Toast msg={msg} />
    </div>
  );
}
