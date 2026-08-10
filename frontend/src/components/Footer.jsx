import React from 'react';
import { Shield, Sparkles } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-slate-950 py-8 px-4 mt-auto">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-sky-400" />
          <span className="font-semibold text-slate-200">CityNova Platform</span>
          <span>— Smart City Civic Intelligence</span>
        </div>
        <div className="flex items-center gap-4 text-slate-500">
          <span className="flex items-center gap-1 text-slate-400">
            Powered by <Sparkles className="w-3.5 h-3.5 text-sky-400 inline" /> Smart AI Vision & Triage Engine
          </span>
          <span>•</span>
          <span>Autonomous Civic Triage</span>
        </div>
      </div>
    </footer>
  );
}
