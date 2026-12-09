import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { collection, getDocs } from "firebase/firestore";
import {
  ArrowUpRight,
  Clock,
  FolderKanban,
  House,
  Info,
  Mail,
  Users,
  Wrench,
} from "lucide-react";
import { db } from "./firebase";

const PAGE_LINKS = [
  { label: "Home", to: "/home", Icon: House },
  { label: "About", to: "/about", Icon: Info },
  { label: "Projects", to: "/projects", Icon: FolderKanban },
  { label: "Services", to: "/services", Icon: Wrench },
  { label: "Team", to: "/team", Icon: Users },
  { label: "Contact", to: "/contact", Icon: Mail },
];

const ACTIVITY_SOURCES = [
  {
    collection: "homeSections",
    label: "Home page",
    title: () => "Home page content",
    to: () => "/home",
    Icon: House,
  },
  {
    collection: "aboutSections",
    label: "About page",
    title: () => "About page content",
    to: () => "/about",
    Icon: Info,
  },
  {
    collection: "contact",
    label: "Contact page",
    title: () => "Contact page content",
    to: () => "/contact",
    Icon: Mail,
  },
  {
    collection: "team",
    label: "Team member",
    title: (data) => data.name || "Untitled team member",
    to: (id) => `/team/edit/${id}`,
    Icon: Users,
  },
  {
    collection: "projects",
    label: "Project",
    title: (data) => data.name || "Untitled project",
    to: (id) => `/projects/edit/${id}`,
    Icon: FolderKanban,
  },
  {
    collection: "serviceCategories",
    label: "Service category",
    title: (data) => data.name || "Untitled category",
    to: () => "/services",
    Icon: Wrench,
  },
  {
    collection: "services",
    label: "Service",
    title: (data) => data.name || "Untitled service",
    to: () => "/services",
    Icon: Wrench,
  },
];

const cardCls =
  "bg-white border border-[#d9e5ec] rounded-2xl shadow-[0_2px_10px_rgba(24,52,66,0.05)]";

function getTodayRange() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
}

export default function Dashboard() {
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    if (!db) {
      setLoading(false);
      return () => {
        active = false;
      };
    }

    const loadUpdates = async () => {
      try {
        const { start, end } = getTodayRange();
        const results = await Promise.all(
          ACTIVITY_SOURCES.map(async (source) => {
            const snapshot = await getDocs(collection(db, source.collection));
            return snapshot.docs.flatMap((document) => {
              const data = document.data();
              const timestamp = data.updatedAt;
              if (typeof timestamp?.toDate !== "function") return [];

              const changedAt = timestamp.toDate();
              if (changedAt < start || changedAt >= end) return [];

              return [
                {
                  id: `${source.collection}-${document.id}`,
                  title: source.title(data),
                  label: source.label,
                  to: source.to(document.id),
                  Icon: source.Icon,
                  changedAt,
                },
              ];
            });
          }),
        );

        if (active) {
          setUpdates(results.flat().sort((a, b) => b.changedAt - a.changedAt));
        }
      } catch (e) {
        if (active) setError(`Updates load nahi ho paye: ${e.message}`);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadUpdates();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex flex-col gap-5">
      <nav
        aria-label="Admin pages"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3"
      >
        {PAGE_LINKS.map(({ label, to, Icon }) => (
          <Link
            key={to}
            to={to}
            className={`${cardCls} flex items-center justify-between gap-3 p-4 hover:-translate-y-0.5 hover:border-[#9bbbc8] hover:shadow-md transition-all`}
          >
            <span className="flex items-center gap-3 min-w-0">
              <span className="w-10 h-10 rounded-xl bg-[#e3eff5] text-[#2d5a6f] grid place-items-center shrink-0">
                <Icon size={19} />
              </span>
              <span className="font-semibold text-sm truncate">{label}</span>
            </span>
            <ArrowUpRight size={16} className="text-[#647d89] shrink-0" />
          </Link>
        ))}
      </nav>

      <section className={`${cardCls} p-5`}>
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold">Aaj ke updates</h2>
            <p className="text-xs text-[#647d89] mt-0.5">
              Aaj save ya update ki gayi website content
            </p>
          </div>
          <Clock size={17} className="text-[#647d89] shrink-0" />
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-700 bg-red-50 rounded-xl p-3">
            {error}
          </p>
        )}

        {loading && (
          <div className="flex flex-col gap-2.5" aria-label="Updates loading">
            {[1, 2, 3].map((item) => (
              <div key={item} className="h-14 rounded-xl bg-[#f4f8fa] animate-pulse" />
            ))}
          </div>
        )}

        {!loading && !error && updates.length === 0 && (
          <p className="text-sm text-[#647d89]">
            {db
              ? "Aaj abhi koi update nahi hua."
              : "Firebase connect karne par aaj ke updates yahan dikhengi."}
          </p>
        )}

        {!loading && updates.length > 0 && (
          <ul className="divide-y divide-[#d9e5ec]">
            {updates.map(({ id, title, label, to, Icon, changedAt }) => (
              <li key={id}>
                <Link
                  to={to}
                  className="flex items-center gap-3 py-3 first:pt-0 last:pb-0 hover:bg-[#f8fbfc] transition-colors"
                >
                  <span className="w-9 h-9 rounded-lg bg-[#e3eff5] text-[#2d5a6f] grid place-items-center shrink-0">
                    <Icon size={17} />
                  </span>
                  <span className="flex-1 min-w-0">
                    <strong className="block text-sm truncate">{title}</strong>
                    <span className="text-xs text-[#647d89]">{label}</span>
                  </span>
                  <time
                    className="text-xs text-[#647d89] whitespace-nowrap"
                    dateTime={changedAt.toISOString()}
                  >
                    {changedAt.toLocaleTimeString([], {
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </time>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
