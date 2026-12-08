import { useEffect, useState } from "react";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { ChevronDown, ChevronRight, Save } from "lucide-react";
import { db } from "../firebase";
import Field from "../Field";

// ─── Section schema ───────────────────────────────────────────────────────────
const T = (key, label, o = {}) => ({ key, label, type: "text", ...o });
const area = (k, l, o = {}) => T(k, l, { type: "textarea", ...o });
const img = (k, l) => T(k, l, { type: "image" });
const imgs = (k, l) => T(k, l, { type: "images" });
const rpt = (k, l, fields) => ({ key: k, label: l, type: "repeater", fields });

const HOME_SECTIONS = [
  {
    id: "hero",
    title: "Hero",
    description: "Main banner — headline, sub-heading, CTA buttons, background",
    fields: [
      T("headline", "Headline", { placeholder: "e.g. We Build Digital Experiences" }),
      T("subHeadline", "Sub-Headline", { placeholder: "e.g. Turning ideas into impactful products" }),
      T("ctaPrimary", "Primary CTA Label", { placeholder: "e.g. Get Started" }),
      T("ctaPrimaryLink", "Primary CTA URL", { placeholder: "https://..." }),
      T("ctaSecondary", "Secondary CTA Label", { placeholder: "e.g. View Work" }),
      T("ctaSecondaryLink", "Secondary CTA URL", { placeholder: "https://..." }),
      img("backgroundImage", "Background Image"),
      img("heroImage", "Hero Foreground Image"),
    ],
  },
  {
    id: "stats",
    title: "Stats / Numbers",
    description: "Key numbers shown below the hero",
    fields: [
      rpt("stats", "Stat", [
        T("label", "Label", { placeholder: "e.g. Projects Completed" }),
        T("value", "Value", { placeholder: "e.g. 120+" }),
      ]),
    ],
  },
  {
    id: "about_snippet",
    title: "About Snippet",
    description: "Short about blurb on the homepage",
    fields: [
      T("title", "Section Title", { placeholder: "e.g. About STC" }),
      area("body", "Body Text"),
      img("image", "Section Image"),
      T("ctaLabel", "CTA Label", { placeholder: "e.g. Learn More" }),
      T("ctaLink", "CTA URL", { placeholder: "https://..." }),
    ],
  },
  {
    id: "services_snippet",
    title: "Services Snippet",
    description: "Homepage services preview",
    fields: [
      T("title", "Section Title", { placeholder: "e.g. What We Do" }),
      area("subtitle", "Sub-title / Intro"),
      rpt("highlights", "Highlight", [
        T("icon", "Icon Name / Emoji", { placeholder: "e.g. 💡 or rocket" }),
        T("title", "Title"),
        area("description", "Description"),
      ]),
    ],
  },
  {
    id: "projects_snippet",
    title: "Projects Snippet",
    description: "Featured projects section on homepage",
    fields: [
      T("title", "Section Title", { placeholder: "e.g. Our Work" }),
      area("subtitle", "Sub-title"),
      T("ctaLabel", "CTA Label", { placeholder: "e.g. View All Projects" }),
      T("ctaLink", "CTA URL", { placeholder: "https://..." }),
    ],
  },
  {
    id: "testimonials",
    title: "Testimonials",
    description: "Client testimonials / reviews",
    fields: [
      T("title", "Section Title", { placeholder: "e.g. What Clients Say" }),
      rpt("items", "Testimonial", [
        T("name", "Client Name"),
        T("company", "Company / Role"),
        area("quote", "Quote"),
        img("avatar", "Avatar (optional)"),
      ]),
    ],
  },
  {
    id: "cta_banner",
    title: "CTA Banner",
    description: "Full-width call-to-action strip",
    fields: [
      T("title", "Banner Title", { placeholder: "e.g. Ready to work together?" }),
      area("subtitle", "Sub-text"),
      T("ctaLabel", "Button Label", { placeholder: "e.g. Contact Us" }),
      T("ctaLink", "Button URL", { placeholder: "https://..." }),
      img("backgroundImage", "Background Image (optional)"),
    ],
  },
  {
    id: "seo",
    title: "SEO / Meta",
    description: "Page-level meta title, description, and OG image",
    fields: [
      T("metaTitle", "Meta Title", { placeholder: "e.g. STC — Digital Agency" }),
      area("metaDescription", "Meta Description"),
      img("ogImage", "OG Image"),
    ],
  },
];

// ─── Shared styles ────────────────────────────────────────────────────────────
const cardCls =
  "bg-white dark:bg-[#16242f] border border-[#d9e5ec] dark:border-[#253947] rounded-2xl shadow-[0_2px_10px_rgba(24,52,66,0.05)]";

// ─── Component ────────────────────────────────────────────────────────────────
export default function HomeAdmin() {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [activeTab, setActiveTab] = useState("hero");
  const [openSections, setOpenSections] = useState({ hero: true });

  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(""), 3500); };

  // Load single doc
  useEffect(() => {
    if (!db) { setLoading(false); return; }
    getDoc(doc(db, "homeSections", "main"))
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
      await setDoc(doc(db, "homeSections", "main"), { ...data, updatedAt: serverTimestamp() }, { merge: true });
      flash("Saved successfully ✓");
    } catch (e) {
      flash("Save error: " + e.message);
    }
    setSaving(false);
  };

  const toggleAccordion = (id) =>
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));

  const activeSection = HOME_SECTIONS.find((s) => s.id === activeTab);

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
          <h2 className="text-base font-bold">Home Page Content</h2>
          <p className="text-xs text-[#647d89] dark:text-[#8da6b4]">
            Stored in <code className="bg-[#f4f8fa] dark:bg-[#1c2d3a] px-1.5 py-0.5 rounded text-[11px]">homeSections/main</code>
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
          {HOME_SECTIONS.map((s) => (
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

      {/* Mobile accordion fallback (small screens already handled by tab scroll, this is bonus) */}
      {/* Toast */}
      {msg && (
        <div className="fixed right-5 bottom-5 bg-[#214252] text-white px-4 py-2.5 rounded-xl z-40 shadow-lg font-medium text-sm">
          {msg}
        </div>
      )}
    </div>
  );
}
