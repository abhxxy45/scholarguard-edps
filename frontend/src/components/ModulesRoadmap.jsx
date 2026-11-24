import React from 'react';
import {
  Lock,
  Users,
  GraduationCap,
  FileSpreadsheet,
  LineChart,
  Cpu,
  LayoutDashboard,
  Lightbulb,
  Bell,
  FileText,
  Sliders,
  HeartHandshake
} from 'lucide-react';

const modules = [
  { id: 1, title: 'Login & Authentication', desc: 'Secure multi-role auth, JWT tokens & session control.', icon: Lock, status: 'Architecture Ready' },
  { id: 2, title: 'User Management', desc: 'Admin CRUD operations for Student, Faculty & Admin accounts.', icon: Users, status: 'Roles Configured' },
  { id: 3, title: 'Student Information', desc: 'Demographics, enrollment records, batch & semester data.', icon: GraduationCap, status: 'Schema Ready' },
  { id: 4, title: 'Online Data Collection', desc: 'Form inputs, CSV bulk imports for attendance & marks.', icon: FileSpreadsheet, status: 'Roadmap' },
  { id: 5, title: 'Academic Performance', desc: 'Internal assessments, semester SGPA/CGPA calculations.', icon: LineChart, status: 'Roadmap' },
  { id: 6, title: 'Machine Learning Prediction', desc: 'Python Scikit-Learn inference evaluating student dropout risk.', icon: Cpu, status: 'Pipeline Structured' },
  { id: 7, title: 'Dashboard & Analytics', desc: 'Interactive charts, risk heatmaps and cohort statistics.', icon: LayoutDashboard, status: 'Chart.js Active' },
  { id: 8, title: 'Recommendation', desc: 'Automated corrective guidance based on predicted factors.', icon: Lightbulb, status: 'Roadmap' },
  { id: 9, title: 'Notification', desc: 'Email and portal alerts for faculty and at-risk students.', icon: Bell, status: 'Roadmap' },
  { id: 10, title: 'Report Generation', desc: 'PDF / Excel exports for department heads and accreditation.', icon: FileText, status: 'Roadmap' },
  { id: 11, title: 'Admin Dashboard', desc: 'High-level institutional dropout rate summaries & system health.', icon: Sliders, status: 'Architecture Ready' },
  { id: 12, title: 'Intervention Tracking', desc: 'Mentorship meeting logs, counseling milestones and outcomes.', icon: HeartHandshake, status: 'Roadmap' },
];

export default function ModulesRoadmap() {
  return (
    <div className="my-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6">
        <div>
          <span className="text-[10px] font-bold text-[#73716B] uppercase tracking-wider">
            System Scope & Modular Architecture
          </span>
          <h2 className="text-2xl font-bold text-[#252525]">
            12 Core System Modules
          </h2>
          <p className="text-xs text-[#73716B] mt-1">
            System capabilities mapped from institutional requirements.
          </p>
        </div>
        <div className="mt-3 sm:mt-0 text-xs font-semibold px-3 py-1.5 bg-[#FAF9F5] text-[#174A3A] border border-[#E5E1D8] rounded-lg">
          Integrated Multi-Tier Suite
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {modules.map((m) => {
          const Icon = m.icon;
          const isReady = m.status.includes('Ready') || m.status.includes('Active') || m.status.includes('Configured') || m.status.includes('Structured');
          return (
            <div
              key={m.id}
              className="bg-white rounded-xl p-4 border border-[#E5E1D8] shadow-xs hover:border-[#174A3A] transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-8 h-8 rounded-lg bg-[#FAF9F5] border border-[#E5E1D8] flex items-center justify-center text-[#174A3A]">
                    <Icon className="w-4 h-4 text-[#174A3A]" />
                  </div>
                  <span className="text-xs font-mono font-bold text-[#73716B]">
                    #{m.id.toString().padStart(2, '0')}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-[#252525] leading-snug">
                  {m.title}
                </h3>
                <p className="text-xs text-[#73716B] mt-1 line-clamp-2">
                  {m.desc}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#E5E1D8] flex items-center justify-between">
                <span className="text-[11px] text-[#73716B] font-medium">Status</span>
                <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                  isReady ? 'bg-[#F0F5F2] text-[#3F7D5A] border border-[#C2D9CD]' : 'bg-[#FAF9F5] text-[#73716B] border border-[#E5E1D8]'
                }`}>
                  {m.status}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
