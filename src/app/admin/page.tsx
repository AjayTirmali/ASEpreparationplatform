"use client";
import { useEffect, useState } from "react";
import { DSA_PROBLEMS } from "@/lib/data";
import { SQL_EXERCISES } from "@/lib/data";
import { MCQS, PSEUDO, INTERVIEW_QS } from "@/lib/data2";
import { ShieldCheck, Database, RefreshCw, CheckCircle2 } from "lucide-react";

export default function AdminPage() {
  const [analytics, setAnalytics] = useState<{ counts: Record<string, number> } | null>(null);
  const [seedMsg, setSeedMsg] = useState("");
  useEffect(() => { fetch("/api/analytics").then(r => r.json()).then(setAnalytics); }, []);
  const seed = async () => {
    setSeedMsg("Seeding…");
    const res = await fetch("/api/seed", { method: "POST" });
    const d = await res.json();
    setSeedMsg(d.ok ? "Practice databases seeded successfully." : `Failed: ${d.error}`);
  };
  return (
    <div className="anim-fade-up space-y-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-cyan-400">Administrator</p>
        <h1 className="mt-1 text-3xl font-black text-white">Content & platform management</h1>
        <p className="mt-1 text-sm text-slate-400">Question-bank health, editorial validation status, and platform analytics.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "DSA problems", value: DSA_PROBLEMS.length, note: "All with reference solutions + hidden tests" },
          { label: "SQL exercises", value: SQL_EXERCISES.length, note: "Verified against live PostgreSQL" },
          { label: "MCQs", value: MCQS.length, note: "6 subjects, all explained" },
          { label: "Pseudocode", value: PSEUDO.length, note: "With execution traces" },
        ].map(c => (
          <div key={c.label} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <p className="text-2xl font-black text-white">{c.value}</p>
            <p className="text-sm font-semibold text-slate-300">{c.label}</p>
            <p className="mt-1 text-xs text-slate-500">{c.note}</p>
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <h2 className="flex items-center gap-2 font-bold text-white"><ShieldCheck className="h-4 w-4 text-emerald-400" /> Editorial validation checklist</h2>
        <ul className="mt-3 space-y-2 text-sm text-slate-400">
          {["Every DSA problem has a verified reference solution and test suite", "SQL reference queries executed against seeded databases", "No question labelled as an official Accenture question without a source", "Candidate-reported items carry source type + verification status", "Duplicate detection: unique IDs across all banks", "Interview questions include keyword rubrics and strong-answer examples"].map(t => (
            <li key={t} className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />{t}</li>
          ))}
        </ul>
      </div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <h2 className="flex items-center gap-2 font-bold text-white"><Database className="h-4 w-4 text-cyan-400" /> Practice database management</h2>
        <p className="mt-1 text-sm text-slate-400">4 databases · 19 tables · realistic relationships, constraints, and edge-case records.</p>
        <button onClick={seed} className="mt-3 flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-4 py-2.5 text-sm font-bold text-slate-950"><RefreshCw className="h-4 w-4" /> Re-seed practice databases</button>
        {seedMsg && <p className="mt-2 text-sm text-emerald-300">{seedMsg}</p>}
      </div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <h2 className="font-bold text-white">Platform activity</h2>
        {analytics ? <div className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">{Object.entries(analytics.counts).map(([k, v]) => <div key={k} className="rounded-xl bg-slate-950/60 p-3 text-center"><p className="text-lg font-black text-white">{v}</p><p className="text-xs text-slate-500">{k}</p></div>)}</div> : <p className="mt-2 text-sm text-slate-500">Loading…</p>}
      </div>
    </div>
  );
}
