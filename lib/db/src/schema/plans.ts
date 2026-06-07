import { pgTable, text, serial, integer, timestamp, date, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const plansTable = pgTable("daily_plans", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  studyHours: integer("study_hours").notNull(),
  selectedSubjects: text("selected_subjects").array().notNull(),
  difficultSubject: text("difficult_subject"),
  examSubject: text("exam_subject"),
  examDate: date("exam_date", { mode: "string" }),
  mood: text("mood").notNull(),
  generatedSchedule: jsonb("generated_schedule").notNull(),
  date: date("date", { mode: "string" }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertPlanSchema = createInsertSchema(plansTable).omit({ id: true, createdAt: true });
export type InsertPlan = z.infer<typeof insertPlanSchema>;
export type Plan = typeof plansTable.$inferSelect;
