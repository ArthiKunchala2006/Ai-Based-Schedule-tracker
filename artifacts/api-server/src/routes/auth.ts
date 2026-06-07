import { Router } from "express";
import bcrypt from "bcryptjs";
import { db, usersTable, progressTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { z } from "zod";

const router = Router();

const registerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
  branch: z.string().optional(),
  year: z.string().optional(),
  semester: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string(),
  password: z.string(),
});

router.post("/register", async (req, res) => {
  const parse = registerSchema.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const { name, email, password, branch, year, semester } = parse.data;

  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (existing.length > 0) {
    res.status(409).json({ error: "Email already in use" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const [user] = await db.insert(usersTable).values({
    name,
    email,
    passwordHash,
    branch: branch ?? null,
    year: year ?? null,
    semester: semester ?? null,
  }).returning();

  await db.insert(progressTable).values({
    userId: user.id,
    completedTasks: 0,
    studyHoursCompleted: 0,
    productivityScore: 0,
    studyStreak: 0,
    totalPlans: 0,
  });

  req.session.userId = user.id;

  res.status(201).json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      branch: user.branch,
      year: user.year,
      semester: user.semester,
      createdAt: user.createdAt.toISOString(),
    },
    message: "Registered successfully",
  });
});

router.post("/login", async (req, res) => {
  const parse = loginSchema.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const { email, password } = parse.data;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (!user) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  req.session.userId = user.id;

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
    message: "Logged in successfully",
  });
});

router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ message: "Logged out" });
  });
});

router.get("/me", async (req, res) => {
  if (!req.session?.userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  const [found] = await db.select().from(usersTable).where(eq(usersTable.id, req.session.userId)).limit(1);
  if (!found) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  res.json({
    id: found.id,
    name: found.name,
    email: found.email,
    branch: found.branch,
    year: found.year,
    semester: found.semester,
    createdAt: found.createdAt.toISOString(),
  });
});

export default router;
