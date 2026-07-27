"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import NotesInput from "@/components/dashboard/NotesInput";
import LoadingAI from "@/components/dashboard/LoadingAI";
import SummaryPanel from "@/components/dashboard/SummaryPanel";
import KeyPointsPanel from "@/components/dashboard/KeyPointsPanel";
import KeywordsPanel from "@/components/dashboard/KeywordsPanel";
import QuizPanel from "@/components/dashboard/QuizPanel";
import FlashcardsPanel from "@/components/dashboard/FlashcardsPanel";
import DifficultyStatsPanel from "@/components/dashboard/DifficultyStatsPanel";
import TranslatePanel from "@/components/dashboard/TranslatePanel";
import ExportPanel from "@/components/dashboard/ExportPanel";
import { useToast } from "@/context/ToastContext";
import type { HistoryItem } from "@/lib/types";
import {
  FiBookOpen,
  FiTag,
  FiHelpCircle,
  FiLayers,
  FiBarChart2,
  FiGlobe,
  FiDownload,
} from "react-icons/fi";

const TABS = [
  { key: "summary", label: "Summary", icon: FiBookOpen },
  { key: "keypoints", label: "Key Points", icon: FiTag },
  { key: "keywords", label: "Keywords", icon: FiTag },
  { key: "quiz", label: "Quiz", icon: FiHelpCircle },
  { key: "flashcards", label: "Flashcards", icon: FiLayers },
  { key: "stats", label: "Difficulty & Stats", icon: FiBarChart2 },
  { key: "translate", label: "Translate", icon: FiGlobe },
  { key: "export", label: "Export", icon: FiDownload },
] as const;

type TabKey = (typeof TABS)[number]["key"];

function DashboardContent() {
  const { showToast } = useToast();
  const searchParams = useSearchParams();
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<HistoryItem | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>("summary");

  const generate = useCallback(async () => {
    if (notes.trim().length < 40) {
      showToast("error", "Please paste at least 40 characters of notes.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: notes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to analyze notes.");
      setResult(data.result);
      setActiveTab("summary");
      showToast("success", "Your study kit is ready! 🎉");
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [notes, showToast]);

  // Keyboard shortcut: Ctrl/Cmd + Enter to generate.
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        generate();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [generate]);

  // Load a history item if navigated from /history with ?id=
  useEffect(() => {
    const id = searchParams.get("id");
    if (!id) return;
    fetch(`/api/history?q=`)
      .then((res) => res.json())
      .then((data) => {
        const item = (data.items as HistoryItem[] | undefined)?.find(
          (i) => String(i.id) === id,
        );
        if (item) {
          setResult(item);
          setNotes(item.originalText);
          showToast("info", "Loaded from history.");
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  return (
    <div className="relative min-h-screen gradient-bg pb-20">
      <Navbar />
      <div className="mx-auto max-w-6xl px-4 pt-8 space-y-6">
        <div className="text-center sm:text-left">
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            AI <span className="gradient-text">Dashboard</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Paste your notes below and let StudyMind AI build your complete study kit.
          </p>
        </div>

        <NotesInput value={notes} onChange={setNotes} onGenerate={generate} loading={loading} />

        {loading && <LoadingAI />}

        {!loading && result && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              {TABS.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`ripple flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-medium transition-all ${
                    activeTab === tab.key
                      ? "btn-gradient text-white shadow-md"
                      : "glass border border-white/30 dark:border-white/10 text-slate-600 dark:text-slate-300"
                  }`}
                >
                  <tab.icon size={14} /> {tab.label}
                </button>
              ))}
            </div>

            <div>
              {activeTab === "summary" && <SummaryPanel summaries={result.summaries} />}
              {activeTab === "keypoints" && <KeyPointsPanel keyPoints={result.keyPoints} />}
              {activeTab === "keywords" && (
                <KeywordsPanel keywords={result.keywords} originalText={result.originalText} />
              )}
              {activeTab === "quiz" && <QuizPanel quiz={result.quiz} />}
              {activeTab === "flashcards" && <FlashcardsPanel flashcards={result.flashcards} />}
              {activeTab === "stats" && (
                <DifficultyStatsPanel difficulty={result.difficulty} stats={result.stats} />
              )}
              {activeTab === "translate" && (
                <TranslatePanel sourceText={result.summaries.medium} />
              )}
              {activeTab === "export" && <ExportPanel analysis={result} title={result.title} />}
            </div>
          </div>
        )}

        {!loading && !result && (
          <div className="glass rounded-3xl border border-white/30 dark:border-white/10 p-10 text-center text-slate-500 dark:text-slate-400">
            <p className="text-4xl mb-3">🤖</p>
            <p className="text-sm">
              Paste your study notes above and click <strong>Generate</strong> to build your
              personalized summary, quiz, and flashcards.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="min-h-screen gradient-bg" />}>
      <DashboardContent />
    </Suspense>
  );
}
