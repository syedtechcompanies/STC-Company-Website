// Team aur Projects ke liye dedicated schema
// Field types: text | textarea | number | select | image | images | video | videos | tags | repeater
// Validation flags (see lib/utils.js validateFields): required, maxLength, url ("http" | "link"), email, phone, maps, slug
const T = (key, label, o = {}) => ({ key, label, type: "text", ...o });
const area = (k, l, o = {}) => T(k, l, { type: "textarea", ...o });
const img = (k, l) => T(k, l, { type: "image" });
const vid = (k, l) => T(k, l, { type: "video" });
const sel = (k, l, options) => T(k, l, { type: "select", options });
const order = T("order", "Position", { type: "number" });

export const SCHEMA = {
  team: {
    label: "Team",
    singular: "Team Member",
    title: "name",
    sub: "role",
    badge: "department",
    fields: [
      T("name", "Name", { placeholder: "e.g. Ali Raza", required: true, maxLength: 120 }),
      T("role", "Role", { placeholder: "e.g. Senior Full Stack Developer", maxLength: 120 }),
      sel("department", "Department", ["Engineering", "Design", "Marketing", "Management", "Other"]),
      T("email", "Email", { placeholder: "name@company.com", email: true, maxLength: 254 }),
      area("bio", "Bio", { maxLength: 1000 }),
      img("image", "Photo"),
      order,
    ],
  },
  projects: {
    label: "Projects",
    singular: "Project",
    title: "name",
    sub: "category",
    badge: "status",
    fields: [
      T("name", "Name", { placeholder: "e.g. E-Commerce Platform", required: true, maxLength: 120 }),
      sel("category", "Category", ["Web Development", "Mobile App", "UI/UX Design", "Desktop Software", "E-commerce", "SaaS", "Branding", "Other"]),
      sel("projectType", "Type", ["Web App", "Website", "Mobile App", "Desktop Software", "UI/UX Design", "E-commerce", "SaaS", "Other"]),
      T("year", "Year", { type: "number", placeholder: "e.g. 2026" }),
      sel("status", "Status", ["Completed", "Live", "Featured", "In Progress", "Draft"]),
      T("client", "Client", { placeholder: "e.g. Acme Corp", maxLength: 120 }),
      area("description", "Description", { maxLength: 5000 }),
      T("link", "Link", { placeholder: "https://...", url: "http", maxLength: 500 }),
      img("thumbnailImage", "Cover Picture"),
      vid("video", "Video"),
      { key: "screenshots", label: "Pictures", type: "images", maxItems: 4 },
      {
        key: "featureGroups",
        label: "Highlights",
        type: "repeater",
        maxItems: 4,
        fields: [
          {
            key: "features",
            label: "Highlights",
            type: "repeater",
            maxItems: 3,
            fields: [
              T("title", "Title", { maxLength: 120 }),
              area("caption", "Text", { maxLength: 500 }),
              img("image", "Picture"),
            ],
          },
        ],
      },
      order,
    ],
  },
};
