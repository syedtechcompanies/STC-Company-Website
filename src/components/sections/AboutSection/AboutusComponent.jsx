import { useFirestoreDocument } from "../../../lib/firestore.js";

const AboutusComponent = () => {
    const about = useFirestoreDocument("aboutSections/main") || {};
    const hero = about.hero || {};
    const mobileSubtitle = hero.mobileSubtitle || hero.subtitle || "Practical IT training and custom software engineering in Bannu—turning ambitious learners into builders through real projects, modern tech stacks, and hands-on mentorship.";
    const desktopSubtitle = hero.desktopSubtitle || hero.subtitle || "Where hands-on technology training and custom software engineering come together in Bannu. We bridge the gap between classroom theory and industry demand through real-world projects, modern development workflows, and direct mentorship—helping students build job-ready portfolios and freelancing careers while delivering reliable web platforms and digital solutions that help businesses launch, operate, and scale with confidence.";
    return (
    <section className="mt-24 w-full bg-white px-2 sm:px-3">
        <div className="relative mx-auto aspect-[16/8] w-full overflow-hidden rounded-2xl bg-primary">
            <img
                src={hero.heroImage || hero.backgroundImage || "https://res.cloudinary.com/dzo12ba3f/image/upload/v1796124551/public-site-images/bmkymlfxewjbfzjh4zjn.jpg"}
                alt="Syed Tech Company founder in his office"
                className="absolute inset-0 h-full w-full object-cover object-[center_28%]"
                loading="eager"
                fetchPriority="high"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/95 via-black/75 via-45% to-transparent to-75% sm:from-black/95 sm:via-black/80 sm:via-42% sm:to-transparent sm:to-62%" />

            <div className="absolute inset-0 z-10 flex items-center p-5 sm:p-8 lg:translate-y-10 lg:p-16">
                <div className="flex max-w-[640px] flex-col items-start text-left lg:max-w-[52%]">
                    <h1 className="text-4xl font-bold leading-none tracking-tight text-white sm:text-6xl xl:text-7xl">
                        {hero.title || "About Us"}
                    </h1>
                    <p className="mt-2.5 max-w-[215px] text-[10px] leading-snug text-white/90 sm:hidden">
                        {mobileSubtitle}
                    </p>
                    <p className="mt-3 hidden max-w-[220px] text-xs leading-relaxed text-white/95 sm:mt-5 sm:block sm:max-w-none sm:text-base">
                        {desktopSubtitle}
                    </p>
                </div>
            </div>
        </div>
    </section>
    );
};

export default AboutusComponent;
