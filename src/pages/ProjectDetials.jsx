import React, { useState, useEffect, useMemo, useRef, useLayoutEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, X } from "lucide-react";
import SEO from "../services/SEO.jsx";
import { useFirestoreCollection } from "../lib/firestore.js";

/* ========== HOMOGRAPHY ========== */

function solveHomography(source, destination) {
  const rows = [];

  for (let i = 0; i < 4; i += 1) {
    const x = source[i * 2];
    const y = source[i * 2 + 1];
    const u = destination[i * 2];
    const v = destination[i * 2 + 1];

    rows.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u]);
    rows.push([0, 0, 0, x, y, 1, -v * x, -v * y, v]);
  }

  for (let col = 0; col < 8; col += 1) {
    let pivot = col;

    for (let row = col + 1; row < 8; row += 1) {
      if (Math.abs(rows[row][col]) > Math.abs(rows[pivot][col])) pivot = row;
    }

    if (Math.abs(rows[pivot][col]) < 1e-10) return null;

    [rows[col], rows[pivot]] = [rows[pivot], rows[col]];

    const divisor = rows[col][col];
    for (let j = col; j < 9; j += 1) rows[col][j] /= divisor;

    for (let row = 0; row < 8; row += 1) {
      if (row === col) continue;
      const factor = rows[row][col];
      for (let j = col; j < 9; j += 1) rows[row][j] -= factor * rows[col][j];
    }
  }

  const result = [...rows.map((row) => row[8]), 1];
  return result.every(Number.isFinite) ? result : null;
}

/* ========== CONSTANTS ========== */

const imageColors = ["#e1e8ff", "#fff3c8", "#ddf9e8", "#fbe6f2"];

/*
  Corner order: Top Left, Top Right, Bottom Right, Bottom Left.
  bleed = screenshot ko har taraf kitna bahar phailana hai
  (frame image ke pixels mein). Gap dikhe to us side ki value barhayein.
*/
const FRAMES = {
  left: {
    src: "/assets/laptop-frame-left.webp",
    width: 1535,
    height: 1024,
    corners: [90, 94, 1027, 41, 1149, 600, 201, 708],
    bleed: { left: 16, right: 4, top: 8, bottom: 4 },
  },
  right: {
    src: "/assets/laptop-frame-right.webp",
    width: 1536,
    height: 1024,
    corners: [614, 47, 1454, 62, 1329, 750, 487, 666],
    bleed: { left: 16, right: 18, top: 14, bottom: 6 },
  },
};

/* ========== FEATURE LIST ========== */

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

/* ========== PROJECT IMAGE ========== */

function ProjectImage({ src, name, index, onOpen, frameSide = "left" }) {
  const stageRef = useRef(null);
  const [transform, setTransform] = useState("none");
  const [clipPath, setClipPath] = useState("");

  const frame = FRAMES[frameSide];

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;

    const update = () => {
      // offsetWidth/Height par CSS transform/animation ka asar nahi hota
      const width = stage.offsetWidth;
      const height = stage.offsetHeight;
      if (!width || !height) return;

      // Frame image "object-contain" hai, is liye uska asal size aur offset nikalein
      const scale = Math.min(width / frame.width, height / frame.height);
      const offsetX = (width - frame.width * scale) / 2;
      const offsetY = (height - frame.height * scale) / 2;

      const { left, right, top, bottom } = frame.bleed;
      const bleed = [-left, -top, right, -top, right, bottom, -left, bottom];

      const destination = frame.corners.map(
        (value, i) =>
          (value + bleed[i]) * scale + (i % 2 === 0 ? offsetX : offsetY)
      );

      const points = [0, 1, 2, 3].map(
        (i) => `${destination[i * 2]}px ${destination[i * 2 + 1]}px`
      );
      setClipPath(`polygon(${points.join(", ")})`);

      const m = solveHomography(
        [0, 0, width, 0, width, height, 0, height],
        destination
      );

      if (!m) {
        setTransform("none");
        return;
      }

      // CSS matrix3d column-major order
      const cssMatrix = [
        m[0], m[3], 0, m[6],
        m[1], m[4], 0, m[7],
        0, 0, 1, 0,
        m[2], m[5], 0, 1,
      ];

      setTransform(`matrix3d(${cssMatrix.join(",")})`);
    };

    update();

    const observer = new ResizeObserver(update);
    observer.observe(stage);

    return () => observer.disconnect();
  }, [frame, src]);

  if (!src) {
    return (
      <div
        className="flex aspect-[3/2] w-full items-center justify-center rounded-2xl px-5 text-center text-sm text-slate-600"
        style={{ backgroundColor: imageColors[index % imageColors.length] }}
      >
        Project image {index + 1}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onOpen(src, `${name} project view ${index + 1}`)}
      className="group block w-full cursor-zoom-in text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-4"
      aria-label={`Enlarge ${name} project image ${index + 1}`}
    >
      <span
        ref={stageRef}
        className="relative block aspect-[3/2] w-full overflow-hidden bg-white"
      >
        {/* Dashboard screenshot */}
        <span
          className="absolute inset-0 z-0 block overflow-hidden"
          style={{
            clipPath: clipPath || "none",
            WebkitClipPath: clipPath || "none",
          }}
        >
          <img
            src={src}
            alt={`${name} project view ${index + 1}`}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="absolute inset-0 h-full w-full max-w-none object-fill"
            style={{ transform, transformOrigin: "top left" }}
          />
        </span>

        {/* Transparent laptop frame */}
        <img
          src={frame.src}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="pointer-events-none absolute inset-0 z-10 h-full w-full object-contain"
          onError={(event) => {
            console.error("Laptop frame failed to load:", event.currentTarget.src);
          }}
        />
      </span>
    </button>
  );
}

