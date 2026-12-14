import { useCallback, useEffect, useState } from "react";
import { collection, doc, getCountFromServer, getDocs, getDoc, query, serverTimestamp, setDoc, where } from "firebase/firestore";
import { Download, FolderKanban, Inbox, Users, Wrench } from "lucide-react";
import { db } from "./firebase";
import { cardCls, muted } from "./ui";
import { friendlyError } from "./lib/utils";
import { getCachedCollection, setCachedCollection } from "./lib/cache";
import { LEGACY_ABOUT, LEGACY_COLLECTIONS, LEGACY_CONTACT, LEGACY_HOME, LEGACY_SERVICE_PAGE } from "./legacyContent";

const METRICS = [
  { key: "projects", label: "Projects", description: "Project records", icon: FolderKanban, tone: "blue" },
  { key: "services", label: "Services", description: "Service records", icon: Wrench, tone: "teal" },
  { key: "team", label: "Team members", description: "People in your team", icon: Users, tone: "violet" },
  { key: "unreadMessages", label: "Unread messages", description: "Contact enquiries", icon: Inbox, attention: true, tone: "amber" },
];
const CHART_METRICS = [
  { key: "projects", label: "Projects" },
  { key: "services", label: "Services" },
  { key: "team", label: "Team" },
];
const TONES = {
  blue: "bg-[#e3eff5] text-[#2d5a6f]",
  teal: "bg-[#e2f3f0] text-[#287d70]",
  violet: "bg-[#eeebfa] text-[#6b5bb4]",
  amber: "bg-amber-100 text-amber-800",
};

function fillMissing(existing, defaults) {
  if (!existing || typeof existing !== "object" || Array.isArray(existing)) return { value: defaults, changed: true };
  const value = { ...existing };
  let changed = false;
  for (const [key, fallback] of Object.entries(defaults || {})) {
    if (!(key in existing) || existing[key] === undefined) {
      value[key] = fallback;
      changed = true;
    } else if (
      fallback && typeof fallback === "object" && !Array.isArray(fallback) &&
      existing[key] && typeof existing[key] === "object" && !Array.isArray(existing[key])
    ) {
      const nested = fillMissing(existing[key], fallback);
      value[key] = nested.value;
      changed ||= nested.changed;
    }
  }
  return { value, changed };
}

