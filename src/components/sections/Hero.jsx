import { Link } from "react-router-dom";
import { SiFirebase, SiGithub, SiReact } from "react-icons/si";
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
import { usePublicImage } from "../common/PublicImagesProvider.jsx";

const FONT = "'Bricolage Grotesque', ui-sans-serif, system-ui, sans-serif";
const BRAND_ICONS = {
  firebase: SiFirebase,
  react: SiReact,
  github: SiGithub,
};
const STYLES = `
@keyframes stc-float { 0%, 100% { transform: translateY(0) rotate(var(--stc-tilt, 0deg)); } 50% { transform: translateY(-10px) rotate(var(--stc-tilt, 0deg)); } }
@keyframes stc-rise { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
@keyframes stc-icon-enter-down { from { opacity: 0; translate: 0 -32px; } to { opacity: 1; translate: 0 0; } }
@keyframes stc-icon-enter-up { from { opacity: 0; translate: 0 32px; } to { opacity: 1; translate: 0 0; } }
@keyframes stc-marquee { from { transform: translateX(-33.333%); } to { transform: translateX(0); } }
@media (prefers-reduced-motion: no-preference) {
  .stc-icon-enter-down { animation: stc-icon-enter-down 1s cubic-bezier(0.22, 1, 0.36, 1) both; }
  .stc-icon-enter-up { animation: stc-icon-enter-up 1s cubic-bezier(0.22, 1, 0.36, 1) both; }
  .stc-marquee-track { animation: stc-marquee 20s linear infinite; }
}
`;

const ICONS = [
  { name: "firebase", position: "left-[clamp(1rem,6vw,6rem)] top-[12%]", tilt: "-6deg", bobDuration: "4s", delay: "0.3s", entrance: "down", entranceDelay: "0.9s", brand: "firebase", color: "text-[#FF9100]" },
  { name: "react", position: "left-[clamp(1rem,6vw,6rem)] top-[58%]", tilt: "8deg", bobDuration: "5s", delay: "0.6s", entrance: "up", entranceDelay: "1.35s", brand: "react", color: "text-[#00C8E8]" },
  { name: "vscode", position: "right-[clamp(1rem,6vw,6rem)] top-[12%]", tilt: "7deg", bobDuration: "4.5s", delay: "0.5s", entrance: "down", entranceDelay: "1.1s", brand: "vscode", color: "text-[#007ACC]" },
  { name: "github", position: "right-[clamp(1rem,6vw,6rem)] top-[58%]", tilt: "-5deg", bobDuration: "3.8s", delay: "0.8s", entrance: "up", entranceDelay: "1.55s", brand: "github", color: "text-[#171515]" },
];

function Icon({ className, brand, src }) {
  if (src) return <img src={src} alt="" className={className} />;
  const BrandIcon = BRAND_ICONS[brand];
  return BrandIcon ? <BrandIcon aria-hidden="true" className={className} /> : null;
}

const DOTS = [
  "left-[3%] top-[8%]", "left-[21%] top-[14%]", "left-[17%] top-[38%]", "left-[5%] top-[52%]",
  "left-[23%] top-[78%]", "left-[12%] top-[70%]", "left-[31%] top-[6%]", "left-[78%] top-[11%]",
  "left-[96%] top-[30%]", "left-[82%] top-[40%]", "left-[75%] top-[72%]", "left-[94%] top-[64%]",
  "left-[61%] top-[75%]", "left-[45%] top-[10%]", "left-[55%] top-[82%]",
];

const SKILL_ICONS = [FiGlobe, FiPenTool, FiLayers, FiCpu, FiShoppingCart, FiCode, FiBox, FiSmartphone];

