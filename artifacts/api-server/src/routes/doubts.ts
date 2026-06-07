import { Router } from "express";
import { db, doubtsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";
import { requireAuth } from "../middlewares/auth";

const router = Router();

const createDoubtSchema = z.object({
  subject: z.string().min(1).max(100),
  topic: z.string().min(1).max(200),
});

router.post("/", requireAuth, async (req, res) => {
  const parse = createDoubtSchema.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const { subject, topic } = parse.data;
  const [doubt] = await db
    .insert(doubtsTable)
    .values({ userId: req.session.userId!, subject, topic })
    .returning();
  res.status(201).json({
    id: doubt.id,
    subject: doubt.subject,
    topic: doubt.topic,
    searchDate: doubt.searchDate.toISOString(),
  });
});

router.get("/", requireAuth, async (req, res) => {
  const doubts = await db
    .select()
    .from(doubtsTable)
    .where(eq(doubtsTable.userId, req.session.userId!))
    .orderBy(desc(doubtsTable.searchDate))
    .limit(5);
  res.json(
    doubts.map((d) => ({
      id: d.id,
      subject: d.subject,
      topic: d.topic,
      searchDate: d.searchDate.toISOString(),
    })),
  );
});

export default router;
