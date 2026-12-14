"use client";
import { useEffect, useState } from "react";
import { Save, RotateCcw } from "lucide-react";

export default function SettingsPage() {
  const [name, setName] = useState("");
  const [role, setRole] = useState("ASE");
  const [goal, setGoal] = useState(180);
  const [msg, setMsg] = useState("");
  useEffect(() => { fetch("/api/profile").then(r => r.json()).then(d => { setName(d.profile.name); setRole(d.profile.targetRole); setGoal(d.profile.dailyGoalMinutes); }); }, []);
  const save = async () => {
    await fetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, targetRole: role, dailyGoalMinutes: goal }) });
    setMsg("Saved. Your daily plan and roadmap now use these settings.");
  };
  const resetDiag = async () => {
    await fetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ diagnosticDone: false }) });
    setMsg("Diagnostic reset — refresh the dashboard to retake it.");
  };
  return (
    <div className="anim-fade-up mx-auto max-w-2xl space-y-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-cyan-400">Settings</p>
        <h1 className="mt-1 text-3xl font-black text-white">Your study configuration</h1>
      </div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
        <div>
          <label className="text-sm font-semibold text-slate-300">Display name</label>
          <input value={name} onChange={e => setName(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white focus:border-cyan-400/50 focus:outline-none" />
        </div>
        <div>
          <label className="text-sm font-semibold text-slate-300">Target role</label>
          <div className="mt-1 grid grid-cols-2 gap-2">
            {["ASE", "Advanced ASE"].map(r => <button key={r} onClick={() => setRole(r)} className={`rounded-xl border px-4 py-2.5 text-sm font-semibold ${role === r ? "border-cyan-400/60 bg-cyan-400/10 text-white" : "border-slate-700 bg-slate-950 text-slate-400"}`}>{r}</button>)}
          </div>
        </div>
        <div>
          <label className="text-sm font-semibold text-slate-300">Daily study goal: {goal} minutes</label>
          <input type="range" min={30} max={480} step={15} value={goal} onChange={e => setGoal(Number(e.target.value))} className="mt-2 w-full accent-cyan-400" />
          <p className="mt-1 text-xs text-slate-500">Default 180 min (3h): 90 DSA · 30 SQL · 30 CS/pseudocode · 20 communication · 10 revision.</p>
        </div>
        <button onClick={save} className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-5 py-2.5 text-sm font-bold text-slate-950"><Save className="h-4 w-4" /> Save settings</button>
        {msg && <p className="text-sm text-emerald-300">{msg}</p>}
      </div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <h2 className="font-bold text-white">Diagnostic</h2>
        <p className="mt-1 text-sm text-slate-400">Retake the baseline assessment to regenerate your roadmap.</p>
        <button onClick={resetDiag} className="mt-3 flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"><RotateCcw className="h-4 w-4" /> Reset diagnostic</button>
      </div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <h2 className="font-bold text-white">Privacy & security</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-400">
          <li>Candidate code runs in an isolated Python subprocess with a 4-second limit — never in the app server.</li>
          <li>SQL runs in read-only transactions with a 5-second statement timeout; writes are blocked.</li>
          <li>Speech recognition runs locally in your browser; audio is not uploaded.</li>
          <li>All progress is stored in your private PostgreSQL workspace.</li>
        </ul>
      </div>
    </div>
  );
}
