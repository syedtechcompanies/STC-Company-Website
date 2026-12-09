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

    // Keep geometry observable so the IntersectionObserver can detect entry.
    gsap.set(el, { opacity: 0, y: 24 });

    let tween;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        tween = gsap.to(el, {
          opacity: 1,
          y: 0,
          duration: 0.9,
          delay,
          ease: 'power3.out',
          clearProps: 'opacity,transform',
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px -10% 0px' }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      tween?.kill();
      gsap.set(el, { clearProps: 'opacity,transform' });
    };
  }, [delay]);

  return (
    <div ref={wrapperRef} className={className}>
      {children}
    </div>
  );
};

export default ScrollReveal;
