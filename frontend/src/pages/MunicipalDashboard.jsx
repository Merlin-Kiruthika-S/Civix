import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Shield, AlertTriangle, Layers, Filter, Search, MapPin, CheckCircle2, ChevronRight, RefreshCw, BarChart2 } from 'lucide-react';
import { getTickets, getDashboardStats, getDepartments, updateTicketStatus } from '../services/api';
import AiBadge from '../components/AiBadge';
import PriorityBadge from '../components/PriorityBadge';
import CityMap from '../components/CityMap';

export default function MunicipalDashboard() {
  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedPriority, setSelectedPriority] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchDashboardData = () => {
    setLoading(true);
    Promise.all([
      getTickets({
        priority: selectedPriority || undefined,
        department_id: selectedDept || undefined,
        status: selectedStatus || undefined,
        search: searchQuery || undefined
      }),
      getDashboardStats(),
      getDepartments()
    ])
      .then(([tData, sData, dData]) => {
        setTickets(tData);
        setStats(sData);
        setDepartments(dData);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchDashboardData();
  }, [selectedPriority, selectedDept, selectedStatus, searchQuery]);

  const handleStatusUpdate = async (ticketId, newStatus) => {
    try {
      await updateTicketStatus(ticketId, newStatus);
      fetchDashboardData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8 py-6">
      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 glass-panel p-6 rounded-3xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-sky-950 text-sky-400 border border-sky-500/30">
              Operations Center
            </span>
            <AiBadge provider="Smart AI Vision Engine" />
          </div>
          <h1 className="text-3xl font-extrabold text-white">Municipal Triage & Priority Queue</h1>
          <p className="text-xs text-slate-400">Automated AI severity ranking, department routing, and city dispatch.</p>
        </div>

        <button
          onClick={fetchDashboardData}
          className="px-4 py-2 rounded-xl text-xs font-bold text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center gap-2 shadow transition-colors"
        >
          <RefreshCw className="w-4 h-4 text-sky-400" />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="glass-card p-4 rounded-2xl border border-slate-800 text-center space-y-1">
          <p className="text-2xl font-black text-white">{stats ? stats.total_complaints : 0}</p>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Complaints</p>
        </div>
        <div className="glass-card p-4 rounded-2xl border border-rose-500/30 bg-rose-950/20 text-center space-y-1">
          <p className="text-2xl font-black text-rose-400">{stats ? stats.emergency_complaints : 0}</p>
          <p className="text-[10px] font-bold text-rose-300 uppercase tracking-wider">Emergency</p>
        </div>
        <div className="glass-card p-4 rounded-2xl border border-amber-500/30 bg-amber-950/20 text-center space-y-1">
          <p className="text-2xl font-black text-amber-400">{stats ? stats.high_priority_complaints : 0}</p>
          <p className="text-[10px] font-bold text-amber-300 uppercase tracking-wider">High Priority</p>
        </div>
        <div className="glass-card p-4 rounded-2xl border border-slate-800 text-center space-y-1">
          <p className="text-2xl font-black text-sky-400">{stats ? stats.standard_complaints : 0}</p>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Standard</p>
        </div>
        <div className="glass-card p-4 rounded-2xl border border-slate-800 text-center space-y-1">
          <p className="text-2xl font-black text-amber-200">{stats ? stats.pending_complaints : 0}</p>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pending</p>
        </div>
        <div className="glass-card p-4 rounded-2xl border border-emerald-500/30 bg-emerald-950/20 text-center space-y-1">
          <p className="text-2xl font-black text-emerald-400">{stats ? stats.resolved_complaints : 0}</p>
          <p className="text-[10px] font-bold text-emerald-300 uppercase tracking-wider">Resolved</p>
        </div>
      </div>

      {/* Interactive Map View */}
      <div className="space-y-3">
        <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
          <MapPin className="w-5 h-5 text-sky-400" />
          <span>Real-Time Geographic Complaint Distribution</span>
        </h2>
        <CityMap points={tickets} height="360px" />
      </div>

      {/* Filters & Search Toolbar */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ticket #, issue, or location..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-medium text-slate-200 focus:outline-none focus:border-sky-500"
          />
        </div>

        {/* Priority Filter */}
        <select
          value={selectedPriority}
          onChange={(e) => setSelectedPriority(e.target.value)}
          className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-medium text-slate-200 focus:outline-none focus:border-sky-500"
        >
          <option value="">All Priorities</option>
          <option value="Emergency">Emergency</option>
          <option value="High">High Priority</option>
          <option value="Standard">Standard</option>
        </select>

        {/* Department Filter */}
        <select
          value={selectedDept}
          onChange={(e) => setSelectedDept(e.target.value)}
          className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-medium text-slate-200 focus:outline-none focus:border-sky-500"
        >
          <option value="">All Departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>

        {/* Status Filter */}
        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-medium text-slate-200 focus:outline-none focus:border-sky-500"
        >
          <option value="">All Statuses</option>
          <option value="Received">Received</option>
          <option value="AI Verified">AI Verified</option>
          <option value="Assigned">Assigned</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
        </select>
      </div>

      {/* Core Feature 8: AI Priority Queue Ticket List */}
      <div className="space-y-4">
        <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
          <Shield className="w-5 h-5 text-indigo-400" />
          <span>AI Priority Queue ({tickets.length} Actionable Tickets)</span>
        </h2>

        {loading ? (
          <div className="text-center py-12 text-slate-400 text-sm">Updating Priority Queue...</div>
        ) : tickets.length === 0 ? (
          <div className="glass-panel p-8 text-center rounded-2xl text-xs text-slate-400">
            No complaints match the selected filter criteria.
          </div>
        ) : (
          <div className="space-y-3">
            {tickets.map((t) => (
              <div
                key={t.id}
                className={`glass-panel p-5 rounded-2xl border transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
                  t.priority === 'Emergency' ? 'border-rose-500/50 bg-rose-950/20' : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start gap-4">
                  <img src={t.image_url} alt="Thumbnail" className="w-16 h-16 object-cover rounded-xl border border-slate-700 shrink-0" />
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-sm text-sky-400">{t.ticket_number}</span>
                      <PriorityBadge priority={t.priority} severity={t.severity} />
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-500/30">
                        {t.department_name}
                      </span>
                    </div>

                    <h3 className="font-bold text-sm text-white">{t.issue_type}</h3>
                    <p className="text-xs text-slate-400 line-clamp-1">{t.location_name} • {t.description}</p>
                    <p className="text-[11px] text-slate-500 italic">"AI Rationale: {t.reason}"</p>
                  </div>
                </div>

                {/* Status & Quick Action Controls */}
                <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 border-slate-800 pt-3 md:pt-0">
                  <div className="text-right">
                    <div className="text-[10px] uppercase font-bold text-slate-400">Status</div>
                    <select
                      value={t.status}
                      onChange={(e) => handleStatusUpdate(t.id, e.target.value)}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold text-emerald-400 focus:outline-none"
                    >
                      <option value="Received">Received</option>
                      <option value="AI Verified">AI Verified</option>
                      <option value="Assigned">Assigned</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>

                  <Link
                    to={`/tickets/${t.id}`}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center gap-1 transition-colors"
                  >
                    <span>Inspect</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
