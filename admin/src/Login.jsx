import { useState } from "react";
import { Lock } from "lucide-react";
import { authErrorMessage, useAuth } from "./auth";
import { btnPrimary, cardCls, muted } from "./ui";

const inputCls =
  "w-full px-3 py-2.5 border border-[#d9e5ec] rounded-xl text-sm bg-[#f4f8fa] text-[#1b3440] focus:outline-none focus:ring-2 focus:ring-[#2d5a6f]/30 focus:border-[#2d5a6f] focus:bg-white";

export default function Login() {
  const { login, resetPassword, denied } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError("");
    setInfo("");
    setBusy(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      setError(authErrorMessage(err));
      setBusy(false);
    }
  };

  const forgot = async () => {
    setError("");
    setInfo("");
    if (!email.trim()) return setError("Pehle upar apna email likhein.");
    try {
      await resetPassword(email.trim());
    } catch {
      // Same message either way, so the form cannot be used to find out which emails are registered.
    }
    setInfo("Agar ye email registered hai to password reset ka link bhej diya gaya hai.");
  };

  return (
    <main className="min-h-dvh grid place-items-center p-4">
      <form onSubmit={submit} className={`${cardCls} w-full max-w-sm p-6 flex flex-col gap-4`} noValidate>
        <div className="flex flex-col items-center text-center gap-2">
          <span className="w-12 h-12 rounded-2xl bg-[#e3eff5] text-[#2d5a6f] grid place-items-center">
            <Lock size={22} aria-hidden="true" />
          </span>
          <h1 className="text-xl font-extrabold tracking-tight">STC Admin Login</h1>
          <p className={`text-sm ${muted}`}>Sirf authorized admin andar ja sakta hai.</p>
        </div>

        {denied && (
          <p role="alert" className="text-sm text-red-800 bg-red-50 border border-red-200 rounded-xl p-3">
            Is account ko admin access nahi hai.
          </p>
        )}

        <div>
          <label htmlFor="login-email" className="block font-semibold mb-1.5 text-xs">
            Email
          </label>
          <input id="login-email" type="email" autoComplete="username" required className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label htmlFor="login-password" className="block font-semibold mb-1.5 text-xs">
            Password
          </label>
          <input id="login-password" type="password" autoComplete="current-password" required className={inputCls} value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-800">
            {error}
          </p>
        )}
        {info && (
          <p role="status" className="text-sm text-emerald-800">
            {info}
          </p>
        )}

        <button type="submit" disabled={busy || !email || !password} className={btnPrimary}>
          {busy ? "Login ho raha hai…" : "Login"}
        </button>
        <button type="button" onClick={forgot} className="text-xs font-semibold text-[#2d5a6f] underline self-center cursor-pointer">
          Password bhool gaye?
        </button>
      </form>
    </main>
  );
}
