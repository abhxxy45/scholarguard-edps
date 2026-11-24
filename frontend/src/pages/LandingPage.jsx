import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import ArchitecturePipeline from '../components/ArchitecturePipeline';
import RoleCards from '../components/RoleCards';
import AnalyticsPreviewChart from '../components/AnalyticsPreviewChart';
import ModulesRoadmap from '../components/ModulesRoadmap';
import apiClient from '../api/axiosClient';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  CheckCircle2,
  Database,
  Server,
  Layers,
  Sparkles,
  RefreshCw,
  LogIn,
  GraduationCap,
  Award,
  Shield,
  ArrowRight,
  TrendingDown,
  Brain,
  BellRing
} from 'lucide-react';

export default function LandingPage() {
  const { isAuthenticated, user } = useAuth();
  const [backendData, setBackendData] = useState(null);
  const [loadingBackend, setLoadingBackend] = useState(false);

  const checkBackendStatus = async () => {
    setLoadingBackend(true);
    try {
      const res = await apiClient.get('/status');
      setBackendData(res.data);
    } catch (err) {
      setBackendData(null);
    } finally {
      setLoadingBackend(false);
    }
  };

  useEffect(() => {
    checkBackendStatus();
  }, []);

  // Returning user session routing: If authenticated, redirect directly to role dashboard
  if (isAuthenticated && user?.role) {
    if (user.role === 'ADMIN') return <Navigate to="/admin" replace />;
    if (user.role === 'FACULTY') return <Navigate to="/faculty" replace />;
    if (user.role === 'STUDENT') return <Navigate to="/student" replace />;
  }

  return (
    <div className="min-h-screen bg-[#F7F5EF] dark:bg-[#131615] text-[#252525] dark:text-[#EBE8E1] flex flex-col font-sans relative selection:bg-[#E5E1D8] dark:selection:bg-[#2C3330] selection:text-[#252525] transition-colors duration-200">
      {/* Top Header */}
      <Navbar backendConnected={!!backendData?.databaseConnected} />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 relative z-10">
        {/* Executive Institutional Hero Banner */}
        <section className="relative overflow-hidden rounded-2xl bg-[#174A3A] dark:bg-[#1A3F33] border border-[#1E5846] text-white p-8 sm:p-10 shadow-sm">
          {/* Subtle geometric grid backdrop */}
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />
          
          <div className="relative z-10 max-w-4xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-md bg-[#10352A] text-[#FAF9F5] border border-[#2F6B57]/50 text-xs font-medium mb-4">
              <Shield className="w-3.5 h-3.5 text-[#D97757]" />
              <span>Academic Governance • Predictive Retention System</span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight leading-tight text-white">
              Early Dropout Prediction System <span className="text-[#D97757] font-mono text-2xl sm:text-3xl">(EDPS)</span>
            </h1>

            <p className="mt-4 text-sm sm:text-base text-[#FAF9F5]/90 leading-relaxed max-w-3xl font-normal">
              An institutional intelligence platform integrating continuous academic telemetry, attendance compliance,
              internal assessments, backlog tracking, and machine learning inference (KNN algorithm) to identify early dropout risks
              and coordinate data-backed interventions across Student, Faculty, and Administrative stakeholders.
            </p>

            {/* Distinct Role-Based Entry Points */}
            <div className="mt-8 pt-6 border-t border-[#2F6B57]/60">
              <div className="text-xs font-bold uppercase tracking-wider text-[#FAF9F5]/70 mb-3">
                Select Your Role-Specific Institutional Portal:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* 1. Student Portal Button */}
                <Link
                  to="/login/student"
                  className="flex items-center justify-between p-3.5 rounded-xl bg-[#235343] hover:bg-[#2F6B57] text-white border border-[#3A7E68] shadow-xs hover:shadow-md transition-all no-underline group cursor-pointer"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-9 h-9 rounded-lg bg-[#FAF9F5]/10 flex items-center justify-center">
                      <GraduationCap className="w-5 h-5 text-[#FAF9F5]" />
                    </div>
                    <div>
                      <div className="font-bold text-xs text-white">Student Portal</div>
                      <div className="text-[10px] text-[#FAF9F5]/80">Full Name + Roll No</div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#FAF9F5]/70 group-hover:translate-x-1 transition-transform" />
                </Link>

                {/* 2. Faculty Portal Button */}
                <Link
                  to="/login/faculty"
                  className="flex items-center justify-between p-3.5 rounded-xl bg-[#D97757] hover:bg-[#C86646] text-white border border-[#E08D73] shadow-xs hover:shadow-md transition-all no-underline group cursor-pointer"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-9 h-9 rounded-lg bg-black/10 flex items-center justify-center">
                      <Award className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <div className="font-bold text-xs text-white">Faculty Portal</div>
                      <div className="text-[10px] text-white/90">Full Name + Faculty ID</div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-white/80 group-hover:translate-x-1 transition-transform" />
                </Link>

                {/* 3. Admin Portal Button */}
                <Link
                  to="/login/admin"
                  className="flex items-center justify-between p-3.5 rounded-xl bg-[#10352A] hover:bg-[#174A3A] text-white border border-[#2F6B57] shadow-xs hover:shadow-md transition-all no-underline group cursor-pointer"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center">
                      <Shield className="w-5 h-5 text-[#D97757]" />
                    </div>
                    <div>
                      <div className="font-bold text-xs text-white">Admin Portal</div>
                      <div className="text-[10px] text-[#FAF9F5]/80">Login ID + Password</div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#FAF9F5]/70 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>

            {/* Architecture Highlights */}
            <div className="mt-8 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-md bg-[#10352A] border border-[#2F6B57]/50 text-[#FAF9F5] text-xs font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#3F7D5A]" />
                <span>KNN ML Prediction Pipeline</span>
              </span>
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-md bg-[#10352A] border border-[#2F6B57]/50 text-[#FAF9F5] text-xs font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#3F7D5A]" />
                <span>JWT Authentication</span>
              </span>
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-md bg-[#10352A] border border-[#2F6B57]/50 text-[#FAF9F5] text-xs font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#3F7D5A]" />
                <span>MySQL `edps` Isolated</span>
              </span>
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-md bg-[#10352A] border border-[#2F6B57]/50 text-[#FAF9F5] text-xs font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#3F7D5A]" />
                <span>Class-Based Faculty RBAC</span>
              </span>
            </div>
          </div>
        </section>

        {/* Live Connectivity Diagnostic */}
        <section className="bg-white dark:bg-[#1C201E] rounded-2xl border border-[#E5E1D8] dark:border-[#2C3330] shadow-sm p-6 transition-colors duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E5E1D8] dark:border-[#2C3330] gap-4">
            <div>
              <div className="flex items-center space-x-2">
                <div className="p-1.5 rounded-lg bg-[#FAF9F5] dark:bg-[#232926] border border-[#E5E1D8] dark:border-[#2C3330] text-[#174A3A] dark:text-[#74D5A4]">
                  <Server className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-[#252525] dark:text-white">
                  Full-Stack Integration Diagnostic
                </h3>
              </div>
              <p className="text-xs text-[#73716B] dark:text-[#9DA39F] mt-0.5">
                Verifies direct REST communication between React (port 5173), Spring Boot (port 8081), and MySQL (port 3306).
              </p>
            </div>

            <button
              onClick={checkBackendStatus}
              disabled={loadingBackend}
              className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 bg-[#174A3A] hover:bg-[#1E5846] dark:bg-[#2D725B] dark:hover:bg-[#388B6F] text-white text-xs font-semibold rounded-lg shadow-xs hover:shadow-sm transition-all disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingBackend ? 'animate-spin' : ''}`} />
              <span>Test REST Connection</span>
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-[#FAF9F5] dark:bg-[#232926] border border-[#E5E1D8] dark:border-[#2C3330]">
              <div className="flex items-center space-x-2 text-xs font-semibold text-[#73716B] dark:text-[#9DA39F] mb-1">
                <Database className="w-3.5 h-3.5 text-[#73716B] dark:text-[#9DA39F]" />
                <span>DATABASE TARGET</span>
              </div>
              <div className="text-base font-bold text-[#252525] dark:text-white">
                edps
              </div>
              <p className="text-[11px] text-[#3F7D5A] dark:text-[#74D5A4] font-medium mt-1">
                ✓ Isolated schema (16 tables active)
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#FAF9F5] dark:bg-[#232926] border border-[#E5E1D8] dark:border-[#2C3330]">
              <div className="flex items-center space-x-2 text-xs font-semibold text-[#73716B] dark:text-[#9DA39F] mb-1">
                <Server className="w-3.5 h-3.5 text-[#73716B] dark:text-[#9DA39F]" />
                <span>SECURITY FILTER CHAIN</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className={`w-2.5 h-2.5 rounded-full ${backendData ? 'bg-[#3F7D5A]' : 'bg-[#C58A2A] animate-pulse'}`}></span>
                <span className="text-sm font-bold text-[#252525] dark:text-white">
                  {backendData ? 'ONLINE / JWT ACTIVE' : 'CONNECTING...'}
                </span>
              </div>
              <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F] font-mono mt-1">
                {backendData ? 'Stateless Token Session Provider' : 'Spring Boot REST backend on port 8081'}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#FAF9F5] dark:bg-[#232926] border border-[#E5E1D8] dark:border-[#2C3330]">
              <div className="flex items-center space-x-2 text-xs font-semibold text-[#73716B] dark:text-[#9DA39F] mb-1">
                <Layers className="w-3.5 h-3.5 text-[#73716B] dark:text-[#9DA39F]" />
                <span>AUTHORIZATION ROLES</span>
              </div>
              <div className="flex items-center space-x-1.5 mt-1">
                {['ADMIN', 'FACULTY', 'STUDENT'].map((role) => (
                  <span key={role} className="text-[10px] font-semibold px-2 py-0.5 rounded bg-white dark:bg-[#1C201E] text-[#252525] dark:text-[#EBE8E1] border border-[#E5E1D8] dark:border-[#2C3330] font-mono">
                    {role}
                  </span>
                ))}
              </div>
              <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F] mt-1">
                Enforced by Spring Security + React ProtectedRoutes
              </p>
            </div>
          </div>
        </section>

        {/* Tier Architecture Pipeline */}
        <ArchitecturePipeline backendInfo={backendData} />

        {/* Role Cards with direct navigation */}
        <RoleCards />

        {/* Chart.js Preview */}
        <AnalyticsPreviewChart />

        {/* 12 Core System Modules Roadmap */}
        <ModulesRoadmap />
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-[#1C201E] border-t border-[#E5E1D8] dark:border-[#2C3330] py-6 mt-12 relative z-10 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#73716B] dark:text-[#9DA39F] gap-3">
          <div>
            <span className="font-bold text-[#252525] dark:text-white">Early Dropout Prediction System (EDPS)</span>
            <span className="mx-2">•</span>
            <span>Academic Institution Analytics Platform</span>
          </div>
          <div className="flex items-center space-x-4">
            <span>React + Spring Boot + MySQL + FastAPI ML</span>
            <span className="px-2.5 py-0.5 bg-[#FAF9F5] dark:bg-[#232926] text-[#174A3A] dark:text-[#74D5A4] rounded-md font-medium border border-[#E5E1D8] dark:border-[#2C3330]">
              Institutional Suite
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
