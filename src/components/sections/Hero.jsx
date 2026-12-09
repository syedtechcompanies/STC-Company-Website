import { Link } from "react-router-dom";
import { BsArrowUpRight } from "react-icons/bs";
import { SiBlender, SiReact, SiShopify } from "react-icons/si";
import AnimatedPaperPlane from "../UI/AnimatedPaperPlane";

const FONT = "'Bricolage Grotesque', ui-sans-serif, system-ui, sans-serif";
const BRAND_ICONS = {
  blender: SiBlender,
  react: SiReact,
  shopify: SiShopify,
};

const STYLES = `
@keyframes stc-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
@keyframes stc-rise { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
@keyframes stc-icon-enter-down { from { opacity: 0; translate: 0 -32px; } to { opacity: 1; translate: 0 0; } }
@keyframes stc-icon-enter-up { from { opacity: 0; translate: 0 32px; } to { opacity: 1; translate: 0 0; } }
@media (prefers-reduced-motion: no-preference) {
  .stc-icon-enter-down { animation: stc-icon-enter-down 1s cubic-bezier(0.22, 1, 0.36, 1) both; }
  .stc-icon-enter-up { animation: stc-icon-enter-up 1s cubic-bezier(0.22, 1, 0.36, 1) both; }
}
`;

const ICONS = [
  {
    name: "blender",
    position: "left-[3%] -top-14",
    tilt: "-rotate-6",
    delay: "0s",
    entrance: "down",
    entranceDelay: "0.1s",
    brand: "blender",
    color: "text-[#EA7600]",
  },
  {
    name: "premiere-pro",
    position: "right-[3%] -top-14",
    tilt: "rotate-6",
    delay: "-1.5s",
    entrance: "down",
    entranceDelay: "0.24s",
    brand: "premiere",
    color: "text-[#00005B]",
  },
  {
    name: "react",
    position: "left-[8%] -bottom-8",
    tilt: "rotate-6",
    delay: "-3s",
    entrance: "up",
    entranceDelay: "0.38s",
    brand: "react",
    color: "text-[#61DAFB]",
  },
  {
    name: "shopify",
    position: "right-[8%] -bottom-8",
    tilt: "-rotate-6",
    delay: "-4.5s",
    entrance: "up",
    entranceDelay: "0.52s",
    brand: "shopify",
    color: "text-[#7AB55C]",
  },
];

const DOTS = [
  "left-[3%] top-[8%]",
  "left-[21%] top-[14%]",
  "left-[17%] top-[38%]",
  "left-[5%] top-[52%]",
  "left-[23%] top-[78%]",
  "left-[12%] top-[90%]",
  "left-[31%] top-[6%]",
  "left-[78%] top-[11%]",
  "left-[96%] top-[30%]",
  "left-[82%] top-[40%]",
  "left-[75%] top-[82%]",
  "left-[94%] top-[74%]",
  "left-[61%] top-[93%]",
];

function Icon({ children, className, brand }) {
  if (brand === "premiere") {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <rect x="1" y="1" width="22" height="22" rx="4" fill="currentColor" />
        <text
          x="12"
          y="16"
          fill="#9999FF"
          fontFamily="Arial, sans-serif"
          fontSize="12"
          fontWeight="700"
          textAnchor="middle"
        >
          Pr
        </text>
      </svg>
    );
  }

  const BrandIcon = BRAND_ICONS[brand];
  if (BrandIcon) {
    return <BrandIcon aria-hidden="true" className={className} />;
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export default function Hero({
  startProjectHref = "/contact",
  expertiseHref = "/services",
}) {
  return (
    <section
      aria-labelledby="hero-title"
      style={{ fontFamily: FONT }}
      className="relative flex items-center overflow-hidden bg-white px-5 pb-14 pt-24 text-[#101828] sm:px-8 sm:pb-16 sm:pt-24 lg:min-h-[100svh] lg:pb-28 lg:pt-28"
    >
      <style dangerouslySetInnerHTML={{ __html: STYLES }} />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-6 bottom-0 z-0 rounded-[24px] border border-[#DDEEFF] bg-gradient-to-b from-[#F3F9FF] to-white sm:inset-x-1.5 sm:top-8 sm:bottom-0 sm:rounded-[28px] lg:inset-x-3 lg:top-[82px] lg:bottom-0 lg:rounded-[32px] 2xl:rounded-[40px]"
      />

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
        {DOTS.map((position) => (
          <span
            key={position}
            className={`absolute h-[5px] w-[5px] rounded-full bg-[#E4E7EC] ${position}`}
          />
        ))}
      </div>

      <div className="relative z-20 mx-auto w-full max-w-[1320px]">
        {ICONS.map(({ name, position, tilt, delay, entrance, entranceDelay, shape, brand, color }) => (
          <div
            key={name}
            aria-hidden="true"
            style={{ animationDelay: delay }}
            className={`absolute hidden xl:block motion-safe:animate-[stc-float_6s_ease-in-out_infinite] ${position}`}
          >
            <div
              style={{ animationDelay: entranceDelay }}
              className={`flex h-20 w-20 items-center justify-center rounded-[20px] border border-[#E4E7EC] bg-white shadow-[0_14px_30px_-4px_rgba(16,24,40,0.13)] ${tilt} stc-icon-enter-${entrance}`}
            >
              <Icon className={`h-10 w-10 ${color || "text-[#0062F7]"}`} brand={brand}>
                {shape}
              </Icon>
            </div>
          </div>
        ))}

        <div className="flex flex-col items-center text-center motion-safe:animate-[stc-rise_0.6s_ease-out_both]">
          <h1
            id="hero-title"
            className="mt-6 bg-gradient-to-r from-[#101828] to-[#0062F7] bg-clip-text pb-1 text-[clamp(2rem,4.4vw,3.75rem)] font-bold leading-[1.18] tracking-[-0.03em] text-transparent"
          >
            Turn Your Idea Into Real Software And <br className="hidden md:block" />
            Grow Your Business With STC Bannu.
          </h1>

          <p className="mt-5 max-w-[680px] text-base leading-[1.55] text-[#475467] sm:text-lg sm:leading-7">
            Syed Tec Company designs and builds websites, mobile apps and custom
            software for businesses. Tell us what you need and we will plan it
            with you.
          </p>

          <div className="mt-7 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:gap-4">
            <Link
              to={startProjectHref}
              className="site-cta group min-h-[46px] text-sm font-semibold"
            >
              Start a Project
              <AnimatedPaperPlane Icon={BsArrowUpRight} />
            </Link>
            <Link
              to={expertiseHref}
              className="site-cta group min-h-[46px] text-sm font-semibold"
            >
              View Our Expertise
              <AnimatedPaperPlane Icon={BsArrowUpRight} />
            </Link>
          </div>

          <div aria-hidden="true" className="mt-8 flex justify-center gap-3 sm:gap-4 xl:hidden">
            {ICONS.map(({ name, shape, brand, color }) => (
              <div
                key={name}
                className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E4E7EC] bg-white shadow-[0_8px_20px_-4px_rgba(16,24,40,0.12)]"
              >
                <Icon className={`h-7 w-7 ${color || "text-[#0062F7]"}`} brand={brand}>
                  {shape}
                </Icon>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
