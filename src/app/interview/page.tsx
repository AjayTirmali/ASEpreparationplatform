"use client";
import { useState } from "react";
import { INTERVIEW_QS } from "@/lib/data2";
import { Send, RefreshCw, MessageSquare } from "lucide-react";

function scoreAnswer(answer: string, keywords: string[]): { score: number; notes: string[] } {
  const lower = answer.toLowerCase();
  const words = answer.trim().split(/\s+/).filter(Boolean).length;
  const hit = keywords.filter(k => lower.includes(k.toLowerCase()));
  const notes: string[] = [];
  let score = 20;
  if (words >= 40) { score += 15; notes.push("Good depth — detailed answer."); }
  else if (words >= 20) { score += 10; notes.push("Adequate length."); }
  else { score += 3; notes.push("Too brief — add examples and reasoning."); }
  score += Math.round((hit.length / keywords.length) * 40);
  notes.push(`Key concepts covered: ${hit.length}/${keywords.length}${hit.length ? " (" + hit.join(", ") + ")" : ""}.`);
  const missing = keywords.filter(k => !lower.includes(k.toLowerCase()));
  if (missing.length) notes.push(`Missing concepts to revise: ${missing.slice(0, 4).join(", ")}.`);
  if (/\b(i think|maybe|probably)\b/i.test(answer)) { score -= 5; notes.push("Avoid hedging — state your reasoning confidently."); }
  return { score: Math.max(0, Math.min(100, score)), notes };
}

export default function InterviewPage() {
  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<{ score: number; notes: string[] } | null>(null);
  const [showStrong, setShowStrong] = useState(false);
  const q = INTERVIEW_QS[idx];

  const submit = async () => {
    const r = scoreAnswer(answer, q.keywords);
    setResult(r);
    await fetch("/api/attempts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "interview", questionId: q.id, answer, score: r.score, feedback: { notes: r.notes } }) });
  };

  const next = () => { setIdx((idx + 1) % INTERVIEW_QS.length); setAnswer(""); setResult(null); setShowStrong(false); };

  return (
    <div className="anim-fade-up mx-auto max-w-3xl space-y-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-cyan-400">Interview Preparation</p>
        <h1 className="mt-1 text-3xl font-black text-white">Mock interviewer</h1>
        <p className="mt-1 text-sm text-slate-400">One question at a time. After each answer you get correctness, missing concepts, and a strong-answer example. Never fabricate project experience — describe only your real work.</p>
      </div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-cyan-400/10 px-3 py-1 text-xs font-bold text-cyan-300">{q.category}</span>
          <span className="text-xs text-slate-500">Question {idx + 1} of {INTERVIEW_QS.length}</span>
        </div>
        <p className="mt-4 flex items-start gap-2 text-lg font-semibold text-white"><MessageSquare className="mt-1 h-5 w-5 shrink-0 text-cyan-400" /> {q.q}</p>
        <textarea value={answer} onChange={e => setAnswer(e.target.value)} placeholder="Type your answer as you would speak it in an interview…" className="mt-4 h-36 w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-sm text-slate-100 focus:border-cyan-400/50 focus:outline-none" />
        <div className="mt-3 flex gap-2">
          <button onClick={submit} className="flex items-center gap-1 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-5 py-2.5 text-sm font-bold text-slate-950"><Send className="h-3 w-3" /> Evaluate answer</button>
          <button onClick={next} className="flex items-center gap-1 rounded-xl bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white"><RefreshCw className="h-3 w-3" /> Next question</button>
        </div>
        {result && (
          <div className="anim-fade-up mt-4 rounded-xl border border-cyan-400/20 bg-cyan-400/5 p-4">
            <p className="text-2xl font-black text-white">{result.score}/100</p>
            <ul className="mt-2 space-y-1">{result.notes.map((n, i) => <li key={i} className="text-xs text-slate-300">• {n}</li>)}</ul>
            <button onClick={() => setShowStrong(!showStrong)} className="mt-3 rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white">{showStrong ? "Hide" : "Show"} strong-answer example</button>
            {showStrong && <p className="mt-2 rounded-xl bg-slate-950/60 p-3 text-xs leading-relaxed text-slate-300">{q.strong}</p>}
          </div>
        )}
      </div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <h2 className="font-bold text-white">Project explanation framework (STAR)</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-slate-400">
          <li><span className="text-slate-200 font-semibold">Situation:</span> What problem did the project solve?</li>
          <li><span className="text-slate-200 font-semibold">Task:</span> What was your specific responsibility?</li>
          <li><span className="text-slate-200 font-semibold">Action:</span> Which technologies, architecture, and debugging steps did you personally use?</li>
          <li><span className="text-slate-200 font-semibold">Result:</span> What was the measurable outcome? What would you improve?</li>
        </ol>
      </div>
    </div>
  );
}
