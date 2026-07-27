"use client";

import { useEffect, useState } from "react";

const MESSAGES = [
  "Reading your notes...",
  "Finding key concepts...",
  "Scoring important sentences...",
  "Building summaries...",
  "Crafting quiz questions...",
  "Designing flashcards...",
  "Almost done...",
];

export default function LoadingAI() {
  const [progress, setProgress] = useState(8);
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    const progressTimer = setInterval(() => {
      setProgress((p) => (p < 92 ? p + Math.random() * 8 : p));
    }, 300);
    const msgTimer = setInterval(() => {
      setMsgIndex((i) => (i + 1) % MESSAGES.length);
    }, 900);
    return () => {
      clearInterval(progressTimer);
      clearInterval(msgTimer);
    };
  }, []);

  return (
    <div className="glass flex flex-col items-center justify-center gap-5 rounded-3xl border border-white/30 dark:border-white/10 p-10 shadow-lg text-center">
      <div className="flex gap-2">
        <span className="thinking-dot h-3.5 w-3.5 rounded-full bg-indigo-500" style={{ animationDelay: "0s" }} />
        <span className="thinking-dot h-3.5 w-3.5 rounded-full bg-purple-500" style={{ animationDelay: "0.2s" }} />
        <span className="thinking-dot h-3.5 w-3.5 rounded-full bg-cyan-500" style={{ animationDelay: "0.4s" }} />
      </div>
      <p className="text-sm font-medium text-slate-600 dark:text-slate-300 transition-all">
        🤖 {MESSAGES[msgIndex]}
      </p>
      <div className="h-2 w-64 max-w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
        <div
          className="h-full rounded-full btn-gradient shimmer transition-all duration-300"
          style={{ width: `${Math.min(progress, 96)}%` }}
        />
      </div>
    </div>
  );
}
