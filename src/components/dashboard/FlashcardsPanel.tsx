"use client";

import { useMemo, useState } from "react";
import type { Flashcard } from "@/lib/types";
import { FiChevronLeft, FiChevronRight, FiShuffle, FiRotateCw, FiBookOpen } from "react-icons/fi";

export default function FlashcardsPanel({ flashcards }: { flashcards: Flashcard[] }) {
  const [order, setOrder] = useState<number[]>(() => flashcards.map((_, i) => i));
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [studyMode, setStudyMode] = useState(false);
  const [known, setKnown] = useState<Set<number>>(new Set());

  const card = flashcards[order[index]];

  const goNext = () => {
    setFlipped(false);
    setIndex((i) => (i + 1) % order.length);
  };
  const goPrev = () => {
    setFlipped(false);
    setIndex((i) => (i - 1 + order.length) % order.length);
  };
  const shuffle = () => {
    const shuffled = [...order].sort(() => Math.random() - 0.5);
    setOrder(shuffled);
    setIndex(0);
    setFlipped(false);
  };
  const markKnown = () => {
    setKnown((prev) => new Set(prev).add(order[index]));
    goNext();
  };

  if (flashcards.length === 0) {
    return (
      <div className="glass rounded-2xl border border-white/30 dark:border-white/10 p-6 text-center text-sm text-slate-500">
        No flashcards could be generated yet. Try adding more detailed notes.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm font-semibold text-slate-500 dark:text-slate-400">
          Card {index + 1} / {order.length} {studyMode && `· Known: ${known.size}`}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setStudyMode((s) => !s)}
            className={`ripple flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-transform hover:scale-105 ${
              studyMode ? "btn-gradient text-white" : "glass border border-white/30 dark:border-white/10"
            }`}
          >
            <FiBookOpen size={13} /> Study Mode
          </button>
          <button
            onClick={shuffle}
            className="ripple flex items-center gap-1.5 rounded-full glass border border-white/30 dark:border-white/10 px-3 py-1.5 text-xs font-medium hover:scale-105 transition-transform"
          >
            <FiShuffle size={13} /> Shuffle
          </button>
        </div>
      </div>

      <div className="flex justify-center">
        <div
          className="flip-card w-full max-w-md aspect-[4/3] cursor-pointer"
          onClick={() => setFlipped((f) => !f)}
        >
          <div className={`flip-inner relative h-full w-full ${flipped ? "flipped" : ""}`}>
            <div className="flip-face absolute inset-0 flex flex-col items-center justify-center rounded-3xl btn-gradient p-6 text-center text-white shadow-xl">
              <span className="mb-2 text-[11px] uppercase tracking-widest opacity-80">Question</span>
              <p className="text-base sm:text-lg font-semibold leading-snug">{card.front}</p>
              <span className="mt-4 text-[11px] opacity-70 flex items-center gap-1">
                <FiRotateCw size={12} /> tap to flip
              </span>
            </div>
            <div className="flip-face flip-back absolute inset-0 flex flex-col items-center justify-center rounded-3xl glass border border-white/30 dark:border-white/10 p-6 text-center shadow-xl">
              <span className="mb-2 text-[11px] uppercase tracking-widest text-indigo-500">Answer</span>
              <p className="text-sm sm:text-base leading-snug text-slate-700 dark:text-slate-200">{card.back}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-3">
        <button
          onClick={goPrev}
          className="ripple flex h-10 w-10 items-center justify-center rounded-full glass border border-white/30 dark:border-white/10 hover:scale-105 transition-transform"
        >
          <FiChevronLeft />
        </button>
        {studyMode && (
          <button
            onClick={markKnown}
            className="ripple btn-gradient rounded-full px-5 py-2 text-sm font-semibold text-white shadow-md"
          >
            I know this ✓
          </button>
        )}
        <button
          onClick={goNext}
          className="ripple flex h-10 w-10 items-center justify-center rounded-full glass border border-white/30 dark:border-white/10 hover:scale-105 transition-transform"
        >
          <FiChevronRight />
        </button>
      </div>
    </div>
  );
}
