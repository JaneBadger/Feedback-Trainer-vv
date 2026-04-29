import { Router, type IRouter } from "express";
import { quizCases } from "../data/quiz-cases";

const router: IRouter = Router();

router.get("/quiz-cases", (_req, res) => {
  res.json(quizCases);
});

export default router;
