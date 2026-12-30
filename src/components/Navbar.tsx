"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

const NAV_ITEMS = [
  { href: "/", label: "Advisor" },
  { href: "/compare", label: "Compare", badge: "2+" },
  { href: "/how-we-decide", label: "How We Decide" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 px-4 pt-4 sm:px-6 lg:px-8">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between rounded-2xl border border-black/10 bg-white/85 px-5 shadow-soft backdrop-blur-md">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            {/* Minimal geometric emblem */}
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M2 12a10 10 0 0 1 10-10v20A10 10 0 0 1 2 12Z" fill="#3B82F6" />
              <circle cx="17.5" cy="8.5" r="4.5" fill="#FF6A3D" />
              <rect x="13" y="14" width="9" height="8" rx="4" fill="#34B87E" />
            </svg>
            <span className="text-xl font-extrabold tracking-tight text-[#141414]">
              cloudwise<span className="text-[#FF6A3D]">.</span>
            </span>
          </Link>

          <span className="hidden h-5 w-px bg-black/15 dark:bg-white/15 md:block" />

          <nav className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map(({ href, label, badge }) => {
              const active =
                href === "/"
                  ? pathname === "/"
                  : pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                    active
                      ? "bg-[#141414] text-white dark:bg-white dark:text-[#141414]"
                      : "text-neutral-600 hover:bg-black/5 hover:text-[#141414] dark:text-neutral-300 dark:hover:bg-white/10 dark:hover:text-white"
                  }`}
                >
                  {label}
                  {badge && (
                    <span className="rounded-full bg-[#FBBF24] px-1.5 py-0.5 text-[10px] font-bold leading-none text-[#141414]">
                      {badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {/* Compact mobile links */}
          <div className="flex items-center gap-1 md:hidden">
            {NAV_ITEMS.map(({ href, label }) => {
              const active =
                href === "/"
                  ? pathname === "/"
                  : pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                    active
                      ? "bg-[#141414] text-white dark:bg-white dark:text-[#141414]"
                      : "text-neutral-600 dark:text-neutral-300"
                  }`}
                >
                  {label === "How We Decide" ? "Rules" : label}
                </Link>
              );
            })}
          </div>

          <ThemeToggle />

          <Link
            href="/how-we-decide"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#3B82F6] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#2563EB]"
          >
            Rate Card <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}
