import { Router, type IRouter } from "express";
import { eq, and, sql } from "drizzle-orm";
import { db, universitySubjectsTable } from "@workspace/db";
import {
  ListUniversitySubjectsQueryParams,
  ListUniversitySubjectsResponse,
  ListUniversitiesResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/universities", async (req, res): Promise<void> => {
  const rows = await db
    .selectDistinct({ universityName: universitySubjectsTable.universityName })
    .from(universitySubjectsTable)
    .orderBy(universitySubjectsTable.universityName);
  const names = rows.map((r) => r.universityName);
  res.json(ListUniversitiesResponse.parse(names));
});

router.get("/university-subjects", async (req, res): Promise<void> => {
  const query = ListUniversitySubjectsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const conditions = [];
  if (query.data.university) {
    conditions.push(eq(universitySubjectsTable.universityName, query.data.university));
  }
  if (query.data.course) {
    conditions.push(eq(universitySubjectsTable.courseName, query.data.course));
  }
  if (query.data.semester != null) {
    conditions.push(eq(universitySubjectsTable.semesterNum, query.data.semester));
  }

  const rows = conditions.length > 0
    ? await db.select().from(universitySubjectsTable).where(and(...conditions))
    : await db.select().from(universitySubjectsTable);

  res.json(ListUniversitySubjectsResponse.parse(rows.map((r) => ({
    id: r.id,
    universityName: r.universityName,
    courseName: r.courseName,
    semesterNum: r.semesterNum,
    subjectName: r.subjectName,
    syllabusUrl: r.syllabusUrl ?? null,
  }))));
});

export default router;
