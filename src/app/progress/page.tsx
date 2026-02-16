"use client";

import { useState, useEffect } from "react";
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, startOfMonth, endOfMonth, subMonths, isSameMonth } from "date-fns";
import Link from "next/link";
import { getLogs } from "@/lib/storage";
import { DayLog, DSAProblem } from "@/types";
import { cn } from "@/lib/utils";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from "recharts";
import { Calendar, ChevronLeft, ChevronRight, TrendingUp, CircleAlert } from "lucide-react";

export default function ProgressPage() {
  const [activeTab, setActiveTab] = useState<'day' | 'week' | 'month'>('day');
  const [logs, setLogs] = useState<Record<string, DayLog>>({});
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setLogs(getLogs());
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const dateStr = format(selectedDate, "yyyy-MM-dd");
  const todayLog = logs[dateStr];

  // WEEK DATA
  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(selectedDate, { weekStartsOn: 1 });
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });
  
  const weekStats = weekDays.map((day: Date) => {
    const ds = format(day, "yyyy-MM-dd");
    const log = logs[ds];
    return {
      day: format(day, "EEE"),
      fullDate: ds,
      count: log?.dsa?.length || 0,
      problems: log?.dsa || [],
      subject: log?.subject?.subject || null,
      lazy: (log?.dsa?.length || 0) === 0
    };
  });

  const difficultyData = [
    { name: 'Easy', value: weekStats.reduce((acc: number, curr: any) => acc + curr.problems.filter((p: DSAProblem) => p.difficulty === 'Easy').length, 0), color: '#22c55e' },
    { name: 'Medium', value: weekStats.reduce((acc: number, curr: any) => acc + curr.problems.filter((p: DSAProblem) => p.difficulty === 'Medium').length, 0), color: '#eab308' },
    { name: 'Hard', value: weekStats.reduce((acc: number, curr: any) => acc + curr.problems.filter((p: DSAProblem) => p.difficulty === 'Hard').length, 0), color: '#ef4444' },
  ].filter(d => d.value > 0);

  const topicCount: Record<string, number> = {};
  weekStats.forEach((day: any) => {
    day.problems.forEach((p: DSAProblem) => {
      topicCount[p.topic] = (topicCount[p.topic] || 0) + 1;
    });
  });
  const topicData = Object.entries(topicCount).map(([name, value]) => ({ name, value })).sort((a,b) => b.value - a.value);

  const consistencyScore = Math.round((weekStats.filter((d: any) => d.count >= 2).length / 7) * 100);

  // MONTH DATA
  const monthStart = startOfMonth(selectedDate);
  const monthEnd = endOfMonth(selectedDate);
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });
  
  const monthStats = monthDays.map((day: Date) => {
    const ds = format(day, "yyyy-MM-dd");
    return {
      date: ds,
      count: logs[ds]?.dsa?.length || 0,
      subject: logs[ds]?.subject
    };
  });

  return (
    <div className="space-y-8 pb-20">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">PROGRESS_TRACKER</h1>
        <div className="flex bg-terminal-dark border border-terminal-border rounded-lg p-1">
          {['day', 'week', 'month'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={cn(
                "px-6 py-2 rounded-md font-bold text-xs uppercase transition-all",
                activeTab === tab ? "bg-terminal-green text-terminal-dark" : "text-terminal-muted hover:text-terminal-green"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'day' && (
        <div className="space-y-6 animate-in fade-in duration-500">
          <div className="flex items-center gap-4">
            <button onClick={() => setSelectedDate(d => new Date(d.setDate(d.getDate() - 1)))} className="p-2 hover:bg-terminal-secondary rounded border border-terminal-border">
              <ChevronLeft className="w-5 h-5 text-terminal-green" />
            </button>
            <div className="flex-1 terminal-card py-3 flex items-center justify-center gap-2 font-bold text-lg">
              <Calendar className="w-5 h-5 text-terminal-green" />
              {format(selectedDate, "MMMM do, yyyy")}
            </div>
            <button onClick={() => setSelectedDate(d => new Date(d.setDate(d.getDate() + 1)))} className="p-2 hover:bg-terminal-secondary rounded border border-terminal-border">
              <ChevronRight className="w-5 h-5 text-terminal-green" />
            </button>
          </div>

          {todayLog ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                 <h2 className="text-xl font-bold border-l-4 border-terminal-green pl-4">DSA PROBLEMS ({todayLog.dsa.length})</h2>
                 {todayLog.dsa.map((p, idx) => (
                   <div key={idx} className="terminal-card bg-terminal-dark/50 p-4 space-y-2">
                     <div className="flex justify-between items-start">
                       <h3 className="font-bold text-terminal-green">{p.name}</h3>
                       <span className={cn(
                         "text-[10px] px-2 py-0.5 rounded font-bold uppercase",
                         p.difficulty === 'Easy' ? "bg-green-500/20 text-green-500" :
                         p.difficulty === 'Medium' ? "bg-yellow-500/20 text-yellow-500" : "bg-red-500/20 text-red-500"
                       )}>{p.difficulty}</span>
                     </div>
                     <div className="flex gap-2 text-[10px] text-terminal-muted font-bold uppercase">
                       <span>{p.platform}</span>
                       <span>•</span>
                       <span>{p.topic}</span>
                       <span>•</span>
                       <span className={cn(p.status === 'Solved' ? "text-terminal-green" : "text-orange-500")}>{p.status}</span>
                     </div>
                     {p.notes && <p className="text-xs text-terminal-muted mt-2 italic border-t border-terminal-border/50 pt-2">{p.notes}</p>}
                   </div>
                 ))}
              </div>
              <div className="space-y-6">
                <h2 className="text-xl font-bold border-l-4 border-terminal-green pl-4">SUBJECT STUDY</h2>
                {todayLog.subject ? (
                  <div className="terminal-card bg-terminal-dark/50 p-4 space-y-4">
                    <div>
                      <p className="text-xs text-terminal-muted uppercase font-bold tracking-widest">{todayLog.subject.subject}</p>
                      <h3 className="text-2xl font-bold text-terminal-green">{todayLog.subject.topic}</h3>
                    </div>
                    <p className="text-sm text-terminal-muted leading-relaxed">{todayLog.subject.notes}</p>
                    <div className="flex gap-1">
                      {[1,2,3,4,5].map(s => (
                        <span key={s} className={cn("w-3 h-3 rounded-full", s <= (todayLog.subject?.confidence || 0) ? "bg-terminal-green" : "bg-terminal-border")}></span>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="terminal-card border-dashed py-12 flex flex-col items-center text-terminal-muted">
                    <CircleAlert className="w-8 h-8 mb-2 opacity-20" />
                    <p>No subject logged for this day.</p>
                  </div>
                )}
                {(todayLog.ctoNote || todayLog.energy) && (
                  <>
                    <h2 className="text-xl font-bold border-l-4 border-terminal-green pl-4">MISC</h2>
                    <div className="terminal-card bg-terminal-dark/50 p-4 space-y-4">
                      {todayLog.ctoNote && <p className="text-sm"><span className="text-terminal-green font-bold uppercase mr-2">CTO:</span> {todayLog.ctoNote}</p>}
                      {todayLog.energy && <p className="text-sm"><span className="text-terminal-green font-bold uppercase mr-2">Energy:</span> {todayLog.energy}/5</p>}
                    </div>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="terminal-card py-20 flex flex-col items-center justify-center text-terminal-muted border-dashed border-2">
              <TrendingUp className="w-12 h-12 mb-4 opacity-20" />
              <p className="text-xl font-bold">NO_ENTRY_FOUND</p>
              <p className="text-sm">System has no records for this timestamp.</p>
              <Link href="/log" className="mt-6 terminal-button-outline">INITIALIZE_LOG</Link>
            </div>
          )}
        </div>
      )}

      {activeTab === 'week' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 terminal-card">
              <h3 className="font-bold text-terminal-muted uppercase text-xs mb-6 tracking-widest">DSA Weekly Volume</h3>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weekStats}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                    <XAxis dataKey="day" stroke="#737373" fontSize={12} />
                    <YAxis stroke="#737373" fontSize={12} allowDecimals={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #262626', color: '#fff' }}
                      itemStyle={{ color: '#22c55e' }}
                    />
                    <Bar dataKey="count" fill="#22c55e" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            
            <div className="terminal-card flex flex-col justify-center items-center text-center">
              <p className="text-xs text-terminal-muted font-bold uppercase mb-2 tracking-widest">Consistency Score</p>
              <div className="relative w-40 h-40 flex items-center justify-center">
                 <svg className="w-full h-full -rotate-90">
                    <circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-terminal-secondary" />
                    <circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="8" fill="transparent" 
                      className="text-terminal-green" 
                      strokeDasharray={440} 
                      strokeDashoffset={440 - (consistencyScore / 100) * 440} 
                      strokeLinecap="round"
                    />
                 </svg>
                 <span className="absolute text-4xl font-black">{consistencyScore}%</span>
              </div>
              <p className="text-xs text-terminal-muted mt-4">(Days with ≥2 problems solved)</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="terminal-card">
              <h3 className="font-bold text-terminal-muted uppercase text-xs mb-6 tracking-widest">Difficulty Distribution</h3>
              <div className="h-[250px]">
                {difficultyData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={difficultyData}
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {difficultyData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend verticalAlign="bottom" height={36}/>
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-terminal-muted italic text-sm">No data recorded.</div>
                )}
              </div>
            </div>

            <div className="terminal-card overflow-hidden">
               <h3 className="font-bold text-terminal-muted uppercase text-xs mb-6 tracking-widest">Day-to-day Coverage</h3>
               <div className="space-y-1">
                 {weekStats.map((day: any, i: number) => (
                   <div key={i} className={cn(
                     "flex items-center gap-3 p-2 rounded",
                     day.lazy ? "bg-red-500/5 text-red-500/50" : "bg-terminal-dark/50"
                   )}>
                     <span className="w-8 font-bold text-xs">{day.day}</span>
                     <div className="flex-1 flex gap-1">
                       {Array.from({length: day.count}).map((_, j) => (
                         <div key={j} className="w-4 h-4 rounded-sm bg-terminal-green"></div>
                       ))}
                       {day.count === 0 && <span className="text-[10px] uppercase font-bold italic tracking-tighter">Lazy Day</span>}
                     </div>
                     {day.subject && <span className="text-[10px] px-1.5 py-0.5 border border-terminal-green/30 text-terminal-green rounded uppercase font-bold">{day.subject}</span>}
                   </div>
                 ))}
               </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'month' && (
        <div className="space-y-8 animate-in zoom-in-95 duration-500">
           <div className="terminal-card">
             <div className="flex justify-between items-center mb-8">
               <h3 className="font-bold text-terminal-muted uppercase text-xs tracking-widest">DSA Heatmap - {format(selectedDate, "MMMM yyyy")}</h3>
               <div className="flex gap-2">
                 <button onClick={() => setSelectedDate(subMonths(selectedDate, 1))} className="p-1 hover:text-terminal-green"><ChevronLeft className="w-4 h-4"/></button>
                 <button onClick={() => setSelectedDate(new Date())} className="text-[10px] font-bold uppercase hover:text-terminal-green">Current</button>
                 <button onClick={() => setSelectedDate(d => new Date(d.setMonth(d.getMonth() + 1)))} className="p-1 hover:text-terminal-green"><ChevronRight className="w-4 h-4"/></button>
               </div>
             </div>
             
             <div className="grid grid-cols-7 gap-2">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
                  <div key={d} className="text-[10px] text-center font-bold text-terminal-muted uppercase mb-2">{d}</div>
                ))}
                {/* Empty blocks for padding start of month */}
                {Array.from({length: (monthStart.getDay() + 6) % 7}).map((_, i) => <div key={`empty-${i}`} />)}
                {monthStats.map((day: any, i: number) => (
                  <div 
                    key={i} 
                    title={`${day.date}: ${day.count} problems solved`}
                    className={cn(
                      "aspect-square rounded-sm transition-all relative group cursor-help",
                      day.count === 0 ? "bg-terminal-secondary" :
                      day.count === 1 ? "bg-terminal-green/30" :
                      day.count === 2 ? "bg-terminal-green/60" : "bg-terminal-green"
                    )}
                  >
                    {isSameDay(new Date(), new Date(day.date)) && (
                      <div className="absolute inset-0 border border-white/50 rounded-sm"></div>
                    )}
                  </div>
                ))}
             </div>
             
             <div className="mt-8 flex items-center justify-end gap-2 text-[10px] font-bold text-terminal-muted uppercase">
               <span>Less</span>
               <div className="w-3 h-3 bg-terminal-secondary rounded-sm"></div>
               <div className="w-3 h-3 bg-terminal-green/30 rounded-sm"></div>
               <div className="w-3 h-3 bg-terminal-green/60 rounded-sm"></div>
               <div className="w-3 h-3 bg-terminal-green rounded-sm"></div>
               <span>More</span>
             </div>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="terminal-card">
                 <h3 className="font-bold text-terminal-muted uppercase text-xs mb-6 tracking-widest">Subject Log</h3>
                 <div className="space-y-6 max-h-[400px] overflow-y-auto pr-4 font-mono">
                    {['GenAI', 'LLD', 'DBMS'].map((sub: string) => {
                      const topics = monthStats.filter((d: any) => d.subject?.subject === sub);
                      if (topics.length === 0) return null;
                      return (
                        <div key={sub} className="space-y-2">
                          <p className="text-terminal-green font-bold text-sm tracking-tighter bg-terminal-green/10 px-2 py-0.5 inline-block">{sub}</p>
                          <ul className="space-y-1">
                            {topics.map((t: any, i: number) => (
                              <li key={i} className="text-xs flex gap-2">
                                <span className="text-terminal-muted">[{format(new Date(t.date), "dd/MM")}]</span>
                                <span className="text-white">{t.subject?.topic}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )
                    })}
                    {monthStats.every((d: any) => !d.subject) && <p className="text-center text-terminal-muted py-10 italic">No subject studies recorded this month.</p>}
                 </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                 <div className="terminal-card flex flex-col items-center justify-center p-4">
                    <p className="text-4xl font-black text-terminal-green">{monthStats.reduce((acc: number, curr: any) => acc + curr.count, 0)}</p>
                    <p className="text-[10px] font-bold uppercase text-terminal-muted mt-1">Total Problems</p>
                 </div>
                 <div className="terminal-card flex flex-col items-center justify-center p-4">
                    <p className="text-4xl font-black text-red-500">{monthStats.filter((d: any) => d.count === 0 && new Date(d.date) <= new Date()).length}</p>
                    <p className="text-[10px] font-bold uppercase text-terminal-muted mt-1">Lazy Days</p>
                 </div>
                 <div className="terminal-card flex flex-col items-center justify-center p-4 col-span-2">
                    <p className="text-4xl font-black">{monthStats.filter((d: any) => d.subject).length}</p>
                    <p className="text-[10px] font-bold uppercase text-terminal-muted mt-1">Subjects Logged</p>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}
