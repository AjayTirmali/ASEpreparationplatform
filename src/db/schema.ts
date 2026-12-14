import { pgTable, serial, text, integer, boolean, timestamp, jsonb, real } from "drizzle-orm/pg-core";

export const profiles = pgTable("profiles", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().default("Candidate"),
  targetRole: text("target_role").notNull().default("ASE"),
  dailyGoalMinutes: integer("daily_goal_minutes").notNull().default(180),
  diagnosticDone: boolean("diagnostic_done").notNull().default(false),
  diagnostic: jsonb("diagnostic").default({}),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const dsaSubmissions = pgTable("dsa_submissions", {
  id: serial("id").primaryKey(),
  problemId: text("problem_id").notNull(),
  code: text("code").notNull(),
  status: text("status").notNull(),
  passed: integer("passed").notNull().default(0),
  total: integer("total").notNull().default(0),
  timeMs: integer("time_ms").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const sqlAttempts = pgTable("sql_attempts", {
  id: serial("id").primaryKey(),
  exerciseId: text("exercise_id").notNull(),
  query: text("query").notNull(),
  correct: boolean("correct").notNull().default(false),
  execMs: integer("exec_ms").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const mcqAttempts = pgTable("mcq_attempts", {
  id: serial("id").primaryKey(),
  questionId: text("question_id").notNull(),
  selected: text("selected").notNull(),
  correct: boolean("correct").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const pseudoAttempts = pgTable("pseudo_attempts", {
  id: serial("id").primaryKey(),
  questionId: text("question_id").notNull(),
  answer: text("answer").notNull(),
  correct: boolean("correct").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const speakingAttempts = pgTable("speaking_attempts", {
  id: serial("id").primaryKey(),
  taskId: text("task_id").notNull(),
  transcript: text("transcript").notNull(),
  score: integer("score").notNull().default(0),
  feedback: jsonb("feedback").default({}),
  createdAt: timestamp("created_at").defaultNow(),
});

export const writingAttempts = pgTable("writing_attempts", {
  id: serial("id").primaryKey(),
  taskId: text("task_id").notNull(),
  content: text("content").notNull(),
  score: integer("score").notNull().default(0),
  feedback: jsonb("feedback").default({}),
  createdAt: timestamp("created_at").defaultNow(),
});

export const mockAttempts = pgTable("mock_attempts", {
  id: serial("id").primaryKey(),
  mockId: text("mock_id").notNull(),
  score: integer("score").notNull().default(0),
  total: integer("total").notNull().default(0),
  durationSec: integer("duration_sec").notNull().default(0),
  detail: jsonb("detail").default({}),
  createdAt: timestamp("created_at").defaultNow(),
});

export const interviewAttempts = pgTable("interview_attempts", {
  id: serial("id").primaryKey(),
  questionId: text("question_id").notNull(),
  answer: text("answer").notNull(),
  score: integer("score").notNull().default(0),
  feedback: jsonb("feedback").default({}),
  createdAt: timestamp("created_at").defaultNow(),
});

export const activityLogs = pgTable("activity_logs", {
  id: serial("id").primaryKey(),
  kind: text("kind").notNull(),
  refId: text("ref_id").notNull(),
  minutes: integer("minutes").notNull().default(1),
  createdAt: timestamp("created_at").defaultNow(),
});

export const studyTasks = pgTable("study_tasks", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  minutes: integer("minutes").notNull().default(30),
  done: boolean("done").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
});
