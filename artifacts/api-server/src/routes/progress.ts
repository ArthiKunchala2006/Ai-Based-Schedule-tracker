import { Router } from "express";
import { db, progressTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { requireAuth } from "../middlewares/auth";

const router = Router();

const progressUpdateSchema = z.object({
  completedTasksDelta: z.number().int().optional(),
  studyHoursCompletedDelta: z.number().optional(),
});

function calcProductivityScore(p: { completedTasks: number; studyHoursCompleted: number; studyStreak: number }) {
  return Math.min(100, Math.round(
    (p.completedTasks * 10) +
    (p.studyHoursCompleted * 5) +
    (p.studyStreak * 3)
  ));
}

router.get("/", requireAuth, async (req, res) => {
  const [prog] = await db
    .select()
    .from(progressTable)
    .where(eq(progressTable.userId, req.session.userId!))
    .limit(1);
  if (!prog) {
    res.status(404).json({ error: "Progress not found" });
    return;
  }
  res.json({
    id: prog.id,
    userId: prog.userId,
    completedTasks: prog.completedTasks,
    studyHoursCompleted: prog.studyHoursCompleted,
    productivityScore: prog.productivityScore,
    studyStreak: prog.studyStreak,
    totalPlans: prog.totalPlans,
  });
});

router.patch("/", requireAuth, async (req, res) => {
  const parse = progressUpdateSchema.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const [existing] = await db
    .select()
    .from(progressTable)
    .where(eq(progressTable.userId, req.session.userId!))
    .limit(1);
  if (!existing) {
    res.status(404).json({ error: "Progress not found" });
    return;
  }
  const newCompleted = existing.completedTasks + (parse.data.completedTasksDelta ?? 0);
  const newHours = existing.studyHoursCompleted + (parse.data.studyHoursCompletedDelta ?? 0);
  const newStreak = parse.data.studyHoursCompletedDelta && parse.data.studyHoursCompletedDelta > 0
    ? existing.studyStreak + 1
    : existing.studyStreak;
  const newScore = calcProductivityScore({ completedTasks: newCompleted, studyHoursCompleted: newHours, studyStreak: newStreak });

  const [updated] = await db
    .update(progressTable)
    .set({
      completedTasks: Math.max(0, newCompleted),
      studyHoursCompleted: Math.max(0, newHours),
      studyStreak: newStreak,
      productivityScore: newScore,
    })
    .where(eq(progressTable.userId, req.session.userId!))
    .returning();

  res.json({
    id: updated.id,
    userId: updated.userId,
    completedTasks: updated.completedTasks,
    studyHoursCompleted: updated.studyHoursCompleted,
    productivityScore: updated.productivityScore,
    studyStreak: updated.studyStreak,
    totalPlans: updated.totalPlans,
  });
});

export default router;
