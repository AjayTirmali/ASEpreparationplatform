import { NextRequest, NextResponse } from "next/server";
import { spawn } from "child_process";
import { mkdtempSync, writeFileSync, rmSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import { DSA_PROBLEMS } from "@/lib/data";
import { db } from "@/db";
import { dsaSubmissions } from "@/db/schema";

function runPython(code: string, input: string, timeoutMs = 4000): Promise<{ stdout: string; stderr: string; ms: number; ok: boolean }> {
  return new Promise((resolve) => {
    const dir = mkdtempSync(join(tmpdir(), "ase-"));
    const file = join(dir, "sol.py");
    writeFileSync(file, code);
    const start = Date.now();
    const child = spawn("python3", ["-I", "-E", file], { env: { PATH: process.env.PATH || "", PYTHONDONTWRITEBYTECODE: "1" } as unknown as NodeJS.ProcessEnv });
    let out = ""; let err = ""; let done = false;
    const finish = (ok: boolean) => {
      if (done) return; done = true;
      try { rmSync(dir, { recursive: true, force: true }); } catch {}
      resolve({ stdout: out.slice(0, 50000), stderr: err.slice(0, 2000), ms: Date.now() - start, ok });
    };
    const timer = setTimeout(() => { child.kill("SIGKILL"); err += "\n[Timeout] Execution exceeded 4 seconds."; finish(false); }, timeoutMs);
    child.stdout.on("data", (d) => { out += d.toString(); if (out.length > 50000) { child.kill("SIGKILL"); finish(false); } });
    child.stderr.on("data", (d) => { err += d.toString(); if (err.length > 5000) { child.kill("SIGKILL"); finish(false); } });
    child.on("error", (e) => { clearTimeout(timer); err += String(e); finish(false); });
    child.on("close", (code) => { clearTimeout(timer); finish(code === 0); });
    child.stdin.write(input);
    child.stdin.end();
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { problemId, code, mode } = body as { problemId: string; code: string; mode: "run" | "submit" };
  const problem = DSA_PROBLEMS.find(p => p.id === problemId);
  if (!problem) return NextResponse.json({ error: "Problem not found" }, { status: 404 });
  if (!code || code.length > 20000) return NextResponse.json({ error: "Invalid code" }, { status: 400 });

  const tests = mode === "submit" ? problem.tests : [{ input: problem.sampleInput, output: problem.sampleOutput }];
  const results = [];
  let passed = 0;
  let totalMs = 0;
  for (const t of tests) {
    const r = await runPython(code, t.input);
    totalMs += r.ms;
    const got = r.stdout.trim();
    const want = t.output.trim();
    const ok = r.ok && got === want;
    if (ok) passed++;
    results.push({ input: t.input, expected: want, got, ok, stderr: r.stderr, ms: r.ms });
  }
  const status = passed === tests.length ? "Accepted" : "Wrong Answer";
  if (mode === "submit") {
    await db.insert(dsaSubmissions).values({ problemId, code, status, passed, total: tests.length, timeMs: totalMs });
  }
  return NextResponse.json({ results, passed, total: tests.length, status, timeMs: totalMs });
}
