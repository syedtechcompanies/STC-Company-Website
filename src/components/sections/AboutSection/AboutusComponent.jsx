import { useFirestoreDocument } from "../../../lib/firestore.js";

const AboutusComponent = () => {
    const about = useFirestoreDocument("aboutSections/main") || {};
    const hero = about.hero || {};
    const publicAboutHero = hero.heroImage || hero.backgroundImage || "";

    if (hero.active === false || (!hero.title && !hero.subtitle && !hero.heroImage && !hero.backgroundImage)) return null;

    // Title ka aakhri lafz mobile par blue hoga ("About us" mein "us")
    const words = (hero.title || "").trim().split(/\s+/);
    const lastWord = words.pop();
    const firstWords = words.join(" ");

    return (
        <section className="mt-16 w-full bg-white px-3 sm:mt-24">
            <div className="relative mx-auto flex w-full flex-col overflow-hidden rounded-[22px] border border-black bg-black shadow-[0_12px_35px_rgba(0,0,0,0.12)] sm:aspect-[16/8] sm:rounded-2xl sm:shadow-none">
                {/* Image */}
                <div className="relative aspect-[4/5] w-full overflow-hidden sm:absolute sm:inset-0 sm:aspect-auto">
                    {publicAboutHero && (
                        <img
                            src={publicAboutHero}
                            alt="Syed Tech Companies founder in his office"
                            className="absolute inset-0 h-full w-full object-cover object-[82%_center] sm:scale-[1.01] sm:object-[center_25%]"
                            loading="eager"
                            fetchPriority="high"
                        />
                    )}
                    {/* Mobile: neeche halka fade */}
                    <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black via-black/60 to-transparent sm:hidden" />
                </div>

                {/* Desktop gradient */}
                <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-black/95 via-black/80 via-[42%] to-transparent to-[62%] sm:block" />

                {/* Content */}
                <div className="relative z-10 -mt-10 flex items-start px-4 pb-6 sm:absolute sm:inset-0 sm:mt-0 sm:items-center sm:p-8 lg:translate-y-10 lg:p-16">
                    <div className="flex w-full flex-col items-start text-left sm:max-w-[560px] lg:max-w-[40%]">
                        <h1 className="text-[30px] font-bold leading-[1.05] tracking-tight text-white sm:text-6xl xl:text-7xl">
                            {firstWords}
                            {firstWords && " "}
                            <span className="text-[#fbfcfd] sm:text-white">{lastWord}</span>
                        </h1>

                        <p className="mt-3 text-[13px] leading-[1.6] text-white/85 sm:mt-5 sm:max-w-md sm:text-base sm:leading-relaxed sm:text-white/95">
                            {hero.subtitle}
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default AboutusComponent;
