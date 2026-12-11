import { Link } from "react-router-dom";
import { SiBlender, SiReact, SiShopify } from "react-icons/si";
import {
  FiGlobe,
  FiSmartphone,
  FiCode,
  FiPenTool,
  FiLayers,
  FiShoppingCart,
  FiBox,
  FiCpu,
} from "react-icons/fi";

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
@keyframes stc-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
@media (prefers-reduced-motion: no-preference) {
  .stc-icon-enter-down { animation: stc-icon-enter-down 1s cubic-bezier(0.22, 1, 0.36, 1) both; }
  .stc-icon-enter-up { animation: stc-icon-enter-up 1s cubic-bezier(0.22, 1, 0.36, 1) both; }
  .stc-marquee-track { animation: stc-marquee 24s linear infinite; }
}
`;

const ICONS = [
  { name: "blender", position: "left-[5%] top-[12%]", tilt: "-rotate-6", delay: "0s", entrance: "down", entranceDelay: "0.1s", brand: "blender", color: "text-[#EA7600]" },
  { name: "premiere", position: "right-[5%] top-[12%]", tilt: "rotate-6", delay: "-1.5s", entrance: "down", entranceDelay: "0.24s", brand: "premiere", color: "text-[#21115E]" },
  { name: "react", position: "left-[5%] top-[60%]", tilt: "rotate-6", delay: "-3s", entrance: "up", entranceDelay: "0.38s", brand: "react", color: "text-[#00C8E8]" },
  { name: "shopify", position: "right-[5%] top-[60%]", tilt: "-rotate-6", delay: "-4.5s", entrance: "up", entranceDelay: "0.52s", brand: "shopify", color: "text-[#78B82A]" },
];

function Icon({ className, brand }) {
  if (brand === "premiere") {
    return <span className={`${className} grid place-items-center rounded-[10px] bg-[#21115E] text-[0.72em] font-black tracking-[-0.08em] text-[#A99CFF]`} aria-hidden="true">Pr</span>;
  }
  const BrandIcon = BRAND_ICONS[brand];
  return BrandIcon ? <BrandIcon aria-hidden="true" className={className} /> : null;
}

const DOTS = [
  "left-[3%] top-[8%]", "left-[21%] top-[14%]", "left-[17%] top-[38%]", "left-[5%] top-[52%]",
  "left-[23%] top-[78%]", "left-[12%] top-[70%]", "left-[31%] top-[6%]", "left-[78%] top-[11%]",
  "left-[96%] top-[30%]", "left-[82%] top-[40%]", "left-[75%] top-[72%]", "left-[94%] top-[64%]",
  "left-[61%] top-[75%]", "left-[45%] top-[10%]", "left-[55%] top-[82%]",
];

/* Bottom strip. Edit these labels freely. */
const SKILLS = [
  { label: "Web Development", Icon: FiGlobe },
  { label: "Mobile Apps", Icon: FiSmartphone },
  { label: "Custom Software", Icon: FiCode },
  { label: "UI/UX Design", Icon: FiPenTool },
  { label: "React Development", Icon: FiLayers },
  { label: "E-Commerce", Icon: FiShoppingCart },
  { label: "3D & Motion", Icon: FiBox },
  { label: "Automation", Icon: FiCpu },
];

