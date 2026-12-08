import useInView from "../../hooks/useInView";

// Fades + lifts its children in once they scroll into view.
//
// usage:
// <UseInViewWrapper delay={100} duration={800} distance={50} className="my-class">
//   <YourComponent />
// </UseInViewWrapper>
export const UseInViewWrapper = ({
    children,
    delay = 0,
    duration = 700,
    distance = 30,
    className = "",
}) => {
    // Low threshold so tall blocks (e.g. the footer on a phone) still trigger.
    const [ref, isInView] = useInView({ threshold: 0.05, rootMargin: "0px 0px -4% 0px" });

    return (
        <div
            ref={ref}
            className={`${className} motion-reduce:opacity-100! motion-reduce:transform-none! motion-reduce:transition-none!`}
            style={{
                opacity: isInView ? 1 : 0,
                // `none` once visible: a leftover transform would create a stacking
                // context and make the element's contents render on their own layer.
                transform: isInView ? "none" : `translateY(${distance}px)`,
                transition: `opacity ${duration}ms ease, transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1)`,
                transitionDelay: `${delay}ms`,
                willChange: isInView ? "auto" : "opacity, transform",
            }}
        >
            {children}
        </div>
    );
};
