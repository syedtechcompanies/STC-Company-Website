import { useRef, useLayoutEffect } from "react";
import gsap from "gsap";

// `as` decides the heading level. Sections use the default (h2); the main title
// of a page passes as="h1" so every page has exactly one h1.
// `title` may be a string or an array of strings (they are joined with a space).
export const SecHeading = ({
    title,
    subtitle,
    text = 'text-black',
    font = '',
    subText = '',
    as: Tag = 'h2',
}) => {
    const headingRef = useRef(null);
    const SubTag = Tag === 'h1' ? 'h2' : 'h3';
    const titleText = Array.isArray(title) ? title.join(' ') : title;

    useLayoutEffect(() => {
        const el = headingRef.current;
        if (!el) return;

        const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (reduceMotion) return;

        // Hide before the first paint (no flash), then reveal when the heading scrolls into view.
        gsap.set(el.children, { opacity: 0, y: 30 });

        let tween;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                observer.disconnect();
                tween = gsap.to(el.children, {
                    opacity: 1,
                    y: 0,
                    duration: 0.8,
                    stagger: 0.2,
                    ease: "power3.out",
                    clearProps: "transform",
                });
            },
            { threshold: 0.1 }
        );
        observer.observe(el);

        return () => {
            observer.disconnect();
            tween?.kill();
            gsap.set(el.children, { clearProps: "opacity,transform" });
        };
    }, []);

    return (
        <div ref={headingRef} className="max-w-3xl mt-2">
            <Tag className={`section-head ${text} ${font}`}>
                {titleText}
            </Tag>
            {subtitle ? <SubTag className={`section-head ${subText}`}>{subtitle}</SubTag> : null}
        </div>
    );
};
