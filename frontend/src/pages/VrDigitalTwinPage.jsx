import React, { useEffect, useState } from 'react';
import { getTickets, getIntelligenceMetrics } from '../services/api';
import VrDigitalTwin from '../components/VrDigitalTwin';
import AiBadge from '../components/AiBadge';
import { 
  Box, 
  Sparkles, 
  ShieldAlert, 
  Activity, 
  Layers, 
  Building, 
  Compass, 
  CheckCircle2, 
  ArrowRight,
  Maximize2
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function VrDigitalTwinPage() {
  const [tickets, setTickets] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);

  useEffect(() => {
    Promise.all([getTickets(), getIntelligenceMetrics()])
      .then(([tRes, mRes]) => {
        setTickets(tRes);
        setMetrics(mRes);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="space-y-6 py-4">
      
      {/* Header Banner */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 glass-panel p-6 rounded-3xl border border-indigo-500/30 bg-gradient-to-r from-slate-950 via-indigo-950/40 to-slate-950 shadow-2xl relative overflow-hidden">
        
        {/* Glowing Ambient Background */}
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="space-y-1 z-10">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-500/40 flex items-center gap-1 shadow-sm">
              <Box className="w-3.5 h-3.5 text-indigo-400" />
              <span>WebXR 3D VR Environment</span>
            </span>
            <AiBadge provider="Smart AI Vision Engine" />
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-2">
            <span>City Spatial Digital Twin</span>
            <Sparkles className="w-6 h-6 text-sky-400 animate-pulse" />
          </h1>
          <p className="text-xs text-slate-300 max-w-2xl">
            Immersive 3D Virtual Reality infrastructure management. Inspect municipal complaints, monitor ward health indices, and experience spatial city telemetry in full VR.
          </p>
        </div>

        {/* Action CTAs */}
        <div className="flex items-center gap-3 z-10 shrink-0">
          <Link
            to="/intelligence"
            className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:text-white transition-all flex items-center gap-2"
          >
            <Activity className="w-4 h-4 text-sky-400" />
            <span>2D Analytics Page</span>
          </Link>
        </div>

      </div>

      {/* Main 3D VR Digital Twin Canvas Component */}
      <div className="relative">
        <VrDigitalTwin 
          tickets={tickets} 
          height="620px" 
          onSelectTicket={(t) => setSelectedTicket(t)} 
        />
      </div>

      {/* Grid Below 3D Canvas: Live Telemetry & Active Spatial Markers List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Columns: Spatial Telemetry & AI VR Analysis */}
        <div className="lg:col-span-2 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            {/* Health Index Card */}
            <div className="glass-card p-5 rounded-3xl border border-slate-800 text-center space-y-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">VR Health Index</span>
              <div className="text-4xl font-black text-emerald-400 py-1">
                {metrics ? metrics.health_score : 84} <span className="text-sm font-bold text-slate-400">/ 100</span>
              </div>
              <p className="text-[10px] font-semibold text-emerald-300">Live Spatial Sync</p>
            </div>

            {/* Active Emergency Zones */}
            <div className="glass-card p-5 rounded-3xl border border-slate-800 text-center space-y-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">3D Risk Beacons</span>
              <div className="text-4xl font-black text-rose-400 py-1">
                {metrics ? metrics.active_emergency_zones : 2}
              </div>
              <p className="text-[10px] font-semibold text-rose-300">Exposed Wires & Flooding</p>
            </div>

            {/* City Wards Rendered */}
            <div className="glass-card p-5 rounded-3xl border border-slate-800 text-center space-y-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Wards Modelled</span>
              <div className="text-4xl font-black text-sky-400 py-1">
                {metrics ? metrics.ward_breakdown.length : 4}
              </div>
              <p className="text-[10px] font-semibold text-sky-300">3D Grid Coords</p>
            </div>

          </div>

          {/* Holographic AI VR Explanation Banner */}
          <div className="glass-panel p-6 rounded-3xl border border-indigo-500/20 bg-slate-900/60 space-y-3">
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <Compass className="w-4 h-4 text-indigo-400" />
              <span>VR Digital Twin Spatial Features</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-300">
              <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-white">WebXR Headset Support</span>
                  <p className="text-[11px] text-slate-400">Click `ENTER VR` on Meta Quest, Apple Vision Pro, or VR goggles for 1:1 scale spatial walk.</p>
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-white">Floating 3D HUD Cards</span>
                  <p className="text-[11px] text-slate-400">Click any 3D beacon to inspect Gemini AI authenticity scores, severity, and photo proofs.</p>
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-white">Day / Night Simulation</span>
                  <p className="text-[11px] text-slate-400">Toggle solar angles and street lamp illumination to inspect low-visibility streetlight failures.</p>
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-white">Drone & Ground Flythrough</span>
                  <p className="text-[11px] text-slate-400">Switch between Overhead Bird's Eye, Drone Patrol, and Street Ground camera perspectives.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive 3D Spatial Marker Quick Selection List */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-sky-400" />
              <span>3D Spatial Markers ({tickets.length})</span>
            </h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-950 text-sky-400 border border-sky-500/30">
              Live Feed
            </span>
          </div>

          <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
            {tickets.map((t) => (
              <div
                key={t.id}
                onClick={() => setSelectedTicket(t)}
                className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                  selectedTicket && selectedTicket.id === t.id
                    ? 'bg-sky-950/80 border-sky-500 text-white shadow-lg'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    t.priority === 'Emergency' ? 'bg-rose-950 text-rose-300 border border-rose-500/30' :
                    t.priority === 'High' ? 'bg-amber-950 text-amber-300 border border-amber-500/30' :
                    'bg-slate-800 text-slate-300'
                  }`}>
                    {t.priority}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">#{t.id}</span>
                </div>
                <div className="text-xs font-bold truncate">{t.title}</div>
                <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1">
                  <span>{t.department}</span>
                  <span className="text-sky-400 flex items-center gap-1 font-semibold">
                    Inspect 3D <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            ))}
          </div>

        </div>

      </div>

    </div>
  );
}
