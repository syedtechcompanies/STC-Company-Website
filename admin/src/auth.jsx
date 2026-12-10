import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth } from "./firebase";

// Optional UX allowlist. The real protection is firestore.rules; this only gives a clear
// "no access" screen to someone who registered but is not an admin.
const ALLOWED = String(import.meta.env.VITE_ADMIN_EMAILS || "")
  .split(",")
  .map((s) => s.trim().toLowerCase())
  .filter(Boolean);

const AuthContext = createContext({ user: null, ready: true, enabled: false, denied: false });
export const useAuth = () => useContext(AuthContext);

export function authErrorMessage(err) {
  switch (err?.code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
    case "auth/invalid-email":
      return "Email ya password ghalat hai.";
    case "auth/too-many-requests":
      return "Bohat zyada koshishen ho gayin. Thori der baad dobara try karein.";
    case "auth/network-request-failed":
      return "Internet connection check karein.";
    case "auth/user-disabled":
      return "Ye account disable hai.";
    default:
      return "Login nahi ho saka. Dobara koshish karein.";
  }
}

export function AuthProvider({ children }) {
  const [state, setState] = useState({ user: null, ready: !auth, denied: false });

  useEffect(() => {
    if (!auth) return undefined;
    return onAuthStateChanged(auth, (user) => {
      if (user && ALLOWED.length && !ALLOWED.includes((user.email || "").toLowerCase())) {
        setState({ user: null, ready: true, denied: true });
        signOut(auth).catch(() => {});
        return;
      }
      setState((prev) => ({ user, ready: true, denied: user ? false : prev.denied }));
    });
  }, []);

  const login = useCallback((email, password) => {
    setState((prev) => ({ ...prev, denied: false }));
    return signInWithEmailAndPassword(auth, email, password);
  }, []);
  const logout = useCallback(() => (auth ? signOut(auth) : Promise.resolve()), []);
  const resetPassword = useCallback((email) => sendPasswordResetEmail(auth, email), []);

  const value = useMemo(
    () => ({ ...state, enabled: !!auth, login, logout, resetPassword }),
    [state, login, logout, resetPassword],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
