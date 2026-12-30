import { lazy, Suspense, useEffect, useState } from "react";
import { Link, Navigate, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { AlertCircle, ArrowLeft, Camera, Database, Files, Inbox, LayoutDashboard, LogOut, Menu, ShieldCheck } from "lucide-react";
import { SCHEMA } from "./schema.jsx";
import { firebaseReady, missing } from "./firebase";
import { AuthProvider, useAuth } from "./auth";
import { confirmLeave } from "./guard";
import { PAGE_NAV } from "./nav.jsx";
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
const ManagePages = lazy(() => import("./pages/ManagePages"));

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
  `nav-item flex items-center gap-3 px-4 py-3 rounded-l-2xl text-[15px] font-medium ${
    isActive ? "nav-active text-[#1b3440] font-bold" : "nav-idle text-[#cfe1ea] hover:text-white rounded-xl mr-3"
  }`;

function SideLink({ to, icon: Icon, label, onNavigate }) {
  const { pathname } = useLocation();
  const pageActive = to === "/pages" && ["/home", "/about", "/contact"].some((p) => pathname.startsWith(p));
  return (
    <NavLink to={to} className={({ isActive }) => navCls({ isActive: isActive || pageActive })} onClick={onNavigate}>
      {({ isActive }) => (
        <>
          {(isActive || pageActive) && <span className="nav-fill" aria-hidden="true" />}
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
  const activePage = PAGE_NAV.find((p) => p.path === `/${seg}` && ["/home", "/about", "/contact"].includes(p.path));
  const heading = seg === "pages" ? "Manage Pages" : seg === "inbox" ? "Messages" : cfg ? cfg.label : activePage?.label || "Dashboard";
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


  return (
    <div className="flex min-h-dvh">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:bg-white focus:px-3 focus:py-2 focus:rounded-lg focus:shadow">
        Content par jao
      </a>


      {open && <div className="fixed inset-0 z-20 bg-black/40 md:hidden" onClick={() => setOpen(false)} />}

      <aside
        id="sidebar"
        aria-label="Admin menu"
        className={`fixed md:sticky top-0 z-30 h-dvh w-60 flex-none flex flex-col bg-[#214252] text-[#cde0e9] pt-4 pb-3 pl-4 md:rounded-r-3xl overflow-hidden transition-transform duration-200 motion-reduce:transition-none ${
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="flex flex-col items-center text-center pr-4 pb-3 mb-3 border-b border-white/10">
          <label
            className="group relative w-14 h-14 rounded-full overflow-hidden bg-gradient-to-br from-[#4da3c4] to-[#87cde6] text-[#0e2430] font-extrabold text-[17px] grid place-items-center mb-3 shadow-md ring-2 ring-white/20 cursor-pointer focus-within:ring-white"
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
          <SideLink to="/pages" icon={Files} label="Manage Pages" onNavigate={onSideNavigate} />
          {PAGE_NAV.filter((p) => !["/home", "/about", "/contact"].includes(p.path)).map(({ path, label, icon }) => (
            <SideLink key={path} to={path} icon={icon} label={label} onNavigate={onSideNavigate} />
          ))}
          <SideLink to="/inbox" icon={Inbox} label="Messages" onNavigate={onSideNavigate} />
        </nav>

        <div className="pt-3 pr-4 border-t border-white/10 flex flex-col gap-1">
          <div className={`flex items-center gap-2 px-3 py-2 rounded-full text-xs font-semibold bg-white/8 ${firebaseReady ? "text-emerald-300" : "text-amber-200"}`}>
            {firebaseReady ? <ShieldCheck size={16} aria-hidden="true" /> : <Database size={16} aria-hidden="true" />}
            <span>{firebaseReady ? "Connected" : "Preview only"}</span>
          </div>
          {user && (
            <button type="button" onClick={doLogout} className="flex items-center gap-2 px-3 py-2 rounded-full text-xs font-semibold text-[#cfe1ea] hover:text-white hover:bg-white/10 cursor-pointer">
              <LogOut size={16} aria-hidden="true" /> Logout
            </button>
          )}
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className={`sticky top-3 z-10 mx-4 md:mx-7 mt-3 md:mt-4 flex w-fit items-center gap-4 ${activePage ? "" : "md:hidden"}`}>
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              className="md:hidden inline-flex items-center justify-center p-2 rounded-full bg-white shadow-sm border border-[#d9e5ec] cursor-pointer"
              onClick={() => setOpen((v) => !v)}
              aria-label="Menu"
              aria-expanded={open}
              aria-controls="sidebar"
            >
              <Menu size={20} />
            </button>
            <div className="flex items-center gap-3 min-w-0">
              {activePage && (
                <Link to="/pages" className="inline-flex items-center gap-2 rounded-full border border-[#d9e5ec] bg-white px-4 py-2 text-sm font-bold text-[#2d5a6f] shadow-sm transition hover:bg-[#e3eff5] active:scale-95 cursor-pointer">
                  <ArrowLeft size={16} aria-hidden="true" /> Manage Pages
                </Link>
              )}
                          </div>
          </div>
        </header>

        <main id="main" tabIndex={-1} className="p-4 pt-3 md:p-7 md:pt-5 max-w-[1240px] w-full">
          {!firebaseReady && (
            <div role="status" className="flex items-start gap-3 bg-amber-100 text-amber-900 border border-amber-300 px-4 py-3 rounded-xl mb-5 text-sm">
              <AlertCircle size={18} className="shrink-0 mt-1" aria-hidden="true" />
              <div>
                <b>Preview only</b> — save nahi hoga.</div>
            </div>
          )}
          {missing.some((k) => k.startsWith("VITE_CLOUDINARY_")) && (
            <div role="status" className="flex items-start gap-3 bg-amber-100 text-amber-900 border border-amber-300 px-4 py-3 rounded-xl mb-5 text-sm">
              <AlertCircle size={18} className="shrink-0 mt-1" aria-hidden="true" />
              <div>
                <b>Picture upload band hai.</b></div>
            </div>
          )}

          <div className="animate-page-in">
            <Suspense fallback={<LoadingCard />}>
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/pages" element={<ManagePages />} />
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
