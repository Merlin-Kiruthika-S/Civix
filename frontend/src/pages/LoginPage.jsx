import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Shield, 
  Mail, 
  Lock, 
  User, 
  LogIn, 
  UserPlus, 
  AlertCircle, 
  CheckCircle2, 
  Eye, 
  EyeOff, 
  Building2, 
  Sparkles, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register, isAuthenticated } = useAuth();

  const [activeTab, setActiveTab] = useState('citizen'); // 'citizen' | 'municipal'
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Redirect destination after login
  const from = location.state?.from?.pathname || (activeTab === 'municipal' ? '/municipal' : '/my-reports');

  // Switch tab resets inputs
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setError('');
    setSuccess('');
  };

  // One-click demo login helper
  const handleDemoLogin = async (demoRole) => {
    setError('');
    setSuccess('');
    setLoading(true);

    const demoEmail = demoRole === 'municipal' ? 'admin@citynova.gov' : 'citizen@citynova.gov';
    const demoPassword = 'password123';

    try {
      await login(demoEmail, demoPassword);
      setSuccess(`Logged in successfully as ${demoRole === 'municipal' ? 'Municipal Officer' : 'Citizen'}!`);
      setTimeout(() => {
        navigate(demoRole === 'municipal' ? '/municipal' : '/my-reports');
      }, 600);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Demo login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email || !password || (isRegisterMode && !name)) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);

    try {
      if (isRegisterMode) {
        const userRole = activeTab === 'municipal' ? 'municipal_officer' : 'citizen';
        await register(name, email, password, userRole);
        setSuccess('Account created successfully!');
      } else {
        await login(email, password);
        setSuccess('Successfully signed in!');
      }

      setTimeout(() => {
        navigate(from, { replace: true });
      }, 600);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.detail || 
        (isRegisterMode ? 'Registration failed. Email may already be in use.' : 'Invalid email or password.')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6">
        
        {/* Header Header & Branding */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-sky-500 via-indigo-500 to-purple-600 p-1 shadow-xl shadow-indigo-500/25 mb-4 group hover:scale-105 transition-transform">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
              <Shield className="w-8 h-8 text-sky-400" />
            </div>
          </div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">
            {isRegisterMode ? 'Create your CityNova Account' : 'Welcome to CityNova'}
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            {isRegisterMode
              ? 'Join the smart civic intelligence platform for your city'
              : 'Sign in to file complaints, track tickets, or manage municipal triage'}
          </p>
        </div>

        {/* Persona Selector Tabs */}
        <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-inner">
          <button
            type="button"
            onClick={() => handleTabChange('citizen')}
            className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'citizen'
                ? 'bg-gradient-to-r from-sky-500 to-indigo-600 text-white shadow-lg shadow-sky-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Citizen Portal</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('municipal')}
            className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'municipal'
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-purple-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Municipal Officer</span>
          </button>
        </div>

        {/* Quick Demo Login Preset Box */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-500/30 shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-sky-400">
              <Sparkles className="w-4 h-4 text-sky-400 animate-pulse" />
              <span>Instant Demo Access</span>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 font-mono">
              Pre-filled
            </span>
          </div>

          <p className="text-xs text-slate-400 mb-3">
            {activeTab === 'citizen'
              ? 'Test as a resident reporting city issues and receiving AI updates.'
              : 'Test as a municipal administrator overseeing department tickets.'}
          </p>

          <button
            type="button"
            disabled={loading}
            onClick={() => handleDemoLogin(activeTab)}
            className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'citizen'
                ? 'bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/40'
                : 'bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>
              {loading
                ? 'Signing in...'
                : `1-Click Demo Login as ${activeTab === 'citizen' ? 'Citizen (Jane)' : 'Officer (Marcus)'}`}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Main Form Box */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-2xl space-y-5">
          
          {/* Notification Banners */}
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2 animate-shake">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Full Name field (Register Mode Only) */}
            {isRegisterMode && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Full Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required={isRegisterMode}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={activeTab === 'citizen' ? 'Jane Citizen' : 'Officer Marcus Vance'}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-900/80 border border-slate-700/80 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all"
                  />
                </div>
              </div>
            )}

            {/* Email Field */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={activeTab === 'citizen' ? 'citizen@citynova.gov' : 'admin@citynova.gov'}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-900/80 border border-slate-700/80 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-300">Password</label>
                {!isRegisterMode && (
                  <span className="text-[11px] text-sky-400 hover:underline cursor-pointer">
                    Demo pass: password123
                  </span>
                )}
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-900/80 border border-slate-700/80 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 px-4 rounded-xl text-xs font-extrabold text-white transition-all shadow-lg flex items-center justify-center gap-2 transform active:scale-95 ${
                activeTab === 'citizen'
                  ? 'bg-gradient-to-r from-sky-500 via-indigo-600 to-sky-600 hover:from-sky-400 hover:to-indigo-500 shadow-sky-500/25'
                  : 'bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 hover:from-indigo-500 hover:to-purple-500 shadow-purple-500/25'
              }`}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Processing...</span>
                </div>
              ) : isRegisterMode ? (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>Create Account</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>

          {/* Toggle Register/Login Footer */}
          <div className="pt-3 border-t border-slate-800 text-center">
            <button
              type="button"
              onClick={() => {
                setIsRegisterMode(!isRegisterMode);
                setError('');
                setSuccess('');
              }}
              className="text-xs text-slate-400 hover:text-white transition-colors"
            >
              {isRegisterMode ? (
                <span>Already have an account? <strong className="text-sky-400 hover:underline">Sign In</strong></span>
              ) : (
                <span>Need a new account? <strong className="text-sky-400 hover:underline">Sign Up</strong></span>
              )}
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
