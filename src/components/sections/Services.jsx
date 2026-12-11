import { useState } from "react";
import { ArrowBtn } from "../UI/ArrowBtn";
import { SecHeading } from "../UI/Secheading";
import { ServicesData } from "../../constants/HomeData.js";
import { useFirestoreCollection, useFirestoreDocument } from "../../lib/firestore.js";
import { FaChevronDown } from "react-icons/fa";

const VISIBLE_TAGS = 3;

// ─── Service Row ─────────────────────────────────────────────────────
const ServiceRow = ({
    service,
    isExpanded,
    onPointerEnter,
    onPointerLeave,
    onClick,
}) => (
    <div
        role="button"
        tabIndex={0}
        aria-expanded={isExpanded}
        className="w-full relative overflow-hidden border-b border-gray-200 cursor-pointer group"
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        onClick={onClick}
        onKeyDown={(event) => {
            if (event.target !== event.currentTarget) return;
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onClick();
            }
        }}
    >
        {/* Background Fill */}
        <div
            className="absolute inset-0 bg-secondary z-0 transition-transform duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
                transform: isExpanded ? "translateY(0%)" : "translateY(100%)",
            }}
        />

        {/* Content */}
        <div className="relative grid z-10 py-2 md:py-3">

            {/* ── TOP ROW ── */}
            <div className="flex items-center justify-between gap-2 sm:gap-4 px-3 py-3 sm:py-4 sm:px-4">

                {/* LEFT: NUMBER + TITLE */}
                <div className="flex items-center gap-3 sm:gap-6 min-w-0">

                    {/* NUMBER */}
                    <span className="text-base sm:text-xl font-medium shrink-0">
                        {service.icon || service.number}
                    </span>

                    {/* TITLE */}
                    <h3 className="text-base sm:text-xl md:text-2xl font-medium text-text-dark truncate">
                        {service.title}
                    </h3>
                </div>

                {/* RIGHT: ICON */}
                <div className="relative shrink-0 w-7 h-7 sm:w-8 sm:h-8">

                    <span className="absolute right-0 sm:right-4 flex items-center justify-center">
                        <ArrowBtn
                            Icon={FaChevronDown}
                            className={`service-toggle ${isExpanded ? "is-expanded" : ""}`}
                            tabIndex={-1}
                            aria-hidden="true"
                        />
                    </span>
                </div>
            </div>

            {/* ── EXPANDED CONTENT ── */}
            <div
                className="overflow-hidden transition-all duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                    maxHeight: isExpanded ? "420px" : "0px",
                    opacity: isExpanded ? 1 : 0,
                }}
            >
                <div
                    className="flex flex-col items-center justify-center gap-4 px-3 pt-3 pb-2 sm:flex-row sm:px-0"
                >

                    {/* IMAGE */}
                    <div className="h-27.5 w-full max-w-55 rounded-xl overflow-hidden">
                        <img
                            src={service.image}
                            alt={service.title}
                            className="w-full h-full object-cover"
                            loading="lazy"
                        />
                    </div>

                    {/* TAGS */}
                    <div className="flex w-full flex-col items-center gap-3 sm:items-start">

                        <p className="text-xl font-thin uppercase tracking-widest text-text-dark">
                            Categories
                        </p>

                        <div className="flex flex-wrap items-center justify-center gap-2">
                            {service.tags.slice(0, VISIBLE_TAGS).map((tag) => (
                                <span
                                    key={tag}
                                    className="
                                    px-3 py-1 rounded-lg bg-gray-100
                                 text-text-muted text-medium"
                                >
                                    {tag}
                                </span>
                            ))}
                        </div>


                    </div>



                </div>
            </div>
        </div>
    </div>
);

// ─── Services Section ────────────────────────────────────────────────
const Services = () => {
    const serviceRows = useFirestoreCollection("services", ServicesData.ServicesList);
    const home = useFirestoreDocument("homeSections/main") || {};
    const section = home.services_snippet || {};
    const highlights = Array.isArray(section.highlights) && section.highlights.length ? section.highlights : null;
    const sourceRows = highlights || serviceRows.filter((service) => service.status !== "Archived");
    const services = sourceRows.map((item, index) => ({
        ...item,
        id: item.id || item.slug || index,
        number: item.number || `(${String(index + 1).padStart(2, "0")})`,
        title: item.title || item.name,
        image: item.image || item.thumbnailImage || "",
        tags: item.tags || (item.features?.length ? item.features.map((feature) => typeof feature === "string" ? feature : feature.title).filter(Boolean) : item.description ? [item.description] : []),
    }));
    const [hoveredId, setHoveredId] = useState(null);
    const [activeId, setActiveId] = useState(null);

    // Hover opens a row for mouse users only. On touch screens a tap fires a
    // synthetic "enter" as well, which used to keep the row stuck open.
    const handleMouseEnter = (event, id) => {
        if (event.pointerType === "mouse") setHoveredId(id);
    };
    const handleMouseLeave = (event) => {
        if (event.pointerType === "mouse") setHoveredId(null);
    };

    const handleClick = (id) => {
        setActiveId((prev) => (prev === id ? null : id));
    };

    const isExpanded = (id) =>
        hoveredId === id || activeId === id;

    return (
        <section className="services-section bg-white py-8 lg:py-10 px-4">
            <div className="max-w-330 mx-auto">

                {/* HEADER */}
                <div className="mb-5">
                    <ArrowBtn
                        label="Our Services"
                        className="services-intro-cta"
                        iconBg="bg-black"
                        iconColor="text-white"
                        textColor="text-black"
                        padding="px-2 py-2"
                        hoverBtnBg="hover:bg-white"
                        hoverIconBg="group-hover:bg-black"
                        hoverTextColor="group-hover:text-black"
                        to="/services"
                    />
                </div>

                <div className="mb-6">
                <SecHeading title={section.title || ServicesData.Title} />
                {section.subtitle && <p className="mt-2 max-w-2xl text-sm text-text-label">{section.subtitle}</p>}
                </div>

                {/* SERVICES LIST */}
                <div className="w-full">
                    {services.map((service) => (
                        <ServiceRow
                            key={service.id}
                            service={service}
                            isExpanded={isExpanded(service.id)}
                            onPointerEnter={(event) => handleMouseEnter(event, service.id)}
                            onPointerLeave={handleMouseLeave}
                            onClick={() => handleClick(service.id)}
                        />
                    ))}
                </div>

            </div>
        </section>
    );
};

export default Services;
