"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import DatePicker from "@/components/DatePicker";
import { AppUser, CATEGORIES, Expense, ExpenseInput, isCredit, PAYMENT_METHODS } from "@/lib/types";

const CURRENCY = process.env.NEXT_PUBLIC_CURRENCY || "INR";
const money = new Intl.NumberFormat(undefined, { style: "currency", currency: CURRENCY, maximumFractionDigits: 2 });

function defaultDate() {
  return new Date().toISOString().slice(0, 10);
}

function blankForm(userId = ""): ExpenseInput {
  return {
    date: defaultDate(),
    description: "",
    category: CATEGORIES[0],
    amount: 0,
    type: "Expense",
    paymentMethod: PAYMENT_METHODS[0],
    notes: "",
    userId,
  };
}

const input =
  "w-full rounded-lg border border-line bg-plum px-3 py-2 text-sm text-silk outline-none placeholder:text-muted focus:border-flare focus:ring-2 focus:ring-flare/30";

function sinceLastSalary(all: Expense[]) {
  const lastSalary = [...all]
    .filter((e) => e.type === "Income" && e.category === "Salary")
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))[0];
  if (!lastSalary) return { lastSalary: null as Expense | null, entries: all };
  const entries = all.filter((e) => e.date >= lastSalary.date);
  return { lastSalary, entries };
}

