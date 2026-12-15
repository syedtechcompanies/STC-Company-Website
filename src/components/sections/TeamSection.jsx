import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { TeamGlassCard as TeamCard } from "./TeamGalleryGlass.jsx";
import { ArrowBtn } from "../UI/ArrowBtn.jsx";

const GAP = 24;

const getCardsPerView = () => {
  if (typeof window === "undefined") return 4;
  // Keep the portrait card full-width through small tablet widths, like the SSIB mobile carousel.
  if (window.innerWidth < 768) return 1;
  if (window.innerWidth < 1024) return 2;
  return 4;
};

function ArrowControl({ direction, onClick, disabled, dark = false }) {
  const Icon = direction === "left" ? ArrowLeft : ArrowRight;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={direction === "left" ? "Previous team members" : "Next team members"}
      className={`flex ${dark ? "h-9 w-9" : "h-10 w-10"} items-center justify-center rounded-full border transition-colors duration-300 ${
        dark
          ? disabled
            ? "cursor-not-allowed border-[#111827] bg-[#111827]/80 text-white/50 shadow-lg"
            : "border-[#111827] bg-[#111827] text-white shadow-lg hover:bg-[#263449]"
          : disabled
            ? "cursor-not-allowed border-border-light bg-white text-text-muted"
            : "border-border-light bg-white text-text-dark shadow-[0_6px_18px_-8px_rgba(16,24,40,0.4)] hover:border-primary hover:bg-primary hover:text-white"
      }`}
    >
      <Icon size={18} />
    </button>
  );
}

export default function TeamSection({ members = [], isPage = false }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [cardsPerView, setCardsPerView] = useState(getCardsPerView);
  const [trackOffset, setTrackOffset] = useState(0);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const touchStartX = useRef(0);
  const slotWidth = cardsPerView === 1
    ? "100%"
    : `calc((100% - ${(cardsPerView - 1) * GAP}px) / ${cardsPerView})`;
  const cardWidth = cardsPerView === 1 ? "min(100%, 255px)" : "100%";
  const maxIndex = Math.max(0, members.length - cardsPerView);
  const activeIndex = Math.min(currentIndex, maxIndex);
  const canSlide = maxIndex > 0;
  const goTo = (index) => setCurrentIndex(Math.max(0, Math.min(index, maxIndex)));

  useEffect(() => {
    const update = () => setCardsPerView(getCardsPerView());
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    const measureOffset = () => {
      const track = trackRef.current;
      const activeCard = track?.children[activeIndex];
      if (!track || !activeCard) {
        setTrackOffset(0);
        return;
      }
      setTrackOffset(Math.max(0, activeCard.offsetLeft - track.offsetLeft));
    };

    const frame = window.requestAnimationFrame(measureOffset);
    const observer = new ResizeObserver(measureOffset);
    if (viewportRef.current) observer.observe(viewportRef.current);
    if (trackRef.current) observer.observe(trackRef.current);
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [activeIndex, cardsPerView, members.length]);

  const Controls = (
    <div className="flex items-center gap-2">
      <ArrowControl direction="left" onClick={() => goTo(activeIndex - 1)} disabled={activeIndex === 0} />
      {activeIndex < maxIndex && <ArrowControl direction="right" onClick={() => goTo(activeIndex + 1)} />}
    </div>
  );

  const Heading = isPage ? "h1" : "h2";

  return (
    <section
      id="team"
      className={`w-full bg-white ${isPage ? "pt-28 sm:pt-32" : "pt-5 sm:pt-12 lg:pt-16"} pb-10 lg:pb-16`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div>
          <div className="max-w-2xl">
            <div className="mb-3 sm:mb-5">
              <ArrowBtn label={isPage ? "Get in touch" : "Our Team"} to={isPage ? "/contact" : "/team"} />
            </div>
            <Heading className="max-w-[520px] text-[30px] font-normal leading-[1.08] tracking-[-0.04em] text-text-dark sm:text-[38px] lg:text-[44px]">
              Meet The Team. Behind The Work.
            </Heading>
            <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-text-label">
              {members.length} {members.length === 1 ? "member" : "members"} on the team
            </p>
          </div>
        </div>

        {members.length > 0 ? (
          <>
            <div
              ref={viewportRef}
              className="relative -mx-3 mt-8 overflow-hidden px-3 pb-3 pt-3 sm:mt-10 sm:pb-8"
              onTouchStart={(event) => {
                touchStartX.current = event.touches[0].clientX;
              }}
              onTouchEnd={(event) => {
                const distance = touchStartX.current - event.changedTouches[0].clientX;
                if (distance > 50) goTo(activeIndex + 1);
                if (distance < -50) goTo(activeIndex - 1);
              }}
            >
              <div
                ref={trackRef}
                className="flex"
                style={{
                  gap: GAP,
                  transform: `translateX(-${trackOffset}px)`,
                  transition: "transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              >
                {members.map((member, index) => (
                  <div key={member.id} className="flex shrink-0 justify-center" style={{ width: slotWidth, flexBasis: slotWidth }}>
                    <TeamCard
                      member={member}
                      animDelay={index < cardsPerView ? index * 80 : 0}
                      cardWidth={cardWidth}
                    />
                  </div>
                ))}
              </div>
              {canSlide && (
                <div className="absolute inset-x-3 top-1/2 z-20 flex -translate-y-1/2 items-center justify-between lg:hidden">
                  <ArrowControl direction="left" onClick={() => goTo(activeIndex - 1)} disabled={activeIndex === 0} dark />
                  {activeIndex < maxIndex && <ArrowControl direction="right" onClick={() => goTo(activeIndex + 1)} dark />}
                </div>
              )}
            </div>

            {canSlide && <div className="hidden justify-center lg:flex">{Controls}</div>}

          </>
        ) : (
          <div className="mt-12 flex min-h-[200px] items-center justify-center text-sm text-text-label">
            No members added yet.
          </div>
        )}
      </div>
    </section>
  );
}
