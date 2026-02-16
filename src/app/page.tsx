"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { getLogs, getSettings } from "@/lib/storage";
import { getTodaySubject, getStreak } from "@/lib/logic";
import { DayLog } from "@/types";
import Link from "next/link";
import { Plus, Flame, Zap, AlertCircle } from "lucide-react";

export default function Dashboard() {
  const [logs, setLogs] = useState<Record<string, DayLog>>({});
  const [settings, setSettings] = useState(getSettings());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setLogs(getLogs());
    setSettings(getSettings());
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const today = new Date();
  const dateStr = today.toISOString().split('T')[0];
  const todayLog = logs[dateStr];
  const subject = getTodaySubject(today, settings.rotationStartDate);
  const streak = getStreak(logs);

  const dsaCount = todayLog?.dsa?.length || 0;
  
  // Calculate lazy days this week (starts Monday)
  const getLazyDaysThisWeek = () => {
    let count = 0;
    const curr = new Date();
    // Get Monday of current week
    const day = curr.getDay();
    const diff = curr.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(curr.setDate(diff));
    
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const ds = d.toISOString().split('T')[0];
      if (d > new Date()) break; // Don't count future days
      if (!logs[ds] || !logs[ds].dsa || logs[ds].dsa.length === 0) {
        count++;
      }
    }
    return count;
  };

  const lazyDays = getLazyDaysThisWeek();

  return (
    <div className="space-y-8">
      <header>
        <p className="text-terminal-muted mb-1">{format(today, "EEEE, MMMM do")}</p>
        <h1 className="text-3xl font-bold">Welcome back, <span className="text-terminal-green italic">Agent</span>.</h1>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Today's Subject */}
        <div className="md:col-span-2 terminal-card bg-gradient-to-br from-terminal-secondary to-terminal-dark border-terminal-green/30">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-terminal-muted text-sm uppercase tracking-widest mb-2 font-bold">Today's Focus</p>
              <h2 className="text-5xl font-extrabold text-terminal-green mb-4">{subject}</h2>
              <div className="flex gap-4">
                <Link href="/log" className="terminal-button flex items-center gap-2 text-sm">
                  <Plus className="w-4 h-4" /> Log Study Topic
                </Link>
              </div>
            </div>
            <div className="bg-terminal-green/10 p-4 rounded-full">
              <Zap className="w-8 h-8 text-terminal-green" />
            </div>
          </div>
        </div>

        {/* DSA Status */}
        <div className="terminal-card flex flex-col justify-between">
          <div>
            <p className="text-terminal-muted text-sm uppercase tracking-widest mb-2 font-bold">DSA Progress</p>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-bold text-terminal-green">{dsaCount}</span>
              <span className="text-2xl text-terminal-muted">/ 2</span>
            </div>
            <p className="text-terminal-muted text-xs mt-2">Problems completed today</p>
          </div>
          <div className="mt-8">
            <div className="w-full bg-terminal-dark h-2 rounded-full overflow-hidden border border-terminal-border">
              <div 
                className="bg-terminal-green h-full transition-all duration-1000" 
                style={{ width: `${Math.min((dsaCount / 2) * 100, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Streak Counter */}
        <div className="terminal-card flex items-center gap-6">
          <div className="bg-orange-500/10 p-4 rounded-lg">
            <Flame className="w-10 h-10 text-orange-500" />
          </div>
          <div>
            <p className="text-terminal-muted text-xs uppercase tracking-widest font-bold">Current Streak</p>
            <p className="text-4xl font-bold">{streak} <span className="text-sm text-terminal-muted font-normal">days</span></p>
          </div>
        </div>

        {/* Lazy Days */}
        <div className="terminal-card flex items-center gap-6">
          <div className="bg-red-500/10 p-4 rounded-lg">
            <AlertCircle className="w-10 h-10 text-red-500" />
          </div>
          <div>
            <p className="text-terminal-muted text-xs uppercase tracking-widest font-bold">Lazy Days (Week)</p>
            <p className="text-4xl font-bold">{lazyDays}</p>
          </div>
        </div>

        {/* Quick Log Action */}
        <Link href="/log" className="terminal-card border-dashed flex flex-col items-center justify-center gap-4 hover:bg-terminal-green/5 group">
          <div className="w-12 h-12 rounded-full border border-terminal-muted flex items-center justify-center group-hover:border-terminal-green group-hover:text-terminal-green transition-colors">
            <Plus className="w-6 h-6" />
          </div>
          <span className="text-terminal-muted group-hover:text-terminal-green transition-colors font-bold uppercase tracking-tighter">Quick Log Today</span>
        </Link>
      </div>

      <section>
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <span className="text-terminal-green">&gt;</span> SYSTEM_STATUS
        </h3>
        <div className="terminal-card p-4 text-xs font-mono space-y-2 opacity-70">
          <p>[OK] ROTATION_START_DATE: {settings.rotationStartDate}</p>
          <p>[OK] PERSISTENCE: LOCAL_STORAGE</p>
          <p>[OK] UI_THEME: TERMINAL_HACKER</p>
          <p>[OK] CURRENT_SESSION: ACTIVE</p>
        </div>
      </section>
    </div>
  );
}
