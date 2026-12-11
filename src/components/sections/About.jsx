import React, { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { FaReact, FaHtml5, FaCss3Alt, FaJs, FaNodeJs, FaGitAlt, FaGithub, FaDocker } from "react-icons/fa6";
import { SiMongodb, SiTailwindcss, SiTypescript, SiVite } from "react-icons/si";
import AnimatedNumber from '../UI/AnimatedNumber';
import ScrollReveal from '../../hooks/ScrollReveal';
import { ArrowBtn } from '../UI/ArrowBtn';
// import { IkArrowButton } from '../UI/IkArrowButton';

// importing about data...
import { AboutData } from '../../constants/HomeData';
import { ClientLogos } from '../../constants/Clients.js'
import InfiniteScroller from '../common/InfiniteScroller.jsx';
import { useNavigate } from 'react-router-dom';
import Marquee from '../UI/Marquee.jsx';
import { useFirestoreDocument } from '../../lib/firestore.js';


//header scrollable text lines...
//Marquee logos
// const logos = ClientLogos.map((logo, i) => (
//   <img key={i} src={`/images/clients/${logo}`} alt={`Client ${i + 1}`} className="h-8 sm:h-12 object-contain" />
// ));
const techIcons = [
  { Icon: FaReact, color: "text-[#61DAFB]" },
  { Icon: FaHtml5, color: "text-[#E34F26]" },
  { Icon: FaCss3Alt, color: "text-[#1572B6]" },
  { Icon: FaJs, color: "text-[#F7DF1E]" },
  { Icon: FaNodeJs, color: "text-[#5FA04E]" },
  { Icon: SiMongodb, color: "text-[#47A248]" },
  { Icon: SiTailwindcss, color: "text-[#06B6D4]" },
  { Icon: SiTypescript, color: "text-[#3178C6]" },
  { Icon: FaGitAlt, color: "text-[#F05032]" },
  { Icon: FaGithub, color: "text-[#181717]" },
  { Icon: SiVite, color: "text-[#646CFF]" },
  { Icon: FaDocker, color: "text-[#2496ED]" },
];


const About = () => {
  const home = useFirestoreDocument('homeSections/main') || {};
  const snippet = home.about_snippet || {};
  const lines = [snippet.title || AboutData.heading, AboutData.highlight];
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

  let letterIdx = 0;

  return (
    <div className='flex items-center justify-center mt-8 lg:mt-16 pb-8'>
      <section
        ref={sectionRef}
        className="w-[97%] min-h-[calc(100vh-5rem)] px-2 md:px-10 pt-8 md:pt-10 pb-8 relative rounded-4xl bg-gradient-to-br from-[#f5faff] via-[#f2f8ff] to-[#edf6ff]"
      >
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row items-start md:flex-col md:items-center md:justify-center lg:flex-row lg:items-start mb-6 md:mb-9">
          <div ref={buttonRef} className="w-full sm:w-55 shrink-0 pt-1 mb-4 sm:mb-0 flex sm:block md:flex md:justify-center md:w-auto lg:w-55 lg:block justify-center">
            <ArrowBtn
              label={snippet.ctaLabel || "About Us"}
              iconBg="bg-black"
              iconColor="text-white"
              textColor="text-black"
              padding="px-2 py-2"
              hoverBtnBg="hover:bg-white"
              hoverIconBg="group-hover:bg-black"
              hoverTextColor="group-hover:text-black"
              onClick={() => navigate(snippet.ctaLink || "/about")}
            />
          </div>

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
          <div className="w-full lg:w-auto lg:shrink-0 md:flex md:justify-center">
            <ScrollReveal className="aspect-[4/5] w-full rounded-3xl overflow-hidden bg-[#1e1e2e] md:aspect-auto md:h-[22rem] md:w-[32rem] lg:h-[32rem]">
              <img
                src={snippet.image || AboutData.image}
                alt="Profile"
                className="w-full h-full object-cover object-top"
                onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = "https://res.cloudinary.com/dzblxtvh9/image/upload/v1776410357/about-hero_a6dxph.webp"; }}
              />
            </ScrollReveal>
          </div>


          {/* Stats Section */}
          <div className="w-full grid justify-center items-center lg:justify-start gap-2 pt-2 md:px-2 md:py-4 font-thin min-w-0">

            <div className='mx-auto lg:mx-0'>
              <p ref={descRef} className="text-[14px] sm:text-[15px] md:text-[20px] text-text-muted flex flex-col tracking-tighter leading-relaxed pb-12">
                <span className='md:ml-30'>
                  {snippet.body ? snippet.body : <><strong className="text-text-dark font-thin">{AboutData.description.strong}</strong>{' '}
                  <span>{AboutData.description.span1}</span></>}
                </span>
                {!snippet.body && <><span>{AboutData.description.span2}</span>
                <span>{AboutData.description.span3}</span></>}
              </p>
            </div>


            {home.stats?.active !== false && (Array.isArray(home.stats?.stats) ? (
              <div ref={statsCardRef} className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {home.stats.stats.map((stat, index) => (
                  <div key={`${stat.label || "stat"}-${index}`} className="min-h-36 rounded-2xl bg-white p-5">
                    <span className="text-4xl font-medium text-gray-800">{stat.value}</span>
                    <h3 className="mt-4 text-lg font-medium text-gray-800">{stat.label}</h3>
                  </div>
                ))}
              </div>
            ) : <div ref={statsCardRef} className='grid lg:grid-cols-2 gap-2 bg-bg-white max-w-full w-full'>

              {/* Left Column */}
              <div className="flex flex-col gap-1 overflow-hidden">
                <div className="bg-white rounded-2xl px-4 py-2 flex justify-between h-22">
                  <span className="text-4xl font-medium text-gray-800 flex items-center gap-0.5">
                    <AnimatedNumber number={27} />
                    <span className=''>+</span>
                  </span>
                  <span className="text-text-muted text-sm font-mono">01</span>
                </div>

                <div className="bg-white rounded-2xl p-6 flex flex-col justify-between min-h-52 lg:min-h-60 w-full">
                  <div className="text-right">
                    <h3 className="text-xl font-medium text-gray-800 leading-tight">Success project <br /> completed</h3>
                  </div>
                  <p className="text-gray-500 text-sm max-w-50">
                    {AboutData.stats.note}
                  </p>
                </div>
              </div>

              {/* Right Column */}
              <div className="flex flex-col gap-1 overflow-hidden">
                <div className="bg-white rounded-2xl px-4 py-2 flex justify-between h-22">
                  <p className="text-4xl font-medium text-gray-800 flex items-center gap-0.5">
                    <AnimatedNumber number={95} />
                    <span>%</span>
                  </p>
                  <span className="text-gray-400 text-sm font-mono">02</span>
                </div>

                <div className=" cards bg-white rounded-2xl p-6 flex flex-col justify-between min-h-52 lg:min-h-60 w-full">
                  <div className="text-right">
                    <h3 className="text-xl font-medium text-gray-800 leading-tight">Customer <br /> satisfaction rate</h3>
                  </div>

                  <div className="hidden md:flex items-center mt-auto overflow-hidden relative">
                    <div className="w-full opacity-70 hover:opacity-100 transition duration-300">

                      <Marquee
                        items={techIcons.map(({ Icon, color }) => ({
                          icon: <Icon aria-hidden="true" className={`size-10 ${color}`} />,
                          label: "",
                        }))}
                        speed={30}
                      />

                    </div>
                  </div>
                </div>
              </div>


            </div>)}
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
