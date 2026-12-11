import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { demoServices } from "../../constants/demoData.js";
import { useFirestoreCollection, useFirestoreDocument } from "../../lib/firestore.js";

// Single source of truth: the same categories used by the Services folders below.
const COPY = {
  "web-development": { i: "web", c: ["#1f1f1f", "#4a4a4a"], desc: "Business websites and desktop applications, built to be fast and easy to maintain." },
  "mobile-app-development": { i: "app", c: ["#2a2a2a", "#5a5a5a"], desc: "Android apps for businesses, from the first screen to the Play Store release." },
  "design-branding": { i: "brand", c: ["#3a3a3a", "#6b6b6b"], desc: "UI/UX design, brand identity and graphic design for web and mobile products." },
  "ecommerce-solutions": { i: "shop", c: ["#1a1a1a", "#505050"], desc: "Online stores with a product catalogue, cart and checkout." },
};

const FALLBACK_SERVICES = demoServices.map((service) => ({
  ...COPY[service._id],
  img: service.thumbnail,
  title: service.title,
  tags: service.subCategories.map((item) => item.title),
}));

const DURATION = 5000;
const LINK = "/contact";

const MOTIFS = {
  web: (
    <g>
      <rect x="440" y="80" width="310" height="220" rx="14" fill="#fff" opacity=".96" />
      <path d="M440 94a14 14 0 0114-14h282a14 14 0 0114 14v22H440z" fill="#ececec" />
      <circle cx="460" cy="98" r="5" fill="#ff6b6b" />
      <circle cx="478" cy="98" r="5" fill="#ffc94d" />
      <circle cx="496" cy="98" r="5" fill="#4cd964" />
      <rect x="460" y="136" width="150" height="14" rx="7" fill="#0A0A0A" />
      <rect x="460" y="162" width="250" height="8" rx="4" fill="#cfcfcf" />
      <rect x="460" y="180" width="210" height="8" rx="4" fill="#cfcfcf" />
      <rect x="460" y="212" width="130" height="68" rx="10" fill="#e4e4e4" />
      <rect x="600" y="212" width="110" height="68" rx="10" fill="#d9d9d9" />
    </g>
  ),
  app: (
    <g>
      <rect x="470" y="60" width="130" height="260" rx="22" fill="#0A0A0A" />
      <rect x="478" y="72" width="114" height="236" rx="14" fill="#fff" />
      <rect x="490" y="92" width="60" height="10" rx="5" fill="#8a8a8a" />
      <rect x="490" y="116" width="90" height="56" rx="10" fill="#e0e0e0" />
      <rect x="490" y="184" width="90" height="10" rx="5" fill="#d4d4d4" />
      <rect x="490" y="204" width="70" height="10" rx="5" fill="#d4d4d4" />
      <rect x="630" y="100" width="130" height="260" rx="22" fill="#0A0A0A" opacity=".92" />
      <rect x="638" y="112" width="114" height="236" rx="14" fill="#f3f3f3" />
      <circle cx="695" cy="170" r="30" fill="#8a8a8a" />
      <rect x="655" y="224" width="80" height="10" rx="5" fill="#d0d0d0" />
      <rect x="665" y="244" width="60" height="10" rx="5" fill="#d0d0d0" />
    </g>
  ),
  brand: (
    <g>
      <circle cx="540" cy="190" r="90" fill="#fff" opacity=".9" />
      <circle cx="640" cy="190" r="90" fill="#e6e6e6" opacity=".85" />
      <circle cx="590" cy="270" r="90" fill="#9a9a9a" opacity=".7" />
      <path d="M590 130l12 26 28 3-21 19 6 28-25-14-25 14 6-28-21-19 28-3z" fill="#fff" />
    </g>
  ),
  shop: (
    <g>
      <path d="M500 150h200l22 170H478z" fill="#fff" opacity=".95" />
      <path d="M560 150a40 40 0 0180 0" stroke="#fff" strokeWidth="10" fill="none" strokeLinecap="round" />
      <rect x="540" y="230" width="120" height="12" rx="6" fill="#d4d4d4" />
      <rect x="560" y="256" width="80" height="12" rx="6" fill="#e4e4e4" />
    </g>
  ),
};

