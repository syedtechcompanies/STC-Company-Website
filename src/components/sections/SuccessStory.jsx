import AnimatedNumber from "../UI/AnimatedNumber"; // ← your own CountUp component
import { UseInViewWrapper } from "../UI/UseInViewWrapper.jsx"; // ← your own useInView hook
import { successStoryData } from "../../constants/HomeData.js";

// ─── Star rating ──────────────────────────────────────────────────────────────
// 5 filled stars — rendered as unicode to avoid an extra import
const StarRating = () => (
  <div className="flex items-center gap-1">
    {Array.from({ length: 5 }).map((_, i) => (
      <svg
        key={i}
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M8 1L9.854 5.516L14.657 5.635L11 8.765L12.292 13.365L8 10.8L3.708 13.365L5 8.765L1.343 5.635L6.146 5.516L8 1Z"
          fill="#0A0A0A"
        />
      </svg>
    ))}
  </div>
);

// ─── SuccessSection ───────────────────────────────────────────────────────────
const SuccessStory = () => (
  <section className="bg-white py-8 md:py-16 lg:py-24">
    <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-0">
      {/* GRID */}
      <div className="grid grid-cols-1 items-stretch gap-5 *:text-lg md:gap-6 md:grid-cols-2 lg:auto-rows-[500px] lg:grid-cols-3">
        {/* ───────── CARD 1 ───────── */}
        <UseInViewWrapper className="h-full md:col-span-2 lg:col-span-1">
          <div
            className="flex h-full min-h-[280px] flex-col justify-between rounded-2xl bg-[#f8f8f6] p-6 shadow-soft sm:min-h-[320px] md:min-h-[360px] lg:min-h-0 sm:p-8"
          >
            {/* Top Left */}
            <div>
              <h2 className="text-[clamp(2.5rem,3.5vw,3.25rem)] font-normal leading-[1.08] tracking-[-0.045em] text-black">STC</h2>
              <h3 className="text-[clamp(2rem,2.8vw,2.75rem)] font-normal leading-[1.08] tracking-[-0.045em] text-black">{successStoryData.heading}</h3>
            </div>

            {/* Bottom Right */}
            <div className="self-end text-right">
              <p className="text-text-label text-sm max-w-[250px]">
                {successStoryData.description}
              </p>
            </div>
          </div>
        </UseInViewWrapper>

        {/* ───────── CARD 2 (MATCHED DESIGN) ───────── */}
        {/* <UseInViewWrapper delay={700}> */}
        <article className="group relative h-full min-h-[360px] overflow-hidden rounded-2xl bg-[#eee] shadow-soft sm:min-h-[360px] md:min-h-[380px] lg:min-h-0">
          {/* Background Image */}
          <img
            src={successStoryData.image}
            alt="Client testimonial"
            className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.035] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            loading="lazy"
          />

          {/* Testimonial content remains visible over the soft image fade. */}
          <div className="absolute inset-0 z-10 flex flex-col justify-end bg-[linear-gradient(to_top,rgba(255,255,255,.98)_0%,rgba(255,255,255,.76)_42%,rgba(255,255,255,.12)_78%,transparent_100%)] p-5 opacity-100 transition-opacity duration-500 sm:p-8">
            <div className="max-w-md">
              <p className="text-text-dark text-base leading-relaxed md:text-lg">
                {successStoryData.list[0].feedback}
              </p>

              <div className="mt-4 md:mt-6">
                <p className="text-text-dark font-semibold text-base">
                  {successStoryData.list[0].name}
                </p>
                <p className="text-text-label text-sm">
                  {successStoryData.list[0].role}
                </p>
              </div>
            </div>
          </div>
        </article>
        {/* </UseInViewWrapper> */}

        {/* ───────── CARD 3 ───────── */}
        <UseInViewWrapper delay={150} className="h-full">
          <div
            className="flex h-full min-h-[320px] flex-col justify-between rounded-2xl bg-[#f2f3f5] p-6 shadow-soft sm:min-h-[340px] md:min-h-[360px] lg:min-h-0 sm:p-8"
          >
            {/* TOP */}
            <div className="flex flex-col gap-4">
              <StarRating />

              <p className="text-text-dark text-lg font-normal leading-relaxed sm:text-xl">
                {successStoryData.list[1].feedback}
              </p>
            </div>

            {/* BOTTOM */}
            <div className="flex flex-col gap-6 mt-6">
              {/* Stats */}
              <div className="flex items-center gap-8">
                <div>
                  <p className="flex items-end gap-0.5 text-5xl font-normal tracking-wide sm:text-6xl">
                    <AnimatedNumber steps={45} number={7} />
                    <span className="text-3xl mb-1">+</span>
                  </p>
                  <p className="text-xs text-text-label mt-1">
                    Presence in countries.
                  </p>
                </div>

                <div>
                  <p className="text-4xl font-medium tracking-wide flex items-end gap-0.5">
                    <AnimatedNumber steps={45} number={12} />
                    <span className="text-3xl mb-1">+</span>
                  </p>
                  <p className="text-xs text-text-label mt-1">Experience</p>
                </div>
              </div>

              {/* Testimonial Person */}
              <div className="flex items-center gap-3">
                <img
                  src={successStoryData.list[1].avatar}
                  alt={successStoryData.list[1].name}
                  loading="lazy"
                  decoding="async"
                  className="w-12 h-12 rounded-full object-cover object-top shrink-0"
                />
                <div>
                  <p className="text-sm font-semibold text-text-dark">
                    {successStoryData.list[1].name}
                  </p>
                  <p className="text-xs text-text-label">
                    {successStoryData.list[1].role}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </UseInViewWrapper>
      </div>
    </div>
  </section>
);

export default SuccessStory;
