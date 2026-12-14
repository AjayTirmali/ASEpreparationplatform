"use client";
import { use, useState } from "react";
import Link from "next/link";
import { DSA_PROBLEMS } from "@/lib/data";
import { Play, Send, Lightbulb, Eye, EyeOff, ChevronLeft, CheckCircle2, XCircle, Timer } from "lucide-react";

interface Result { input: string; expected: string; got: string; ok: boolean; stderr: string; ms: number; }

export default function DSAWorkspace({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const problem = DSA_PROBLEMS.find(p => p.id === id);
  const [code, setCode] = useState(problem?.solution ? "" : "");
  const [results, setResults] = useState<Result[]>([]);
  const [status, setStatus] = useState("");
  const [timeMs, setTimeMs] = useState(0);
  const [busy, setBusy] = useState(false);
  const [hintIdx, setHintIdx] = useState(-1);
  const [showSolution, setShowSolution] = useState(false);
  const [showExplain, setShowExplain] = useState(false);
  const [starter, setStarter] = useState(true);

  if (!problem) return <div className="text-center text-slate-500">Problem not found. <Link href="/dsa" className="text-cyan-400 underline">Back to DSA</Link></div>;

  const starterCode = `import sys\ndef solve():\n    data = sys.stdin.read().strip().split()\n    if not data:\n        return\n    # TODO: implement your solution\n    pass\nsolve()`;
  const shownCode = starter && code === "" ? starterCode : code;

  const run = async (mode: "run" | "submit") => {
    setBusy(true); setResults([]); setStatus("");
    const res = await fetch("/api/dsa/run", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ problemId: problem.id, code: shownCode, mode }) });
    const data = await res.json();
    setResults(data.results || []); setStatus(data.status || ""); setTimeMs(data.timeMs || 0);
    setBusy(false);
    if (mode === "submit") fetch("/api/attempts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "activity", activityKind: "dsa", refId: problem.id, minutes: 5 }) });
  };

  return (
    <div className="anim-fade-up space-y-5">
      <Link href="/dsa" className="flex items-center gap-1 text-sm text-slate-400 hover:text-white"><ChevronLeft className="h-4 w-4" /> All problems</Link>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-cyan-400/10 px-2.5 py-1 text-[11px] font-bold text-cyan-300">Level {problem.level}</span>
              <span className="rounded-full bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-slate-300">{problem.difficulty}</span>
              <span className="rounded-full bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-slate-300">{problem.pattern}</span>
              <span className="rounded-full bg-slate-800 px-2.5 py-1 text-[11px] text-slate-500">{problem.source}</span>
            </div>
            <h1 className="mt-3 text-2xl font-black text-white">{problem.title}</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{problem.statement}</p>
            <div className="mt-4 grid gap-3 text-xs">
              <div className="rounded-xl bg-slate-950/60 p-3"><p className="font-bold text-slate-400">Input format</p><p className="mt-1 text-slate-300">{problem.inputFormat}</p></div>
              <div className="rounded-xl bg-slate-950/60 p-3"><p className="font-bold text-slate-400">Output format</p><p className="mt-1 text-slate-300">{problem.outputFormat}</p></div>
              <div className="rounded-xl bg-slate-950/60 p-3"><p className="font-bold text-slate-400">Constraints</p><p className="mt-1 text-slate-300">{problem.constraints}</p></div>
              <div className="rounded-xl bg-slate-950/60 p-3"><p className="font-bold text-slate-400">Expected complexity</p><p className="mt-1 text-cyan-300">{problem.complexity}</p></div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3"><p className="font-bold text-emerald-300">Sample Input</p><pre className="code-font mt-1 whitespace-pre-wrap text-slate-300">{problem.sampleInput}</pre></div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3"><p className="font-bold text-emerald-300">Sample Output</p><pre className="code-font mt-1 whitespace-pre-wrap text-slate-300">{problem.sampleOutput}</pre></div>
            </div>
            <p className="mt-3 rounded-xl bg-cyan-400/5 p-3 text-xs text-slate-400"><span className="font-bold text-cyan-300">Explanation:</span> {problem.explanation}</p>
            <div className="mt-3 flex flex-wrap gap-1">{problem.tags.map(t => <span key={t} className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">{t}</span>)}</div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <h2 className="flex items-center gap-2 font-bold text-white"><Lightbulb className="h-4 w-4 text-amber-400" /> Hint-first teaching</h2>
            <p className="mt-1 text-xs text-slate-500">Hints unlock progressively. The full solution stays hidden until you request it.</p>
            <div className="mt-3 space-y-2">
              {problem.hints.map((h, i) => (
                <div key={i} className="rounded-xl border border-slate-800 bg-slate-950/50 p-3">
                  {hintIdx >= i ? <p className="text-xs text-slate-300"><span className="font-bold text-amber-300">Hint {i + 1}:</span> {h}</p>
                    : <button onClick={() => setHintIdx(i)} className="text-xs font-semibold text-amber-300 hover:underline">Reveal Hint {i + 1}</button>}
                </div>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <button onClick={() => setShowSolution(!showSolution)} className="flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700">{showSolution ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />} {showSolution ? "Hide solution" : "Request full solution"}</button>
              {showSolution && <button onClick={() => setShowExplain(!showExplain)} className="rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700">Explain solution</button>}
            </div>
            {showSolution && <pre className="code-font mt-3 overflow-x-auto rounded-xl bg-slate-950 p-4 text-xs leading-relaxed text-emerald-200">{problem.solution}</pre>}
            {showExplain && <p className="mt-2 rounded-xl bg-cyan-400/5 p-3 text-xs text-slate-300">{problem.solutionExplain}</p>}
            <p className="mt-3 text-xs text-slate-500">Related: {problem.related.map(r => { const rp = DSA_PROBLEMS.find(x => x.id === r); return rp ? <Link key={r} href={`/dsa/${r}`} className="mr-2 text-cyan-400 hover:underline">{rp.title}</Link> : null; })}</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-bold text-white">Python 3 Workspace <span className="ml-2 rounded-md bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">sandboxed · 4s limit</span></p>
              <div className="flex gap-2">
                <button onClick={() => run("run")} disabled={busy} className="flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-2 text-xs font-bold text-white hover:bg-slate-700 disabled:opacity-50"><Play className="h-3 w-3" /> Run</button>
                <button onClick={() => run("submit")} disabled={busy} className="flex items-center gap-1 rounded-lg bg-gradient-to-r from-cyan-400 to-violet-500 px-3 py-2 text-xs font-bold text-slate-950 disabled:opacity-50"><Send className="h-3 w-3" /> Submit</button>
              </div>
            </div>
            <textarea value={shownCode} onChange={e => { setCode(e.target.value); setStarter(false); }} spellCheck={false}
              className="code-font h-80 w-full resize-y rounded-xl border border-slate-700 bg-slate-950 p-4 text-[13px] leading-relaxed text-slate-100 focus:border-cyan-400/50 focus:outline-none" />
            <p className="mt-2 text-[11px] text-slate-500">Reads from stdin, writes to stdout. Code runs in an isolated subprocess — never in the app server.</p>
          </div>

          {(results.length > 0 || status) && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
              <div className="flex items-center justify-between">
                <p className="font-bold text-white">{status || "Test results"}</p>
                <span className="flex items-center gap-1 text-xs text-slate-400"><Timer className="h-3 w-3" /> {timeMs} ms</span>
              </div>
              <div className="mt-3 space-y-2">
                {results.map((r, i) => (
                  <div key={i} className={`rounded-xl border p-3 ${r.ok ? "border-emerald-400/30 bg-emerald-400/5" : "border-rose-400/30 bg-rose-400/5"}`}>
                    <p className="flex items-center gap-2 text-xs font-bold">{r.ok ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <XCircle className="h-4 w-4 text-rose-400" />} Test {i + 1} · {r.ms} ms</p>
                    <pre className="code-font mt-1 text-[11px] text-slate-400">Input: {r.input || "(empty)"}</pre>
                    <pre className="code-font text-[11px] text-slate-400">Expected: {r.expected || "(empty)"} · Got: {r.got || "(empty)"}</pre>
                    {r.stderr && <pre className="code-font mt-1 whitespace-pre-wrap text-[11px] text-rose-300">{r.stderr}</pre>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
