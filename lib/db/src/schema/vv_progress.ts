import { pgTable, uuid, text, boolean, integer, timestamp } from "drizzle-orm/pg-core";
import { vvUsers } from "./vv_users";

export const vvProgress = pgTable("vv_progress", {
  userId: uuid("user_id").primaryKey().references(() => vvUsers.id, { onDelete: "cascade" }),
  theoryStep: text("theory_step").notNull().default("intro"),
  theoryDone: boolean("theory_done").notNull().default(false),
  learnDone: boolean("learn_done").notNull().default(false),
  practiceDone: boolean("practice_done").notNull().default(false),
  freeDone: boolean("free_done").notNull().default(false),
  practiceCount: integer("practice_count").notNull().default(0),
  practiceAvgScore: integer("practice_avg_score").notNull().default(0),
  theoryStartedAt: timestamp("theory_started_at", { withTimezone: true }),
  theoryDoneAt: timestamp("theory_done_at", { withTimezone: true }),
  learnDoneAt: timestamp("learn_done_at", { withTimezone: true }),
  practiceDoneAt: timestamp("practice_done_at", { withTimezone: true }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type VvProgressRow = typeof vvProgress.$inferSelect;
