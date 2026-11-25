"use client";

import { FormEvent, useEffect, useState } from "react";
import { AppUser } from "@/lib/types";
import type { SessionUser } from "@/lib/auth-client";

const input =
  "w-full rounded-lg border border-line bg-plum px-3 py-2 text-sm text-silk outline-none placeholder:text-muted focus:border-flare focus:ring-2 focus:ring-flare/30";

type Props = {
  onAuthenticated: (user: SessionUser) => void;
};

export default function AuthModal({ onAuthenticated }: Props) {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoadingUsers(true);
      try {
        const res = await fetch("/api/users", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to load users");
        if (!cancelled) {
          const list: AppUser[] = data.users ?? [];
          setUsers(list);
          if (list.length === 1) setUserId(list[0].id);
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load users");
      } finally {
        if (!cancelled) setLoadingUsers(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Login failed");
      onAuthenticated(data.user);
      setPassword("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        className="w-full max-w-sm rounded-2xl border border-line bg-card p-6 shadow-xl"
      >
        <h2 id="auth-title" className="text-lg font-semibold text-silk">
          Sign in
        </h2>
        <p className="mt-1 text-sm text-muted">
          Choose your name and enter your password to continue.
        </p>

        <form onSubmit={submit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="auth-user" className="mb-1 block text-sm font-medium text-silk">
              User
            </label>
            <select
              id="auth-user"
              className={input}
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              required
              disabled={loadingUsers || submitting}
            >
              <option value="">{loadingUsers ? "Loading…" : "Select user"}</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="auth-password" className="mb-1 block text-sm font-medium text-silk">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              className={input}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              disabled={submitting}
            />
          </div>

          {error && (
            <p className="rounded-lg bg-rose-950/50 px-3 py-2 text-sm text-rose-200">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || loadingUsers || !userId}
            className="cta w-full px-4 py-2.5 text-sm disabled:opacity-50"
          >
            {submitting ? "Signing in…" : "Continue"}
          </button>
        </form>
      </div>
    </div>
  );
}
