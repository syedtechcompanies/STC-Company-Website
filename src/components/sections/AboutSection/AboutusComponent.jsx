const AboutusComponent = () => (
    <section className="w-full bg-white py-4 sm:py-6">
        <div className="relative mx-auto min-h-[360px] w-full max-w-7xl overflow-hidden bg-primary sm:min-h-[460px] lg:min-h-[540px]">
            <img
                src="/images/About-image.JPEG"
                alt="The Syed Tech Company team"
                className="absolute inset-0 h-full w-full object-cover object-center"
                loading="eager"
                onError={(event) => { event.currentTarget.style.display = "none"; }}
            />
            {/* Neutral dark overlay keeps the text readable on any photo */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/10" />

            <div className="relative z-10 flex min-h-[360px] items-end px-5 pb-10 pt-24 sm:min-h-[460px] sm:items-center sm:px-10 sm:pb-12 lg:min-h-[540px] lg:px-14">
                <div className="max-w-[600px]">
                    <h1 className="text-[44px] font-bold leading-[1] tracking-[-0.04em] text-white sm:text-[60px] lg:text-[72px]">
                        About Us
                    </h1>
                    <p className="mt-4 max-w-[520px] text-base font-medium leading-relaxed text-white/90 sm:mt-6 sm:text-lg">
                        Tools that make your work easier. We focus on smart design and useful
                        features, project after project.
                    </p>
                </div>
            </div>
        </div>
    </section>
);

export default AboutusComponent;
