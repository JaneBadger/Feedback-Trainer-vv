import { Router, type IRouter } from "express";
import healthRouter from "./health";
import casesRouter from "./cases";
import feedbackRouter from "./feedback";
import quizRouter from "./quiz";
import usersRouter from "./users";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(casesRouter);
router.use(feedbackRouter);
router.use(quizRouter);
router.use(usersRouter);
router.use(adminRouter);

export default router;
