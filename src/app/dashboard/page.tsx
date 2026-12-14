"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { DIAGNOSTIC, masteryFromAccuracy, MASTERY_LEVELS } from "@/lib/data2";
import { ArrowRight, CheckCircle2, Circle, Flame, Target, TrendingUp, Clock, Award, Play, BookOpen, Code2, Database, Mic } from "lucide-react";

interface Profile { name: string; targetRole: string; diagnosticDone: boolean; diagnostic: Record<string, number>; dailyGoalMinutes: number; }
interface Analytics { counts: Record<string, number>; accuracy: Record<string, number>; averages: Record<string, number>; readiness: { ase: number; adv: number }; weak: string[]; }

export default function Dashboard() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [diagIdx, setDiagIdx] = useState(0);
  const [diagAnswers, setDiagAnswers] = useState<number[]>([]);
  const [diagDone, setDiagDone] = useState(false);

  useEffect(() => {
    fetch("/api/profile").then(r => r.json()).then(d => { setProfile(d.profile); if (d.profile.diagnosticDone) setDiagDone(true); });
    fetch("/api/analytics").then(r => r.json()).then(setAnalytics).catch(() => {});
  }, []);

  const submitDiagnostic = async () => {
    const scores: Record<string, number> = {};
    DIAGNOSTIC.forEach((d, i) => { scores[d.area] = diagAnswers[i] === d.answer ? 100 : 0; });
    await fetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ diagnostic: scores, diagnosticDone: true }) });
    setProfile(p => p ? { ...p, diagnosticDone: true, diagnostic: scores } : p);
    setDiagDone(true);
  };

  if (!profile) return <div className="flex h-64 items-center justify-center text-slate-500">Loading your workspace…</div>;

  if (!diagDone) {
    const q = DIAGNOSTIC[diagIdx];
    const progress = Math.round((diagIdx / DIAGNOSTIC.length) * 100);
    return (
      <div className="anim-fade-up mx-auto max-w-2xl">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-8">
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-cyan-400"><Target className="h-4 w-4" /> Diagnostic Assessment</div>
          <h1 className="text-2xl font-black text-white">Welcome, {profile.name}. Let&apos;s measure your baseline.</h1>
          <p className="mt-2 text-sm text-slate-400">10 questions across Python, logic, DSA, SQL, CS fundamentals, grammar, vocabulary, writing and speaking. Your roadmap adapts to the result. No tricks — answer honestly.</p>
          <div className="mt-6 h-2 overflow-hidden rounded-full bg-slate-800"><div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-500 transition-all" style={{ width: `${progress}%` }} /></div>
          <p className="mt-2 text-xs text-slate-500">Question {diagIdx + 1} of {DIAGNOSTIC.length} · {q.area}</p>
          <p className="mt-6 text-lg font-semibold text-white">{q.q}</p>
          <div className="mt-4 space-y-2">
            {q.options.map((opt, i) => (
              <button key={i} onClick={() => { const next = [...diagAnswers]; next[diagIdx] = i; setDiagAnswers(next); if (diagIdx + 1 < DIAGNOSTIC.length) setDiagIdx(diagIdx + 1); else submitDiagnostic(); }}
                className="w-full rounded-xl border border-slate-700 bg-slate-800/50 px-4 py-3 text-left text-sm text-slate-200 transition hover:border-cyan-400/50 hover:bg-cyan-400/10">
                <span className="mr-3 font-bold text-cyan-400">{String.fromCharCode(65 + i)}.</span>{opt}
              </button>
            ))}
          </div>
          {diagIdx > 0 && <button onClick={() => setDiagIdx(diagIdx - 1)} className="mt-4 text-xs text-slate-500 hover:text-slate-300">← Back</button>}
        </div>
      </div>
    );
  }

  const diag = profile.diagnostic || {};
  const areas = Object.entries(diag);
  const overall = areas.length ? Math.round(areas.reduce((s, [, v]) => s + Number(v), 0) / areas.length) : 0;
  const readiness = analytics?.readiness || { ase: 0, adv: 0 };
  const totalAttempted = analytics ? Object.values(analytics.counts).reduce((a, b) => a + b, 0) : 0;

  return (
    <div className="anim-fade-up space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-cyan-400">Dashboard</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-white">Welcome back, {profile.name}</h1>
          <p className="mt-1 text-sm text-slate-400">Target role: <span className="font-semibold text-slate-200">{profile.targetRole}</span> · Daily goal: {profile.dailyGoalMinutes} min · Baseline: {overall}%</p>
        </div>
        <Link href="/mocks" className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110"><Play className="h-4 w-4" /> Start Mock Test</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Questions Attempted", value: totalAttempted, icon: Target, color: "text-cyan-400" },
          { label: "ASE Readiness", value: `${readiness.ase}%`, icon: TrendingUp, color: "text-emerald-400" },
          { label: "Advanced ASE Readiness", value: `${readiness.adv}%`, icon: Award, color: "text-violet-400" },
          { label: "Daily Goal", value: `${profile.dailyGoalMinutes} min`, icon: Clock, color: "text-amber-400" },
        ].map(c => (
          <div key={c.label} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <c.icon className={`h-5 w-5 ${c.color}`} />
            <p className="mt-3 text-2xl font-black text-white">{c.value}</p>
            <p className="text-xs text-slate-500">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 lg:col-span-2">
          <h2 className="flex items-center gap-2 font-bold text-white"><Flame className="h-4 w-4 text-amber-400" /> Baseline Report</h2>
          <p className="mt-1 text-xs text-slate-500">Mastery is earned through demonstrated performance — never by reading alone.</p>
          <div className="mt-4 space-y-3">
            {areas.map(([area, score]) => {
              const level = masteryFromAccuracy(Number(score));
              const li = MASTERY_LEVELS.indexOf(level);
              return (
                <div key={area}>
                  <div className="flex justify-between text-xs"><span className="font-medium text-slate-300">{area}</span><span className="text-slate-500">{score}% · <span className="font-semibold text-cyan-300">{level}</span></span></div>
                  <div className="mt-1 flex gap-1">{MASTERY_LEVELS.map((_, i) => <div key={i} className={`h-1.5 flex-1 rounded-full ${i <= li ? "bg-cyan-400" : "bg-slate-800"}`} />)}</div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <h2 className="font-bold text-white">Weak Topics</h2>
          <p className="mt-1 text-xs text-slate-500">Auto-detected from your attempts.</p>
          <div className="mt-4 space-y-2">
            {(analytics?.weak || ["Complete the diagnostic to detect weak topics"]).map(w => (
              <div key={w} className="flex items-center gap-2 rounded-xl border border-amber-400/20 bg-amber-400/5 px-3 py-2 text-sm text-amber-200"><Circle className="h-3 w-3 shrink-0" />{w}</div>
            ))}
          </div>
          <Link href="/roadmap" className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700">View Roadmap <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { href: "/dsa", icon: Code2, title: "DSA Practice", desc: "40 problems · 9 levels · Python sandbox", color: "from-cyan-400/20 to-cyan-400/5" },
          { href: "/sql", icon: Database, title: "SQL Laboratory", desc: "Real PostgreSQL · 4 databases · 16 exercises", color: "from-violet-400/20 to-violet-400/5" },
          { href: "/communication", icon: Mic, title: "Communication Lab", desc: "Speaking + writing · AI-style feedback", color: "from-emerald-400/20 to-emerald-400/5" },
          { href: "/mcq", icon: BookOpen, title: "Technical MCQs", desc: "60 questions · 6 subjects", color: "from-amber-400/20 to-amber-400/5" },
        ].map(c => (
          <Link key={c.href} href={c.href} className={`group rounded-2xl border border-slate-800 bg-gradient-to-br ${c.color} p-5 transition hover:border-slate-600`}>
            <c.icon className="h-6 w-6 text-white" />
            <p className="mt-3 font-bold text-white">{c.title}</p>
            <p className="mt-1 text-xs text-slate-400">{c.desc}</p>
            <p className="mt-3 flex items-center gap-1 text-xs font-semibold text-cyan-300">Open <ArrowRight className="h-3 w-3 transition group-hover:translate-x-1" /></p>
          </Link>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <h2 className="font-bold text-white">Recommended Daily Plan (3 hours)</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {[["90 min", "Python & DSA", "/dsa"], ["30 min", "SQL", "/sql"], ["30 min", "CS + Pseudocode", "/mcq"], ["20 min", "Communication", "/communication"], ["10 min", "Revision", "/analytics"]].map(([t, d, h]) => (
            <Link key={d} href={h} className="rounded-xl border border-slate-700 bg-slate-800/50 p-4 text-center hover:border-cyan-400/40">
              <p className="text-lg font-black text-cyan-300">{t}</p><p className="text-xs text-slate-400">{d}</p>
            </Link>
          ))}
        </div>
        <p className="mt-3 flex items-center gap-2 text-xs text-slate-500"><CheckCircle2 className="h-3 w-3 text-emerald-400" /> Adjust your goal in Settings. Revision tasks are auto-generated from your mistakes.</p>
      </div>
    </div>
  );
}
