import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, coursesTable } from "@workspace/db";
import {
  ListCoursesQueryParams,
  ListCoursesResponse,
  GetCourseParams,
  GetCourseResponse,
  ListStreamsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/courses", async (req, res): Promise<void> => {
  const query = ListCoursesQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }
  const rows = query.data.stream
    ? await db.select().from(coursesTable).where(eq(coursesTable.stream, query.data.stream))
    : await db.select().from(coursesTable);
  res.json(ListCoursesResponse.parse(rows.map((r) => ({
    id: r.id,
    stream: r.stream,
    degreeName: r.degreeName,
    duration: r.duration,
    professions: r.professions,
  }))));
});

router.get("/streams", async (req, res): Promise<void> => {
  const rows = await db
    .select({
      name: coursesTable.stream,
      courseCount: sql<number>`cast(count(*) as int)`,
    })
    .from(coursesTable)
    .groupBy(coursesTable.stream)
    .orderBy(coursesTable.stream);
  res.json(ListStreamsResponse.parse(rows));
});

router.get("/courses/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetCourseParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, params.data.id));
  if (!course) {
    res.status(404).json({ error: "Course not found" });
    return;
  }
  res.json(GetCourseResponse.parse({
    id: course.id,
    stream: course.stream,
    degreeName: course.degreeName,
    duration: course.duration,
    professions: course.professions,
  }));
});

export default router;
