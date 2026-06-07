import { Router } from "express";
import { db, usersTable, plansTable, progressTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";

const router = Router();

function serializePlan(plan: Record<string, unknown>) {
  return {
    id: plan.id,
    userId: plan.userId,
    studyHours: plan.studyHours,
    selectedSubjects: plan.selectedSubjects,
    difficultSubject: plan.difficultSubject ?? null,
    examSubject: plan.examSubject ?? null,
    examDate: plan.examDate ?? null,
    mood: plan.mood,
    generatedSchedule: plan.generatedSchedule,
    createdAt: (plan.createdAt as Date).toISOString(),
    date: plan.date,
  };
}

router.get("/", requireAuth, async (req, res) => {
  const userId = req.session.userId!;

  const [[user], recentPlans, [prog]] = await Promise.all([
    db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1),
    db.select().from(plansTable).where(eq(plansTable.userId, userId)).orderBy(desc(plansTable.createdAt)).limit(5),
    db.select().from(progressTable).where(eq(progressTable.userId, userId)).limit(1),
  ]);

  if (!user) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const today = new Date().toISOString().split("T")[0];
  const todayPlan = recentPlans.find(p => p.date === today) || null;

  res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      branch: user.branch,
      year: user.year,
      semester: user.semester,
      createdAt: user.createdAt.toISOString(),
    },
    todayPlan: todayPlan ? serializePlan(todayPlan as unknown as Record<string, unknown>) : null,
    progress: prog ? {
      id: prog.id,
      userId: prog.userId,
      completedTasks: prog.completedTasks,
      studyHoursCompleted: prog.studyHoursCompleted,
      productivityScore: prog.productivityScore,
      studyStreak: prog.studyStreak,
      totalPlans: prog.totalPlans,
    } : {
      id: 0, userId, completedTasks: 0, studyHoursCompleted: 0, productivityScore: 0, studyStreak: 0, totalPlans: 0,
    },
    recentPlans: recentPlans.map(p => serializePlan(p as unknown as Record<string, unknown>)),
  });
});

export default router;
