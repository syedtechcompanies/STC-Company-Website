import { lazy, Suspense, useEffect, useState } from "react";
import { Navigate, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { AlertCircle, Camera, Database, LayoutDashboard, LogOut, Menu, ShieldCheck } from "lucide-react";
import { SCHEMA } from "./schema";
import { firebaseReady, missing } from "./firebase";
import { AuthProvider, useAuth } from "./auth";
import { confirmLeave } from "./guard";
import { PAGE_NAV } from "./nav";
import { FullScreenMessage, LoadingCard } from "./ui";
import Login from "./Login";
import Manager from "./Manager";
import Dashboard from "./Dashboard";

// Heavy form pages are loaded on demand to keep the first bundle small.
const HomeAdmin = lazy(() => import("./pages/HomeAdmin"));
const AboutAdmin = lazy(() => import("./pages/AboutAdmin"));
const ServicesAdmin = lazy(() => import("./pages/ServicesAdmin"));
const ContactAdmin = lazy(() => import("./pages/ContactAdmin"));
const InboxAdmin = lazy(() => import("./pages/InboxAdmin"));
const PublicImagesAdmin = lazy(() => import("./pages/PublicImagesAdmin"));

const AVATAR_KEY = "stc_admin_avatar";
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

const readAvatar = () => {
  try {
    return localStorage.getItem(AVATAR_KEY) || import.meta.env.VITE_ADMIN_AVATAR || "/avatar.png";
  } catch {
    return import.meta.env.VITE_ADMIN_AVATAR || "/avatar.png";
  }
};

const navCls = ({ isActive }) =>
  `nav-item flex items-center gap-3 px-4 py-3 rounded-l-2xl font-medium ${
    isActive ? "nav-active text-[#1b3440] font-bold" : "nav-idle text-[#cfe1ea] hover:text-white rounded-xl mr-3"
  }`;

function SideLink({ to, icon: Icon, label, onNavigate }) {
  return (
    <NavLink to={to} className={navCls} onClick={onNavigate}>
      {({ isActive }) => (
        <>
          {isActive && <span className="nav-fill" aria-hidden="true" />}
          <Icon size={18} className="relative z-10" aria-hidden="true" />
          <span className="relative z-10">{label}</span>
        </>
      )}
    </NavLink>
  );
}

function Shell() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [avatar, setAvatar] = useState(readAvatar);
  const [avatarErr, setAvatarErr] = useState(false);
  const [avatarMsg, setAvatarMsg] = useState("");
  const [splash, setSplash] = useState(() => {
    try {
      return sessionStorage.getItem("stc_splash") ? "done" : "show";
    } catch {
      return "show";
    }
  });

  // Splash plays once per browser tab session, not on every reload.
  useEffect(() => {
    if (splash === "done") return undefined;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const t1 = setTimeout(() => setSplash("fade"), reduced ? 300 : 1600);
    const t2 = setTimeout(() => {
      setSplash("done");
      try {
        sessionStorage.setItem("stc_splash", "1");
      } catch {
        /* ignore */
      }
    }, reduced ? 400 : 2000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [splash]);

  useEffect(() => setOpen(false), [location.pathname]);

  // Esc closes the mobile menu
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Keep the page title in sync so browser tabs/history are readable.
  const seg = location.pathname.split("/").filter(Boolean)[0] || "dashboard";
  const cfg = SCHEMA[seg];
  const activePage = PAGE_NAV.find((p) => p.path === `/${seg}`);
  const heading = cfg ? cfg.label : activePage?.label || "Dashboard";
  useEffect(() => {
    document.title = `${heading} · STC Admin`;
  }, [heading]);

  const pickAvatar = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return setAvatarMsg("Sirf image file chuno.");
    if (file.size > MAX_AVATAR_BYTES) return setAvatarMsg("Image 2MB se choti honi chahiye.");
    setAvatarMsg("");
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result || "");
      setAvatar(url);
      setAvatarErr(false);
      try {
        localStorage.setItem(AVATAR_KEY, url);
      } catch {
        setAvatarMsg("Image sirf is session ke liye lagi (browser storage full hai).");
      }
    };
    reader.readAsDataURL(file);
  };

  const guardNav = (e) => {
    if (!confirmLeave()) e.preventDefault();
  };
  const onSideNavigate = (e) => {
    guardNav(e);
    if (!e.defaultPrevented) setOpen(false);
  };

  const doLogout = async () => {
    if (!confirmLeave()) return;
    await logout();
  };

  const avatarEl =
    !avatarErr && avatar ? (
      <img src={avatar} alt="" onError={() => setAvatarErr(true)} className="w-full h-full object-cover" />
    ) : (
      <span>STC</span>
    );

  const sub = cfg
    ? `Manage your ${cfg.label.toLowerCase()} data`
    : activePage
      ? `Manage your ${activePage.label.toLowerCase()} page content`
      : "Website content overview";

  return (
    <div className="flex min-h-dvh">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:bg-white focus:px-3 focus:py-2 focus:rounded-lg focus:shadow">
        Content par jao
      </a>

      {splash !== "done" && (
        <div
          aria-hidden="true"
          className={`fixed inset-0 z-50 grid place-items-center p-4 bg-[#eaf2f6]/75 backdrop-blur-md transition-all duration-400 ${
            splash === "fade" ? "opacity-0 scale-[1.02] pointer-events-none" : "opacity-100"
          }`}
        >
          <div className="relative flex flex-col items-center text-center max-w-sm w-full px-8 py-9 rounded-3xl bg-white/55 backdrop-blur-2xl border border-white/70 shadow-[0_20px_60px_rgba(33,66,82,0.18)] animate-splash-in overflow-hidden">
            <div className="pointer-events-none absolute -top-14 -left-14 w-36 h-36 rounded-full bg-[#4da3c4]/30 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-14 -right-14 w-36 h-36 rounded-full bg-[#68a89d]/30 blur-2xl" />
            <div className="relative w-20 h-20 rounded-full overflow-hidden bg-gradient-to-br from-[#4da3c4] to-[#87cde6] text-[#0e2430] font-extrabold text-xl grid place-items-center mb-4 shadow-lg ring-4 ring-white/70">
              {avatarEl}
            </div>
            <p className="relative text-xl font-extrabold tracking-tight text-[#1b3440]">Welcome to STC Admin</p>
            <p className="relative text-xs font-medium text-[#4f6977] mt-1 mb-5">Management System</p>
            <div className="relative w-44 h-1.5 rounded-full bg-[#214252]/12 overflow-hidden">
              <div className="h-full w-full rounded-full bg-gradient-to-r from-[#2d5a6f] via-[#4da3c4] to-[#68a89d] animate-load-sweep" />
            </div>
          </div>
        </div>
      )}

      {open && <div className="fixed inset-0 z-20 bg-black/40 md:hidden" onClick={() => setOpen(false)} />}

      <aside
        id="sidebar"
        aria-label="Admin menu"
        className={`fixed md:sticky top-0 z-30 h-dvh w-60 flex-none flex flex-col bg-[#214252] text-[#cde0e9] pt-6 pb-4 pl-4 md:rounded-r-3xl overflow-y-auto overflow-x-hidden transition-transform duration-200 motion-reduce:transition-none ${
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="flex flex-col items-center text-center pr-4 pb-5 mb-5 border-b border-white/10">
          <label
            className="group relative w-16 h-16 rounded-full overflow-hidden bg-gradient-to-br from-[#4da3c4] to-[#87cde6] text-[#0e2430] font-extrabold text-[17px] grid place-items-center mb-2.5 shadow-md ring-2 ring-white/20 cursor-pointer focus-within:ring-white"
            title="Profile image badlo"
          >
            <input type="file" accept="image/*" className="sr-only" aria-label="Profile image badlo" onChange={pickAvatar} />
            {avatarEl}
            <span aria-hidden="true" className="absolute inset-0 bg-black/45 text-white grid place-items-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Camera size={16} />
            </span>
          </label>
          <strong className="text-white text-[15px] font-bold">STC_ADMIN</strong>
          {user?.email && <span className="text-[11px] text-[#cde0e9] max-w-full truncate">{user.email}</span>}
          {avatarMsg && (
            <span role="status" className="text-[11px] text-amber-200 mt-1">
              {avatarMsg}
            </span>
          )}
        </div>

        <nav aria-label="Pages" className="flex flex-col gap-2 flex-1">
          <SideLink to="/dashboard" icon={LayoutDashboard} label="Dashboard" onNavigate={onSideNavigate} />
          {PAGE_NAV.map(({ path, label, icon }) => (
            <SideLink key={path} to={path} icon={icon} label={label} onNavigate={onSideNavigate} />
          ))}
        </nav>

        <div className="pt-3.5 pr-4 border-t border-white/10 flex flex-col gap-2">
          <div className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold bg-white/8 ${firebaseReady ? "text-emerald-300" : "text-amber-200"}`}>
            {firebaseReady ? <ShieldCheck size={16} aria-hidden="true" /> : <Database size={16} aria-hidden="true" />}
            <span>{firebaseReady ? "Firebase Connected" : "Preview Mode"}</span>
          </div>
          {user && (
            <button type="button" onClick={doLogout} className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[#cfe1ea] hover:text-white hover:bg-white/10 cursor-pointer">
              <LogOut size={16} aria-hidden="true" /> Logout
            </button>
          )}
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        {location.pathname !== "/about" && <header className="sticky top-3 z-10 mx-4 md:mx-7 mt-3 md:mt-4 rounded-2xl flex items-center justify-between gap-4 px-4 md:px-6 py-3.5 bg-white border border-[#d9e5ec] shadow-[0_2px_10px_rgba(24,52,66,0.05)]">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              className="md:hidden inline-flex items-center justify-center p-2 rounded-lg bg-[#f4f8fa] border border-[#d9e5ec] cursor-pointer"
              onClick={() => setOpen((v) => !v)}
              aria-label="Menu"
              aria-expanded={open}
              aria-controls="sidebar"
            >
              <Menu size={20} />
            </button>
            <div className="min-w-0">
              <p className="text-lg md:text-xl font-bold tracking-tight truncate">{heading}</p>
              <p className="text-xs text-[#4f6977] truncate">{sub}</p>
            </div>
          </div>
        </header>}

        <main id="main" tabIndex={-1} className="p-4 md:p-7 max-w-[1240px] w-full">
          {!firebaseReady && (
            <div role="status" className="flex items-start gap-2.5 bg-amber-100 text-amber-900 border border-amber-300 px-4 py-3 rounded-xl mb-5 text-sm">
              <AlertCircle size={18} className="shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <b>Preview Mode:</b> Firebase abhi connected nahi hai (missing: {missing.filter((k) => k.startsWith("VITE_FB_")).join(", ")}). UI dekh sakte hain; real data save karne ke liye{" "}
                <code className="bg-amber-200/70 px-1.5 py-0.5 rounded text-xs">admin/.env</code> mein keys daal kar{" "}
                <code className="bg-amber-200/70 px-1.5 py-0.5 rounded text-xs">npm run dev</code> restart karein.
              </div>
            </div>
          )}
          {missing.some((k) => k.startsWith("VITE_CLOUDINARY_")) && (
            <div role="status" className="flex items-start gap-2.5 bg-amber-100 text-amber-900 border border-amber-300 px-4 py-3 rounded-xl mb-5 text-sm">
              <AlertCircle size={18} className="shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <b>Uploads band hain:</b> .env mein {missing.filter((k) => k.startsWith("VITE_CLOUDINARY_")).join(", ")} bharein.
              </div>
            </div>
          )}

          <div className="animate-page-in">
            <Suspense fallback={<LoadingCard />}>
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/home" element={<HomeAdmin />} />
                <Route path="/about" element={<AboutAdmin />} />
                <Route path="/team" element={<Manager key="team" name="team" cfg={SCHEMA.team} />} />
                <Route path="/team/new" element={<Manager key="team" name="team" cfg={SCHEMA.team} mode="new" />} />
                <Route path="/team/edit/:id" element={<Manager key="team" name="team" cfg={SCHEMA.team} mode="edit" />} />
                <Route path="/projects" element={<Manager key="projects" name="projects" cfg={SCHEMA.projects} />} />
                <Route path="/projects/new" element={<Manager key="projects" name="projects" cfg={SCHEMA.projects} mode="new" />} />
                <Route path="/projects/edit/:id" element={<Manager key="projects" name="projects" cfg={SCHEMA.projects} mode="edit" />} />
                <Route path="/services" element={<ServicesAdmin />} />
                <Route path="/public-images" element={<PublicImagesAdmin />} />
                <Route path="/contact" element={<ContactAdmin />} />
                <Route path="/inbox" element={<InboxAdmin />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  );
}

// Login gate. With no Firebase keys the app stays in Preview Mode (UI only, nothing can be saved).
function Gate() {
  const { user, ready, enabled } = useAuth();
  if (!enabled) return <Shell />;
  if (!ready) {
    return (
      <FullScreenMessage title="STC Admin">
        <span role="status">Loading…</span>
      </FullScreenMessage>
    );
  }
  return user ? <Shell /> : <Login />;
}

export default function App() {
  return (
    <AuthProvider>
      <Gate />
    </AuthProvider>
  );
}
