import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';

// Fade-up reveal when the element scrolls into view.
const ScrollReveal = ({ children, className = '', delay = 0 }) => {
  const wrapperRef = useRef(null);

  useLayoutEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window)) return;

    // Keep the element measurable by IntersectionObserver while hiding its content.
    gsap.set(el, { opacity: 0 });

    let tween;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        tween = gsap.fromTo(el, {
          clipPath: 'inset(0% 0% 100% 0%)',
          opacity: 0,
        }, {
          clipPath: 'inset(0% 0% 0% 0%)',
          opacity: 1,
          duration: 1.1,
          delay,
          ease: 'power3.out',
          clearProps: 'clipPath,opacity',
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px -10% 0px' }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      tween?.kill();
      gsap.set(el, { clearProps: 'clipPath,opacity' });
    };
  }, [delay]);

  return (
    <div ref={wrapperRef} className={className}>
      {children}
    </div>
  );
};

export default ScrollReveal;
