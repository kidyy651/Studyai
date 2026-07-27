"use client";

import { useState } from "react";
import type { Summaries } from "@/lib/types";
import VoiceControls from "./VoiceControls";
import { copyToClipboard } from "@/lib/export";
import { useToast } from "@/context/ToastContext";
import { FiCopy } from "react-icons/fi";

const TABS: { key: keyof Summaries; label: string; emoji: string }[] = [
  { key: "short", label: "Short", emoji: "⚡" },
  { key: "medium", label: "Medium", emoji: "📄" },
  { key: "detailed", label: "Detailed", emoji: "📚" },
  { key: "easy", label: "Easy English", emoji: "🌱" },
];

export default function SummaryPanel({ summaries }: { summaries: Summaries }) {
  const [active, setActive] = useState<keyof Summaries>("medium");
  const { showToast } = useToast();
  const currentText = summaries[active] || "No summary available.";

  const handleCopy = async () => {
    const ok = await copyToClipboard(currentText);
    showToast(ok ? "success" : "error", ok ? "Summary copied!" : "Copy failed.");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setActive(t.key)}
            className={`ripple rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium transition-all ${
              active === t.key
                ? "btn-gradient text-white shadow-md"
                : "glass border border-white/30 dark:border-white/10 text-slate-600 dark:text-slate-300"
            }`}
          >
            {t.emoji} {t.label}
          </button>
        ))}
      </div>
      <div className="glass rounded-2xl border border-white/30 dark:border-white/10 p-5">
        <p className="text-sm sm:text-base leading-relaxed whitespace-pre-line text-slate-700 dark:text-slate-200">
          {currentText}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <VoiceControls text={currentText} />
        <button
          onClick={handleCopy}
          className="ripple flex items-center gap-1.5 rounded-full glass border border-white/30 dark:border-white/10 px-3 py-1.5 text-xs font-medium hover:scale-105 transition-transform"
        >
          <FiCopy size={13} /> Copy
        </button>
      </div>
    </div>
  );
}
