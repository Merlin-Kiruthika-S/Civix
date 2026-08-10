import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Shield, Sparkles, Camera, Cpu, Layers, AlertCircle, ArrowRight, CheckCircle, BarChart3, MapPin } from 'lucide-react';
import AiBadge from '../components/AiBadge';
import { getDashboardStats } from '../services/api';

export default function LandingPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getDashboardStats().then(setStats).catch(console.error);
  }, []);

  return (
    <div className="space-y-16 pb-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 rounded-3xl glass-panel border border-slate-800/80 px-6 sm:px-12 text-center sm:text-left">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-sky-950/80 text-sky-300 border border-sky-500/40">
              Autonomous Civic Triage
            </span>
            <AiBadge provider="Smart AI Vision Engine" />
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight text-white">
            AI-Powered Smart City <br />
            <span className="gradient-text">Civic Intelligence Platform</span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-300 font-normal leading-relaxed max-w-2xl">
            CityNova solves fragmented civic complaint management. Upload a single street photo — our AI detects multiple urban issues, verifies authenticity, groups duplicates, and routes tickets to municipal teams in real time.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 pt-4 justify-center sm:justify-start">
            <Link
              to="/report"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl font-bold text-sm text-white bg-gradient-to-r from-sky-500 via-indigo-600 to-purple-600 hover:from-sky-400 hover:to-purple-500 shadow-xl shadow-indigo-500/25 transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2 group"
            >
              <Camera className="w-5 h-5 group-hover:rotate-12 transition-transform" />
              <span>Report Urban Issue Now</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </Link>

            <Link
              to="/municipal"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl font-bold text-sm text-slate-200 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/80 shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <Shield className="w-5 h-5 text-sky-400" />
              <span>Municipal Operations Center</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Live Stats Overview */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card p-6 rounded-2xl text-center space-y-1">
          <p className="text-3xl sm:text-4xl font-black text-sky-400">{stats ? stats.total_complaints : '14+'}</p>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Complaints</p>
        </div>

        <div className="glass-card p-6 rounded-2xl text-center space-y-1">
          <p className="text-3xl sm:text-4xl font-black text-rose-400">{stats ? stats.emergency_complaints : '3'}</p>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Emergency Dispatches</p>
        </div>

        <div className="glass-card p-6 rounded-2xl text-center space-y-1">
          <p className="text-3xl sm:text-4xl font-black text-emerald-400">{stats ? `${stats.authenticity_rate}%` : '96.5%'}</p>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">AI Authenticity Rate</p>
        </div>

        <div className="glass-card p-6 rounded-2xl text-center space-y-1">
          <p className="text-3xl sm:text-4xl font-black text-indigo-400">{stats ? `${stats.avg_resolution_hours}h` : '4.2h'}</p>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Avg Resolution Time</p>
        </div>
      </section>

      {/* Complete Workflow Pipeline */}
      <section className="space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-extrabold text-white">How CityNova Intelligence Works</h2>
          <p className="text-sm text-slate-400">End-to-end automated civic workflow from citizen upload to field repair verification.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card p-6 rounded-2xl space-y-3 relative overflow-hidden group hover:border-sky-500/40 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400">
              <Camera className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">1. Multi-Issue Detection</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Multimodal AI vision analyzes a single photo to isolate multiple distinct issues (e.g. pothole + garbage + streetlight) in one step.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl space-y-3 relative overflow-hidden group hover:border-indigo-500/40 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">2. Authenticity & Duplicate Check</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Perceptual image hashing (`imagehash`) screens for duplicate photos within a 50m radius and verifies photo authenticity before creating tickets.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl space-y-3 relative overflow-hidden group hover:border-purple-500/40 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">3. Visual Repair Proof</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Municipal workers upload BEFORE/AFTER repair photos. Open-source visual comparison automatically verifies structural resolution.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
