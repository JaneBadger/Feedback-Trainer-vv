import { pgTable, uuid, text, timestamp } from "drizzle-orm/pg-core";

export const vvUsers = pgTable("vv_users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  department: text("department").notNull(),
  subdivision: text("subdivision").notNull(),
  role: text("role").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  lastActive: timestamp("last_active", { withTimezone: true }).notNull().defaultNow(),
});

export type VvUser = typeof vvUsers.$inferSelect;
export type NewVvUser = typeof vvUsers.$inferInsert;
