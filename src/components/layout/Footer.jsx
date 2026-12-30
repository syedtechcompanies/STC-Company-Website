import { createElement } from "react";
import { Link } from "react-router-dom";
import { UseInViewWrapper } from "../UI/UseInViewWrapper";

import { NAV_COLUMNS, FooterLists } from "../../constants/footerData.js";
import { socialLinks } from "../../constants/socialLinks.js";
import { usePublicImage } from "../common/PublicImagesProvider.jsx";

// ─── SocialIcon ───────────────────────────────────────────────────────────────
const SocialIcon = ({ href, label, Icon }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    aria-label={label}
    className="
      flex items-center justify-center text-text-muted
      transition-colors duration-200 hover:text-white
      focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white
    "
  >
    {createElement(Icon, { size: 21, "aria-hidden": true })}
  </a>
);

// ─── FooterLink (internal → router Link, external/anchor → <a>) ──────────────
const FooterLink = ({ href, label }) => {
  const cls = `
    inline-block text-text-muted transition-colors duration-200
    hover:text-text-primary
    focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white
  `;
  const isInternal = href?.startsWith("/") && !href.startsWith("//");
  return isInternal ? (
    <Link to={href} className={cls}>
      {label}
    </Link>
  ) : (
    <a href={href} className={cls}>
      {label}
    </a>
  );
};

// ─── Footer ───────────────────────────────────────────────────────────────────
const Footer = () => {
  const brandLogo = usePublicImage("brand-logo");
  return (
  <footer className="bg-bg-card">
    <div className="max-w-330 mx-auto px-6 lg:px-10">
      <UseInViewWrapper distance={30} duration={600} delay={100} className="w-full">
        <div
          className="
            grid grid-cols-1 gap-12 py-14
            lg:grid-cols-[minmax(0,1fr)_132px_297px] lg:gap-x-10 lg:gap-y-0 lg:pt-28 lg:pb-24
          "
        >
          {/* Brand */}
          <div>
            <Link
              to="/"
              aria-label="Syed Tech Companies home"
              className="inline-flex items-center gap-4"
            >
              <img
                src={brandLogo}
                alt="Syed Tech Companies"
                className="h-16 w-16 shrink-0 object-contain sm:h-[76px] sm:w-[76px]"
              />
              <span className="text-5xl font-bold tracking-wide text-white sm:text-6xl">
                STC
              </span>
            </Link>

            <div className="mt-6 flex items-center gap-6">
              {socialLinks.map((s) => (
                <SocialIcon key={s.label} {...s} />
              ))}
            </div>
          </div>

          {/* Nav columns */}
          <nav
            aria-label="Footer"
            className="
              grid grid-cols-2 gap-x-8 gap-y-10
              sm:gap-x-12 lg:contents
            "
          >
            {NAV_COLUMNS.map((col) => (
              <div key={col.heading} className="lg:pt-2">
                <h3 className="mb-4 font-semibold tracking-wide text-text-primary">
                  {col.heading}
                </h3>
                <ul className="flex flex-col gap-3 text-sm sm:text-base">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <FooterLink {...link} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
      </UseInViewWrapper>

      {/* Bottom bar */}
      <div
        className="
          border-t border-border-dark py-8 text-center
        "
      >
        <p className="text-sm text-text-muted">{FooterLists.copyright.text}</p>
      </div>
    </div>
  </footer>
  );
};

export default Footer;
