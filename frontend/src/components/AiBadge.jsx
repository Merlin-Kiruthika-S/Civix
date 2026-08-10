import React from 'react';
import { Sparkles } from 'lucide-react';

export default function AiBadge({ provider = "Smart AI Vision Engine", className = "" }) {
  return (
    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-sky-950 via-indigo-950 to-purple-950 text-sky-200 border border-sky-500/40 shadow-lg shadow-sky-950/40 ${className}`}>
      <Sparkles className="w-3.5 h-3.5 text-sky-400 animate-pulse" />
      <span>Smart AI Vision Engine</span>
      <span className="text-[10px] font-bold opacity-90 bg-sky-900/60 px-1.5 py-0.5 rounded border border-sky-500/30">Active</span>
    </div>
  );
}
