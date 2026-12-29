import { ProjectsFullData } from "../../src/constants/Projectsdata.js";
import { AboutData, CTAData, FAQData, ProjectsData, ServicesData, TeamData } from "../../src/constants/HomeData.js";
import { demoServiceDetails, demoServices } from "../../src/constants/demoData.js";
import { cardsData, testimonials } from "../../src/constants/aboutdata.js";

const categories = demoServices.map((category, index) => ({
  id: category._id,
  name: category.title,
  slug: category._id,
  description: `Explore ${category.title.toLowerCase()} services.`,
  icon: category.thumbnail,
  order: index + 1,
}));

const services = demoServices.flatMap((category, categoryIndex) =>
  category.subCategories.map((item, index) => {
    const detail = demoServiceDetails[item.id] || {};
    return {
      id: item.id,
      categoryId: category._id,
      name: detail.title || item.title,
      slug: item.id,
      shortDescription: detail.subtitle || "",
      fullDescription: detail.description || detail.about || "",
      image: detail.images?.[0] || category.thumbnail,
      gallery: detail.images || [],
      features: (detail.benefits || []).map((feature) => ({ title: feature.title, description: feature.caption || feature.body || "" })),
      status: "Active",
      order: categoryIndex * 10 + index + 1,
    };
  }),
);

const projectImageUrl = (value) => {
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value)) return projectImageUrl(value[0]);
  if (value && typeof value === "object") return value.secure_url || value.url || "";
  return "";
};

function getProjectHighlights(project) {
  const source = Array.isArray(project.features) ? project.features : [];
  return source.slice(0, 12).map((feature) => ({
    ...feature,
    image: projectImageUrl(feature.image),
  }));
}

export const LEGACY_COLLECTIONS = {
  team: TeamData.Members.map((member, index) => ({
    id: `legacy-team-${member.id ?? index + 1}`,
    name: member.name,
    role: member.role,
    image: member.image,
    hoverImage: member.hoverImage,
    department: "Management",
    order: index + 1,
  })),
  projects: ProjectsFullData.map((project, index) => {
    const highlights = getProjectHighlights(project);
    const link = project.link || project.href || "";
    const thumbnailImage = projectImageUrl(project.thumbnailImage || project.thumbnail);
    const screenshots = (Array.isArray(project.screenshots) ? project.screenshots : [])
      .map(projectImageUrl)
      .filter(Boolean)
      .slice(0, 4);
    const featureGroups = Array.isArray(project.featureGroups) && project.featureGroups.length
      ? project.featureGroups.slice(0, 4).map((group) => ({
          ...group,
          features: (Array.isArray(group.features) ? group.features : []).slice(0, 3).map((feature) => ({
            ...feature,
            image: projectImageUrl(feature.image),
          })),
        }))
      : Array.from({ length: Math.ceil(highlights.length / 3) }, (_, groupIndex) => ({
          features: highlights.slice(groupIndex * 3, groupIndex * 3 + 3),
        }));

    return {
      id: `legacy-project-${project.id ?? index + 1}`,
      name: project.name || project.title,
      title: project.name || project.title,
      category: project.category || "",
      // The public project detail page shows these values as its defaults.
      status: project.status || "Completed",
      year: project.year || 2026,
      client: project.client || "",
      description: project.description || "",
      link,
      href: link,
      thumbnailImage,
      thumbnail: thumbnailImage,
      video: projectImageUrl(project.video),
      screenshots,
      features: highlights,
      featureGroups,
      order: index + 1,
    };
  }),
  serviceCategories: categories,
  services,
};

