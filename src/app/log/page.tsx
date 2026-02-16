"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getLogs, saveLog, getSettings } from "@/lib/storage";
import { getTodaySubject } from "@/lib/logic";
import { DayLog, DSAProblem, SubjectLog, Platform, Difficulty, Status } from "@/types";
import { Star, Save, Trash2, PlusCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function LogPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [settings, setSettings] = useState(getSettings());
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [log, setLog] = useState<DayLog>({
    date: new Date().toISOString().split('T')[0],
    dsa: [],
    energy: 3,
  });

  useEffect(() => {
    setMounted(true);
    const logs = getLogs();
    if (logs[date]) {
      setLog(logs[date]);
    } else {
      setLog({
        date: date,
        dsa: [],
        energy: 3,
      });
    }
    setSettings(getSettings());
  }, [date]);

  if (!mounted) return null;

  const todaySubject = getTodaySubject(new Date(date), settings.rotationStartDate);

  const addDSAProblem = () => {
    if (log.dsa.length >= 2) return;
    const newProblem: DSAProblem = {
      name: "",
      platform: "LeetCode",
      difficulty: "Medium",
      topic: "Arrays",
      status: "Solved",
    };
    setLog({ ...log, dsa: [...log.dsa, newProblem] });
  };

  const removeDSAProblem = (index: number) => {
    const dsa = [...log.dsa];
    dsa.splice(index, 1);
    setLog({ ...log, dsa });
  };

  const updateDSAProblem = (index: number, field: keyof DSAProblem, value: any) => {
    const dsa = [...log.dsa];
    dsa[index] = { ...dsa[index], [field]: value };
    setLog({ ...log, dsa });
  };

  const handleSave = () => {
    saveLog(log);
    router.push("/");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <div className="flex justify-between items-center">
        <Link href="/" className="text-terminal-muted hover:text-terminal-green flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>
        <div className="flex items-center gap-4">
          <label className="text-terminal-muted text-sm font-bold uppercase">Work Date:</label>
          <input 
            type="date" 
            value={date} 
            onChange={(e) => setDate(e.target.value)}
            className="terminal-input py-1"
          />
        </div>
      </div>

      <div className="space-y-6">
        {/* DSA Section */}
        <section className="terminal-card border-terminal-green/20">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <span className="text-terminal-green">01.</span> DSA PROBLEMS
            </h2>
            {log.dsa.length < 2 && (
              <button onClick={addDSAProblem} className="text-terminal-green hover:underline flex items-center gap-1 text-sm font-bold">
                <PlusCircle className="w-4 h-4" /> ADD PROBLEM
              </button>
            )}
          </div>

          <div className="space-y-8">
            {log.dsa.length === 0 && (
              <p className="text-terminal-muted text-center py-8 border border-dashed border-terminal-border rounded">No problems added for today.</p>
            )}
            {log.dsa.map((problem, idx) => (
              <div key={idx} className="relative p-6 bg-terminal-dark border border-terminal-border rounded-lg space-y-4">
                <button 
                  onClick={() => removeDSAProblem(idx)}
                  className="absolute top-4 right-4 text-terminal-muted hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-terminal-muted uppercase">Problem Name</label>
                    <input 
                      type="text" 
                      value={problem.name}
                      placeholder="e.g. Two Sum"
                      onChange={(e) => updateDSAProblem(idx, 'name', e.target.value)}
                      className="terminal-input w-full"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-terminal-muted uppercase">Platform</label>
                    <select 
                      value={problem.platform}
                      onChange={(e) => updateDSAProblem(idx, 'platform', e.target.value)}
                      className="terminal-input w-full"
                    >
                      <option value="LeetCode">LeetCode</option>
                      <option value="GFG">GFG</option>
                      <option value="Codeforces">Codeforces</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-terminal-muted uppercase">Difficulty</label>
                    <div className="flex gap-2">
                      {['Easy', 'Medium', 'Hard'].map((d) => (
                        <button
                          key={d}
                          onClick={() => updateDSAProblem(idx, 'difficulty', d)}
                          className={cn(
                            "flex-1 py-2 rounded text-xs font-bold border transition-all",
                            problem.difficulty === d 
                              ? "bg-terminal-green text-terminal-dark border-terminal-green" 
                              : "border-terminal-border text-terminal-muted hover:border-terminal-muted"
                          )}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-terminal-muted uppercase">Topic</label>
                    <select 
                      value={problem.topic}
                      onChange={(e) => updateDSAProblem(idx, 'topic', e.target.value)}
                      className="terminal-input w-full"
                    >
                      {['Arrays', 'Strings', 'DP', 'Trees', 'Graphs', 'LinkedList', 'Recursion', 'Backtracking', 'Binary Search', 'Heap', 'Stack', 'Queue', 'Trie', 'Greedy', 'Math', 'Other'].map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="space-y-1">
                   <label className="text-xs font-bold text-terminal-muted uppercase">Status</label>
                   <div className="flex gap-2">
                      {['Solved', 'Partially', "Couldn't Solve"].map((s) => (
                        <button
                          key={s}
                          onClick={() => updateDSAProblem(idx, 'status', s)}
                          className={cn(
                            "flex-1 py-2 rounded text-xs font-bold border transition-all",
                            problem.status === s 
                              ? "bg-terminal-green text-terminal-dark border-terminal-green" 
                              : "border-terminal-border text-terminal-muted hover:border-terminal-muted"
                          )}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-terminal-muted uppercase">Solution Notes</label>
                  <textarea 
                    value={problem.notes}
                    placeholder="Approaches, complexities..."
                    onChange={(e) => updateDSAProblem(idx, 'notes', e.target.value)}
                    className="terminal-input w-full min-h-[80px]"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Subject Section */}
        <section className="terminal-card border-terminal-green/20">
          <h2 className="text-xl font-bold flex items-center gap-2 mb-6 uppercase">
            <span className="text-terminal-green">02.</span> {todaySubject} SESSION
          </h2>
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-terminal-muted uppercase">Topic Studied</label>
              <input 
                type="text" 
                value={log.subject?.topic || ""}
                placeholder={`What did you study in ${todaySubject}?`}
                onChange={(e) => setLog({
                  ...log, 
                  subject: { 
                    subject: todaySubject, 
                    topic: e.target.value, 
                    notes: log.subject?.notes || "", 
                    confidence: log.subject?.confidence || 3 
                  }
                })}
                className="terminal-input w-full"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-terminal-muted uppercase">Study Notes</label>
              <textarea 
                value={log.subject?.notes || ""}
                placeholder="Key takeaways..."
                onChange={(e) => setLog({
                  ...log, 
                  subject: { 
                    ...log.subject!, 
                    subject: todaySubject,
                    notes: e.target.value 
                  }
                })}
                className="terminal-input w-full min-h-[120px]"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-terminal-muted uppercase">Confidence Level</label>
              <div className="flex gap-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setLog({
                      ...log, 
                      subject: { 
                        ...log.subject!, 
                        subject: todaySubject,
                        topic: log.subject?.topic || "",
                        notes: log.subject?.notes || "",
                        confidence: star as any
                      }
                    })}
                    className={cn(
                      "transition-colors",
                      (log.subject?.confidence || 0) >= star ? "text-terminal-green" : "text-terminal-muted"
                    )}
                  >
                    <Star className={cn("w-6 h-6", (log.subject?.confidence || 0) >= star && "fill-current")} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Optional Section */}
        <section className="terminal-card border-terminal-green/20">
          <h2 className="text-xl font-bold flex items-center gap-2 mb-6 uppercase">
            <span className="text-terminal-green">03.</span> MISC
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1">
              <label className="text-xs font-bold text-terminal-muted uppercase">CTO Work Note (One-liner)</label>
              <input 
                type="text" 
                value={log.ctoNote || ""}
                placeholder="Startup milestone?"
                onChange={(e) => setLog({ ...log, ctoNote: e.target.value })}
                className="terminal-input w-full"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-terminal-muted uppercase">Energy Level: {log.energy}</label>
              <input 
                type="range" 
                min="1" 
                max="5" 
                value={log.energy || 3}
                onChange={(e) => setLog({ ...log, energy: parseInt(e.target.value) as any })}
                className="w-full accent-terminal-green bg-terminal-dark h-2 rounded-lg appearance-none cursor-pointer border border-terminal-border"
              />
            </div>
          </div>
        </section>
      </div>

      <div className="fixed bottom-8 right-8">
        <button 
          onClick={handleSave}
          className="terminal-button shadow-2xl shadow-terminal-green/20 flex items-center gap-2 px-8 py-4 text-lg"
        >
          <Save className="w-5 h-5" /> SAVE_LOG
        </button>
      </div>
    </div>
  );
}
