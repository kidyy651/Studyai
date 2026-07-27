"use client";

import { useTheme } from "@/context/ThemeContext";
import { FiMoon, FiSun } from "react-icons/fi";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      onClick={toggleTheme}
      aria-label="Toggle dark mode"
      className="ripple relative flex h-10 w-10 items-center justify-center rounded-full glass border border-white/30 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:scale-105 transition-transform"
    >
      {theme === "dark" ? <FiSun size={18} /> : <FiMoon size={18} />}
    </button>
  );
}
