import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import {
  CreateStudentBody,
  CreateStudentResponse,
  GetStudentParams,
  GetStudentResponse,
  UpdateStudentParams,
  UpdateStudentBody,
  UpdateStudentResponse,
  ListStudentsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/students", async (req, res): Promise<void> => {
  const students = await db.select().from(usersTable).orderBy(usersTable.createdAt);
  res.json(ListStudentsResponse.parse(students.map((s) => ({
    id: s.id,
    fullName: s.fullName,
    phoneNumber: s.phoneNumber,
    currentStream: s.currentStream,
    targetCareer: s.targetCareer,
    createdAt: s.createdAt,
  }))));
});

router.post("/students", async (req, res): Promise<void> => {
  const parsed = CreateStudentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [student] = await db.insert(usersTable).values({
    fullName: parsed.data.fullName,
    phoneNumber: parsed.data.phoneNumber,
    currentStream: parsed.data.currentStream,
    targetCareer: parsed.data.targetCareer,
  }).returning();
  res.status(201).json(CreateStudentResponse.parse({
    id: student.id,
    fullName: student.fullName,
    phoneNumber: student.phoneNumber,
    currentStream: student.currentStream,
    targetCareer: student.targetCareer,
    createdAt: student.createdAt,
  }));
});

router.get("/students/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetStudentParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [student] = await db.select().from(usersTable).where(eq(usersTable.id, params.data.id));
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }
  res.json(GetStudentResponse.parse({
    id: student.id,
    fullName: student.fullName,
    phoneNumber: student.phoneNumber,
    currentStream: student.currentStream,
    targetCareer: student.targetCareer,
    createdAt: student.createdAt,
  }));
});

router.patch("/students/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateStudentParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateStudentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const updateData: Record<string, string> = {};
  if (parsed.data.fullName != null) updateData.fullName = parsed.data.fullName;
  if (parsed.data.phoneNumber != null) updateData.phoneNumber = parsed.data.phoneNumber;
  if (parsed.data.currentStream != null) updateData.currentStream = parsed.data.currentStream;
  if (parsed.data.targetCareer != null) updateData.targetCareer = parsed.data.targetCareer;

  const [student] = await db.update(usersTable).set(updateData).where(eq(usersTable.id, params.data.id)).returning();
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }
  res.json(UpdateStudentResponse.parse({
    id: student.id,
    fullName: student.fullName,
    phoneNumber: student.phoneNumber,
    currentStream: student.currentStream,
    targetCareer: student.targetCareer,
    createdAt: student.createdAt,
  }));
});

export default router;
