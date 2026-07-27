import { db } from "@/db";
import { notesHistory } from "@/db/schema";
import type { HistoryItem, Analysis } from "@/lib/types";
import { and, desc, eq, ilike, or } from "drizzle-orm";

export const dynamic = "force-dynamic";

function rowToItem(row: typeof notesHistory.$inferSelect): HistoryItem {
  return {
    id: row.id,
    title: row.title,
    originalText: row.originalText,
    isFavorite: row.isFavorite,
    createdAt: row.createdAt.toISOString(),
    stats: row.stats as Analysis["stats"],
    summaries: {
      short: row.summaryShort,
      medium: row.summaryMedium,
      detailed: row.summaryDetailed,
      easy: row.summaryEasy,
    },
    keyPoints: row.keyPoints as Analysis["keyPoints"],
    keywords: row.keywords as Analysis["keywords"],
    quiz: row.quiz as Analysis["quiz"],
    flashcards: row.flashcards as Analysis["flashcards"],
    difficulty: {
      level: row.difficulty as Analysis["difficulty"]["level"],
      score: row.difficultyScore,
      estimatedStudyTime: row.estimatedStudyTime,
      confidence: row.confidence,
    },
  };
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q")?.trim() || "";
    const favoritesOnly = searchParams.get("favorites") === "true";

    const conditions = [];
    if (query) {
      conditions.push(
        or(ilike(notesHistory.title, `%${query}%`), ilike(notesHistory.originalText, `%${query}%`)),
      );
    }
    if (favoritesOnly) {
      conditions.push(eq(notesHistory.isFavorite, true));
    }

    const rows = await db
      .select()
      .from(notesHistory)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(desc(notesHistory.createdAt))
      .limit(100);

    return Response.json({ items: rows.map(rowToItem) });
  } catch (err) {
    console.error("history list error", err);
    return Response.json({ error: "Could not load history." }, { status: 500 });
  }
}
