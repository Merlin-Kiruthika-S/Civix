import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Shield, 
  PlusCircle, 
  LayoutDashboard, 
  BarChart3, 
  FileText, 
  LogIn, 
  LogOut, 
  User, 
  Building2,
  Box
} from 'lucide-react';
import AiBadge from './AiBadge';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const location = useLocation();
  const { user, isAuthenticated, isOfficer, logout } = useAuth();

  const allNavItems = [
    { label: 'Report Issue', path: '/report', icon: PlusCircle, roles: ['citizen'] },
    { label: 'My Reports', path: '/my-reports', icon: FileText, roles: ['citizen'] },
    { label: 'Municipal Operations', path: '/municipal', icon: LayoutDashboard, roles: ['municipal_officer'] },
    { label: 'City Intelligence', path: '/intelligence', icon: BarChart3, roles: ['all'] },
    { label: '3D VR Twin', path: '/vr-twin', icon: Box, roles: ['all'] },
  ];

  const navItems = allNavItems.filter((item) => {
    if (item.roles.includes('all')) return true;
    if (!isAuthenticated) return false;
    if (isOfficer) return item.roles.includes('municipal_officer');
    return item.roles.includes('citizen');
  });

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-slate-800/80 shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
        
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group shrink-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 via-indigo-500 to-purple-600 p-0.5 shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Shield className="w-5 h-5 text-sky-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xl tracking-tight text-white">City<span className="text-sky-400">Nova</span></span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-950/80 text-sky-400 border border-sky-500/30">MVP</span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">Civic Intelligence Platform</p>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  isActive
                    ? 'bg-sky-500/15 text-sky-400 border border-sky-500/30 shadow-md shadow-sky-950/40'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-sky-400' : 'text-slate-400'}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* User Auth Section & CTA */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <AiBadge provider="Smart AI Vision Engine" className="hidden xl:inline-flex" />
          
          {isAuthenticated ? (
            <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-800 p-1 pl-3 rounded-xl shadow-inner">
              <div className="flex items-center gap-2">
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                  isOfficer 
                    ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40' 
                    : 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                }`}>
                  {isOfficer ? <Building2 className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                </div>
                <div className="hidden sm:block text-left pr-1">
                  <div className="text-xs font-bold text-slate-100 max-w-[110px] truncate">{user.name}</div>
                  <div className="text-[10px] font-semibold text-slate-400 capitalize">
                    {user.role === 'municipal_officer' ? 'Municipal Officer' : 'Citizen'}
                  </div>
                </div>
              </div>

              <button
                onClick={logout}
                title="Log Out"
                className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800/80 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-200 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/80 hover:text-white transition-all flex items-center gap-1.5 shadow-sm"
            >
              <LogIn className="w-3.5 h-3.5 text-sky-400" />
              <span>Log In</span>
            </Link>
          )}

          <Link
            to="/report"
            className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 shadow-lg shadow-indigo-500/25 transition-all transform hover:-translate-y-0.5 flex items-center gap-1.5"
          >
            <PlusCircle className="w-4 h-4" />
            <span className="hidden sm:inline">File Report</span>
          </Link>
        </div>

      </div>
    </header>
  );
}
