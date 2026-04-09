import { Router, type IRouter } from "express";
import { eq, desc, and } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";
import { db, gameSessionsTable } from "@workspace/db";
import {
  StartGameBody,
  StartGameResponse,
  SubmitGuessParams,
  SubmitGuessBody,
  SubmitGuessResponse,
  GetGameSessionParams,
  GetGameSessionResponse,
  GetLeaderboardResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

const DIFFICULTY_CONFIG = {
  easy: { maxNumber: 50, maxGuesses: 10 },
  medium: { maxNumber: 100, maxGuesses: 7 },
  hard: { maxNumber: 200, maxGuesses: 5 },
};

function calculateScore(difficulty: string, guessesUsed: number, maxGuesses: number): number {
  const config = DIFFICULTY_CONFIG[difficulty as keyof typeof DIFFICULTY_CONFIG];
  if (!config) return 0;
  const difficultyMultiplier = difficulty === "hard" ? 3 : difficulty === "medium" ? 2 : 1;
  const guessesLeft = maxGuesses - guessesUsed;
  const baseScore = 1000 * difficultyMultiplier;
  const bonusScore = guessesLeft * 100 * difficultyMultiplier;
  return baseScore + bonusScore;
}

function formatSession(row: typeof gameSessionsTable.$inferSelect) {
  return {
    sessionId: row.sessionId,
    playerName: row.playerName,
    difficulty: row.difficulty as "easy" | "medium" | "hard",
    status: row.status as "active" | "won" | "lost",
    guessesUsed: row.guessesUsed,
    maxGuesses: row.maxGuesses,
    maxNumber: row.maxNumber,
    guessHistory: (row.guessHistory as Array<{ guess: number; hint: string; timestamp: string }>) || [],
    score: row.score ?? undefined,
  };
}

router.post("/game/start", async (req, res): Promise<void> => {
  const parsed = StartGameBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { playerName, difficulty } = parsed.data;
  const config = DIFFICULTY_CONFIG[difficulty as keyof typeof DIFFICULTY_CONFIG];
  if (!config) {
    res.status(400).json({ error: "Invalid difficulty" });
    return;
  }

  const secretNumber = Math.floor(Math.random() * config.maxNumber) + 1;
  const sessionId = uuidv4();

  const [session] = await db.insert(gameSessionsTable).values({
    sessionId,
    playerName,
    difficulty,
    status: "active",
    secretNumber,
    maxNumber: config.maxNumber,
    maxGuesses: config.maxGuesses,
    guessesUsed: 0,
    guessHistory: [],
  }).returning();

  req.log.info({ sessionId, difficulty }, "New game started");
  res.json(StartGameResponse.parse(formatSession(session)));
});

router.post("/game/:sessionId/guess", async (req, res): Promise<void> => {
  const rawSessionId = Array.isArray(req.params.sessionId) ? req.params.sessionId[0] : req.params.sessionId;
  const params = SubmitGuessParams.safeParse({ sessionId: rawSessionId });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = SubmitGuessBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [session] = await db.select().from(gameSessionsTable).where(eq(gameSessionsTable.sessionId, params.data.sessionId));
  if (!session) {
    res.status(404).json({ error: "Game session not found" });
    return;
  }

  if (session.status !== "active") {
    res.status(400).json({ error: "Game is already over" });
    return;
  }

  const { guess } = body.data;
  const hint = guess < session.secretNumber ? "too_low" : guess > session.secretNumber ? "too_high" : "correct";
  const newGuessesUsed = session.guessesUsed + 1;

  const guessRecord = {
    guess,
    hint,
    timestamp: new Date().toISOString(),
  };

  const existingHistory = (session.guessHistory as Array<{ guess: number; hint: string; timestamp: string }>) || [];
  const newHistory = [...existingHistory, guessRecord];

  let newStatus: "active" | "won" | "lost" = "active";
  let score: number | undefined;

  if (hint === "correct") {
    newStatus = "won";
    score = calculateScore(session.difficulty, newGuessesUsed, session.maxGuesses);
  } else if (newGuessesUsed >= session.maxGuesses) {
    newStatus = "lost";
  }

  const [updated] = await db.update(gameSessionsTable).set({
    guessesUsed: newGuessesUsed,
    guessHistory: newHistory,
    status: newStatus,
    score: score ?? null,
  }).where(eq(gameSessionsTable.sessionId, params.data.sessionId)).returning();

  const message = hint === "correct"
    ? `Correct! The number was ${session.secretNumber}. You scored ${score} points!`
    : hint === "too_low"
    ? `Too low! ${newStatus === "lost" ? `Game over! The number was ${session.secretNumber}.` : `${session.maxGuesses - newGuessesUsed} guesses remaining.`}`
    : `Too high! ${newStatus === "lost" ? `Game over! The number was ${session.secretNumber}.` : `${session.maxGuesses - newGuessesUsed} guesses remaining.`}`;

  req.log.info({ sessionId: params.data.sessionId, guess, hint, status: newStatus }, "Guess submitted");

  res.json(SubmitGuessResponse.parse({
    hint,
    session: formatSession(updated),
    message,
  }));
});

router.get("/game/leaderboard", async (req, res): Promise<void> => {
  const wonSessions = await db
    .select()
    .from(gameSessionsTable)
    .where(eq(gameSessionsTable.status, "won"))
    .orderBy(desc(gameSessionsTable.score))
    .limit(20);

  const entries = wonSessions.map((s, index) => ({
    rank: index + 1,
    playerName: s.playerName,
    score: s.score ?? 0,
    difficulty: s.difficulty as "easy" | "medium" | "hard",
    guessesUsed: s.guessesUsed,
    maxGuesses: s.maxGuesses,
  }));

  const [{ count }] = await db
    .select({ count: db.$count(gameSessionsTable) })
    .from(gameSessionsTable);

  res.json(GetLeaderboardResponse.parse({
    entries,
    totalGames: Number(count),
  }));
});

router.get("/game/:sessionId", async (req, res): Promise<void> => {
  const rawSessionId = Array.isArray(req.params.sessionId) ? req.params.sessionId[0] : req.params.sessionId;
  const params = GetGameSessionParams.safeParse({ sessionId: rawSessionId });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [session] = await db.select().from(gameSessionsTable).where(eq(gameSessionsTable.sessionId, params.data.sessionId));
  if (!session) {
    res.status(404).json({ error: "Game session not found" });
    return;
  }

  res.json(GetGameSessionResponse.parse(formatSession(session)));
});

export default router;
