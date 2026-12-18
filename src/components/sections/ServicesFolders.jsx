import { useEffect, useState } from "react";
import { Check, ChevronDown, ChevronRight } from "lucide-react";
import { useFirestoreCollection, useFirestoreDocument } from "../../lib/firestore.js";
import { ArrowBtn } from "../UI/ArrowBtn.jsx";
import ServiceCategoryIcon from "../common/ServiceCategoryIcon.jsx";

const ServicesFolders = () => {
  const savedCategories = useFirestoreCollection("serviceCategories");
  const savedServices = useFirestoreCollection("services");
  const pageSettings = useFirestoreDocument("servicePage/main") || {};
  const categories = savedCategories.map((category) => ({
    ...category,
    _id: category.id,
    title: category.name,
    subCategories: savedServices
      .filter((service) => service.categoryId === category.id && service.status !== "Archived")
      .map((service) => ({ ...service, id: service.slug || service.id, title: service.name })),
  })).filter((category) => category.subCategories.length);
  const defaultCategory = categories.find((category) => (category.title || "").trim().toLowerCase() === "web development") ?? categories[0];
  const detailsById = Object.fromEntries(savedServices.map((service) => [service.slug || service.id, {
    ...service,
    title: service.name,
    subtitle: service.shortDescription,
    about: service.fullDescription,
    description: service.fullDescription,
    images: [service.image || service.gallery?.[0]].filter(Boolean),
    benefits: service.features || [],
    tags: service.tags || [],
  }]));

  const [selectedId, setSelectedId] = useState("");
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const selected = categories.find((item) => item._id === selectedId) ?? defaultCategory;
  const subService = selected?.subCategories?.find((item) => item.id === selectedServiceId) || selected?.subCategories?.[0];
  const details = subService ? detailsById[subService.id] : null;
  const benefits = (details?.benefits || []).map((item) => typeof item === "string" ? item : item?.title).filter(Boolean);
  const tags = (details?.tags || []).filter(Boolean);
  const contactService = details?.title ?? subService?.title ?? selected?.title ?? "Service";

  useEffect(() => {
    if (categories.length && !categories.some((category) => category._id === selectedId)) {
      setSelectedId(defaultCategory._id);
    }
    if (selected?.subCategories?.length && !selected.subCategories.some((item) => item.id === selectedServiceId)) {
      setSelectedServiceId(selected.subCategories[0].id);
    }
  }, [categories, defaultCategory, selectedId, selected, selectedServiceId]);

  if (!selected || !subService) return null;

  const chooseCategory = (category) => {
    setSelectedId(category._id);
    setSelectedServiceId(category.subCategories[0]?.id || "");
  };

  return (
    <section id="services-folders" className="bg-white px-3 pb-14 pt-7 sm:px-6 sm:pb-20 sm:pt-10 lg:px-8 lg:pb-24 lg:pt-14">
      <div className="mx-auto grid max-w-7xl items-start gap-4 sm:gap-5 md:grid-cols-[280px_minmax(0,1fr)] lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-7">
        <nav aria-label="Service categories" className="rounded-[28px] border border-[#e2eaf4] bg-white p-3 shadow-[0_14px_36px_rgba(15,23,42,0.06)] md:sticky md:top-24">
          <div className="flex items-center justify-between px-3 pb-3 pt-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#74839a]">Explore</p>
              <h2 className="mt-1 text-sm font-bold text-[#101729]">Our services</h2>
            </div>
            <span className="rounded-full bg-[#eef3fb] px-2.5 py-1 text-xs font-bold text-[#49617f]">{String(categories.length).padStart(2, "0")}</span>
          </div>
          <div className="grid grid-cols-2 gap-2 pb-1 md:flex md:flex-col md:overflow-visible">
            {categories.map((category, index) => {
              const isSelected = category._id === selected._id;
              return (
                <div key={category._id} className={`min-w-0 ${isSelected ? "col-span-2 pb-2" : "col-span-1"} md:col-span-1 md:w-full`}>
                <button
                  key={category._id}
                  type="button"
                  onClick={() => chooseCategory(category)}
                  aria-pressed={isSelected}
                  className={`group relative flex min-h-[100px] min-w-0 flex-col items-start gap-2.5 rounded-2xl px-2.5 py-3 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 sm:px-3 md:min-h-[68px] md:flex-row md:items-center md:gap-3 md:px-3.5 ${
                    isSelected
                      ? "bg-[#101729] text-white shadow-[0_10px_24px_rgba(16,23,41,0.18)]"
                      : "bg-white text-[#26354c] hover:bg-[#f4f7fc]"
                  }`}
                >
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-colors md:h-10 md:w-10 ${isSelected ? "bg-white/10 text-[#9fc2ff]" : "bg-[#edf3fc] text-[#4169ad] group-hover:bg-[#e3edfc]"}`}>
                    {category.iconEmoji && !category.iconName
                      ? <span className="text-lg leading-none" aria-hidden="true">{category.iconEmoji}</span>
                      : <ServiceCategoryIcon category={category} index={index} className="h-5 w-5" />}
                  </span>
                  <span className="min-w-0 w-full flex-1 pr-3 md:w-auto md:pr-0">
                    <span className="line-clamp-2 break-words text-[12px] font-semibold leading-4 sm:text-sm md:line-clamp-1 md:truncate">{category.title}</span>
                    <span className={`mt-1 block text-[10px] sm:text-xs ${isSelected ? "text-white/65" : "text-[#8290a5]"}`}>
                      {category.subCategories.length} service{category.subCategories.length === 1 ? "" : "s"}
                    </span>
                  </span>
                  <ChevronRight className={`absolute right-2.5 top-3 h-3.5 w-3.5 shrink-0 transition-transform md:static md:h-4 md:w-4 ${isSelected ? "translate-x-0.5 text-white/75" : "text-[#a0adbd] group-hover:translate-x-0.5"}`} />
                </button>
                {isSelected && (
                  <div className="mt-3 rounded-2xl border border-[#e7edf6] bg-[#f8faff] p-2.5 shadow-[0_6px_18px_rgba(41,72,118,0.04)] sm:p-3">
                    <p className="mb-2 flex items-center justify-between px-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#74839a]">
                      <span>Services</span>
                      <ChevronDown className="h-3.5 w-3.5 text-[#91a1b7]" />
                    </p>
                    <div className="space-y-0.5">
                      {category.subCategories.map((service, serviceIndex) => {
                        const activeService = service.id === subService.id;
                        return (
                          <button
                            key={service.id}
                            type="button"
                            onClick={() => setSelectedServiceId(service.id)}
                            aria-pressed={activeService}
                            className={`flex min-h-10 w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs leading-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:px-3 ${activeService ? "bg-[#eaf1ff] font-bold text-[#2455a5]" : "text-[#61728b] hover:bg-[#f4f7fc]"}`}
                          >
                            <span className="shrink-0 text-[10px] font-bold text-[#8b98aa]">{String(serviceIndex + 1).padStart(2, "0")}</span>
                            <span className="truncate">{service.title}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
                </div>
              );
            })}
          </div>
        </nav>

        <article className="min-w-0 overflow-hidden rounded-[24px] border border-white bg-white p-[15px] shadow-[0_20px_48px_rgba(15,23,42,0.08)] sm:rounded-[32px] lg:rounded-[36px]">
          {false && selected.subCategories.length > 1 && (
            <nav aria-label={`${selected.title} services`} className="border-b border-[#edf1f7] px-4 py-3.5 sm:px-7 sm:py-4 lg:px-10">
              <div className="mb-2 flex items-center justify-between gap-2 text-xs font-semibold text-[#7b899d]">
                <span>Services in {selected.title}</span>
                {selected.subCategories.length > 2 && <span className="shrink-0 text-[10px] font-medium sm:hidden">Swipe to browse →</span>}
              </div>
              <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible">
              {selected.subCategories.map((service, index) => {
                const active = service.id === subService.id;
                return (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => setSelectedServiceId(service.id)}
                    aria-pressed={active}
                    className={`inline-flex min-h-10 max-w-[72vw] shrink-0 items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:max-w-52 ${active ? "bg-[#101729] text-white" : "bg-[#f2f5fa] text-[#53647c] hover:bg-[#e7edf6]"}`}
                  >
                    <span className={`text-[10px] ${active ? "text-[#a9c8ff]" : "text-[#8b98aa]"}`}>{String(index + 1).padStart(2, "0")}</span>
                    <span className="truncate">{service.title}</span>
                  </button>
                );
              })}
              </div>
            </nav>
          )}

          <div className="grid gap-5 p-4 sm:gap-6 sm:p-6 md:min-h-[430px] md:grid-cols-[minmax(0,1.05fr)_minmax(250px,0.95fr)] md:items-center md:gap-6 md:px-8 md:py-5 lg:px-10 lg:py-5">
            <div className="flex min-w-0 flex-col items-start py-2 md:-translate-y-4 md:translate-x-[15px] md:py-2">
              <h2 className="max-w-2xl text-3xl font-bold leading-[1.06] tracking-[-0.045em] text-[#101729] sm:text-4xl lg:text-[48px]">
                {details?.title ?? subService.title}
              </h2>
              {(details?.subtitle || details?.about) && (
                <p className={`mt-3 max-w-xl text-[15px] leading-6 text-[#5e6d83] sm:mt-4 sm:text-lg sm:leading-8 ${details?.subtitle ? "" : "line-clamp-4"}`}>
                  {details?.subtitle || details?.about}
                </p>
              )}

              {benefits.length > 0 && (
                <ul className="mt-6 space-y-2.5 sm:space-y-3">
                  {benefits.slice(0, 4).map((benefit, index) => (
                    <li key={`${benefit}-${index}`} className="flex items-start gap-3 text-sm font-semibold leading-6 text-[#26354c] sm:text-base">
                      <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#e8f0ff] text-[#3d73da]">
                        <Check className="h-3.5 w-3.5" strokeWidth={3} />
                      </span>
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              )}

              {tags.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {tags.slice(0, 5).map((tag) => (
                    <span key={tag} className="rounded-full border border-[#e4eaf3] bg-[#f8faff] px-3 py-1.5 text-xs font-medium text-[#64748b]">{tag}</span>
                  ))}
                  </div>
                )}

              <ArrowBtn
                label={pageSettings.contactLabel || "Discuss your project"}
                to={`/contact?service=${encodeURIComponent(contactService)}`}
                className="mt-6 !min-h-12 !gap-2 !px-4 !py-1 text-sm sm:mt-7 [&_.site-cta-icon]:!h-8 [&_.site-cta-icon]:!w-8"
              />
            </div>

            <div className="relative isolate -mx-1 flex h-[230px] items-center justify-center sm:h-[290px] md:mx-0 md:h-[380px]">
              <div aria-hidden="true" className="pointer-events-none absolute inset-[10%] -z-10 rounded-full bg-[radial-gradient(circle,rgba(77,131,237,0.16)_0%,rgba(77,131,237,0.06)_45%,transparent_72%)] blur-2xl" />
              <div aria-hidden="true" className="pointer-events-none absolute right-[12%] top-[10%] -z-10 h-[72%] w-[72%] rounded-full border border-[#eaf0f8]" />
              {details?.images?.[0] ? (
                <img
                  key={details.images[0]}
                  src={details.images[0]}
                  alt={`${details?.title || selected.title} illustration`}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-contain p-2 drop-shadow-[0_24px_32px_rgba(34,54,88,0.14)] sm:p-4 md:h-[calc(100%+10px)] md:w-[calc(100%+10px)] md:scale-110"
                />
              ) : (
                <div className="grid h-28 w-28 place-items-center rounded-full bg-[#edf3ff] text-[#8daeea] sm:h-36 sm:w-36">
                  <ServiceCategoryIcon category={selected} className="h-12 w-12 sm:h-16 sm:w-16" strokeWidth={1.2} />
                </div>
              )}
              <span aria-hidden="true" className="pointer-events-none absolute bottom-[12%] left-[12%] h-2.5 w-2.5 rounded-full bg-[#6c93e9]/55" />
              <span aria-hidden="true" className="pointer-events-none absolute right-[8%] top-[24%] h-1.5 w-1.5 rounded-full bg-[#9bb7eb]" />
            </div>
          </div>
        </article>
      </div>
    </section>
  );
};

export default ServicesFolders;
