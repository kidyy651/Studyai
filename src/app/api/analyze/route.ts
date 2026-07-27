import { db } from "@/db";
import { notesHistory } from "@/db/schema";
import { analyzeText, deriveTitle } from "@/lib/nlp";
import type { HistoryItem } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const text = typeof body?.text === "string" ? body.text.trim() : "";

    if (!text) {
      return Response.json({ error: "Please provide some notes text." }, { status: 400 });
    }
    if (text.length < 40) {
      return Response.json(
        { error: "Please paste a bit more text (at least 40 characters) for a useful analysis." },
        { status: 400 },
      );
    }
    if (text.length > 60000) {
      return Response.json(
        { error: "That's a lot of text! Please keep notes under 60,000 characters." },
        { status: 400 },
      );
    }

    const analysis = analyzeText(text);
    const title = deriveTitle(text);

    const [row] = await db
      .insert(notesHistory)
      .values({
        title,
        originalText: text,
        summaryShort: analysis.summaries.short,
        summaryMedium: analysis.summaries.medium,
        summaryDetailed: analysis.summaries.detailed,
        summaryEasy: analysis.summaries.easy,
        keyPoints: analysis.keyPoints,
        keywords: analysis.keywords,
        quiz: analysis.quiz,
        flashcards: analysis.flashcards,
        difficulty: analysis.difficulty.level,
        difficultyScore: analysis.difficulty.score,
        estimatedStudyTime: analysis.difficulty.estimatedStudyTime,
        confidence: analysis.difficulty.confidence,
        stats: analysis.stats,
      })
      .returning();

    const result: HistoryItem = {
      id: row.id,
      title: row.title,
      originalText: row.originalText,
      isFavorite: row.isFavorite,
      createdAt: row.createdAt.toISOString(),
      stats: analysis.stats,
      summaries: analysis.summaries,
      keyPoints: analysis.keyPoints,
      keywords: analysis.keywords,
      quiz: analysis.quiz,
      flashcards: analysis.flashcards,
      difficulty: analysis.difficulty,
    };

    return Response.json({ result });
  } catch (err) {
    console.error("analyze error", err);
    return Response.json({ error: "Something went wrong while analyzing your notes." }, { status: 500 });
  }
}
