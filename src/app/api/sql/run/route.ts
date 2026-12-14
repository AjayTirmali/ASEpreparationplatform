import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/db";
import { SQL_EXERCISES } from "@/lib/data";
import { db } from "@/db";
import { sqlAttempts } from "@/db/schema";

const FORBIDDEN = /\b(insert|update|delete|drop|alter|create|truncate|grant|revoke|copy|call|do)\b/i;

function normalize(rows: Record<string, unknown>[], cols: string[]): string[][] {
  return rows.map(r => cols.map(c => {
    const v = r[c];
    if (v === null || v === undefined) return "NULL";
    if (v instanceof Date) return v.toISOString().slice(0, 10);
    if (typeof v === "number") return Number.isInteger(v) ? String(v) : String(Math.round(v * 100) / 100);
    return String(v);
  }));
}

async function runQuery(query: string) {
  const client = await pool.connect();
  const start = Date.now();
  try {
    await client.query("BEGIN");
    await client.query("SET LOCAL statement_timeout = 5000");
    await client.query("SET LOCAL transaction_read_only = on");
    const res = await client.query(query);
    await client.query("ROLLBACK");
    const cols = (res.fields || []).map((f: { name: string }) => f.name);
    return { cols, rows: res.rows as Record<string, unknown>[], ms: Date.now() - start, error: "" as string };
  } catch (e) {
    try { await client.query("ROLLBACK"); } catch {}
    return { cols: [] as string[], rows: [] as Record<string, unknown>[], ms: Date.now() - start, error: String((e as Error).message).slice(0, 1500) };
  } finally {
    client.release();
  }
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { exerciseId, query, mode } = body as { exerciseId: string; query: string; mode: "run" | "submit" };
  const ex = SQL_EXERCISES.find(e => e.id === exerciseId);
  if (!ex) return NextResponse.json({ error: "Exercise not found" }, { status: 404 });
  const q = (query || "").trim();
  if (!q) return NextResponse.json({ error: "Empty query" }, { status: 400 });
  if (!/^\s*select\b/i.test(q) && !/^\s*with\b/i.test(q)) return NextResponse.json({ error: "Only SELECT / WITH queries are allowed in the lab." }, { status: 400 });
  if (FORBIDDEN.test(q)) return NextResponse.json({ error: "Write operations are blocked in the SQL laboratory." }, { status: 400 });

  const candidate = await runQuery(q);
  if (candidate.error) return NextResponse.json({ ...candidate, correct: false, expectedCols: [], expectedRows: [] });

  if (mode === "run") {
    return NextResponse.json({ ...candidate, correct: null, expectedCols: [], expectedRows: [] });
  }

  const expected = await runQuery(ex.reference);
  const expCols = expected.cols.map(c => c.toLowerCase());
  const gotCols = candidate.cols.map(c => c.toLowerCase());
  const colsMatch = JSON.stringify(expCols) === JSON.stringify(gotCols);
  const expRows = normalize(expected.rows, expected.cols);
  const gotRows = normalize(candidate.rows, candidate.cols);
  const rowsMatch = JSON.stringify(expRows) === JSON.stringify(gotRows);
  const correct = colsMatch && rowsMatch;

  await db.insert(sqlAttempts).values({ exerciseId, query: q, correct, execMs: candidate.ms });
  return NextResponse.json({ ...candidate, correct, expectedCols: expected.cols, expectedRows: expRows, colsMatch, rowsMatch });
}
