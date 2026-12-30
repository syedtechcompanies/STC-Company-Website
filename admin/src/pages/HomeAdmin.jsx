import SectionedEditor from "./SectionedEditor";

// ─── Section schema ───────────────────────────────────────────────────────────
// Validation flags: see lib/utils.js validateFields (url: "link" allows https://, /path, #anchor)
const T = (key, label, o = {}) => ({ key, label, type: "text", ...o });
const area = (k, l, o = {}) => T(k, l, { type: "textarea", ...o });
const img = (k, l) => T(k, l, { type: "image" });
const rpt = (k, l, fields) => ({ key: k, label: l, type: "repeater", fields });
const link = (k, l) => T(k, l, { placeholder: "https://... ya /contact", url: "link", maxLength: 500 });

const HOME_SECTIONS = [
  {
    id: "hero",
    title: "Top Section",
    fields: [
      area("headline", "Big Heading", { placeholder: "e.g. We Build Digital Experiences", maxLength: 120 }),
      area("subHeadline", "Small Heading", { placeholder: "e.g. Turning ideas into impactful products", maxLength: 200 }),
      T("ctaPrimary", "Button 1", { placeholder: "e.g. Get Started", maxLength: 40 }),
      link("ctaPrimaryLink", "Link"),
      T("ctaSecondary", "Button 2", { placeholder: "e.g. View Work", maxLength: 40 }),
      link("ctaSecondaryLink", "Link"),
      T("skills", "Skills", { type: "tags", placeholder: "Web Engineering, UI/UX, Mobile Apps" }),
      img("backgroundImage", "Background Picture"),
      img("heroImage", "Front Picture"),
    ],
  },
  {
    id: "stats",
    title: "Numbers",
    fields: [
      rpt("stats", "Stat", [
        T("label", "Label", { placeholder: "e.g. Projects Completed", maxLength: 60 }),
        T("value", "Value", { placeholder: "e.g. 120+", maxLength: 20 }),
      ]),
    ],
  },
  {
    id: "about_snippet",
    title: "About",
    fields: [
      area("title", "Heading", { placeholder: "e.g. About STC", maxLength: 120 }),
      area("highlight", "Colored Heading Line", { placeholder: "e.g. precision in every experience", maxLength: 120 }),
      area("body", "Text", { maxLength: 2000 }),
      img("image", "Picture"),
      T("ctaLabel", "Button", { placeholder: "e.g. Learn More", maxLength: 40 }),
      link("ctaLink", "Link"),
    ],
  },
  {
    id: "services_snippet",
    title: "Services",
    fields: [
      area("title", "Heading", { placeholder: "e.g. What We Do", maxLength: 120 }),
      area("galleryTitle", "Services Page Heading", { placeholder: "e.g. Services We Offer", maxLength: 120 }),
      T("ctaLabel", "Button", { placeholder: "e.g. View service", maxLength: 40 }),
      area("subtitle", "Small Text", { maxLength: 500 }),
      rpt("highlights", "Highlight", [
        T("icon", "Icon", { placeholder: "e.g. 💡 or rocket", maxLength: 30 }),
        area("title", "Title", { maxLength: 120 }),
        area("description", "Description", { maxLength: 500 }),
        img("image", "Picture"),
      ]),
    ],
  },
  {
    id: "projects_snippet",
    title: "Projects",
    fields: [
      area("title", "Heading", { placeholder: "e.g. Our Work", maxLength: 120 }),
      area("subtitle", "Small Text", { maxLength: 500 }),
      T("ctaLabel", "Button", { placeholder: "e.g. View All Projects", maxLength: 40 }),
      link("ctaLink", "Link"),
    ],
  },
  {
    id: "testimonials",
    title: "Testimonials",
    fields: [
      area("title", "Heading", { placeholder: "e.g. What Clients Say", maxLength: 120 }),
      rpt("items", "Testimonial", [
        T("name", "Name", { maxLength: 120 }),
        T("company", "Company", { maxLength: 120 }),
        area("quote", "Quote", { maxLength: 1000 }),
        img("avatar", "Photo"),
      ]),
    ],
  },
  {
    id: "team",
    title: "Team",
    fields: [],
  },
  {
    id: "faq",
    title: "Questions",
    fields: [],
  },
  {
    id: "cta_banner",
    title: "Bottom Banner",
    fields: [
      area("title", "Heading", { placeholder: "e.g. Ready to work together?", maxLength: 120 }),
      area("subtitle", "Small Text", { maxLength: 500 }),
      T("ctaLabel", "Button", { placeholder: "e.g. Contact Us", maxLength: 40 }),
      link("ctaLink", "Link"),
      img("backgroundImage", "Background Picture"),
    ],
  },
  {
    id: "seo",
    title: "Google Search",
    fields: [
      T("metaTitle", "Google Title", { placeholder: "e.g. STC — Digital Agency", maxLength: 70 }),
      area("metaDescription", "Google Description", { maxLength: 170 }),
      T("metaKeywords", "Keywords", { maxLength: 500 }),
      img("ogImage", "Share Picture"),
    ],
  },
];

export default function HomeAdmin() {
  return <SectionedEditor col="homeSections" heading="Home" route="/home" sections={HOME_SECTIONS} />;
}
