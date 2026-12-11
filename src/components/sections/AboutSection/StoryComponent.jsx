import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { ArrowBtn } from "../../UI/ArrowBtn";
import ScrollReveal from "../../../hooks/ScrollReveal";
import { useFirestoreDocument } from "../../../lib/firestore.js";

const storyImages = [
    {
        src: "https://res.cloudinary.com/dzo12ba3f/image/upload/v1778054586/file_qd9o9h.webp",
        alt: "Our team presenting a project",
    },
    {
        src: "https://res.cloudinary.com/dzo12ba3f/image/upload/v1778054583/file_dopmcv.webp",
        alt: "Our team working together",
    },
    {
        src: "https://res.cloudinary.com/dzo12ba3f/image/upload/v1778054582/file_o4rme5.webp",
        alt: "Our team sharing their knowledge",
    },
];

const collage = [
    "top-[2%] left-[1%] w-[51%] aspect-[6/5] -rotate-3 z-10",
    "top-[7%] right-0 w-[49%] aspect-[6/5] rotate-3 z-20",
    "bottom-0 left-[21%] w-[58%] aspect-[3/2] -rotate-2 z-30",
];

const StoryComponent = () => {
    const navigate = useNavigate();
    const [selected, setSelected] = useState(null);
    const about = useFirestoreDocument("aboutSections/main") || {};
    const story = about.story || {};

    useEffect(() => {
        if (!selected) return undefined;

        const onKeyDown = (event) => {
            if (event.key === "Escape") setSelected(null);
        };
        const previousOverflow = document.body.style.overflow;

        window.addEventListener("keydown", onKeyDown);
        document.body.style.overflow = "hidden";

        return () => {
            window.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = previousOverflow;
        };
    }, [selected]);

    return (
        <div className="w-full bg-white pt-20">
            <ScrollReveal className="w-full">
                <section className="relative mx-4 overflow-hidden rounded-3xl bg-white sm:mx-6 lg:mx-10 xl:mx-12">
                    <div className="relative grid grid-cols-1 items-center gap-10 p-6 sm:p-10 lg:grid-cols-2 lg:gap-10 lg:p-12">
                        <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
                            <div className="mb-3 sm:mb-4 md:mb-5">
                                <ArrowBtn
                                    onClick={() => navigate("/services")}
                                    label="Our Services"
                                    iconBg="bg-black"
                                    iconColor="text-white"
                                    textColor="text-black"
                                    padding="px-2 py-2"
                                    hoverBtnBg="hover:bg-white"
                                    hoverIconBg="group-hover:bg-black"
                                    hoverTextColor="group-hover:text-black"
                                />
                            </div>

                            <h2 className="text-2xl font-medium leading-tight tracking-tight sm:text-3xl lg:text-[34px] xl:text-[38px]">
                                {story.title || "Starting small to shaping"}
                                <br className="hidden sm:block" />
                                digital experiences
                            </h2>

                            <div className="mt-5 flex max-w-xl flex-col gap-4">
                                <p className="text-[15px] leading-relaxed tracking-tight text-gray-500">
                                    {story.body?.split("\n")[0] || "SSIB IT Institute was started with a simple goal — to provide practical and skill-based education to students in our region. From a small setup, we have grown into a learning platform where students gain real-world knowledge in web development, graphic design, freelancing, and more."}
                                </p>
                                <p className="text-[15px] leading-relaxed tracking-tight text-gray-500">
                                    {story.body?.split("\n").slice(1).join("\n") || "Our focus is not just on theory, but on hands-on practice. Students work on real projects, build their portfolios, and learn how to earn online using modern tools and technologies. We aim to make every student confident and job-ready."}
                                </p>
                            </div>
                            {(story.founded || story.location) && <p className="mt-4 text-sm font-medium text-gray-500">{[story.founded && `Founded ${story.founded}`, story.location].filter(Boolean).join(" · ")}</p>}
                        </div>

                        <div className="relative w-full">
                            <div className="grid grid-cols-3 gap-2.5 sm:gap-4 lg:hidden">
                                {storyImages.map((image, index) => (
                                    <button
                                        key={image.alt}
                                        type="button"
                                        aria-label={`View ${image.alt} full screen`}
                                        onClick={() => setSelected(image)}
                                        className="h-44 min-w-0 cursor-zoom-in overflow-hidden rounded-xl border-4 border-white p-0 text-left shadow-lg sm:h-72"
                                    >
                                        <img
                                            src={index === 0 && story.image ? story.image : image.src}
                                            alt={image.alt}
                                            className="h-full w-full object-cover object-top transition-transform duration-500 hover:scale-110"
                                            loading="lazy"
                                        />
                                    </button>
                                ))}
                            </div>

                            <div className="relative hidden h-[24rem] w-full lg:block lg:translate-y-6 xl:h-[27rem] xl:translate-y-8">
                                <div
                                    aria-hidden="true"
                                    className="absolute right-[-1%] top-[4%] aspect-square w-[38%] rotate-[50deg] rounded-[2.4rem] bg-black"
                                />
                                {storyImages.map((image, index) => (
                                    <button
                                        key={image.alt}
                                        type="button"
                                        aria-label={`View ${image.alt} full screen`}
                                        onClick={() => setSelected(image)}
                                        className={`absolute cursor-zoom-in appearance-none overflow-hidden rounded-2xl border-[5px] border-white bg-white p-0 text-left shadow-xl transition-transform duration-500 ease-out hover:z-40 hover:scale-[1.08] ${collage[index]}`}
                                    >
                                        <img
                                            src={index === 0 && story.image ? story.image : image.src}
                                            alt={image.alt}
                                            className="h-full w-full object-cover object-top"
                                            loading="lazy"
                                        />
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>
            </ScrollReveal>

            {selected &&
                createPortal(
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label={selected.alt}
                        className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/85 p-4 sm:p-8"
                        onClick={() => setSelected(null)}
                    >
                        <button
                            type="button"
                            aria-label="Close image"
                            onClick={() => setSelected(null)}
                            className="absolute right-4 top-4 h-10 w-10 rounded-full bg-white/15 text-2xl leading-none text-white transition hover:bg-white/30"
                        >
                            ×
                        </button>
                        <img
                            src={selected.src}
                            alt={selected.alt}
                            onClick={(event) => event.stopPropagation()}
                            className="max-h-[90vh] max-w-[95vw] rounded-xl object-contain shadow-2xl"
                        />
                    </div>,
                    document.body
                )}
        </div>
    );
};

export default StoryComponent;
