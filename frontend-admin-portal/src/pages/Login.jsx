import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import { Glasses, Lock, User, ArrowRight, Sparkles } from "lucide-react";
import { loginUser, clearAuthError } from "../features/authSlice";

export default function Login() {
  const dispatch = useDispatch();
  const { isAuthenticated, loading, error } = useSelector((state) => state.auth);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  if (isAuthenticated) {
    return <Navigate to="/pos" replace />;
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(loginUser({ username, password }));
  };

  const fillDemo = (u, p) => {
    dispatch(clearAuthError());
    setUsername(u);
    setPassword(p);
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 p-4">
      {/* Ambient glows */}
      <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 -bottom-32 h-96 w-96 rounded-full bg-emerald-500/15 blur-3xl" />

      <div className="relative z-10 w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-2xl backdrop-blur-xl">
        <div className="mb-8 flex items-center gap-3">
          <img
            src="/assets/logo.jpg"
            alt="Concept Eye Wear"
            className="h-14 w-14 rounded-2xl border border-cyan-500/40 object-cover shadow-lg shadow-cyan-500/20"
          />
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-white">
              CONCEPT EYE WEAR
            </h1>
            <p className="text-xs text-cyan-400">
              Admin Portal &amp; Optician POS
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-400">
              Username or Email
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="h-12 w-full rounded-xl border border-slate-700 bg-slate-950 pr-4 pl-10 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-400">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="h-12 w-full rounded-xl border border-slate-700 bg-slate-950 pr-4 pl-10 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 transition hover:bg-indigo-500 disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In to Terminal"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {/* Quick-Fill Demo Credentials */}
        <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
          <p className="mb-2.5 flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            Quick Demo Access
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => fillDemo("admin", "admin123")}
              className="rounded-xl border border-slate-800 bg-slate-900 py-2 text-xs font-semibold text-indigo-300 hover:border-indigo-500"
            >
              Super Admin
            </button>
            <button
              type="button"
              onClick={() => fillDemo("manager", "manager123")}
              className="rounded-xl border border-slate-800 bg-slate-900 py-2 text-xs font-semibold text-emerald-300 hover:border-emerald-500"
            >
              Manager
            </button>
            <button
              type="button"
              onClick={() => fillDemo("cashier", "cashier123")}
              className="rounded-xl border border-slate-800 bg-slate-900 py-2 text-xs font-semibold text-amber-300 hover:border-amber-500"
            >
              Cashier
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
