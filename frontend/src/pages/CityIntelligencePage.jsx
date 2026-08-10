import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Activity, ShieldAlert, Building, Layers, MapPin, TrendingUp, CheckCircle2, Box, Sparkles, ArrowRight } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from 'recharts';
import { getIntelligenceMetrics, getTickets } from '../services/api';
import CityMap from '../components/CityMap';
import AiBadge from '../components/AiBadge';

export default function CityIntelligencePage() {
  const [metrics, setMetrics] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getIntelligenceMetrics(), getTickets()])
      .then(([mRes, tRes]) => {
        setMetrics(mRes);
        setTickets(tRes);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className="text-center py-12 text-slate-400 text-sm">Loading City Intelligence Metrics...</div>;
  }

  const COLORS = ['#0284c7', '#6366f1', '#f59e0b', '#f43f5e', '#10b981'];

  return (
    <div className="space-y-8 py-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 glass-panel p-6 rounded-3xl border border-indigo-500/30 bg-gradient-to-r from-slate-950 via-indigo-950/40 to-slate-950 shadow-xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-500/30">
              City Digital Twin
            </span>
            <AiBadge provider="Smart AI Vision Engine" />
          </div>
          <h1 className="text-3xl font-extrabold text-white">City Intelligence Analytics</h1>
          <p className="text-xs text-slate-400">Ward-level health index, department workload, and emergency zone tracking.</p>
        </div>

        <Link
          to="/vr-twin"
          className="px-5 py-3 rounded-2xl text-xs font-extrabold text-white bg-gradient-to-r from-indigo-500 via-sky-500 to-indigo-600 hover:from-indigo-400 hover:to-sky-400 shadow-xl shadow-indigo-500/30 transition-all transform hover:-translate-y-0.5 flex items-center gap-2 shrink-0 border border-indigo-400/40"
        >
          <Box className="w-4 h-4 text-white animate-bounce" />
          <span>Launch 3D VR Twin</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* WebXR VR Digital Twin Interactive Banner */}
      <div className="glass-panel p-6 rounded-3xl border border-sky-500/30 bg-gradient-to-r from-sky-950/40 via-slate-900 to-indigo-950/40 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl relative overflow-hidden">
        <div className="space-y-2 max-w-xl">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-sky-950 text-sky-400 border border-sky-500/40 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-sky-400" />
              NEW: WebXR Virtual Reality Mode
            </span>
          </div>
          <h2 className="text-xl font-black text-white">Interactive 3D VR Spatial City Environment</h2>
          <p className="text-xs text-slate-300">
            Step directly into the city digital twin using WebXR VR headsets or browser 3D spatial simulation mode. Fly through municipal wards, trigger drone inspection patrols, and inspect live 3D risk beacons.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/vr-twin"
            className="px-6 py-3 rounded-2xl text-xs font-black text-slate-950 bg-sky-400 hover:bg-sky-300 shadow-lg shadow-sky-400/25 transition-all transform hover:scale-105 flex items-center gap-2"
          >
            <Box className="w-4 h-4 text-slate-950" />
            <span>Enter WebXR VR Mode</span>
          </Link>
        </div>
      </div>

      {/* Grid: Health Gauge + Key Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Health Score Gauge */}
        <div className="glass-card p-6 rounded-3xl border border-slate-800 text-center space-y-2 relative overflow-hidden">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Infrastructure Health Score</span>
          <div className="text-5xl font-black text-emerald-400 py-2">
            {metrics ? metrics.health_score : 84} <span className="text-lg font-bold text-slate-400">/ 100</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-500 to-sky-400 h-2 rounded-full" style={{ width: '84%' }}></div>
          </div>
          <p className="text-[11px] text-emerald-300 font-semibold pt-1">Optimal Structural Resilience</p>
        </div>

        <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Emergency Zones</span>
            <ShieldAlert className="w-4 h-4 text-rose-400" />
          </div>
          <p className="text-3xl font-black text-rose-400">{metrics ? metrics.active_emergency_zones : 2}</p>
          <p className="text-[11px] text-slate-400">Downtown & South Ward live wires</p>
        </div>

        <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Municipal Wards</span>
            <Building className="w-4 h-4 text-sky-400" />
          </div>
          <p className="text-3xl font-black text-sky-400">{metrics ? metrics.ward_breakdown.length : 4}</p>
          <p className="text-[11px] text-slate-400">Central, North, South, West Wards</p>
        </div>

        <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Top Reported Issue</span>
            <Activity className="w-4 h-4 text-indigo-400" />
          </div>
          <p className="text-2xl font-black text-white">Road Potholes</p>
          <p className="text-[11px] text-slate-400">42% of total city complaints</p>
        </div>
      </div>

      {/* Map Heatmap View */}
      <div className="space-y-3">
        <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
          <MapPin className="w-5 h-5 text-sky-400" />
          <span>City Infrastructure Complaint Heatmap</span>
        </h2>
        <CityMap points={tickets} height="380px" />
      </div>

      {/* Charts: Department Workload & Ward Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Department Workload Bar Chart */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-sky-400" />
            <span>Department Workload Distribution</span>
          </h3>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics ? metrics.department_workload : []}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px', fontSize: '12px', color: '#fff' }} />
                <Bar dataKey="total_tickets" fill="#6366f1" radius={[4, 4, 0, 0]} name="Total Tickets" />
                <Bar dataKey="resolved_tickets" fill="#10b981" radius={[4, 4, 0, 0]} name="Resolved" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Ward Breakdown & Top Problems List */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-400" />
            <span>Ward-Level Complaint Breakdown</span>
          </h3>

          <div className="space-y-3">
            {metrics && metrics.ward_breakdown.map((wb, idx) => (
              <div key={idx} className="glass-card p-3 rounded-xl border border-slate-800 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-200">{wb.ward}</span>
                <div className="flex items-center gap-3">
                  <div className="w-32 bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div className="bg-sky-400 h-2 rounded-full" style={{ width: `${Math.min(100, wb.count * 25)}%` }}></div>
                  </div>
                  <span className="text-xs font-bold text-sky-400">{wb.count} Issues</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
