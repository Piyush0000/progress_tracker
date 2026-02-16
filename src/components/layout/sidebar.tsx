"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, PenLine, BarChart3, TrendingUp, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Log Daily", href: "/log", icon: PenLine },
  { name: "Progress", href: "/progress", icon: BarChart3 },
  { name: "Improve", href: "/improve", icon: TrendingUp },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-20 md:w-64 border-r border-terminal-border bg-terminal-dark flex flex-col">
      <div className="p-6">
        <h1 className="text-terminal-green font-bold text-xl hidden md:block tracking-tighter">
          GRINDBOARD<span className="animate-pulse">_</span>
        </h1>
        <h1 className="text-terminal-green font-bold text-xl md:hidden">
          G<span className="animate-pulse">_</span>
        </h1>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {items.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg transition-colors group",
                isActive 
                  ? "bg-terminal-green text-terminal-dark" 
                  : "text-terminal-muted hover:text-terminal-green hover:bg-terminal-secondary"
              )}
            >
              <item.icon className={cn("w-5 h-5", isActive ? "" : "group-hover:scale-110 transition-transform")} />
              <span className="hidden md:block font-medium">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-terminal-border">
        <Link
          href="/settings"
          className={cn(
            "flex items-center gap-3 px-3 py-2 rounded-lg text-terminal-muted hover:text-terminal-green transition-colors",
            pathname === "/settings" && "text-terminal-green"
          )}
        >
          <Settings className="w-5 h-5" />
          <span className="hidden md:block font-medium">Settings</span>
        </Link>
      </div>
    </aside>
  );
}
