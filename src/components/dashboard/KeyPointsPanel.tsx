"use client";

import type { KeyPoints } from "@/lib/types";
import { FiBookOpen, FiHash, FiCalendar, FiUser, FiActivity, FiFileText } from "react-icons/fi";

const SECTIONS: { key: keyof KeyPoints; label: string; icon: typeof FiBookOpen; color: string }[] = [
  { key: "concepts", label: "Important Concepts", icon: FiBookOpen, color: "text-indigo-500" },
  { key: "definitions", label: "Definitions", icon: FiFileText, color: "text-purple-500" },
  { key: "facts", label: "Facts", icon: FiActivity, color: "text-cyan-500" },
  { key: "dates", label: "Important Dates", icon: FiCalendar, color: "text-orange-500" },
  { key: "names", label: "Names", icon: FiUser, color: "text-green-500" },
  { key: "formulas", label: "Formulas & Terms", icon: FiHash, color: "text-pink-500" },
];

export default function KeyPointsPanel({ keyPoints }: { keyPoints: KeyPoints }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {SECTIONS.map(({ key, label, icon: Icon, color }) => {
        const items = keyPoints[key];
        return (
          <div
            key={key}
            className="glass rounded-2xl border border-white/30 dark:border-white/10 p-5 shadow-sm"
          >
            <h3 className="flex items-center gap-2 text-sm font-bold mb-3">
              <Icon className={color} /> {label}
              <span className="ml-auto text-xs font-normal text-slate-400">{items.length}</span>
            </h3>
            {items.length === 0 ? (
              <p className="text-xs text-slate-400 italic">None detected in this text.</p>
            ) : key === "dates" || key === "names" || key === "formulas" ? (
              <div className="flex flex-wrap gap-2">
                {items.map((item, i) => (
                  <span
                    key={i}
                    className="rounded-full bg-white/60 dark:bg-white/10 border border-white/40 dark:border-white/10 px-3 py-1 text-xs font-medium"
                  >
                    {item}
                  </span>
                ))}
              </div>
            ) : (
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                {items.map((item, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-indigo-400">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}
