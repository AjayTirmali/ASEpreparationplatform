import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { mcqAttempts, pseudoAttempts, speakingAttempts, writingAttempts, mockAttempts, interviewAttempts, activityLogs } from "@/db/schema";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { kind } = body;
  try {
    if (kind === "mcq") await db.insert(mcqAttempts).values({ questionId: body.questionId, selected: body.selected, correct: Boolean(body.correct) });
    else if (kind === "pseudo") await db.insert(pseudoAttempts).values({ questionId: body.questionId, answer: body.answer, correct: Boolean(body.correct) });
    else if (kind === "speaking") await db.insert(speakingAttempts).values({ taskId: body.taskId, transcript: body.transcript, score: Number(body.score) || 0, feedback: body.feedback || {} });
    else if (kind === "writing") await db.insert(writingAttempts).values({ taskId: body.taskId, content: body.content, score: Number(body.score) || 0, feedback: body.feedback || {} });
    else if (kind === "mock") await db.insert(mockAttempts).values({ mockId: body.mockId, score: Number(body.score) || 0, total: Number(body.total) || 0, durationSec: Number(body.durationSec) || 0, detail: body.detail || {} });
    else if (kind === "interview") await db.insert(interviewAttempts).values({ questionId: body.questionId, answer: body.answer, score: Number(body.score) || 0, feedback: body.feedback || {} });
    else if (kind === "activity") await db.insert(activityLogs).values({ kind: body.activityKind || "study", refId: body.refId || "", minutes: Number(body.minutes) || 1 });
    else return NextResponse.json({ error: "Unknown kind" }, { status: 400 });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: String((e as Error).message).slice(0, 500) }, { status: 500 });
  }
}
