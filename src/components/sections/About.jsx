import React, { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import ScrollReveal from '../../hooks/ScrollReveal';
import { ArrowBtn } from '../UI/ArrowBtn';
import { useNavigate } from 'react-router-dom';
import { useFirestoreCollection, useFirestoreDocument } from '../../lib/firestore.js';
import { usePublicImage } from '../common/PublicImagesProvider.jsx';


const About = () => {
  const home = useFirestoreDocument('homeSections/main') || {};
  const projects = useFirestoreCollection('projects');
  const snippet = home.about_snippet || {};
  const aboutImage = usePublicImage("about-snippet", snippet.image);
  const lines = [snippet.title, snippet.highlight].filter(Boolean);
  const sectionRef = useRef(null);
  const [letters, setLetters] = useState([]);
  const letterEls = useRef([]);
  const animatedRef = useRef(false);

  const navigate = useNavigate()

  // Refs for GSAP animations
  const buttonRef = useRef(null);
  const headingRef = useRef(null);
  const descRef = useRef(null);
  const statsCardRef = useRef(null);

  useEffect(() => {
    const chars = [];
    lines.forEach((line, li) => {
      if (li > 0) chars.push({ char: '\n' });
      for (const ch of line) chars.push({ char: ch });
    });
    setLetters(chars);
  }, [lines[0], lines[1]]);

  // Scroll triggered section animations
  useEffect(() => {
    const targets = [buttonRef, headingRef, descRef, statsCardRef];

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
          gsap.to(descRef.current, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out', delay: 0.15 })
          gsap.to(statsCardRef.current, { opacity: 1, y: 0, duration: 0.85, ease: 'power2.out', delay: 0.15 });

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

    const handleScroll = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const winH = window.innerHeight;
      const progress = Math.max(0, Math.min(1,
        (winH - rect.top) / (sectionRef.current.offsetHeight + winH * 0.4)
      ));
      paintLetters(Math.floor(progress * total));
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    // Initial animation if already visible
    const rect = sectionRef.current?.getBoundingClientRect();
    if (rect && rect.top < window.innerHeight * 0.9) {
      let i = 0;
      const tick = () => {
        if (i <= total) {
          paintLetters(i);
          i += 3;
          setTimeout(tick, 20);
        }
      };
      tick();
    }

    return () => window.removeEventListener('scroll', handleScroll);
  }, [letters, paintLetters]);

  if (snippet.active === false || (!snippet.title && !snippet.highlight && !snippet.body)) return null;

  let letterIdx = 0;

  return (
    <div className='flex items-center justify-center mt-8 lg:mt-16 pb-8'>
      <section
        ref={sectionRef}
        className="relative w-[97%] min-h-[calc(100vh-5rem)] rounded-4xl bg-[#f2fafc] px-2 pb-8 pt-8 md:px-10 md:pt-10"
      >
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row items-start md:flex-col md:items-center md:justify-center lg:flex-row lg:items-start mb-6 md:mb-9">
          {snippet.ctaLabel && <div ref={buttonRef} className="w-full sm:w-55 shrink-0 pt-1 mb-4 sm:mb-0 flex sm:block md:flex md:justify-center md:w-auto lg:w-55 lg:block justify-center">
            <ArrowBtn
              label={snippet.ctaLabel}
              iconBg="bg-black"
              iconColor="text-white"
              textColor="text-black"
              padding="px-2 py-2"
              hoverBtnBg="hover:bg-white"
              hoverIconBg="group-hover:bg-black"
              hoverTextColor="group-hover:text-black"
              onClick={() => navigate(snippet.ctaLink || "/about")}
            />
          </div>}

          <h1 ref={headingRef} className="w-full text-center flex-1 text-6.5 sm:text-[34px] md:text-[40px] tracking-tighter sm:text-left md:text-center lg:text-left sm:px-6 md:px-0 lg:px-34 py-2 md:py-10 leading-tight">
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
          </h1>
        </div>

        {/* Content Section */}
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-14 items-start">
          {/* Image Section */}
          {aboutImage && <div className="w-full lg:w-auto lg:shrink-0 md:flex md:justify-center">
            <ScrollReveal className="aspect-[4/5] w-full rounded-3xl overflow-hidden bg-[#1e1e2e] md:aspect-auto md:h-[22rem] md:w-[32rem] lg:h-[32rem]">
              <img
                src={aboutImage}
                alt="Profile"
                className="w-full h-full object-cover object-top"
              />
            </ScrollReveal>
          </div>}


          {/* Stats Section */}
          <div className="w-full grid justify-center items-center lg:justify-start gap-2 pt-2 md:px-2 md:py-4 font-thin min-w-0">

            <div className='mx-auto lg:mx-0'>
              <p ref={descRef} className="text-[14px] sm:text-[15px] md:text-[20px] text-text-muted flex flex-col tracking-tighter leading-relaxed pb-12">
                <span className='md:ml-30'>
                  {snippet.body}
                </span>
              </p>
            </div>


            {home.stats?.active !== false && Array.isArray(home.stats?.stats) && home.stats.stats.length > 0 && (
              <div ref={statsCardRef} className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {home.stats.stats.map((stat, index) => (
                  <div key={`${stat.label || "stat"}-${index}`} className="min-h-36 rounded-2xl bg-white p-5">
                    <span className="text-4xl font-medium text-gray-800">
                      {/success\s+projects?/i.test(stat.label || "")
                        ? `${projects.length}+`
                        : stat.value}
                    </span>
                    <h3 className="mt-4 text-lg font-medium text-gray-800">{stat.label}</h3>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
