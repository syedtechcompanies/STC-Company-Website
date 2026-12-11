import { useCallback, useEffect, useState } from "react";
import { collection, deleteDoc, doc, getDocs, limit, orderBy, query, updateDoc } from "firebase/firestore";
import { ChevronDown, ChevronRight, Inbox, Mail, MailOpen, RefreshCw, Trash2 } from "lucide-react";
import { db } from "../firebase";
import { ConfirmDialog, ErrorCard, LoadingCard, Toast, btnDangerSmall, btnSmall, cardCls, muted, useFlash } from "../ui";
import { friendlyError } from "../lib/utils";
import { getCachedCollection, setCachedCollection } from "../lib/cache";

const when = (ts) => {
  const d = typeof ts?.toDate === "function" ? ts.toDate() : null;
  return d ? d.toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "";
};

// Contact form submissions written by the public website (see website-snippet/useCollection.js sendMessage).
export default function InboxAdmin() {
  const [rows, setRows] = useState(() => getCachedCollection("messages") || []);
  const [loading, setLoading] = useState(() => getCachedCollection("messages") === undefined);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(null);
  const [confirmItem, setConfirmItem] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, flash] = useFlash();

  const load = useCallback(async () => {
    if (!db) {
      setError("Firebase connect nahi hai; messages load nahi ho sakte.");
      setLoading(false);
      return;
    }
    const cachedRows = getCachedCollection("messages");
    if (cachedRows === undefined) setLoading(true);
    else {
      setRows(cachedRows);
      setLoading(false);
    }
    setError("");
    try {
      const snap = await getDocs(query(collection(db, "messages"), orderBy("createdAt", "desc"), limit(100)));
      const nextRows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setCachedCollection("messages", nextRows);
      setRows(nextRows);
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const setRead = async (row, read) => {
    try {
      await updateDoc(doc(db, "messages", row.id), { read });
      setRows((cur) => {
        const next = cur.map((r) => (r.id === row.id ? { ...r, read } : r));
        setCachedCollection("messages", next);
        return next;
      });
    } catch (e) {
      flash(`Error: ${friendlyError(e)}`, "error");
    }
  };

  const toggle = (row) => {
    const next = open === row.id ? null : row.id;
    setOpen(next);
    if (next && row.read !== true) setRead(row, true);
  };

  const remove = async () => {
    if (!confirmItem || busy) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, "messages", confirmItem.id));
      setRows((cur) => {
        const next = cur.filter((r) => r.id !== confirmItem.id);
        setCachedCollection("messages", next);
        return next;
      });
      setConfirmItem(null);
      flash("Message delete ho gaya ✓");
    } catch (e) {
      flash(`Error: ${friendlyError(e)}`, "error");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <LoadingCard />;
  if (error) return <ErrorCard message={error} onRetry={load} title="Messages load nahi hue" />;

  const unread = rows.filter((r) => r.read !== true).length;

  return (
    <div className="flex flex-col gap-4">
      <div className={`${cardCls} flex items-center justify-between gap-4 px-5 py-3.5 flex-wrap`}>
        <div>
          <h2 className="text-base font-bold">Inbox</h2>
          <p className={`text-xs ${muted}`}>
            Website contact form ke messages · {unread} unread · latest 100
          </p>
        </div>
        <button type="button" onClick={load} className={btnSmall}>
          <RefreshCw size={13} /> Refresh
        </button>
      </div>

      {rows.length === 0 ? (
        <div className={`${cardCls} text-center py-14 px-5`}>
          <div className="w-14 h-14 rounded-2xl bg-[#e3eff5] text-[#2d5a6f] grid place-items-center mx-auto mb-3">
            <Inbox size={28} />
          </div>
          <h3 className="text-base font-bold mb-1">Abhi koi message nahi aaya</h3>
          <p className={`text-sm ${muted}`}>Jab website ka contact form submit hoga to message yahan dikhega.</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {rows.map((row) => {
            const expanded = open === row.id;
            const isUnread = row.read !== true;
            return (
              <li key={row.id} className={cardCls}>
                <div className="flex items-center gap-3 px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggle(row)}
                    aria-expanded={expanded}
                    className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"
                  >
                    {expanded ? <ChevronDown size={16} className="shrink-0" /> : <ChevronRight size={16} className="shrink-0" />}
                    <span className="min-w-0 flex-1">
                      <span className={`block text-sm truncate ${isUnread ? "font-extrabold" : "font-semibold"}`}>
                        {isUnread && <span className="inline-block w-2 h-2 rounded-full bg-[#2d5a6f] mr-2 align-middle" aria-label="Unread" />}
                        {row.name || "(no name)"}
                      </span>
                      <span className={`block text-xs ${muted} truncate`}>{row.message}</span>
                    </span>
                    <span className={`text-xs ${muted} whitespace-nowrap hidden sm:block`}>{when(row.createdAt)}</span>
                  </button>
                  <button type="button" onClick={() => setConfirmItem(row)} className={btnDangerSmall} aria-label={`${row.name || "Message"} delete karein`} title="Delete">
                    <Trash2 size={13} />
                  </button>
                </div>

                {expanded && (
                  <div className="border-t border-[#d9e5ec] px-4 sm:px-11 py-4 flex flex-col gap-3">
                    <p className="text-sm whitespace-pre-wrap break-words">{row.message}</p>
                    <div className={`text-xs ${muted} flex flex-wrap gap-x-4 gap-y-1`}>
                      <span>{row.email}</span>
                      <span>{when(row.createdAt)}</span>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {row.email && (
                        <a className={btnSmall} href={`mailto:${encodeURIComponent(row.email).replace(/%40/g, "@")}`}>
                          <Mail size={13} /> Reply by email
                        </a>
                      )}
                      <button type="button" className={btnSmall} onClick={() => setRead(row, !(row.read === true))}>
                        <MailOpen size={13} /> {row.read === true ? "Unread karo" : "Read mark karo"}
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {confirmItem && (
        <ConfirmDialog title="Message delete karein?" busy={busy} onConfirm={remove} onCancel={() => setConfirmItem(null)}>
          <b>{confirmItem.name || "Is message"}</b> ka message hamesha ke liye delete ho jayega.
        </ConfirmDialog>
      )}
      <Toast msg={msg} />
    </div>
  );
}
