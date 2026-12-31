import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Pencil, Save, Undo2 } from "lucide-react";
import { FieldRow } from "../Field";
import { ErrorCard, LoadingCard, Toast, btnPrimary, cardCls, muted, useFlash } from "../ui";
import { useSingleDoc } from "../useSingleDoc";
import { validateFields } from "../lib/utils";
import { LEGACY_CONTACT } from "../legacyContent";

// ─── Field schema ─────────────────────────────────────────────────────────────
const T = (key, label, o = {}) => ({ key, label, type: "text", ...o });
const area = (k, l, o = {}) => T(k, l, { type: "textarea", ...o });
const img = (k, l) => T(k, l, { type: "image" });
const rpt = (k, l, fields) => ({ key: k, label: l, type: "repeater", fields });
const social = (k, l, ph) => T(k, l, { placeholder: ph, url: "http", maxLength: 300 });

const CONTACT_FIELDS = [
  T("email", "Email Address", { placeholder: "e.g. hello@stc.com", email: true, maxLength: 254 }),
  T("phone", "Phone Number", { placeholder: "e.g. +92 300 1234567", phone: true }),
  T("whatsapp", "WhatsApp Number", { placeholder: "e.g. +92 300 1234567", phone: true }),
  T("address", "Office Address", { placeholder: "e.g. 123 Main St, Lahore, Pakistan", maxLength: 300 }),
  T("mapEmbedUrl", "Google Map Link", { placeholder: "https://www.google.com/maps/embed?...", maps: true, maxLength: 1500 }),
  area("businessHours", "Business Hours", { placeholder: "e.g. Mon–Fri: 9am–6pm\nSat: 10am–2pm", maxLength: 500 }),

  social("facebook", "Facebook Link", "https://facebook.com/..."),
  social("instagram", "Instagram Link", "https://instagram.com/..."),
  social("linkedin", "LinkedIn Link", "https://linkedin.com/..."),
  social("twitter", "Twitter / X Link", "https://twitter.com/..."),
  social("youtube", "YouTube Link (optional)", "https://youtube.com/..."),
  social("github", "GitHub Link (optional)", "https://github.com/..."),

  T("heroTitle", "Page Title", { placeholder: "e.g. Get In Touch", maxLength: 120 }),
  area("heroSubtitle", "Page Sub-title", { maxLength: 500 }),
  img("heroImage", "Top Image (optional)"),

  T("formSubmitEmail", "Messages Email", { placeholder: "e.g. inbox@stc.com", email: true, maxLength: 254 }),
  T("formTitle", "Form Title", { placeholder: "e.g. Send Us a Message", maxLength: 120 }),
  area("formSuccessMessage", "Success Message", { maxLength: 300 }),
  T("faqTitle", "Heading", { maxLength: 120 }),
  area("faqSubtitle", "Intro", { maxLength: 500 }),
  T("faqCtaLabel", "Button Text", { maxLength: 40 }),

  rpt("faqs", "FAQ", [T("question", "Question", { maxLength: 200 }), area("answer", "Answer", { maxLength: 1500 })]),
];

const FIELD_GROUPS = [
  { id: "contact_info", title: "Info", keys: ["email", "phone", "whatsapp", "address", "mapEmbedUrl", "businessHours"] },
  { id: "social", title: "Social", keys: ["facebook", "instagram", "linkedin", "twitter", "youtube", "github"] },
  { id: "page_hero", title: "Top Section", keys: ["heroTitle", "heroSubtitle", "heroImage"] },
  { id: "form_config", title: "Form", keys: ["formSubmitEmail", "formTitle", "formSuccessMessage"] },
  { id: "faqs", title: "Questions", keys: ["faqTitle", "faqSubtitle", "faqCtaLabel", "faqs"] },
];

const fieldMap = Object.fromEntries(CONTACT_FIELDS.map((f) => [f.key, f]));
const validate = (clean) => validateFields(CONTACT_FIELDS, clean);
const META = { title: "Contact page content", to: "/contact", validate };

export default function ContactAdmin() {
  const [activeId, setActiveId] = useState(FIELD_GROUPS[0].id);
  const [editing, setEditing] = useState(false);
  const [snapshot, setSnapshot] = useState(null);
  const active = FIELD_GROUPS.find((g) => g.id === activeId) || FIELD_GROUPS[0];
  const [msg, flash] = useFlash();
  const { data, setData, loading, error, reload, save, saving, dirty } = useSingleDoc("contact", META, flash);

  if (loading) return <LoadingCard />;
  if (error) return <ErrorCard message={error} onRetry={reload} />;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-4 flex-col lg:flex-row">
        <div role="tablist" aria-label="Contact sections" className={`${cardCls} p-2 flex flex-row lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible lg:w-52 shrink-0`}>
          <p className="px-3 pt-2 pb-1 text-lg font-bold">Contact</p>
        {FIELD_GROUPS.map((group, i) => (
            <button
              key={group.id}
              type="button"
              role="tab"
              aria-selected={active.id === group.id}
              onClick={() => setActiveId(group.id)}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold text-left whitespace-nowrap transition-colors cursor-pointer lg:w-full ${
                active.id === group.id ? "bg-[#2d5a6f] text-white" : `${muted} hover:bg-[#f4f8fa]`
              }`}
            >
              <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${active.id === group.id ? "bg-white text-[#2d5a6f]" : "bg-[#e3eff5] text-[#2d5a6f]"}`}>{i + 1}</span>
              {group.title}
            </button>
          ))}
        </div>

        <section className={`${cardCls} flex-1 min-w-0 p-5 sm:p-6`} aria-label={active.title}>
          <div className="flex flex-wrap items-center gap-3 pb-4 mb-5 border-b border-[#d9e5ec]">
            <h3 className="text-lg font-bold">{active.title}</h3>
            {dirty && <span className="text-xs font-bold text-amber-800">Unsaved</span>}
            {Object.keys(data).length === 0 ? (
              <button type="button" onClick={() => save(LEGACY_CONTACT)} disabled={saving} className={`${btnPrimary} ml-auto`}>
                Load website content
              </button>
            ) : null}
          </div>
          <fieldset disabled={!editing} className="min-w-0">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {active.keys.map((key) => (
                <FieldRow key={key} f={fieldMap[key]} value={data[key]} onChange={(v) => setData((prev) => ({ ...prev, [key]: v }))} />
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
                <button type="button" onClick={async () => { if (await save()) setEditing(false); }} disabled={saving} className={`${btnPrimary} px-6 py-2.5 text-sm disabled:opacity-50`}>
                  <Save size={17} /> {saving ? "Saving…" : "Save"}
                </button>
              </>
            )}
          </div>
        </section>
      </div>
      <Toast msg={msg} />
    </div>
  );
}
