"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";

const field =
  "w-full rounded-lg border border-line bg-plum px-3 py-2 text-sm text-silk outline-none placeholder:text-muted focus:border-flare focus:ring-2 focus:ring-flare/30";

type DatePickerProps = {
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
};

function parseDate(value: string) {
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

function toIso(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function monthStart(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function addMonths(date: Date, delta: number) {
  return new Date(date.getFullYear(), date.getMonth() + delta, 1);
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

export default function DatePicker({ value, onChange, required }: DatePickerProps) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const selected = parseDate(value) ?? new Date();
  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState(() => monthStart(selected));

  useEffect(() => {
    if (open) setViewMonth(monthStart(selected));
  }, [open, value]); // eslint-disable-line react-hooks/exhaustive-deps -- reset view when opening

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const days = useMemo(() => {
    const start = monthStart(viewMonth);
    const year = start.getFullYear();
    const month = start.getMonth();
    const firstWeekday = start.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ iso: string; day: number; inMonth: boolean } | null> = [];

    for (let i = 0; i < firstWeekday; i++) cells.push(null);
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      cells.push({ iso: toIso(date), day, inMonth: true });
    }
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [viewMonth]);

  const label = selected.toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        id={id}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`${field} flex items-center justify-between gap-2 text-left`}
      >
        <span className="tabular-nums">{label}</span>
        <CalendarIcon />
      </button>
      <input type="hidden" value={value} required={required} readOnly tabIndex={-1} aria-hidden />

      {open && (
        <div
          role="dialog"
          aria-label="Choose date"
          className="absolute inset-x-0 top-full z-50 mt-2 box-border max-h-[calc(100dvh-1rem)] w-full overflow-x-hidden overflow-y-auto rounded-xl border border-line bg-card p-2 shadow-lg"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label="Previous month"
              onClick={() => setViewMonth((m) => addMonths(m, -1))}
              className="rounded-md px-2 py-1 text-sm text-silk hover:bg-card-2"
            >
              ←
            </button>
            <div className="text-sm font-medium">
              {viewMonth.toLocaleDateString(undefined, { month: "long", year: "numeric" })}
            </div>
            <button
              type="button"
              aria-label="Next month"
              onClick={() => setViewMonth((m) => addMonths(m, 1))}
              className="rounded-md px-2 py-1 text-sm text-silk hover:bg-card-2"
            >
              →
            </button>
          </div>

          <div className="mb-1 grid grid-cols-7 gap-0.5 text-center text-[10px] font-medium uppercase tracking-wide text-muted">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-1">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-0.5">
            {days.map((cell, i) =>
              cell ? (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => {
                    onChange(cell.iso);
                    setOpen(false);
                  }}
                  className={`px-0 py-1.5 text-xs tabular-nums transition-colors ${
                    cell.iso === value
                      ? "rounded-md bg-flare font-medium text-plum"
                      : "rounded-md hover:bg-card-2"
                  }`}
                >
                  {cell.day}
                </button>
              ) : (
                <span key={`empty-${i}`} />
              )
            )}
          </div>

          <div className="mt-3 flex justify-between gap-2 border-t border-line pt-3">
            <button
              type="button"
              onClick={() => {
                onChange(toIso(new Date()));
                setOpen(false);
              }}
              className="text-xs font-medium text-flare"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-xs text-muted hover:text-silk"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function CalendarIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="shrink-0 text-muted" aria-hidden>
      <rect x="3" y="4.5" width="18" height="16" rx="2" />
      <path d="M8 3v3M16 3v3M3 9.5h18" />
    </svg>
  );
}
