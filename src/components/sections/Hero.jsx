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
  { name: "blender", position: "left-[6%] top-[16%]", tilt: "-rotate-6", delay: "0s", entrance: "down", entranceDelay: "0.1s", brand: "blender", color: "text-[#EA7600]" },
  { name: "premiere", position: "right-[6%] top-[16%]", tilt: "rotate-6", delay: "-1.5s", entrance: "down", entranceDelay: "0.24s", brand: "premiere", color: "text-[#21115E]" },
  { name: "react", position: "left-[6%] top-[61%]", tilt: "rotate-6", delay: "-3s", entrance: "up", entranceDelay: "0.38s", brand: "react", color: "text-[#00C8E8]" },
  { name: "shopify", position: "right-[6%] top-[61%]", tilt: "-rotate-6", delay: "-4.5s", entrance: "up", entranceDelay: "0.52s", brand: "shopify", color: "text-[#78B82A]" },
];

function Icon({ className, brand }) {
  if (brand === "premiere") {
    return <span className={`${className} grid place-items-center rounded-[12px] bg-[#21115E] text-[1.4rem] font-black tracking-[-0.08em] text-[#A99CFF]`} aria-hidden="true">Pr</span>;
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
      className="relative -mx-2 flex min-h-[100svh] flex-col overflow-hidden bg-white text-[#101828] sm:-mx-3 lg:-mx-4"
    >
      <style dangerouslySetInnerHTML={{ __html: STYLES }} />

      {/* soft gradient card, sides fade out towards the bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[10svh] bottom-[60px] z-0 w-[94%] -translate-x-1/2 rounded-[24px] border border-[#D9ECF3] bg-gradient-to-b from-[#F1F9FC] via-[#F8FCFD] to-white sm:top-[12svh] sm:w-[90%] lg:top-[calc(clamp(18px,1.35vw,22px)+clamp(48px,3.7vw,72px))] lg:w-[96%] lg:rounded-[32px] 2xl:top-[calc(clamp(18px,1.35vw,22px)+clamp(48px,3.7vw,72px)+40px)] 2xl:w-[81%]"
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
              className={`flex h-[80px] w-[80px] items-center justify-center rounded-[20px] border border-[#E4E7EC] bg-white shadow-[0_14px_30px_-4px_rgba(16,24,40,0.13)] ${tilt} stc-icon-enter-${entrance}`}
            >
              <Icon className={`${brand === "shopify" ? "h-14 w-14" : brand === "premiere" ? "h-14 w-14" : "h-12 w-12"} ${color}`} brand={brand} />
            </div>
          </div>
        ))}
      </div>

      {/* main content */}
      <div className="relative z-30 flex flex-1 items-center justify-center px-5 pb-24 pt-24 sm:px-8 sm:pb-32 sm:pt-28 lg:-translate-y-[3svh] lg:pb-32 lg:pt-28">
        <div className="mx-auto flex w-full max-w-[1100px] flex-col items-center text-center motion-safe:animate-[stc-rise_0.6s_ease-out_both]">
          <h1
            id="hero-title"
            className="bg-[linear-gradient(100deg,#414141_4%,#284b53_54%,#17677a_100%)] bg-clip-text pb-2 text-[clamp(30px,8.5vw,36px)] font-bold leading-[1.08] tracking-[-0.045em] text-transparent sm:text-[clamp(36px,4vw,96px)]"
          >
            {content.headline || "Digital Products That Move Your Business Forward."}
          </h1>

          <p className="mt-5 max-w-[1000px] text-[clamp(15px,4vw,16px)] font-medium leading-[1.55] text-[#41484c] sm:text-[clamp(16px,1.25vw,30px)] lg:min-h-[9svh]">
            Websites, apps, and software built to grow your business.
          </p>

          <div className="mt-8 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:gap-4">
            <Link
              to={startProjectHref}
              className="inline-flex h-[44px] min-w-[135px] items-center justify-center rounded-full bg-[#111827] px-5 text-xs font-semibold text-white shadow-none transition hover:bg-[#1d2738] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#214d5a] sm:h-[max(44px,3.45vw)] sm:min-w-[max(135px,10.5vw)] sm:px-[max(16px,1.67vw)] sm:text-[max(12px,0.94vw)]"
            >
              {content.ctaPrimary || "Start a Project"}
            </Link>
            <Link
              to={expertiseHref}
              className="inline-flex h-[44px] min-w-[157px] items-center justify-center rounded-full border-2 border-[#111827] bg-white px-5 text-xs font-semibold text-[#111827] transition hover:bg-[#f8fafc] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#214d5a] sm:h-[max(44px,3.6vw)] sm:min-w-[max(157px,12.25vw)] sm:px-[max(16px,1.67vw)] sm:text-[max(12px,0.94vw)]"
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
        className="absolute inset-x-0 bottom-0 z-30 overflow-hidden py-[12px] sm:py-[18px]"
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
