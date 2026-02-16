"use client";

import { useState, useEffect } from "react";
import { getSettings, saveSettings } from "@/lib/storage";
import { Settings } from "@/types";
import { Save, RefreshCw, Terminal, Info } from "lucide-react";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  const router = useRouter();
  const [settings, setSettings] = useState<Settings>({ rotationStartDate: "" });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setSettings(getSettings());
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const handleSave = () => {
    saveSettings(settings);
    alert("System configuration updated. Reloading kernel...");
    router.push("/");
  };

  return (
    <div className="max-w-2xl mx-auto space-y-10 pb-20">
      <header>
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Terminal className="w-8 h-8 text-terminal-green" /> CONFIG_SYSTEM
        </h1>
        <p className="text-terminal-muted">Configure the core parameters of your progress tracking cycle.</p>
      </header>

      <section className="terminal-card space-y-8">
        <div className="space-y-4">
          <div className="flex items-start gap-4 p-4 bg-terminal-green/5 border border-terminal-green/20 rounded-lg">
            <Info className="w-5 h-5 text-terminal-green mt-1 shrink-0" />
            <div className="text-sm space-y-2">
              <p className="font-bold text-terminal-green uppercase">Rotation Logic Protocol:</p>
              <p className="text-terminal-muted leading-relaxed">
                The 3-day cycle (GenAI → LLD → DBMS) is calculated based on the start date provided below. 
                DSA tracking is active daily regardless of the rotation.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-terminal-muted uppercase tracking-widest">Rotation Start Date</label>
            <input 
              type="date" 
              value={settings.rotationStartDate}
              onChange={(e) => setSettings({ ...settings, rotationStartDate: e.target.value })}
              className="terminal-input w-full"
            />
            <p className="text-[10px] text-terminal-muted italic">Warning: Changing this will shift all future subject assignments.</p>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-bold uppercase border-b border-terminal-border pb-2 tracking-tighter">Current Cycle Status</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="p-3 bg-terminal-dark border border-terminal-border rounded text-center">
              <p className="text-[10px] text-terminal-muted font-bold uppercase">Day 1</p>
              <p className="text-terminal-green font-bold">GenAI</p>
            </div>
            <div className="p-3 bg-terminal-dark border border-terminal-border rounded text-center">
              <p className="text-[10px] text-terminal-muted font-bold uppercase">Day 2</p>
              <p className="text-terminal-green font-bold">LLD</p>
            </div>
            <div className="p-3 bg-terminal-dark border border-terminal-border rounded text-center">
              <p className="text-[10px] text-terminal-muted font-bold uppercase">Day 3</p>
              <p className="text-terminal-green font-bold">DBMS</p>
            </div>
          </div>
        </div>

        <button 
          onClick={handleSave}
          className="terminal-button w-full flex items-center justify-center gap-2 py-4"
        >
          <Save className="w-5 h-5" /> PERSIST_CHANGES
        </button>
      </section>

      <section className="terminal-card border-dashed">
         <h2 className="text-lg font-bold flex items-center gap-2 mb-4">
            <RefreshCw className="w-5 h-5 text-terminal-muted" /> DATA_RECOVERY
         </h2>
         <p className="text-sm text-terminal-muted mb-6">
           Export or Reset your logs. Since we use localStorage, clearing your browser cache 
           will result in data loss unless you have a backup.
         </p>
         <div className="flex gap-4">
            <button 
              onClick={() => {
                const data = JSON.stringify(localStorage.getItem('grindboard_logs'));
                const blob = new Blob([data], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `grindboard_backup_${new Date().toISOString().split('T')[0]}.json`;
                a.click();
              }}
              className="terminal-button-outline text-xs flex-1"
            >
              EXPORT_JSON
            </button>
            <button 
              onClick={() => {
                if(confirm("DANGER: This will permanently erase all your progress logs. Proceed?")) {
                  localStorage.removeItem('grindboard_logs');
                  window.location.reload();
                }
              }}
              className="border border-red-500/50 text-red-500 hover:bg-red-500 hover:text-white px-4 py-2 rounded text-xs transition-all font-bold flex-1"
            >
              RESET_DATABASE
            </button>
         </div>
      </section>
    </div>
  );
}