export default function Hero({ content = {} }) {
  const skills = Array.isArray(content.skills) ? content.skills.filter(Boolean) : [];
  const iconSources = {
    firebase: usePublicImage("hero-icon-firebase"),
    react: usePublicImage("hero-icon-react"),
    vscode: usePublicImage("hero-icon-vscode"),
    github: usePublicImage("hero-icon-github"),
  };
  if (!content.headline && !content.subHeadline && !content.ctaPrimary && !content.ctaSecondary) return null;
  return (
    <section
      aria-labelledby="hero-title"
      style={{ fontFamily: FONT }}
      className="relative -mx-2 flex min-h-[450px] flex-col overflow-hidden bg-white text-[#101828] sm:-mx-3 sm:min-h-[100svh] lg:-mx-4"
    >
      <style dangerouslySetInnerHTML={{ __html: STYLES }} />

      {/* soft gradient card, sides fade out towards the bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[70px] bottom-[54px] z-0 w-[94%] -translate-x-1/2 rounded-[24px] bg-gradient-to-b from-[#F1F9FC] via-[#F8FCFD] to-white sm:top-[12svh] sm:bottom-[60px] sm:w-[90%] lg:top-[calc(clamp(18px,1.35vw,22px)+clamp(48px,3.7vw,72px))] lg:w-[96%] lg:rounded-[32px] 2xl:top-[calc(clamp(18px,1.35vw,22px)+clamp(48px,3.7vw,72px)+40px)] 2xl:w-[81%]"
      />

      {/* speckled dots */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
        {DOTS.map((position) => (
          <span key={position} className={`absolute h-[4px] w-[4px] rounded-full bg-[#D5DBE3] ${position}`} />
        ))}
      </div>

      {/* Floating service icons on larger screens */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 hidden xl:block">
        {ICONS.map(({ name, position, tilt, bobDuration, delay, entrance, entranceDelay, brand, color }) => (
          <div
            key={name}
            style={{ animation: `stc-float ${bobDuration} ease-in-out ${delay} infinite`, "--stc-tilt": tilt }}
            className={`absolute ${position}`}
          >
            <div
              style={{ animationDelay: entranceDelay }}
              className={`flex h-[80px] w-[80px] items-center justify-center rounded-[20px] border border-[#E4E7EC] bg-white/75 shadow-[0_14px_30px_-4px_rgba(16,24,40,0.13)] backdrop-blur-lg stc-icon-enter-${entrance}`}
            >
              <Icon className={`${brand === "react" ? "h-12 w-12" : "h-14 w-14"} ${color}`} brand={brand} src={iconSources[brand]} />
            </div>
          </div>
        ))}
      </div>

      {/* main content */}
      <div className="relative z-30 flex flex-1 items-center justify-start px-5 pb-[96px] pt-[86px] sm:justify-center sm:px-8 sm:pb-32 sm:pt-28 lg:-translate-y-[3svh] lg:pb-32 lg:pt-28">
        <div className="mx-auto flex w-full max-w-[1100px] flex-col items-center text-center motion-safe:animate-[stc-rise_0.6s_ease-out_both]">
          <h1
            id="hero-title"
            className="bg-[linear-gradient(100deg,#414141_4%,#284b53_54%,#17677a_100%)] bg-clip-text pb-2 text-[clamp(30px,8.5vw,36px)] font-bold leading-[1.08] tracking-[-0.045em] text-transparent max-[360px]:text-[28px] sm:text-[clamp(36px,4vw,96px)]"
          >
            {content.headline}
          </h1>

          <p className="mt-3 max-w-[1000px] text-[clamp(14px,4vw,16px)] font-medium leading-[1.5] text-[#41484c] sm:mt-5 sm:text-[clamp(16px,1.25vw,30px)] lg:min-h-[9svh]">
            {content.subHeadline}
          </p>

          <div className="mt-4 flex w-full flex-col items-stretch gap-2.5 sm:mt-8 sm:w-auto sm:flex-row sm:gap-4">
            {content.ctaPrimary && <Link
              to={content.ctaPrimaryLink || "/contact"}
              className="inline-flex h-10 min-w-[135px] items-center justify-center rounded-full bg-[#111827] px-5 text-xs font-semibold text-white shadow-none transition hover:bg-[#1d2738] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#214d5a] sm:h-[max(44px,3.45vw)] sm:min-w-[max(135px,10.5vw)] sm:px-[max(16px,1.67vw)] sm:text-[max(12px,0.94vw)]"
            >
              {content.ctaPrimary || "Start a Project"}
            </Link>}
            {content.ctaSecondary && <Link
              to={content.ctaSecondaryLink || "/services"}
              className="inline-flex h-10 min-w-[157px] items-center justify-center rounded-full border-2 border-[#111827] bg-white px-5 text-xs font-semibold text-[#111827] transition hover:bg-[#f8fafc] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#214d5a] sm:h-[max(44px,3.6vw)] sm:min-w-[max(157px,12.25vw)] sm:px-[max(16px,1.67vw)] sm:text-[max(12px,0.94vw)]"
            >
              {content.ctaSecondary || "View Our Expertise"}
            </Link>}
          </div>

          {/* Service icons on smaller screens */}
          <div aria-hidden="true" className="mt-10 hidden justify-center gap-3 sm:flex sm:gap-4 xl:hidden">
            {ICONS.map(({ name, brand, color }) => (
              <div
                key={name}
                className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E4E7EC] bg-white shadow-[0_8px_20px_-4px_rgba(16,24,40,0.12)]"
              >
                <Icon className={`h-7 w-7 ${color}`} brand={brand} src={iconSources[brand]} />
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* bottom skills strip */}
      {skills.length > 0 && <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 z-30 overflow-hidden py-[12px] sm:py-[18px]"
        style={{ background: "linear-gradient(90deg, #edf5f7 0%, #ffffff 18%, #ffffff 82%, #edf5f7 100%)" }}
      >
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#edf5f7] to-transparent sm:w-28 lg:w-36" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#edf5f7] to-transparent sm:w-28 lg:w-36" />
        <div className="stc-marquee-track flex w-max">
          {[0, 1, 2].map((copy) => (
            <div key={copy} className="flex shrink-0 gap-4">
              {skills.map((skill, i) => {
                const SkillIcon = SKILL_ICONS[i % SKILL_ICONS.length];
                return (
                <div
                  key={`${copy}-${i}-${skill}`}
                  className="flex shrink-0 items-center gap-2.5 px-5 text-[#65747b] transition-colors duration-300 hover:text-[#214d5a]"
                >
                  <SkillIcon className="h-[18px] w-[18px] shrink-0 text-[#214d5a]" />
                  <span className="whitespace-nowrap text-sm font-medium sm:text-base">{skill}</span>
                </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>}
    </section>
  );
}
