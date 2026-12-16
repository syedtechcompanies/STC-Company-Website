import SectionedEditor from "./SectionedEditor";

// ─── Section schema ───────────────────────────────────────────────────────────
const T = (key, label, o = {}) => ({ key, label, type: "text", ...o });
const area = (k, l, o = {}) => T(k, l, { type: "textarea", ...o });
const img = (k, l) => T(k, l, { type: "image" });
const rpt = (k, l, fields) => ({ key: k, label: l, type: "repeater", fields });

const ABOUT_SECTIONS = [
  {
    id: "hero",
    title: "Hero / Header",
    description: "Top banner of the About page",
    fields: [
      T("title", "Page Title", { placeholder: "e.g. About STC", maxLength: 120 }),
      area("mobileSubtitle", "Mobile Intro / Paragraph", { maxLength: 500 }),
      area("desktopSubtitle", "Desktop Intro / Paragraph", { maxLength: 1000 }),
      img("backgroundImage", "Background Image"),
      img("heroImage", "Hero Image (optional)"),
    ],
  },
  {
    id: "stats",
    title: "Company Stats",
    description: "Achievements shown on the About page",
    fields: [rpt("items", "Stat", [
      T("value", "Value", { maxLength: 20 }),
      T("label", "Label", { maxLength: 80 }),
      T("caption", "Caption", { maxLength: 120 }),
    ])],
  },
  {
    id: "story",
    title: "Our Story",
    description: "Company background and founding story",
    fields: [
      T("title", "Section Title", { placeholder: "e.g. Our Story", maxLength: 120 }),
      area("body", "Story Text", { maxLength: 5000 }),
      img("image", "Story Image"),
      T("founded", "Founded Year", { placeholder: "e.g. 2018", maxLength: 4 }),
      T("location", "Location", { placeholder: "e.g. Lahore, Pakistan", maxLength: 120 }),
    ],
  },
  {
    id: "mission_vision",
    title: "Mission & Vision",
    description: "Core mission statement and long-term vision",
    fields: [
      T("missionTitle", "Mission Title", { placeholder: "e.g. Our Mission", maxLength: 120 }),
      area("missionBody", "Mission Statement", { maxLength: 1500 }),
      T("visionTitle", "Vision Title", { placeholder: "e.g. Our Vision", maxLength: 120 }),
      area("visionBody", "Vision Statement", { maxLength: 1500 }),
      img("image", "Section Image (optional)"),
    ],
  },
  {
    id: "values",
    title: "Core Values",
    description: "Company values shown as cards or a list",
    fields: [
      T("title", "Section Title", { placeholder: "e.g. What We Stand For", maxLength: 120 }),
      area("subtitle", "Sub-title", { maxLength: 500 }),
      rpt("values", "Value", [
        T("icon", "Icon / Emoji", { placeholder: "e.g. 🌟", maxLength: 30 }),
        T("title", "Value Title", { maxLength: 120 }),
        area("description", "Description", { maxLength: 500 }),
      ]),
    ],
  },
  {
    id: "team",
    title: "Team Section",
    description: "Show or hide the team section on the About page",
    fields: [],
  },
  {
    id: "testimonials",
    title: "Testimonials Section",
    description: "Show or hide client testimonials on the About page",
    fields: [],
  },
  {
    id: "seo",
    title: "SEO / Meta",
    description: "Page-level meta title, description, and OG image",
    fields: [
      T("metaTitle", "Meta Title", { placeholder: "e.g. About STC — Our Story", maxLength: 70 }),
      area("metaDescription", "Meta Description", { maxLength: 170 }),
      img("ogImage", "OG Image"),
    ],
  },
];

export default function AboutAdmin() {
  return <SectionedEditor col="aboutSections" heading="About Page Content" route="/about" sections={ABOUT_SECTIONS} />;
}
