import { Router } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { requireAuth } from "../middlewares/auth";

const router = Router();

const saveMoodSchema = z.object({
  mood: z.enum(["happy", "neutral", "tired", "stressed"]),
  detectedEmotion: z.string(),
  confidence: z.number().min(0).max(1),
});

router.post("/", requireAuth, async (req, res) => {
  const parse = saveMoodSchema.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const { mood } = parse.data;

  await db
    .update(usersTable)
    .set({ lastDetectedMood: mood })
    .where(eq(usersTable.id, req.session.userId!));

  res.json({ message: "Mood saved", mood });
});

router.get("/latest", requireAuth, async (req, res) => {
  const [user] = await db
    .select({ lastDetectedMood: usersTable.lastDetectedMood })
    .from(usersTable)
    .where(eq(usersTable.id, req.session.userId!))
    .limit(1);

  res.json({ mood: user?.lastDetectedMood ?? null });
});

export default router;
