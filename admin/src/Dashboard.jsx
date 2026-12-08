import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  FolderKanban,
  Layers,
  Plus,
  TrendingUp,
  Users,
} from "lucide-react";
import { db, missing } from "./firebase";
import { SCHEMA } from "./schema";

const ago = (t) => {
  if (!t?.toMillis) return "";
  const s = (Date.now() - t.toMillis()) / 1000;
  return s < 60 ? "abhi" : s < 3600 ? `${~~(s / 60)} min pehle` : s < 86400 ? `${~~(s / 3600)} ghante pehle` : `${~~(s / 86400)} din pehle`;
};

const statusClass = (s) => {
  const v = (s || "").toLowerCase();
  if (v === "live") return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300";
  if (v === "featured") return "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300";
  if (v === "in progress") return "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300";
  return "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300";
};

const cardCls =
  "bg-white dark:bg-[#16242f] border border-[#d9e5ec] dark:border-[#253947] rounded-2xl p-5 shadow-[0_2px_10px_rgba(24,52,66,0.05)]";

function TrendChart({ team, projects }) {
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    return {
      key: `${d.getFullYear()}-${d.getMonth()}`,
      label: d.toLocaleString("en-US", { month: "short" }),
      team: 0,
      projects: 0,
    };
  });

  const bucket = (list, field) => {
    list.forEach((item) => {
      const ts = item.createdAt || item.updatedAt;
      if (!ts?.toDate) return;
      const d = ts.toDate();
      const m = months.find((x) => x.key === `${d.getFullYear()}-${d.getMonth()}`);
      if (m) m[field] += 1;
    });
  };
  bucket(team, "team");
  bucket(projects, "projects");

  const hasData = team.length > 0 || projects.length > 0;
  const maxVal = Math.max(4, ...months.map((m) => Math.max(m.team, m.projects)));
  const W = 520;
  const H = 150;
  const padX = 22;
  const padY = 16;

  const toPoints = (key) =>
    months.map((m, i) => {
      const x = padX + (i * (W - padX * 2)) / (months.length - 1);
      const val = hasData ? m[key] : 0;
      const y = H - padY - (val / maxVal) * (H - padY * 2);
      return [x, y];
    });

  const smoothPath = (pts) =>
    pts.reduce((acc, [x, y], i, arr) => {
      if (i === 0) return `M ${x} ${y}`;
      const [px, py] = arr[i - 1];
      const cx = (px + x) / 2;
      return `${acc} C ${cx} ${py}, ${cx} ${y}, ${x} ${y}`;
    }, "");

  const pProj = toPoints("projects");
  const pTeam = toPoints("team");
  const dProj = smoothPath(pProj);
  const dTeam = smoothPath(pTeam);
  const areaProj = `${dProj} L ${pProj[pProj.length - 1][0]} ${H - padY} L ${pProj[0][0]} ${H - padY} Z`;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-4 text-xs text-[#647d89] dark:text-[#8da6b4]">
        <span className="inline-flex items-center gap-1.5">
          <i className="w-2.5 h-2.5 rounded-sm bg-[#2d5a6f] inline-block" /> Projects
        </span>
        <span className="inline-flex items-center gap-1.5">
          <i className="w-2.5 h-2.5 rounded-sm bg-[#68a89d] inline-block" /> Team
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H + 24}`} className="w-full h-auto block overflow-visible" aria-label="6-month activity">
        <defs>
          <linearGradient id="projGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4d7c8a" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#4d7c8a" stopOpacity="0.01" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((r) => {
          const y = H - padY - r * (H - padY * 2);
          return <line key={r} x1={padX} y1={y} x2={W - padX} y2={y} className="stroke-[#d9e5ec] dark:stroke-[#253947]" strokeDasharray="3 4" />;
        })}
        <path d={areaProj} fill="url(#projGrad)" />
        <path d={dProj} fill="none" stroke="#2d5a6f" strokeWidth="2.6" strokeLinecap="round" />
        <path d={dTeam} fill="none" stroke="#68a89d" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="5 4" />
        {pProj.map(([x, y], i) => (
          <circle key={`p${i}`} cx={x} cy={y} r="3.6" fill="#2d5a6f" className="stroke-white dark:stroke-[#16242f]" strokeWidth="2" />
        ))}
        {pTeam.map(([x, y], i) => (
          <circle key={`t${i}`} cx={x} cy={y} r="3.4" fill="#68a89d" className="stroke-white dark:stroke-[#16242f]" strokeWidth="2" />
        ))}
        {months.map((m, i) => {
          const x = padX + (i * (W - padX * 2)) / (months.length - 1);
          return (
            <text key={m.key} x={x} y={H + 14} textAnchor="middle" className="text-[11px] fill-[#647d89] dark:fill-[#8da6b4]">
              {m.label}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

export default function Dashboard() {
  const [team, setTeam] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const cloudMissing = missing.filter((k) => k.startsWith("VITE_CLOUDINARY"));

  useEffect(() => {
    if (!db) {
      setLoading(false);
      return;
    }
    (async () => {
      try {
        const [ts, ps] = await Promise.all([
          getDocs(query(collection(db, "team"), orderBy("order", "asc"))).catch(() => getDocs(collection(db, "team"))),
          getDocs(query(collection(db, "projects"), orderBy("order", "asc"))).catch(() => getDocs(collection(db, "projects"))),
        ]);
        setTeam(ts.docs.map((d) => ({ id: d.id, _col: "team", ...d.data() })));
        setProjects(ps.docs.map((d) => ({ id: d.id, _col: "projects", ...d.data() })));
      } catch (e) {
        setErr(e.message);
      }
      setLoading(false);
    })();
  }, []);

  const categories = projects.reduce((acc, p) => {
    const cat = (p.category || "Uncategorized").trim();
    acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {});
  const catList = Object.entries(categories).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const maxCat = Math.max(1, ...catList.map(([, c]) => c));

  const liveCount = projects.filter((p) => !p.status || p.status === "Live" || p.status === "Featured").length;
  const totalItems = team.length + projects.length;
  const teamPct = totalItems ? Math.round((team.length / totalItems) * 100) : 50;

  const recent = [...team, ...projects]
    .filter((x) => (x.updatedAt || x.createdAt)?.toMillis)
    .sort((a, b) => (b.updatedAt || b.createdAt).toMillis() - (a.updatedAt || a.createdAt).toMillis())
    .slice(0, 5);

  const kpis = [
    { label: "Team Members", value: loading ? "…" : team.length, to: "/team", box: "bg-[#dff5e9] text-[#16794c]", Icon: Users },
    { label: "Total Projects", value: loading ? "…" : projects.length, to: "/projects", box: "bg-[#dff0fa] text-[#1d6491]", Icon: FolderKanban },
    { label: "Live / Featured", value: loading ? "…" : liveCount, to: "/projects", box: "bg-[#ddf4f2] text-[#0f766e]", Icon: CheckCircle2 },
    { label: "Categories", value: loading ? "…" : catList.length, to: "/projects", box: "bg-[#fde9e2] text-[#c2410c]", Icon: Layers },
  ];

  return (
    <div className="flex flex-col gap-4.5">
      {err && (
        <div className="bg-amber-100 border border-amber-300 text-amber-900 px-4 py-3 rounded-xl text-sm">
          Firestore error: {err} — <code>firestore.rules</code> Firebase Console mein Publish karein.
        </div>
      )}
      {cloudMissing.length > 0 && (
        <div className="bg-amber-100 border border-amber-300 text-amber-900 px-4 py-3 rounded-xl text-sm">
          Image/video upload ke liye <code>.env</code> mein bharo: {cloudMissing.join(", ")}
        </div>
      )}

      <section className={cardCls}>
        <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
          <div>
            <h3 className="text-base font-bold">Over View</h3>
            <span className="text-xs text-[#647d89] dark:text-[#8da6b4]">Team & Projects live summary</span>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Link
              to="/team/new"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#d9e5ec] dark:border-[#253947] bg-white dark:bg-[#1c2d3a] text-xs font-semibold hover:bg-[#f4f8fa] dark:hover:bg-[#253947] transition-colors"
            >
              <Plus size={14} /> Add Member
            </Link>
            <Link
              to="/projects/new"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2d5a6f] hover:bg-[#1f4354] text-white text-xs font-semibold transition-colors"
            >
              <Plus size={14} /> Add Project
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {kpis.map(({ label, value, to, box, Icon }) => (
            <Link
              key={label}
              to={to}
              className="flex items-center gap-3.5 p-4 rounded-xl border border-[#d9e5ec] dark:border-[#253947] bg-[#f4f8fa] dark:bg-[#1c2d3a] hover:-translate-y-0.5 hover:shadow-md transition-all"
            >
              <div className={`w-11.5 h-11.5 rounded-xl grid place-items-center shrink-0 ${box}`}>
                <Icon size={20} strokeWidth={2} />
              </div>
              <div>
                <strong className="block text-2xl font-extrabold leading-tight">{value}</strong>
                <span className="text-xs text-[#647d89] dark:text-[#8da6b4] font-medium">{label}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-4.5 items-start">
        <div className="flex flex-col gap-4.5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4.5">
            <section className={cardCls}>
              <div className="flex items-center justify-between mb-3.5">
                <h3 className="text-base font-bold">Data Distribution</h3>
                <span className="text-xs text-[#647d89] dark:text-[#8da6b4]">Team vs Projects</span>
              </div>
              <div className="flex items-center gap-5 py-1.5">
                <div
                  className="w-28 h-28 rounded-full grid place-items-center shrink-0"
                  style={{ background: `conic-gradient(#4d7c8a 0 ${teamPct}%, #9bc4d3 ${teamPct}% 100%)` }}
                >
                  <div className="w-18 h-18 rounded-full bg-white dark:bg-[#16242f] flex flex-col items-center justify-center">
                    <strong className="text-xl leading-none">{totalItems}</strong>
                    <small className="text-[11px] text-[#647d89] dark:text-[#8da6b4]">Total</small>
                  </div>
                </div>
                <div className="flex flex-col gap-2.5 flex-1 text-xs">
                  <div className="flex items-center gap-2">
                    <i className="w-2.5 h-2.5 rounded-sm bg-[#68a89d] inline-block" />
                    <span>Team Members</span>
                    <b className="ml-auto">{team.length}</b>
                  </div>
                  <div className="flex items-center gap-2">
                    <i className="w-2.5 h-2.5 rounded-sm bg-[#2d5a6f] inline-block" />
                    <span>Projects</span>
                    <b className="ml-auto">{projects.length}</b>
                  </div>
                  <div className="flex items-center gap-2">
                    <i className="w-2.5 h-2.5 rounded-sm bg-emerald-600 inline-block" />
                    <span>Live Projects</span>
                    <b className="ml-auto">{liveCount}</b>
                  </div>
                </div>
              </div>
            </section>

            <section className={cardCls}>
              <div className="flex items-center justify-between mb-3.5">
                <h3 className="text-base font-bold">Quick Manage</h3>
                <span className="text-xs text-[#647d89] dark:text-[#8da6b4]">Direct access</span>
              </div>
              <div className="flex flex-col gap-2.5">
                <Link
                  to="/team"
                  className="flex items-center gap-3 p-3 rounded-xl border border-[#d9e5ec] dark:border-[#253947] bg-[#f4f8fa] dark:bg-[#1c2d3a] hover:border-[#2d5a6f] transition-colors"
                >
                  <div className="w-9.5 h-9.5 rounded-lg bg-[#dff5e9] text-[#16794c] grid place-items-center shrink-0">
                    <Users size={18} />
                  </div>
                  <div className="flex-1">
                    <b className="block text-sm">Team Directory</b>
                    <small className="text-xs text-[#647d89] dark:text-[#8da6b4]">{team.length} members</small>
                  </div>
                  <ArrowUpRight size={16} className="text-[#647d89]" />
                </Link>

                <Link
                  to="/projects"
                  className="flex items-center gap-3 p-3 rounded-xl border border-[#d9e5ec] dark:border-[#253947] bg-[#f4f8fa] dark:bg-[#1c2d3a] hover:border-[#2d5a6f] transition-colors"
                >
                  <div className="w-9.5 h-9.5 rounded-lg bg-[#dff0fa] text-[#1d6491] grid place-items-center shrink-0">
                    <FolderKanban size={18} />
                  </div>
                  <div className="flex-1">
                    <b className="block text-sm">Projects Portfolio</b>
                    <small className="text-xs text-[#647d89] dark:text-[#8da6b4]">{projects.length} projects</small>
                  </div>
                  <ArrowUpRight size={16} className="text-[#647d89]" />
                </Link>
              </div>
            </section>
          </div>

          <section className={cardCls}>
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-2 text-[#2d5a6f] dark:text-[#4da3c4]">
                <TrendingUp size={17} />
                <h3 className="text-base font-bold text-[#1b3440] dark:text-[#e8f1f5]">Activity Trend</h3>
              </div>
              <span className="text-xs text-[#647d89] dark:text-[#8da6b4]">Last 6 months</span>
            </div>
            <TrendChart team={team} projects={projects} />
          </section>
        </div>

        <div className="flex flex-col gap-4.5">
          <section className={cardCls}>
            <div className="flex items-center justify-between mb-3.5">
              <h3 className="text-base font-bold">Projects by Category</h3>
              <span className="text-xs text-[#647d89] dark:text-[#8da6b4]">{catList.length} categories</span>
            </div>
            {catList.length === 0 ? (
              <p className="text-xs text-[#647d89] dark:text-[#8da6b4]">
                Projects add karne par categories yahan bar chart mein dikhengi.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {catList.map(([cat, count]) => (
                  <div key={cat}>
                    <div className="flex justify-between text-xs mb-1">
                      <span>{cat}</span>
                      <b>{count}</b>
                    </div>
                    <div className="h-2.5 bg-[#f4f8fa] dark:bg-[#1c2d3a] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#4d7c8a] to-[#2d5a6f] rounded-full"
                        style={{ width: `${Math.round((count / maxCat) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className={cardCls}>
            <div className="flex items-center justify-between mb-3.5">
              <h3 className="text-base font-bold">Recent Updates</h3>
              <Clock size={16} className="text-[#647d89]" />
            </div>
            {loading && (
              <div className="flex flex-col gap-2.5">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-10 rounded-lg bg-[#f4f8fa] dark:bg-[#1c2d3a] animate-pulse" />
                ))}
              </div>
            )}
            {!loading && recent.length === 0 && (
              <p className="text-xs text-[#647d89] dark:text-[#8da6b4]">
                Abhi koi recent activity nahi. Upar se naya member ya project add karein.
              </p>
            )}
            <div className="flex flex-col divide-y divide-[#d9e5ec] dark:divide-[#253947]">
              {recent.map((r) => {
                const Icon = r._col === "team" ? Users : FolderKanban;
                const title = r[SCHEMA[r._col].title] || "(untitled)";
                return (
                  <Link key={r._col + r.id} to={`/${r._col}/edit/${r.id}`} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                    <div className="w-8.5 h-8.5 rounded-lg bg-[#e3eff5] dark:bg-[#1d3545] text-[#2d5a6f] dark:text-[#4da3c4] grid place-items-center shrink-0">
                      <Icon size={16} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <b className="block text-sm truncate">{title}</b>
                      <small className="text-xs text-[#647d89] dark:text-[#8da6b4]">
                        {SCHEMA[r._col].label} · {ago(r.updatedAt || r.createdAt)}
                      </small>
                    </div>
                    <ArrowUpRight size={15} className="text-[#647d89]" />
                  </Link>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4.5">
        <section className={cardCls}>
          <div className="flex items-center justify-between mb-3.5">
            <h3 className="text-base font-bold">Team Spotlight</h3>
            <Link to="/team" className="inline-flex items-center gap-1 text-xs font-semibold text-[#2d5a6f] dark:text-[#4da3c4] hover:underline">
              View all <ArrowUpRight size={14} />
            </Link>
          </div>
          {team.length === 0 ? (
            <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#f4f8fa] dark:bg-[#1c2d3a] border border-dashed border-[#d9e5ec] dark:border-[#253947]">
              <p className="text-xs text-[#647d89] dark:text-[#8da6b4]">Abhi koi team member add nahi hai.</p>
              <Link
                to="/team/new"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#d9e5ec] dark:border-[#253947] bg-white dark:bg-[#16242f] text-xs font-semibold"
              >
                <Plus size={14} /> Add Member
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {team.slice(0, 4).map((m) => (
                <Link
                  key={m.id}
                  to={`/team/edit/${m.id}`}
                  className="flex items-center gap-3 p-2.5 rounded-xl bg-[#f4f8fa] dark:bg-[#1c2d3a] border border-[#d9e5ec] dark:border-[#253947] hover:border-[#2d5a6f] transition-colors"
                >
                  {m.image ? (
                    <img src={m.image} alt="" className="w-10.5 h-10.5 rounded-xl object-cover shrink-0" />
                  ) : (
                    <div className="w-10.5 h-10.5 rounded-xl bg-[#e3eff5] dark:bg-[#1d3545] text-[#2d5a6f] dark:text-[#4da3c4] grid place-items-center shrink-0">
                      <Users size={16} />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <b className="block text-sm truncate">{m.name || "(no name)"}</b>
                    <small className="text-xs text-[#647d89] dark:text-[#8da6b4]">{m.role || "Team Member"}</small>
                  </div>
                  {m.department && (
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#e3eff5] dark:bg-[#1d3545] text-[#2d5a6f] dark:text-[#4da3c4]">
                      {m.department}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className={cardCls}>
          <div className="flex items-center justify-between mb-3.5">
            <h3 className="text-base font-bold">Latest Projects</h3>
            <Link to="/projects" className="inline-flex items-center gap-1 text-xs font-semibold text-[#2d5a6f] dark:text-[#4da3c4] hover:underline">
              View all <ArrowUpRight size={14} />
            </Link>
          </div>
          {projects.length === 0 ? (
            <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#f4f8fa] dark:bg-[#1c2d3a] border border-dashed border-[#d9e5ec] dark:border-[#253947]">
              <p className="text-xs text-[#647d89] dark:text-[#8da6b4]">Abhi koi project add nahi hai.</p>
              <Link
                to="/projects/new"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2d5a6f] text-white text-xs font-semibold"
              >
                <Plus size={14} /> Add Project
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {projects.slice(0, 4).map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-3 p-2.5 rounded-xl bg-[#f4f8fa] dark:bg-[#1c2d3a] border border-[#d9e5ec] dark:border-[#253947]"
                >
                  {p.thumbnailImage ? (
                    <img src={p.thumbnailImage} alt="" className="w-10.5 h-10.5 rounded-xl object-cover shrink-0" />
                  ) : (
                    <div className="w-10.5 h-10.5 rounded-xl bg-[#e3eff5] dark:bg-[#1d3545] text-[#2d5a6f] dark:text-[#4da3c4] grid place-items-center shrink-0">
                      <FolderKanban size={16} />
                    </div>
                  )}
                  <Link to={`/projects/edit/${p.id}`} className="flex-1 min-w-0 hover:underline">
                    <b className="block text-sm truncate">{p.name || "(untitled)"}</b>
                    <small className="text-xs text-[#647d89] dark:text-[#8da6b4]">{p.category || "General"}</small>
                  </Link>
                  {p.status && (
                    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${statusClass(p.status)}`}>
                      {p.status}
                    </span>
                  )}
                  {p.link && (
                    <a
                      href={p.link}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 rounded-lg border border-[#d9e5ec] dark:border-[#253947] bg-white dark:bg-[#16242f]"
                      title="Open live site"
                    >
                      <ExternalLink size={13} />
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
