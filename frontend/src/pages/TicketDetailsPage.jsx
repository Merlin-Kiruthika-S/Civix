import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Shield, MapPin, Calendar, CheckCircle2, Clock, Upload, ArrowLeft, AlertCircle, FileCheck2 } from 'lucide-react';
import { getTicketById, updateTicketStatus, uploadRepairProof } from '../services/api';
import AiBadge from '../components/AiBadge';
import PriorityBadge from '../components/PriorityBadge';
import CityMap from '../components/CityMap';

export default function TicketDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [afterFile, setAfterFile] = useState(null);
  const [afterPreview, setAfterPreview] = useState(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);

  useEffect(() => {
    getTicketById(id)
      .then((data) => {
        setTicket(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return <div className="text-center py-12 text-slate-400 text-sm">Loading ticket lifecycle details...</div>;
  }

  if (!ticket) {
    return (
      <div className="text-center py-12 space-y-4">
        <h3 className="text-xl font-bold text-white">Ticket Not Found</h3>
        <button onClick={() => navigate('/municipal')} className="text-sky-400 hover:underline text-xs">
          Return to Municipal Dashboard
        </button>
      </div>
    );
  }

  const statuses = ['Received', 'AI Verified', 'Assigned', 'In Progress', 'Resolved'];

  const handleStatusChange = async (newStatus) => {
    try {
      await updateTicketStatus(ticket.id, newStatus);
      setTicket({ ...ticket, status: newStatus });
    } catch (err) {
      console.error(err);
    }
  };

  const handleAfterFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAfterFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setAfterPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleVerifyRepair = async (e) => {
    e.preventDefault();
    if (!afterFile) return;

    setIsVerifying(true);
    try {
      const formData = new FormData();
      formData.append('after_image', afterFile);
      formData.append('notes', 'Field supervisor photo verification');

      const res = await uploadRepairProof(ticket.id, formData);
      setVerificationResult(res);
      setIsVerifying(false);
      const isVerified = res.verification_status === 'VERIFIED' || res.verification_status === 'Verified' || res.verification_status === 'Rectified';
      setTicket({
        ...ticket,
        status: isVerified ? 'Resolved' : 'In Progress',
        after_image_url: res.after_image_url,
        verification_status: res.verification_status,
        match_score: res.match_score,
        same_issue: res.same_issue,
        same_location_context: res.same_location_context,
        repair_evidence: res.repair_evidence,
        verification_confidence: res.confidence,
        verification_ai_provider: res.ai_provider,
        verification_explanation: res.explanation
      });
    } catch (err) {
      console.error(err);
      setIsVerifying(false);
    }
  };

  const currentStatus = verificationResult?.verification_status || ticket.verification_status;
  const currentExplanation = verificationResult?.explanation || ticket.verification_explanation;
  const currentSameIssue = verificationResult?.same_issue ?? ticket.same_issue;
  const currentSameLocation = verificationResult?.same_location_context ?? ticket.same_location_context;
  const currentRepairEvidence = verificationResult?.repair_evidence ?? ticket.repair_evidence;
  const currentConfidence = verificationResult?.confidence ?? ticket.verification_confidence ?? ticket.match_score;
  const currentMatchScore = verificationResult?.match_score ?? ticket.match_score ?? 0;
  const currentAiProvider = verificationResult?.ai_provider || ticket.verification_ai_provider;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/municipal" className="flex items-center gap-1 text-xs text-slate-400 hover:text-white">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
        <span className="text-xs text-slate-400">Created: {new Date(ticket.created_at).toLocaleString()}</span>
      </div>

      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-black px-2.5 py-0.5 rounded bg-sky-950 text-sky-400 border border-sky-500/30">
                {ticket.ticket_number}
              </span>
              <PriorityBadge priority={ticket.priority} />
            </div>
            <h1 className="text-2xl font-bold text-white">{ticket.issue_type}</h1>
            <p className="text-xs text-slate-300 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400" /> {ticket.location_name} ({ticket.ward})
            </p>
          </div>
          <div className="text-right space-y-1">
            <span className="text-xs text-slate-400 block uppercase font-bold">Assigned Department</span>
            <span className="text-sm font-bold text-white bg-slate-900 px-3 py-1 rounded-xl border border-slate-800 inline-block">
              {ticket.department_name}
            </span>
          </div>
        </div>

        {/* Lifecycle Stepper */}
        <div className="pt-4 border-t border-slate-800">
          <div className="flex items-center justify-between">
            {statuses.map((st, idx) => {
              const isCurrent = ticket.status === st;
              const isDone = statuses.indexOf(ticket.status) >= idx;
              return (
                <div key={st} className="flex-1 flex flex-col items-center text-center relative">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs border ${
                    isCurrent
                      ? 'bg-sky-600 border-sky-400 text-white shadow-lg shadow-sky-500/30'
                      : isDone
                      ? 'bg-emerald-950 border-emerald-500 text-emerald-400'
                      : 'bg-slate-900 border-slate-800 text-slate-500'
                  }`}>
                    {isDone ? '✓' : idx + 1}
                  </div>
                  <span className={`text-[11px] mt-1 font-semibold ${isCurrent ? 'text-sky-400' : isDone ? 'text-slate-200' : 'text-slate-500'}`}>
                    {st}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Complaint Details */}
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Report Description</h3>
            <p className="text-sm text-slate-200 leading-relaxed">{ticket.description}</p>
          </div>

          <div className="glass-panel p-4 rounded-2xl border border-slate-800 space-y-2">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Geographic Map</h3>
            <CityMap
              points={[{
                ticket_id: ticket.id,
                ticket_number: ticket.ticket_number,
                issue_type: ticket.issue_type,
                priority: ticket.priority,
                department: ticket.department_name,
                status: ticket.status,
                latitude: ticket.latitude,
                longitude: ticket.longitude,
                location_name: ticket.location_name
              }]}
              height="250px"
            />
          </div>
        </div>

        {/* Right Column: Before Photo & After Photo Repair Verification */}
        <div className="space-y-6">
          {/* Before Photo */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3">
            <h3 className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center justify-between">
              <span>BEFORE REPAIR</span>
              <span className="text-[10px] bg-rose-500/10 text-rose-400 px-2 py-0.5 rounded-md border border-rose-500/20">Original Citizen Report</span>
            </h3>
            <img src={ticket.image_url} alt="Before repair" className="w-full h-48 object-cover rounded-xl border border-slate-700" />
          </div>

          {/* Core Feature 11: After Photo Verification */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center justify-between">
              <span>AFTER REPAIR PROOF</span>
              {currentAiProvider === "AI Verification Unavailable" ? (
                <span className="text-[10px] bg-amber-950 text-amber-400 px-2 py-0.5 rounded border border-amber-500/30 font-bold">
                  AI Verification Unavailable
                </span>
              ) : (
                <AiBadge provider="Gemini Multimodal AI" />
              )}
            </h3>

            {ticket.after_image_url ? (
              <div className="space-y-3">
                <img src={ticket.after_image_url} alt="After repair" className="w-full h-48 object-cover rounded-xl border border-slate-700" />
                
                {/* Gemini Dual-Image Semantic Verification Result Card */}
                <div className={`p-4 rounded-2xl border space-y-3 transition-all ${
                  currentStatus === 'VERIFIED' || currentStatus === 'Verified' || currentStatus === 'Rectified'
                    ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
                    : currentStatus === 'REJECTED'
                    ? 'bg-rose-950/60 border-rose-500/50 text-rose-300'
                    : 'bg-amber-950/60 border-amber-500/50 text-amber-300'
                }`}>
                  <div className="flex items-center justify-between font-extrabold text-sm border-b border-slate-800/80 pb-2">
                    <span className="flex items-center gap-1.5">
                      {currentStatus === 'REJECTED' ? (
                        <AlertCircle className="w-4 h-4 text-rose-400" />
                      ) : currentStatus === 'NEEDS_REVIEW' || currentStatus === 'Needs Review' ? (
                        <AlertCircle className="w-4 h-4 text-amber-400" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      )}
                      <span>Status: <strong className="uppercase">{currentStatus}</strong></span>
                    </span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-900 border border-slate-700 text-white">
                      Match Score: {currentMatchScore}%
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold">
                    <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900/70 border border-slate-800">
                      <span className="text-slate-400">Issue Match:</span>
                      <span className={currentSameIssue ? "text-emerald-400 font-bold" : "text-rose-400 font-bold"}>
                        {currentSameIssue ? "YES" : "NO"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900/70 border border-slate-800">
                      <span className="text-slate-400">Repair Evidence:</span>
                      <span className={currentRepairEvidence ? "text-emerald-400 font-bold" : "text-rose-400 font-bold"}>
                        {currentRepairEvidence ? "YES" : "NO"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900/70 border border-slate-800">
                      <span className="text-slate-400">Location Consistency:</span>
                      <span className={currentSameLocation ? "text-emerald-400 font-bold" : "text-rose-400 font-bold"}>
                        {currentSameLocation ? "YES" : "NO"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900/70 border border-slate-800">
                      <span className="text-slate-400">AI Confidence:</span>
                      <span className="text-sky-300 font-bold">{currentConfidence || 0}%</span>
                    </div>
                  </div>

                  {currentExplanation && (
                    <div className="text-xs space-y-1 pt-2 border-t border-slate-800/80">
                      <span className="text-[10px] uppercase font-bold tracking-wider opacity-75">AI Evaluation Reason:</span>
                      <p className="leading-relaxed opacity-95 text-slate-200">{currentExplanation}</p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <form onSubmit={handleVerifyRepair} className="space-y-4">
                <p className="text-xs text-slate-400">
                  Upload an AFTER repair photo to trigger Gemini Multimodal AI dual-image visual verification.
                </p>

                <div className="relative border-2 border-dashed border-slate-700 hover:border-emerald-500/60 rounded-xl p-4 text-center bg-slate-900/40 cursor-pointer">
                  <input type="file" accept="image/*" onChange={handleAfterFileChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                  {afterPreview ? (
                    <img src={afterPreview} alt="After preview" className="max-h-36 mx-auto rounded-lg" />
                  ) : (
                    <div className="space-y-1 py-2">
                      <Upload className="w-5 h-5 text-slate-400 mx-auto" />
                      <span className="text-xs font-semibold text-slate-300">Upload Repair After-Photo</span>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={!afterFile || isVerifying}
                  className="w-full py-3 rounded-xl font-bold text-xs text-white bg-emerald-600 hover:bg-emerald-500 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isVerifying ? (
                    <>
                      <FileCheck2 className="w-4 h-4 animate-spin" />
                      <span>Gemini AI Inspecting Before & After Photos...</span>
                    </>
                  ) : (
                    "Submit After Photo for Gemini AI Inspection"
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
