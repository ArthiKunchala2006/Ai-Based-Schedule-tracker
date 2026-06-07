import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const doubtsTable = pgTable("doubts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  subject: text("subject").notNull(),
  topic: text("topic").notNull(),
  searchDate: timestamp("search_date", { withTimezone: true }).notNull().defaultNow(),
});

export type Doubt = typeof doubtsTable.$inferSelect;
