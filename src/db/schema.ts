import {
  pgTable,
  serial,
  text,
  timestamp,
  integer,
  boolean,
  jsonb,
} from "drizzle-orm/pg-core";

// Stores every generated analysis so users can revisit, search,
// favorite, or delete past study sessions.
export const notesHistory = pgTable("notes_history", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  originalText: text("original_text").notNull(),

  summaryShort: text("summary_short").notNull(),
  summaryMedium: text("summary_medium").notNull(),
  summaryDetailed: text("summary_detailed").notNull(),
  summaryEasy: text("summary_easy").notNull(),

  keyPoints: jsonb("key_points").notNull(),
  keywords: jsonb("keywords").notNull(),
  quiz: jsonb("quiz").notNull(),
  flashcards: jsonb("flashcards").notNull(),

  difficulty: text("difficulty").notNull(),
  difficultyScore: integer("difficulty_score").notNull(),
  estimatedStudyTime: text("estimated_study_time").notNull(),
  confidence: integer("confidence").notNull(),

  stats: jsonb("stats").notNull(),

  isFavorite: boolean("is_favorite").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type NotesHistoryRow = typeof notesHistory.$inferSelect;
export type NewNotesHistoryRow = typeof notesHistory.$inferInsert;
