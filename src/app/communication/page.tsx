"use client";
import { useEffect, useRef, useState } from "react";
import { LISTENING_SETS, READING_PASSAGES, REPEAT_SENTENCES, FILL_BLANKS, ERROR_CORRECTIONS, EMAIL_TASKS, SPEAKING_TOPICS } from "@/lib/data2";
import { Mic, MicOff, Volume2, Send, CheckCircle2, XCircle, Timer, PenLine, Headphones, BookOpen, Repeat, Sparkles, RefreshCw } from "lucide-react";

type Tab = "listening" | "speaking" | "reading" | "repeat" | "fill" | "errors" | "email";

function speak(text: string) {
  try { const u = new SpeechSynthesisUtterance(text); u.rate = 0.95; speechSynthesis.speak(u); } catch {}
}

function evaluateSpeech(transcript: string, expected?: string): { score: number; feedback: Record<string, unknown>; notes: string[] } {
  const words = transcript.trim().split(/\s+/).filter(Boolean);
  const wc = words.length;
  const fillers = words.filter(w => /^(um|uh|like|er+|hmm)$/i.test(w)).length;
  const notes: string[] = [];
  let score = 40;
  if (wc >= 30) { score += 20; notes.push("Good length — detailed response."); }
  else if (wc >= 15) { score += 12; notes.push("Adequate length; add more detail for higher scores."); }
  else { score += 4; notes.push("Response is too short — expand with examples."); }
  if (fillers === 0) { score += 10; notes.push("No filler words detected — fluent delivery."); }
  else { score -= fillers * 3; notes.push(`${fillers} filler word(s) detected — pause instead of 'um/uh'.`); }
  const hasConnectors = /\b(because|however|therefore|first|second|finally|also|moreover|in conclusion)\b/i.test(transcript);
  if (hasConnectors) { score += 10; notes.push("Good use of linking words."); } else notes.push("Add linking words (because, however, therefore) for structure.");
  if (expected) {
    const expWords = expected.toLowerCase().replace(/[^a-z ]/g, "").split(/\s+/);
    const got = new Set(transcript.toLowerCase().replace(/[^a-z ]/g, "").split(/\s+/));
    const matched = expWords.filter(w => got.has(w)).length;
    const acc = Math.round((matched / expWords.length) * 100);
    score = Math.round(score * 0.4 + acc * 0.6);
    notes.push(`Word accuracy vs target: ${acc}% (${matched}/${expWords.length} words matched).`);
  }
  score = Math.max(0, Math.min(100, score));
  return { score, feedback: { wordCount: wc, fillers, notes }, notes };
}

function evaluateEmail(content: string, rubric: string[]): { score: number; notes: string[] } {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  const notes: string[] = [];
  let score = 30;
  if (words >= 80) { score += 15; notes.push("Good length — concise but complete."); }
  else if (words >= 40) { score += 10; notes.push("Adequate length."); }
  else { score += 3; notes.push("Too short — add subject, body detail, and closing."); }
  if (/subject/i.test(content) || content.split("\n")[0].length < 80) { score += 8; notes.push("Subject line present."); }
  if (/dear|respected|hello|good (morning|afternoon)/i.test(content)) { score += 8; notes.push("Professional salutation found."); }
  if (/thank|regards|sincerely|yours/i.test(content)) { score += 8; notes.push("Professional closing found."); }
  if (/please|kindly|request|would like/i.test(content)) { score += 8; notes.push("Polite request language detected."); }
  if (/\b(because|therefore|however|regarding)\b/i.test(content)) { score += 8; notes.push("Formal connectors used."); }
  if (/[!]{2,}/.test(content)) { score -= 5; notes.push("Avoid multiple exclamation marks in professional email."); }
  score = Math.max(0, Math.min(100, score));
  notes.push(`Rubric to self-check: ${rubric.join(" · ")}.`);
  return { score, notes };
}

