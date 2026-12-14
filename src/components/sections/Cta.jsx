import { ArrowBtn } from "../UI/ArrowBtn";
import { useFirestoreDocument } from "../../lib/firestore.js";


// ─── CTASection ───────────────────────────────────────────────────────────────
const CTASection = ({ pageContent }) => {
    const home = useFirestoreDocument("homeSections/main") || {};
    const content = pageContent || home.cta_banner || {};
    if (!content.title && !content.subtitle && !content.ctaLabel) return null;
    return (
    <>

        <section className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden bg-bg-card pt-20 lg:pt-28" style={content.backgroundImage ? { backgroundImage: `linear-gradient(rgba(15,23,42,.78), rgba(15,23,42,.78)), url("${content.backgroundImage}")`, backgroundPosition: "center", backgroundSize: "cover" } : undefined}>
            <div className="w-full">

                <div className="flex flex-col gap-16">

                    {/* ── Center content ── */}
                    <div className="flex flex-col items-center text-center gap-6 px-0 lg:px-8">

                        <h2 className="text-text-primary text-3xl sm:text-4xl font-medium tracking-tight">
                            {content.title || ""}
                        </h2>

                        <p className="text-text-muted text-lg leading-relaxed max-w-150">
                            {content.subtitle || ""}
                        </p>

                        {/* ArrowBtn renders the router Link itself (no nested <a><button>) */}
                        {content.ctaLabel && <ArrowBtn label={content.ctaLabel} to={content.ctaLink || "/contact"} />}

                    </div>

                </div>
            </div>
        </section>
    </>
    );
};

export default CTASection;
