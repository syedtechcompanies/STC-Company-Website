import { useEffect } from "react";

// Tiny module-level guard: one admin form is open at a time, so a plain variable is enough.
// BrowserRouter has no useBlocker, so in-app links call confirmLeave() themselves.
let dirty = false;
let uploads = 0;

export const confirmLeave = () =>
  !dirty || window.confirm("Aap ke changes save nahi hue. Phir bhi chhodna hai?");

export const uploadStarted = () => {
  uploads += 1;
};
export const uploadEnded = () => {
  uploads = Math.max(0, uploads - 1);
};
export const isUploading = () => uploads > 0;

/** Warn on tab close/reload and let confirmLeave() know about unsaved edits. */
export function useDirtyGuard(isDirty) {
  useEffect(() => {
    dirty = isDirty;
    if (!isDirty) return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      dirty = false;
    };
  }, [isDirty]);
}