export default function Dashboard() {
  const cached = getCachedCollection("dashboardOverview");
  const [counts, setCounts] = useState(cached || null);
  const [loading, setLoading] = useState(cached === undefined);
  const [error, setError] = useState("");
  const [importing, setImporting] = useState(false);
  const [importMessage, setImportMessage] = useState("");
  const chartValues = CHART_METRICS.map((metric) => Number(counts?.[metric.key]) || 0);
  const chartStep = Math.max(1, Math.ceil(Math.max(...chartValues, 1) / 4));
  const chartMax = chartStep * 4;
  const chartTop = 24;
  const chartBottom = 190;
  const chartHeight = chartBottom - chartTop;

  const load = useCallback(async () => {
    if (!db) {
      setError("Firebase connect nahi hai; overview counts load nahi ho sakte.");
      setLoading(false);
      return;
    }
    if (getCachedCollection("dashboardOverview") === undefined) setLoading(true);
    setError("");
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

  const importMissingContent = async () => {
    if (!db || importing) return;
    if (!window.confirm("Current website ka hardcoded content Firebase mein import karein? Existing records overwrite nahi honge.")) return;
    setImporting(true);
    setImportMessage("");
    try {
      let imported = 0;
      for (const [name, rows] of Object.entries(LEGACY_COLLECTIONS)) {
        const snapshot = await getDocs(collection(db, name));
        const existingIds = new Set(snapshot.docs.map((row) => row.id));
        const normalize = (value) => String(value || "").trim().toLowerCase().replace(/\s+/g, " ");
        const existingNames = new Set(snapshot.docs.map((row) => normalize(row.data()?.name)).filter(Boolean));
        const missing = rows.filter((row) => !existingIds.has(row.id) && !existingNames.has(normalize(row.name)));
        await Promise.all(missing.map(({ id, ...data }) => setDoc(doc(db, name, id), {
          ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
        })));
        imported += missing.length;
      }
      for (const [collectionName, defaults] of [["homeSections", LEGACY_HOME], ["aboutSections", LEGACY_ABOUT], ["contact", LEGACY_CONTACT], ["servicePage", LEGACY_SERVICE_PAGE]]) {
        const ref = doc(db, collectionName, "main");
        const snapshot = await getDoc(ref);
        if (!snapshot.exists()) {
          await setDoc(ref, { ...defaults, updatedAt: serverTimestamp() });
          imported += 1;
        } else {
          const missing = fillMissing(snapshot.data(), defaults);
          if (missing.changed) {
            await setDoc(ref, { ...missing.value, updatedAt: serverTimestamp() }, { merge: true });
            imported += 1;
          }
        }
      }
      setImportMessage(imported
        ? `${imported} missing records imported. Existing Firebase values were kept.`
        : "Website content is already imported. Existing Firebase values were kept.");
      await load();
    } catch (e) {
      setImportMessage(`Import nahi ho saka: ${friendlyError(e)}`);
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <section className={`${cardCls} relative overflow-hidden p-5 sm:p-6`}>
        <div aria-hidden="true" className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-[#4da3c4] to-[#68a89d]" />
        <div className="pl-1.5">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#2d5a6f]">STC Admin</p>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-[#1b3440] sm:text-2xl">Website overview</h2>
          <p className={`mt-1 text-sm ${muted}`}>A quick view of your content and messages that need attention.</p>
        </div>
      </section>

      <section className={`${cardCls} flex flex-wrap items-center justify-between gap-4 p-5`}>
        <div><h2 className="text-sm font-bold text-[#1b3440]">Move current website content to Firebase</h2><p className={`mt-1 text-xs ${muted}`}>Imports missing projects, team, services and page settings. Saved Firebase values stay unchanged.</p>{importMessage && <p role="status" className="mt-2 text-xs font-semibold text-[#2d5a6f]">{importMessage}</p>}</div>
        <button type="button" onClick={importMissingContent} disabled={importing || !db} className="inline-flex items-center gap-2 rounded-xl bg-[#2d5a6f] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#214556] disabled:opacity-60"><Download size={16}/>{importing ? "Importing…" : "Import missing content"}</button>
      </section>

      {error && <div role="status" className={`${cardCls} p-4 text-sm text-red-700`}>{error}</div>}

      <section aria-label="Website content summary" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {METRICS.map(({ key, label, description, icon: Icon, attention, tone }) => {
          const value = counts?.[key];
          const needsAttention = attention && Number(value) > 0;
          const accent = needsAttention ? "bg-amber-400" : tone === "teal" ? "bg-[#68a89d]" : tone === "violet" ? "bg-[#8b7bd2]" : "bg-[#4da3c4]";
          return (
            <article key={key} className={`${cardCls} group relative overflow-hidden p-5 transition-shadow hover:shadow-md`}>
              <div aria-hidden="true" className={`absolute inset-x-0 top-0 h-1 ${accent}`} />
              <div className="flex items-center justify-between gap-3">
                <span className={`grid h-11 w-11 place-items-center rounded-xl ${TONES[tone]}`}>
                  <Icon size={20} aria-hidden="true" />
                </span>
                {needsAttention && <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-800">Needs attention</span>}
              </div>
              <p className={`mt-4 text-3xl font-bold leading-none tracking-tight tabular-nums ${needsAttention ? "text-amber-800" : "text-[#1b3440]"}`} aria-live="polite">
                {loading && value === undefined ? "—" : value ?? "—"}
              </p>
              <h3 className="mt-2 text-sm font-bold text-[#1b3440]">{label}</h3>
              <p className={`mt-1 text-xs ${muted}`}>{attention && Number(value) === 0 ? "Inbox is clear" : description}</p>
            </article>
          );
        })}
      </section>

      <section className={`${cardCls} p-5 sm:p-6`} aria-labelledby="content-chart-title">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="content-chart-title" className="text-base font-bold text-[#1b3440]">Website content</h2>
            <p className={`mt-1 text-xs ${muted}`}>Current records across your main sections</p>
          </div>
          <span className="rounded-full bg-[#f4f8fa] px-3 py-1 text-xs font-semibold text-[#4f6977]">Content mix</span>
        </div>

        {counts ? (
          <div className="w-full overflow-hidden" role="img" aria-label={`Bar chart: ${CHART_METRICS.map((item) => `${item.label} ${counts[item.key]}`).join(", ")}`}>
            <svg viewBox="0 0 560 250" className="h-auto w-full" aria-hidden="true">
              <defs>
                <linearGradient id="dashboardBar" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#4da3c4" />
                  <stop offset="100%" stopColor="#2d5a6f" />
                </linearGradient>
              </defs>
              {[0, 1, 2, 3, 4].map((tick) => {
                const y = chartBottom - (tick / 4) * chartHeight;
                return (
                  <g key={tick}>
                    <line x1="62" y1={y} x2="540" y2={y} stroke="#e8eff3" strokeDasharray={tick === 0 ? "0" : "4 5"} />
                    <text x="48" y={y + 4} textAnchor="end" fill="#81939c" fontSize="11">{tick * chartStep}</text>
                  </g>
                );
              })}
              {CHART_METRICS.map((metric, index) => {
                const value = chartValues[index];
                const barHeight = (value / chartMax) * chartHeight;
                const x = 122 + index * 150;
                return (
                  <g key={metric.key}>
                    <rect x={x} y={chartBottom - barHeight} width="58" height={Math.max(barHeight, value ? 2 : 0)} rx="9" fill="url(#dashboardBar)" />
                    <text x={x + 29} y={Math.max(chartBottom - barHeight - 9, 15)} textAnchor="middle" fill="#1b3440" fontSize="12" fontWeight="700">{value}</text>
                    <text x={x + 29} y="222" textAnchor="middle" fill="#4f6977" fontSize="12" fontWeight="600">{metric.label}</text>
                  </g>
                );
              })}
            </svg>
          </div>
        ) : loading ? (
          <div className="h-56 animate-pulse rounded-xl bg-[#f4f8fa]" aria-label="Chart loading" />
        ) : (
          <p className={`py-10 text-center text-sm ${muted}`}>Content chart abhi available nahi.</p>
        )}
      </section>
    </div>
  );
}
