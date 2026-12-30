import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

// Shared look so every page behaves the same (cards, buttons, toast, loading/error, confirm dialog).
export const cardCls =
  "bg-white border border-[#dce8ef] rounded-[20px] shadow-[0_1px_2px_rgba(24,52,66,0.04),0_8px_24px_rgba(24,52,66,0.05)]";
export const muted = "text-[#4f6977]";
export const btnPrimary =
  "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#2d5a6f] hover:bg-[#1f4354] text-white text-sm font-bold shadow-sm transition active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#2d5a6f]/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 cursor-pointer";
export const btnGhost =
  "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-[#d9e5ec] bg-white text-sm font-bold text-[#2d5a6f] shadow-sm transition hover:bg-[#e3eff5] active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#2d5a6f]/40 disabled:opacity-50 cursor-pointer";
export const btnSmall =
  "inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full border border-[#d9e5ec] bg-white text-xs font-bold text-[#2d5a6f] shadow-sm transition hover:bg-[#e3eff5] active:scale-95 cursor-pointer";
export const btnDangerSmall =
  "inline-flex items-center justify-center gap-1 px-3 py-2 rounded-full border border-red-200 bg-white text-red-700 shadow-sm transition hover:bg-red-50 active:scale-95 cursor-pointer";
export const iconBtn =
  "p-2 rounded-full border border-[#d9e5ec] bg-white text-[#2d5a6f] shadow-sm transition hover:bg-[#e3eff5] active:scale-95 cursor-pointer inline-flex items-center justify-center";

/** Toast state. flash("text") or flash("text", "error"). */
export function useFlash() {
  const [msg, setMsg] = useState(null);
  const timer = useRef(null);
  const flash = useCallback((text, tone = "ok") => {
    setMsg({ text, tone });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(null), 4500);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  return [msg, flash];
}

export function Toast({ msg }) {
  return (
    <div role="status" aria-live="polite" className="fixed right-4 bottom-4 left-4 sm:left-auto z-40 flex justify-end pointer-events-none">
      {msg && (
        <div
          className={`pointer-events-auto max-w-md px-5 py-3 rounded-full shadow-lg font-bold text-sm text-white ${
            msg.tone === "error" ? "bg-red-700" : "bg-[#214252]"
          }`}
        >
          {msg.text}
        </div>
      )}
    </div>
  );
}

export function LoadingCard() {
  return (
    <div className={`${cardCls} p-5 flex flex-col gap-3`} aria-busy="true" aria-label="Loading">
      {[1, 2, 3].map((n) => (
        <div key={n} className="h-16 rounded-xl bg-[#f4f8fa] animate-pulse" />
      ))}
    </div>
  );
}

/** Load failures must never look like an empty list: show this instead, with a retry. */
export function ErrorCard({ message, onRetry, title = "Data load nahi hua" }) {
  return (
    <section className={`${cardCls} p-5`} role="alert">
      <h3 className="text-base font-bold">{title}</h3>
      <p className={`text-sm ${muted} mt-1 mb-4`}>{message}</p>
      <button type="button" onClick={onRetry} className={btnPrimary}>
        <RefreshCw size={15} /> Dobara koshish karein
      </button>
    </section>
  );
}

export function FullScreenMessage({ title, children }) {
  return (
    <div className="min-h-dvh grid place-items-center p-6">
      <div className={`${cardCls} max-w-md w-full p-6`}>
        <h1 className="text-lg font-bold mb-2">{title}</h1>
        <div className={`text-sm ${muted} flex flex-col gap-2`}>{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({
  title,
  children,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  hideConfirm = false,
  busy = false,
  onConfirm,
  onCancel,
}) {
  const titleId = useId();
  const boxRef = useRef(null);
  const cancelRef = useRef(null);
  const cancelFn = useRef(onCancel);
  cancelFn.current = onCancel;

  useEffect(() => {
    const previous = document.activeElement;
    cancelRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") {
        cancelFn.current();
        return;
      }
      if (e.key !== "Tab" || !boxRef.current) return;
      const items = [...boxRef.current.querySelectorAll("button:not([disabled])")];
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 grid place-items-center p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div ref={boxRef} role="alertdialog" aria-modal="true" aria-labelledby={titleId} className={`${cardCls} max-w-sm w-full p-5`}>
        <div className="flex items-center gap-3 text-red-700 mb-2">
          <AlertTriangle size={20} aria-hidden="true" />
          <h2 id={titleId} className="font-bold text-base">
            {title}
          </h2>
        </div>
        <div className={`text-sm ${muted} mb-4`}>{children}</div>
        <div className="flex justify-end gap-2">
          <button ref={cancelRef} type="button" onClick={onCancel} className={btnGhost}>
            {cancelLabel}
          </button>
          {!hideConfirm && (
            <button
              type="button"
              onClick={onConfirm}
              disabled={busy}
              className="inline-flex items-center px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
            >
              {busy ? "Please wait…" : confirmLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
