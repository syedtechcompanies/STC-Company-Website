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
    title: "Hero",
    description: "Main banner — headline, sub-heading, CTA buttons, background",
    fields: [
      T("headline", "Headline", { placeholder: "e.g. We Build Digital Experiences", maxLength: 120 }),
      T("subHeadline", "Sub-Headline", { placeholder: "e.g. Turning ideas into impactful products", maxLength: 200 }),
      T("ctaPrimary", "Primary CTA Label", { placeholder: "e.g. Get Started", maxLength: 40 }),
      link("ctaPrimaryLink", "Primary CTA URL"),
      T("ctaSecondary", "Secondary CTA Label", { placeholder: "e.g. View Work", maxLength: 40 }),
      link("ctaSecondaryLink", "Secondary CTA URL"),
      T("skills", "Bottom Skills Strip Labels", { type: "tags", placeholder: "Web Engineering, UI/UX, Mobile Apps" }),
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
        T("label", "Label", { placeholder: "e.g. Projects Completed", maxLength: 60 }),
        T("value", "Value", { placeholder: "e.g. 120+", maxLength: 20 }),
      ]),
    ],
  },
  {
    id: "about_snippet",
    title: "About Snippet",
    description: "Short about blurb on the homepage",
    fields: [
      T("title", "Section Title", { placeholder: "e.g. About STC", maxLength: 120 }),
      T("highlight", "Highlighted Heading Line", { placeholder: "e.g. precision in every experience", maxLength: 120 }),
      area("body", "Body Text", { maxLength: 2000 }),
      img("image", "Section Image"),
      T("ctaLabel", "CTA Label", { placeholder: "e.g. Learn More", maxLength: 40 }),
      link("ctaLink", "CTA URL"),
    ],
  },
  {
    id: "services_snippet",
    title: "Services Snippet",
    description: "Homepage services preview",
    fields: [
      T("title", "Section Title", { placeholder: "e.g. What We Do", maxLength: 120 }),
      T("galleryTitle", "Services Page Gallery Title", { placeholder: "e.g. Services We Offer", maxLength: 120 }),
      T("ctaLabel", "Service Card Button", { placeholder: "e.g. View service", maxLength: 40 }),
      area("subtitle", "Sub-title / Intro", { maxLength: 500 }),
      rpt("highlights", "Highlight", [
        T("icon", "Icon Name / Emoji", { placeholder: "e.g. 💡 or rocket", maxLength: 30 }),
        T("title", "Title", { maxLength: 120 }),
        area("description", "Description", { maxLength: 500 }),
        img("image", "Highlight Image"),
      ]),
    ],
  },
  {
    id: "projects_snippet",
    title: "Projects Snippet",
    description: "Featured projects section on homepage",
    fields: [
      T("title", "Section Title", { placeholder: "e.g. Our Work", maxLength: 120 }),
      area("subtitle", "Sub-title", { maxLength: 500 }),
      T("ctaLabel", "CTA Label", { placeholder: "e.g. View All Projects", maxLength: 40 }),
      link("ctaLink", "CTA URL"),
    ],
  },
  {
    id: "testimonials",
    title: "Testimonials",
    description: "Client testimonials / reviews",
    fields: [
      T("title", "Section Title", { placeholder: "e.g. What Clients Say", maxLength: 120 }),
      rpt("items", "Testimonial", [
        T("name", "Client Name", { maxLength: 120 }),
        T("company", "Company / Role", { maxLength: 120 }),
        area("quote", "Quote", { maxLength: 1000 }),
        img("avatar", "Avatar (optional)"),
      ]),
    ],
  },
  {
    id: "team",
    title: "Team Section",
    description: "Show or hide the team preview on the homepage",
    fields: [],
  },
  {
    id: "faq",
    title: "FAQ Section",
    description: "Show or hide frequently asked questions on the homepage",
    fields: [],
  },
  {
    id: "cta_banner",
    title: "CTA Banner",
    description: "Full-width call-to-action strip",
    fields: [
      T("title", "Banner Title", { placeholder: "e.g. Ready to work together?", maxLength: 120 }),
      area("subtitle", "Sub-text", { maxLength: 500 }),
      T("ctaLabel", "Button Label", { placeholder: "e.g. Contact Us", maxLength: 40 }),
      link("ctaLink", "Button URL"),
      img("backgroundImage", "Background Image (optional)"),
    ],
  },
  {
    id: "seo",
    title: "SEO / Meta",
    description: "Page-level meta title, description, and OG image",
    fields: [
      T("metaTitle", "Meta Title", { placeholder: "e.g. STC — Digital Agency", maxLength: 70 }),
      area("metaDescription", "Meta Description", { maxLength: 170 }),
      T("metaKeywords", "Meta Keywords (comma separated)", { maxLength: 500 }),
      img("ogImage", "OG Image"),
    ],
  },
];

export default function HomeAdmin() {
  return <SectionedEditor col="homeSections" heading="Home Page Content" route="/home" sections={HOME_SECTIONS} />;
}
