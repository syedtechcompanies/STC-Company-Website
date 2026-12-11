import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Code2, ShoppingCart, Smartphone, WandSparkles } from "lucide-react";
import { demoServiceDetails, demoServices } from "../../constants/demoData.js";
import { useFirestoreCollection } from "../../lib/firestore.js";

const CATEGORY_ICONS = [Code2, Smartphone, WandSparkles, ShoppingCart];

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
        images: service.gallery || [service.image].filter(Boolean),
        benefits: service.features || [],
        whyTake: service.fullDescription,
      }]))
    : demoServiceDetails;
  const [selectedId, setSelectedId] = useState(demoServices[0]?._id);
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const selected = categories.find((item) => item._id === selectedId) ?? categories[0];
  const subService = selected?.subCategories?.find((item) => item.id === selectedServiceId) || selected?.subCategories?.[0];
  const details = subService ? detailsById[subService.id] : null;

  useEffect(() => {
    if (categories.length && !categories.some((category) => category._id === selectedId)) setSelectedId(categories[0]._id);
    if (selected?.subCategories?.length && !selected.subCategories.some((item) => item.id === selectedServiceId)) setSelectedServiceId(selected.subCategories[0].id);
  }, [categories, selectedId, selected, selectedServiceId]);

  if (!selected || !subService) return null;

  return (
    <section id="services-folders" className="bg-white px-4 pb-20 pt-8 sm:px-6 lg:px-8 lg:pb-24">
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

        <article className="grid min-h-[360px] gap-8 rounded-[26px] border border-[#e1e8f0] bg-white p-7 sm:p-9 md:grid-cols-[minmax(0,1fr)_minmax(240px,360px)] md:items-center md:p-10">
          <div className="flex flex-col items-start">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">
              {`Service ${String(categories.indexOf(selected) + 1).padStart(2, "0")}`}
            </span>
            <h2 className="mt-3 text-2xl font-semibold leading-tight tracking-tight text-[#101729] sm:text-3xl">
              {selected.title}
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-6 text-slate-600 sm:text-base">
              {details?.subtitle ?? `Explore our ${selected.title.toLowerCase()} services, planned around your business needs.`}
            </p>
            <span className="mt-4 inline-flex rounded-full border border-[#d8e0eb] px-3 py-1 text-xs text-slate-700">
              {subService.title}
            </span>
            {selected.subCategories.length > 1 && <div className="mt-4 flex flex-wrap gap-2">
              {selected.subCategories.map((item) => <button key={item.id} type="button" onClick={() => setSelectedServiceId(item.id)} aria-pressed={subService.id === item.id} className={`rounded-full px-3 py-1 text-xs ${subService.id === item.id ? "bg-[#101729] text-white" : "bg-slate-100 text-slate-700"}`}>{item.title}</button>)}
            </div>}
            <Link
              to={`/services/${subService.id}/${selected._id}`}
              className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#101729] px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              View service
            </Link>
          </div>

          <div className="relative min-h-[260px] overflow-hidden rounded-2xl bg-[#fff3c4] md:min-h-[330px]">
            {details?.images?.[0] ? (
              <img
                src={details.images[0]}
                alt={`${selected.title} service`}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover"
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
