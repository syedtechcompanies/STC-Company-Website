import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BsArrowUpRight } from "react-icons/bs";
import Folder from "../UI/Folder";
import { demoServiceDetails, demoServices } from "../../constants/demoData.js";

// ─────────────────────────────────────────────────────────────────────────────
// Responsive folder size (spread pages must fit the screen width)
// ─────────────────────────────────────────────────────────────────────────────
const getFolderSize = () => {
  if (typeof window === "undefined") return 1.3;
  if (window.innerWidth < 480) return 0.75;
  if (window.innerWidth < 1024) return 1;
  return 1.3;
};

const useFolderSize = () => {
  const [size, setSize] = useState(getFolderSize);

  useEffect(() => {
    const onResize = () => setSize(getFolderSize());
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return size;
};

// Scales with the folder size (--folder-scale is set by the Folder component)
const px = (n) => `calc(${n}px * var(--folder-scale, 1))`;

// ─────────────────────────────────────────────────────────────────────────────
// Page shown inside the folder (one per sub service).
// Clicking the card only zooms it. Details open from the arrow button.
// ─────────────────────────────────────────────────────────────────────────────
const ServicePage = ({ title, subtitle, image, onOpen }) => {
  const btnRef = useRef(null);

  // Folder starts a drag on pointerdown. Stop it here so the button click works.
  useEffect(() => {
    const node = btnRef.current;
    if (!node) return undefined;
    const stop = (event) => event.stopPropagation();
    node.addEventListener("pointerdown", stop);
    return () => node.removeEventListener("pointerdown", stop);
  }, []);

  return (
    <div className="flex h-full flex-col bg-white">
      <img
        src={image}
        alt=""
        draggable={false}
        loading="lazy"
        className="pointer-events-none w-full shrink-0 object-cover"
        style={{ height: px(46) }}
      />

      <div
        className="flex flex-1 flex-col"
        style={{ gap: px(4), padding: px(8) }}
      >
        <span
          className="line-clamp-2 font-semibold text-text-dark"
          style={{ fontSize: px(10.5), lineHeight: 1.15 }}
        >
          {title}
        </span>

        {subtitle && (
          <span
            className="line-clamp-2 text-text-label"
            style={{ fontSize: px(8.5), lineHeight: 1.3 }}
          >
            {subtitle}
          </span>
        )}

        <button
          ref={btnRef}
          type="button"
          aria-label={`View details: ${title}`}
          onClick={(event) => {
            event.stopPropagation();
            onOpen();
          }}
          onKeyDown={(event) => event.stopPropagation()}
          className="mt-auto flex w-full cursor-pointer items-center justify-between rounded-full bg-primary text-white transition-colors duration-200 hover:bg-accent-dark"
          style={{
            padding: `${px(3)} ${px(3)} ${px(3)} ${px(8)}`,
            fontSize: px(8.5),
          }}
        >
          <span className="font-medium">View details</span>
          <span
            className="flex items-center justify-center rounded-full bg-white text-primary"
            style={{ width: px(16), height: px(16) }}
          >
            <BsArrowUpRight style={{ width: px(8), height: px(8) }} />
          </span>
        </button>
      </div>
    </div>
  );
};

const buildFolderItems = (category, onOpen) =>
  (category.subCategories ?? []).map((sub) => {
    const details = demoServiceDetails[sub.id];
    return {
      id: sub.id,
      title: sub.title,
      content: (
        <ServicePage
          title={sub.title}
          subtitle={details?.subtitle}
          image={details?.images?.[0] ?? category.thumbnail}
          onOpen={() => onOpen(sub.id, category._id)}
        />
      ),
    };
  });

// ─────────────────────────────────────────────────────────────────────────────
// ServicesFolders Section
// ─────────────────────────────────────────────────────────────────────────────
const ServicesFolders = () => {
  const navigate = useNavigate();
  const size = useFolderSize();

  const folders = useMemo(() => {
    const openService = (subId, categoryId) =>
      navigate(`/services/${subId}/${categoryId}`);

    return demoServices.map((category) => ({
      category,
      items: buildFolderItems(category, openService),
    }));
  }, [navigate]);

  return (
    <section id="services-folders" className="pb-16 lg:pb-20">
      <div className="max-w-330 mx-auto px-3">
        <div className="px-2 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
          <div className="mx-auto mb-8 max-w-xl text-center lg:mb-12">
            <h2 className="text-3xl font-semibold tracking-tight text-text-dark md:text-4xl">
              Open a folder, pick a service
            </h2>
            <p className="mt-3 text-text-label md:text-lg">
              Click a folder to open it, click a page to bring it forward, then
              use its arrow button to see the full service details.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-x-8 gap-y-12 sm:gap-y-16">
            {folders.map(({ category, items }) => (
              <div
                key={category._id}
                className="flex w-full min-w-0 flex-col items-center pt-2 sm:w-[calc(50%-1rem)] sm:pt-4 lg:w-[calc(33.333%-1.34rem)]"
              >
                <Folder
                  label={category.title}
                  items={items}
                  mode="flap"
                  variant="glass"
                  layout="spread"
                  color="#0062F7"
                  paperColor="#ffffff"
                  tabPosition="right"
                  openOn="click"
                  size={size}
                  frost={0.8}
                  tilt={0.5}
                  speed={1}
                  bounce={0.4}
                  peek
                  intro
                  draggable
                  zoomOnClick
                  theme="light"
                />

                <div className="mt-8 text-center">
                  <h3 className="text-xl font-semibold tracking-tight text-text-dark">
                    {category.title}
                  </h3>
                  <p className="mt-1 text-sm text-text-label">
                    {items.length} {items.length === 1 ? "service" : "services"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServicesFolders;
