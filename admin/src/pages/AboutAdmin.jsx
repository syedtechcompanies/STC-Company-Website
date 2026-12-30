import SectionedEditor from "./SectionedEditor";

// ─── Section schema ───────────────────────────────────────────────────────────
const T = (key, label, o = {}) => ({ key, label, type: "text", ...o });
const area = (k, l, o = {}) => T(k, l, { type: "textarea", ...o });
const img = (k, l) => T(k, l, { type: "image" });
const rpt = (k, l, fields) => ({ key: k, label: l, type: "repeater", fields });

const ABOUT_SECTIONS = [
  {
    id: "hero",
    title: "Top Section",
    fields: [
      area("title", "Page Title", { placeholder: "e.g. About STC", maxLength: 120 }),
      area("subtitle", "Small Text"),
      img("backgroundImage", "Background Picture"),
      img("heroImage", "Top Picture"),
    ],
  },
  {
    id: "stats",
    title: "Numbers",
    fields: [rpt("items", "Stat", [
      T("value", "Value", { maxLength: 20 }),
      T("label", "Label", { maxLength: 80 }),
      T("caption", "Caption", { maxLength: 120 }),
    ])],
  },
  {
    id: "story",
    title: "Story",
    fields: [
      area("title", "Heading", { placeholder: "e.g. Our Story", maxLength: 120 }),
      area("body", "Text", { maxLength: 5000 }),
      img("image", "Picture"),
      T("founded", "Started Year", { placeholder: "e.g. 2018", maxLength: 4 }),
      T("location", "Location", { placeholder: "e.g. Lahore, Pakistan", maxLength: 120 }),
    ],
  },
  {
    id: "mission_vision",
    title: "Mission / Vision",
    fields: [
      T("missionTitle", "Mission Title", { placeholder: "e.g. Our Mission", maxLength: 120 }),
      area("missionBody", "Mission Statement", { maxLength: 1500 }),
      T("visionTitle", "Vision Title", { placeholder: "e.g. Our Vision", maxLength: 120 }),
      area("visionBody", "Vision Statement", { maxLength: 1500 }),
      img("image", "Picture"),
    ],
  },
  {
    id: "values",
    title: "Values",
    fields: [
      area("title", "Heading", { placeholder: "e.g. What We Stand For", maxLength: 120 }),
      area("subtitle", "Small Text", { maxLength: 500 }),
      rpt("values", "Value", [
        T("icon", "Icon", { placeholder: "e.g. 🌟", maxLength: 30 }),
        area("title", "Title", { maxLength: 120 }),
        area("description", "Description", { maxLength: 500 }),
      ]),
    ],
  },
  {
    id: "team",
    title: "Team",
    fields: [],
  },
  {
    id: "testimonials",
    title: "Reviews",
    fields: [],
  },
  {
    id: "seo",
    title: "Google Search",
    fields: [
      T("metaTitle", "Google Title", { placeholder: "e.g. About STC — Our Story", maxLength: 70 }),
      area("metaDescription", "Google Description", { maxLength: 170 }),
      img("ogImage", "Share Picture"),
    ],
  },
];

export default function AboutAdmin() {
  return <SectionedEditor col="aboutSections" heading="About" route="/about" sections={ABOUT_SECTIONS} />;
}