/* ========== PROJECT DETAILS PAGE ========== */

export default function ProjectDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lightbox, setLightbox] = useState(null);
  const projects = useFirestoreCollection("projects");

  const project = projects.find(
    (item) =>
      String(item.id ?? item._id) === id ||
      item.href?.split("/").filter(Boolean).pop() === id ||
      item.name?.toLowerCase().replaceAll(" ", "-") === id
  );

  /* Feature sections */
  const featureSections = useMemo(() => {
    const screenshots = Array.isArray(project?.screenshots)
      ? project.screenshots
          .map((image) => (typeof image === "string" ? image : image?.url))
          .filter(Boolean)
      : [];

    const hasText = (feature) =>
      Boolean(
        String(feature?.title || "").trim() ||
        String(feature?.caption || "").trim()
      );

    const toGroup = (features, sourceIndex) => ({
      features,
      image: features.find((feature) => feature?.image)?.image || "",
      sourceIndex,
    });

    const savedGroups = Array.isArray(project?.featureGroups)
      ? project.featureGroups
          .map((group, i) =>
            toGroup(
              Array.isArray(group?.features) ? group.features.filter(hasText) : [],
              i
            )
          )
          .filter((group) => group.features.length > 0)
      : [];

    let sections = savedGroups;

    if (sections.length === 0) {
      const features = Array.isArray(project?.features)
        ? project.features
        : Array.isArray(project?.Features)
          ? project.Features
          : [];

      sections = [];
      for (let i = 0; i < features.length; i += 3) {
        const rows = features.slice(i, i + 3).filter(hasText);
        if (rows.length) sections.push(toGroup(rows, i / 3));
      }
    }

    let count = 0;

    return sections.map((group) => {
      const startIndex = count;
      count += group.features.length;

      return {
        ...group,
        image: group.image || screenshots[group.sourceIndex] || "",
        startIndex,
      };
    });
  }, [project]);

  const featureCount = featureSections.reduce(
    (count, section) => count + section.features.length,
    0
  );

  /* Lightbox keyboard handling */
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
    <div
      className="min-h-screen bg-white pt-20 sm:pt-24"
      style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}
    >
      <SEO
        title={`${project.name || "Project"} | Syed Tech Companies`}
        description={project.description || "A project by Syed Tech Companies."}
        url={`https://www.syedtechcompanies.com${window.location.pathname}`}
      />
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
                <dd
                  className="mt-0.5 break-words text-sm font-bold text-black sm:truncate"
                  title={value}
                >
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
              Visit Website
              <ArrowUpRight className="h-4 w-4" />
            </a>
          )}
        </header>

        {featureSections.length > 0 && (
          <section
            className="space-y-10 py-12 sm:space-y-16 sm:py-16"
            aria-label="Project features"
          >
            {featureSections.map((section, rowIndex) => {
              const imageFirst = rowIndex % 2 === 0;

              return (
                <div
                  key={`feature-row-${rowIndex}`}
                  className="grid grid-cols-1 items-center gap-5 sm:grid-cols-2 sm:gap-12"
                >
                  <div className={`order-1 ${imageFirst ? "sm:order-1" : "sm:order-2"}`}>
                    <ProjectImage
                      src={section.image}
                      name={project.name}
                      index={rowIndex}
                      frameSide={imageFirst ? "left" : "right"}
                      onOpen={(src, alt) => setLightbox({ src, alt })}
                    />
                  </div>

                  <div className={`order-2 ${imageFirst ? "sm:order-2" : "sm:order-1"}`}>
                    <FeatureList
                      features={section.features}
                      startIndex={section.startIndex}
                    />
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
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-0 backdrop-blur-md"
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
            className="max-h-[88vh] max-w-full object-contain sm:max-w-[90vw]"
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}