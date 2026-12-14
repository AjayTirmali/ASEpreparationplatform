"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Map, Code2, Database, FileQuestion, Braces, Mic, ClipboardList, MessagesSquare, BarChart3, Settings, ShieldCheck, Menu, X, Zap, Target } from "lucide-react";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/roadmap", label: "Learning Roadmap", icon: Map },
  { href: "/dsa", label: "DSA Practice", icon: Code2 },
  { href: "/sql", label: "SQL Laboratory", icon: Database },
  { href: "/mcq", label: "Technical MCQs", icon: FileQuestion },
  { href: "/pseudocode", label: "Pseudocode", icon: Braces },
  { href: "/communication", label: "Communication Lab", icon: Mic },
  { href: "/mocks", label: "Mock Tests", icon: ClipboardList },
  { href: "/interview", label: "Interview Prep", icon: MessagesSquare },
  { href: "/analytics", label: "Performance Analytics", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/admin", label: "Admin", icon: ShieldCheck },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState<{ name: string; targetRole: string } | null>(null);
  useEffect(() => {
    fetch("/api/profile").then(r => r.json()).then(d => setProfile(d.profile)).catch(() => {});
  }, [pathname]);
  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-slate-800 px-5 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-violet-500 shadow-lg shadow-cyan-500/20">
          <Zap className="h-5 w-5 text-slate-950" strokeWidth={2.5} />
        </div>
        <div>
          <p className="text-sm font-black tracking-tight text-white">ASE PREP</p>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-400">Accenture Ready</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV.map(item => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} onClick={() => setOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${active ? "bg-cyan-400/10 text-cyan-300 border border-cyan-400/20" : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200 border border-transparent"}`}>
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-slate-800 p-4">
        <div className="flex items-center gap-3 rounded-xl bg-slate-900/80 p-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400/30 to-violet-500/30 text-sm font-bold text-cyan-300">
            {(profile?.name || "C")[0].toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{profile?.name || "Candidate"}</p>
            <p className="flex items-center gap-1 text-[11px] text-slate-500"><Target className="h-3 w-3" /> Target: {profile?.targetRole || "ASE"}</p>
          </div>
        </div>
      </div>
    </div>
  );
  return (
    <div className="min-h-screen bg-[#060913]">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/3 h-96 w-96 rounded-full bg-cyan-500/8 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-violet-500/8 blur-3xl" />
      </div>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-slate-800/80 bg-[#0A0F1E]/90 backdrop-blur lg:block">{sidebar}</aside>
      <div className={`fixed inset-0 z-50 lg:hidden ${open ? "" : "pointer-events-none"}`}>
        <div className={`absolute inset-0 bg-black/60 transition-opacity ${open ? "opacity-100" : "opacity-0"}`} onClick={() => setOpen(false)} />
        <aside className={`absolute inset-y-0 left-0 w-72 bg-[#0A0F1E] transition-transform ${open ? "translate-x-0" : "-translate-x-full"}`}>{sidebar}</aside>
      </div>
      <div className="relative lg:pl-64">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-800/80 bg-[#060913]/85 px-4 py-3 backdrop-blur lg:px-8">
          <button className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu className="h-5 w-5" /></button>
          <p className="hidden text-xs font-medium text-slate-500 lg:block">ASE · Advanced ASE · DSA · SQL · Communication · Mocks</p>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-[11px] font-semibold text-emerald-300"><span className="anim-pulse-dot h-1.5 w-1.5 rounded-full bg-emerald-400" /> Sandbox ready</span>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6 lg:px-8 lg:py-8">{children}</main>
        <footer className="border-t border-slate-800/60 px-8 py-6 text-center text-[11px] text-slate-600">
          Practice questions are Accenture-pattern originals unless labelled candidate-reported. No question here is claimed to be an official Accenture exam question.
        </footer>
      </div>
    </div>
  );
}
