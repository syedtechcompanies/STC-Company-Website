import { ArrowBtn } from "../UI/ArrowBtn.jsx";
import AnimatedNumber from "../UI/AnimatedNumber"; // ← your own CountUp component
import { SecHeading } from "../UI/Secheading.jsx";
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
  <section className="bg-bg-main py-8 md:py-12 lg:py-16">
    <div className="max-w-330 mx-auto px-6 lg:px-0">
      {/* GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 *:text-lg gap-6">
        {/* ───────── CARD 1 ───────── */}
        <UseInViewWrapper>
          <div
            className="flex h-full flex-col justify-between rounded-2xl border border-brand/15 bg-[linear-gradient(145deg,rgba(239,248,255,.92),rgba(211,232,255,.78))] p-6 shadow-soft backdrop-blur-sm
                        min-h-[280px] sm:min-h-[320px] md:min-h-[360px] lg:min-h-[400px] md:col-span-2 lg:col-span-1"
          >
            {/* Top Left */}
            <div>
              <SecHeading title="STC" subtitle={successStoryData.heading} />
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
        <article className="group relative min-h-[280px] overflow-hidden rounded-2xl border border-brand/15 bg-brand/10 shadow-soft sm:min-h-[320px] md:min-h-[360px] lg:min-h-[400px]">
          {/* Background Image */}
          <img
            src={successStoryData.image}
            alt="Client testimonial"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            loading="lazy"
          />

          {/* Details stay hidden until hover on desktop, visible on mobile touchscreens. */}
          <div className="absolute inset-0 z-10 flex translate-y-8 flex-col justify-end bg-[linear-gradient(to_top,rgba(221,240,255,.96)_0%,rgba(198,224,255,.72)_45%,rgba(166,208,255,.28)_72%,rgba(166,208,255,0)_100%)] p-6 opacity-0 backdrop-blur-[14px] transition-all duration-500 ease-out group-hover:translate-y-0 group-hover:opacity-100 max-md:translate-y-0 max-md:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100 md:p-8 motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none">
            <div className="max-w-md translate-y-5 opacity-0 transition-all delay-100 duration-500 ease-out group-hover:translate-y-0 group-hover:opacity-100 max-md:translate-y-0 max-md:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100 motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none">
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
        <UseInViewWrapper delay={150}>
          <div
            className="flex h-full flex-col justify-between rounded-2xl border border-brand/15 bg-[linear-gradient(145deg,rgba(239,248,255,.92),rgba(211,232,255,.78))] p-6 shadow-soft backdrop-blur-sm
                        min-h-[280px] sm:min-h-[320px] md:min-h-[360px] lg:min-h-[400px]"
          >
            {/* TOP */}
            <div className="flex flex-col gap-4">
              <StarRating />

              <p className="text-text-dark text-lg font-medium">
                {successStoryData.list[1].feedback}
              </p>
            </div>

            {/* BOTTOM */}
            <div className="flex flex-col gap-6 mt-6">
              {/* Stats */}
              <div className="flex items-center gap-8">
                <div>
                  <p className="text-4xl font-medium tracking-wide flex items-end gap-0.5">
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
                  className="w-12 h-12 rounded-full object-cover shrink-0"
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
