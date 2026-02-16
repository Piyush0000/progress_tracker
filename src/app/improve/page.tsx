"use client";

import { useEffect, useState } from "react";
import { getLogs } from "@/lib/storage";
import { DayLog } from "@/types";
import { format, differenceInDays } from "date-fns";
import { Activity, Skull, AlertTriangle, Repeat, BarChart2, Hash } from "lucide-react";

export default function ImprovePage() {
  const [logs, setLogs] = useState<Record<string, DayLog>>({});
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setLogs(getLogs());
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const allLogs = Object.values(logs).sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const allProblems = allLogs.flatMap(log => log.dsa);
  const allSubjects = allLogs.filter(log => log.subject).map(log => ({ ...log.subject, date: log.date }));

  // 1. Weak Topics
  const weakTopics: Record<string, number> = {};
  allProblems.filter(p => p.status === "Couldn't Solve").forEach(p => {
    weakTopics[p.topic] = (weakTopics[p.topic] || 0) + 1;
  });
  const sortedWeakTopics = Object.entries(weakTopics).sort((a,b) => b[1] - a[1]).slice(0, 5);

  // 2. Low Confidence Subjects
  const lowConfidence = allSubjects.filter(s => s.confidence <= 2).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // 3. Lazy Streaks (consecutive days with 0 DSA)
  const calculateLazyStreaks = () => {
    if (allLogs.length === 0) return [];
    const streaks: { start: string, end: string, count: number }[] = [];
    let currentStreak: { start: string, count: number } | null = null;
    
    // Fill gaps in dates for accurate streak calculation
    const start = new Date(allLogs[0].date);
    const end = new Date();
    const daysSince = differenceInDays(end, start);
    
    for (let i = 0; i <= daysSince; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const ds = format(d, "yyyy-MM-dd");
      const log = logs[ds];
      const hasDSA = log && log.dsa && log.dsa.length > 0;
      
      if (!hasDSA) {
        if (!currentStreak) currentStreak = { start: ds, count: 1 };
        else currentStreak.count++;
      } else {
        if (currentStreak && currentStreak.count >= 2) {
          streaks.push({ ...currentStreak, end: format(new Date(d.setDate(d.getDate() - 1)), "yyyy-MM-dd") });
        }
        currentStreak = null;
      }
    }
    if (currentStreak && currentStreak.count >= 2) streaks.push({ ...currentStreak, end: format(end, "yyyy-MM-dd") });
    return streaks.sort((a,b) => b.count - a.count);
  };
  
  const lazyStreaks = calculateLazyStreaks();

  // 4. Revisited Topics
  const revisitedTopics: Record<string, number> = {};
  allProblems.forEach(p => {
    revisitedTopics[p.topic] = (revisitedTopics[p.topic] || 0) + 1;
  });
  const topRevisited = Object.entries(revisitedTopics).filter(([_, count]) => count > 1).sort((a,b) => b[1] - a[1]).slice(0, 5);

  // 5. Total Stats
  const totalProblems = allProblems.length;
  const totalSubjects = allSubjects.length;
  
  const calculateLongestStreak = () => {
    let max = 0;
    let current = 0;
    const start = allLogs.length > 0 ? new Date(allLogs[0].date) : new Date();
    const end = new Date();
    const days = differenceInDays(end, start);
    
    for (let i = 0; i <= days; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const log = logs[format(d, "yyyy-MM-dd")];
      if (log && log.dsa && log.dsa.length > 0) {
        current++;
        max = Math.max(max, current);
      } else {
        current = 0;
      }
    }
    return max;
  };

  return (
    <div className="space-y-12 pb-20">
      <header>
        <h1 className="text-3xl font-bold">SYSTEM_ANALYSIS</h1>
        <p className="text-terminal-muted">Identifying patterns and bottlenecks in current workflow.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* WEAK TOPICS */}
        <div className="terminal-card border-red-500/20">
          <div className="flex justify-between items-center mb-6">
             <h2 className="text-xl font-bold flex items-center gap-2">
                <Skull className="w-5 h-5 text-red-500" /> WEAK_TOPICS
             </h2>
             <span className="text-[10px] bg-red-500/10 text-red-500 px-2 rounded font-bold uppercase">Status = Failed</span>
          </div>
          <div className="space-y-4">
            {sortedWeakTopics.length > 0 ? sortedWeakTopics.map(([topic, count]) => (
              <div key={topic} className="flex items-center justify-between p-3 bg-terminal-dark/50 border border-terminal-border rounded">
                <span className="font-bold">{topic}</span>
                <span className="text-red-500 font-mono">{count} failures</span>
              </div>
            )) : <p className="text-terminal-muted py-10 text-center italic">No failures recorded yet. Impressive.</p>}
          </div>
        </div>

        {/* LOW CONFIDENCE */}
        <div className="terminal-card border-orange-500/20">
          <div className="flex justify-between items-center mb-6">
             <h2 className="text-xl font-bold flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-orange-500" /> LOW_CONFIDENCE_SUBJECTS
             </h2>
             <span className="text-[10px] bg-orange-500/10 text-orange-500 px-2 rounded font-bold uppercase">Rating ≤ 2</span>
          </div>
          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
            {lowConfidence.length > 0 ? lowConfidence.map((s, i) => (
              <div key={i} className="flex flex-col p-3 bg-terminal-dark/50 border border-terminal-border rounded">
                <div className="flex justify-between">
                  <span className="text-xs text-terminal-muted">{s.date}</span>
                  <span className="text-orange-500 text-xs font-bold uppercase">{s.subject}</span>
                </div>
                <span className="font-bold text-sm mt-1">{s.topic}</span>
              </div>
            )) : <p className="text-terminal-muted py-10 text-center italic">Confidence remains optimal across all subjects.</p>}
          </div>
        </div>

        {/* LAZY STREAKS */}
        <div className="terminal-card">
           <h2 className="text-xl font-bold flex items-center gap-2 mb-6">
              <Activity className="w-5 h-5 text-terminal-muted" /> LAZY_STREAKS
           </h2>
           <div className="space-y-4">
             {lazyStreaks.length > 0 ? lazyStreaks.map((streak, i) => (
               <div key={i} className="flex items-center gap-4 p-4 border border-terminal-border rounded hover:border-terminal-muted transition-all">
                  <div className="text-2xl font-black text-terminal-muted">{streak.count}</div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold uppercase text-terminal-muted tracking-widest">Consecutive Days</span>
                    <span className="text-xs font-mono">{streak.start} <span className="text-terminal-muted">→</span> {streak.end}</span>
                  </div>
               </div>
             )) : <p className="text-terminal-muted py-10 text-center italic">No significant lazy streaks detected. Consistency is high.</p>}
           </div>
        </div>

        {/* REVISITED TOPICS */}
        <div className="terminal-card">
           <h2 className="text-xl font-bold flex items-center gap-2 mb-6">
              <Repeat className="w-5 h-5 text-terminal-green" /> REVISITED_TOPICS
           </h2>
           <div className="space-y-4">
             {topRevisited.length > 0 ? topRevisited.map(([topic, count]) => (
               <div key={topic} className="flex items-center justify-between p-3 bg-terminal-secondary/50 rounded">
                 <div className="flex items-center gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-terminal-green animate-pulse"></div>
                    <span className="font-bold">{topic}</span>
                 </div>
                 <div className="flex items-center gap-1">
                   <span className="text-lg font-bold">{count}</span>
                   <span className="text-[10px] text-terminal-muted uppercase">Logs</span>
                 </div>
               </div>
             )) : <p className="text-terminal-muted py-10 text-center italic">No recurring topics yet. Exploring new territory.</p>}
           </div>
        </div>
      </div>

      {/* ALL-TIME STATS RECAP */}
      <section className="terminal-card bg-terminal-green/5 border-terminal-green/20">
         <h2 className="text-xl font-bold flex items-center gap-2 mb-8">
            <BarChart2 className="w-5 h-5 text-terminal-green" /> LIFETIME_METRICS
         </h2>
         <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="space-y-1">
               <p className="text-[10px] font-bold text-terminal-muted uppercase tracking-widest">Total DSA Solved</p>
               <p className="text-5xl font-black">{totalProblems}</p>
            </div>
            <div className="space-y-1">
               <p className="text-[10px] font-bold text-terminal-muted uppercase tracking-widest">Subjects Covered</p>
               <p className="text-5xl font-black">{totalSubjects}</p>
            </div>
            <div className="space-y-1">
               <p className="text-[10px] font-bold text-terminal-muted uppercase tracking-widest">Longest Streak</p>
               <div className="flex items-baseline gap-2">
                 <p className="text-5xl font-black">{calculateLongestStreak()}</p>
                 <span className="text-xs text-terminal-muted uppercase font-bold">Days</span>
               </div>
            </div>
            <div className="space-y-1 flex flex-col justify-end">
               <div className="p-2 border border-terminal-green/30 rounded text-center">
                  <p className="text-[10px] font-bold text-terminal-green uppercase tracking-tighter">System Uptime</p>
                  <p className="text-sm font-mono mt-1">v1.4.2_STABLE</p>
               </div>
            </div>
         </div>
      </section>
    </div>
  );
}
