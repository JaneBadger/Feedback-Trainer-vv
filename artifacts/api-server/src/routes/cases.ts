import { Router, type IRouter } from "express";
import { CASES, getCaseById, getRandomCase } from "../data/cases";
import { GetCasesResponse, GetCaseParams, GetCaseResponse, GetRandomCaseResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/cases", (_req, res) => {
  const data = GetCasesResponse.parse(CASES);
  res.json(data);
});

router.get("/cases/random", (req, res) => {
  const excludeId = req.query["excludeId"] as string | undefined;
  const caseItem = getRandomCase(excludeId);
  const data = GetRandomCaseResponse.parse(caseItem);
  res.json(data);
});

router.get("/cases/:id", (req, res) => {
  const params = GetCaseParams.parse(req.params);
  const caseItem = getCaseById(params.id);
  if (!caseItem) {
    res.status(404).json({ error: "Case not found" });
    return;
  }
  const data = GetCaseResponse.parse(caseItem);
  res.json(data);
});

export default router;
