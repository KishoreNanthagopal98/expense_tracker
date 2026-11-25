"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";

const NAV = [
  {
    href: "/",
    label: "Add Expense/Income",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
        <path d="M12 5v14M5 12h14" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    href: "/expenses",
    label: "View Expenses/Income",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
        <path d="M8 7h11M8 12h11M8 17h11" strokeLinecap="round" />
        <path d="M4.5 7h.01M4.5 12h.01M4.5 17h.01" strokeLinecap="round" strokeWidth="3" />
      </svg>
    ),
  },
  {
    href: "/savings",
    label: "Savings",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
        <path d="M4 10h16v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9z" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    href: "/settings",
    label: "Settings",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M18 6l-1.6 1.6M7.6 16.4 6 18" strokeLinecap="round" />
      </svg>
    ),
  },
];

const MENU_MS = 180;

export default function Header() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (open) {
      setShown(true);
      return;
    }
    const timer = window.setTimeout(() => setShown(false), MENU_MS);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      {shown && (
        <button
          type="button"
          className={`fixed inset-0 z-40 bg-black/40 ${open ? "menu-backdrop-in" : "menu-backdrop-out"}`}
          aria-label="Close menu"
          onClick={() => setOpen(false)}
        />
      )}

      <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-50 flex flex-col items-end gap-3">
        {shown && (
          <nav
            aria-label="Main"
            className={`w-64 rounded-2xl border border-line bg-card p-2 shadow-xl ${open ? "menu-panel-in" : "menu-panel-out"}`}
          >
            <ul className="space-y-1">
              {NAV.map(({ href, label, icon }) => {
                const active = pathname === href;
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${
                        active ? "bg-flare/20 font-medium text-flare" : "text-silk hover:bg-card-2"
                      }`}
                    >
                      <span className={active ? "text-flare" : "text-silk/80"}>{icon}</span>
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            {user && (
              <div className="mt-2 border-t border-line px-3 pt-2 pb-1">
                <p className="truncate text-xs text-muted">{user.userName}</p>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    logout();
                  }}
                  className="mt-1 flex w-full items-center gap-3 rounded-xl px-0 py-2 text-sm text-silk hover:text-flare"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
                    <path d="M9 6H6a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" strokeLinecap="round" />
                    <path d="M14 16l4-4-4-4M18 12H9" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Sign out
                </button>
              </div>
            )}
          </nav>
        )}

        <button
          type="button"
          className={`inline-flex h-14 w-14 items-center justify-center rounded-full bg-flare text-plum shadow-lg transition-transform duration-200 ${open ? "rotate-90" : "rotate-0"}`}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="relative h-[22px] w-[22px]">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden
              className={`absolute inset-0 transition-all duration-200 ${open ? "scale-75 opacity-0" : "scale-100 opacity-100"}`}
            >
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
            </svg>
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden
              className={`absolute inset-0 transition-all duration-200 ${open ? "scale-100 opacity-100" : "scale-75 opacity-0"}`}
            >
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </span>
        </button>
      </div>
    </>
  );
}
