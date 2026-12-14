"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ROADMAP } from "@/lib/data2";
import { CheckCircle2, Circle, Lock, ArrowRight } from "lucide-react";

export default function RoadmapPage() {
  const [profile, setProfile] = useState<{ diagnostic: Record<string, number> } | null>(null);
  useEffect(() => { fetch("/api/profile").then(r => r.json()).then(d => setProfile(d.profile)); }, []);
  const diag = profile?.diagnostic || {};
  const overall = Object.values(diag).length ? Math.round(Object.values(diag).reduce((a, b) => a + Number(b), 0) / Object.values(diag).length) : 0;
  const phaseState = (i: number) => {
    if (overall >= 70) return "done";
    if (i === 0) return "current";
    if (overall >= 40 && i <= 2) return "current";
    return "locked";
  };
  return (
    <div className="anim-fade-up space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-cyan-400">Learning Roadmap</p>
        <h1 className="mt-1 text-3xl font-black text-white">Your path to ASE readiness</h1>
        <p className="mt-1 text-sm text-slate-400">Baseline {overall}%. Phases unlock as demonstrated performance grows. Completing a lesson never equals mastery — mastery requires solving, querying, and explaining.</p>
      </div>
      <div className="space-y-4">
        {ROADMAP.map((p, i) => {
          const state = phaseState(i);
          return (
            <div key={p.phase} className={`rounded-2xl border p-6 ${state === "current" ? "border-cyan-400/40 bg-cyan-400/5" : "border-slate-800 bg-slate-900/60"}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl font-black ${state === "done" ? "bg-emerald-400/20 text-emerald-300" : state === "current" ? "bg-cyan-400/20 text-cyan-300" : "bg-slate-800 text-slate-500"}`}>{p.phase}</div>
                  <div>
                    <h2 className="font-bold text-white">{p.title}</h2>
                    <p className="text-xs text-slate-500">{p.topics.length} topics · {state === "done" ? "Mastered" : state === "current" ? "In progress" : "Locked — keep practising"}</p>
                  </div>
                </div>
                {state === "done" ? <CheckCircle2 className="h-5 w-5 text-emerald-400" /> : state === "current" ? <Circle className="h-5 w-5 text-cyan-400" /> : <Lock className="h-5 w-5 text-slate-600" />}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {p.topics.map(t => <span key={t} className="rounded-full border border-slate-700 bg-slate-800/60 px-3 py-1 text-xs text-slate-300">{t}</span>)}
              </div>
              <div className="mt-4 flex gap-2">
                <Link href={p.phase <= 5 ? "/dsa" : p.phase === 6 ? "/sql" : p.phase === 7 ? "/mcq" : "/communication"} className="flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700">Practise <ArrowRight className="h-3 w-3" /></Link>
                <span className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-400">Method: Concept → Visual → Analogy → Code → Dry run → Complexity → Mistakes → Guided → Independent → Exam</span>
              </div>
            </div>
          );
        })}
      </div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <h2 className="font-bold text-white">How mastery works</h2>
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-slate-400">
          <li>Read the concept and study the dry run.</li>
          <li>Attempt guided exercises with Hint 1–4 before any solution.</li>
          <li>Solve independent problems in the sandbox (hidden tests included).</li>
          <li>Pass the topic mastery check with ≥ 70% accuracy to unlock the next phase.</li>
          <li>Failed concepts automatically resurface in your revision queue.</li>
        </ol>
      </div>
    </div>
  );
}
