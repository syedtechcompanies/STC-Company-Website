import React, { useEffect, useLayoutEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ArrowBtn } from '../UI/ArrowBtn';
// import { IkArrowButton } from '../UI/IkArrowButton';

// importing about data...
import { AboutData } from '../../constants/HomeData';

const LINES = [`${AboutData.heading}`, `${AboutData.highlight}`];
const ABOUT_PRINCIPLES = [
  {
    title: "Strategy before code",
    description: "Align business goals, customers, and workflows before we begin.",
  },
  {
    title: "Put people first",
    description: "Understand real needs and shape the experience around them.",
  },
  {
    title: "Design with purpose",
    description: "Turn priorities into clear, easy-to-use digital experiences.",
  },
  {
    title: "Build with precision",
    description: "Create dependable software with care and consistency.",
  },
  {
    title: "Create lasting progress",
    description: "Build reliable solutions that can grow with your business.",
  },
];


const About = () => {
  const sectionRef = useRef(null);
  const aboutImageCardRef = useRef(null);
  const [letters, setLetters] = useState([]);
  const letterEls = useRef([]);
  const animatedRef = useRef(false);

  // Refs for GSAP animations
  const buttonRef = useRef(null);
  const headingRef = useRef(null);
  const principlesRef = useRef(null);

  useLayoutEffect(() => {
    const imageCard = aboutImageCardRef.current;
    if (!imageCard) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canHover = window.matchMedia('(hover: hover)').matches;

    const handleMouseEnter = () => {
      gsap.to(imageCard, {
        scale: 1.06,
        rotateY: 8,
        rotateX: 3,
        duration: 0.5,
        ease: 'power2.out',
      });
    };

    const handleMouseLeave = () => {
      gsap.to(imageCard, {
        scale: 1,
        rotateY: 0,
        rotateX: 0,
        duration: 0.6,
        ease: 'elastic.out(1, 0.3)',
      });
    };

    if (canHover && !reduceMotion) {
      imageCard.addEventListener('mouseenter', handleMouseEnter);
      imageCard.addEventListener('mouseleave', handleMouseLeave);
    }

    return () => {
      gsap.killTweensOf(imageCard);
      imageCard.removeEventListener('mouseenter', handleMouseEnter);
      imageCard.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  useEffect(() => {
    const chars = [];
    LINES.forEach((line, li) => {
      if (li > 0) chars.push({ char: '\n' });
      for (const ch of line) chars.push({ char: ch });
    });
    setLetters(chars);
  }, []);

  // Scroll triggered section animations
  useEffect(() => {
    const targets = [buttonRef, headingRef, principlesRef];

    targets.forEach(ref => {
      if (ref.current) gsap.set(ref.current, { opacity: 0, y: 30 });
    });

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !animatedRef.current) {
          animatedRef.current = true;

          const tl = gsap.timeline();
          gsap.to(buttonRef.current, { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out', delay: 0.4 })
          gsap.to(headingRef.current, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out', delay: 0.15 })
          gsap.to(principlesRef.current, { opacity: 1, y: 0, duration: 0.85, ease: 'power2.out', delay: 0.15 });

          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const paintLetters = useCallback((count) => {
    letterEls.current.forEach((el, i) => {
      if (el) {
        el.style.color = i < count ? '#111111' : '#BBBBBB';
      }
    });
  }, []);

  useEffect(() => {
    if (letters.length === 0) return;

    const textLetters = letters.filter(l => l.char !== '\n' && l.char !== ' ');
    const total = textLetters.length;

    let frame = 0;
    let tickTimer = 0;

    const update = () => {
      frame = 0;
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const winH = window.innerHeight;
      const progress = Math.max(0, Math.min(1,
        (winH - rect.top) / (sectionRef.current.offsetHeight + winH * 0.4)
      ));
      paintLetters(Math.floor(progress * total));
    };

    const handleScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    // Initial animation if already visible
    const rect = sectionRef.current?.getBoundingClientRect();
    if (rect && rect.top < window.innerHeight * 0.9) {
      let i = 0;
      const tick = () => {
        if (i <= total) {
          paintLetters(i);
          i += 3;
          tickTimer = window.setTimeout(tick, 20);
        }
      };
      tick();
    }

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (frame) window.cancelAnimationFrame(frame);
      window.clearTimeout(tickTimer);
    };
  }, [letters, paintLetters]);

  let letterIdx = 0;

  return (
    <div className='mt-8 lg:mt-12 pb-8'>
      <section
        ref={sectionRef}
        className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 md:px-10 pt-6 md:pt-10 pb-8"
      >
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row items-start md:flex-col md:items-center md:justify-center lg:flex-row lg:items-start mb-6 md:mb-9">
          <div ref={buttonRef} className="w-full sm:w-55 shrink-0 pt-1 mb-4 sm:mb-0 flex sm:block md:flex md:justify-center md:w-auto lg:w-55 lg:block justify-center">
            <ArrowBtn
              label="About Us"
              iconBg="bg-black"
              iconColor="text-white"
              textColor="text-black"
              padding="px-2 py-2"
              hoverBtnBg="hover:bg-white"
              hoverIconBg="group-hover:bg-black"
              hoverTextColor="group-hover:text-black"
              to="/about"
            />
          </div>

          <h2 ref={headingRef} className="w-full text-center flex-1 text-[28px] sm:text-[34px] md:text-[40px] tracking-tighter sm:text-left md:text-center lg:text-left sm:px-6 md:px-0 lg:px-20 py-2 md:py-6 leading-tight">
            {letters.map((item, i) => {
              if (item.char === '\n') return <br key={i} />;
              if (item.char === ' ') {
                return <span key={i} className="inline-block w-[0.27em]">&nbsp;</span>;
              }
              const idx = letterIdx++;
              return (
                <span
                  key={i}
                  ref={el => { letterEls.current[idx] = el; }}
                  className="inline transition-colors duration-100 text-zinc-900"
                  style={{ color: '#BBBBBB' }}
                >
                  {item.char}
                </span>
              );
            })}
          </h2>
        </div>

        {/* Content Section */}
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-20 items-start md:items-center">
          {/* Image Section */}
          <div className="w-full lg:w-auto lg:shrink-0 md:flex md:justify-center">
            <div
              ref={aboutImageCardRef}
              className="w-full md:w-88 h-72 sm:h-82 md:h-108 rounded-3xl overflow-hidden bg-bg-section"
            >
              <img
                src={AboutData.image}
                alt="Syed Muneeb, founder of Syed Tec Company"
                loading="eager"
                fetchPriority="high"
                className="h-full w-full object-cover object-top"
              />
            </div>
          </div>


          <div className="w-full min-w-0 pt-2 md:px-2 md:py-2 lg:mr-6">
            <div
              ref={principlesRef}
              className="flex min-h-[18rem] flex-col sm:min-h-[20.5rem] md:min-h-[27rem]"
            >
              {ABOUT_PRINCIPLES.map((principle, index) => (
                <article
                  key={principle.title}
                  className="flex flex-1 items-center gap-4 border-b border-border-light py-3 sm:gap-5"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#0062F7] text-sm font-bold tracking-wide text-white shadow-[0_6px_16px_-4px_rgba(0,98,247,0.4)]">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold leading-tight tracking-tight text-text-dark sm:text-lg">
                      {principle.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-text-label sm:text-[15px]">
                      {principle.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