export default function ExpenseApp() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [setupNeeded, setSetupNeeded] = useState(false);
  const [form, setForm] = useState<ExpenseInput>(() => blankForm());
  const [amountText, setAmountText] = useState("");
  const [users, setUsers] = useState<AppUser[]>([]);
  const typeTrackRef = useRef<HTMLDivElement>(null);
  const [typeIndicator, setTypeIndicator] = useState({ top: 0, left: 0, width: 0, height: 0, ready: false });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [expRes, usersRes] = await Promise.all([
        fetch(`/api/expenses`, { cache: "no-store" }),
        fetch(`/api/users`, { cache: "no-store" }),
      ]);
      const expData = await expRes.json();
      const usersData = await usersRes.json();
      if (!expRes.ok) {
        setSetupNeeded(Boolean(expData.setup));
        throw new Error(expData.error);
      }
      if (!usersRes.ok) throw new Error(usersData.error ?? "Failed to load users");
      setSetupNeeded(false);
      setExpenses(expData.expenses);
      setUsers(usersData.users ?? []);
    } catch (e) {
      setExpenses([]);
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useLayoutEffect(() => {
    const track = typeTrackRef.current;
    if (!track) return;
    function place() {
      const current = typeTrackRef.current;
      const active = current?.querySelector<HTMLButtonElement>("[data-active='true']");
      if (!current || !active) return;
      const trackRect = current.getBoundingClientRect();
      const rect = active.getBoundingClientRect();
      setTypeIndicator({
        top: rect.top - trackRect.top,
        left: rect.left - trackRect.left,
        width: rect.width,
        height: rect.height,
        ready: true,
      });
    }
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [form.type]);

  useEffect(() => {
    if (users.length > 0 && !form.userId) {
      setForm((f) => ({ ...f, userId: users[0].id }));
    }
  }, [users, form.userId]);

  function resetForm() {
    setForm(blankForm(users[0]?.id ?? ""));
    setAmountText("");
  }

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = { ...form, amount: Number(amountText) };
      const res = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      resetForm();
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  const { lastSalary, entries: periodExpenses } = useMemo(() => sinceLastSalary(expenses), [expenses]);

  const totals = useMemo(() => {
    let income = 0;
    let spent = 0;
    const byCategory = new Map<string, number>();
    for (const e of periodExpenses) {
      if (isCredit(e.type)) income += e.amount;
      else {
        spent += e.amount;
        byCategory.set(e.category, (byCategory.get(e.category) ?? 0) + e.amount);
      }
    }
    const categories = [...byCategory.entries()].sort((a, b) => b[1] - a[1]);
    return { income, spent, balance: income - spent, categories };
  }, [periodExpenses]);

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6 text-center">
        <div>
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Add Expense / Income</h1>
          <p className="text-sm text-muted">
            {lastSalary
              ? `Totals since last salary · ${lastSalary.date} · ${lastSalary.description}`
              : "Totals for every entry (no salary recorded yet)"}
          </p>
        </div>
        <button onClick={load} className="mt-3 rounded-lg border border-line px-3 py-2 text-sm text-silk hover:bg-card-2" title="Reload">
          ↻ Reload
        </button>
      </div>

      {setupNeeded && <SetupNotice message={error} />}
      {error && !setupNeeded && (
        <div className="mb-6 rounded-lg border border-rose-400/40 bg-rose-950/40 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      <form onSubmit={submit} className="mb-8 space-y-3 rounded-xl border border-line bg-card p-5">
            <h2 className="text-center font-medium">Add Expense / Income</h2>
            <div ref={typeTrackRef} className="relative grid grid-cols-1 gap-1 rounded-lg bg-card-2 p-1 sm:grid-cols-3">
              <span
                aria-hidden
                className={`pointer-events-none absolute rounded-md bg-flare shadow-sm transition-all duration-300 ease-out ${typeIndicator.ready ? "opacity-100" : "opacity-0"}`}
                style={{
                  top: typeIndicator.top,
                  left: typeIndicator.left,
                  width: typeIndicator.width,
                  height: typeIndicator.height,
                }}
              />
              {(
                [
                  ["Expense", "Expense"],
                  ["Income", "Salary"],
                  ["Additional Income", "Additional"],
                ] as const
              ).map(([type, label]) => (
                <button
                  type="button"
                  key={type}
                  data-active={form.type === type}
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      type,
                      category:
                        type === "Income"
                          ? "Salary"
                          : f.category === "Salary"
                            ? CATEGORIES[0]
                            : f.category,
                    }))
                  }
                  className={`relative z-10 rounded-md px-1 py-1.5 text-xs transition-colors duration-300 sm:text-sm ${form.type === type ? "font-medium text-plum" : "text-muted"}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <Field label="Description">
              <input className={input} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="e.g. Swiggy dinner" required />
            </Field>
            <Field label="User">
              {users.length === 0 ? (
                <p className="text-sm text-flare">
                  No users yet.{" "}
                  <Link href="/settings" className="underline">
                    Add users in Settings
                  </Link>
                </p>
              ) : (
                <select className={input} value={form.userId} onChange={(e) => setForm({ ...form, userId: e.target.value })} required>
                  <option value="" disabled>
                    Select user
                  </option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label={`Amount (${CURRENCY})`}>
                <input className={input} type="number" inputMode="decimal" step="0.01" min="0.01" value={amountText} onChange={(e) => setAmountText(e.target.value)} required />
              </Field>
              <Field label="Date">
                <DatePicker value={form.date} onChange={(date) => setForm({ ...form, date })} required />
              </Field>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Category">
                <select
                  className={input}
                  value={form.type === "Income" ? "Salary" : form.category}
                  disabled={form.type === "Income"}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {[...new Set([...CATEGORIES, form.type === "Income" ? "Salary" : form.category])].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </Field>
              <Field label="Paid via">
                <select className={input} value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}>
                  {[...new Set([...PAYMENT_METHODS, form.paymentMethod])].filter(Boolean).map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Notes (optional)">
              <textarea className={input} rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </Field>
            <div className="flex gap-2 pt-1">
              <button disabled={saving || setupNeeded || users.length === 0} className="cta flex-1 px-4 py-2 text-sm disabled:opacity-50">
                {saving ? "Saving…" : form.type === "Expense" ? "Add expense" : "Add income"}
              </button>
            </div>
          </form>

      <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat label="Income" value={loading ? 0 : totals.income} tone="text-flare" />
        <Stat label="Expenses" value={loading ? 0 : totals.spent} tone="text-rose-300" />
        <Stat label="Balance" value={loading ? 0 : totals.balance} tone={!loading && totals.balance < 0 ? "text-rose-300" : "text-silk"} />
      </section>

          <section className="rounded-xl border border-line bg-card p-5">
            <h2 className="mb-4 font-medium">Spending by category</h2>
            {totals.categories.length === 0 ? (
              <p className="text-sm text-muted">No expenses yet.</p>
            ) : (
              <ul className="space-y-3">
                {totals.categories.map(([cat, amt]) => (
                  <li key={cat}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span>{cat}</span>
                      <span className="tabular-nums text-silk/80">
                        {money.format(amt)} · {Math.round((amt / totals.spent) * 100)}%
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-card-2">
                      <div className="h-full rounded-full bg-flare" style={{ width: `${(amt / totals.categories[0][1]) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className="rounded-xl border border-line bg-card p-5">
      <div className="text-sm text-muted">{label}</div>
      <div className={`mt-1 text-2xl font-semibold tabular-nums ${tone}`}>{money.format(value)}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-silk/80">{label}</span>
      {children}
    </label>
  );
}

function SetupNotice({ message }: { message: string | null }) {
  return (
    <div className="mb-6 rounded-xl border border-flare/40 bg-flare/10 p-5 text-sm text-silk">
      <p className="mb-2 font-medium">Connect Supabase</p>
      <p className="mb-3">{message}</p>
      <p>
        Copy <code>.env.example</code> to <code>.env.local</code>, fill in your Supabase keys, run the migration SQL, and restart{" "}
        <code>npm run dev</code>. Full steps are in the README.
      </p>
    </div>
  );
}
