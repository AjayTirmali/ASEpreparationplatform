"use client";
import { useState } from "react";
import Link from "next/link";
import { DSA_PROBLEMS, DSA_LEVELS } from "@/lib/data";
import { Search, ChevronRight } from "lucide-react";

const DIFF_COLOR: Record<string, string> = { Beginner: "bg-slate-700 text-slate-200", Easy: "bg-emerald-400/15 text-emerald-300", Medium: "bg-amber-400/15 text-amber-300", Hard: "bg-orange-400/15 text-orange-300", Extreme: "bg-rose-400/15 text-rose-300" };

export default function DSAPage() {
  const [level, setLevel] = useState<number | "all">("all");
  const [diff, setDiff] = useState<string>("all");
  const [q, setQ] = useState("");
  const filtered = DSA_PROBLEMS.filter(p => (level === "all" || p.level === level) && (diff === "all" || p.difficulty === diff) && (p.title.toLowerCase().includes(q.toLowerCase()) || p.tags.join(" ").includes(q.toLowerCase())));
  return (
    <div className="anim-fade-up space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-cyan-400">DSA Practice</p>
        <h1 className="mt-1 text-3xl font-black text-white">Python problem-solving engine</h1>
        <p className="mt-1 text-sm text-slate-400">{DSA_PROBLEMS.length} original problems across 9 levels. Every problem runs in a sandboxed Python 3 subprocess with hidden tests, timing, and hint-first teaching. Solutions unlock only on request.</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-52">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search problems, tags…" className="w-full rounded-xl border border-slate-700 bg-slate-900/60 py-2.5 pl-9 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/50 focus:outline-none" />
        </div>
        <select value={level} onChange={e => setLevel(e.target.value === "all" ? "all" : Number(e.target.value))} className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2.5 text-sm text-white">
          <option value="all">All levels</option>
          {DSA_LEVELS.map(l => <option key={l.level} value={l.level}>Level {l.level}: {l.name}</option>)}
        </select>
        <select value={diff} onChange={e => setDiff(e.target.value)} className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2.5 text-sm text-white">
          <option value="all">All difficulties</option>
          {["Beginner", "Easy", "Medium", "Hard", "Extreme"].map(d => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map(p => (
          <Link key={p.id} href={`/dsa/${p.id}`} className="group rounded-2xl border border-slate-800 bg-slate-900/60 p-5 transition hover:border-cyan-400/40">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">L{p.level} · {p.pattern}</span>
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${DIFF_COLOR[p.difficulty]}`}>{p.difficulty}</span>
            </div>
            <h3 className="mt-2 font-bold text-white group-hover:text-cyan-300">{p.title}</h3>
            <p className="mt-1 line-clamp-2 text-xs text-slate-400">{p.statement}</p>
            <div className="mt-3 flex flex-wrap gap-1">{p.tags.map(t => <span key={t} className="rounded-md bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">{t}</span>)}</div>
            <p className="mt-3 flex items-center gap-1 text-xs font-semibold text-cyan-300">Solve <ChevronRight className="h-3 w-3" /></p>
          </Link>
        ))}
      </div>
      {filtered.length === 0 && <p className="text-center text-sm text-slate-500">No problems match your filters.</p>}
    </div>
  );
}
