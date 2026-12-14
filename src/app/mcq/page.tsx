"use client";
import { useMemo, useState } from "react";
import { MCQS, MCQ_SUBJECTS } from "@/lib/data2";
import { CheckCircle2, XCircle, RotateCcw, Trophy } from "lucide-react";

export default function MCQPage() {
  const [subject, setSubject] = useState("All");
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [finished, setFinished] = useState(false);
  const [history, setHistory] = useState<{ id: string; correct: boolean }[]>([]);

  const list = useMemo(() => subject === "All" ? MCQS : MCQS.filter(m => m.subject === subject), [subject]);
  const q = list[idx];

  const choose = async (i: number) => {
    if (selected !== null) return;
    setSelected(i);
    const correct = i === q.answer;
    if (correct) setScore(s => s + 1);
    setAnswered(a => a + 1);
    setHistory(h => [...h, { id: q.id, correct }]);
    await fetch("/api/attempts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "mcq", questionId: q.id, selected: q.options[i], correct }) });
  };

  const next = () => {
    if (idx + 1 >= list.length) setFinished(true);
    else { setIdx(idx + 1); setSelected(null); }
  };

  const reset = (s: string) => { setSubject(s); setIdx(0); setSelected(null); setScore(0); setAnswered(0); setFinished(false); setHistory([]); };

  if (finished) {
    const pct = Math.round((score / list.length) * 100);
    return (
      <div className="anim-fade-up mx-auto max-w-2xl rounded-3xl border border-slate-800 bg-slate-900/60 p-8 text-center">
        <Trophy className="mx-auto h-12 w-12 text-amber-400" />
        <h1 className="mt-4 text-3xl font-black text-white">{pct}%</h1>
        <p className="mt-1 text-sm text-slate-400">{score} of {list.length} correct · {subject === "All" ? "All subjects" : subject}</p>
        <div className="mt-6 h-3 overflow-hidden rounded-full bg-slate-800"><div className="h-full bg-gradient-to-r from-cyan-400 to-violet-500" style={{ width: `${pct}%` }} /></div>
        <p className="mt-4 text-sm text-slate-400">{pct >= 70 ? "Strong performance — keep the streak going." : "Review the explanations below and retry. Failed topics resurface in your revision queue."}</p>
        <div className="mt-6 flex justify-center gap-2">
          <button onClick={() => reset(subject)} className="flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"><RotateCcw className="h-4 w-4" /> Retry</button>
          <button onClick={() => reset("All")} className="rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-4 py-2.5 text-sm font-bold text-slate-950">All subjects</button>
        </div>
      </div>
    );
  }

  return (
    <div className="anim-fade-up mx-auto max-w-3xl space-y-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-cyan-400">Technical MCQs</p>
        <h1 className="mt-1 text-3xl font-black text-white">CS fundamentals bank</h1>
        <p className="mt-1 text-sm text-slate-400">60 original questions with explanations. Every answer is verified — no fake previous-year claims.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {["All", ...MCQ_SUBJECTS].map(s => <button key={s} onClick={() => reset(s)} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${subject === s ? "bg-cyan-400 text-slate-950" : "border border-slate-700 bg-slate-900/60 text-slate-300 hover:bg-slate-800"}`}>{s}</button>)}
      </div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>Question {idx + 1} of {list.length} · {q.subject} · {q.topic} · {q.difficulty}</span>
          <span>Score: {score}/{answered}</span>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-800"><div className="h-full bg-cyan-400 transition-all" style={{ width: `${((idx) / list.length) * 100}%` }} /></div>
        <p className="mt-5 text-lg font-semibold text-white">{q.q}</p>
        <div className="mt-4 space-y-2">
          {q.options.map((opt, i) => {
            const isSel = selected === i; const isAns = q.answer === i;
            let cls = "border-slate-700 bg-slate-800/50 hover:border-cyan-400/50";
            if (selected !== null) { if (isAns) cls = "border-emerald-400/60 bg-emerald-400/10"; else if (isSel) cls = "border-rose-400/60 bg-rose-400/10"; else cls = "border-slate-800 bg-slate-900/40 opacity-60"; }
            return (
              <button key={i} onClick={() => choose(i)} className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm text-slate-200 transition ${cls}`}>
                <span className="font-bold text-cyan-400">{String.fromCharCode(65 + i)}.</span> {opt}
                {selected !== null && isAns && <CheckCircle2 className="ml-auto h-4 w-4 text-emerald-400" />}
                {selected !== null && isSel && !isAns && <XCircle className="ml-auto h-4 w-4 text-rose-400" />}
              </button>
            );
          })}
        </div>
        {selected !== null && (
          <div className="anim-fade-up mt-4 rounded-xl bg-cyan-400/5 p-4">
            <p className="text-sm text-slate-200"><span className="font-bold text-cyan-300">Explanation:</span> {q.explain}</p>
            <button onClick={next} className="mt-3 rounded-lg bg-gradient-to-r from-cyan-400 to-violet-500 px-4 py-2 text-sm font-bold text-slate-950">{idx + 1 >= list.length ? "Finish" : "Next question"}</button>
          </div>
        )}
      </div>
    </div>
  );
}
