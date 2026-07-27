"use client";

import { useMemo, useState } from "react";
import type { QuizItem } from "@/lib/types";
import { FiCheckCircle, FiXCircle, FiEye, FiRefreshCw } from "react-icons/fi";

const TYPE_LABELS: Record<QuizItem["type"], string> = {
  mcq: "Multiple Choice",
  tf: "True / False",
  fill: "Fill in the Blank",
  short: "Short Question",
  long: "Long Question",
};

interface AnswerState {
  revealed: boolean;
  selected?: number | boolean | string;
  correct?: boolean;
}

export default function QuizPanel({ quiz }: { quiz: QuizItem[] }) {
  const [answers, setAnswers] = useState<Record<number, AnswerState>>({});
  const [fillInputs, setFillInputs] = useState<Record<number, string>>({});

  const scoreable = useMemo(
    () => quiz.filter((q) => q.type === "mcq" || q.type === "tf" || q.type === "fill"),
    [quiz],
  );
  const attempted = Object.keys(answers).filter((k) => scoreable[Number(k)]).length;
  const correctCount = Object.values(answers).filter((a) => a.correct).length;

  const reveal = (idx: number, extra?: Partial<AnswerState>) => {
    setAnswers((prev) => ({
      ...prev,
      [idx]: { ...prev[idx], ...extra, revealed: true },
    }));
  };

  const resetQuiz = () => {
    setAnswers({});
    setFillInputs({});
  };

  if (quiz.length === 0) {
    return (
      <div className="glass rounded-2xl border border-white/30 dark:border-white/10 p-6 text-center text-sm text-slate-500">
        Not enough distinct content to build a quiz. Try pasting longer notes.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="glass flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/30 dark:border-white/10 p-4">
        <div className="text-sm font-semibold">
          🏆 Score: <span className="gradient-text font-bold">{correctCount}</span> / {scoreable.length}{" "}
          <span className="text-xs font-normal text-slate-400">({attempted} attempted)</span>
        </div>
        <button
          onClick={resetQuiz}
          className="ripple flex items-center gap-1.5 rounded-full glass border border-white/30 dark:border-white/10 px-3 py-1.5 text-xs font-medium hover:scale-105 transition-transform"
        >
          <FiRefreshCw size={13} /> Reset Quiz
        </button>
      </div>

      {quiz.map((q, idx) => {
        const state = answers[idx];
        return (
          <div key={idx} className="glass rounded-2xl border border-white/30 dark:border-white/10 p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 px-2.5 py-0.5 text-[11px] font-semibold">
                {TYPE_LABELS[q.type]}
              </span>
              <span className="text-[11px] text-slate-400">#{idx + 1}</span>
            </div>
            <p className="text-sm sm:text-base font-medium mb-3">{q.question}</p>

            {q.type === "mcq" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((opt, oi) => {
                  const isSelected = state?.selected === oi;
                  const isCorrectOpt = oi === q.answerIndex;
                  const showState = state?.revealed;
                  return (
                    <button
                      key={oi}
                      onClick={() =>
                        reveal(idx, { selected: oi, correct: oi === q.answerIndex })
                      }
                      disabled={state?.revealed}
                      className={`rounded-xl border px-3 py-2 text-left text-sm transition-colors ${
                        showState
                          ? isCorrectOpt
                            ? "border-green-400 bg-green-100 dark:bg-green-500/20"
                            : isSelected
                            ? "border-red-400 bg-red-100 dark:bg-red-500/20"
                            : "border-white/30 dark:border-white/10 bg-white/40 dark:bg-white/5"
                          : "border-white/30 dark:border-white/10 bg-white/40 dark:bg-white/5 hover:border-indigo-300"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            )}

            {q.type === "tf" && (
              <div className="flex gap-3">
                {[true, false].map((val) => (
                  <button
                    key={String(val)}
                    disabled={state?.revealed}
                    onClick={() => reveal(idx, { selected: val, correct: val === q.answer })}
                    className={`rounded-xl border px-5 py-2 text-sm font-medium transition-colors ${
                      state?.revealed
                        ? val === q.answer
                          ? "border-green-400 bg-green-100 dark:bg-green-500/20"
                          : state.selected === val
                          ? "border-red-400 bg-red-100 dark:bg-red-500/20"
                          : "border-white/30 dark:border-white/10"
                        : "border-white/30 dark:border-white/10 hover:border-indigo-300"
                    }`}
                  >
                    {val ? "True" : "False"}
                  </button>
                ))}
              </div>
            )}

            {q.type === "fill" && (
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={fillInputs[idx] || ""}
                  disabled={state?.revealed}
                  onChange={(e) => setFillInputs((p) => ({ ...p, [idx]: e.target.value }))}
                  placeholder="Type your answer..."
                  className="rounded-xl border border-slate-200 dark:border-white/10 bg-white/70 dark:bg-black/20 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-400"
                />
                <button
                  disabled={state?.revealed}
                  onClick={() =>
                    reveal(idx, {
                      selected: fillInputs[idx] || "",
                      correct:
                        (fillInputs[idx] || "").trim().toLowerCase() === q.answer.toLowerCase(),
                    })
                  }
                  className="ripple btn-gradient rounded-full px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
                >
                  Submit
                </button>
              </div>
            )}

            {(q.type === "short" || q.type === "long") && !state?.revealed && (
              <button
                onClick={() => reveal(idx)}
                className="ripple flex items-center gap-1.5 rounded-full glass border border-white/30 dark:border-white/10 px-3 py-1.5 text-xs font-medium hover:scale-105 transition-transform"
              >
                <FiEye size={13} /> Reveal Answer
              </button>
            )}

            {state?.revealed && (
              <div className="mt-3 rounded-xl bg-slate-100 dark:bg-white/5 p-3 text-sm">
                {(q.type === "mcq" || q.type === "tf" || q.type === "fill") && (
                  <p className="mb-1 flex items-center gap-1.5 font-semibold">
                    {state.correct ? (
                      <>
                        <FiCheckCircle className="text-green-500" /> Correct!
                      </>
                    ) : (
                      <>
                        <FiXCircle className="text-red-500" /> Not quite.
                      </>
                    )}
                  </p>
                )}
                <p className="text-slate-600 dark:text-slate-300">
                  <span className="font-semibold">Answer: </span>
                  {q.type === "mcq"
                    ? q.options[q.answerIndex]
                    : q.type === "tf"
                    ? q.answer
                      ? "True"
                      : "False"
                    : q.answer}
                </p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
