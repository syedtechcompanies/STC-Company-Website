import { ArrowBtn } from "../UI/ArrowBtn";
import { CTAData } from "../../constants/HomeData";


// ─── CTASection ───────────────────────────────────────────────────────────────
const CTASection = () => (
    <>

        <section className="bg-bg-card pt-20 lg:pt-28 overflow-hidden">
            <div className="max-w-[1320px] mx-auto px-2 lg:px-0">

                <div className="flex flex-col gap-16">

                    {/* ── Center content ── */}
                    <div className="flex flex-col items-center text-center gap-6 px-0 lg:px-8 pb-4">

                        <h2 className="text-text-primary text-3xl sm:text-4xl font-medium tracking-tight">
                            Have a project in mind?
                        </h2>

                        <p className="text-text-muted text-lg leading-relaxed max-w-150">
                            {CTAData.description}
                        </p>

                        {/* ArrowBtn renders the router Link itself (no nested <a><button>) */}
                        <ArrowBtn label={CTAData.button.label} to="/contact" />

                    </div>

                </div>
            </div>
        </section>
    </>
);

export default CTASection;
