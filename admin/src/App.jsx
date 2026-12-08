import { useEffect, useState } from "react";
import { Navigate, NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  Bell,
  Camera,
  Database,
  FolderKanban,
  House,
  Info,
  LayoutDashboard,
  Mail,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  Users,
  Wrench,
} from "lucide-react";
import { SCHEMA } from "./schema";
import { firebaseReady, missing } from "./firebase";
import Manager from "./Manager";
import Dashboard from "./Dashboard";
import HomeAdmin from "./pages/HomeAdmin";
import AboutAdmin from "./pages/AboutAdmin";
import ServicesAdmin from "./pages/ServicesAdmin";
import ContactAdmin from "./pages/ContactAdmin";

const PAGE_NAV = [
  { path: "/home", label: "Home", icon: House },
  { path: "/about", label: "About", icon: Info },
  { path: "/projects", label: "Projects", icon: FolderKanban },
  { path: "/services", label: "Services", icon: Wrench },
  { path: "/team", label: "Team", icon: Users },
  { path: "/contact", label: "Contact", icon: Mail },
];

function PageSetupPlaceholder({ title }) {
  return (
    <section className="bg-white dark:bg-[#16242f] border border-[#d9e5ec] dark:border-[#253947] rounded-2xl p-6 shadow-[0_2px_10px_rgba(24,52,66,0.05)]">
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="mt-2 text-sm text-[#647d89] dark:text-[#8da6b4]">
        Content will be added here.
      </p>
    </section>
  );
}

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem("stc_admin_theme") === "dark");
  const [globalQ, setGlobalQ] = useState("");
  const [avatar, setAvatar] = useState(() => localStorage.getItem("stc_admin_avatar") || import.meta.env.VITE_ADMIN_AVATAR || "/avatar.png");
  const [avatarErr, setAvatarErr] = useState(false);
  const [splash, setSplash] = useState("show");

  useEffect(() => {
    const t1 = setTimeout(() => setSplash("fade"), 2400);
    const t2 = setTimeout(() => setSplash("done"), 2900);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  const pickAvatar = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result || "");
      setAvatar(url);
      setAvatarErr(false);
      try { localStorage.setItem("stc_admin_avatar", url); } catch { }
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("stc_admin_theme", dark ? "dark" : "light");
  }, [dark]);

  const seg = location.pathname.split("/").filter(Boolean)[0] || "dashboard";
  const cfg = SCHEMA[seg];
  const activePage = PAGE_NAV.find((page) => page.path === location.pathname);

  const onSearchSubmit = (e) => {
    e.preventDefault();
    if (seg === "dashboard" && globalQ.trim()) {
      navigate(`/projects?q=${encodeURIComponent(globalQ.trim())}`);
    }
  };

  return (
    <div className="flex min-h-screen">
      {splash !== "done" && (
        <div
          className={`fixed inset-0 z-50 grid place-items-center p-4 bg-[#eaf2f6]/75 dark:bg-[#0f1921]/80 backdrop-blur-md transition-all duration-400 ${splash === "fade" ? "opacity-0 scale-[1.02] pointer-events-none" : "opacity-100"
            }`}
        >
          <div className="relative flex flex-col items-center text-center max-w-sm w-full px-8 py-9 rounded-3xl bg-white/55 dark:bg-[#16242f]/65 backdrop-blur-2xl border border-white/70 dark:border-white/15 shadow-[0_20px_60px_rgba(33,66,82,0.18)] animate-splash-in overflow-hidden">
            <div className="pointer-events-none absolute -top-14 -left-14 w-36 h-36 rounded-full bg-[#4da3c4]/30 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-14 -right-14 w-36 h-36 rounded-full bg-[#68a89d]/30 blur-2xl" />

            <div className="relative w-20 h-20 rounded-full overflow-hidden bg-gradient-to-br from-[#4da3c4] to-[#87cde6] text-[#0e2430] font-extrabold text-xl grid place-items-center mb-4 shadow-lg ring-4 ring-white/70 dark:ring-[#4da3c4]/30">
              {!avatarErr && avatar ? (
                <img
                  src={avatar}
                  alt="STC Admin"
                  onError={() => setAvatarErr(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>STC</span>
              )}
            </div>

            <h2 className="relative text-xl font-extrabold tracking-tight text-[#1b3440] dark:text-white">
              Welcome to STC Admin
            </h2>
            <p className="relative text-xs font-medium text-[#647d89] dark:text-[#9ab7c5] mt-1 mb-5">
              Managment System
            </p>

            <div className="relative w-44 h-1.5 rounded-full bg-[#214252]/12 dark:bg-white/12 overflow-hidden">
              <div className="h-full w-full rounded-full bg-gradient-to-r from-[#2d5a6f] via-[#4da3c4] to-[#68a89d] animate-load-sweep" />
            </div>
          </div>
        </div>
      )}

      {open && (
        <div
          className="fixed inset-0 z-25 bg-black/40 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`fixed md:sticky top-0 z-30 h-screen w-60 flex-none flex flex-col bg-[#214252] dark:bg-[#0d171f] text-[#cde0e9] pt-6 pb-4 pl-4 md:rounded-r-3xl overflow-y-auto overflow-x-hidden transition-transform duration-200 ${open ? "translate-x-0" : "-translate-x-full md:translate-x-0"
          }`}
      >
        <div className="flex flex-col items-center text-center pr-4 pb-5 mb-5 border-b border-white/10">
          <label
            className="group relative w-16 h-16 rounded-full overflow-hidden bg-gradient-to-br from-[#4da3c4] to-[#87cde6] text-[#0e2430] font-extrabold text-[17px] grid place-items-center mb-2.5 shadow-md ring-2 ring-white/20 cursor-pointer"
            title="Click to change profile image"
          >
            <input type="file" accept="image/*" hidden onChange={pickAvatar} />
            {!avatarErr && avatar ? (
              <img
                src={avatar}
                alt="STC Admin"
                onError={() => setAvatarErr(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <span>STC</span>
            )}
            <span className="absolute inset-0 bg-black/45 text-white grid place-items-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Camera size={16} />
            </span>
          </label>
          <strong className="text-white text-[15px] font-bold">STC_ADMIN</strong>

        </div>

        <nav className="flex flex-col gap-2 flex-1">
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `nav-item flex items-center gap-3 px-4 py-3 rounded-l-2xl font-medium ${isActive
                ? "nav-active text-[#1b3440] dark:text-[#67d4f7] font-bold"
                : "nav-idle text-[#cfe1ea] hover:text-white rounded-xl mr-3"
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && <span className="nav-fill" aria-hidden="true" />}
                <LayoutDashboard size={18} className="relative z-10" />
                <span className="relative z-10">Dashboard</span>
              </>
            )}
          </NavLink>

          {PAGE_NAV.map(({ path, label, icon: Icon }) => {
            return (
              <NavLink
                key={path}
                to={path}
                className={({ isActive }) =>
                  `nav-item flex items-center gap-3 px-4 py-3 rounded-l-2xl font-medium ${isActive
                    ? "nav-active text-[#1b3440] dark:text-[#67d4f7] font-bold"
                    : "nav-idle text-[#cfe1ea] hover:text-white rounded-xl mr-3"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && <span className="nav-fill" aria-hidden="true" />}
                    <Icon size={18} className="relative z-10" />
                    <span className="relative z-10">{label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="pt-3.5 pr-4 border-t border-white/10">
          <div
            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold bg-white/8 ${firebaseReady ? "text-emerald-300" : "text-amber-200"
              }`}
          >
            {firebaseReady ? <ShieldCheck size={16} /> : <Database size={16} />}
            <span>{firebaseReady ? "Firebase Connected" : "Preview Mode"}</span>
          </div>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-3 z-10 mx-4 md:mx-7 mt-3 md:mt-4 rounded-2xl flex items-center justify-between gap-4 px-4 md:px-6 py-3.5 bg-white dark:bg-[#16242f] border border-[#d9e5ec] dark:border-[#253947] shadow-[0_2px_10px_rgba(24,52,66,0.05)]">
          <div className="flex items-center gap-3">
            <button
              className="md:hidden inline-flex items-center justify-center p-2 rounded-lg bg-[#f4f8fa] dark:bg-[#1c2d3a] border border-[#d9e5ec] dark:border-[#253947] cursor-pointer"
              onClick={() => setOpen(!open)}
              aria-label="Menu"
            >
              <Menu size={20} />
            </button>
            <div>
              <h1 className="text-lg md:text-xl font-bold tracking-tight">
                {cfg ? cfg.label : activePage?.label || "Welcome Admin!"}
              </h1>
              <p className="text-xs text-[#647d89] dark:text-[#8da6b4]">
                {cfg
                  ? `Manage your ${cfg.label.toLowerCase()} data`
                  : activePage
                    ? `Manage your ${activePage.label.toLowerCase()} page content`
                    : "Team & Projects management overview"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <form
              onSubmit={onSearchSubmit}
              className="hidden sm:flex items-center gap-2 bg-[#f4f8fa] dark:bg-[#1c2d3a] border border-[#d9e5ec] dark:border-[#253947] rounded-full px-3.5 py-1.5 text-[#647d89]"
            >
              <input
                className="bg-transparent border-0 outline-none w-44 text-sm text-[#1b3440] dark:text-[#e8f1f5] placeholder:text-[#647d89]"
                placeholder={cfg ? `Search ${cfg.label.toLowerCase()}…` : "Search projects…"}
                value={globalQ}
                onChange={(e) => setGlobalQ(e.target.value)}
              />
              <Search size={16} />
            </form>

            <button
              type="button"
              className="inline-flex items-center gap-1 bg-[#f4f8fa] dark:bg-[#1c2d3a] border border-[#d9e5ec] dark:border-[#253947] rounded-full p-1 cursor-pointer"
              onClick={() => setDark(!dark)}
              title={dark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              <span
                className={`w-6.5 h-6 rounded-full grid place-items-center transition-colors ${!dark ? "bg-[#2d5a6f] text-white" : "text-[#8da6b4]"
                  }`}
              >
                <Sun size={14} />
              </span>
              <span
                className={`w-6.5 h-6 rounded-full grid place-items-center transition-colors ${dark ? "bg-[#4da3c4] text-white" : "text-[#647d89]"
                  }`}
              >
                <Moon size={14} />
              </span>
            </button>

            <NavLink
              to="/dashboard"
              className="w-9 h-9 rounded-full bg-[#f4f8fa] dark:bg-[#1c2d3a] border border-[#d9e5ec] dark:border-[#253947] grid place-items-center hover:bg-[#e3eff5] dark:hover:bg-[#253947] transition-colors"
              title="Overview"
            >
              <Bell size={18} />
            </NavLink>
          </div>
        </header>

        <main className="p-4 md:p-7 max-w-[1240px] w-full">
          {!firebaseReady && (
            <div className="flex items-start gap-2.5 bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-700/60 px-4 py-3 rounded-xl mb-5 text-sm">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <div>
                <b>Preview Mode:</b> Firebase abhi connected nahi hai (missing:{" "}
                {missing.filter((k) => k.startsWith("VITE_FB_")).join(", ")}). UI dekh sakte hain; real data save karne ke liye{" "}
                <code className="bg-amber-200/70 dark:bg-amber-900 px-1.5 py-0.5 rounded text-xs">admin/.env</code> mein keys daal kar{" "}
                <code className="bg-amber-200/70 dark:bg-amber-900 px-1.5 py-0.5 rounded text-xs">npm run dev</code> restart karein.
              </div>
            </div>
          )}

          <div key={location.pathname} className="animate-page-in">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/home" element={<HomeAdmin />} />
              <Route path="/about" element={<AboutAdmin />} />
              <Route path="/team" element={<Manager key="team" name="team" cfg={SCHEMA.team} globalQuery={globalQ} />} />
              <Route path="/team/new" element={<Manager key="team-new" name="team" cfg={SCHEMA.team} mode="new" globalQuery={globalQ} />} />
              <Route path="/team/edit/:id" element={<Manager key="team-edit" name="team" cfg={SCHEMA.team} mode="edit" globalQuery={globalQ} />} />
              <Route path="/projects" element={<Manager key="projects" name="projects" cfg={SCHEMA.projects} globalQuery={globalQ} />} />
              <Route path="/projects/new" element={<Manager key="projects-new" name="projects" cfg={SCHEMA.projects} mode="new" globalQuery={globalQ} />} />
              <Route path="/projects/edit/:id" element={<Manager key="projects-edit" name="projects" cfg={SCHEMA.projects} mode="edit" globalQuery={globalQ} />} />
              <Route path="/services" element={<ServicesAdmin />} />
              <Route path="/contact" element={<ContactAdmin />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
}
