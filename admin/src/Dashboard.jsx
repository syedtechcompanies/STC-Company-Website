import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { collection, getCountFromServer, query, where } from "firebase/firestore";
import { ChevronRight, Files, FolderKanban, Image, Inbox, Users, Wrench } from "lucide-react";
import { db } from "./firebase";
import { cardCls } from "./ui";
import { friendlyError } from "./lib/utils";
import { getCachedCollection, setCachedCollection } from "./lib/cache";

const COUNTS = [
  { key: "projects", label: "Projects", path: "/projects", icon: FolderKanban },
  { key: "services", label: "Services", path: "/services", icon: Wrench },
  { key: "team", label: "Team", path: "/team", icon: Users },
  { key: "unreadMessages", label: "New Messages", path: "/inbox", icon: Inbox },
];

export default function Dashboard() {
  const cached = getCachedCollection("dashboardOverview");
  const [counts, setCounts] = useState(cached || null);
  const [loading, setLoading] = useState(cached === undefined);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!db) {
      setLoading(false);
      return;
    }
    try {
      const [projects, services, team, unreadMessages] = await Promise.all([
        getCountFromServer(collection(db, "projects")),
        getCountFromServer(collection(db, "services")),
        getCountFromServer(collection(db, "team")),
        getCountFromServer(query(collection(db, "messages"), where("read", "==", false))),
      ]);
      const next = {
        projects: projects.data().count,
        services: services.data().count,
        team: team.data().count,
        unreadMessages: unreadMessages.data().count,
      };
      setCachedCollection("dashboardOverview", next);
      setCounts(next);
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-[32px] font-bold leading-tight text-[#1b3440]">Dashboard</h1>
        <p className="mt-1 text-sm text-[#4f6977]">Manage everything on your website from here.</p>
      </div>

      {error && <div role="status" className={`${cardCls} p-4 text-sm text-red-700`}>{error}</div>}

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {COUNTS.map(({ key, label, path, icon: Icon }) => (
          <Link key={key} to={path} className={`${cardCls} p-6 transition hover:-translate-y-0.5 hover:shadow-lg`}>
            <div className="flex items-start justify-between gap-3">
              <p className="text-4xl font-extrabold leading-none text-[#1b3440]">
                {loading && counts?.[key] === undefined ? "—" : counts?.[key] ?? "—"}
              </p>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#e3eff5] text-[#2d5a6f]">
                <Icon size={20} aria-hidden="true" />
              </span>
            </div>
            <h3 className="mt-3 text-sm font-semibold text-[#4f6977]">{label}</h3>
          </Link>
        ))}
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[
          { label: "Manage Pages", path: "/pages", icon: Files },
          { label: "Services", path: "/services", icon: Wrench },
          { label: "Projects", path: "/projects", icon: FolderKanban },
          { label: "Team", path: "/team", icon: Users },
          { label: "Images", path: "/public-images", icon: Image },
          { label: "Messages", path: "/inbox", icon: Inbox },
        ].map(({ label, path, icon: Icon }) => (
          <Link key={path} to={path} className={`${cardCls} flex items-center gap-3 p-4 transition hover:-translate-y-0.5 hover:shadow-lg`}>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#2d5a6f] text-white">
              <Icon size={18} aria-hidden="true" />
            </span>
            <span className="flex-1 text-base font-bold text-[#1b3440]">{label}</span>
            <ChevronRight size={18} className="text-[#81939c]" aria-hidden="true" />
          </Link>
        ))}
      </section>
    </div>
  );
}
