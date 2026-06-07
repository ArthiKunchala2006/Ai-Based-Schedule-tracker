import { Router } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { requireAuth } from "../middlewares/auth";

const router = Router();

const profileUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  branch: z.string().optional(),
  year: z.string().optional(),
  semester: z.string().optional(),
});

router.get("/", requireAuth, async (req, res) => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.session.userId!)).limit(1);
  if (!user) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    branch: user.branch,
    year: user.year,
    semester: user.semester,
  });
});

router.patch("/", requireAuth, async (req, res) => {
  const parse = profileUpdateSchema.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const updates: Record<string, string> = {};
  if (parse.data.name) updates.name = parse.data.name;
  if (parse.data.branch !== undefined) updates.branch = parse.data.branch;
  if (parse.data.year !== undefined) updates.year = parse.data.year;
  if (parse.data.semester !== undefined) updates.semester = parse.data.semester;

  const [user] = await db.update(usersTable).set(updates).where(eq(usersTable.id, req.session.userId!)).returning();
  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    branch: user.branch,
    year: user.year,
    semester: user.semester,
  });
});

export default router;
