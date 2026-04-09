import { pgTable, text, serial, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const gameSessionsTable = pgTable("game_sessions", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull().unique(),
  playerName: text("player_name").notNull(),
  difficulty: text("difficulty").notNull(),
  status: text("status").notNull().default("active"),
  secretNumber: integer("secret_number").notNull(),
  maxNumber: integer("max_number").notNull(),
  maxGuesses: integer("max_guesses").notNull(),
  guessesUsed: integer("guesses_used").notNull().default(0),
  guessHistory: jsonb("guess_history").notNull().default([]),
  score: integer("score"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertGameSessionSchema = createInsertSchema(gameSessionsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertGameSession = z.infer<typeof insertGameSessionSchema>;
export type GameSession = typeof gameSessionsTable.$inferSelect;
