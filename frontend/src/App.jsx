import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LandingPage from './pages/LandingPage';
import CitizenReportPage from './pages/CitizenReportPage';
import AnalysisResultPage from './pages/AnalysisResultPage';
import MyReportsPage from './pages/MyReportsPage';
import TicketDetailsPage from './pages/TicketDetailsPage';
import MunicipalDashboard from './pages/MunicipalDashboard';
import CityIntelligencePage from './pages/CityIntelligencePage';
import VrDigitalTwinPage from './pages/VrDigitalTwinPage';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navigate } from 'react-router-dom';

function ProtectedRoute({ children, requiredRole }) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) return <div className="text-center py-12 text-slate-400 text-xs">Verifying authorization...</div>;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user?.role !== requiredRole && (requiredRole === 'municipal_officer' ? user?.role !== 'municipal' : true)) {
    return (
      <div className="max-w-md mx-auto text-center space-y-5 py-12 glass-panel p-8 rounded-3xl border border-amber-500/30 shadow-2xl">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-950/80 border border-amber-500/40 flex items-center justify-center text-3xl">
          🛡️
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-black text-white">Access Restricted</h2>
          <p className="text-xs text-slate-300">
            This area requires <b>{requiredRole === 'municipal_officer' ? 'Municipal Officer' : 'Citizen'}</b> credentials.
          </p>
        </div>
      </div>
    );
  }

  return children;
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 font-sans">
          <Navbar />
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <Routes>
              {/* Default root path opens the Login / Sign Up Page immediately */}
              <Route path="/" element={<LoginPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/home" element={<LandingPage />} />
              <Route path="/report" element={<ProtectedRoute requiredRole="citizen"><CitizenReportPage /></ProtectedRoute>} />
              <Route path="/analysis-result" element={<ProtectedRoute requiredRole="citizen"><AnalysisResultPage /></ProtectedRoute>} />
              <Route path="/my-reports" element={<ProtectedRoute requiredRole="citizen"><MyReportsPage /></ProtectedRoute>} />
              <Route path="/tickets/:id" element={<TicketDetailsPage />} />
              <Route path="/municipal" element={<ProtectedRoute requiredRole="municipal_officer"><MunicipalDashboard /></ProtectedRoute>} />
              <Route path="/intelligence" element={<CityIntelligencePage />} />
              <Route path="/vr-twin" element={<VrDigitalTwinPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </Router>
  );
}
