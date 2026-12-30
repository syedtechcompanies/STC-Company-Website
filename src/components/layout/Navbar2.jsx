import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { usePublicImage } from "../common/PublicImagesProvider.jsx";

function Navbar2() {
  const brandLogo = usePublicImage("brand-logo");
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);
  const [showBottomFade, setShowBottomFade] = useState(false); // "more content below" hint

  const navbarRef = useRef(null);
  const mobileMenuRef = useRef(null);

  // Collapse navbar on scroll down, expand on scroll up
  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;

      window.requestAnimationFrame(() => {
        const currentY = window.scrollY;
        // Ignore tiny scroll jitters (rubber-banding on mobile)
        if (Math.abs(currentY - lastY) > 4) {
          setIsExpanded(currentY < lastY || currentY < 40);
          lastY = currentY;
        }
        ticking = false;
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close menus on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        menuOpen &&
        navbarRef.current &&
        !navbarRef.current.contains(e.target)
      ) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [menuOpen]);

  // Close menus on Escape, and lock body scroll while mobile menu is open
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);

    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  // Close mobile menu on viewport resize past the md breakpoint
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Show a bottom fade whenever there's more menu content below the fold —
  // makes it obvious the panel scrolls instead of looking like it's just cut off.
  function checkOverflow() {
    const el = mobileMenuRef.current;
    if (!el) return;
    setShowBottomFade(el.scrollHeight - el.scrollTop - el.clientHeight > 4);
  }

  useEffect(() => {
    if (!menuOpen) return;
    const timer = setTimeout(checkOverflow, 320); // wait for slide-down entrance
    window.addEventListener("resize", checkOverflow);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", checkOverflow);
    };
  }, [menuOpen]);

  const isActive = (path) => (path === "/" ? pathname === "/" : pathname.startsWith(path));

  // Close the mobile menu whenever the route changes
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const navLink = (label, path) => (
    <Link
      key={label}
      to={path}
      aria-current={isActive(path) ? "page" : undefined}
      className="group relative overflow-hidden rounded-full px-2.5 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2b6372] md:text-[clamp(13px,0.9vw,16px)]"
    >
      <span className="block text-[#687482] transition-all duration-300 group-hover:-translate-y-full group-hover:opacity-0 group-focus-visible:-translate-y-full group-focus-visible:opacity-0">
        {label}
      </span>
      <span aria-hidden="true" className="absolute inset-0 flex translate-y-full items-center justify-center text-[#5b5bff] opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
        {label}
      </span>
    </Link>
  );

  const mobileLink = (label, path) => (
    <Link
      key={label}
      to={path}
      aria-current={isActive(path) ? "page" : undefined}
      className={`w-full rounded-xl py-3 text-center transition-colors hover:bg-[#f1f7f9] ${
        isActive(path) ? "bg-[#eef6f8] font-semibold text-[#214d5a]" : "text-[#52616a]"
      }`}
    >
      {label}
    </Link>
  );

  return (
    <>
      <nav
        ref={navbarRef}
        aria-label="Primary"
        className={`fixed top-[calc(0.75rem+env(safe-area-inset-top))] sm:top-[clamp(18px,1.4vw,28px)] left-1/2 -translate-x-1/2 z-50 flex h-[60px] w-[min(320px,calc(100vw-16px))] items-center justify-between gap-2 px-2.5 sm:gap-3 sm:px-3.5 bg-white/95 backdrop-blur-md rounded-full border border-[#dce7eb] shadow-[0_8px_28px_-12px_rgba(27,62,74,0.35)] max-w-[calc(100vw-16px)] transition-[width] duration-[400ms] ease-smooth md:h-[clamp(54px,3.4vw,60px)] ${
          isExpanded ? "md:w-[clamp(700px,44.5vw,740px)]" : "md:w-[260px]"
        }`}
        style={{
          overflow: "visible",
        }}
      >
        <Link
          to="/"
          aria-label="Syed Tech Companies home"
          className="block h-11 w-11 rounded-full overflow-hidden bg-white border border-[#e1eaed] shrink-0 md:h-[clamp(44px,2.8vw,52px)] md:w-[clamp(44px,2.8vw,52px)]"
          style={{
            width: isExpanded ? undefined : "40px",
            height: isExpanded ? undefined : "40px",
            transition: "all 0.4s cubic-bezier(0.4,0,0.2,1)",
          }}
        >
          <img
            src={brandLogo}
            alt="STC"
            className="w-full h-full object-contain p-1.5"
          />
        </Link>

        {/* Status */}
        <div
          className="navbar-work-status flex items-center gap-2 px-3 py-1.5 bg-[#eef7f5] rounded-full shrink-0 md:translate-x-[5px]"
          style={{
            whiteSpace: "nowrap",
            opacity: isExpanded ? 0 : 1,
            pointerEvents: isExpanded ? "none" : "auto",
            maxWidth: isExpanded ? "0px" : "220px",
            overflow: "hidden",
            padding: isExpanded ? "0" : undefined,
            transition: "all 0.4s cubic-bezier(0.4,0,0.2,1)",
          }}
        >
          <span className="text-sm text-[#36545a] whitespace-nowrap">
            Available for Work
          </span>
          <span className="w-2.5 h-2.5 bg-[#2f9b79] rounded-full inline-block ml-1 animate-pulse" />
        </div>

        {/* Desktop Links */}
        <div
          className="items-center min-w-0 flex-1 md:flex hidden"
          style={{
            justifyContent: "space-around",
            opacity: isExpanded ? 1 : 0,
            maxWidth: isExpanded ? "600px" : "0px",
            overflow: "visible",
            pointerEvents: isExpanded ? "auto" : "none",
            transition: "all 0.4s cubic-bezier(0.4,0,0.2,1)",
          }}
        >
          {navLink("HOME", "/")}
          {navLink("ABOUT", "/about")}
          {navLink("SERVICES", "/services")}
          {navLink("PROJECTS", "/projects")}
          {navLink("TEAM", "/team")}
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Contact */}
          <Link
            to="/contact"
            className="site-cta site-cta-contact navbar-contact-cta navbar-contact-cta-desktop md:flex hidden text-[clamp(12px,0.85vw,16px)] font-semibold"
            style={{
              opacity: isExpanded ? 1 : 0,
              maxWidth: isExpanded ? "clamp(96px, 6.5vw, 112px)" : "0px",
              minWidth: isExpanded ? "clamp(90px, 6.2vw, 108px)" : "0px",
              overflow: "hidden",
              pointerEvents: isExpanded ? "auto" : "none",
              padding: isExpanded ? undefined : "0",
              boxShadow: "none",
              transition: "all 0.4s cubic-bezier(0.4,0,0.2,1)",
            }}
          >
            CONTACT
          </Link>

          {/* Hamburger */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((prev) => !prev);
            }}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className="md:hidden w-10 h-10 flex flex-col items-center justify-center gap-1.5 rounded-full hover:bg-gray-100"
          >
            <span
              className={`w-5 h-0.5 bg-gray-800 rounded-full transition-all duration-300 ${
                menuOpen ? "rotate-45 translate-y-2" : ""
              }`}
            />
            <span
              className={`w-5 h-0.5 bg-gray-800 rounded-full transition-all duration-300 ${
                menuOpen ? "opacity-0" : ""
              }`}
            />
            <span
              className={`w-5 h-0.5 bg-gray-800 rounded-full transition-all duration-300 ${
                menuOpen ? "-rotate-45 -translate-y-2" : ""
              }`}
            />
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {menuOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/20 z-40 md:hidden animate-fadeIn"
            onClick={() => setMenuOpen(false)}
          />
          <div
            id="mobile-menu"
            className="fixed z-50 md:hidden bg-white rounded-2xl border border-gray-200 shadow-xl animate-slideDown overflow-hidden flex flex-col top-[calc(88px+env(safe-area-inset-top))] sm:top-[calc(96px+env(safe-area-inset-top))]"
            style={{
              left: "50%",
              transform: "translateX(-50%)",
              width: "calc(100% - 32px)",
              maxWidth: "min(92vw, 440px)",
              maxHeight:
                "calc(100vh - 112px - env(safe-area-inset-top) - env(safe-area-inset-bottom))",
              // dvh follows the real visible height on mobile browsers (address bar), vh is the fallback
              maxBlockSize:
                "calc(100dvh - 112px - env(safe-area-inset-top) - env(safe-area-inset-bottom))",
            }}
          >
            <div
              ref={mobileMenuRef}
              onScroll={checkOverflow}
              className="dropdown-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 flex flex-col gap-2"
              style={{
                paddingBottom: "calc(1rem + env(safe-area-inset-bottom))",
              }}
            >
            {mobileLink("HOME", "/")}
            {mobileLink("ABOUT", "/about")}
            {mobileLink("SERVICES", "/services")}
            {mobileLink("PROJECTS", "/projects")}
            {mobileLink("TEAM", "/team")}

            <div className="h-px bg-gray-100 my-1" />

            <Link
              to="/contact"
              className="site-cta site-cta-contact navbar-contact-cta mt-1 w-full text-sm font-semibold"
            >
              CONTACT
            </Link>
            </div>

            {/* "More below" hint — fades in only while the panel actually has
                unscrolled content, and fades out once you reach the bottom
                (e.g. once CONTACT is fully visible). Sits above the scroll
                layer so it never scrolls away itself. */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-white to-transparent transition-opacity duration-200 ${
                showBottomFade ? "opacity-100" : "opacity-0"
              }`}
            />
          </div>
        </>
      )}

      <style>{`
        @media (max-width: 767px) {
          .navbar-work-status {
            max-width: 220px !important;
            opacity: 1 !important;
            padding: 6px 10px !important;
            pointer-events: auto !important;
          }
        }
        .navbar-contact-cta {
          min-height: 46px;
          gap: 0;
          padding: 6px 24px;
          box-shadow: none !important;
          -webkit-tap-highlight-color: transparent;
        }
        .navbar-contact-cta:hover,
        .navbar-contact-cta:active {
          box-shadow: none !important;
          transform: none !important;
        }
        .navbar-contact-cta::before {
          display: none;
        }
        .navbar-contact-cta-desktop {
          min-height: clamp(34px, 2.4vw, 40px);
          gap: 0;
          justify-content: center;
          padding: 4px clamp(12px, 1vw, 16px);
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateX(-50%) translateY(-16px) scale(0.97);
          }
          to {
            opacity: 1;
            transform: translateX(-50%) translateY(0) scale(1);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        .animate-slideDown {
          animation: slideDown 0.35s cubic-bezier(0.22, 1, 0.36, 1);
        }

        /* Smooth, minimal scrollbar for the Pages dropdowns */
        .dropdown-scroll {
          scroll-behavior: smooth;
          scrollbar-width: thin;
          scrollbar-color: #d1d5db transparent;
        }
        .dropdown-scroll::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        .dropdown-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .dropdown-scroll::-webkit-scrollbar-thumb {
          background-color: #d1d5db;
          border-radius: 9999px;
        }
        .dropdown-scroll::-webkit-scrollbar-thumb:hover {
          background-color: #9ca3af;
        }
      `}</style>
    </>
  );
}

export default Navbar2;
