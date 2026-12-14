"use client";
import { useState } from "react";
import { SQL_EXERCISES, SQL_DBS } from "@/lib/data";
import { Play, Send, Database, CheckCircle2, XCircle, Table2, Eye, EyeOff, RefreshCw } from "lucide-react";

interface ColRow { cols: string[]; rows: string[][]; ms: number; error: string; correct: boolean | null; expectedCols?: string[]; expectedRows?: string[][]; colsMatch?: boolean; rowsMatch?: boolean; }

export default function SQLLab() {
  const [selected, setSelected] = useState(SQL_EXERCISES[0]);
  const [query, setQuery] = useState("-- Write your SELECT query here\n");
  const [result, setResult] = useState<ColRow | null>(null);
  const [busy, setBusy] = useState(false);
  const [showRef, setShowRef] = useState(false);
  const [seedMsg, setSeedMsg] = useState("");

  const run = async (mode: "run" | "submit") => {
    setBusy(true); setResult(null);
    const res = await fetch("/api/sql/run", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ exerciseId: selected.id, query, mode }) });
    const data = await res.json();
    setResult(data); setBusy(false);
    if (mode === "submit") fetch("/api/attempts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "activity", activityKind: "sql", refId: selected.id, minutes: 5 }) });
  };

  const seed = async () => {
    setSeedMsg("Seeding…");
    const res = await fetch("/api/seed", { method: "POST" });
    const d = await res.json();
    setSeedMsg(d.ok ? `Practice databases ready: ${Object.entries(d.counts).map(([k, v]) => `${k}=${v}`).join(", ")}` : `Seed failed: ${d.error}`);
  };

  const db = SQL_DBS.find(d => d.id === selected.db);

  return (
    <div className="anim-fade-up space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-cyan-400">SQL Laboratory</p>
          <h1 className="mt-1 text-3xl font-black text-white">Real PostgreSQL practice</h1>
          <p className="mt-1 text-sm text-slate-400">Queries execute against live practice databases in read-only transactions. Results are compared cell-by-cell — multiple valid solutions pass.</p>
        </div>
        <button onClick={seed} className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/60 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"><RefreshCw className="h-4 w-4" /> Seed practice DBs</button>
      </div>
      {seedMsg && <p className="rounded-xl border border-cyan-400/20 bg-cyan-400/5 px-4 py-2 text-xs text-cyan-200">{seedMsg}</p>}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-2 lg:col-span-1">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400"><Database className="h-3 w-3" /> Practice databases</p>
            {SQL_DBS.map(d => <p key={d.id} className="py-1 text-xs text-slate-400"><span className="font-semibold text-slate-200">{d.name}</span> — {d.desc}</p>)}
          </div>
          <div className="max-h-[480px] space-y-2 overflow-y-auto pr-1">
            {SQL_EXERCISES.map(ex => (
              <button key={ex.id} onClick={() => { setSelected(ex); setResult(null); setShowRef(false); setQuery("-- Write your SELECT query here\n"); }}
                className={`w-full rounded-xl border p-3 text-left transition ${selected.id === ex.id ? "border-cyan-400/50 bg-cyan-400/10" : "border-slate-800 bg-slate-900/60 hover:border-slate-600"}`}>
                <p className="text-sm font-bold text-white">{ex.title}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">L{ex.level} · {ex.difficulty} · {SQL_DBS.find(d => d.id === ex.db)?.name}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-cyan-400/10 px-2.5 py-1 text-[11px] font-bold text-cyan-300">{db?.name}</span>
              <span className="rounded-full bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-slate-300">{selected.difficulty}</span>
              <span className="rounded-full bg-slate-800 px-2.5 py-1 text-[11px] text-slate-500">{selected.source}</span>
            </div>
            <h2 className="mt-3 text-xl font-black text-white">{selected.title}</h2>
            <p className="mt-2 text-sm text-slate-300">{selected.scenario}</p>
            <div className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
              <div className="rounded-xl bg-slate-950/60 p-3"><p className="font-bold text-slate-400">Schema</p><pre className="code-font mt-1 whitespace-pre-wrap text-slate-300">{selected.schema}</pre></div>
              <div className="rounded-xl bg-slate-950/60 p-3"><p className="font-bold text-slate-400">Sample records</p><pre className="code-font mt-1 whitespace-pre-wrap text-slate-300">{selected.sample}</pre></div>
            </div>
            <p className="mt-3 rounded-xl bg-cyan-400/5 p-3 text-xs text-slate-300"><span className="font-bold text-cyan-300">Required output:</span> {selected.requiredOutput}</p>
            <p className="mt-2 text-[11px] text-slate-500">Source note: {selected.sourceNote}</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-bold text-white">SQL Editor <span className="ml-2 rounded-md bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">PostgreSQL dialect · SELECT only</span></p>
              <div className="flex gap-2">
                <button onClick={() => run("run")} disabled={busy} className="flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-2 text-xs font-bold text-white hover:bg-slate-700 disabled:opacity-50"><Play className="h-3 w-3" /> Run</button>
                <button onClick={() => run("submit")} disabled={busy} className="flex items-center gap-1 rounded-lg bg-gradient-to-r from-cyan-400 to-violet-500 px-3 py-2 text-xs font-bold text-slate-950 disabled:opacity-50"><Send className="h-3 w-3" /> Submit</button>
              </div>
            </div>
            <textarea value={query} onChange={e => setQuery(e.target.value)} spellCheck={false} className="code-font h-36 w-full resize-y rounded-xl border border-slate-700 bg-slate-950 p-4 text-[13px] leading-relaxed text-slate-100 focus:border-cyan-400/50 focus:outline-none" />
          </div>

          {result && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
              <div className="flex items-center justify-between">
                <p className="font-bold text-white">{result.correct === null ? "Query result" : result.correct ? "Correct!" : "Not correct yet"}</p>
                <span className="text-xs text-slate-400">{result.ms} ms</span>
              </div>
              {result.error ? <pre className="code-font mt-2 whitespace-pre-wrap rounded-xl bg-rose-400/10 p-3 text-xs text-rose-300">{result.error}</pre> : (
                <>
                  <div className="mt-3 overflow-x-auto rounded-xl border border-slate-800">
                    <table className="w-full text-left text-xs">
                      <thead><tr className="bg-slate-800/80">{result.cols.map(c => <th key={c} className="px-3 py-2 font-bold text-cyan-300">{c}</th>)}</tr></thead>
                      <tbody>{result.rows.map((r, i) => <tr key={i} className="border-t border-slate-800">{r.map((v, j) => <td key={j} className="code-font px-3 py-1.5 text-slate-300">{v}</td>)}</tr>)}</tbody>
                    </table>
                    {result.rows.length === 0 && <p className="p-3 text-xs text-slate-500">0 rows returned.</p>}
                  </div>
                  <p className="mt-2 text-[11px] text-slate-500">{result.rows.length} row(s) · {result.cols.length} column(s)</p>
                  {result.correct !== null && !result.correct && result.expectedRows && (
                    <div className="mt-3 space-y-2">
                      <p className="flex items-center gap-2 text-xs font-bold text-rose-300"><XCircle className="h-4 w-4" /> {result.colsMatch ? "Columns match, but rows differ." : "Column names/order differ from required output."}</p>
                      <p className="text-xs text-slate-400">Expected columns: {result.expectedCols?.join(", ")}</p>
                      <div className="overflow-x-auto rounded-xl border border-slate-800">
                        <table className="w-full text-left text-xs"><thead><tr className="bg-slate-800/80">{result.expectedCols?.map(c => <th key={c} className="px-3 py-2 font-bold text-emerald-300">{c}</th>)}</tr></thead>
                          <tbody>{result.expectedRows.map((r, i) => <tr key={i} className="border-t border-slate-800">{r.map((v, j) => <td key={j} className="code-font px-3 py-1.5 text-slate-300">{v}</td>)}</tr>)}</tbody></table>
                      </div>
                    </div>
                  )}
                  {result.correct && <p className="mt-3 flex items-center gap-2 text-xs font-bold text-emerald-300"><CheckCircle2 className="h-4 w-4" /> Result matches the expected output exactly.</p>}
                </>
              )}
            </div>
          )}

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <button onClick={() => setShowRef(!showRef)} className="flex items-center gap-2 text-sm font-bold text-white">{showRef ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />} {showRef ? "Hide" : "Reveal"} reference solution & explanation</button>
            {showRef && (
              <div className="mt-3 space-y-2">
                <pre className="code-font overflow-x-auto rounded-xl bg-slate-950 p-4 text-xs text-emerald-200">{selected.reference}</pre>
                <p className="rounded-xl bg-cyan-400/5 p-3 text-xs text-slate-300"><span className="font-bold text-cyan-300">Why it works:</span> {selected.explanation}</p>
                <p className="rounded-xl bg-slate-950/60 p-3 text-xs text-slate-400"><span className="font-bold text-slate-300">Alternative:</span> {selected.alternative}</p>
              </div>
            )}
            <p className="mt-3 flex items-center gap-2 text-[11px] text-slate-500"><Table2 className="h-3 w-3" /> Accenture Reported SQL Questions are kept separate from Accenture-pattern practice — see the source label on each exercise.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
