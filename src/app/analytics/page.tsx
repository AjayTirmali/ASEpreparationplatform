"use client";
import { useEffect, useState } from "react";
import { BarChart3, TrendingUp, Award, Target, Flame, AlertTriangle } from "lucide-react";

interface Analytics { counts: Record<string, number>; accuracy: Record<string, number>; averages: Record<string, number>; readiness: { ase: number; adv: number }; activity: [string, number][]; weak: string[]; }

export default function AnalyticsPage() {
  const [data, setData] = useState<Analytics | null>(null);
  useEffect(() => { fetch("/api/analytics").then(r => r.json()).then(setData); }, []);
  if (!data) return <div className="flex h-64 items-center justify-center text-slate-500">Loading analytics…</div>;
  const maxAct = Math.max(1, ...data.activity.map(([, v]) => v));
  const bars: { label: string; value: number; color: string }[] = [
    { label: "DSA", value: data.accuracy.dsa, color: "bg-cyan-400" },
    { label: "SQL", value: data.accuracy.sql, color: "bg-violet-400" },
    { label: "MCQ", value: data.accuracy.mcq, color: "bg-emerald-400" },
    { label: "Pseudocode", value: data.accuracy.pseudo, color: "bg-amber-400" },
  ];
  return (
    <div className="anim-fade-up space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-cyan-400">Performance Analytics</p>
        <h1 className="mt-1 text-3xl font-black text-white">Measured progress only</h1>
        <p className="mt-1 text-sm text-slate-400">Every number below is computed from your real attempts — no hardcoded success percentages.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total attempts", value: Object.values(data.counts).reduce((a, b) => a + b, 0), icon: Target, color: "text-cyan-400" },
          { label: "ASE readiness", value: `${data.readiness.ase}%`, icon: TrendingUp, color: "text-emerald-400" },
          { label: "Advanced ASE readiness", value: `${data.readiness.adv}%`, icon: Award, color: "text-violet-400" },
          { label: "Speaking avg", value: `${data.averages.speak}/100`, icon: BarChart3, color: "text-amber-400" },
        ].map(c => (
          <div key={c.label} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <c.icon className={`h-5 w-5 ${c.color}`} />
            <p className="mt-3 text-2xl font-black text-white">{c.value}</p>
            <p className="text-xs text-slate-500">{c.label}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <h2 className="font-bold text-white">Accuracy by module</h2>
          <div className="mt-4 space-y-4">
            {bars.map(b => (
              <div key={b.label}>
                <div className="flex justify-between text-xs"><span className="text-slate-300">{b.label}</span><span className="font-bold text-white">{b.value}%</span></div>
                <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-800"><div className={`h-full rounded-full ${b.color} transition-all`} style={{ width: `${b.value}%` }} /></div>
              </div>
            ))}
          </div>
          <div className="mt-5 grid grid-cols-3 gap-3 text-center text-xs">
            <div className="rounded-xl bg-slate-950/60 p-3"><p className="text-lg font-black text-white">{data.averages.write}/100</p><p className="text-slate-500">Writing avg</p></div>
            <div className="rounded-xl bg-slate-950/60 p-3"><p className="text-lg font-black text-white">{data.counts.mocks}</p><p className="text-slate-500">Mocks taken</p></div>
            <div className="rounded-xl bg-slate-950/60 p-3"><p className="text-lg font-black text-white">{data.counts.iv}</p><p className="text-slate-500">Interview answers</p></div>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <h2 className="flex items-center gap-2 font-bold text-white"><Flame className="h-4 w-4 text-amber-400" /> Weekly learning activity (minutes)</h2>
          {data.activity.length === 0 ? <p className="mt-4 text-sm text-slate-500">No activity logged yet — solve a problem or submit a query to start your streak.</p> : (
            <div className="mt-4 flex h-40 items-end gap-2">
              {data.activity.map(([day, mins]) => (
                <div key={day} className="flex flex-1 flex-col items-center gap-1">
                  <span className="text-[10px] text-slate-400">{mins}m</span>
                  <div className="w-full rounded-t-md bg-gradient-to-t from-cyan-500/40 to-cyan-400" style={{ height: `${Math.max(8, (mins / maxAct) * 120)}px` }} />
                  <span className="text-[10px] text-slate-500">{day.slice(5)}</span>
                </div>
              ))}
            </div>
          )}
          <h3 className="mt-6 flex items-center gap-2 font-bold text-white"><AlertTriangle className="h-4 w-4 text-amber-400" /> Recommendations</h3>
          <div className="mt-2 space-y-2">
            {data.weak.map(w => <p key={w} className="rounded-xl border border-amber-400/20 bg-amber-400/5 px-3 py-2 text-sm text-amber-200">Focus next: {w}</p>)}
            <p className="text-xs text-slate-500">Recommendations update automatically as your accuracy changes. Failed concepts are queued for revision.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
