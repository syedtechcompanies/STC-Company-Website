import { useEffect, useState } from "react";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { Save } from "lucide-react";
import { db } from "../firebase";
import Field from "../Field";

// ─── Field schema ─────────────────────────────────────────────────────────────
const T = (key, label, o = {}) => ({ key, label, type: "text", ...o });
const area = (k, l) => T(k, l, { type: "textarea" });
const img = (k, l) => T(k, l, { type: "image" });
const rpt = (k, l, fields) => ({ key: k, label: l, type: "repeater", fields });

const CONTACT_FIELDS = [
  // ── Basic contact info ──
  T("email", "Email Address", { placeholder: "e.g. hello@stc.com" }),
  T("phone", "Phone Number", { placeholder: "e.g. +92 300 1234567" }),
  T("whatsapp", "WhatsApp Number", { placeholder: "e.g. +92 300 1234567" }),
  T("address", "Office Address", { placeholder: "e.g. 123 Main St, Lahore, Pakistan" }),
  T("mapEmbedUrl", "Google Maps Embed URL", { placeholder: "https://www.google.com/maps/embed?..." }),

  // ── Business hours ──
  area("businessHours", "Business Hours", { placeholder: "e.g. Mon–Fri: 9am–6pm\nSat: 10am–2pm" }),

  // ── Social links ──
  T("facebook", "Facebook URL", { placeholder: "https://facebook.com/..." }),
  T("instagram", "Instagram URL", { placeholder: "https://instagram.com/..." }),
  T("linkedin", "LinkedIn URL", { placeholder: "https://linkedin.com/..." }),
  T("twitter", "Twitter / X URL", { placeholder: "https://twitter.com/..." }),
  T("youtube", "YouTube URL (optional)", { placeholder: "https://youtube.com/..." }),
  T("github", "GitHub URL (optional)", { placeholder: "https://github.com/..." }),

  // ── Page hero ──
  T("heroTitle", "Contact Page Title", { placeholder: "e.g. Get In Touch" }),
  area("heroSubtitle", "Contact Page Sub-title"),
  img("heroImage", "Contact Hero Image (optional)"),

  // ── Contact form config ──
  T("formSubmitEmail", "Form Submissions → Email", { placeholder: "e.g. noreply@stc.com" }),
  T("formTitle", "Contact Form Title", { placeholder: "e.g. Send Us a Message" }),
  area("formSuccessMessage", "Success Message After Submit"),

  // ── FAQ ──
  rpt("faqs", "FAQ", [
    T("question", "Question"),
    area("answer", "Answer"),
  ]),
];

// Group fields for a cleaner UI
const FIELD_GROUPS = [
  {
    id: "contact_info",
    title: "Contact Info",
    keys: ["email", "phone", "whatsapp", "address", "mapEmbedUrl", "businessHours"],
  },
  {
    id: "social",
    title: "Social Links",
    keys: ["facebook", "instagram", "linkedin", "twitter", "youtube", "github"],
  },
  {
    id: "page_hero",
    title: "Page Hero",
    keys: ["heroTitle", "heroSubtitle", "heroImage"],
  },
  {
    id: "form_config",
    title: "Contact Form",
    keys: ["formSubmitEmail", "formTitle", "formSuccessMessage"],
  },
  {
    id: "faqs",
    title: "FAQs",
    keys: ["faqs"],
  },
];

const fieldMap = Object.fromEntries(CONTACT_FIELDS.map((f) => [f.key, f]));

// ─── Shared styles ────────────────────────────────────────────────────────────
const cardCls =
  "bg-white dark:bg-[#16242f] border border-[#d9e5ec] dark:border-[#253947] rounded-2xl shadow-[0_2px_10px_rgba(24,52,66,0.05)]";

// ─── Component ────────────────────────────────────────────────────────────────
export default function ContactAdmin() {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(""), 3500); };

  useEffect(() => {
    if (!db) { setLoading(false); return; }
    getDoc(doc(db, "contact", "main"))
      .then((snap) => { if (snap.exists()) setData(snap.data()); })
      .catch((e) => flash("Load error: " + e.message))
      .finally(() => setLoading(false));
  }, []);

  const set = (key, val) => setData((prev) => ({ ...prev, [key]: val }));

  const save = async () => {
    if (!db) return flash("Preview mode: Firebase keys zaroori hain");
    setSaving(true);
    try {
      await setDoc(doc(db, "contact", "main"), { ...data, updatedAt: serverTimestamp() }, { merge: true });
      flash("Saved successfully ✓");
    } catch (e) {
      flash("Save error: " + e.message);
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className={`${cardCls} p-5 flex flex-col gap-3`}>
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-16 rounded-xl bg-[#f4f8fa] dark:bg-[#1c2d3a] animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Top bar */}
      <div className={`${cardCls} flex items-center justify-between gap-4 px-5 py-3.5 flex-wrap`}>
        <div>
          <h2 className="text-base font-bold">Contact Page Content</h2>
          <p className="text-xs text-[#647d89] dark:text-[#8da6b4]">
            Stored in <code className="bg-[#f4f8fa] dark:bg-[#1c2d3a] px-1.5 py-0.5 rounded text-[11px]">contact/main</code>
          </p>
        </div>
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2d5a6f] hover:bg-[#1f4354] text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
        >
          <Save size={15} /> {saving ? "Saving…" : "Save All"}
        </button>
      </div>

      {/* Grouped field sections */}
      {FIELD_GROUPS.map((group) => (
        <div key={group.id} className={`${cardCls} p-5`}>
          <h3 className="text-sm font-bold pb-4 mb-5 border-b border-[#d9e5ec] dark:border-[#253947]">
            {group.title}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {group.keys.map((key) => {
              const f = fieldMap[key];
              if (!f) return null;
              const full = ["textarea", "images", "repeater", "image"].includes(f.type);
              return (
                <div key={f.key} className={full ? "md:col-span-2" : ""}>
                  <span className="block font-semibold mb-1.5 text-xs">{f.label}</span>
                  <Field f={f} value={data[f.key]} onChange={(v) => set(f.key, v)} />
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {msg && (
        <div className="fixed right-5 bottom-5 bg-[#214252] text-white px-4 py-2.5 rounded-xl z-40 shadow-lg font-medium text-sm">
          {msg}
        </div>
      )}
    </div>
  );
}
