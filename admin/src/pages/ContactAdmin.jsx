import { RefreshCw, Save } from "lucide-react";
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
  T("mapEmbedUrl", "Google Maps Embed URL", { placeholder: "https://www.google.com/maps/embed?...", maps: true, maxLength: 1500 }),
  area("businessHours", "Business Hours", { placeholder: "e.g. Mon–Fri: 9am–6pm\nSat: 10am–2pm", maxLength: 500 }),

  social("facebook", "Facebook URL", "https://facebook.com/..."),
  social("instagram", "Instagram URL", "https://instagram.com/..."),
  social("linkedin", "LinkedIn URL", "https://linkedin.com/..."),
  social("twitter", "Twitter / X URL", "https://twitter.com/..."),
  social("youtube", "YouTube URL (optional)", "https://youtube.com/..."),
  social("github", "GitHub URL (optional)", "https://github.com/..."),

  T("heroTitle", "Contact Page Title", { placeholder: "e.g. Get In Touch", maxLength: 120 }),
  area("heroSubtitle", "Contact Page Sub-title", { maxLength: 500 }),
  img("heroImage", "Contact Hero Image (optional)"),

  T("formSubmitEmail", "Form Submissions → Email", { placeholder: "e.g. inbox@stc.com", email: true, maxLength: 254 }),
  T("formTitle", "Contact Form Title", { placeholder: "e.g. Send Us a Message", maxLength: 120 }),
  area("formSuccessMessage", "Success Message After Submit", { maxLength: 300 }),
  T("faqTitle", "FAQ Section Heading", { maxLength: 120 }),
  area("faqSubtitle", "FAQ Section Intro", { maxLength: 500 }),
  T("faqCtaLabel", "FAQ Button Label", { maxLength: 40 }),

  rpt("faqs", "FAQ", [T("question", "Question", { maxLength: 200 }), area("answer", "Answer", { maxLength: 1500 })]),
];

const FIELD_GROUPS = [
  { id: "contact_info", title: "Contact Info", keys: ["email", "phone", "whatsapp", "address", "mapEmbedUrl", "businessHours"] },
  { id: "social", title: "Social Links", keys: ["facebook", "instagram", "linkedin", "twitter", "youtube", "github"] },
  { id: "page_hero", title: "Page Hero", keys: ["heroTitle", "heroSubtitle", "heroImage"] },
  { id: "form_config", title: "Contact Form", keys: ["formSubmitEmail", "formTitle", "formSuccessMessage"] },
  { id: "faqs", title: "FAQs", keys: ["faqTitle", "faqSubtitle", "faqCtaLabel", "faqs"] },
];

const fieldMap = Object.fromEntries(CONTACT_FIELDS.map((f) => [f.key, f]));
const validate = (clean) => validateFields(CONTACT_FIELDS, clean);
const META = { title: "Contact page content", to: "/contact", validate };

export default function ContactAdmin() {
  const [msg, flash] = useFlash();
  const { data, setData, loading, error, reload, save, saving, dirty } = useSingleDoc("contact", META, flash);

  if (loading) return <LoadingCard />;
  if (error) return <ErrorCard message={error} onRetry={reload} />;

  return (
    <div className="flex flex-col gap-4">
      <div className={`${cardCls} flex items-center justify-between gap-4 px-5 py-3.5 flex-wrap`}>
        <div>
          <h2 className="text-base font-bold">Contact Page Content</h2>
          <p className={`text-xs ${muted}`}>
            Stored in <code className="bg-[#f4f8fa] px-1.5 py-0.5 rounded text-[11px]">contact/main</code>
            {dirty && <b className="ml-2 text-amber-800">• Unsaved changes</b>}
          </p>
        </div>
        <div className="flex gap-2">
          {Object.keys(data).length === 0 && <button type="button" onClick={() => save(LEGACY_CONTACT)} disabled={saving} className="inline-flex items-center gap-1.5 rounded-xl border border-[#d9e5ec] bg-white px-3 py-2 text-sm font-semibold hover:bg-[#f4f8fa] disabled:opacity-60">Import current website settings</button>}
          <button type="button" onClick={reload} disabled={saving} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#d9e5ec] bg-white text-sm font-semibold hover:bg-[#f4f8fa] disabled:opacity-60 cursor-pointer" title="Saved data dobara load karo">
            <RefreshCw size={15} /> Reload
          </button>
          <button type="button" onClick={save} disabled={saving} className={btnPrimary}>
            <Save size={15} /> {saving ? "Saving…" : "Save All"}
          </button>
        </div>
      </div>

      <p className={`text-xs ${muted} bg-white border border-[#d9e5ec] rounded-xl px-4 py-2.5`}>
        Ye page public website par dikhta hai. Yahan likha email/phone koi bhi dekh sakta hai.
      </p>

      {FIELD_GROUPS.map((group) => (
        <section key={group.id} className={`${cardCls} p-5`} aria-labelledby={`grp-${group.id}`}>
          <h3 id={`grp-${group.id}`} className="text-sm font-bold pb-4 mb-5 border-b border-[#d9e5ec]">
            {group.title}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {group.keys.map((key) => (
              <FieldRow key={key} f={fieldMap[key]} value={data[key]} onChange={(v) => setData((prev) => ({ ...prev, [key]: v }))} />
            ))}
          </div>
        </section>
      ))}
      <Toast msg={msg} />
    </div>
  );
}
