import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Award, UserCheck, CheckCircle, ArrowRight } from 'lucide-react';

const roles = [
  {
    role: 'ADMIN',
    title: 'Administrator Portal',
    badge: 'System Governance',
    iconBg: 'bg-[#174A3A] text-white',
    border: 'border-[#E5E1D8] hover:border-[#174A3A]',
    badgeColor: 'bg-[#EBF2EE] text-[#174A3A] border-[#D5E3DB]',
    icon: Shield,
    loginRoute: '/login/admin',
    btnText: 'Admin Login',
    responsibilities: [
      'User Management & Role Assignment',
      'System Configuration & ML Threshold Tuning',
      'Comprehensive Institutional Audit Logs',
      'Overall Risk Analytics & Reports Export'
    ],
  },
  {
    role: 'FACULTY',
    title: 'Faculty / Counselor Portal',
    badge: 'Intervention & Mentorship',
    iconBg: 'bg-[#D97757] text-white',
    border: 'border-[#E5E1D8] hover:border-[#D97757]',
    badgeColor: 'bg-[#FDF6F3] text-[#D97757] border-[#F3CFC4]',
    icon: Award,
    loginRoute: '/login/faculty',
    btnText: 'Faculty Login',
    responsibilities: [
      'Student Academic & Attendance Tracking',
      'Dropout Risk Assessment Inspection',
      'Actionable Intervention Strategy Logging',
      'Direct Mentoring Feedback & Early Alerts'
    ],
  },
  {
    role: 'STUDENT',
    title: 'Student Portal',
    badge: 'Self-Service & Growth',
    iconBg: 'bg-[#2F6B57] text-white',
    border: 'border-[#E5E1D8] hover:border-[#2F6B57]',
    badgeColor: 'bg-[#F0F5F2] text-[#3F7D5A] border-[#C2D9CD]',
    icon: UserCheck,
    loginRoute: '/login/student',
    btnText: 'Student Login',
    responsibilities: [
      'Academic Progress & Performance Visibility',
      'Attendance & Engagement Self-Monitoring',
      'Personalized Academic Improvement Advice',
      'Faculty Counseling Communication'
    ],
  },
];

export default function RoleCards() {
  return (
    <div className="my-8">
      <div className="text-center max-w-2xl mx-auto mb-8">
        <h2 className="text-2xl font-bold tracking-tight text-[#252525] sm:text-3xl">
          Role-Based Access Architecture
        </h2>
        <p className="mt-2 text-sm text-[#73716B]">
          The EDPS architecture provides isolated, institutional-grade portals tailored to each stakeholder.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {roles.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.role}
              className={`relative bg-white rounded-xl p-6 border shadow-xs transition-all duration-200 hover:-translate-y-1.5 hover:shadow-md group cursor-default ${item.border}`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-11 h-11 rounded-lg ${item.iconBg} flex items-center justify-center shadow-xs group-hover:scale-110 group-hover:rotate-1 transition-transform duration-200`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border shadow-2xs group-hover:scale-105 transition-transform ${item.badgeColor}`}>
                  {item.badge}
                </span>
              </div>

              <div className="mb-4">
                <span className="text-[10px] uppercase tracking-wider font-bold text-[#73716B]">
                  ROLE: {item.role}
                </span>
                <h3 className="text-base font-bold text-[#252525] mt-0.5">
                  {item.title}
                </h3>
              </div>

              <div className="space-y-2 pt-3 border-t border-[#E5E1D8]">
                {item.responsibilities.map((resp, idx) => (
                  <div key={idx} className="flex items-start space-x-2 text-xs text-[#73716B]">
                    <CheckCircle className="w-3.5 h-3.5 text-[#3F7D5A] mt-0.5 shrink-0" />
                    <span>{resp}</span>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-3 border-t border-[#E5E1D8] dark:border-[#2C3330] flex items-center justify-between">
                <span className="text-xs font-mono font-semibold px-2 py-0.5 bg-[#FAF9F5] dark:bg-[#232926] border border-[#E5E1D8] dark:border-[#2C3330] rounded text-[#252525] dark:text-[#EBE8E1]">
                  ROLE_{item.role}
                </span>
                <Link
                  to={item.loginRoute}
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#174A3A] hover:bg-[#1E5846] dark:bg-[#2D725B] transition-all no-underline shadow-xs hover:shadow-sm"
                >
                  <span>{item.btnText}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
