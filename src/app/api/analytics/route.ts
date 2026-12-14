import { NextResponse } from "next/server";
import { db } from "@/db";
import { dsaSubmissions, sqlAttempts, mcqAttempts, pseudoAttempts, speakingAttempts, writingAttempts, mockAttempts, interviewAttempts, activityLogs } from "@/db/schema";
import { desc } from "drizzle-orm";

export async function GET() {
  const [dsa, sql, mcq, pseudo, speak, write, mocks, iv, acts] = await Promise.all([
    db.select().from(dsaSubmissions).orderBy(desc(dsaSubmissions.id)).limit(500),
    db.select().from(sqlAttempts).orderBy(desc(sqlAttempts.id)).limit(500),
    db.select().from(mcqAttempts).orderBy(desc(mcqAttempts.id)).limit(500),
    db.select().from(pseudoAttempts).orderBy(desc(pseudoAttempts.id)).limit(500),
    db.select().from(speakingAttempts).orderBy(desc(speakingAttempts.id)).limit(200),
    db.select().from(writingAttempts).orderBy(desc(writingAttempts.id)).limit(200),
    db.select().from(mockAttempts).orderBy(desc(mockAttempts.id)).limit(100),
    db.select().from(interviewAttempts).orderBy(desc(interviewAttempts.id)).limit(200),
    db.select().from(activityLogs).orderBy(desc(activityLogs.id)).limit(500),
  ]);
  const acc = (arr: { correct?: boolean; status?: string }[], key: "correct" | "status") =>
    arr.length === 0 ? 0 : Math.round((arr.filter(a => key === "correct" ? a.correct : a.status === "Accepted").length / arr.length) * 100);
  const avg = (arr: { score: number }[]) => arr.length === 0 ? 0 : Math.round(arr.reduce((s, a) => s + a.score, 0) / arr.length);
  const dsaAcc = acc(dsa, "status");
  const sqlAcc = acc(sql, "correct");
  const mcqAcc = acc(mcq, "correct");
  const pseudoAcc = acc(pseudo, "correct");
  const speakAvg = avg(speak);
  const writeAvg = avg(write);
  const ivAvg = avg(iv);
  const aseReady = Math.round((dsaAcc * 0.35 + sqlAcc * 0.25 + mcqAcc * 0.2 + pseudoAcc * 0.1 + ((speakAvg + writeAvg) / 2) * 0.1));
  const advReady = Math.round((dsaAcc * 0.4 + sqlAcc * 0.3 + mcqAcc * 0.15 + pseudoAcc * 0.05 + ((speakAvg + writeAvg) / 2) * 0.1));
  const byDay: Record<string, number> = {};
  for (const a of acts) {
    const d = new Date(a.createdAt as unknown as string).toISOString().slice(0, 10);
    byDay[d] = (byDay[d] || 0) + a.minutes;
  }
  const days = Object.entries(byDay).sort().slice(-14);
  const weak: string[] = [];
  if (dsaAcc < 60) weak.push("DSA problem-solving");
  if (sqlAcc < 60) weak.push("SQL queries");
  if (mcqAcc < 60) weak.push("CS fundamentals");
  if (pseudoAcc < 60) weak.push("Pseudocode tracing");
  if (speakAvg < 60 && speak.length > 0) weak.push("Speaking fluency");
  if (writeAvg < 60 && write.length > 0) weak.push("Email writing");
  if (weak.length === 0) weak.push("Advanced DSA (Hard/Extreme)");
  return NextResponse.json({
    counts: { dsa: dsa.length, sql: sql.length, mcq: mcq.length, pseudo: pseudo.length, speak: speak.length, write: write.length, mocks: mocks.length, iv: iv.length },
    accuracy: { dsa: dsaAcc, sql: sqlAcc, mcq: mcqAcc, pseudo: pseudoAcc },
    averages: { speak: speakAvg, write: writeAvg, iv: ivAvg },
    readiness: { ase: aseReady, adv: advReady },
    activity: days,
    weak,
    recent: { dsa: dsa.slice(0, 8), sql: sql.slice(0, 8), mocks: mocks.slice(0, 8) },
  });
}
