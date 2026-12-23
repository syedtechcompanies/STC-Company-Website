import { Check, Code2, Palette, ShoppingCart, Smartphone } from "lucide-react";
import { useFirestoreCollection, useFirestoreDocument } from "../../lib/firestore.js";
import { ArrowBtn } from "../UI/ArrowBtn.jsx";

const icons = [Code2, Smartphone, Palette, ShoppingCart];

export default function ServicesFolders() {
  const categories = useFirestoreCollection("serviceCategories");
  const services = useFirestoreCollection("services");
  const settings = useFirestoreDocument("servicePage/main") || {};

  const rows = categories
    .flatMap((category, categoryIndex) =>
      services
        .filter((service) => service.categoryId === category.id && service.status !== "Archived")
        .map((service) => ({ ...service, Icon: icons[categoryIndex % icons.length], category }))
    )
    .filter((service) => service.name);

  if (!rows.length) return null;

  return (
    <section
      id="services-folders"
      className="bg-white px-4 pb-24 pt-[46px] sm:px-8 lg:px-10 lg:pt-[62px]"
    >
      <div className="mx-auto max-w-[1720px] space-y-24 lg:space-y-32">
        {rows.map((service, index) => {
          const Icon = service.Icon;
          const reverse = index % 2 === 1;
          const image = service.image || service.gallery?.[0];
          const benefits = (service.features || [])
            .map((item) => (typeof item === "string" ? item : item?.title))
            .filter(Boolean)
            .slice(0, 4);

          return (
            <article
              key={service.id}
              className="grid items-center justify-center gap-10 lg:grid-cols-[repeat(2,minmax(0,530px))] lg:gap-x-[200px]"
            >
              {/* Image */}
              <div className={`relative mx-auto w-full max-w-[530px] ${reverse ? "lg:order-2" : ""}`}>
                <span className="absolute left-[10px] top-[10px] z-10 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#172033] shadow-[0_8px_18px_rgba(15,23,42,0.12)]">
                  <Icon className="h-4 w-4 text-[#2860bf]" />
                  Service {String(index + 1).padStart(2, "0")}
                </span>

                {image ? (
                  <img
                    src={image}
                    alt={`${service.name} illustration`}
                    className="aspect-[5/3] w-full rounded-2xl border border-[#dbe4f0] object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="grid aspect-[5/3] w-full place-items-center rounded-2xl border border-[#dbe4f0] bg-[#e8f0ff] text-center text-[#48628a]">
                    {service.name} image
                  </div>
                )}
              </div>

              {/* Text */}
              <div className="mx-auto w-full min-w-0 max-w-[530px]">
                <div className="mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-[#eaf2ff] text-[#2860bf]">
                  <Icon className="h-6 w-6" />
                </div>

                <h2 className="text-4xl font-bold leading-tight tracking-[-.04em] text-[#11192d] sm:text-5xl">
                  {service.name}
                </h2>

                <p className="mt-5 text-lg leading-8 text-[#64738d]">
                  {service.shortDescription ||
                    service.fullDescription ||
                    `Explore ${service.name.toLowerCase()} services.`}
                </p>

                <ul className="mt-6 space-y-3">
                  {(benefits.length ? benefits : ["Built for Your Goals"]).map((item) => (
                    <li key={item} className="flex items-center gap-3 font-semibold text-[#172033]">
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#2d64bd] text-white">
                        <Check className="h-3.5 w-3.5" strokeWidth={3} />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>

                <ArrowBtn
                  label={settings.contactLabel || "Contact us"}
                  to={`/contact?service=${encodeURIComponent(service.name)}`}
                  className="mt-7 !min-h-13 !px-5 text-sm"
                />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}