import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Sparkles, AlertTriangle, Layers, CheckCircle2, ArrowRight, Building2, HelpCircle } from 'lucide-react';
import AiBadge from '../components/AiBadge';
import PriorityBadge from '../components/PriorityBadge';
import { submitReport } from '../services/api';

export default function AnalysisResultPage() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedReport, setSubmittedReport] = useState(null);

  useEffect(() => {
    const cached = sessionStorage.getItem('civix_analysis_result');
    if (cached) {
      setData(JSON.parse(cached));
    } else {
      navigate('/report');
    }
  }, [navigate]);

  if (!data) return null;

  const {
    ai_provider = "Smart AI Vision Engine",
    authenticity = { status: "Genuine", confidence: 95, reason: "Verified metadata." },
    duplicate_check = { is_duplicate: false, reason: "Unique report." },
    issues = [],
    image_url,
    image_preview_url,
    location_name,
    text_description,
    latitude,
    longitude
  } = data;

  const handleSubmitReport = async () => {
    setIsSubmitting(true);
    try {
      const payload = {
        image_url: image_url || image_preview_url || "/uploads/demo.jpg",
        text_description: text_description || "",
        latitude: latitude || 37.7749,
        longitude: longitude || -122.4194,
        location_name: location_name || "Market Street",
        ward: "Downtown Ward",
        ai_provider: ai_provider,
        authenticity_status: authenticity.status,
        authenticity_confidence: authenticity.confidence,
        authenticity_reason: authenticity.reason,
        issues: issues
      };

      const res = await submitReport(payload);
      setSubmittedReport(res);
      setIsSubmitting(false);
    } catch (err) {
      console.error(err);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 glass-panel p-6 rounded-3xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold text-sky-400 uppercase tracking-wider">Analysis Complete</span>
            <AiBadge provider={ai_provider} />
          </div>
          <h1 className="text-2xl font-extrabold text-white">Multimodal AI Inspection Results</h1>
          <p className="text-xs text-slate-400">Location: {location_name}</p>
        </div>

        {!submittedReport && (
          <button
            onClick={handleSubmitReport}
            disabled={isSubmitting}
            className="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 shadow-lg shadow-indigo-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isSubmitting ? "Creating Tickets..." : "Confirm & Submit Complaint"}</span>
          </button>
        )}
      </div>

      {submittedReport && (
        <div className="glass-panel p-6 rounded-2xl border border-emerald-500/40 bg-emerald-950/40 space-y-3">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-400" />
            <div>
              <h3 className="font-bold text-emerald-300">Complaint Report #{submittedReport.id} Created!</h3>
              <p className="text-xs text-emerald-200/80">
                Actionable tickets generated and routed to municipal departments.
              </p>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              onClick={() => navigate('/my-reports')}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 transition-colors"
            >
              View My Reports
            </button>
            <button
              onClick={() => navigate('/municipal')}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-200 bg-slate-800 hover:bg-slate-700 transition-colors"
            >
              Open Municipal Dashboard
            </button>
          </div>
        </div>
      )}

      {/* Grid: Left Image & AI Authenticity — Right Issues & Routing */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          <div className="glass-card p-4 rounded-2xl space-y-3">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Uploaded Image</h3>
            <img
              src={image_preview_url || image_url}
              alt="Inspected"
              className="w-full h-48 object-cover rounded-xl border border-slate-700 shadow-md"
            />
          </div>

          {/* Core Feature 4: Authenticity Check Badge */}
          <div className="glass-card p-4 rounded-2xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Authenticity Check</span>
              <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                authenticity.status === 'Genuine' ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30' :
                authenticity.status === 'Suspicious' ? 'bg-rose-950 text-rose-300 border border-rose-500/30' : 'bg-amber-950 text-amber-300'
              }`}>
                {authenticity.status} ({authenticity.confidence}%)
              </span>
            </div>
            <p className="text-xs text-slate-400">{authenticity.reason}</p>
          </div>

          {/* Core Feature 5: Duplicate Check */}
          {duplicate_check.is_duplicate && (
            <div className="glass-card p-4 rounded-2xl border border-amber-500/40 bg-amber-950/30 space-y-2">
              <div className="flex items-center gap-2 text-amber-300 font-bold text-xs">
                <Layers className="w-4 h-4" />
                <span>Duplicate Report Matched</span>
              </div>
              <p className="text-xs text-slate-300">{duplicate_check.reason}</p>
              <div className="text-[11px] text-amber-400 bg-amber-900/40 p-2 rounded border border-amber-500/30 font-semibold">
                Associated with Master Ticket #{duplicate_check.master_ticket_number} ({duplicate_check.confirmations_count} Confirmations)
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Multi-Issue Detection Results */}
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-sky-400" />
              <span>Multi-Issue Detection ({issues.length} Identified)</span>
            </h2>
          </div>

          {issues.map((iss, index) => (
            <div key={index} className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3 relative">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-sky-500/20 text-sky-400 font-bold text-xs flex items-center justify-center border border-sky-500/30">
                    #{index + 1}
                  </span>
                  <h3 className="text-base font-bold text-white">{iss.issue_type}</h3>
                </div>

                <div className="flex items-center gap-2">
                  <PriorityBadge priority={iss.priority} severity={iss.severity} />
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-500/30">
                    Dept: {iss.department}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">{iss.description}</p>

              {/* Core Feature 6: Priority & Severity Explanation */}
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-sky-400">
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Severity & Priority Justification</span>
                </div>
                <p className="text-xs text-slate-400 italic">"{iss.reason}"</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
