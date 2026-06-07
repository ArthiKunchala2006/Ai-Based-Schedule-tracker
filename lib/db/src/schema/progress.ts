import { pgTable, serial, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const progressTable = pgTable("progress", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().unique(),
  completedTasks: integer("completed_tasks").notNull().default(0),
  studyHoursCompleted: real("study_hours_completed").notNull().default(0),
  productivityScore: integer("productivity_score").notNull().default(0),
  studyStreak: integer("study_streak").notNull().default(0),
  totalPlans: integer("total_plans").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertProgressSchema = createInsertSchema(progressTable).omit({ id: true, updatedAt: true });
export type InsertProgress = z.infer<typeof insertProgressSchema>;
export type Progress = typeof progressTable.$inferSelect;
