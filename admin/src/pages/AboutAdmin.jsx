import { useEffect, useState } from "react";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { ChevronRight, Save } from "lucide-react";
import { db } from "../firebase";
import Field from "../Field";

// ─── Section schema ───────────────────────────────────────────────────────────
const T = (key, label, o = {}) => ({ key, label, type: "text", ...o });
const area = (k, l) => T(k, l, { type: "textarea" });
const img = (k, l) => T(k, l, { type: "image" });
const rpt = (k, l, fields) => ({ key: k, label: l, type: "repeater", fields });

const ABOUT_SECTIONS = [
  {
    id: "hero",
    title: "Hero / Header",
    description: "Top banner of the About page",
    fields: [
      T("title", "Page Title", { placeholder: "e.g. About STC" }),
      area("subtitle", "Sub-title / Intro"),
      img("backgroundImage", "Background Image"),
      img("heroImage", "Hero Image (optional)"),
    ],
  },
  {
    id: "story",
    title: "Our Story",
    description: "Company background and founding story",
    fields: [
      T("title", "Section Title", { placeholder: "e.g. Our Story" }),
      area("body", "Story Text"),
      img("image", "Story Image"),
      T("founded", "Founded Year", { placeholder: "e.g. 2018" }),
      T("location", "Location", { placeholder: "e.g. Lahore, Pakistan" }),
    ],
  },
  {
    id: "mission_vision",
    title: "Mission & Vision",
    description: "Core mission statement and long-term vision",
    fields: [
      T("missionTitle", "Mission Title", { placeholder: "e.g. Our Mission" }),
      area("missionBody", "Mission Statement"),
      T("visionTitle", "Vision Title", { placeholder: "e.g. Our Vision" }),
      area("visionBody", "Vision Statement"),
      img("image", "Section Image (optional)"),
    ],
  },
  {
    id: "values",
    title: "Core Values",
    description: "Company values shown as cards or a list",
    fields: [
      T("title", "Section Title", { placeholder: "e.g. What We Stand For" }),
      area("subtitle", "Sub-title"),
      rpt("values", "Value", [
        T("icon", "Icon / Emoji", { placeholder: "e.g. 🌟" }),
        T("title", "Value Title"),
        area("description", "Description"),
      ]),
    ],
  },
  {
    id: "seo",
    title: "SEO / Meta",
    description: "Page-level meta title, description, and OG image",
    fields: [
      T("metaTitle", "Meta Title", { placeholder: "e.g. About STC — Our Story" }),
      area("metaDescription", "Meta Description"),
      img("ogImage", "OG Image"),
    ],
  },
];

// ─── Shared styles ────────────────────────────────────────────────────────────
const cardCls =
  "bg-white dark:bg-[#16242f] border border-[#d9e5ec] dark:border-[#253947] rounded-2xl shadow-[0_2px_10px_rgba(24,52,66,0.05)]";

// ─── Component ────────────────────────────────────────────────────────────────
export default function AboutAdmin() {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [activeTab, setActiveTab] = useState("hero");

  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(""), 3500); };

  useEffect(() => {
    if (!db) { setLoading(false); return; }
    getDoc(doc(db, "aboutSections", "main"))
      .then((snap) => { if (snap.exists()) setData(snap.data()); })
      .catch((e) => flash("Load error: " + e.message))
      .finally(() => setLoading(false));
  }, []);

  const setSection = (sectionId, key, val) => {
    setData((prev) => ({
      ...prev,
      [sectionId]: { ...(prev[sectionId] || {}), [key]: val },
    }));
  };

  const save = async () => {
    if (!db) return flash("Preview mode: Firebase keys zaroori hain");
    setSaving(true);
    try {
      await setDoc(doc(db, "aboutSections", "main"), { ...data, updatedAt: serverTimestamp() }, { merge: true });
      flash("Saved successfully ✓");
    } catch (e) {
      flash("Save error: " + e.message);
    }
    setSaving(false);
  };

  const activeSection = ABOUT_SECTIONS.find((s) => s.id === activeTab);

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
          <h2 className="text-base font-bold">About Page Content</h2>
          <p className="text-xs text-[#647d89] dark:text-[#8da6b4]">
            Stored in <code className="bg-[#f4f8fa] dark:bg-[#1c2d3a] px-1.5 py-0.5 rounded text-[11px]">aboutSections/main</code>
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

      <div className="flex gap-4 flex-col lg:flex-row">
        {/* ── Sidebar tabs ── */}
        <nav className={`${cardCls} p-2 flex flex-row lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible lg:w-52 shrink-0`}>
          {ABOUT_SECTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveTab(s.id)}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold text-left whitespace-nowrap transition-colors cursor-pointer w-full ${
                activeTab === s.id
                  ? "bg-[#2d5a6f] text-white"
                  : "text-[#647d89] dark:text-[#8da6b4] hover:bg-[#f4f8fa] dark:hover:bg-[#1c2d3a]"
              }`}
            >
              <ChevronRight size={14} className={activeTab === s.id ? "opacity-100" : "opacity-0"} />
              {s.title}
            </button>
          ))}
        </nav>

        {/* ── Main panel ── */}
        <div className="flex-1 min-w-0">
          {activeSection && (
            <div className={`${cardCls} p-5`}>
              <div className="pb-4 mb-5 border-b border-[#d9e5ec] dark:border-[#253947]">
                <h3 className="text-base font-bold">{activeSection.title}</h3>
                <p className="text-xs text-[#647d89] dark:text-[#8da6b4] mt-0.5">{activeSection.description}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeSection.fields.map((f) => {
                  const full = ["textarea", "images", "repeater", "video"].includes(f.type);
                  const sectionData = data[activeSection.id] || {};
                  return (
                    <div key={f.key} className={full ? "md:col-span-2" : ""}>
                      <span className="block font-semibold mb-1.5 text-xs">{f.label}</span>
                      <Field
                        f={f}
                        value={sectionData[f.key]}
                        onChange={(v) => setSection(activeSection.id, f.key, v)}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {msg && (
        <div className="fixed right-5 bottom-5 bg-[#214252] text-white px-4 py-2.5 rounded-xl z-40 shadow-lg font-medium text-sm">
          {msg}
        </div>
      )}
    </div>
  );
}
