import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb, integer, boolean, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  fullName: text("full_name").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const tests = pgTable("tests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  status: text("status").notNull().default("pending"), // pending, in_progress, completed
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  answers: jsonb("answers"), // stores all test answers
  scores: jsonb("scores"), // stores section scores
  overallScore: decimal("overall_score", { precision: 3, scale: 1 }),
  proficiencyLevel: text("proficiency_level"), // A1, A2, B1, B2, C1, C2
  certificateId: varchar("certificate_id").unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  testId: varchar("test_id").references(() => tests.id),
  paystackReference: text("paystack_reference").notNull().unique(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  status: text("status").notNull().default("pending"), // pending, success, failed
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const testQuestions = pgTable("test_questions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  section: text("section").notNull(), // reading, listening, writing, speaking
  questionNumber: integer("question_number").notNull(),
  questionType: text("question_type").notNull(), // multiple_choice, essay, audio_response
  content: jsonb("content").notNull(), // question content, options, passages, etc.
  correctAnswer: text("correct_answer"),
  points: integer("points").notNull().default(1),
});

export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  fullName: true,
});

export const insertTestSchema = createInsertSchema(tests).pick({
  userId: true,
  answers: true,
  scores: true,
  overallScore: true,
  proficiencyLevel: true,
});

export const insertPaymentSchema = createInsertSchema(payments).pick({
  userId: true,
  testId: true,
  paystackReference: true,
  amount: true,
  status: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertTest = z.infer<typeof insertTestSchema>;
export type Test = typeof tests.$inferSelect;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type Payment = typeof payments.$inferSelect;
export type TestQuestion = typeof testQuestions.$inferSelect;