function Scene({ id, service }) {
  return (
    <svg viewBox="0 0 800 440" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" className="block h-full w-full">
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={service.c[0]} />
          <stop offset="1" stopColor={service.c[1]} />
        </linearGradient>
      </defs>
      <rect width="800" height="440" fill={`url(#g${id})`} />
      <circle cx="700" cy="40" r="170" fill="#fff" opacity=".12" />
      <circle cx="120" cy="420" r="150" fill="#fff" opacity=".1" />
      {MOTIFS[service.i]}
    </svg>
  );
}

const Chevron = ({ d }) => (
  <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-[2.4]" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function ServicesGallery() {
  const categories = useFirestoreCollection("serviceCategories", []);
  const serviceRows = useFirestoreCollection("services", []);
  const SERVICES = categories.length
    ? categories.map((category, index) => {
        const children = serviceRows.filter((service) => service.categoryId === category.id && service.status !== "Archived");
        const copy = COPY[category.slug] || {};
        return {
          i: copy.i || ["web", "app", "brand", "shop"][index % 4],
          c: copy.c || ["#202936", "#526174"],
          desc: category.description || copy.desc || "Solutions designed around your business needs.",
          img: category.icon || children[0]?.image || "",
          title: category.name,
          tags: children.map((item) => item.name),
          href: children[0] ? `/services/${children[0].slug || children[0].id}/${category.id}` : "/contact",
        };
      })
    : serviceRows.length
      ? serviceRows.filter((service) => service.status !== "Archived").map((service) => ({
          i: "web", c: ["#202936", "#526174"], desc: service.shortDescription || service.fullDescription || "",
          img: service.image || "", title: service.name, tags: (service.features || []).map((feature) => feature.title).filter(Boolean),
          href: `/services/${service.slug || service.id}/${service.categoryId}`,
        }))
      : FALLBACK_SERVICES;
  const home = useFirestoreDocument("homeSections/main") || {};
  const heading = home.services_snippet || {};
  const [cur, setCur] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [failed, setFailed] = useState({});
  const touchX = useRef(null);
  const total = SERVICES.length;

  const go = useCallback((n) => {
    setCur(((n % total) + total) % total);
  }, [total]);

  // Auto-advance. Stops while hovering, paused by the user, or when the tab is hidden.
  useEffect(() => {
    if (paused || hover || hidden) return undefined;
    const timer = setTimeout(() => go(cur + 1), DURATION);
    return () => clearTimeout(timer);
  }, [cur, paused, hover, hidden, go]);

  useEffect(() => {
    const onVisibilityChange = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  const onTouchEnd = (event) => {
    if (touchX.current === null) return;
    const delta = event.changedTouches[0].clientX - touchX.current;
    if (Math.abs(delta) > 50) go(cur + (delta < 0 ? 1 : -1));
    touchX.current = null;
  };

  // Arrow keys only work while the carousel itself has focus (no global key hijacking)
  const onKeyDown = (event) => {
    if (event.key === "ArrowLeft") go(cur - 1);
    if (event.key === "ArrowRight") go(cur + 1);
  };

  return (
    <section className="mx-auto w-full max-w-330 px-3 pb-10 pt-24 sm:pt-28">
      <header className="mx-auto mb-7 max-w-3xl text-center sm:mb-9">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.12em] text-text-label">
          {heading.title || "Our Services"}
        </p>
        <h1 className="text-[30px] font-bold leading-[1.08] tracking-[-0.04em] text-text-dark sm:text-[36px] lg:text-[42px]">
          {heading.galleryTitle || "Services We Offer"}
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-text-label sm:text-[15px] lg:text-base">
          {heading.subtitle || "Websites, mobile apps, design and online stores for businesses."}
        </p>
      </header>

      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Our services"
        tabIndex={0}
        onKeyDown={onKeyDown}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        onTouchStart={(event) => { touchX.current = event.touches[0].clientX; }}
        onTouchEnd={onTouchEnd}
        className="relative h-[360px] overflow-hidden rounded-3xl bg-primary outline-none focus-visible:ring-4 focus-visible:ring-primary/30 sm:h-[420px] lg:h-[460px]"
      >
        {SERVICES.map((service, index) => {
          const active = index === cur;
          const useImage = service.img && !failed[index];
          return (
            <article
              key={service.title}
              aria-label={`${index + 1} of ${total}`}
              aria-hidden={!active}
              inert={!active}
              className={`absolute inset-0 transition-[opacity,visibility] duration-[600ms] motion-reduce:transition-none ${active ? "visible opacity-100" : "invisible opacity-0"}`}
            >
              <div className="absolute inset-0">
                {useImage ? (
                  <img
                    src={service.img}
                    alt=""
                    className="block h-full w-full object-cover"
                    loading={index === 0 ? "eager" : "lazy"}
                    onError={() => setFailed((value) => ({ ...value, [index]: true }))}
                  />
                ) : (
                  <Scene id={index} service={service} />
                )}
              </div>

              {/* Neutral dark overlay: text stays readable on any photo, details are always visible */}
              <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-black/90 via-black/60 to-black/20 md:bg-gradient-to-r md:from-black/90 md:via-black/65 md:to-black/10" />

              <div className="absolute inset-x-0 bottom-0 z-[3] flex flex-col justify-end px-6 pb-20 text-white md:inset-y-0 md:w-[58%] md:justify-center md:px-16 md:pb-16">
                <div className="text-xs font-bold uppercase tracking-[.14em] text-white/70">
                  Service 0{index + 1}
                </div>
                <h2 className="mb-3 mt-2 text-[clamp(1.45rem,2.8vw,2.2rem)] font-extrabold leading-[1.1] tracking-[-.02em]">
                  {service.title}
                </h2>
                <p className="max-w-[440px] text-sm text-white/85 sm:text-base">{service.desc}</p>
                <ul className="mb-5 mt-4 flex flex-wrap gap-2">
                  {service.tags.map((tag) => (
                    <li key={tag} className="rounded-full border border-white/30 bg-white/10 px-3 py-1 text-xs font-semibold sm:text-[.82rem]">
                      {tag}
                    </li>
                  ))}
                </ul>
                <Link
                  to={service.href || LINK}
                  className="inline-block self-start rounded-xl bg-white px-5 py-3 text-sm font-semibold text-primary transition-colors hover:bg-accent"
                >
                  {heading.ctaLabel || "Get in touch"}
                </Link>
              </div>
            </article>
          );
        })}

        <button
          type="button"
          onClick={() => go(cur - 1)}
          aria-label="Previous service"
          className="absolute left-3 top-4 z-[5] grid h-11 w-11 place-items-center rounded-full border border-white/40 bg-white/90 text-primary transition hover:bg-white md:top-1/2 md:-translate-y-1/2"
        >
          <Chevron d="M15 5l-7 7 7 7" />
        </button>
        <button
          type="button"
          onClick={() => go(cur + 1)}
          aria-label="Next service"
          className="absolute right-3 top-4 z-[5] grid h-11 w-11 place-items-center rounded-full border border-white/40 bg-white/90 text-primary transition hover:bg-white md:top-1/2 md:-translate-y-1/2"
        >
          <Chevron d="M9 5l7 7-7 7" />
        </button>

        <div className="absolute inset-x-0 bottom-0 z-[4] flex items-center justify-between gap-4 px-6 pb-4 pt-8 md:px-16">
          <div className="flex gap-2">
            {SERVICES.map((service, index) => (
              <button
                type="button"
                key={service.title}
                onClick={() => go(index)}
                aria-label={`Go to service ${index + 1}`}
                aria-current={index === cur}
                className={`h-2.5 rounded-full transition-all duration-300 ${index === cur ? "w-7 bg-white" : "w-2.5 bg-white/50"}`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => setPaused((value) => !value)}
            className="rounded-full border border-white/50 bg-white/15 px-3 py-1 text-xs text-white"
          >
            {paused ? "Play" : "Pause"}
          </button>
        </div>
      </div>
    </section>
  );
}
