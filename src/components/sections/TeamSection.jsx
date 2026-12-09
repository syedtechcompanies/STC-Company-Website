import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import AnimatedPaperPlane from "../UI/AnimatedPaperPlane";
import { FaUsers } from "react-icons/fa";
import { TeamGlassCard as TeamCard } from "./TeamGalleryGlass.jsx";
import { UseInViewWrapper } from "../UI/UseInViewWrapper";

const GAP = 24;

const getCardsPerView = () => {
  if (typeof window === "undefined") return 4;
  if (window.innerWidth < 640) return 1;
  if (window.innerWidth < 1024) return 2;
  return 4;
};

function ArrowControl({ direction, onClick, disabled }) {
  const Icon = direction === "left" ? ArrowLeft : ArrowRight;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={direction === "left" ? "Previous team members" : "Next team members"}
      className={`flex h-11 w-11 items-center justify-center rounded-full border bg-white transition-colors duration-300 ${
        disabled
          ? "cursor-not-allowed border-border-light text-text-muted"
          : "border-border-light text-text-dark hover:border-primary hover:bg-primary hover:text-white"
      }`}
    >
      <Icon size={18} />
    </button>
  );
}

export default function TeamSection({ members = [], isPage = false }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [cardsPerView, setCardsPerView] = useState(getCardsPerView);
  const [cardStep, setCardStep] = useState(0);
  const firstCardRef = useRef(null);
  const touchStartX = useRef(0);

  useEffect(() => {
    const update = () => setCardsPerView(getCardsPerView());
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    const measureCard = () => {
      if (firstCardRef.current) setCardStep(firstCardRef.current.getBoundingClientRect().width + GAP);
    };
    const frame = window.requestAnimationFrame(measureCard);
    window.addEventListener("resize", measureCard);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", measureCard);
    };
  }, [cardsPerView, members.length]);

  const cardWidth = `calc((100% - ${(cardsPerView - 1) * GAP}px) / ${cardsPerView})`;
  const maxIndex = Math.max(0, members.length - cardsPerView);
  const activeIndex = Math.min(currentIndex, maxIndex);
  const canSlide = maxIndex > 0;
  const goTo = (index) => setCurrentIndex(Math.max(0, Math.min(index, maxIndex)));

  const Controls = (
    <div className="flex items-center gap-2">
      <ArrowControl direction="left" onClick={() => goTo(activeIndex - 1)} disabled={activeIndex === 0} />
      <ArrowControl direction="right" onClick={() => goTo(activeIndex + 1)} disabled={activeIndex >= maxIndex} />
    </div>
  );

  const Heading = isPage ? "h1" : "h2";

  return (
    <section
      id="team"
      className={`w-full bg-white ${isPage ? "pt-28 sm:pt-32" : "pt-12 lg:pt-16"} pb-12 lg:pb-16`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <UseInViewWrapper distance={20} duration={600} className="mb-3">
              <div className="group inline-flex items-center gap-2 text-base font-medium text-text-dark sm:text-lg">
                <span className="grid size-7 place-items-center overflow-hidden rounded-full bg-black text-white">
                  <span className="relative grid size-full place-items-center">
                    <ArrowUpRight size={17} aria-hidden="true" className="absolute transition-all duration-500 group-hover:translate-x-5 group-hover:-translate-y-5 group-hover:opacity-0" />
                    <ArrowUpRight size={17} aria-hidden="true" className="absolute -translate-x-4 translate-y-4 opacity-0 transition-all duration-500 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100" />
                  </span>
                </span>
                <span className="relative overflow-hidden leading-tight">
                  <span className="block transition-transform duration-300 group-hover:-translate-y-full">Our Team</span>
                  <span aria-hidden="true" className="absolute inset-0 translate-y-full transition-transform duration-300 group-hover:translate-y-0">Our Team</span>
                </span>
              </div>
            </UseInViewWrapper>
            <Heading className="text-[30px] font-semibold leading-[1.08] tracking-[-0.035em] text-text-dark sm:text-[38px] lg:text-[44px]">
              The people who plan, build and deliver your project
            </Heading>
          </div>
        </div>

        {members.length > 0 ? (
          <>
            <div
              className="relative -mx-3 mt-10 overflow-hidden px-3 pb-8 pt-3"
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
                className="flex"
                style={{
                  gap: GAP,
                  transform: `translateX(-${activeIndex * cardStep}px)`,
                  transition: "transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              >
                {members.map((member, index) => (
                  <TeamCard
                    key={member.id}
                    member={member}
                    animDelay={index < cardsPerView ? index * 80 : 0}
                    cardWidth={cardWidth}
                    ref={index === 0 ? firstCardRef : null}
                  />
                ))}
              </div>
              {canSlide && (
                <div className="absolute right-4 top-1/2 z-20 hidden -translate-y-1/2 lg:block">
                  <ArrowControl direction="right" onClick={() => goTo(activeIndex + 1)} disabled={activeIndex >= maxIndex} />
                </div>
              )}
            </div>

            {canSlide && <div className="flex justify-center lg:hidden">{Controls}</div>}

            {!isPage && (
              <div className="mt-8 flex justify-center">
                <Link
                  to="/team"
                  className="site-cta group text-sm font-semibold"
                >
                  Meet the whole team
                  <AnimatedPaperPlane Icon={FaUsers} />
                </Link>
              </div>
            )}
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
