"use client";

import { Activity, Bell, Inbox, Target, Users } from "lucide-react";

interface DemoCapabilityGridProps {
  capabilities: {
    leadCapture: string;
    aiScoring: string;
    notifications: string;
    teamCollaboration: string;
    activityTracking: string;
  };
}

const ITEMS = [
  { key: "leadCapture", icon: Inbox },
  { key: "aiScoring", icon: Target },
  { key: "notifications", icon: Bell },
  { key: "teamCollaboration", icon: Users },
  { key: "activityTracking", icon: Activity },
] as const;

export function DemoCapabilityGrid({ capabilities }: DemoCapabilityGridProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 sm:gap-4">
      {ITEMS.map(({ key, icon: Icon }, index) => (
        <div
          key={key}
          className="animate-demo-stagger-pop flex flex-col items-center gap-2 rounded-2xl border border-emerald-500/20 bg-slate-900/60 p-4"
          style={{ animationDelay: `${index * 90}ms` }}
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500/20 to-teal-400/20 text-emerald-300">
            <Icon className="h-5 w-5" />
          </div>
          <span className="text-center text-xs font-medium text-slate-200 sm:text-sm">{capabilities[key]}</span>
        </div>
      ))}
    </div>
  );
}
