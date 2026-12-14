import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { profiles } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  const rows = await db.select().from(profiles).where(eq(profiles.id, 1)).limit(1);
  if (!rows[0]) {
    const [p] = await db.insert(profiles).values({ id: 1, name: "Candidate", targetRole: "ASE" }).returning();
    return NextResponse.json({ profile: p });
  }
  return NextResponse.json({ profile: rows[0] });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const patch: Record<string, unknown> = { updatedAt: new Date() };
  if (body.name) patch.name = String(body.name).slice(0, 80);
  if (body.targetRole) patch.targetRole = body.targetRole === "Advanced ASE" ? "Advanced ASE" : "ASE";
  if (body.dailyGoalMinutes) patch.dailyGoalMinutes = Math.min(600, Math.max(15, Number(body.dailyGoalMinutes)));
  if (body.diagnostic) { patch.diagnostic = body.diagnostic; patch.diagnosticDone = true; }
  if (body.diagnosticDone !== undefined) patch.diagnosticDone = Boolean(body.diagnosticDone);
  await db.update(profiles).set(patch).where(eq(profiles.id, 1));
  const rows = await db.select().from(profiles).where(eq(profiles.id, 1)).limit(1);
  return NextResponse.json({ profile: rows[0] });
}
