import { Router, type IRouter } from "express";
import { quizCases } from "../data/quiz-cases";
import { quizCasesMember } from "../data/quiz-cases-member";

const router: IRouter = Router();

router.get("/quiz-cases", (req, res) => {
  const role = req.query["role"] as string | undefined;
  const cases = role === "member" ? quizCasesMember : quizCases;
  res.json(cases);
});

export default router;
