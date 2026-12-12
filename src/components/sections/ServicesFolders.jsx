import { useEffect, useState } from "react";
import {
  Check,
  Code2,
  ShoppingCart,
  Smartphone,
  WandSparkles,
} from "lucide-react";
import { demoServiceDetails, demoServices } from "../../constants/demoData.js";
import { useFirestoreCollection } from "../../lib/firestore.js";
import { ArrowBtn } from "../UI/ArrowBtn.jsx";

const CATEGORY_ICONS = [Code2, Smartphone, WandSparkles, ShoppingCart];
const SERVICE_TAGS = {
  "website-development": ["HTML", "CSS", "JavaScript", "React", "PHP", "WordPress"],
  "desktop-development": ["C#", "Java", "Python", "Electron", "SQL"],
  "android-development": ["Kotlin", "Java", "Android Studio", "Firebase"],
  "ui-ux": ["Figma", "Wireframes", "Prototypes", "Design Systems"],
};

const ServicesFolders = () => {
  const savedCategories = useFirestoreCollection("serviceCategories", []);
  const savedServices = useFirestoreCollection("services", []);
  const categories = savedCategories.length
    ? savedCategories.map((category) => ({
        ...category,
        _id: category.id,
        title: category.name,
        thumbnail: category.icon,
        subCategories: savedServices.filter((service) => service.categoryId === category.id && service.status !== "Archived").map((service) => ({
          ...service,
          id: service.slug || service.id,
          title: service.name,
        })),
      })).filter((category) => category.subCategories.length)
    : demoServices;
  const detailsById = savedServices.length
    ? Object.fromEntries(savedServices.map((service) => [service.slug || service.id, {
        ...service,
        title: service.name,
        subtitle: service.shortDescription,
        about: service.fullDescription,
        description: service.fullDescription,
        images: [service.image || service.gallery?.[0]].filter(Boolean),
        benefits: service.features || [],
        tags: service.tags || [],
        whyTake: service.fullDescription,
      }]))
    : demoServiceDetails;
  const [selectedId, setSelectedId] = useState(demoServices[0]?._id);
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const selected = categories.find((item) => item._id === selectedId) ?? categories[0];
  const subService = selected?.subCategories?.find((item) => item.id === selectedServiceId) || selected?.subCategories?.[0];
  const details = subService ? detailsById[subService.id] : null;
  const subServiceIndex = selected?.subCategories?.findIndex((item) => item.id === subService?.id) ?? 0;
  const serviceNumber = subService?.number || String(subServiceIndex + 1).padStart(2, "0");
  const tags = details?.tags?.length ? details.tags : SERVICE_TAGS[subService?.id] || [subService?.title];
  const benefits = (details?.benefits || []).map((item) => typeof item === "string" ? item : item?.title).filter(Boolean);
  const contactService = details?.title ?? subService?.title ?? selected?.title ?? "Service";

  useEffect(() => {
    if (categories.length && !categories.some((category) => category._id === selectedId)) setSelectedId(categories[0]._id);
    if (selected?.subCategories?.length && !selected.subCategories.some((item) => item.id === selectedServiceId)) setSelectedServiceId(selected.subCategories[0].id);
  }, [categories, selectedId, selected, selectedServiceId]);

  if (!selected || !subService) return null;

  return (
    <section id="services-folders" className="bg-[#eef3fb] px-4 pb-20 pt-8 sm:px-6 lg:px-8 lg:pb-24">
      <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-[300px_minmax(0,1fr)] md:gap-8">
        <nav aria-label="Service categories" className="flex flex-col gap-2">
          {categories.map((category, index) => {
            const Icon = CATEGORY_ICONS[index] ?? Code2;
            const isSelected = category._id === selected._id;

            return (
              <button
                key={category._id}
                type="button"
                onClick={() => setSelectedId(category._id)}
                aria-pressed={isSelected}
                className={`flex min-h-[52px] items-center gap-3 rounded-2xl px-4 text-left text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
                  isSelected
                    ? "bg-[#101729] text-white"
                    : "bg-[#f0f4f8] text-[#101729] hover:bg-[#e5edf7]"
                }`}
              >
                <Icon className={`h-5 w-5 shrink-0 ${isSelected ? "text-white" : "text-blue-600"}`} strokeWidth={1.8} />
                <span>{category.title}</span>
              </button>
            );
          })}
        </nav>

        <article className="grid min-h-[520px] gap-8 rounded-[32px] bg-white p-7 shadow-[0_22px_45px_rgba(15,23,42,0.10)] sm:p-9 md:grid-cols-[minmax(0,1fr)_minmax(240px,360px)] md:items-center md:p-10">
          <div className="flex min-w-0 flex-col items-start">
            <span className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-blue-600">
              <span className="h-px w-9 bg-blue-600" aria-hidden="true" />
              {`Service ${serviceNumber}`}
            </span>
            <h2 className="mt-6 text-3xl font-bold leading-[1.05] tracking-[-0.04em] text-[#101729] sm:text-4xl lg:text-[46px]">
              {details?.title ?? subService.title}
            </h2>
            <p className="mt-5 max-w-lg text-base leading-7 text-[#49617f] sm:text-lg">
              {details?.subtitle ?? `Explore our ${selected.title.toLowerCase()} services, planned around your business needs.`}
            </p>
            <ul className="mt-6 space-y-3">
              {benefits.slice(0, 5).map((benefit) => (
                <li key={benefit} className="flex items-center gap-3 text-base font-semibold text-[#101729] sm:text-lg">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#dceaff] text-blue-600">
                    <Check className="h-4 w-4" strokeWidth={3} />
                  </span>
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-2">
              {tags.filter(Boolean).map((tag) => (
                <span key={tag} className="rounded-full border border-[#d9e3ef] bg-[#f7f9fc] px-4 py-2 text-sm text-[#49617f]">
                  {tag}
                </span>
              ))}
            </div>
            <ArrowBtn
              label="Contact us"
              to={`/contact?service=${encodeURIComponent(contactService)}`}
              className="mt-6 !min-h-12 !gap-2 !px-4 !py-1 text-sm [&_.site-cta-icon]:!h-8 [&_.site-cta-icon]:!w-8"
            />
          </div>

          <div className="relative h-[320px] overflow-hidden rounded-[28px] border-0 bg-[#fff3c4] md:h-[394px]">
            {details?.images?.[0] ? (
              <img
                src={details.images[0]}
                alt={`${selected.title} service`}
                loading="lazy"
                className="absolute inset-0 h-full w-full border-0 object-cover"
              />
            ) : (
              <div className="grid h-full min-h-[220px] place-items-center text-sm text-slate-600">Service image</div>
            )}
          </div>
        </article>
      </div>
    </section>
  );
};

export default ServicesFolders;
