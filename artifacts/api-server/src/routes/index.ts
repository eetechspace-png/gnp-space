import { Router, type IRouter } from "express";
import healthRouter from "./health";
import studentsRouter from "./students";
import coursesRouter from "./courses";
import subjectsRouter from "./subjects";
import progressRouter from "./progress";
import roadmapRouter from "./roadmap";

const router: IRouter = Router();

router.use(healthRouter);
router.use(studentsRouter);
router.use(coursesRouter);
router.use(subjectsRouter);
router.use(progressRouter);
router.use(roadmapRouter);

export default router;
