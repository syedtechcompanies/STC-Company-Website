import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, X } from "lucide-react";
import { ProjectsFullData } from "../constants/demoData.js";
import { useFirestoreCollection } from "../lib/firestore.js";

const imageColors = ["#e1e8ff", "#fff3c8", "#ddf9e8", "#fbe6f2"];

function FeatureList({ features, startIndex }) {
  return (
    <div className="w-full">
      {features.map((feature, index) => {
        const number = startIndex + index + 1;
        return (
          <article
            key={feature?._id || `${feature?.title || "feature"}-${number}`}
            className="grid grid-cols-[26px_minmax(0,1fr)] gap-3 border-t border-slate-200 py-4 first:pt-3"
          >
            <span className="pt-0.5 text-xs font-bold text-black">
              {String(number).padStart(2, "0")}
            </span>
            <div>
              <h2 className="text-[15px] font-semibold leading-snug text-slate-900 sm:text-base">
                {feature?.title || "Project feature"}
              </h2>
              {feature?.caption && (
                <p className="mt-1 text-sm leading-[1.65] text-slate-600">
                  {feature.caption}
                </p>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}

function ProjectImage({ src, name, index, onOpen }) {
  if (src) {
    return (
      <button
        type="button"
        onClick={() => onOpen(src, `${name} project view ${index + 1}`)}
        className="group block w-full cursor-zoom-in rounded-[20px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-4"
        aria-label={`Enlarge ${name} project image ${index + 1}`}
      >
        <img
          src={src}
          alt={`${name} project view ${index + 1}`}
          loading="lazy"
          className="aspect-[4/3] w-full rounded-[20px] object-cover transition-transform duration-300 group-hover:scale-[1.015]"
        />
      </button>
    );
  }

  return (
    <div
      className="flex aspect-[4/3] w-full items-center justify-center rounded-[20px] px-5 text-center text-sm text-slate-600"
      style={{ backgroundColor: imageColors[index % imageColors.length] }}
      role="img"
      aria-label={`${name} project image ${index + 1}`}
    >
      Project image {index + 1}
    </div>
  );
}

export default function ProjectDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lightbox, setLightbox] = useState(null);
  const projects = useFirestoreCollection("projects", ProjectsFullData);
  const project = projects.find(
    (item) =>
      String(item.id ?? item._id) === id ||
      item.href?.split("/").filter(Boolean).pop() === id ||
      item.name?.toLowerCase().replaceAll(" ", "-") === id
  );

  const featureSections = useMemo(() => {
    const screenshots = Array.isArray(project?.screenshots)
      ? project.screenshots
          .map((image) => (typeof image === "string" ? image : image?.url))
          .filter(Boolean)
      : [];
    const savedGroups = Array.isArray(project?.featureGroups)
      ? project.featureGroups.map((group, sourceIndex) => {
          const features = Array.isArray(group?.features)
            ? group.features.filter((feature) =>
                Boolean(String(feature?.title || "").trim() || String(feature?.caption || "").trim()),
              )
            : [];
          return {
            features,
            image: features.find((feature) => feature?.image)?.image || "",
            sourceIndex,
          };
        })
        .filter((group) => group.features.length > 0)
      : [];
    const groupedSections = savedGroups.length > 0
      ? savedGroups
      : (() => {
          const features = Array.isArray(project?.features)
            ? project.features
            : Array.isArray(project?.Features)
              ? project.Features
              : [];
          const groups = [];
          for (let index = 0; index < features.length; index += 3) {
            const rows = features.slice(index, index + 3).filter((feature) =>
              Boolean(String(feature?.title || "").trim() || String(feature?.caption || "").trim()),
            );
            if (rows.length) {
              groups.push({
                features: rows,
                image: rows.find((feature) => feature?.image)?.image || "",
                sourceIndex: index / 3,
              });
            }
          }
          return groups;
        })();

    const startIndices = groupedSections.map((_, index) =>
      groupedSections
        .slice(0, index)
        .reduce((count, group) => count + group.features.length, 0),
    );
    return groupedSections.map((group, index) => ({
      ...group,
      image: group.image || screenshots[group.sourceIndex] || "",
      startIndex: startIndices[index],
    }));
  }, [project]);
  const featureCount = featureSections.reduce((count, section) => count + section.features.length, 0);

  useEffect(() => {
    if (!lightbox) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setLightbox(null);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightbox]);

  if (!project) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="select-none text-7xl font-black leading-none text-gray-100">404</p>
        <p className="text-lg font-semibold text-gray-600">Project not found</p>
        <button
          onClick={() => navigate(-1)}
          className="mt-2 text-sm font-semibold text-slate-700 hover:text-indigo-600"
        >
          Go Back
        </button>
      </div>
    );
  }

  const meta = [
    { label: "Year", value: project.year || "2026" },
    { label: "Category", value: project.category || "-" },
    { label: "Features", value: `${featureCount} Modules` },
    { label: "Status", value: project.status || "Completed" },
  ];

  return (
    <div className="min-h-screen bg-white pt-20 sm:pt-24" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>
      <div className="mx-auto max-w-[1100px] px-5 sm:px-8 lg:px-10">
        <button
          onClick={() => navigate("/projects")}
          className="inline-flex items-center gap-1.5 text-sm text-slate-600 transition-colors hover:text-slate-950"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Projects
        </button>

        <header className="pt-14 sm:pt-16">
          {project.category && (
            <span className="inline-flex rounded-full border border-slate-300 px-3.5 py-1.5 text-xs text-slate-600">
              {project.category}
            </span>
          )}

          <h1 className="mt-8 break-words text-[clamp(2.65rem,9vw,6rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.055em] text-slate-950 sm:mt-16 sm:text-[clamp(3rem,9vw,6rem)]">
            {project.name || "Untitled Project"}
          </h1>

          {project.description && (
            <p className="mt-8 max-w-[640px] text-[15px] leading-[1.7] text-slate-600 sm:mt-14">
              {project.description}
            </p>
          )}

          <dl className="mt-8 grid grid-cols-2 gap-x-5 gap-y-5 sm:mt-14 sm:grid-cols-4 sm:gap-x-8 sm:gap-y-6">
            {meta.map(({ label, value }) => (
              <div key={label} className="min-w-0">
                <dt className="text-xs text-slate-600">{label}</dt>
                <dd className="mt-0.5 break-words text-sm font-bold text-black sm:truncate" title={value}>
                  {value}
                </dd>
              </div>
            ))}
          </dl>

          {project.href && /^https?:\/\//i.test(project.href) && (
            <a
              href={project.href}
              target="_blank"
              rel="noreferrer"
            className="mt-10 inline-flex min-h-12 items-center gap-2 rounded-full bg-black px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-slate-800 sm:mt-16"
            >
              Visit Website <ArrowUpRight className="h-4 w-4" />
            </a>
          )}
        </header>

        {featureSections.length > 0 && (
          <section className="space-y-10 py-12 sm:space-y-16 sm:py-16" aria-label="Project features">
            {featureSections.map((section, rowIndex) => {
              const imageFirst = rowIndex % 2 === 0;
              const visual = (
                <ProjectImage
                  src={section.image}
                  name={project.name}
                  index={rowIndex}
                  onOpen={(src, alt) => setLightbox({ src, alt })}
                />
              );
              const list = <FeatureList features={section.features} startIndex={section.startIndex} />;

              return (
                <div
                  key={`feature-row-${rowIndex}`}
                  className="grid grid-cols-1 items-center gap-5 sm:grid-cols-2 sm:gap-12"
                >
                  <div className={`order-1 ${imageFirst ? "sm:order-1" : "sm:order-2"}`}>
                    {visual}
                  </div>
                  <div className={`order-2 ${imageFirst ? "sm:order-2" : "sm:order-1"}`}>
                    {list}
                  </div>
                </div>
              );
            })}
          </section>
        )}
      </div>

      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Project image preview"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md sm:p-8"
          onClick={() => setLightbox(null)}
        >
          <button
            type="button"
            aria-label="Close image preview"
            onClick={() => setLightbox(null)}
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:right-7 sm:top-7"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={lightbox.src}
            alt={lightbox.alt}
            className="max-h-[88vh] max-w-[94vw] rounded-xl object-contain shadow-2xl sm:max-w-[90vw]"
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
