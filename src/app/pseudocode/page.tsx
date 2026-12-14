"use client";
import { useState } from "react";
import { PSEUDO } from "@/lib/data2";
import { CheckCircle2, XCircle, Eye, RotateCcw } from "lucide-react";

export default function PseudocodePage() {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [showTrace, setShowTrace] = useState(false);
  const q = PSEUDO[idx];

  const choose = async (i: number) => {
    if (selected !== null) return;
    setSelected(i);
    const correct = i === q.answer;
    if (correct) setScore(s => s + 1);
    await fetch("/api/attempts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "pseudo", questionId: q.id, answer: q.options[i], correct }) });
  };

  const next = () => { setIdx((idx + 1) % PSEUDO.length); setSelected(null); setShowTrace(false); };

  return (
    <div className="anim-fade-up mx-auto max-w-3xl space-y-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-cyan-400">Pseudocode & Output Prediction</p>
        <h1 className="mt-1 text-3xl font-black text-white">Trace the execution</h1>
        <p className="mt-1 text-sm text-slate-400">Predict the output, then open the step-by-step trace to see exactly why. {PSEUDO.length} questions from loops to recursion.</p>
      </div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>{q.title} · {q.difficulty} · Question {idx + 1} of {PSEUDO.length}</span>
          <span>Score: {score}</span>
        </div>
        <pre className="code-font mt-4 overflow-x-auto rounded-xl bg-slate-950 p-4 text-sm leading-relaxed text-slate-100">{q.code}</pre>
        <p className="mt-4 font-semibold text-white">{q.question}</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {q.options.map((opt, i) => {
            let cls = "border-slate-700 bg-slate-800/50 hover:border-cyan-400/50";
            if (selected !== null) { if (q.answer === i) cls = "border-emerald-400/60 bg-emerald-400/10"; else if (selected === i) cls = "border-rose-400/60 bg-rose-400/10"; else cls = "border-slate-800 opacity-60"; }
            return (
              <button key={i} onClick={() => choose(i)} className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-left text-sm text-slate-200 ${cls}`}>
                <span className="font-bold text-cyan-400">{String.fromCharCode(65 + i)}.</span> {opt}
                {selected !== null && q.answer === i && <CheckCircle2 className="ml-auto h-4 w-4 text-emerald-400" />}
                {selected !== null && selected === i && q.answer !== i && <XCircle className="ml-auto h-4 w-4 text-rose-400" />}
              </button>
            );
          })}
        </div>
        {selected !== null && (
          <div className="anim-fade-up mt-4 space-y-3">
            <div className="rounded-xl bg-cyan-400/5 p-4 text-sm text-slate-200"><span className="font-bold text-cyan-300">Why:</span> {q.explain}</div>
            <button onClick={() => setShowTrace(!showTrace)} className="flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"><Eye className="h-4 w-4" /> {showTrace ? "Hide" : "Show"} execution trace</button>
            {showTrace && <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">{q.trace.map((t, i) => <p key={i} className="code-font py-0.5 text-xs text-slate-300"><span className="text-cyan-400">Step {i + 1}:</span> {t}</p>)}</div>}
            <button onClick={next} className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-cyan-400 to-violet-500 px-4 py-2 text-sm font-bold text-slate-950"><RotateCcw className="h-4 w-4" /> Next question</button>
          </div>
        )}
      </div>
    </div>
  );
}
