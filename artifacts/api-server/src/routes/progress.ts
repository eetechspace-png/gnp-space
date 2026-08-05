import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, studentProgressTable } from "@workspace/db";
import {
  CreateProgressBody,
  CreateProgressResponse,
  GetProgressByUserParams,
  GetProgressByUserResponse,
  UpdateProgressParams,
  UpdateProgressBody,
  UpdateProgressResponse,
  ListProgressResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/progress", async (req, res): Promise<void> => {
  const rows = await db.select().from(studentProgressTable);
  res.json(ListProgressResponse.parse(rows.map((r) => ({
    id: r.id,
    userId: r.userId,
    currentSemester: r.currentSemester,
    completedSubjects: r.completedSubjects ?? [],
  }))));
});

router.post("/progress", async (req, res): Promise<void> => {
  const parsed = CreateProgressBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [record] = await db.insert(studentProgressTable).values({
    userId: parsed.data.userId,
    currentSemester: parsed.data.currentSemester,
    completedSubjects: parsed.data.completedSubjects ?? [],
  }).returning();
  res.status(201).json(CreateProgressResponse.parse({
    id: record.id,
    userId: record.userId,
    currentSemester: record.currentSemester,
    completedSubjects: record.completedSubjects ?? [],
  }));
});

router.get("/progress/user/:userId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.userId) ? req.params.userId[0] : req.params.userId;
  const params = GetProgressByUserParams.safeParse({ userId: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [record] = await db
    .select()
    .from(studentProgressTable)
    .where(eq(studentProgressTable.userId, params.data.userId));
  if (!record) {
    res.status(404).json({ error: "Progress not found" });
    return;
  }
  res.json(GetProgressByUserResponse.parse({
    id: record.id,
    userId: record.userId,
    currentSemester: record.currentSemester,
    completedSubjects: record.completedSubjects ?? [],
  }));
});

router.patch("/progress/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateProgressParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateProgressBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const updateData: { currentSemester?: number; completedSubjects?: string[] } = {};
  if (parsed.data.currentSemester != null) updateData.currentSemester = parsed.data.currentSemester;
  if (parsed.data.completedSubjects != null) updateData.completedSubjects = parsed.data.completedSubjects;

  const [record] = await db
    .update(studentProgressTable)
    .set(updateData)
    .where(eq(studentProgressTable.id, params.data.id))
    .returning();
  if (!record) {
    res.status(404).json({ error: "Progress not found" });
    return;
  }
  res.json(UpdateProgressResponse.parse({
    id: record.id,
    userId: record.userId,
    currentSemester: record.currentSemester,
    completedSubjects: record.completedSubjects ?? [],
  }));
});

export default router;
