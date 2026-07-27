"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";
import { FiZap } from "react-icons/fi";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/history", label: "History" },
];

export default function Navbar() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-50 w-full">
      <div className="glass mx-auto mt-3 flex max-w-6xl items-center justify-between rounded-2xl border border-white/30 dark:border-white/10 px-4 py-3 shadow-lg shadow-indigo-500/5">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl btn-gradient text-white">
            <FiZap size={18} />
          </span>
          <span className="gradient-text">StudyMind AI</span>
        </Link>
        <nav className="hidden sm:flex items-center gap-1">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                pathname === link.href
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-white/10"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/dashboard"
            className="ripple btn-gradient hidden sm:inline-flex rounded-full px-4 py-2 text-sm font-semibold text-white shadow-md"
          >
            Start Summarizing
          </Link>
        </div>
      </div>
      <nav className="glass mx-auto mt-2 flex max-w-6xl sm:hidden items-center justify-around rounded-2xl border border-white/30 dark:border-white/10 px-2 py-2">
        {LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`rounded-full px-3 py-1.5 text-xs font-medium ${
              pathname === link.href
                ? "bg-indigo-600 text-white"
                : "text-slate-600 dark:text-slate-300"
            }`}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
