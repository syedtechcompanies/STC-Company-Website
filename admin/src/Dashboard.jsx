import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { collection, getDocs, limit, orderBy, query, where } from "firebase/firestore";
import { ArrowUpRight, Clock, FolderKanban, House, Info, Inbox, Mail, Pencil, Plus, Trash2, Users, Wrench } from "lucide-react";
import { db } from "./firebase";
import { PAGE_NAV } from "./nav";
import { ErrorCard, cardCls, muted } from "./ui";
import { friendlyError } from "./lib/utils";

const COL_ICON = {
  homeSections: House,
  aboutSections: Info,
  contact: Mail,
  team: Users,
  projects: FolderKanban,
  serviceCategories: Wrench,
  services: Wrench,
  messages: Inbox,
};
const COL_LABEL = {
  homeSections: "Home page",
  aboutSections: "About page",
  contact: "Contact page",
  team: "Team member",
  projects: "Project",
  serviceCategories: "Service category",
  services: "Service",
};
const ACTION = {
  created: { text: "Naya", Icon: Plus, cls: "text-emerald-800 bg-emerald-100" },
  updated: { text: "Update", Icon: Pencil, cls: "text-[#2d5a6f] bg-[#e3eff5]" },
  deleted: { text: "Delete", Icon: Trash2, cls: "text-red-800 bg-red-100" },
};

function todayStart() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

// Reads only today's rows of the "activity" log (written by every admin save/delete), not whole collections.
export default function Dashboard() {
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [unread, setUnread] = useState(null);

  const load = useCallback(async () => {
    if (!db) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const snap = await getDocs(
        query(collection(db, "activity"), where("at", ">=", todayStart()), orderBy("at", "desc"), limit(50)),
      );
      setUpdates(snap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((r) => typeof r.at?.toDate === "function"));
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setLoading(false);
    }
    // Inbox badge is a nice-to-have: a failure here must not break the dashboard.
    try {
      const snap = await getDocs(query(collection(db, "messages"), where("read", "==", false), limit(100)));
      setUnread(snap.size);
    } catch {
      setUnread(null);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="flex flex-col gap-5">
      <nav aria-label="Admin pages" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {PAGE_NAV.map(({ label, path, icon: Icon }) => (
          <Link
            key={path}
            to={path}
            className={`${cardCls} flex items-center justify-between gap-3 p-4 hover:-translate-y-0.5 hover:border-[#9bbbc8] hover:shadow-md transition-all motion-reduce:transition-none motion-reduce:hover:translate-y-0`}
          >
            <span className="flex items-center gap-3 min-w-0">
              <span className="w-10 h-10 rounded-xl bg-[#e3eff5] text-[#2d5a6f] grid place-items-center shrink-0">
                <Icon size={19} aria-hidden="true" />
              </span>
              <span className="font-semibold text-sm truncate">{label}</span>
              {path === "/inbox" && unread > 0 && (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#2d5a6f] text-white">{unread}</span>
              )}
            </span>
            <ArrowUpRight size={16} className={`${muted} shrink-0`} aria-hidden="true" />
          </Link>
        ))}
      </nav>

      {error ? (
        <ErrorCard message={error} onRetry={load} title="Aaj ke updates load nahi hue" />
      ) : (
        <section className={`${cardCls} p-5`} aria-labelledby="today-updates">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 id="today-updates" className="text-base font-bold">
                Aaj ke updates
              </h2>
              <p className={`text-xs ${muted} mt-0.5`}>Aaj admin se hui saves, naye items aur deletes</p>
            </div>
            <Clock size={17} className={`${muted} shrink-0`} aria-hidden="true" />
          </div>

          {loading && (
            <div className="flex flex-col gap-2.5" aria-busy="true" aria-label="Updates loading">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-14 rounded-xl bg-[#f4f8fa] animate-pulse" />
              ))}
            </div>
          )}

          {!loading && updates.length === 0 && (
            <p className={`text-sm ${muted}`}>{db ? "Aaj abhi koi update nahi hua." : "Firebase connect karne par aaj ke updates yahan dikhengi."}</p>
          )}

          {!loading && updates.length > 0 && (
            <ul className="divide-y divide-[#d9e5ec]">
              {updates.map((u) => {
                const Icon = COL_ICON[u.col] || Wrench;
                const act = ACTION[u.action] || ACTION.updated;
                const at = u.at.toDate();
                const row = (
                  <>
                    <span className="w-9 h-9 rounded-lg bg-[#e3eff5] text-[#2d5a6f] grid place-items-center shrink-0">
                      <Icon size={17} aria-hidden="true" />
                    </span>
                    <span className="flex-1 min-w-0">
                      <strong className="block text-sm truncate">{u.title || COL_LABEL[u.col] || u.col}</strong>
                      <span className={`text-xs ${muted}`}>
                        {COL_LABEL[u.col] || u.col}
                        {u.by ? ` · ${u.by}` : ""}
                      </span>
                    </span>
                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${act.cls}`}>{act.text}</span>
                    <time className={`text-xs ${muted} whitespace-nowrap`} dateTime={at.toISOString()}>
                      {at.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                    </time>
                  </>
                );
                const cls = "flex items-center gap-3 py-3 first:pt-0 last:pb-0";
                return (
                  <li key={u.id}>
                    {u.action !== "deleted" && u.to ? (
                      <Link to={u.to} className={`${cls} hover:bg-[#f8fbfc] transition-colors`}>
                        {row}
                      </Link>
                    ) : (
                      <div className={cls}>{row}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
