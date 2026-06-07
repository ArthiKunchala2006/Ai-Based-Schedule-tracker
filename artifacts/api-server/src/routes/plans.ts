import { Router } from "express";
import { db, plansTable, progressTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";
import { requireAuth } from "../middlewares/auth";
import { generateSchedule } from "../lib/scheduleGenerator";

const router = Router();

const planInputSchema = z.object({
  studyHours: z.number().int().min(1).max(12),
  selectedSubjects: z.array(z.string()).min(1),
  difficultSubject: z.string().nullable().optional(),
  examSubject: z.string().nullable().optional(),
  examDate: z.string().nullable().optional(),
  mood: z.enum(["happy", "neutral", "tired", "stressed"]),
});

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
  const plans = await db
    .select()
    .from(plansTable)
    .where(eq(plansTable.userId, req.session.userId!))
    .orderBy(desc(plansTable.createdAt))
    .limit(20);
  res.json(plans.map(serializePlan));
});

router.post("/", requireAuth, async (req, res) => {
  const parse = planInputSchema.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const data = parse.data;
  const schedule = generateSchedule({
    studyHours: data.studyHours,
    selectedSubjects: data.selectedSubjects,
    difficultSubject: data.difficultSubject,
    examSubject: data.examSubject,
    examDate: data.examDate,
    mood: data.mood,
  });

  const today = new Date().toISOString().split("T")[0];
  const [plan] = await db
    .insert(plansTable)
    .values({
      userId: req.session.userId!,
      studyHours: data.studyHours,
      selectedSubjects: data.selectedSubjects,
      difficultSubject: data.difficultSubject ?? null,
      examSubject: data.examSubject ?? null,
      examDate: data.examDate ?? null,
      mood: data.mood,
      generatedSchedule: schedule,
      date: today,
    })
    .returning();

  // Update total plans in progress
  const [existing] = await db
    .select()
    .from(progressTable)
    .where(eq(progressTable.userId, req.session.userId!))
    .limit(1);
  if (existing) {
    await db
      .update(progressTable)
      .set({ totalPlans: existing.totalPlans + 1 })
      .where(eq(progressTable.userId, req.session.userId!));
  }

  res.status(201).json(serializePlan(plan as unknown as Record<string, unknown>));
});

router.get("/:id", requireAuth, async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid plan ID" });
    return;
  }
  const [plan] = await db
    .select()
    .from(plansTable)
    .where(eq(plansTable.id, id))
    .limit(1);
  if (!plan || plan.userId !== req.session.userId) {
    res.status(404).json({ error: "Plan not found" });
    return;
  }
  res.json(serializePlan(plan as unknown as Record<string, unknown>));
});

export default router;