export default function Hero({
  startProjectHref = "/contact",
  expertiseHref = "/services",
  content = {},
}) {
  startProjectHref = content.ctaPrimaryLink || startProjectHref;
  expertiseHref = content.ctaSecondaryLink || expertiseHref;
  return (
    <section
      aria-labelledby="hero-title"
      style={{ fontFamily: FONT }}
      className="relative -mx-2 flex min-h-[540px] flex-col overflow-hidden bg-white text-[#101828] sm:min-h-[100svh] sm:-mx-3 lg:-mx-4"
    >
      <style dangerouslySetInnerHTML={{ __html: STYLES }} />

      {/* soft gradient card, sides fade out towards the bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-3 top-[96px] bottom-[68px] z-0 rounded-[24px] border border-[#D9ECF3] bg-gradient-to-b from-[#F1F9FC] via-[#F8FCFD] to-white sm:inset-x-6 lg:inset-x-[2.7%] lg:top-[86px] lg:rounded-[24px]"
        style={content.backgroundImage ? { backgroundImage: `linear-gradient(180deg, rgba(241,249,252,.85), rgba(255,255,255,.9)), url("${content.backgroundImage}")`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
      />

      {/* speckled dots */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
        {DOTS.map((position) => (
          <span key={position} className={`absolute h-[4px] w-[4px] rounded-full bg-[#D5DBE3] ${position}`} />
        ))}
      </div>

      {/* Floating service icons on larger screens */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 hidden xl:block">
        {ICONS.map(({ name, position, tilt, delay, entrance, entranceDelay, brand, color }) => (
          <div
            key={name}
            style={{ animationDelay: delay }}
            className={`absolute motion-safe:animate-[stc-float_6s_ease-in-out_infinite] ${position}`}
          >
            <div
              style={{ animationDelay: entranceDelay }}
              className={`flex h-[84px] w-[84px] items-center justify-center rounded-[20px] border border-[#E4E7EC] bg-white shadow-[0_14px_30px_-4px_rgba(16,24,40,0.13)] ${tilt} stc-icon-enter-${entrance}`}
            >
              <Icon className={`${brand === "shopify" ? "h-14 w-14" : "h-12 w-12"} ${color}`} brand={brand} />
            </div>
          </div>
        ))}
      </div>

      {/* main content */}
      <div className="relative z-30 flex flex-1 items-center justify-center px-5 pb-20 pt-20 sm:px-8 sm:pb-36 sm:pt-32 lg:pb-40 lg:pt-40">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col items-center text-center motion-safe:animate-[stc-rise_0.6s_ease-out_both]">
          <h1
            id="hero-title"
            className="bg-[linear-gradient(100deg,#414141_4%,#284b53_54%,#17677a_100%)] bg-clip-text pb-2 text-[clamp(2rem,4.6vw,3.75rem)] font-extrabold leading-[1.08] tracking-[-0.045em] text-transparent"
          >
            {content.headline || "Digital Products That Move Your Business Forward."}
          </h1>

          <p className="mt-5 max-w-[680px] text-base leading-[1.6] text-[#41484c] sm:text-lg sm:leading-7">
            {content.subHeadline || "Websites, apps, and software built to grow your business."}
          </p>

          {content.heroImage && <img src={content.heroImage} alt="" className="mt-6 max-h-44 max-w-full rounded-2xl object-contain" />}

          <div className="mt-7 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row">
            <Link
              to={startProjectHref}
              className="inline-flex h-[46px] items-center justify-center rounded-full bg-[#11232c] px-7 text-[15px] font-semibold text-white shadow-[0_8px_20px_-10px_rgba(17,35,44,0.7)] transition hover:bg-[#214d5a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#214d5a]"
            >
              {content.ctaPrimary || "Start a Project"}
            </Link>
            <Link
              to={expertiseHref}
              className="inline-flex h-[46px] items-center justify-center rounded-full border border-[#b8cbd1] bg-white/90 px-7 text-[15px] font-semibold text-[#183945] transition hover:border-[#214d5a] hover:bg-[#f1f8fa] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#214d5a]"
            >
              {content.ctaSecondary || "View Our Expertise"}
            </Link>
          </div>

          {/* Service icons on smaller screens */}
          <div aria-hidden="true" className="mt-10 hidden justify-center gap-3 sm:flex sm:gap-4 xl:hidden">
            {ICONS.map(({ name, brand, color }) => (
              <div
                key={name}
                className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E4E7EC] bg-white shadow-[0_8px_20px_-4px_rgba(16,24,40,0.12)]"
              >
                <Icon className={`h-7 w-7 ${color}`} brand={brand} />
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* bottom skills strip */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 z-30 overflow-hidden py-6 sm:py-7"
        style={{ background: "linear-gradient(90deg, #edf5f7 0%, #ffffff 18%, #ffffff 82%, #edf5f7 100%)" }}
      >
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#edf5f7] to-transparent sm:w-28 lg:w-36" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#edf5f7] to-transparent sm:w-28 lg:w-36" />
        <div className="stc-marquee-track flex w-max">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0">
              {[...SKILLS, ...SKILLS].map(({ label, Icon: SkillIcon }, i) => (
                <div
                  key={`${copy}-${i}`}
                  className="mx-5 flex shrink-0 items-center gap-2.5 text-[#65747b] transition-colors duration-300 hover:text-[#214d5a] sm:mx-8"
                >
                  <SkillIcon className="h-[18px] w-[18px] shrink-0 text-[#214d5a]" />
                  <span className="whitespace-nowrap text-sm font-medium sm:text-base">{label}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
