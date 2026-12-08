import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import AnimatedPaperPlane from "../../UI/AnimatedPaperPlane";
import { FaTools } from "react-icons/fa";

const storyImages = [
    {
        src: "https://res.cloudinary.com/dzo12ba3f/image/upload/v1778054586/file_qd9o9h.webp",
        alt: "Our team presenting a project",
        className: "left-[2%] top-[6%] z-10 w-[55%] -rotate-[6deg]",
        entranceOrder: 2,
    },
    {
        src: "https://res.cloudinary.com/dzo12ba3f/image/upload/v1778054583/file_dopmcv.webp",
        alt: "Our team working together",
        className: "right-[1%] top-[4%] z-10 w-[54%] rotate-[6deg]",
        entranceOrder: 0,
    },
    {
        src: "https://res.cloudinary.com/dzo12ba3f/image/upload/v1778054582/file_o4rme5.webp",
        alt: "Our team sharing their knowledge",
        className: "bottom-[1%] left-[19%] z-20 w-[62%] -rotate-[3deg]",
        entranceOrder: 1,
    },
];

const StoryComponent = () => {
    const collageRef = useRef(null);
    const canAnimateOnScroll =
        typeof window !== "undefined" &&
        "IntersectionObserver" in window &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const [collageVisible, setCollageVisible] = useState(!canAnimateOnScroll);

    useEffect(() => {
        const collage = collageRef.current;
        if (!collage || !canAnimateOnScroll) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                setCollageVisible(true);
                observer.disconnect();
            },
            { threshold: 0.2, rootMargin: "0px 0px -8% 0px" }
        );

        observer.observe(collage);
        return () => observer.disconnect();
    }, [canAnimateOnScroll]);

    return (
    <section id="about-story" className="w-full bg-white px-4 py-10 sm:px-6 sm:py-14 lg:py-16">
        <div className="relative mx-auto w-full max-w-7xl">
            <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[1fr_1fr] lg:gap-5 xl:gap-10">
                <div className="relative z-20">
                    <p className="mb-4 text-sm font-semibold uppercase tracking-[0.14em] text-text-label">Our Story</p>

                    <h2 className="max-w-[700px] text-[34px] font-bold leading-[1.08] tracking-[-0.045em] text-text-dark sm:text-[40px] md:text-[44px]">
                        From a focused beginning to
                        <br className="hidden xl:block" />
                        {" "}experiences built to endure
                    </h2>

                    <div className="mt-5 max-w-[590px] space-y-3 text-[14px] leading-[1.45] text-text-label sm:text-[15px] sm:leading-relaxed">
                        <p>
                            Syed Tech Company was founded to help organizations solve real problems
                            through thoughtful technology. We bring together software development,
                            product design, and practical business insight to create useful digital
                            experiences.
                        </p>
                        <p>
                            We focus on clear communication, reliable delivery, and solutions built
                            around each client's needs. From early planning through launch, our team
                            works to make every project useful, accessible, and ready to grow.
                        </p>
                    </div>

                    <Link
                        to="/services"
                        className="site-cta group mt-6 text-sm font-semibold"
                    >
                        Explore Our Services
                        <AnimatedPaperPlane Icon={FaTools} />
                    </Link>

                </div>

                <div ref={collageRef} className="relative mx-auto h-[300px] w-full max-w-[700px] sm:h-[380px] lg:h-[420px] xl:h-[460px]">
                    {storyImages.map((image) => (
                        <div
                            key={image.src}
                            className={`absolute overflow-hidden rounded-[20px] border-[5px] border-white bg-bg-section shadow-[0_18px_40px_-22px_rgba(0,0,0,0.35)] transition-[rotate] duration-500 hover:z-30 hover:rotate-0 sm:rounded-[26px] sm:border-[7px] ${canAnimateOnScroll ? (collageVisible ? "story-card-enter" : "story-card-pending") : ""} ${image.className}`}
                            style={{ animationDelay: `${image.entranceOrder * 180}ms` }}
                        >
                            <img
                                src={image.src}
                                alt={image.alt}
                                className="aspect-[1.18/1] h-auto w-full object-cover"
                                loading="lazy"
                                decoding="async"
                            />
                        </div>
                    ))}

                </div>
            </div>
        </div>
        <style>{`
            @keyframes storyCardEnter {
                from { opacity: 0; transform: translateX(48px); }
                to { opacity: 1; transform: translateX(0); }
            }
            .story-card-pending {
                opacity: 0;
            }
            .story-card-enter {
                animation: storyCardEnter 700ms cubic-bezier(0.22, 1, 0.36, 1) both;
            }
        `}</style>
    </section>
    );
};

export default StoryComponent;
