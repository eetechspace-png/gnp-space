import { pgTable, serial, integer, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const studentProgressTable = pgTable("student_progress", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  currentSemester: integer("current_semester").notNull().default(1),
  completedSubjects: text("completed_subjects").array().notNull().default([]),
});

export const insertStudentProgressSchema = createInsertSchema(studentProgressTable).omit({ id: true });
export type InsertStudentProgress = z.infer<typeof insertStudentProgressSchema>;
export type StudentProgress = typeof studentProgressTable.$inferSelect;
