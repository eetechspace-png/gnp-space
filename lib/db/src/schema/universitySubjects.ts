import { pgTable, text, serial, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const universitySubjectsTable = pgTable("university_subjects", {
  id: serial("id").primaryKey(),
  universityName: text("university_name").notNull(),
  courseName: text("course_name").notNull(),
  semesterNum: integer("semester_num").notNull(),
  subjectName: text("subject_name").notNull(),
  syllabusUrl: text("syllabus_url"),
});

export const insertUniversitySubjectSchema = createInsertSchema(universitySubjectsTable).omit({ id: true });
export type InsertUniversitySubject = z.infer<typeof insertUniversitySubjectSchema>;
export type UniversitySubject = typeof universitySubjectsTable.$inferSelect;
