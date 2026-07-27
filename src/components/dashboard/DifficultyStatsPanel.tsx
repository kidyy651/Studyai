"use client";

import type { DifficultyResult, Stats } from "@/lib/types";
import { FiTrendingUp, FiClock, FiTarget, FiFileText, FiHash, FiType } from "react-icons/fi";

const LEVEL_COLOR: Record<DifficultyResult["level"], string> = {
  Easy: "from-green-500 to-emerald-400",
  Medium: "from-orange-500 to-amber-400",
  Hard: "from-red-500 to-rose-400",
};

export default function DifficultyStatsPanel({
  difficulty,
  stats,
}: {
  difficulty: DifficultyResult;
  stats: Stats;
}) {
  const statCards = [
    { label: "Words", value: stats.words, icon: FiType },
    { label: "Characters", value: stats.characters, icon: FiHash },
    { label: "Sentences", value: stats.sentences, icon: FiFileText },
    { label: "Paragraphs", value: stats.paragraphs, icon: FiFileText },
    { label: "Reading Time", value: `${stats.readingTimeMinutes} min`, icon: FiClock },
    { label: "Speaking Time", value: `${stats.speakingTimeMinutes} min`, icon: FiClock },
  ];

  return (
    <div className="space-y-5">
      <div className="glass rounded-2xl border border-white/30 dark:border-white/10 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-500 dark:text-slate-400">
              <FiTrendingUp /> Difficulty Level
            </h3>
            <p
              className={`mt-1 inline-block rounded-full bg-gradient-to-r ${LEVEL_COLOR[difficulty.level]} px-4 py-1 text-lg font-bold text-white shadow-md`}
            >
              {difficulty.level}
            </p>
          </div>
          <div className="text-right">
            <p className="flex items-center justify-end gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <FiClock size={13} /> Estimated Study Time
            </p>
            <p className="text-lg font-bold">{difficulty.estimatedStudyTime}</p>
          </div>
          <div className="text-right">
            <p className="flex items-center justify-end gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <FiTarget size={13} /> Confidence
            </p>
            <p className="text-lg font-bold">{difficulty.confidence}%</p>
          </div>
        </div>
        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${LEVEL_COLOR[difficulty.level]} transition-all`}
            style={{ width: `${difficulty.score}%` }}
          />
        </div>
        <p className="mt-1 text-[11px] text-slate-400">Complexity score: {difficulty.score}/100</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {statCards.map((s) => (
          <div
            key={s.label}
            className="glass rounded-2xl border border-white/30 dark:border-white/10 p-4 text-center"
          >
            <s.icon className="mx-auto mb-1.5 text-indigo-500" size={18} />
            <p className="text-lg font-bold">{s.value}</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
