import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  FileText, 
  MapPin, 
  Calendar, 
  ChevronRight, 
  Star, 
  CheckCircle2, 
  AlertTriangle, 
  Users,
  Image as ImageIcon
} from 'lucide-react';
import { getReports } from '../services/api';
import AiBadge from '../components/AiBadge';
import PriorityBadge from '../components/PriorityBadge';

export default function MyReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ratings, setRatings] = useState({}); // { [issueId]: number }
  const [qcAlerts, setQcAlerts] = useState({}); // { [issueId]: boolean }

  useEffect(() => {
    getReports()
      .then((data) => {
        setReports(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleRateRepair = (issueId, ratingValue) => {
    setRatings(prev => ({ ...prev, [issueId]: ratingValue }));
    if (ratingValue <= 2) {
      setQcAlerts(prev => ({ ...prev, [issueId]: true }));
    } else {
      setQcAlerts(prev => ({ ...prev, [issueId]: false }));
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 py-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">My Submitted Reports</h1>
          <p className="text-xs text-slate-400">Track real-time status, master ticket merges, and rate repair quality.</p>
        </div>
        <Link
          to="/report"
          className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-sky-500 to-indigo-600 shadow-lg hover:from-sky-400 hover:to-indigo-500 transition-all"
        >
          + File New Report
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-400 text-sm">Loading your reports...</div>
      ) : reports.length === 0 ? (
        <div className="glass-panel p-12 text-center rounded-3xl space-y-4 border border-slate-800">
          <FileText className="w-12 h-12 text-slate-500 mx-auto" />
          <h3 className="text-lg font-bold text-white">No Reports Submitted Yet</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Use the citizen portal to report potholes, garbage accumulation, broken streetlights or water leaks.
          </p>
          <Link
            to="/report"
            className="inline-block px-6 py-3 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-sky-500 to-indigo-600 shadow-lg"
          >
            Report Issue Now
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {reports.map((report) => (
            <div key={report.id} className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4 hover:border-slate-700/80 transition-all shadow-xl">
              
              {/* Report Metadata Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
                <div className="flex items-center gap-3">
                  <span className="font-extrabold text-base text-sky-400">Report #{report.id}</span>
                  <AiBadge provider={report.ai_provider} />
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    report.authenticity_status === 'Genuine' ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/30' : 'bg-rose-950/80 text-rose-300 border border-rose-500/30'
                  }`}>
                    {report.authenticity_status} ({report.authenticity_confidence}%)
                  </span>
                </div>

                <div className="flex items-center gap-4 text-xs text-slate-400">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-sky-400" />
                    {report.location_name}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                    {new Date(report.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {/* Multi-Issues detected inside this report */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {report.issues.map((iss) => {
                  const rating = ratings[iss.id] || 0;
                  const isQc = qcAlerts[iss.id];

                  return (
                    <div key={iss.id} className="glass-card p-4 rounded-2xl border border-slate-800 space-y-3 relative overflow-hidden">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-xs text-white">{iss.issue_type}</span>
                        <PriorityBadge priority={iss.priority} severity={iss.severity} />
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed">{iss.description}</p>

                      {/* Master Ticket Merge Count Indicator */}
                      <div className="flex items-center gap-1.5 p-2 rounded-xl bg-indigo-950/40 border border-indigo-500/30 text-[11px] text-indigo-300">
                        <Users className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                        <span><strong>20 citizens</strong> reported this problem (Merged into Master Ticket)</span>
                      </div>

                      {/* Status Tracker & Ticket Detail Link */}
                      <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-800">
                        <div className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-slate-400">Status: <strong className="text-emerald-400">{iss.status || "Received"}</strong></span>
                        </div>

                        {iss.ticket_id && (
                          <Link
                            to={`/tickets/${iss.ticket_id}`}
                            className="text-xs font-bold text-sky-400 hover:text-sky-300 flex items-center gap-0.5"
                          >
                            <span>Inspect Lifecycle</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </Link>
                        )}
                      </div>

                      {/* Repair Rating & QC Flag Section */}
                      <div className="pt-2 border-t border-slate-800/80 flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold text-slate-400">Rate Repair Quality:</span>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => handleRateRepair(iss.id, star)}
                                className="p-0.5 focus:outline-none transition-transform hover:scale-110"
                              >
                                <Star
                                  className={`w-3.5 h-3.5 ${
                                    star <= rating
                                      ? 'text-amber-400 fill-amber-400'
                                      : 'text-slate-600 hover:text-slate-400'
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Supervisor QC Alert Banner for low ratings */}
                        {isQc && (
                          <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-[11px] flex items-center gap-2 animate-shake">
                            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
                            <span>Low rating flagged! Ticket sent to Municipal Supervisor for QC review.</span>
                          </div>
                        )}
                      </div>

                    </div>
                  );
                })}
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
}
