"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import Spinner from "@/components/Spinner";
import {
  clearSavingsUnlockToken,
  readSavingsUnlockToken,
  SAVINGS_UNLOCK_STORAGE_KEY,
  writeSavingsUnlockToken,
} from "@/lib/savings-unlock-client";

const input =
  "w-full rounded-lg border border-line bg-plum px-3 py-2 text-sm text-silk outline-none placeholder:text-muted focus:border-flare focus:ring-2 focus:ring-flare/30";

type Props = {
  children: React.ReactNode;
};

export default function SavingsPasswordGate({ children }: Props) {
  const { user } = useAuth();
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setToken(readSavingsUnlockToken());
    setReady(true);

    return () => {
      clearSavingsUnlockToken();
    };
  }, []);

  useEffect(() => {
    function onStorage(ev: StorageEvent) {
      if (ev.key === SAVINGS_UNLOCK_STORAGE_KEY && !ev.newValue) {
        setToken(null);
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/savings-unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Invalid password");
      writeSavingsUnlockToken(data.token);
      setToken(data.token);
      setPassword("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invalid password");
    } finally {
      setSubmitting(false);
    }
  }

  if (!ready) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (!token) {
    return (
      <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="savings-auth-title"
          className="relative w-full max-w-sm rounded-2xl border border-line bg-card p-6 shadow-xl"
        >
          <button
            type="button"
            aria-label="Go to home page"
            onClick={() => router.push("/")}
            className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-lg text-silk hover:bg-card-2"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </button>
          <h2 id="savings-auth-title" className="pr-8 text-lg font-semibold text-silk">
            Unlock savings
          </h2>
          <p className="mt-1 text-sm text-muted">
            Enter your password to view savings{user ? ` (${user.userName})` : ""}. You will be asked again when you
            leave this page or close the tab.
          </p>

          <form onSubmit={submit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="savings-password"
                className="mb-1 block text-sm font-medium text-silk"
              >
                Password
              </label>
              <input
                id="savings-password"
                type="password"
                className={input}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                autoFocus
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
              disabled={submitting}
              className="cta w-full px-4 py-2.5 text-sm disabled:opacity-50"
            >
              {submitting ? "Checking…" : "Continue"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