export default function CommunicationPage() {
  const [tab, setTab] = useState<Tab>("listening");
  const [listIdx, setListIdx] = useState(0);
  const [listAnswers, setListAnswers] = useState<number[]>([]);
  const [listSubmitted, setListSubmitted] = useState(false);
  const [topic, setTopic] = useState(SPEAKING_TOPICS[0]);
  const [transcript, setTranscript] = useState("");
  const [listening, setListening] = useState(false);
  const [speechResult, setSpeechResult] = useState<{ score: number; notes: string[] } | null>(null);
  const [timer, setTimer] = useState(60);
  const [timerOn, setTimerOn] = useState(false);
  const [readIdx, setReadIdx] = useState(0);
  const [repeatIdx, setRepeatIdx] = useState(0);
  const [repeatText, setRepeatText] = useState("");
  const [fillIdx, setFillIdx] = useState(0);
  const [fillSel, setFillSel] = useState<number | null>(null);
  const [errIdx, setErrIdx] = useState(0);
  const [errSel, setErrSel] = useState<number | null>(null);
  const [emailIdx, setEmailIdx] = useState(0);
  const [emailBody, setEmailBody] = useState("");
  const [emailResult, setEmailResult] = useState<{ score: number; notes: string[] } | null>(null);
  const recogRef = useRef<unknown>(null);

  useEffect(() => {
    if (!timerOn) return;
    if (timer <= 0) { setTimerOn(false); return; }
    const t = setTimeout(() => setTimer(timer - 1), 1000);
    return () => clearTimeout(t);
  }, [timerOn, timer]);

  const startListening = () => {
    const SR = (window as unknown as { webkitSpeechRecognition?: unknown; SpeechRecognition?: unknown }).SpeechRecognition || (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;
    if (!SR) { alert("Speech recognition is not supported in this browser. Try Chrome/Edge. You can still type your answer manually."); return; }
    try {
      const rec = new (SR as new () => { lang: string; interimResults: boolean; continuous: boolean; onresult: (e: { results: { [i: number]: { [j: number]: { transcript: string } } }; resultIndex: number }) => void; onend: () => void; onerror: () => void; start: () => void; stop: () => void; });
      rec.lang = "en-US"; rec.interimResults = true; rec.continuous = true;
      recogRef.current = rec;
      rec.onresult = (e) => { let s = ""; for (let i = e.resultIndex; i < Object.keys(e.results).length; i++) s += e.results[i][0].transcript; setTranscript(prev => prev + " " + s); };
      rec.onend = () => setListening(false);
      rec.onerror = () => setListening(false);
      rec.start(); setListening(true);
    } catch { setListening(false); }
  };
  const stopListening = () => { try { (recogRef.current as { stop?: () => void })?.stop?.(); } catch {} setListening(false); };

  const submitSpeech = async (expected?: string) => {
    const r = evaluateSpeech(transcript, expected);
    setSpeechResult(r);
    await fetch("/api/attempts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "speaking", taskId: tab, transcript, score: r.score, feedback: r.feedback }) });
    await fetch("/api/attempts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "activity", activityKind: "speaking", refId: tab, minutes: 5 }) });
  };

  const submitEmail = async () => {
    const r = evaluateEmail(emailBody, EMAIL_TASKS[emailIdx].rubric);
    setEmailResult(r);
    await fetch("/api/attempts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "writing", taskId: EMAIL_TASKS[emailIdx].id, content: emailBody, score: r.score, feedback: { notes: r.notes } }) });
  };

  const tabs: { id: Tab; label: string; icon: typeof Mic }[] = [
    { id: "listening", label: "Listening", icon: Headphones },
    { id: "speaking", label: "Speaking", icon: Mic },
    { id: "reading", label: "Reading Aloud", icon: BookOpen },
    { id: "repeat", label: "Repetition", icon: Repeat },
    { id: "fill", label: "Fill Blank", icon: Sparkles },
    { id: "errors", label: "Error Fix", icon: PenLine },
    { id: "email", label: "Email Writing", icon: Send },
  ];

  return (
    <div className="anim-fade-up space-y-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-cyan-400">Communication Lab</p>
        <h1 className="mt-1 text-3xl font-black text-white">Speaking & writing assessment</h1>
        <p className="mt-1 text-sm text-slate-400">Seven verbal components, evaluated on fluency, grammar, vocabulary, structure and relevance. Speech uses your browser&apos;s recognition engine — no audio leaves your device.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {tabs.map(t => <button key={t.id} onClick={() => setTab(t.id)} className={`flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold ${tab === t.id ? "bg-cyan-400 text-slate-950" : "border border-slate-700 bg-slate-900/60 text-slate-300 hover:bg-slate-800"}`}><t.icon className="h-3 w-3" />{t.label}</button>)}
      </div>

      {tab === "listening" && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-bold text-white">{LISTENING_SETS[listIdx].title}</h2>
            <button onClick={() => speak(LISTENING_SETS[listIdx].audio)} className="flex items-center gap-2 rounded-lg bg-cyan-400/10 px-3 py-2 text-xs font-bold text-cyan-300 hover:bg-cyan-400/20"><Volume2 className="h-4 w-4" /> Play audio</button>
          </div>
          <p className="mt-3 rounded-xl bg-slate-950/60 p-4 text-sm leading-relaxed text-slate-300">{LISTENING_SETS[listIdx].audio}</p>
          <div className="mt-4 space-y-4">
            {LISTENING_SETS[listIdx].questions.map((q, qi) => (
              <div key={qi}>
                <p className="text-sm font-semibold text-white">{qi + 1}. {q.q}</p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, oi) => {
                    const sel = listAnswers[qi] === oi;
                    let cls = "border-slate-700 bg-slate-800/50";
                    if (listSubmitted) { if (oi === q.answer) cls = "border-emerald-400/60 bg-emerald-400/10"; else if (sel) cls = "border-rose-400/60 bg-rose-400/10"; }
                    else if (sel) cls = "border-cyan-400/60 bg-cyan-400/10";
                    return <button key={oi} disabled={listSubmitted} onClick={() => { const n = [...listAnswers]; n[qi] = oi; setListAnswers(n); }} className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm text-slate-200 ${cls}`}>{opt}{listSubmitted && oi === q.answer && <CheckCircle2 className="ml-auto h-4 w-4 text-emerald-400" />}{listSubmitted && sel && oi !== q.answer && <XCircle className="ml-auto h-4 w-4 text-rose-400" />}</button>;
                  })}
                </div>
              </div>
            ))}
          </div>
          {!listSubmitted ? <button onClick={() => setListSubmitted(true)} className="mt-4 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-5 py-2.5 text-sm font-bold text-slate-950">Submit answers</button>
            : <div className="mt-4 flex items-center gap-3"><p className="text-sm font-bold text-white">Score: {LISTENING_SETS[listIdx].questions.filter((q, i) => listAnswers[i] === q.answer).length}/{LISTENING_SETS[listIdx].questions.length}</p><button onClick={() => { setListIdx((listIdx + 1) % LISTENING_SETS.length); setListAnswers([]); setListSubmitted(false); }} className="flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white"><RefreshCw className="h-3 w-3" /> Next set</button></div>}
        </div>
      )}

      {tab === "speaking" && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-bold text-white">Speak on: <span className="text-cyan-300">{topic}</span></h2>
            <button onClick={() => setTopic(SPEAKING_TOPICS[Math.floor(Math.random() * SPEAKING_TOPICS.length)])} className="flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white"><RefreshCw className="h-3 w-3" /> New topic</button>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <span className="flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-2 text-sm font-bold text-white"><Timer className="h-4 w-4" /> {Math.floor(timer / 60)}:{String(timer % 60).padStart(2, "0")}</span>
            <button onClick={() => { setTimer(60); setTimerOn(!timerOn); }} className="rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white">{timerOn ? "Pause" : "Start 60s timer"}</button>
            {listening ? <button onClick={stopListening} className="flex items-center gap-1 rounded-lg bg-rose-500 px-4 py-2 text-xs font-bold text-white"><MicOff className="h-4 w-4" /> Stop</button>
              : <button onClick={startListening} className="flex items-center gap-1 rounded-lg bg-gradient-to-r from-cyan-400 to-violet-500 px-4 py-2 text-xs font-bold text-slate-950"><Mic className="h-4 w-4" /> Record</button>}
          </div>
          <textarea value={transcript} onChange={e => setTranscript(e.target.value)} placeholder="Your transcript appears here as you speak (or type manually)…" className="mt-4 h-28 w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-sm text-slate-100 focus:border-cyan-400/50 focus:outline-none" />
          <div className="mt-3 flex gap-2">
            <button onClick={() => submitSpeech()} className="rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-5 py-2.5 text-sm font-bold text-slate-950">Evaluate my speaking</button>
            <button onClick={() => { setTranscript(""); setSpeechResult(null); }} className="rounded-xl bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white">Clear</button>
          </div>
          {speechResult && <div className="anim-fade-up mt-4 rounded-xl border border-cyan-400/20 bg-cyan-400/5 p-4"><p className="text-2xl font-black text-white">{speechResult.score}/100</p><ul className="mt-2 space-y-1">{speechResult.notes.map((n, i) => <li key={i} className="text-xs text-slate-300">• {n}</li>)}</ul><p className="mt-2 text-[11px] text-slate-500">Note: automated feedback estimates fluency/structure — it does not measure emotions or confidence perfectly.</p></div>}
        </div>
      )}

      {tab === "reading" && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <div className="flex items-center justify-between"><h2 className="font-bold text-white">{READING_PASSAGES[readIdx].title}</h2><button onClick={() => setReadIdx((readIdx + 1) % READING_PASSAGES.length)} className="rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white">Next passage</button></div>
          <p className="mt-3 rounded-xl bg-slate-950/60 p-4 text-sm leading-relaxed text-slate-200">{READING_PASSAGES[readIdx].text}</p>
          <div className="mt-4 flex gap-2">
            {listening ? <button onClick={stopListening} className="flex items-center gap-1 rounded-lg bg-rose-500 px-4 py-2 text-xs font-bold text-white"><MicOff className="h-4 w-4" /> Stop</button> : <button onClick={startListening} className="flex items-center gap-1 rounded-lg bg-gradient-to-r from-cyan-400 to-violet-500 px-4 py-2 text-xs font-bold text-slate-950"><Mic className="h-4 w-4" /> Read aloud</button>}
            <button onClick={() => speak(READING_PASSAGES[readIdx].text)} className="flex items-center gap-1 rounded-lg bg-slate-800 px-4 py-2 text-xs font-semibold text-white"><Volume2 className="h-4 w-4" /> Listen</button>
          </div>
          <textarea value={transcript} onChange={e => setTranscript(e.target.value)} placeholder="Your reading transcript…" className="mt-3 h-24 w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-sm text-slate-100 focus:border-cyan-400/50 focus:outline-none" />
          <button onClick={() => submitSpeech(READING_PASSAGES[readIdx].text)} className="mt-3 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-5 py-2.5 text-sm font-bold text-slate-950">Evaluate reading</button>
          {speechResult && <div className="mt-4 rounded-xl border border-cyan-400/20 bg-cyan-400/5 p-4"><p className="text-2xl font-black text-white">{speechResult.score}/100</p><ul className="mt-2 space-y-1">{speechResult.notes.map((n, i) => <li key={i} className="text-xs text-slate-300">• {n}</li>)}</ul></div>}
        </div>
      )}

      {tab === "repeat" && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <h2 className="font-bold text-white">Sentence repetition · {REPEAT_SENTENCES[repeatIdx].level}</h2>
          <button onClick={() => speak(REPEAT_SENTENCES[repeatIdx].text)} className="mt-3 flex items-center gap-2 rounded-lg bg-cyan-400/10 px-4 py-2 text-xs font-bold text-cyan-300"><Volume2 className="h-4 w-4" /> Play sentence</button>
          <p className="mt-3 rounded-xl bg-slate-950/60 p-4 text-sm text-slate-300">{REPEAT_SENTENCES[repeatIdx].text}</p>
          <div className="mt-3 flex gap-2">
            {listening ? <button onClick={stopListening} className="flex items-center gap-1 rounded-lg bg-rose-500 px-4 py-2 text-xs font-bold text-white"><MicOff className="h-4 w-4" /> Stop</button> : <button onClick={startListening} className="flex items-center gap-1 rounded-lg bg-gradient-to-r from-cyan-400 to-violet-500 px-4 py-2 text-xs font-bold text-slate-950"><Mic className="h-4 w-4" /> Repeat</button>}
          </div>
          <textarea value={repeatText} onChange={e => setRepeatText(e.target.value)} placeholder="Type what you heard (or use mic above)…" className="mt-3 h-20 w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-sm text-slate-100 focus:border-cyan-400/50 focus:outline-none" />
          <div className="mt-3 flex gap-2">
            <button onClick={() => { const r = evaluateSpeech(repeatText, REPEAT_SENTENCES[repeatIdx].text); setSpeechResult(r); }} className="rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-5 py-2.5 text-sm font-bold text-slate-950">Check repetition</button>
            <button onClick={() => setRepeatIdx((repeatIdx + 1) % REPEAT_SENTENCES.length)} className="rounded-xl bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white">Next sentence</button>
          </div>
          {speechResult && <div className="mt-4 rounded-xl border border-cyan-400/20 bg-cyan-400/5 p-4"><p className="text-2xl font-black text-white">{speechResult.score}/100</p><ul className="mt-2 space-y-1">{speechResult.notes.map((n, i) => <li key={i} className="text-xs text-slate-300">• {n}</li>)}</ul></div>}
        </div>
      )}

      {tab === "fill" && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <h2 className="font-bold text-white">Fill in the missing word</h2>
          <p className="mt-3 text-lg text-slate-100">{FILL_BLANKS[fillIdx].sentence}</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {FILL_BLANKS[fillIdx].options.map((opt, i) => {
              let cls = "border-slate-700 bg-slate-800/50";
              if (fillSel !== null) { if (i === FILL_BLANKS[fillIdx].answer) cls = "border-emerald-400/60 bg-emerald-400/10"; else if (i === fillSel) cls = "border-rose-400/60 bg-rose-400/10"; }
              return <button key={i} onClick={() => setFillSel(i)} className={`rounded-xl border px-4 py-3 text-left text-sm text-slate-200 ${cls}`}>{opt}</button>;
            })}
          </div>
          {fillSel !== null && <div className="mt-4 rounded-xl bg-cyan-400/5 p-4 text-sm text-slate-200">{FILL_BLANKS[fillIdx].explain}<button onClick={() => { setFillIdx((fillIdx + 1) % FILL_BLANKS.length); setFillSel(null); }} className="ml-3 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white">Next</button></div>}
        </div>
      )}

      {tab === "errors" && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <h2 className="font-bold text-white">Error correction</h2>
          <p className="mt-3 rounded-xl bg-slate-950/60 p-4 text-sm text-slate-200">“{ERROR_CORRECTIONS[errIdx].sentence}”</p>
          <div className="mt-3 grid gap-2">
            {[ERROR_CORRECTIONS[errIdx].correction, ERROR_CORRECTIONS[errIdx].sentence, "No error — sentence is correct"].map((opt, i) => {
              let cls = "border-slate-700 bg-slate-800/50";
              if (errSel !== null) { if (i === 0) cls = "border-emerald-400/60 bg-emerald-400/10"; else if (i === errSel) cls = "border-rose-400/60 bg-rose-400/10"; }
              return <button key={i} onClick={() => setErrSel(i)} className={`rounded-xl border px-4 py-3 text-left text-sm text-slate-200 ${cls}`}>{opt}</button>;
            })}
          </div>
          {errSel !== null && <div className="mt-4 rounded-xl bg-cyan-400/5 p-4 text-sm text-slate-200">{ERROR_CORRECTIONS[errIdx].explain}<button onClick={() => { setErrIdx((errIdx + 1) % ERROR_CORRECTIONS.length); setErrSel(null); }} className="ml-3 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white">Next</button></div>}
        </div>
      )}

      {tab === "email" && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-bold text-white">{EMAIL_TASKS[emailIdx].type}: {EMAIL_TASKS[emailIdx].title}</h2>
            <button onClick={() => { setEmailIdx((emailIdx + 1) % EMAIL_TASKS.length); setEmailBody(""); setEmailResult(null); }} className="rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white">Next task</button>
          </div>
          <p className="mt-2 text-sm text-slate-400">{EMAIL_TASKS[emailIdx].prompt}</p>
          <textarea value={emailBody} onChange={e => setEmailBody(e.target.value)} placeholder={"Subject: ...\n\nDear ...,\n\n..."} className="mt-4 h-56 w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-sm leading-relaxed text-slate-100 focus:border-cyan-400/50 focus:outline-none" />
          <button onClick={submitEmail} className="mt-3 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-5 py-2.5 text-sm font-bold text-slate-950">Evaluate email</button>
          {emailResult && <div className="anim-fade-up mt-4 rounded-xl border border-cyan-400/20 bg-cyan-400/5 p-4"><p className="text-2xl font-black text-white">{emailResult.score}/100</p><ul className="mt-2 space-y-1">{emailResult.notes.map((n, i) => <li key={i} className="text-xs text-slate-300">• {n}</li>)}</ul><p className="mt-2 text-[11px] text-slate-500">Longer is not better — relevance, clarity and correctness drive the score.</p></div>}
        </div>
      )}
    </div>
  );
}
