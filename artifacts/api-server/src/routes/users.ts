import { Router, type IRouter } from "express";
import { z } from "zod";
import { db } from "@workspace/db";
import { vvUsers, vvProgress } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

const RegisterBody = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  department: z.string().min(1),
  subdivision: z.string().min(1),
  role: z.enum(["leader", "member"]),
});

const ProgressBody = z.object({
  theoryStep: z.string().optional(),
  theoryDone: z.boolean().optional(),
  learnDone: z.boolean().optional(),
  practiceDone: z.boolean().optional(),
  freeDone: z.boolean().optional(),
  practiceCount: z.number().optional(),
  practiceAvgScore: z.number().optional(),
});

router.post("/users/register", async (req, res) => {
  try {
    const body = RegisterBody.parse(req.body);

    const existing = await db
      .select()
      .from(vvUsers)
      .where(eq(vvUsers.email, body.email))
      .limit(1);

    if (existing.length > 0) {
      const user = existing[0];
      await db
        .update(vvUsers)
        .set({ lastActive: new Date(), role: body.role })
        .where(eq(vvUsers.id, user.id));
      return res.json({ userId: user.id, existed: true });
    }

    const [user] = await db.insert(vvUsers).values(body).returning({ id: vvUsers.id });

    await db.insert(vvProgress).values({ userId: user.id });

    req.log.info({ userId: user.id }, "User registered");
    return res.status(201).json({ userId: user.id, existed: false });
  } catch (err) {
    req.log.error({ err }, "Error registering user");
    return res.status(500).json({ error: "Ошибка регистрации" });
  }
});

router.patch("/users/:id/progress", async (req, res) => {
  try {
    const { id } = req.params;
    const body = ProgressBody.parse(req.body);

    const existing = await db
      .select()
      .from(vvProgress)
      .where(eq(vvProgress.userId, id))
      .limit(1);

    if (existing.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    const now = new Date();
    const current = existing[0];
    const patch: Partial<typeof vvProgress.$inferInsert> = {
      updatedAt: now,
    };

    if (body.theoryStep !== undefined) patch.theoryStep = body.theoryStep;

    if (body.theoryDone !== undefined) {
      patch.theoryDone = body.theoryDone;
      if (body.theoryDone && !current.theoryDoneAt) patch.theoryDoneAt = now;
    }

    if (body.learnDone !== undefined) {
      patch.learnDone = body.learnDone;
      if (body.learnDone && !current.learnDoneAt) patch.learnDoneAt = now;
    }

    if (body.practiceDone !== undefined) {
      patch.practiceDone = body.practiceDone;
      if (body.practiceDone && !current.practiceDoneAt) patch.practiceDoneAt = now;
    }

    if (body.freeDone !== undefined) patch.freeDone = body.freeDone;
    if (body.practiceCount !== undefined) patch.practiceCount = body.practiceCount;
    if (body.practiceAvgScore !== undefined) patch.practiceAvgScore = body.practiceAvgScore;

    if (!current.theoryStartedAt && body.theoryStep && body.theoryStep !== "intro") {
      patch.theoryStartedAt = now;
    }

    await db.update(vvProgress).set(patch).where(eq(vvProgress.userId, id));
    await db.update(vvUsers).set({ lastActive: now }).where(eq(vvUsers.id, id));

    return res.json({ ok: true });
  } catch (err) {
    req.log.error({ err }, "Error updating progress");
    return res.status(500).json({ error: "Ошибка обновления" });
  }
});

export default router;
