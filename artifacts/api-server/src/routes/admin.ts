import { Router, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { vvUsers, vvProgress } from "@workspace/db/schema";
import { eq, sql, count, desc } from "drizzle-orm";

const router = Router();

const ADMIN_KEYS = new Set([
  process.env.ADMIN_KEY ?? "vkusvill-admin-2025",
  "165Adepah",
]);

function checkKey(req: Request, res: Response): boolean {
  const key = req.query["key"] as string | undefined;
  if (!key || !ADMIN_KEYS.has(key)) {
    res.status(401).json({ error: "Unauthorized" });
    return false;
  }
  return true;
}

router.get("/admin/stats", async (req, res) => {
  if (!checkKey(req, res)) return;

  try {
    const [totalRow] = await db.select({ count: count() }).from(vvUsers);

    const [started] = await db
      .select({ count: count() })
      .from(vvProgress)
      .where(sql`${vvProgress.theoryStep} != 'intro'`);

    const [theoryDoneRow] = await db
      .select({ count: count() })
      .from(vvProgress)
      .where(eq(vvProgress.theoryDone, true));

    const [learnDoneRow] = await db
      .select({ count: count() })
      .from(vvProgress)
      .where(eq(vvProgress.learnDone, true));

    const [practiceDoneRow] = await db
      .select({ count: count() })
      .from(vvProgress)
      .where(eq(vvProgress.practiceDone, true));

    const [freeDoneRow] = await db
      .select({ count: count() })
      .from(vvProgress)
      .where(eq(vvProgress.freeDone, true));

    const byDepartment = await db
      .select({ department: vvUsers.department, count: count() })
      .from(vvUsers)
      .groupBy(vvUsers.department)
      .orderBy(desc(count()));

    const bySubdivision = await db
      .select({ subdivision: vvUsers.subdivision, count: count() })
      .from(vvUsers)
      .groupBy(vvUsers.subdivision)
      .orderBy(desc(count()));

    const byRole = await db
      .select({ role: vvUsers.role, count: count() })
      .from(vvUsers)
      .groupBy(vvUsers.role);

    const recentUsers = await db
      .select({
        id: vvUsers.id,
        name: vvUsers.name,
        email: vvUsers.email,
        department: vvUsers.department,
        subdivision: vvUsers.subdivision,
        role: vvUsers.role,
        createdAt: vvUsers.createdAt,
        lastActive: vvUsers.lastActive,
        theoryStep: vvProgress.theoryStep,
        theoryDone: vvProgress.theoryDone,
        learnDone: vvProgress.learnDone,
        practiceDone: vvProgress.practiceDone,
        freeDone: vvProgress.freeDone,
        practiceCount: vvProgress.practiceCount,
        practiceAvgScore: vvProgress.practiceAvgScore,
      })
      .from(vvUsers)
      .innerJoin(vvProgress, eq(vvUsers.id, vvProgress.userId))
      .orderBy(desc(vvUsers.createdAt))
      .limit(100);

    const registrationsOverTime = await db.execute(sql`
      SELECT 
        DATE_TRUNC('day', created_at) AS day,
        COUNT(*) AS count
      FROM vv_users
      GROUP BY day
      ORDER BY day ASC
    `);

    const avgScores = await db
      .select({ avg: sql<number>`AVG(${vvProgress.practiceAvgScore})` })
      .from(vvProgress)
      .where(sql`${vvProgress.practiceCount} > 0`);

    return res.json({
      total: Number(totalRow.count),
      funnel: {
        registered: Number(totalRow.count),
        started: Number(started.count),
        theoryDone: Number(theoryDoneRow.count),
        learnDone: Number(learnDoneRow.count),
        practiceDone: Number(practiceDoneRow.count),
        freeDone: Number(freeDoneRow.count),
      },
      byDepartment: byDepartment.map((r) => ({ name: r.department, count: Number(r.count) })),
      bySubdivision: bySubdivision.map((r) => ({ name: r.subdivision, count: Number(r.count) })),
      byRole: byRole.map((r) => ({ role: r.role, count: Number(r.count) })),
      recentUsers,
      registrationsOverTime: (registrationsOverTime.rows as Array<{ day: string; count: string }>).map((r) => ({
        day: r.day,
        count: Number(r.count),
      })),
      avgPracticeScore: Number(avgScores[0]?.avg ?? 0),
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching admin stats");
    return res.status(500).json({ error: "Ошибка получения статистики" });
  }
});

export default router;
