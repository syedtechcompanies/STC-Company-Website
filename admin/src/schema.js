// Team aur Projects ke liye dedicated schema
// Field types: text | textarea | number | select | image | images | video | videos | tags | repeater
const T = (key, label, o = {}) => ({ key, label, type: "text", ...o });
const area = (k, l) => T(k, l, { type: "textarea" });
const img = (k, l) => T(k, l, { type: "image" });
const vid = (k, l) => T(k, l, { type: "video" });
const sel = (k, l, options) => T(k, l, { type: "select", options });
const order = T("order", "Display Order (1 = pehle)", { type: "number" });

export const SCHEMA = {
  team: {
    label: "Team",
    singular: "Team Member",
    icon: "users",
    title: "name",
    sub: "role",
    badge: "department",
    fields: [
      T("name", "Full Name", { placeholder: "e.g. Ali Raza" }),
      T("role", "Role / Designation", { placeholder: "e.g. Senior Full Stack Developer" }),
      sel("department", "Department", ["Engineering", "Design", "Marketing", "Management", "Other"]),
      T("email", "Email (optional)", { placeholder: "name@company.com" }),
      area("bio", "Short Bio (optional)"),
      img("image", "Profile Photo"),
      img("hoverImage", "Hover Photo (optional)"),
      order,
    ],
  },
  projects: {
    label: "Projects",
    singular: "Project",
    icon: "projects",
    title: "name",
    sub: "category",
    badge: "status",
    fields: [
      T("name", "Project Name", { placeholder: "e.g. E-Commerce Platform" }),
      T("category", "Category", { placeholder: "e.g. Web Development, Mobile App, UI/UX" }),
      sel("status", "Status", ["Live", "Featured", "In Progress", "Draft"]),
      T("client", "Client Name (optional)", { placeholder: "e.g. Acme Corp" }),
      area("description", "Project Description"),
      T("link", "Live URL (optional)", { placeholder: "https://..." }),
      img("thumbnailImage", "Thumbnail Image"),
      vid("video", "Demo Video (optional)"),
      { key: "screenshots", label: "Project Screenshots", type: "images" },
      {
        key: "features",
        label: "Key Feature",
        type: "repeater",
        fields: [
          T("title", "Feature Title"),
          area("caption", "Feature Caption"),
          img("image", "Feature Image (optional)"),
        ],
      },
      order,
    ],
  },
};
