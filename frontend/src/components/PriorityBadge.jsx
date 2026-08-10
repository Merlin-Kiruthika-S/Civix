import React from 'react';
import { AlertTriangle, ShieldAlert, CheckCircle2 } from 'lucide-react';

export default function PriorityBadge({ priority = "Standard", severity = 5, className = "" }) {
  const prioLower = priority.toLowerCase();

  if (prioLower === "emergency") {
    return (
      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-950/80 text-rose-300 border border-rose-500/50 animate-pulse ${className}`}>
        <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
        Emergency ({severity}/10)
      </span>
    );
  }

  if (prioLower === "high") {
    return (
      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-950/70 text-amber-300 border border-amber-500/40 ${className}`}>
        <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
        High Priority ({severity}/10)
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700 ${className}`}>
      <CheckCircle2 className="w-3.5 h-3.5 text-sky-400" />
      Standard ({severity}/10)
    </span>
  );
}
