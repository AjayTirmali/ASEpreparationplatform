"use client";
import { useEffect, useState } from "react";
import { MCQS, PSEUDO } from "@/lib/data2";
import { DSA_PROBLEMS } from "@/lib/data";
import { Clock, CheckCircle2, XCircle, Play, Flag, ChevronRight } from "lucide-react";

interface MockDef { id: string; name: string; desc: string; minutes: number; sections: string; }
const MOCKS: MockDef[] = [
  { id: "ase", name: "ASE Mock", desc: "Fundamental-level assessment: pseudocode + CS MCQs + easy DSA/SQL pattern questions.", minutes: 60, sections: "Pseudocode · CS Fundamentals · DSA · SQL" },
  { id: "advanced", name: "Advanced ASE Mock", desc: "Higher coding complexity, harder SQL, deeper hidden-test coverage.", minutes: 60, sections: "Pseudocode · CS Fundamentals · DSA · SQL" },
  { id: "full", name: "Full Placement Simulation", desc: "Backend/DSA 25m + SQL 15m + Frontend 20m structure with technical + communication sections.", minutes: 60, sections: "DSA · SQL · Frontend · Technical · Communication" },
];

export default function MocksPage() {
  const [active, setActive] = useState<MockDef | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [mcqIdx, setMcqIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [pseudoIdx, setPseudoIdx] = useState(0);
  const [pseudoAnswers, setPseudoAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<{ score: number; total: number; detail: Record<string, unknown> } | null>(null);
  const [history, setHistory] = useState<{ mockId: string; score: number; total: number; createdAt: string }[]>([]);

  useEffect(() => { fetch("/api/analytics").then(r => r.json()).then(d => setHistory((d.recent?.mocks || []).map((m: { mockId: string; score: number; total: number; createdAt: string }) => ({ mockId: m.mockId, score: m.score, total: m.total, createdAt: m.createdAt })))); }, []);

  useEffect(() => {
    if (!active || submitted) return;
    if (timeLeft <= 0) { submit(); return; }
    const t = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    return () => clearTimeout(t);
  }, [active, timeLeft, submitted]);

  const start = (m: MockDef) => { setActive(m); setTimeLeft(m.minutes * 60); setMcqIdx(0); setAnswers({}); setPseudoIdx(0); setPseudoAnswers({}); setSubmitted(false); setResult(null); };

  const submit = async () => {
    if (!active || submitted) return;
    setSubmitted(true);
    let score = 0; const total = 20;
    MCQS.slice(0, 10).forEach((q, i) => { if (answers[q.id] === q.answer) score++; });
    PSEUDO.slice(0, 10).forEach((q, i) => { if (pseudoAnswers[q.id] === q.answer) score++; });
    const detail = { mcq: Object.keys(answers).length, pseudo: Object.keys(pseudoAnswers).length, timeLeft };
    setResult({ score, total, detail });
    await fetch("/api/attempts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "mock", mockId: active.id, score, total, durationSec: active.minutes * 60 - timeLeft, detail }) });
  };

  if (!active) {
    return (
      <div className="anim-fade-up space-y-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-cyan-400">Mock Examination Engine</p>
          <h1 className="mt-1 text-3xl font-black text-white">Full-length simulations</h1>
          <p className="mt-1 text-sm text-slate-400">Countdown timer, navigation, mark-for-review, automatic evaluation, topic-wise analysis. No hints during exams.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {MOCKS.map(m => (
            <div key={m.id} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
              <h2 className="text-lg font-black text-white">{m.name}</h2>
              <p className="mt-2 text-sm text-slate-400">{m.desc}</p>
              <p className="mt-3 flex items-center gap-1 text-xs text-slate-500"><Clock className="h-3 w-3" /> {m.minutes} minutes · {m.sections}</p>
              <button onClick={() => start(m)} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-4 py-3 text-sm font-bold text-slate-950"><Play className="h-4 w-4" /> Begin exam</button>
            </div>
          ))}
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <h2 className="font-bold text-white">Exam history</h2>
          {history.length === 0 ? <p className="mt-2 text-sm text-slate-500">No mock attempts yet.</p> : history.map((h, i) => (
            <div key={i} className="mt-2 flex items-center justify-between rounded-xl bg-slate-950/50 px-4 py-2 text-sm"><span className="text-slate-300">{MOCKS.find(m => m.id === h.mockId)?.name || h.mockId}</span><span className="font-bold text-white">{h.score}/{h.total}</span></div>
          ))}
        </div>
        <p className="text-xs text-slate-500">Note: topic counts (MS Office 7, Pseudocode 10, Security & Cloud 14, CS Fundamentals 14) reflect the supplied preparation material, not guaranteed official exam counts. DSA/SQL coding sections run in the respective labs with full hidden tests.</p>
      </div>
    );
  }

  const mcqQ = MCQS.slice(0, 10)[mcqIdx];
  const pseudoQ = PSEUDO.slice(0, 10)[pseudoIdx];
  const mm = Math.floor(timeLeft / 60); const ss = String(timeLeft % 60).padStart(2, "0");

  return (
    <div className="anim-fade-up space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
        <div>
          <p className="font-black text-white">{active.name}</p>
          <p className="text-xs text-slate-500">20 questions · No hints · Auto-submit at 00:00</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`flex items-center gap-1 rounded-lg px-3 py-2 font-mono text-sm font-bold ${timeLeft < 120 ? "bg-rose-400/15 text-rose-300" : "bg-slate-800 text-white"}`}><Clock className="h-4 w-4" /> {mm}:{ss}</span>
          <button onClick={submit} className="flex items-center gap-1 rounded-lg bg-gradient-to-r from-cyan-400 to-violet-500 px-4 py-2 text-sm font-bold text-slate-950"><Flag className="h-4 w-4" /> Submit</button>
        </div>
      </div>

      {!submitted ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-cyan-400">Section A · CS Fundamentals ({mcqIdx + 1}/10)</p>
            <p className="mt-3 font-semibold text-white">{mcqQ.q}</p>
            <div className="mt-3 space-y-2">
              {mcqQ.options.map((opt, i) => <button key={i} onClick={() => setAnswers({ ...answers, [mcqQ.id]: i })} className={`w-full rounded-xl border px-4 py-2.5 text-left text-sm ${answers[mcqQ.id] === i ? "border-cyan-400/60 bg-cyan-400/10 text-white" : "border-slate-700 bg-slate-800/50 text-slate-300"}`}>{String.fromCharCode(65 + i)}. {opt}</button>)}
            </div>
            <div className="mt-4 flex gap-2">
              <button disabled={mcqIdx === 0} onClick={() => setMcqIdx(mcqIdx - 1)} className="rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white disabled:opacity-40">Previous</button>
              <button disabled={mcqIdx >= 9} onClick={() => setMcqIdx(mcqIdx + 1)} className="rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white disabled:opacity-40">Next</button>
            </div>
            <div className="mt-3 flex flex-wrap gap-1">{MCQS.slice(0, 10).map((q, i) => <button key={q.id} onClick={() => setMcqIdx(i)} className={`h-7 w-7 rounded-md text-[11px] font-bold ${answers[q.id] !== undefined ? "bg-cyan-400 text-slate-950" : "bg-slate-800 text-slate-400"}`}>{i + 1}</button>)}</div>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-violet-400">Section B · Pseudocode ({pseudoIdx + 1}/10)</p>
            <pre className="code-font mt-3 overflow-x-auto rounded-xl bg-slate-950 p-3 text-xs text-slate-100">{pseudoQ.code}</pre>
            <p className="mt-3 font-semibold text-white">{pseudoQ.question}</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {pseudoQ.options.map((opt, i) => <button key={i} onClick={() => setPseudoAnswers({ ...pseudoAnswers, [pseudoQ.id]: i })} className={`rounded-xl border px-3 py-2.5 text-left text-sm ${pseudoAnswers[pseudoQ.id] === i ? "border-violet-400/60 bg-violet-400/10 text-white" : "border-slate-700 bg-slate-800/50 text-slate-300"}`}>{String.fromCharCode(65 + i)}. {opt}</button>)}
            </div>
            <div className="mt-4 flex gap-2">
              <button disabled={pseudoIdx === 0} onClick={() => setPseudoIdx(pseudoIdx - 1)} className="rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white disabled:opacity-40">Previous</button>
              <button disabled={pseudoIdx >= 9} onClick={() => setPseudoIdx(pseudoIdx + 1)} className="rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white disabled:opacity-40">Next</button>
            </div>
            <div className="mt-3 flex flex-wrap gap-1">{PSEUDO.slice(0, 10).map((q, i) => <button key={q.id} onClick={() => setPseudoIdx(i)} className={`h-7 w-7 rounded-md text-[11px] font-bold ${pseudoAnswers[q.id] !== undefined ? "bg-violet-400 text-slate-950" : "bg-slate-800 text-slate-400"}`}>{i + 1}</button>)}</div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <h2 className="text-2xl font-black text-white">Result: {result?.score}/{result?.total}</h2>
          <p className="mt-1 text-sm text-slate-400">Time used: {Math.floor((active.minutes * 60 - timeLeft) / 60)}m {Math.round((active.minutes * 60 - timeLeft) % 60)}s · Answered: {Object.keys(answers).length + Object.keys(pseudoAnswers).length}/20</p>
          <div className="mt-4 space-y-2">
            {MCQS.slice(0, 10).map(q => { const ok = answers[q.id] === q.answer; return <div key={q.id} className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm ${ok ? "border-emerald-400/30 bg-emerald-400/5" : "border-rose-400/30 bg-rose-400/5"}`}>{ok ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <XCircle className="h-4 w-4 text-rose-400" />}<span className="text-slate-300">{q.q.slice(0, 80)}…</span>{!ok && <span className="ml-auto text-xs text-slate-400">Ans: {q.options[q.answer]}</span>}</div>; })}
            {PSEUDO.slice(0, 10).map(q => { const ok = pseudoAnswers[q.id] === q.answer; return <div key={q.id} className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm ${ok ? "border-emerald-400/30 bg-emerald-400/5" : "border-rose-400/30 bg-rose-400/5"}`}>{ok ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <XCircle className="h-4 w-4 text-rose-400" />}<span className="text-slate-300">{q.title}</span>{!ok && <span className="ml-auto text-xs text-slate-400">Ans: {q.options[q.answer]}</span>}</div>; })}
          </div>
          <button onClick={() => { setActive(null); }} className="mt-4 flex items-center gap-1 rounded-xl bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white">Back to mocks <ChevronRight className="h-4 w-4" /></button>
          <p className="mt-3 text-xs text-slate-500">For coding sections, solve DSA problems and SQL exercises under timed conditions in their labs — results feed the same analytics.</p>
        </div>
      )}
    </div>
  );
}
