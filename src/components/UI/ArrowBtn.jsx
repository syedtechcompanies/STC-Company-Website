import { useRef, useLayoutEffect } from "react";
import { Link } from "react-router-dom";
import { BsArrowUpRight } from "react-icons/bs";
import { FaArrowLeft, FaPaperPlane } from "react-icons/fa";
import AnimatedPaperPlane from "./AnimatedPaperPlane";
import gsap from "gsap";

const ICON_BY_LABEL = {
    "Contact Us": FaPaperPlane,
    "Back to Services": FaArrowLeft,
};

// Only accessibility / identity props are forwarded to the DOM. Older call sites
// still pass styling props (btnBg, iconBg, padding ...) that must NOT reach the DOM.
const pickDomProps = (props) =>
    Object.fromEntries(
        Object.entries(props).filter(
            ([key]) =>
                key.startsWith("aria-") ||
                key.startsWith("data-") ||
                key === "tabIndex" ||
                key === "id" ||
                key === "title"
        )
    );

export const ArrowBtn = ({ label, onClick, disabled = false, Icon, to, className: customClassName = "", ...props }) => {
    const btnRef = useRef(null);
    const rest = pickDomProps(props);
    const ButtonIcon = Icon || ICON_BY_LABEL[label] || BsArrowUpRight;
    const className = `site-cta group text-sm font-semibold disabled:transform-none ${label ? "" : "site-cta-iconly"} ${customClassName}`;

    // Layout effect = the start state is applied before the first paint (no flicker).
    useLayoutEffect(() => {
        const node = btnRef.current;
        if (!node) return undefined;

        if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;

        const tween = gsap.fromTo(
            node,
            { opacity: 0, y: 20 },
            {
                opacity: 1,
                y: 0,
                duration: 0.6,
                ease: "power3.out",
                // Remove the inline transform afterwards, otherwise it overrides
                // the CSS hover lift (.site-cta:hover) for good.
                clearProps: "opacity,transform",
            }
        );

        return () => {
            tween.kill();
            gsap.set(node, { clearProps: "opacity,transform" });
        };
    }, []);

    const content = (
        <>
            {label ? <span>{label}</span> : null}
            <AnimatedPaperPlane Icon={ButtonIcon} />
        </>
    );

    if (to) {
        return (
            <Link ref={btnRef} to={to} className={className} {...rest}>
                {content}
            </Link>
        );
    }

    return (
        <button
            ref={btnRef}
            type="button"
            onClick={onClick}
            disabled={disabled}
            className={className}
            {...rest}
        >
            {content}
        </button>
    );
};
