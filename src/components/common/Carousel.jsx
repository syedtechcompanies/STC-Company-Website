import React, { useState, useEffect, useRef, useCallback } from "react";
import { X } from "lucide-react";

/*
  HeroCarousel
  ─────────────────────────────────────────────
  Props:
    data: Array of objects:
      {
        image: string,       // required — if missing, slide is skipped
        title: string,       // optional
        subtitle: string,    // optional
        href: string,        // optional — arrow button only shows if provided
      }

  Rules:
    - If data is not provided or empty → renders nothing
    - Each slide: image required, title/subtitle/href each optional
    - Dots: clickable to jump to slide
    - Drag/swipe: left/right to change slide
    - Content overlay sits at bottom of image, never covering center
    - Tapping/clicking the image (without dragging) opens a fullscreen
      lightbox preview of that slide's image
───────────────────────────────────────────── */

export default function HeroCarousel({ data = [] }) {
  // Filter out slides with no image
  const slides = (data ?? []).filter(
    (item) => typeof item?.image === "string" && item.image.trim() !== ""
  );

  // Hooks must always run in the same order, so the "nothing to show"
  // early return happens AFTER all of them (see below).
  const [active, setActive] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const timerRef = useRef(null);
  const dragStartX = useRef(null);
  const isDragging = useRef(false);
  const didSwipe = useRef(false);

  const goTo = useCallback(
    (i) => setActive((i + slides.length) % slides.length),
    [slides.length]
  );

  const startAuto = useCallback(() => {
    clearInterval(timerRef.current);
    if (slides.length > 1) {
      timerRef.current = setInterval(
        () => setActive((p) => (p + 1) % slides.length),
        5000
      );
    }
  }, [slides.length]);

  useEffect(() => {
    startAuto();
    return () => clearInterval(timerRef.current);
  }, [startAuto]);

  const manual = (i) => {
    clearInterval(timerRef.current);
    goTo(i);
    startAuto();
  };

  // ── Drag handlers ──
  // Pointer events cover mouse + touch + pen. (The old mouse + touch pair fired twice on
  // phones, and the lightbox opened on touch-end was closed again by the follow-up click.)
  const onPointerDown = (e) => {
    dragStartX.current = e.clientX;
    isDragging.current = true;
    didSwipe.current = false;
  };

  const onPointerUp = (e) => {
    if (!isDragging.current || dragStartX.current === null) return;
    const delta = dragStartX.current - e.clientX;

    if (Math.abs(delta) > 40) {
      // Real swipe — change slide
      didSwipe.current = true;
      manual(active + (delta > 0 ? 1 : -1));
    }

    isDragging.current = false;
    dragStartX.current = null;
  };

  const onPointerCancel = () => {
    isDragging.current = false;
    dragStartX.current = null;
  };

  // A plain click / tap (not the end of a swipe) opens the lightbox.
  const onViewerClick = () => {
    if (didSwipe.current) {
      didSwipe.current = false;
      return;
    }
    setViewerOpen(true);
  };

  // Escape closes the lightbox and the page does not scroll behind it
  useEffect(() => {
    if (!viewerOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setViewerOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [viewerOpen]);

  // If nothing to show, render nothing
  if (slides.length === 0) return null;

  const current = slides[Math.min(active, slides.length - 1)];
  const hasTitle = typeof current.title === "string" && current.title.trim() !== "";
  const hasSubtitle = typeof current.subtitle === "string" && current.subtitle.trim() !== "";
  const hasHref = typeof current.href === "string" && current.href.trim() !== "";
  const hasContent = hasTitle || hasSubtitle || hasHref;

  return (
    <>
      <style>{`
        .hero-carousel-root { user-select: none; -webkit-user-select: none; }
        .hero-carousel-root img { -webkit-user-drag: none; user-drag: none; pointer-events: none; }
        .dot-btn { transition: width 0.35s cubic-bezier(0.4,0,0.2,1), opacity 0.3s; }
      `}</style>

      <div
        className="hero-carousel-root relative w-full overflow-hidden"
        style={{
          borderRadius: "20px",
          height: "clamp(280px, 42vw, 520px)",
          cursor: "zoom-in",
          background: "#000",
          touchAction: "pan-y",
        }}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onPointerLeave={onPointerCancel}
        onClick={onViewerClick}
      >
        {/* ── Slides ── */}
        {slides.map((slide, i) => (
          <div
            key={i}
            className="absolute inset-0 w-full h-full"
            style={{
              opacity: i === active ? 1 : 0,
              transition: "opacity 0.75s cubic-bezier(0.4,0,0.2,1)",
              zIndex: i === active ? 1 : 0,
            }}
          >
            <img
              src={slide.image}
              alt={slide.subtitle ?? slide.title ?? `Slide ${i + 1}`}
              loading={i === 0 ? "eager" : "lazy"}
              decoding="async"
              draggable={false}
              className="w-full h-full object-cover"
              style={{
                transform: i === active ? "scale(1.03)" : "scale(1)",
                transition: "transform 8s linear",
              }}
            />
          </div>
        ))}

        {/* ── Bottom gradient for content readability ── */}
        {hasContent && (
          <div
            className="absolute inset-0 z-10 pointer-events-none"
            style={{
              background:
                "linear-gradient(to top, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.3) 38%, transparent 65%)",
            }}
          />
        )}

        {/* ── Content overlay — bottom center ── */}
        {hasContent && (
          <div
            className="absolute bottom-0 left-0 right-0 z-20 flex flex-col items-center pb-10 px-6"
            style={{ textAlign: "center" }}
          >
            {/* Category pill */}
            {hasTitle && (
              <span
                className="mb-4 inline-block text-sm font-medium text-white px-4 py-1.5 rounded-full"
                // style={{
                //   background: "rgba(99,102,241,0.85)",
                //   backdropFilter: "blur(6px)",
                //   letterSpacing: "0.02em",
                // }}
                                style={{
                  fontFamily: "'Bricolage Grotesque', sans-serif",
                  fontSize: "clamp(1.6rem, 4.5vw, 3.2rem)",
                  fontWeight: 800,
                  color: "#c9cfd1",
                  letterSpacing: "-0.01em",
                  lineHeight: 1.05,
                  textTransform: "uppercase",
                  maxWidth: "820px",
                  marginBottom: hasHref ? "20px" : "0",
                  textShadow: "0 2px 24px rgba(0,0,0,0.5)",
                }}
              >
                {current.title}
              </span>
            )}

            {/* Subtitle — big display text */}
            {hasSubtitle && (
              <h2
                style={{
                  fontFamily: "'Bricolage Grotesque', sans-serif",
                  fontSize: "clamp(1.6rem, 4.5vw, 3.2rem)",
                  fontWeight: 800,
                  color: "#fff",
                  letterSpacing: "-0.01em",
                  lineHeight: 1.05,
                  textTransform: "uppercase",
                  maxWidth: "820px",
                  marginBottom: hasHref ? "20px" : "0",
                  textShadow: "0 2px 24px rgba(0,0,0,0.5)",
                }}
              >
                {current.subtitle}
              </h2>
            )}

            {/* Arrow link button */}
            {hasHref && (
              <a
                href={current.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "48px",
                  height: "48px",
                  borderRadius: "50%",
                  background: "#6366f1",
                  color: "#fff",
                  fontSize: "20px",
                  textDecoration: "none",
                  boxShadow: "0 4px 20px rgba(99,102,241,0.5)",
                  transition: "transform 0.2s, box-shadow 0.2s",
                  marginTop: !hasSubtitle ? "0" : undefined,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "scale(1.12)";
                  e.currentTarget.style.boxShadow = "0 6px 28px rgba(99,102,241,0.7)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "scale(1)";
                  e.currentTarget.style.boxShadow = "0 4px 20px rgba(99,102,241,0.5)";
                }}
                aria-label="Open project"
              >
                ↗
              </a>
            )}
          </div>
        )}

        {/* ── Dots ── */}
        {slides.length > 1 && (
          <div
            className="absolute z-30 flex items-center gap-2"
            style={{ bottom: "20px", left: "50%", transform: "translateX(-50%)" }}
          >
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                className="dot-btn h-[7px] rounded-full focus:outline-none"
                style={{
                  width: i === active ? "28px" : "7px",
                  background:
                    i === active ? "#6366f1" : "rgba(255,255,255,0.45)",
                  boxShadow:
                    i === active ? "0 0 10px rgba(99,102,241,0.7)" : "none",
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  manual(i);
                }}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Fullscreen lightbox — opens on tap/click of the image ── */}
      {viewerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
          className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setViewerOpen(false)}
        >
          <button
            type="button"
            aria-label="Close preview"
            onClick={(e) => {
              e.stopPropagation();
              setViewerOpen(false);
            }}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 text-white flex items-center justify-center active:scale-90 transition-transform"
          >
            <X size={20} />
          </button>
          <img
            src={current.image}
            alt={current.title ?? current.subtitle ?? "Image"}
            className="max-w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
