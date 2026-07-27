"use client";

import { useState } from "react";
import type { Analysis } from "@/lib/types";
import { downloadDocxFile, downloadPdfFile, downloadTextFile, copyToClipboard, shareContent } from "@/lib/export";
import { useToast } from "@/context/ToastContext";
import { FiDownload, FiCopy, FiShare2, FiFileText } from "react-icons/fi";

function buildFullReport(analysis: Analysis, title: string): string {
  const { summaries, keyPoints, keywords, difficulty, stats } = analysis;
  const lines: string[] = [];
  lines.push(title);
  lines.push("=".repeat(title.length));
  lines.push("");
  lines.push("SHORT SUMMARY");
  lines.push(summaries.short);
  lines.push("");
  lines.push("MEDIUM SUMMARY");
  lines.push(summaries.medium);
  lines.push("");
  lines.push("DETAILED SUMMARY");
  lines.push(summaries.detailed);
  lines.push("");
  lines.push("EASY ENGLISH VERSION");
  lines.push(summaries.easy);
  lines.push("");
  lines.push("KEY CONCEPTS");
  keyPoints.concepts.forEach((c) => lines.push(`- ${c}`));
  lines.push("");
  lines.push("KEYWORDS");
  lines.push(keywords.map((k) => k.word).join(", "));
  lines.push("");
  lines.push(`DIFFICULTY: ${difficulty.level} (score ${difficulty.score}/100)`);
  lines.push(`ESTIMATED STUDY TIME: ${difficulty.estimatedStudyTime}`);
  lines.push(`WORDS: ${stats.words} | SENTENCES: ${stats.sentences} | READING TIME: ${stats.readingTimeMinutes} min`);
  return lines.join("\n");
}

export default function ExportPanel({ analysis, title }: { analysis: Analysis; title: string }) {
  const { showToast } = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  const report = buildFullReport(analysis, title);

  const handle = async (action: string, fn: () => Promise<void> | void) => {
    setBusy(action);
    try {
      await fn();
    } catch {
      showToast("error", "Export failed. Please try again.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="glass rounded-2xl border border-white/30 dark:border-white/10 p-5 space-y-4">
      <h3 className="flex items-center gap-2 text-sm font-bold">
        <FiDownload /> Export Your Study Kit
      </h3>
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() =>
            handle("txt", () => downloadTextFile(`${title}.txt`, report))
          }
          className="ripple flex items-center gap-1.5 rounded-full glass border border-white/30 dark:border-white/10 px-4 py-2 text-xs font-medium hover:scale-105 transition-transform"
        >
          <FiFileText size={14} /> {busy === "txt" ? "Preparing..." : "Download TXT"}
        </button>
        <button
          onClick={() =>
            handle("pdf", () => downloadPdfFile(`${title}.pdf`, title, report))
          }
          className="ripple flex items-center gap-1.5 rounded-full glass border border-white/30 dark:border-white/10 px-4 py-2 text-xs font-medium hover:scale-105 transition-transform"
        >
          <FiFileText size={14} /> {busy === "pdf" ? "Preparing..." : "Download PDF"}
        </button>
        <button
          onClick={() =>
            handle("docx", () => downloadDocxFile(`${title}.docx`, title, report))
          }
          className="ripple flex items-center gap-1.5 rounded-full glass border border-white/30 dark:border-white/10 px-4 py-2 text-xs font-medium hover:scale-105 transition-transform"
        >
          <FiFileText size={14} /> {busy === "docx" ? "Preparing..." : "Download DOCX"}
        </button>
        <button
          onClick={() =>
            handle("copy", async () => {
              const ok = await copyToClipboard(report);
              showToast(ok ? "success" : "error", ok ? "Copied to clipboard!" : "Copy failed.");
            })
          }
          className="ripple flex items-center gap-1.5 rounded-full glass border border-white/30 dark:border-white/10 px-4 py-2 text-xs font-medium hover:scale-105 transition-transform"
        >
          <FiCopy size={14} /> Copy All
        </button>
        <button
          onClick={() =>
            handle("share", async () => {
              const result = await shareContent(title, report);
              if (result === "shared") showToast("success", "Shared successfully!");
              else if (result === "copied") showToast("info", "Sharing unavailable — copied to clipboard instead.");
              else showToast("error", "Sharing failed.");
            })
          }
          className="ripple flex items-center gap-1.5 rounded-full glass border border-white/30 dark:border-white/10 px-4 py-2 text-xs font-medium hover:scale-105 transition-transform"
        >
          <FiShare2 size={14} /> Share
        </button>
      </div>
    </div>
  );
}