export const LEGACY_HOME = {
  hero: {
    headline: "Digital Products That Move Your Business Forward.",
    subHeadline: "Websites, apps, and software built to grow your business.",
    ctaPrimary: "Start a Project",
    ctaPrimaryLink: "/contact",
    ctaSecondary: "View Our Expertise",
    ctaSecondaryLink: "/services",
    skills: ["Web Engineering", "UI/UX Craft", "Mobile Apps", "Software Development"],
  },
  stats: { stats: [{ label: "Success projects completed", value: "27+" }, { label: "Customer satisfaction rate", value: "95%" }] },
  about_snippet: { title: AboutData.heading, highlight: AboutData.highlight, body: [AboutData.description.strong, AboutData.description.span1, AboutData.description.span2, AboutData.description.span3].join(" "), image: AboutData.image, ctaLabel: "Learn More", ctaLink: "/about" },
  services_snippet: { title: ServicesData.Title, galleryTitle: "Services We Offer", ctaLabel: "Get in touch", subtitle: "Websites, mobile apps, design and online stores for businesses.", highlights: ServicesData.ServicesList.map((service) => ({ icon: "", title: service.title, description: service.tags.join(", "), image: service.image })) },
  projects_snippet: {
    topHead: ProjectsData.topHead,
    title: ProjectsData.heading,
    subtitle: ProjectsData.description,
    ctaLabel: "Our Projects",
    ctaLink: "/projects",
  },
  testimonials: { title: "Testimonials", items: testimonials.map((item) => ({ name: item.name.split(/[—–-]/)[0].trim(), company: item.name, quote: item.h1, avatar: typeof item.img === "string" ? item.img : "" })) },
  cta_banner: { title: CTAData.heading, subtitle: CTAData.description, ctaLabel: CTAData.button.label, ctaLink: CTAData.button.link },
  seo: { metaTitle: "Syed Tech Company (STC) | Software & Digital Solutions", metaDescription: "Syed Tech Company builds custom software, websites, mobile applications, and digital experiences for businesses.", metaKeywords: "Syed Tech Company, software development, custom software, web development, mobile app development, UI UX design, digital products, Bannu" },
};

export const LEGACY_ABOUT = {
  hero: { title: "About Us", subtitle: "Where hands-on technology training and custom software engineering come together in Bannu.", heroImage: "/assets/hero.png" },
  story: { title: "Starting small to shaping digital experiences", body: "SSIB IT Institute was started with a simple goal: to provide practical, skill-based education and useful digital solutions.\nOur focus is hands-on practice, real projects, and helping people build confidence with modern technology.", founded: "2018", location: "Bannu, Pakistan" },
  mission_vision: { missionTitle: "Our Mission", missionBody: "Build practical digital products and make useful technology skills accessible.", visionTitle: "Our Vision", visionBody: "Help people and businesses grow through thoughtful technology." },
  values: { title: "What We Stand For", subtitle: "Practical experiences shaped around real goals.", values: cardsData.map((card) => ({ icon: card.Icon, title: card.name, description: card.description })) },
  stats: { items: [{ value: "50+", label: "Projects", caption: "Delivered for real needs" }, { value: "95%", label: "Satisfaction", caption: "Built through collaboration" }] },
  seo: { metaTitle: "About Syed Tech Company (STC)", metaDescription: "Meet the team and learn about Syed Tech Company." },
};

export const LEGACY_CONTACT = {
  phone: "+92 319 162469",
  whatsapp: "+92 321 3268095",
  address: "Bannu, KPK, Pakistan",
  mapEmbedUrl: "https://www.google.com/maps?q=32.98346808626968,70.48658987237324&z=15&output=embed",
  heroTitle: "Let’s talk about your next project.",
  heroSubtitle: "Tell us what you want to build or improve. We’ll listen to your goals and help you find a practical next step.",
  formTitle: "Tell us about your project",
  formSuccessMessage: "Thanks. Your message has been sent.",
  faqTitle: FAQData.heading,
  faqSubtitle: FAQData.subtitle,
  faqCtaLabel: "Talk to Our Team",
  faqs: FAQData.items,
};

export const LEGACY_SERVICE_PAGE = {
  pageTitle: "Services",
  pageSubtitle: "Technology services shaped around your business goals.",
  galleryTitle: "Services We Offer",
  gallerySubtitle: "Explore our services and choose the right fit for your next project.",
  folderTitle: "Explore Service Categories",
  contactLabel: "Contact us",
  ctaTitle: CTAData.heading,
  ctaSubtitle: CTAData.description,
};
