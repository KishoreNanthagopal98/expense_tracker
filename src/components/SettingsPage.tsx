"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Spinner from "@/components/Spinner";
import { AppUser } from "@/lib/types";

const input =
  "w-full rounded-lg border border-line bg-plum px-3 py-2 text-sm text-silk outline-none placeholder:text-muted focus:border-flare focus:ring-2 focus:ring-flare/30";

export default function SettingsPage() {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/users", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setUsers(data.users ?? []);
    } catch (e) {
      setUsers([]);
      setError(e instanceof Error ? e.message : "Failed to load users");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setName("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to add user");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    setConfirmDelete(null);
    setDeletingId(id);
    setError(null);
    try {
      const res = await fetch(`/api/users?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete user");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6">
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Settings</h1>
        <p className="text-sm text-muted">Manage users who can be assigned to expenses</p>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-rose-400/40 bg-rose-950/40 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      <form onSubmit={submit} className="mb-8 space-y-3 rounded-xl border border-line bg-card p-5">
        <h2 className="font-medium">Add user</h2>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-silk/80">Name</span>
          <input
            className={input}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Kishore"
            required
          />
        </label>
        <button
          disabled={saving}
          className="cta px-4 py-2 text-sm disabled:opacity-50"
        >
          {saving ? "Adding…" : "Add user"}
        </button>
      </form>

      <section className="rounded-xl border border-line bg-card">
        <div className="border-b border-line p-4">
          <h2 className="font-medium">Users</h2>
        </div>
        {loading ? (
          <Spinner label="Loading users…" />
        ) : users.length === 0 ? (
          <p className="p-6 text-sm text-muted">No users yet. Add one above.</p>
        ) : (
          <ul className="divide-y divide-line">
            {users.map((user) => (
              <li key={user.id} className="flex items-center justify-between gap-4 px-4 py-3">
                <span className="font-medium">{user.name}</span>
                {confirmDelete === user.id ? (
                  <span className="inline-flex gap-2">
                    <button
                      onClick={() => remove(user.id)}
                      disabled={deletingId === user.id}
                      className="text-xs font-medium text-rose-300 disabled:opacity-50"
                    >
                      {deletingId === user.id ? "Deleting…" : "Confirm"}
                    </button>
                    <button onClick={() => setConfirmDelete(null)} className="text-xs text-muted">
                      Cancel
                    </button>
                  </span>
                ) : (
                  <button
                    onClick={() => setConfirmDelete(user.id)}
                    className="text-xs text-muted hover:text-rose-300"
                  >
                    Delete
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
