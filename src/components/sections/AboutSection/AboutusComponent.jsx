const AboutusComponent = () => (
    <section className="w-full bg-white px-3 pt-1 sm:px-4">
        <div className="relative mx-auto min-h-[360px] w-full max-w-7xl overflow-hidden rounded-b-2xl bg-primary sm:min-h-[480px] lg:min-h-[600px]">
            <img
                src="https://res.cloudinary.com/dzo12ba3f/image/upload/v1778054308/ssi-frontend-media/file_l3rctm.jpg"
                alt="Syed Tec Company founder at work"
                className="absolute inset-0 h-full w-full object-cover object-top sm:left-[14%] sm:w-[120%] sm:max-w-none"
                loading="eager"
                fetchPriority="high"
                onError={(event) => { event.currentTarget.style.display = "none"; }}
            />
            {/* Neutral dark overlay keeps the text readable on any photo */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/10" />

            <div className="relative z-10 flex min-h-[360px] items-center px-5 py-12 sm:min-h-[480px] sm:px-10 lg:min-h-[600px] lg:translate-y-10 lg:px-14">
                <div className="max-w-[600px]">
                    <h1 className="text-5xl font-bold leading-[1.02] tracking-[-0.04em] text-white sm:text-6xl lg:text-[72px]">
                        About Us
                    </h1>
                    <p className="mt-5 max-w-[520px] text-base font-medium leading-relaxed text-white/95 sm:text-lg">
                        We build reliable websites, mobile apps and software that make everyday work easier. Our team turns business ideas into clear, useful digital products.
                    </p>
                </div>
            </div>
        </div>
    </section>
);

export default AboutusComponent;
