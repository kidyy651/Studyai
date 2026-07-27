"use client";

import { useMemo, useState } from "react";
import type { KeywordItem } from "@/lib/types";

export default function KeywordsPanel({
  keywords,
  originalText,
}: {
  keywords: KeywordItem[];
  originalText: string;
}) {
  const [selected, setSelected] = useState<KeywordItem | null>(keywords[0] || null);
  const [showHighlighted, setShowHighlighted] = useState(false);

  const highlightedHtml = useMemo(() => {
    if (!showHighlighted) return null;
    let escaped = originalText
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    const sorted = [...keywords].sort((a, b) => b.word.length - a.word.length);
    for (const kw of sorted) {
      const re = new RegExp(`\\b(${kw.word})\\b`, "gi");
      escaped = escaped.replace(
        re,
        `<mark class="bg-indigo-200 dark:bg-indigo-500/40 rounded px-0.5">$1</mark>`,
      );
    }
    return escaped;
  }, [showHighlighted, originalText, keywords]);

  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl border border-white/30 dark:border-white/10 p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold">🏷️ Keywords (click for details)</h3>
          <button
            onClick={() => setShowHighlighted((s) => !s)}
            className="ripple text-xs font-medium rounded-full glass border border-white/30 dark:border-white/10 px-3 py-1"
          >
            {showHighlighted ? "Hide highlights" : "Highlight in notes"}
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {keywords.length === 0 && (
            <p className="text-xs text-slate-400 italic">No keywords detected.</p>
          )}
          {keywords.map((kw) => (
            <button
              key={kw.word}
              onClick={() => setSelected(kw)}
              className={`ripple rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                selected?.word === kw.word
                  ? "btn-gradient text-white shadow-md"
                  : "bg-white/60 dark:bg-white/10 border border-white/40 dark:border-white/10 hover:scale-105"
              }`}
              style={{ opacity: 0.55 + kw.weight * 0.45 }}
            >
              {kw.word} <span className="opacity-70">×{kw.count}</span>
            </button>
          ))}
        </div>
      </div>

      {selected && (
        <div className="glass rounded-2xl border border-white/30 dark:border-white/10 p-5">
          <h4 className="text-sm font-bold capitalize">{selected.word}</h4>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{selected.definition}</p>
          <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200 dark:bg-white/10">
            <div
              className="h-full rounded-full btn-gradient"
              style={{ width: `${Math.round(selected.weight * 100)}%` }}
            />
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Relevance score: {Math.round(selected.weight * 100)}%</p>
        </div>
      )}

      {showHighlighted && highlightedHtml && (
        <div
          className="glass rounded-2xl border border-white/30 dark:border-white/10 p-5 text-sm leading-relaxed whitespace-pre-line"
          dangerouslySetInnerHTML={{ __html: highlightedHtml }}
        />
      )}
    </div>
  );
}
